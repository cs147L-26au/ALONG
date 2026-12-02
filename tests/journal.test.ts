import test from 'node:test';
import assert from 'node:assert/strict';
import { createJournalEntry, parseJournal, localDayKey, entriesForDay, momentError, moodReplies, replyForMoment, dayExamples, defaultReply } from '../src/domain/journal.ts';
import { JournalRepository, JOURNAL_KEY } from '../src/services/journalRepository.ts';
import { CloudStorage, type LocalStorage } from '../src/storage/CloudStorage.ts';
const now = Date.parse('2026-11-20T20:00:00Z');
const entry = (id = 'journal-one') => createJournalEntry(id, 'A quiet afternoon.\nA cup of tea.', 'calm', 'rabbit', now, 'America/Los_Angeles');
function memory(initial: Record<string,string> = {}) {
  const values = new Map(Object.entries(initial));
  const writes: string[] = [];
  const local: LocalStorage = { async getItem(key) { return values.get(key) ?? null; }, async setItem(key, value) { values.set(key, value); writes.push(key); } };
  return { values, writes, local, storage: new CloudStorage(local, null) };
}
test('sharing requires a mood or nonblank text and enforces the text limit', () => {
  assert.ok(momentError(' \n ', null));
  assert.equal(momentError('', 'heavy'), null);
  assert.equal(momentError('今天很好', null), null);
  assert.equal(momentError('a'.repeat(2000), null), null);
  assert.ok(momentError('a'.repeat(2001), 'calm'));
  assert.throws(() => createJournalEntry('journal-x', '', null, 'sleepy', now));
  assert.throws(() => createJournalEntry('journal-x', 'hi', 'unknown' as never, 'sleepy', now));
  assert.throws(() => createJournalEntry('journal-x', 'hi', null, 'unknown' as never, now));
});
test('journal preserves paragraphs, the original companion and exactly one saved fixed reply', () => {
  const record = entry();
  assert.equal(record.text, 'A quiet afternoon.\nA cup of tea.');
  assert.equal(record.companionId, 'rabbit');
  assert.equal(record.reply, moodReplies.calm);
  for (const [mood, reply] of Object.entries(moodReplies)) assert.equal(replyForMoment('', mood as never).reply, reply);
  for (const example of dayExamples) assert.equal(replyForMoment(` ${example.text.toUpperCase()} `, null).reply, example.reply);
  assert.equal(replyForMoment('Some other words', null).reply, defaultReply);
  assert.equal(createJournalEntry('journal-mood', '  ', 'heavy', 'sleepy', now).text, '');
});
test('day keys use the share timezone, including midnight and daylight saving boundaries', () => {
  assert.equal(localDayKey(Date.parse('2026-11-21T07:59:59Z'), 'America/Los_Angeles'), '2026-11-20');
  assert.equal(localDayKey(Date.parse('2026-11-21T08:00:00Z'), 'America/Los_Angeles'), '2026-11-21');
  assert.equal(localDayKey(Date.parse('2026-11-01T08:30:00Z'), 'America/Los_Angeles'), '2026-11-01');
  assert.equal(localDayKey(Date.parse('2026-11-01T09:30:00Z'), 'America/Los_Angeles'), '2026-11-01');
  assert.equal(localDayKey(now, 'Asia/Shanghai'), '2026-11-21');
});
test('today filtering keeps older days in storage and preserves chronological order', () => {
  const first = entry('journal-first');
  const later = createJournalEntry('journal-later', 'Later', null, 'tabby', now + 1000, first.timezone);
  const old = createJournalEntry('journal-old', 'Yesterday', null, 'sleepy', now - 86400000, first.timezone);
  const journal = { version: 1 as const, entries: [later, old, first] };
  assert.deepEqual(entriesForDay(journal, first.dayKey).map(item => item.id), [first.id, later.id]);
  assert.equal(journal.entries.length, 3);
  assert.equal(journal.entries[0].id, later.id);
});
test('parsing deduplicates and rejects malformed records while retaining saved replies', () => {
  const saved = { ...entry(), reply: 'A previously saved response.', replyId: 'old-rule-v0' };
  const raw = JSON.stringify({ version: 1, entries: [null, {...saved, id: 'journal-bad', dayKey:'2026-02-30'}, saved, saved, {...saved,id:'journal-bad2',timezone:'bad/zone'}, {...saved,id:'journal-bad3',text:'a'.repeat(2001)}] });
  assert.deepEqual(parseJournal(raw).entries, [saved]);
  assert.deepEqual(parseJournal(null).entries, []);
  assert.throws(() => parseJournal('{broken'));
  assert.throws(() => parseJournal('{"version":2,"entries":[]}'));
});
test('duplicate submissions and a fresh repository do not duplicate records or regenerate replies', async () => {
  const store = memory(); const repository = new JournalRepository(store.storage); const record = entry();
  await Promise.all([repository.append(record), repository.append(record)]);
  assert.equal(store.writes.length, 1);
  assert.deepEqual((await new JournalRepository(store.storage).load()).entries, [record]);
});
test('write failure retains prior entries and retry is possible with the same ID', async () => {
  const store = memory(); const repository = new JournalRepository(store.storage);
  await repository.append(entry());
  let fail = true; const original = store.local.setItem;
  store.local.setItem = async (key, value) => { if (fail) throw new Error('disk full'); await original(key,value); };
  const next = entry('journal-next');
  await assert.rejects(repository.append(next));
  assert.deepEqual((await repository.load()).entries.map(item => item.id), ['journal-one']);
  fail = false; await repository.append(next); await repository.append(next);
  assert.equal((await repository.load()).entries.length, 2);
});
test('a pending share completes before clear and cannot resurrect cleared entries', async () => {
  let release!: () => void; const held = new Promise<void>(resolve => { release = resolve; });
  const store = memory(); const original = store.local.setItem; let first = true;
  store.local.setItem = async (key,value) => { if(first) { first=false; await held; } await original(key,value); };
  const repository = new JournalRepository(store.storage);
  const pending = repository.append(entry()); const clearing = repository.clearDay(entry().dayKey);
  release(); await pending; await clearing;
  assert.equal((await repository.load()).entries.length, 0);
  assert.equal((await new JournalRepository(store.storage).load()).entries.length, 0);
});
test('clear removes only the captured day, leaving prior days and unrelated keys intact', async () => {
  const store = memory({ profile: '{"familiarity":26,"history":["walk"]}', settings:'{"mute":true}', custom:'["read"]' });
  const repository = new JournalRepository(store.storage);
  await repository.append(entry());
  await repository.append(createJournalEntry('journal-past', '', 'bright', 'tabby', now - 86400000, 'America/Los_Angeles'));
  await repository.clearDay(entry().dayKey);
  assert.equal(store.values.get('profile'), '{"familiarity":26,"history":["walk"]}');
  assert.equal(store.values.get('settings'), '{"mute":true}');
  assert.equal(store.values.get('custom'), '["read"]');
  assert.ok(store.writes.every(key => key === JOURNAL_KEY));
  assert.deepEqual(JSON.parse(store.values.get(JOURNAL_KEY)!).entries.map((item: {id: string}) => item.id), ['journal-past']);
});
test('failed clear keeps the journal and does not block the next clear', async () => {
  const store=memory(); const repository=new JournalRepository(store.storage); await repository.append(entry());
  const original=store.local.setItem; store.local.setItem=async()=>{throw new Error('disk full');};
  await assert.rejects(repository.clearDay(entry().dayKey)); assert.equal((await repository.load()).entries.length,1);
  store.local.setItem=original; await repository.clearDay(entry().dayKey); assert.equal((await repository.load()).entries.length,0);
});
test('unreadable storage is not silently overwritten by share, and load can retry', async () => {
  const store=memory({[JOURNAL_KEY]:'broken'}); const repository=new JournalRepository(store.storage);
  await assert.rejects(repository.load()); await assert.rejects(repository.append(entry()));
  assert.equal(store.writes.length,0);
  store.values.set(JOURNAL_KEY,JSON.stringify({version:1,entries:[entry()]}));
  assert.equal((await repository.load()).entries.length,1);
});

