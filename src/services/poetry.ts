export type Poem = {
  title: string;
  author: string;
  lines: string[];
};

const TITLE = "I Wandered Lonely As a Cloud";
const AUTHOR = "William Wordsworth";
const ENDPOINT =
  "https://poetrydb.org/title/I%20wandered%20lonely%20as%20a%20cloud/title,author,lines";
const MAX_RESPONSE_SIZE = 16_384;
const INVALID_RESPONSE = "Unexpected response from PoetryDB.";

export async function loadPoem(signal?: AbortSignal): Promise<Poem> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) {
    throw new Error("Poem request aborted.");
  }

  signal?.addEventListener("abort", cancel);
  const timeout = setTimeout(cancel, 8_000);

  try {
    const response = await fetch(ENDPOINT, { signal: controller.signal });
    if (!response.ok) {
      throw new Error("PoetryDB returned HTTP " + response.status + ".");
    }
    if (Number(response.headers.get("content-length")) > MAX_RESPONSE_SIZE) {
      throw new Error("PoetryDB response was too large.");
    }
    const body = await response.text();
    if (body.length > MAX_RESPONSE_SIZE) {
      throw new Error("PoetryDB response was too large.");
    }

    let payload: unknown;
    try {
      payload = JSON.parse(body);
    } catch {
      throw new Error(INVALID_RESPONSE);
    }
    if (!Array.isArray(payload) || payload.length !== 1) {
      throw new Error(INVALID_RESPONSE);
    }
    const poem = payload[0];
    if (
      !poem ||
      poem.title !== TITLE ||
      poem.author !== AUTHOR ||
      !Array.isArray(poem.lines) ||
      !poem.lines.every((line: unknown) => typeof line === "string") ||
      !poem.lines.some((line: string) => line.trim().length > 0)
    ) {
      throw new Error(INVALID_RESPONSE);
    }
    return { title: poem.title, author: poem.author, lines: poem.lines };
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", cancel);
  }
}
