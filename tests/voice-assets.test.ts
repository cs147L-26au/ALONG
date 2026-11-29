import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import crypto from "node:crypto";
import { companionPrompts, customPrompts } from "../src/data/companionPrompts.ts";
const root = new URL("../", import.meta.url);
const manifest = JSON.parse(
  fs.readFileSync(new URL("assets/voices/manifest.json", root), "utf8"),
) as {
  companions: Record<
    string,
    Record<
      string,
      {
        src: string;
        text: string;
        bytes: number;
        sha256: string;
        duration: number;
      }[]
    >
  >;
};
test("all 171 original voice files match manifest bytes and SHA-256", () => {
  let count = 0;
  for (const tasks of Object.values(manifest.companions))
    for (const clips of Object.values(tasks))
      for (const clip of clips) {
        const data = fs.readFileSync(new URL(clip.src, root));
        assert.equal(data.length, clip.bytes, clip.src);
        assert.equal(
          crypto.createHash("sha256").update(data).digest("hex"),
          clip.sha256,
          clip.src,
        );
        assert.ok(clip.duration > 0, clip.src);
        count++;
      }
  assert.equal(count, 171);
});
test("every current companion and activity has three exact matching spoken captions bundled locally", () => {
  const registry = fs.readFileSync(
    new URL("src/data/voiceAssets.ts", root),
    "utf8",
  );
  const bundled = new Set(
    [
      ...registry.matchAll(
        /require\("\.\.\/\.\.\/(assets\/voices\/[^\"]+)"\)/g,
      ),
    ].map((match) => match[1]),
  );
  let count = 0;
  for (const companion of ["sleepy", "rabbit", "tabby"])
    for (const [activity, lines] of Object.entries(companionPrompts)) {
      const clips = manifest.companions[companion][activity];
      assert.equal(clips.length, 3);
      clips.forEach((clip, index) => {
        assert.equal(clip.text, lines[index]);
        assert.equal(
          clip.src,
          `assets/voices/${companion}/${activity}-${index}.mp3`,
        );
        assert.ok(bundled.has(clip.src), clip.src);
        count++;
      });
    }
  assert.equal(count, 162);
  assert.equal(bundled.size, 171);
  for (const companion of ["sleepy", "rabbit", "tabby"]) {
    manifest.companions[companion].custom.forEach((clip, index) => {
      assert.equal(clip.text, customPrompts[index]);
      assert.ok(bundled.has(clip.src), clip.src);
    });
  }
});
