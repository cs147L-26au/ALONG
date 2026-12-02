import { documentKeys, documentScopes, normalizeDocument, scopeForKey, type DocumentScope } from "./cloudDocuments.ts";

export interface LocalStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
}
export type CloudDocument = { scope: DocumentScope; value: unknown; revision: number; last_operation_id: string };
export interface CloudBackend {
  projectId: string;
  connect(expectedOwner: string | null): Promise<string>;
  read(): Promise<CloudDocument[]>;
  put(scope: DocumentScope, raw: string, revision: number, operationId: string): Promise<CloudDocument>;
}
export type SyncStatus = { state: "disabled" | "syncing" | "synced" | "offline" | "rejected" | "conflict" | "identity"; message: string | null };
type Pending = { id: string; raw: string };
type DocumentState = { revision: number; pending: Pending | null; inFlight?: Pending | null };
type Metadata = { version: 1; projectId: string; ownerId: string | null; documents: Record<DocumentScope, DocumentState> };
export const SYNC_KEY = "along-cloud-sync-v1";
export const BACKUP_KEY = "along-cloud-original-v1";

export class SyncConflict extends Error {}
export class SyncRejected extends Error {}
export class IdentityMismatch extends Error {}

/** Three existing documents, one durable local outbox; network never owns the timer. */
export class CloudStorage {
  private local: LocalStorage;
  private backend: CloudBackend | null;
  private metadata: Metadata | null = null;
  private initialized: Promise<void> | null = null;
  private worker: Promise<void> | null = null;
  private queue: Promise<void> = Promise.resolve();
  private pulled = false;
  private blocked = false;
  private resyncRequested = false;
  private status: SyncStatus;
  private listeners = new Set<() => void>();
  private remoteListeners = new Map<DocumentScope, Set<() => void>>();
  private makeId: () => string;
  constructor(local: LocalStorage, backend: CloudBackend | null, makeId = () => `op-${Date.now()}-${Math.random().toString(36).slice(2)}`) {
    this.local = local;
    this.backend = backend;
    this.makeId = makeId;
    this.status = { state: backend ? "syncing" : "disabled", message: null };
  }
  getStatus = () => this.status;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  subscribeDocument(scope: DocumentScope, listener: () => void) {
    const listeners = this.remoteListeners.get(scope) ?? new Set();
    listeners.add(listener); this.remoteListeners.set(scope, listeners);
    return () => { listeners.delete(listener); };
  }
  private report(state: SyncStatus["state"], message: string | null = null) {
    this.status = { state, message };
    for (const listener of this.listeners) listener();
  }
  private serial<T>(action: () => Promise<T>): Promise<T> {
    const result = this.queue.then(action);
    this.queue = result.then(() => {}, () => {});
    return result;
  }
  private persist() { return this.local.setItem(SYNC_KEY, JSON.stringify(this.metadata)); }
  private ready(): Promise<void> {
    if (!this.initialized) this.initialized = this.initialize().catch(error => {
      this.blocked = true;
      this.report("identity", "Cloud sync could not be restored. Your data is kept on this device.");
      // A malformed sync journal must not stop existing local app functionality.
    });
    return this.initialized;
  }
  private async initialize() {
    if (!this.backend) return;
    const existing = await this.local.getItem(SYNC_KEY);
    if (existing) {
      const value = JSON.parse(existing) as Metadata;
      if (value.version !== 1 || typeof value.projectId !== "string" || !value.documents ||
          !(value.ownerId === null || typeof value.ownerId === "string")) throw new IdentityMismatch();
      for (const scope of documentScopes) {
        const doc = value.documents[scope];
        if (!doc || !Number.isSafeInteger(doc.revision) || doc.revision < 0 ||
            (doc.pending !== null && (!doc.pending || typeof doc.pending.id !== "string" || !doc.pending.id || typeof doc.pending.raw !== "string"))) throw new Error("Invalid sync metadata.");
        if (doc.pending) normalizeDocument(scope, doc.pending.raw);
        if (doc.inFlight) {
          if (typeof doc.inFlight.id !== "string" || !doc.inFlight.id || typeof doc.inFlight.raw !== "string") throw new Error("Invalid in-flight operation.");
          normalizeDocument(scope, doc.inFlight.raw);
        }
      }
      this.metadata = value;
      if (value.projectId !== this.backend.projectId) throw new IdentityMismatch();
      // Replay a write-ahead entry if the app closed between outbox and cache writes.
      for (const scope of documentScopes) {
        const pending = value.documents[scope].pending ?? value.documents[scope].inFlight;
        if (pending) await this.local.setItem(documentKeys[scope], pending.raw);
      }
    } else {
      const original = Object.fromEntries(await Promise.all(documentScopes.map(async scope => [scope, await this.local.getItem(documentKeys[scope])])));
      if (await this.local.getItem(BACKUP_KEY) === null) await this.local.setItem(BACKUP_KEY, JSON.stringify(original));
      this.metadata = {
        version: 1, projectId: this.backend.projectId, ownerId: null,
        documents: Object.fromEntries(documentScopes.map(scope => [scope, {
          revision: 0, pending: original[scope] === null ? null : { id: this.makeId(), raw: normalizeDocument(scope, original[scope]) },
        }])) as Metadata["documents"],
      };
      await this.persist();
    }
    await this.runSync();
  }
  private async runSync(): Promise<void> {
    if (!this.backend || !this.metadata || this.blocked) return;
    if (this.worker) { this.resyncRequested = true; return this.worker; }
    this.worker = this.performSync().catch(error => {
      const state = error instanceof IdentityMismatch ? "identity"
        : error instanceof SyncConflict ? "conflict"
          : error instanceof SyncRejected ? "rejected" : "offline";
      if (state === "identity" || state === "conflict") this.blocked = true;
      this.report(state, state === "offline"
        ? "Saved on this device · Sync pending"
        : "Saved on this device · Sync needs attention");
    }).finally(() => {
      this.worker = null;
      const again = this.resyncRequested && this.status.state === "synced" &&
        Object.values(this.metadata!.documents).some(doc => doc.pending || doc.inFlight);
      this.resyncRequested = false;
      if (again) {
        void this.runSync();
      }
    });
    return this.worker;
  }
  private async performSync() {
    const backend = this.backend!;
    this.report("syncing", this.status.message);
    const owner = await backend.connect(this.metadata!.ownerId);
    await this.serial(async () => {
      if (this.metadata!.ownerId && this.metadata!.ownerId !== owner) throw new IdentityMismatch();
      this.metadata!.ownerId = owner;
      await this.persist();
    });
    if (!this.pulled) {
      const remote = await backend.read();
      const changed: DocumentScope[] = [];
      await this.serial(async () => {
        for (const row of remote) {
          if (!documentScopes.includes(row.scope) || !Number.isSafeInteger(row.revision) || row.revision < 1) throw new Error("Invalid cloud revision.");
          const raw = normalizeDocument(row.scope, JSON.stringify(row.value));
          const state = this.metadata!.documents[row.scope];
          if (state.inFlight?.id === row.last_operation_id) {
            state.revision = row.revision;
            if (state.pending?.id === state.inFlight.id) state.pending = null;
            state.inFlight = null;
            if (state.pending) continue;
          }
          if (state.pending && raw !== state.pending.raw && row.last_operation_id !== state.pending.id) {
            if (state.revision !== row.revision) throw new SyncConflict();
            continue;
          }
          if (!state.pending || row.last_operation_id === state.pending.id || raw === state.pending.raw) {
            // Do not overwrite a newer local write with an older response.
            state.revision = row.revision;
            state.pending = null;
            state.inFlight = null;
            const previous = await this.local.getItem(documentKeys[row.scope]);
            if (previous !== raw) { await this.local.setItem(documentKeys[row.scope], raw); changed.push(row.scope); }
          }
        }
        await this.persist();
        this.pulled = true;
      });
      for (const scope of changed) for (const listener of this.remoteListeners.get(scope) ?? []) listener();
    }
    // Compact unsent changes to each document, but keep an in-flight ID stable.
    for (;;) {
      const job = await this.serial(async () => {
        const scope = documentScopes.find(scope => this.metadata!.documents[scope].pending || this.metadata!.documents[scope].inFlight);
        if (!scope) return null;
        const state = this.metadata!.documents[scope];
        state.inFlight ??= state.pending;
        await this.persist();
        return { scope, revision: state.revision, pending: { ...state.inFlight! } };
      });
      if (!job) break;
      const row = await backend.put(job.scope, job.pending.raw, job.revision, job.pending.id);
      if (row.scope !== job.scope || row.last_operation_id !== job.pending.id || !Number.isSafeInteger(row.revision) || row.revision < 1 ||
          normalizeDocument(row.scope, JSON.stringify(row.value)) !== job.pending.raw) throw new SyncConflict();
      await this.serial(async () => {
        const current = this.metadata!.documents[job.scope];
        current.revision = row.revision;
        if (current.pending?.id === job.pending.id) current.pending = null;
        if (current.inFlight?.id === job.pending.id) current.inFlight = null;
        await this.persist();
      });
    }
    this.report("synced");
  }
  async getItem(key: string): Promise<string | null> {
    await this.ready();
    return this.serial(() => this.local.getItem(key));
  }
  async multiGet(keys: readonly string[]): Promise<[string, string | null][]> {
    await this.ready();
    return this.serial(async () => Promise.all(keys.map(async key => [key, await this.local.getItem(key)] as [string, string | null])));
  }
  async setItem(key: string, value: string): Promise<void> {
    await this.writeItem(key, value);
  }
  compareAndSetItem(key: string, expected: string | null, value: string): Promise<boolean> {
    return this.writeItem(key, value, expected);
  }
  private async writeItem(key: string, value: string, expected?: string | null): Promise<boolean> {
    await this.ready();
    const accepted = await this.serial(async () => {
      const scope = scopeForKey(key);
      const previous = await this.local.getItem(key);
      // Pulls share this queue. A restored document must be re-read before a
      // caller can enqueue a replacement built from an older local snapshot.
      if (expected !== undefined && previous !== expected) return false;
      if (previous === value) return true;
      if (this.metadata && scope) {
        const raw = normalizeDocument(scope, value);
        this.metadata.documents[scope].pending = { id: this.makeId(), raw };
        await this.persist();
      }
      await this.local.setItem(key, value);
      return true;
    });
    if (accepted) void this.sync();
    return accepted;
  }
  async sync(): Promise<void> { await this.ready(); await this.runSync(); }
}
