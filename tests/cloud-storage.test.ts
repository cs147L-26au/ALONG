import test from 'node:test';
import assert from 'node:assert/strict';
import { CloudStorage, IdentityMismatch, SyncConflict, SyncRejected, SYNC_KEY, BACKUP_KEY, type CloudBackend, type CloudDocument, type LocalStorage } from '../src/storage/CloudStorage.ts';
import { documentKeys, normalizeDocument, type DocumentScope } from '../src/storage/cloudDocuments.ts';
import { initialProfile } from '../src/domain/profile.ts';
import { DEFAULT_SESSION_SETTINGS } from '../src/domain/session.ts';
import { createJournalEntry } from '../src/domain/journal.ts';
const profile = (companion = 'rabbit') => JSON.stringify({ ...initialProfile, companion });
const journal = JSON.stringify({version:1,entries:[createJournalEntry('journal-test','A calm day.','calm','rabbit',1795200000000,'America/Los_Angeles')]});
import { JournalRepository } from '../src/services/journalRepository.ts';
function memory(initial:Record<string,string> = {}) {
  const values = new Map(Object.entries(initial));
  const local:LocalStorage = {async getItem(k){return values.get(k)??null;},async setItem(k,v){values.set(k,v);}};
  return {values,local};
}
function cloud() {
  const rows = new Map<DocumentScope,CloudDocument>(); const calls:{scope:DocumentScope;id:string;revision:number}[]=[];
  let connectError=false; let commitThenFail=false; let beforePut:(()=>Promise<void>)|null=null; let owner='owner-one';
  const backend:CloudBackend={projectId:'https://example.supabase.co',async connect(expected){if(connectError)throw new Error('offline');if(expected&&expected!==owner)throw new IdentityMismatch();return owner;},async read(){return structuredClone([...rows.values()]);},async put(scope,raw,revision,id){
    calls.push({scope,id,revision});if(beforePut)await beforePut();if(connectError)throw new Error('offline');
    const current=rows.get(scope);if(current?.last_operation_id===id){assert.deepEqual(current.value,JSON.parse(raw));return structuredClone(current);}
    if((current?.revision??0)!==revision)throw new SyncConflict();
    const saved={scope,value:JSON.parse(raw),revision:revision+1,last_operation_id:id};rows.set(scope,saved);
    if(commitThenFail){commitThenFail=false;throw new Error('response lost');}return structuredClone(saved);
  }};
  return {backend,rows,calls,setOffline:(v:boolean)=>{connectError=v;},loseResponse:()=>{commitThenFail=true;},gate:(cb:(()=>Promise<void>)|null)=>{beforePut=cb;},setOwner:(v:string)=>{owner=v;}};
}
function ids(){let n=0;return ()=>`operation-${++n}`;}
function deferred(){let resolve!:()=>void;const promise=new Promise<void>(r=>{resolve=r;});return{promise,resolve};}

