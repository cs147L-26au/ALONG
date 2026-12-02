import type { Database } from "../types/database";
import type { SupabaseClient } from "@supabase/supabase-js";
import { IdentityMismatch, SyncConflict, SyncRejected, type CloudBackend, type CloudDocument } from "./CloudStorage.ts";
import { documentScopes, type DocumentScope } from "./cloudDocuments.ts";

function cloudRow(value: unknown): CloudDocument {
  if (!value || typeof value !== "object") throw new Error("Invalid cloud response.");
  const row = value as CloudDocument;
  if (!documentScopes.includes(row.scope) || !Number.isSafeInteger(row.revision) || row.revision < 1 || typeof row.last_operation_id !== "string") throw new Error("Invalid cloud response.");
  return row;
}

export function makeSupabaseBackend(getClient: () => SupabaseClient<Database>, projectId: string): CloudBackend {
  let owner: string | null = null;
  return {
    projectId,
    async connect(expectedOwner) {
      const api = getClient();
      const restored = await api.auth.getSession();
      if (restored.error) throw restored.error;
      let session = restored.data.session;
      if (!session) {
        if (expectedOwner) throw new IdentityMismatch();
        const created = await api.auth.signInAnonymously();
        if (created.error || !created.data.session) throw created.error ?? new Error("Anonymous sign-in unavailable.");
        session = created.data.session;
      }
      if (expectedOwner && session.user.id !== expectedOwner) throw new IdentityMismatch();
      owner = session.user.id;
      return owner;
    },
    async read() {
      if (!owner) throw new IdentityMismatch();
      const { data, error } = await getClient().from("along_documents")
        .select("scope,value,revision,last_operation_id").eq("user_id", owner);
      if (error) throw error;
      return (data ?? []).map(cloudRow);
    },
    async put(scope: DocumentScope, raw, revision, operationId) {
      const { data, error } = await getClient().rpc("along_put_document", {
        p_scope: scope, p_value: JSON.parse(raw), p_expected_revision: revision, p_operation_id: operationId,
      });
      if (error?.code === "40001") throw new SyncConflict();
      if (error?.code === "22023") throw new SyncRejected(error.message);
      if (error) throw error;
      return cloudRow(data);
    },
  };
}