test('archive dates are unique and sorted with an empty today included', async () => {
  const { archiveDays } = await import('../src/domain/journal.ts');
  const past = createJournalEntry('journal-past', '', 'mixed', 'tabby', now - 86400000, 'UTC');
  const data = { version: 1 as const, entries: [past, entry(), entry('journal-other')] };
  assert.deepEqual(archiveDays(data, '2026-11-21'), ['2026-11-21', '2026-11-20', '2026-11-19']);
  assert.deepEqual(archiveDays(data, past.dayKey), ['2026-11-20', '2026-11-19']);
});
test('edit preserves original identity, date and author, delete removes one entry, empty day writes nothing', async () => {
  const first = { ...entry(), reply: 'Saved reply', replyId: 'old-rules' };
  const keep = { ...entry('journal-keep'), reply: 'Another saved reply', replyId: 'legacy' };
  const store = memory({ [JOURNAL_KEY]: JSON.stringify({ version: 1, entries: [first, keep] }) });
  const repo = new JournalRepository(store.storage);
  await assert.rejects(repo.edit(first.id, '   ', null));
  await repo.clearDay('2026-11-01');
  assert.equal(store.writes.length, 0);
  assert.deepEqual((await repo.edit(first.id, '   ', 'mixed')).entries, [
    { ...first, text: '', mood: 'mixed', ...replyForMoment('', 'mixed') }, keep
  ]);
  await repo.edit(first.id, dayExamples[0].text, null);
  assert.equal((await repo.reload()).entries[0].reply, dayExamples[0].reply);
  await repo.remove(first.id);
  assert.deepEqual((await new JournalRepository(store.storage).load()).entries, [keep]);
  await assert.rejects(repo.edit(first.id, 'stale editor', null));
  assert.deepEqual((await repo.reload()).entries, [keep]);
});

test('stored archive key and actual reply are authoritative when loading an old entry', () => {
  const saved = { ...entry(), dayKey: '2026-11-19', reply: 'A historical reply.', replyId: 'legacy' };
  assert.deepEqual(parseJournal(JSON.stringify({version: 1, entries: [saved]})).entries, [saved]);
});

test('a mutation includes other dates restored after the archive was opened', async () => {
  const loaded = entry();
  const store = memory({[JOURNAL_KEY]: JSON.stringify({version: 1, entries: [loaded]})});
  const repo = new JournalRepository(store.storage);
  await repo.load();
  const restored = createJournalEntry('journal-restored', 'Earlier moment', 'bright', 'tabby', now - 86400000, 'UTC');
  store.values.set(JOURNAL_KEY, JSON.stringify({version: 1, entries: [loaded, restored]}));
  await repo.clearDay(loaded.dayKey);
  assert.deepEqual((await repo.reload()).entries, [restored]);
});


test("a newly available companion survives a serialized journal read", () => {
  const entry = createJournalEntry("journal-new-friend", "Tea", "calm", "fox", now);
  const restored = parseJournal(JSON.stringify({ version: 1, entries: [entry] }));
  assert.equal(restored.entries[0]?.companionId, "fox");
});