test('without cloud configuration the adapter preserves existing local behavior',async()=>{
  const m=memory({[documentKeys.profile]:profile()});const store=new CloudStorage(m.local,null);
  assert.equal(await store.getItem(documentKeys.profile),profile());await store.setItem(documentKeys.journal,journal);
  assert.equal(m.values.get(documentKeys.journal),journal);assert.equal(m.values.has(SYNC_KEY),false);assert.equal(store.getStatus().state,'disabled');
});
test('initial migration preserves all three documents, lifetime score, receipts and original backup',async()=>{
  const p=JSON.stringify({...initialProfile,companion:'tabby',familiarity:0,familiarityTotal:109,familiarityResetCount:1,pendingCompanionNotice:true,savedIds:['water','custom-tea'],creditedSessionIds:['old-reward'],customActivities:[{id:'custom-tea',title:'Tea',seconds:120,noTimer:true,createdAt:100}],completed:[{sessionId:'done',activityId:'custom-tea',completedAt:200,reward:5,activitySnapshot:{title:'Tea',seconds:null}}]});
  const settings=JSON.stringify({...DEFAULT_SESSION_SETTINGS,muted:true});const m=memory({[documentKeys.profile]:p,[documentKeys.settings]:settings,[documentKeys.journal]:journal});const c=cloud();
  const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.profile);
  assert.equal(store.getStatus().state,'synced');assert.equal(c.rows.size,3);
  assert.equal(JSON.stringify(c.rows.get('profile')!.value),normalizeDocument('profile',p));assert.deepEqual(c.rows.get('settings')!.value,JSON.parse(settings));assert.deepEqual(c.rows.get('journal')!.value,JSON.parse(journal));
  assert.equal(JSON.parse(m.values.get(BACKUP_KEY)!).profile,p);assert.equal(c.calls.length,3);
  const restored=new CloudStorage(m.local,c.backend,ids());await restored.getItem(documentKeys.profile);assert.equal(c.calls.length,3);
  assert.equal(JSON.parse(m.values.get(SYNC_KEY)!).ownerId,'owner-one');
});
test('missing local documents restore from the same anonymous owner without creating demo data',async()=>{
  const m=memory();const c=cloud();c.rows.set('journal',{scope:'journal',value:JSON.parse(journal),revision:4,last_operation_id:'old'});
  const store=new CloudStorage(m.local,c.backend,ids());assert.equal(await store.getItem(documentKeys.journal),journal);assert.equal(c.calls.length,0);
});
test('offline changes stay local and sync after reconnect without changing activity logic',async()=>{
  const m=memory();const c=cloud();c.setOffline(true);const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.profile);
  await store.setItem(documentKeys.profile,profile());await store.sync();assert.equal(store.getStatus().state,'offline');assert.equal(m.values.get(documentKeys.profile),profile());
  c.setOffline(false);await store.sync();assert.equal(store.getStatus().state,'synced');assert.deepEqual(c.rows.get('profile')!.value,JSON.parse(normalizeDocument('profile',profile())));
});
test('a rejected new-companion profile keeps the queued operation and syncs journal changes after a server fix', async () => {
  const m = memory();
  const remote = cloud();
  const store = new CloudStorage(m.local, remote.backend, ids());
  await store.sync();
  remote.gate(async () => { throw new SyncRejected('Invalid profile document'); });

  const foxProfile = JSON.stringify({
    ...initialProfile,
    companion: 'fox',
    unlockedCompanionIds: ['sleepy', 'rabbit', 'tabby', 'fox'],
    homeCompanionIds: ['sleepy', 'rabbit', 'fox'],
  });
  await store.setItem(documentKeys.profile, foxProfile);
  await store.setItem(documentKeys.journal, journal);
  await store.sync();

  assert.equal(store.getStatus().state, 'rejected');
  assert.equal(await store.getItem(documentKeys.profile), foxProfile);
  assert.equal(await store.getItem(documentKeys.journal), journal);
  assert.equal(remote.rows.size, 0);
  const originalOperation = remote.calls[0].id;

  remote.gate(null);
  const restored = new CloudStorage(m.local, remote.backend, () => 'restart-op');
  await restored.sync();

  assert.equal(restored.getStatus().state, 'synced');
  assert.equal(remote.rows.get('profile')?.last_operation_id, originalOperation);
  assert.deepEqual(remote.rows.get('profile')?.value, JSON.parse(normalizeDocument('profile', foxProfile)));
  assert.deepEqual(remote.rows.get('journal')?.value, JSON.parse(journal));
});
test('journal edit, deletion and day clear survive an in-flight write, offline restart and retry', async () => {
  const day = 86400000;
  const record = (id: string, offset: number) => createJournalEntry(
    'journal-' + id, id, 'calm', 'rabbit', 1795200000000 + offset * day, 'America/Los_Angeles'
  );
  const a = record('clear', 0), b = record('delete', 1), c = record('edit', 1);
  const untouched = { ...record('keep', 2), reply: 'A saved original.', replyId: 'legacy' };
  const rows = [a, record('clear-too', 0), b, c, untouched];
  const m = memory({[documentKeys.profile]: profile(), [documentKeys.settings]: JSON.stringify(DEFAULT_SESSION_SETTINGS),
    [documentKeys.journal]: JSON.stringify({version: 1, entries: rows})});
  const remote = cloud();
  const store = new CloudStorage(m.local, remote.backend, ids());
  const repo = new JournalRepository(store);
  await repo.load();
  const profileBefore = structuredClone(remote.rows.get('profile'));
  const settingsBefore = structuredClone(remote.rows.get('settings'));
  const started = deferred(), release = deferred();
  remote.gate(async () => { started.resolve(); await release.promise; });
  const edited = await repo.edit(c.id, '', 'heavy');
  await started.promise;
  await repo.remove(b.id);
  await repo.clearDay(a.dayKey);
  remote.setOffline(true);
  release.resolve();
  await store.sync();
  assert.equal(store.getStatus().state, 'offline');
  const expected = {version: 1, entries: [edited.entries.find(e => e.id === c.id), untouched]};
  const restored = new CloudStorage(m.local, remote.backend, () => 'restart-op');
  assert.deepEqual(await new JournalRepository(restored).load(), expected);
  remote.setOffline(false);
  await restored.sync();
  assert.equal(restored.getStatus().state, 'synced');
  assert.deepEqual(remote.rows.get('journal')?.value, expected);
  assert.deepEqual(remote.rows.get('profile'), profileBefore);
  assert.deepEqual(remote.rows.get('settings'), settingsBefore);
  assert.deepEqual(await new JournalRepository(restored).reload(), expected);
});
test('a newer change survives an older in-flight acknowledgement',async()=>{
  const m=memory();const c=cloud();const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.profile);
  const entered=deferred(),release=deferred();let first=true;c.gate(async()=>{if(first){first=false;entered.resolve();await release.promise;}});
  await store.setItem(documentKeys.profile,profile('rabbit'));await entered.promise;await store.setItem(documentKeys.profile,profile('tabby'));release.resolve();await store.sync();
  assert.equal((c.rows.get('profile')!.value as any).companion,'tabby');assert.equal(c.rows.get('profile')!.revision,2);assert.equal(JSON.parse(m.values.get(SYNC_KEY)!).documents.profile.pending,null);
});
test('server success with lost response retries the original operation before a newer write',async()=>{
  const m=memory();const c=cloud();const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.profile);
  c.loseResponse();await store.setItem(documentKeys.profile,profile('rabbit'));await store.sync();assert.equal(store.getStatus().state,'offline');
  const originalId=c.calls[0].id;c.setOffline(true);await store.setItem(documentKeys.profile,profile('tabby'));await store.sync();c.setOffline(false);await store.sync();
  assert.equal(c.rows.get('profile')!.revision,2);assert.equal((c.rows.get('profile')!.value as any).companion,'tabby');assert.ok(c.calls.filter(call=>call.id===originalId).length>=2);
});
test('restart recovers a lost acknowledgement and the latest queued value',async()=>{
  const m=memory();const c=cloud();const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.profile);
  c.loseResponse();await store.setItem(documentKeys.profile,profile());await store.sync();c.setOffline(true);await store.setItem(documentKeys.profile,profile('tabby'));await store.sync();
  c.setOffline(false);let n=100;const restored=new CloudStorage(m.local,c.backend,()=>`restart-${++n}`);await restored.getItem(documentKeys.profile);
  assert.equal((c.rows.get('profile')!.value as any).companion,'tabby');assert.equal(c.rows.get('profile')!.revision,2);
});
test('write-ahead state restores a cache write interrupted by process exit',async()=>{
  const m=memory();const c=cloud();c.setOffline(true);const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.profile);
  const original=m.local.setItem;m.local.setItem=async(k,v)=>{if(k===documentKeys.profile)throw new Error('cache write interrupted');return original(k,v);};
  await assert.rejects(store.setItem(documentKeys.profile,profile()));m.local.setItem=original;
  const restored=new CloudStorage(m.local,c.backend,ids());assert.equal(await restored.getItem(documentKeys.profile),normalizeDocument('profile',profile()));c.setOffline(false);await restored.sync();assert.equal(c.rows.size,1);
});
test('unknown cloud revision cannot silently overwrite local data',async()=>{
  const m=memory({[documentKeys.profile]:profile('rabbit')});const c=cloud();c.rows.set('profile',{scope:'profile',value:JSON.parse(profile('tabby')),revision:7,last_operation_id:'other'});
  const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.profile);assert.equal(store.getStatus().state,'conflict');assert.equal(m.values.get(documentKeys.profile),profile('rabbit'));assert.equal(c.calls.length,0);
  await store.setItem(documentKeys.profile,profile('sleepy'));assert.equal(m.values.get(documentKeys.profile),profile('sleepy'));
});
test('identity mismatch blocks upload but preserves later local writes across restart',async()=>{
  const m=memory({[documentKeys.profile]:profile()});const c=cloud();const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.profile);
  c.setOwner('different-owner');await store.sync();assert.equal(store.getStatus().state,'identity');const count=c.calls.length;await store.setItem(documentKeys.profile,profile('tabby'));
  const restored=new CloudStorage(m.local,c.backend,ids());assert.equal(await restored.getItem(documentKeys.profile),normalizeDocument('profile',profile('tabby')));assert.equal(c.calls.length,count);
});
test('switching cloud projects keeps the original owner and unsent data isolated',async()=>{
  const m=memory();const c=cloud();c.setOffline(true);const store=new CloudStorage(m.local,c.backend,ids());await store.setItem(documentKeys.profile,profile());
  const other=cloud();other.backend.projectId='https://other.supabase.co';const switched=new CloudStorage(m.local,other.backend,ids());await switched.getItem(documentKeys.profile);assert.equal(switched.getStatus().state,'identity');await switched.setItem(documentKeys.profile,profile('tabby'));
  assert.equal(other.calls.length,0);assert.equal(JSON.parse(m.values.get(SYNC_KEY)!).projectId,c.backend.projectId);
});
test('malformed sync metadata does not overwrite readable legacy documents',async()=>{
  const m=memory({[SYNC_KEY]:'broken',[documentKeys.profile]:profile()});const c=cloud();const store=new CloudStorage(m.local,c.backend,ids());assert.equal(await store.getItem(documentKeys.profile),profile());assert.equal(store.getStatus().state,'identity');assert.equal(c.calls.length,0);
});
test('remote restoration notifies document readers while unrelated scopes stay unchanged',async()=>{
  const m=memory();const c=cloud();c.setOffline(true);const store=new CloudStorage(m.local,c.backend,ids());await store.getItem(documentKeys.journal);
  let changes=0;const off=store.subscribeDocument('journal',()=>{changes++;});c.rows.set('journal',{scope:'journal',value:JSON.parse(journal),revision:1,last_operation_id:'server'});c.setOffline(false);await store.sync();off();
  assert.equal(changes,1);assert.equal(await store.getItem(documentKeys.journal),journal);assert.equal(await store.getItem(documentKeys.profile),null);
});

