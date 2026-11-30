import assert from "node:assert/strict";
import test from "node:test";
import { loadPoem, RepeatedPoemError } from "../src/services/poetry.ts";

const poem = { title: "A little poem", author: "An author", lines: ["A line", "", "Another line"] };
const another = { ...poem, title: "Another poem" };

test("requests random short poetry and preserves stanza breaks", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => Response.json([{ ...poem, ignored: true }]));
  assert.deepEqual(await loadPoem(), poem);
  assert.equal(String(request.mock.calls[0].arguments[0]), "https://poetrydb.org/linecount,random/-20;1");
});

test("falls back to ordinary random if the short-poem query has no results", async t => {
  const request = t.mock.method(globalThis, "fetch", async (url: string) =>
    url.includes("linecount") ? Response.json({ status: 404, reason: "Not found" }) : Response.json([poem]));
  assert.deepEqual(await loadPoem(), poem);
  assert.equal(request.mock.calls.length, 2);
  assert.equal(request.mock.calls[1].arguments[0], "https://poetrydb.org/random/1");
});

test("retries a repeated title and author before returning another poem", async t => {
  let count = 0;
  const request = t.mock.method(globalThis, "fetch", async () => Response.json([++count === 1 ?
    { ...poem, title: ` ${poem.title.toUpperCase()} ` } : another]));
  assert.deepEqual(await loadPoem(undefined, poem), another);
  assert.equal(request.mock.calls.length, 2);
});

test("stops after three repeated selections instead of changing to the same poem", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => Response.json([poem]));
  await assert.rejects(loadPoem(undefined, poem), RepeatedPoemError);
  assert.equal(request.mock.calls.length, 3);
});

test("rejects HTTP errors after bounded fallback", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => Response.json([poem], { status: 503 }));
  await assert.rejects(loadPoem(), /503/);
  assert.equal(request.mock.calls.length, 2);
});

test("rejects malformed or empty fields, non-string lines, and invalid JSON", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => Response.json([{ ...poem, lines: ["Hello", 42] }]));
  await assert.rejects(loadPoem(), /response/i);
  for (const invalid of [{ ...poem, title: " " }, { ...poem, author: 42 }, { ...poem, lines: ["", " "] }]) {
    request.mock.mockImplementation(async () => Response.json([invalid]));
    await assert.rejects(loadPoem(), /response/i);
  }
  request.mock.mockImplementation(async () => new Response("invalid JSON"));
  await assert.rejects(loadPoem(), /response/i);
});

test("rejects oversized body and content-length", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => Response.json([{ ...poem, lines: ["x".repeat(70_000)] }]));
  await assert.rejects(loadPoem(), /large/i);
  request.mock.mockImplementation(async () => Response.json([poem], { headers: { "content-length": "70000" } }));
  await assert.rejects(loadPoem(), /large/i);
});

test("does not request when already cancelled", async t => {
  const request = t.mock.method(globalThis, "fetch");
  await assert.rejects(loadPoem(AbortSignal.abort()), /aborted/i);
  assert.equal(request.mock.calls.length, 0);
});

test("forwards cancellation without starting a fallback request", async t => {
  const controller = new AbortController();
  const request = t.mock.method(globalThis, "fetch", async (_url: string, options: RequestInit) =>
    new Promise<Response>((_resolve, reject) => options.signal?.addEventListener("abort", () => reject(new Error("aborted")))));
  const pending = loadPoem(controller.signal);
  controller.abort();
  await assert.rejects(pending, /aborted/);
  assert.equal(request.mock.calls.length, 1);
});

test("aborts a stalled request after eight seconds without fallback", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const request = t.mock.method(globalThis, "fetch", async (_url: string, options: RequestInit) =>
    new Promise<Response>((_resolve, reject) => options.signal?.addEventListener("abort", () => reject(new Error("aborted")))));
  const pending = assert.rejects(loadPoem(), /aborted/);
  t.mock.timers.tick(8_000);
  await pending;
  assert.equal(request.mock.calls.length, 1);
});

test("rejects a late response even when fetch ignores cancellation", async t => {
  const controller = new AbortController();
  t.mock.method(globalThis, "fetch", async () => { controller.abort(); return Response.json([poem]); });
  await assert.rejects(loadPoem(controller.signal), /aborted/);
});
