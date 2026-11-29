import type { ActivityId } from "./activities";

// Exact activity captions from the current Figma code layer (bubbles.js).
export const companionPrompts: Record<ActivityId, readonly string[]> = {
  water: [
    "If you like, notice the color of your cup before taking a sip.",
    "You could feel where the cup rests against your hand.",
    "When you set it down, notice the spot where the cup meets the table.",
  ],
  window: [
    "If you like, look for something moving outside. You can set your phone down while you watch.",
    "If you like, follow the outline of the window frame with your eyes.",
    "Notice something outside that is moving, or something that is still.",
  ],
  outside: [
    "From a comfortable spot, you could notice the shape of one leaf or cloud.",
    "If you like, feel the ground beneath your shoes.",
    "Listen for a nearby sound, such as leaves moving or a passing bird.",
  ],
  stretch: [
    "If comfortable, you could slowly roll one shoulder and let it settle.",
    "You might open your fingers, then let your hand rest again.",
    "Notice where your feet are resting. You can leave them there or change position.",
  ],
  tidy: [
    "You could choose one object in the small space in front of you.",
    "If you like, put that object in a place you can reach easily.",
    "Pause to look at the space around it, whether you moved anything or not.",
  ],
  doodle: [
    "You could start with a dot anywhere on the page.",
    "If you like, draw a line that bends or loops around the dot.",
    "Notice a mark you made. You can add a color or leave it as it is.",
  ],
  walk: [
    "Before moving, look ahead for a clear, comfortable path.",
    "At a safe spot, you could notice how one step feels beneath your shoes.",
    "If you pause, look for one color in the space around you.",
  ],
  dance: [
    "If comfortable, you could sway a little or tap a hand while seated.",
    "You might choose a slow rhythm and repeat it with one small movement.",
    "Notice where your feet or seat meet the surface beneath you.",
  ],
  wonders: [
    "You could pick one nearby object and notice its outline.",
    "If you like, look for a smooth, rough, or patterned surface on it.",
    "Notice one color on the object and where that color changes.",
  ],
  cushion: [
    "If you have a cushion nearby, you could notice its fabric against your hand.",
    "Let it rest comfortably and notice its weight, if you like.",
    "You might follow a seam or the outline of one corner with your eyes.",
  ],
  listen: [
    "You could listen for the sound nearest to you.",
    "If you like, notice whether a sound seems farther away.",
    "Listen to a pause between sounds, or the steady sound that remains.",
  ],
  photo: [
    "If you choose a photo, you could notice one color in it.",
    "You might look along an edge of the photo or the shape of its frame.",
    "If you like, find a small detail in the background. You can keep it to yourself.",
  ],
  read: [
    "You could open a page and notice where the first line begins.",
    "If you like, choose one word and read it at your own pace.",
    "You might follow one line across the page, then pause wherever you want.",
  ],
  fold: [
    "You could place a towel on a nearby surface and notice one edge.",
    "If you like, bring two corners together and see where they meet.",
    "You might smooth one fold with your hand, then let the towel rest.",
  ],
  plant: [
    "You could look at the outline of one leaf.",
    "If you like, notice the surface of the soil without changing it.",
    "Find a color or a small detail on the pot or stem.",
  ],
  snack: [
    "You could choose a familiar, ready-to-eat snack that suits you.",
    "If you like, place it on a plate or a clear spot nearby.",
    "Before eating, you might notice one color or texture of the food.",
  ],
  origami: [
    "You could lay the paper flat and notice its corners.",
    "If you like, bring one edge toward another to make a fold.",
    "You might press along the crease with a finger, then look at the new shape.",
  ],
  collage: [
    "You could choose one piece of paper and notice its color.",
    "If you like, place a second piece beside it and look at the two shapes.",
    "You might turn a piece or move it to a different spot before deciding where it goes.",
  ],
};

export const customPrompts: readonly string[] = [
  "I'm here with you. What's one thing you notice around you?",
  "We can take our time. Notice where your hands are resting.",
  "You can pause whenever you need. I'll stay with you.",
];
export function promptsForActivity(id: string): readonly string[] {
  return id.startsWith("custom-") ? customPrompts : companionPrompts[id as ActivityId] ?? [];
}
