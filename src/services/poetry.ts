export type Poem = {
  title: string;
  author: string;
  lines: string[];
};

const SHORT_POEM = "https://poetrydb.org/linecount,random/-20;1";
const RANDOM_POEM = "https://poetrydb.org/random/1";
const MAX_RESPONSE_SIZE = 65_536;
const INVALID_RESPONSE = "Unexpected response from PoetryDB.";

export class RepeatedPoemError extends Error {
  constructor() {
    super("PoetryDB did not return a different poem. Please try again.");
    this.name = "RepeatedPoemError";
  }
}

function samePoem(a: Poem, b: Poem) {
  return a.title.trim().toLowerCase() === b.title.trim().toLowerCase() &&
    a.author.trim().toLowerCase() === b.author.trim().toLowerCase();
}

async function requestPoem(url: string, signal: AbortSignal): Promise<Poem> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`PoetryDB returned HTTP ${response.status}.`);
  if (Number(response.headers.get("content-length")) > MAX_RESPONSE_SIZE) {
    throw new Error("PoetryDB response was too large.");
  }
  const body = await response.text();
  if (body.length > MAX_RESPONSE_SIZE) throw new Error("PoetryDB response was too large.");
  let payload: unknown;
  try { payload = JSON.parse(body); } catch { throw new Error(INVALID_RESPONSE); }
  if (!Array.isArray(payload) || payload.length !== 1) throw new Error(INVALID_RESPONSE);
  const poem = payload[0];
  if (!poem || typeof poem.title !== "string" || !poem.title.trim() ||
    typeof poem.author !== "string" || !poem.author.trim() ||
    !Array.isArray(poem.lines) ||
    !poem.lines.every((line: unknown) => typeof line === "string") ||
    !poem.lines.some((line: string) => line.trim())) {
    throw new Error(INVALID_RESPONSE);
  }
  return { title: poem.title, author: poem.author, lines: poem.lines };
}

// Prefer <=20 lines. If that query fails, use the ordinary random endpoint.
// All attempts share one eight-second budget; repeated results are bounded.
export async function loadPoem(signal?: AbortSignal, previous?: Poem): Promise<Poem> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) throw new Error("Poem request aborted.");
  signal?.addEventListener("abort", cancel, { once: true });
  const timeout = setTimeout(cancel, 8_000);
  let endpoint = SHORT_POEM;
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      let poem: Poem;
      try {
        poem = await requestPoem(endpoint, controller.signal);
      } catch (error) {
        if (controller.signal.aborted) throw new Error("Poem request aborted.");
        if (endpoint === RANDOM_POEM) throw error;
        endpoint = RANDOM_POEM;
        poem = await requestPoem(endpoint, controller.signal);
      }
      if (controller.signal.aborted) throw new Error("Poem request aborted.");
      if (!previous || !samePoem(poem, previous)) return poem;
    }
    throw new RepeatedPoemError();
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", cancel);
  }
}