test('reconnect restoration between journal read and clear retains the server’s other dates', async () => {
  const record = (id: string, days: number) => createJournalEntry(
    'journal-' + id, id, 'calm', 'rabbit', 1795200000000 + days * 86400000, 'UTC'
  );
  const target = record('target', 0), deleted = record('deleted', 1), added = record('added', 2);
  const initial = {version: 1, entries: [target, deleted]};
  const updated = {version: 1, entries: [target, added]};
  const m = memory({[documentKeys.journal]: JSON.stringify(initial), [documentKeys.profile]: profile(),
    [documentKeys.settings]: JSON.stringify(DEFAULT_SESSION_SETTINGS)});
  const remote = cloud();
  const first = new CloudStorage(m.local, remote.backend, ids());
  await first.getItem(documentKeys.journal);
  const original = remote.rows.get('journal')!;
  const profileBefore = structuredClone(remote.rows.get('profile'));
  const settingsBefore = structuredClone(remote.rows.get('settings'));
  remote.rows.set('journal', {scope: 'journal', value: updated, revision: original.revision + 1, last_operation_id: 'remote-edit'});
  remote.setOffline(true);
  const store = new CloudStorage(m.local, remote.backend, () => 'clear-old-day');
  const repo = new JournalRepository(store);
  assert.deepEqual(await repo.load(), initial);

  const readingServer = deferred(), releaseServer = deferred();
  const readServer = remote.backend.read;
  remote.backend.read = async () => {
    readingServer.resolve();
    await releaseServer.promise;
    return readServer();
  };
  remote.setOffline(false);
  const sync = store.sync();
  await readingServer.promise;

  const readingCache = deferred(), releaseCache = deferred();
  const readCache = m.local.getItem;
  let held = false;
  m.local.getItem = async key => {
    const raw = await readCache(key);
    if (key === documentKeys.journal && !held) {
      held = true;
      readingCache.resolve();
      await releaseCache.promise;
    }
    return raw;
  };
  const clearing = repo.clearDay(target.dayKey);
  await readingCache.promise;
  releaseServer.resolve();
  await new Promise<void>(resolve => setImmediate(resolve)); // Queue the restore behind the local read.
  releaseCache.resolve();
  const expected = {version: 1, entries: [added]};
  assert.deepEqual(await clearing, expected);
  await sync;
  await store.sync();
  assert.equal(store.getStatus().state, 'synced');
  assert.deepEqual(remote.rows.get('journal')?.value, expected);
  assert.deepEqual(await repo.reload(), expected);
  assert.deepEqual(remote.rows.get('profile'), profileBefore);
  assert.deepEqual(remote.rows.get('settings'), settingsBefore);
});
