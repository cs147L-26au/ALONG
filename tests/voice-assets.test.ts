import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import crypto from "node:crypto";
import vm from "node:vm";
import ts from "typescript";
import { companionPrompts, customPrompts, promptsForActivity } from "../src/data/companionPrompts.ts";
import { additionalCompanions, voiceCompanion, type CompanionId } from "../src/domain/companions.ts";

const root = new URL("../", import.meta.url);
const companions: CompanionId[] = ["sleepy", "rabbit", "tabby"];
type Clip = { src: string; text: string; bytes: number; sha256: string; duration: number };
type Manifest = { companions: Record<string, Record<string, Clip[]>> };
function manifestFor(pack: string): Manifest {
  const file = new URL(`assets/${pack}/manifest.json`, root);
  assert.ok(fs.existsSync(file), `${pack} must be available offline`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}
function verifyFiles(manifest: Manifest) {
  let count = 0;
  let bytes = 0;
  for (const tasks of Object.values(manifest.companions)) {
    for (const clips of Object.values(tasks)) {
      for (const clip of clips) {
        const data = fs.readFileSync(new URL(clip.src, root));
        assert.equal(data.length, clip.bytes, clip.src);
        assert.equal(crypto.createHash("sha256").update(data).digest("hex"), clip.sha256, clip.src);
        assert.ok(clip.duration > 0, clip.src);
        count++;
        bytes += data.length;
      }
    }
  }
  return { count, bytes };
}

// Metro resolves each static MP3 require to a numeric asset ID. Exercise the
// actual registry/lookup with that boundary while resolving every file on disk.
function loadVoiceRegistry() {
  const file = new URL("src/data/voiceAssets.ts", root);
  const source = fs.readFileSync(file, "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
  const paths = new Map<number, string>();
  const module = { exports: {} as { voiceSource: (companion: CompanionId, activity: string, index: number) => number | undefined } };
  vm.runInNewContext(compiled.outputText, {
    module,
    exports: module.exports,
    require(path: string) {
      if (path === "../domain/companions.ts") return { voiceCompanion };
      assert.ok(path.endsWith(".mp3"), path);
      const resolved = new URL(path, file);
      assert.ok(fs.existsSync(resolved), path);
      const id = paths.size + 1;
      paths.set(id, resolved.href);
      return id;
    },
  }, { filename: file.pathname });
  return { ...module.exports, paths };
}

test("all 171 previous voice files remain byte-identical to their preserved manifest", () => {
  assert.equal(verifyFiles(manifestFor("voices")).count, 171);
});

test("all 492 expanded voice files match their verified release hashes and size", () => {
  assert.deepEqual(verifyFiles(manifestFor("voices-expanded")), { count: 492, bytes: 19_515_024 });
});

test("every activity offers the complete finite dialogue, including twelve shared cues", () => {
  assert.equal(Object.keys(companionPrompts).length, 18);
  const all = [...Object.values(companionPrompts), customPrompts];
  for (const lines of all) {
    assert.equal(lines.length, 20);
    assert.equal(new Set(lines).size, 20);
    assert.deepEqual(lines.slice(8), customPrompts.slice(8));
    lines.forEach((line, index) => {
      const words = line.trim().split(/\s+/).length;
      assert.ok(index % 2 === 0 ? words >= 4 && words <= 8 : words >= 18 && words <= 28, line);
    });
  }
  assert.equal(companionPrompts.water[0], "A sip sounds good right now.");
  assert.equal(companionPrompts.water[8], "I'm happy to keep you company.");
});

test("all 57 companion/activity sequences resolve matching offline audio and captions in order", () => {
  const manifest = manifestFor("voices-expanded");
  const { voiceSource, paths } = loadVoiceRegistry();
  assert.equal(paths.size, 492);
  let sequences = 0;
  for (const companion of companions) {
    for (const [activity, lines] of [...Object.entries(companionPrompts), ["custom-test", customPrompts]] as [string, readonly string[]][]) {
      const task = activity.startsWith("custom-") ? "custom" : activity;
      const clips = [...manifest.companions[companion][task], ...manifest.companions[companion].common];
      assert.equal(clips.length, 20);
      const resolved = new Set<number>();
      clips.forEach((clip, index) => {
        const asset = voiceSource(companion, activity, index);
        assert.notEqual(asset, undefined, `${companion}/${activity}/${index}`);
        assert.equal(paths.get(asset!), new URL(clip.src, root).href);
        assert.equal(lines[index], clip.text);
        resolved.add(asset!);
      });
      assert.equal(resolved.size, 20);
      assert.equal(voiceSource(companion, activity, 20), undefined);
      sequences++;
    }
  }
  assert.equal(sequences, 57);
});

test("unknown activities and invalid indices never resolve accidental prototype entries or audio", () => {
  const { voiceSource } = loadVoiceRegistry();
  for (const activity of ["missing", "", "toString", "constructor", "__proto__"]) {
    assert.deepEqual(promptsForActivity(activity), []);
    assert.equal(voiceSource("sleepy", activity, 0), undefined);
  }
  for (const index of [-1, 0.5, NaN, Infinity, 20, 21]) {
    assert.equal(voiceSource("sleepy", "water", index), undefined);
    assert.equal(voiceSource("rabbit", "custom-tea", index), undefined);
  }
  assert.deepEqual(promptsForActivity("custom-tea"), customPrompts);
});

test("pure duration lookup matches delivered audio for every cue and never loops beyond cue twenty", async () => {
  const file = new URL("src/data/voiceCatalog.ts", root);
  assert.ok(fs.existsSync(file), "a pure duration catalog must be available to session scheduling");
  const { voiceDuration, voiceCuesForActivity } = await import(file.href);
  const manifest = manifestFor("voices-expanded");
  for (const companion of companions) {
    for (const activity of [...Object.keys(companionPrompts), "custom-test"]) {
      const task = activity.startsWith("custom-") ? "custom" : activity;
      const clips = [...manifest.companions[companion][task], ...manifest.companions[companion].common];
      const cues = voiceCuesForActivity(activity);
      assert.equal(cues.length, 20);
      clips.forEach((clip, index) => {
        assert.equal(voiceDuration(companion, activity, index), clip.duration);
        assert.equal(cues[index].text, clip.text);
        assert.equal(clip.src, `assets/voices-expanded/${companion}/${cues[index].clip}.mp3`);
      });
      for (const index of [-1, 0.5, NaN, Infinity, 20, 21]) assert.equal(voiceDuration(companion, activity, index), undefined);
    }
  }
  assert.equal(voiceDuration("sleepy", "water", 1), 7.52);
  assert.equal(voiceDuration("rabbit", "water", 1), 6.48);
  assert.equal(voiceDuration("tabby", "water", 1), 5.28);
  for (const activity of ["unknown", "toString", "constructor", "__proto__"]) {
    assert.deepEqual(voiceCuesForActivity(activity), []);
    assert.equal(voiceDuration("sleepy", activity, 0), undefined);
  }
});


test("the six additional companions reuse Sleepy’s matching audio and duration", async () => {
  const { voiceSource } = loadVoiceRegistry();
  const { voiceDuration } = await import("../src/data/voiceCatalog.ts");
  for (const companion of additionalCompanions) {
    for (const activity of ["water", "custom-tea"]) {
      for (const index of [0, 19, 20]) {
        assert.equal(voiceSource(companion, activity, index), voiceSource("sleepy", activity, index));
        assert.equal(voiceDuration(companion, activity, index), voiceDuration("sleepy", activity, index));
      }
    }
  }
});
