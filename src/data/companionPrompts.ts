import type { ActivityId } from "./activities";
import { voiceCatalog } from "./voiceCatalog.ts";

// Captions share the exact finite sequence and order of the expanded MP3 release.
export const companionPrompts: Record<ActivityId, readonly string[]> = {
  water: voiceCatalog.water.map((cue) => cue.text),
  window: voiceCatalog.window.map((cue) => cue.text),
  outside: voiceCatalog.outside.map((cue) => cue.text),
  stretch: voiceCatalog.stretch.map((cue) => cue.text),
  tidy: voiceCatalog.tidy.map((cue) => cue.text),
  doodle: voiceCatalog.doodle.map((cue) => cue.text),
  walk: voiceCatalog.walk.map((cue) => cue.text),
  dance: voiceCatalog.dance.map((cue) => cue.text),
  wonders: voiceCatalog.wonders.map((cue) => cue.text),
  cushion: voiceCatalog.cushion.map((cue) => cue.text),
  listen: voiceCatalog.listen.map((cue) => cue.text),
  photo: voiceCatalog.photo.map((cue) => cue.text),
  read: voiceCatalog.read.map((cue) => cue.text),
  fold: voiceCatalog.fold.map((cue) => cue.text),
  plant: voiceCatalog.plant.map((cue) => cue.text),
  snack: voiceCatalog.snack.map((cue) => cue.text),
  origami: voiceCatalog.origami.map((cue) => cue.text),
  collage: voiceCatalog.collage.map((cue) => cue.text),
};

export const customPrompts: readonly string[] = voiceCatalog.custom.map((cue) => cue.text);

export function promptsForActivity(id: string): readonly string[] {
  if (id.startsWith("custom-")) return customPrompts;
  return Object.hasOwn(companionPrompts, id) ? companionPrompts[id as ActivityId] : [];
}
