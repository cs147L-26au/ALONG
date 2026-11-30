import assert from "node:assert/strict";
import test from "node:test";
import { ReadingStore } from "../src/services/readingStore.ts";
import { RepeatedPoemError, type Poem } from "../src/services/poetry.ts";

const poem: Poem = { title: "First", author: "Author", lines: ["A line"] };
const another = { ...poem, title: "Second" };
const tick = () => new Promise<void>(resolve => setImmediate(resolve));
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

test("setup, session, close/reopen and continuation retain the same poem without fetching", async () => {
  let requests = 0;
  const store = new ReadingStore(async () => { requests++; return poem; });
  store.open("setup"); await tick();
  store.close("setup"); store.open("setup");
  store.shareWith("setup", "session:1");
  assert.equal(store.getSnapshot().viewer, null);
  store.open("session:1");
  store.close("setup"); // Cleanup of the background setup must not close the session reader.
  assert.equal(store.getSnapshot().viewer, "session:1");
  store.close("session:1"); store.open("session:1");
  assert.deepEqual(store.getSnapshot().poem, poem);
  assert.equal(requests, 1);
});

test("starting with personal reading does not fetch; first session open can fetch", async () => {
  let requests = 0;
  const store = new ReadingStore(async () => { requests++; return poem; });
  store.shareWith("setup", "session:1");
  assert.equal(requests, 0);
  store.open("session:1"); await tick();
  assert.equal(requests, 1);
  assert.deepEqual(store.getSnapshot().poem, poem);
});

test("refresh passes the previous poem and prevents concurrent requests", async () => {
  const pending = deferred<Poem>();
  let requests = 0;
  const store = new ReadingStore(async (_signal, previous) => {
    if (++requests === 1) return poem;
    assert.deepEqual(previous, poem);
    return pending.promise;
  });
  store.open("setup"); await tick();
  const refreshing = store.refresh("setup");
  await store.refresh("setup"); store.open("setup");
  assert.equal(requests, 2);
  assert.deepEqual(store.getSnapshot().poem, poem);
  pending.resolve(another); await refreshing;
  assert.deepEqual(store.getSnapshot().poem, another);
});

test("failed refresh keeps previous reading, and repeated responses have a clear message", async () => {
  let requests = 0;
  const store = new ReadingStore(async () => {
    if (++requests === 1) return poem;
    if (requests === 2) throw new Error("offline");
    throw new RepeatedPoemError();
  });
  store.open("setup"); await tick();
  await store.refresh("setup");
  assert.deepEqual(store.getSnapshot().poem, poem);
  assert.match(store.getSnapshot().error!, /current reading is still here/);
  await store.refresh("setup");
  assert.match(store.getSnapshot().error!, /different poem/);
  assert.deepEqual(store.getSnapshot().poem, poem);
});

test("initial failure can retry successfully", async () => {
  let requests = 0;
  const store = new ReadingStore(async () => { if (++requests === 1) throw new Error("offline"); return poem; });
  store.open("setup"); await tick();
  assert.match(store.getSnapshot().error!, /own reading/);
  assert.equal(store.getSnapshot().loading, false);
  await store.refresh("setup");
  assert.deepEqual(store.getSnapshot().poem, poem);
  assert.equal(store.getSnapshot().error, null);
});

test("closing cancels in-flight work; late results and finally cannot overwrite a newer request", async () => {
  const first = deferred<Poem>(), second = deferred<Poem>();
  const signals: AbortSignal[] = [];
  const store = new ReadingStore(async signal => {
    signals.push(signal!);
    return signals.length === 1 ? first.promise : second.promise;
  });
  store.open("setup"); store.close("setup");
  assert.equal(signals[0].aborted, true);
  store.open("setup");
  first.resolve(poem); await tick();
  assert.equal(store.getSnapshot().poem, null);
  assert.equal(store.getSnapshot().loading, true);
  second.resolve(another); await tick();
  assert.deepEqual(store.getSnapshot().poem, another);
  assert.equal(store.getSnapshot().loading, false);
});

test("a new flow clears the prior poem, aborts refresh, and ignores stale errors", async () => {
  const pending = deferred<Poem>();
  let calls = 0, oldSignal: AbortSignal | undefined;
  const store = new ReadingStore(async signal => {
    calls++;
    if (calls === 1) return poem;
    if (calls === 2) { oldSignal = signal; return pending.promise; }
    return another;
  });
  store.open("old"); await tick();
  const refreshing = store.refresh("old");
  store.open("new"); await tick();
  assert.equal(oldSignal?.aborted, true);
  pending.reject(new Error("late failure")); await refreshing;
  assert.deepEqual(store.getSnapshot().poem, another);
  assert.equal(store.getSnapshot().error, null);
  assert.equal(store.getSnapshot().viewer, "new");
});

test("subscriptions receive updates and stop after unsubscribe", async () => {
  const store = new ReadingStore(async () => poem);
  let updates = 0;
  const unsubscribe = store.subscribe(() => updates++);
  store.open("setup"); await tick();
  assert.ok(updates > 0);
  unsubscribe(); const count = updates;
  store.close("setup");
  assert.equal(updates, count);
});
