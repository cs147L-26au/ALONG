import assert from "node:assert/strict";
import test from "node:test";

import { loadPoem } from "../src/services/poetry.ts";

const poem = {
  title: "I Wandered Lonely As a Cloud",
  author: "William Wordsworth",
  lines: [
    "I wandered lonely as a cloud",
    "",
    "That floats on high o’er vales and hills,",
  ],
};

test("retrieves the selected poem and preserves stanza breaks", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json([{ ...poem, ignored: true }]),
  );
  assert.deepEqual(await loadPoem(), poem);
  assert.match(
    String(request.mock.calls[0].arguments[0]),
    /^https:\/\/poetrydb\.org\/title\//,
  );
});

test("rejects HTTP errors before parsing a response", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json([poem], { status: 503 }),
  );
  await assert.rejects(loadPoem(), /503/);
});

test("rejects a response containing a different poem", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json([{ ...poem, title: "A different poem" }]),
  );
  await assert.rejects(loadPoem(), /response/i);
});

test("rejects malformed poem lines and invalid JSON", async (t) => {
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json([{ ...poem, lines: ["Hello", 42] }]),
  );
  await assert.rejects(loadPoem(), /response/i);
  request.mock.mockImplementation(async () => new Response("invalid JSON"));
  await assert.rejects(loadPoem(), /response/i);
});

test("rejects an oversized payload", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json([{ ...poem, lines: ["x".repeat(20_000)] }]),
  );
  await assert.rejects(loadPoem(), /large/i);
});

test("forwards cancellation to the request", async (t) => {
  const controller = new AbortController();
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, options: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        options.signal?.addEventListener("abort", () =>
          reject(new Error("aborted")),
        );
      });
    },
  );
  const pending = loadPoem(controller.signal);
  controller.abort();
  await assert.rejects(pending, /aborted/);
});

test("aborts a stalled request after eight seconds", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, options: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        options.signal?.addEventListener("abort", () =>
          reject(new Error("aborted")),
        );
      });
    },
  );
  const pending = assert.rejects(loadPoem(), /aborted/);
  t.mock.timers.tick(8_000);
  await pending;
});
