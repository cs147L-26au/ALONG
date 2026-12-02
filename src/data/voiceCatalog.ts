import type { ActivityId } from "./activities";
import { voiceCompanion, type VoiceCompanionId, type CompanionId } from "../domain/companions.ts";

// Exact expanded Figma dialogue and measured seconds from the verified 492-clip
// release. This module intentionally has no audio imports so scheduling stays pure.
export type VoiceCue = {
  readonly text: string;
  readonly clip: string;
  readonly kind: "short" | "long";
  readonly wordCount: number;
  readonly durations: Readonly<Record<VoiceCompanionId, number>>;
};

const commonCues: readonly VoiceCue[] = [
  {"text": "I'm happy to keep you company.", "clip": "common-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.64, "rabbit": 2.56, "tabby": 2.24}},
  {"text": "This can be a little space in the day for us, with room for whatever you're feeling and no need to explain it.", "clip": "common-1", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.68, "rabbit": 6.48, "tabby": 5.6}},
  {"text": "We can pause for a moment.", "clip": "common-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.32, "rabbit": 1.84, "tabby": 2.08}},
  {"text": "We don't have to fill every moment with words. I'll leave a little quiet here, and you can decide what comes next.", "clip": "common-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.4, "rabbit": 7.52, "tabby": 6.0}},
  {"text": "I like spending time with you.", "clip": "common-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.56, "rabbit": 1.92, "tabby": 2.4}},
  {"text": "I like sharing these ordinary minutes with you. Something small nearby might catch your attention, or we can simply keep doing what we're doing.", "clip": "common-5", "kind": "long", "wordCount": 24, "durations": {"sleepy": 9.68, "rabbit": 9.44, "tabby": 7.2}},
  {"text": "We can make room for a thought.", "clip": "common-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.4, "rabbit": 2.48, "tabby": 1.52}},
  {"text": "Sometimes a thought arrives while our hands are busy. It can stay for a moment without us needing to find the right words.", "clip": "common-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.48, "rabbit": 8.32, "tabby": 6.24}},
  {"text": "I'm still here alongside you.", "clip": "common-8", "kind": "short", "wordCount": 5, "durations": {"sleepy": 2.72, "rabbit": 2.96, "tabby": 2.0}},
  {"text": "You might have your own way of doing this, and I'd like to leave room for it. We can follow what feels familiar.", "clip": "common-9", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.24, "rabbit": 7.44, "tabby": 5.84}},
  {"text": "We can take our time together.", "clip": "common-10", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.48, "rabbit": 1.84, "tabby": 1.68}},
  {"text": "There can be more than one feeling in an ordinary day. I'm happy to share this part with you, however it's turning out.", "clip": "common-11", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.92, "rabbit": 7.6, "tabby": 5.52}},
];

export const voiceCatalog: Record<ActivityId | "custom", readonly VoiceCue[]> = {
  water: [
    {"text": "A sip sounds good right now.", "clip": "water-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.56, "rabbit": 2.8, "tabby": 1.76}},
    {"text": "We can take a water break together. The cup can simply stay in your hands for a moment before you drink.", "clip": "water-1", "kind": "long", "wordCount": 21, "durations": {"sleepy": 7.52, "rabbit": 6.48, "tabby": 5.28}},
    {"text": "I'll keep you company between sips.", "clip": "water-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.96, "rabbit": 2.72, "tabby": 2.24}},
    {"text": "This is a good moment to put everything else down for a bit. We can share a drink and take our time.", "clip": "water-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.2, "rabbit": 5.92, "tabby": 5.52}},
    {"text": "We can let the cup rest.", "clip": "water-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.08, "rabbit": 2.32, "tabby": 1.92}},
    {"text": "If your mind wanders somewhere else, that's okay. We can come back to the feel of the cup whenever you're ready.", "clip": "water-5", "kind": "long", "wordCount": 21, "durations": {"sleepy": 7.68, "rabbit": 6.48, "tabby": 5.92}},
    {"text": "One more sip, if you fancy.", "clip": "water-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.64, "rabbit": 2.64, "tabby": 2.16}},
    {"text": "I'm glad to share this break with you. You can stay a little longer or put the cup down when you've had enough.", "clip": "water-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 6.56, "rabbit": 6.88, "tabby": 5.28}},
    ...commonCues,
  ],
  window: [
    {"text": "I'm happy to sit here awhile.", "clip": "window-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.72, "rabbit": 2.64, "tabby": 2.08}},
    {"text": "A window gives us a place to rest our attention. Maybe there's a passing shape outside, or just light against the glass.", "clip": "window-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.88, "rabbit": 8.08, "tabby": 5.92}},
    {"text": "There's room for a quiet moment.", "clip": "window-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.8, "rabbit": 2.4, "tabby": 1.6}},
    {"text": "We can watch the light or the view for a while. I like sharing a seat without having to plan where we go next.", "clip": "window-3", "kind": "long", "wordCount": 24, "durations": {"sleepy": 7.84, "rabbit": 7.68, "tabby": 5.44}},
    {"text": "We can watch without chasing anything.", "clip": "window-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.12, "rabbit": 2.56, "tabby": 2.64}},
    {"text": "You might follow a cloud or a branch for a moment. It's also fine to let your eyes settle somewhere still.", "clip": "window-5", "kind": "long", "wordCount": 21, "durations": {"sleepy": 7.6, "rabbit": 6.88, "tabby": 5.04}},
    {"text": "I'm in no hurry to move.", "clip": "window-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.16, "rabbit": 2.4, "tabby": 2.0}},
    {"text": "I like the thought of sharing a window seat. You can keep looking outside while I leave a little space between my words.", "clip": "window-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.08, "rabbit": 7.76, "tabby": 5.92}},
    ...commonCues,
  ],
  outside: [
    {"text": "Let's settle into a comfortable spot.", "clip": "outside-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.52, "rabbit": 3.12, "tabby": 2.64}},
    {"text": "We can spend this time outside without going anywhere else. A seat, a step, or a patch of shade can be enough.", "clip": "outside-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.48, "rabbit": 7.76, "tabby": 6.8}},
    {"text": "I'll sit with you for awhile.", "clip": "outside-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.4, "rabbit": 2.48, "tabby": 1.92}},
    {"text": "You might notice the air against your hands or face. There's no particular feeling to find; we're just spending a moment here.", "clip": "outside-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.72, "rabbit": 7.84, "tabby": 6.72}},
    {"text": "The world can carry on around us.", "clip": "outside-4", "kind": "short", "wordCount": 7, "durations": {"sleepy": 3.2, "rabbit": 2.88, "tabby": 1.84}},
    {"text": "Sometimes a nearby sound comes and goes before we can name it. We can let it pass and listen for whatever comes next.", "clip": "outside-5", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.64, "rabbit": 8.72, "tabby": 5.84}},
    {"text": "We can stay right where we are.", "clip": "outside-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.32, "rabbit": 2.8, "tabby": 2.32}},
    {"text": "If something catches your attention, you can spend a little time with it. I'll keep you company while you look around.", "clip": "outside-7", "kind": "long", "wordCount": 21, "durations": {"sleepy": 7.6, "rabbit": 7.28, "tabby": 5.52}},
    ...commonCues,
  ],
  stretch: [
    {"text": "A small stretch is plenty.", "clip": "stretch-0", "kind": "short", "wordCount": 5, "durations": {"sleepy": 2.48, "rabbit": 2.4, "tabby": 2.32}},
    {"text": "We can start with a movement that feels comfortable, perhaps opening one hand. You get to decide how far that movement goes.", "clip": "stretch-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 9.12, "rabbit": 9.04, "tabby": 7.04}},
    {"text": "I'll take this slowly with you.", "clip": "stretch-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.48, "rabbit": 2.32, "tabby": 2.08}},
    {"text": "A stretch can be as small as letting your shoulders settle. There's room to rest between movements, especially if that feels better today.", "clip": "stretch-3", "kind": "long", "wordCount": 23, "durations": {"sleepy": 9.36, "rabbit": 8.72, "tabby": 6.8}},
    {"text": "Your hands can rest again now.", "clip": "stretch-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.96, "rabbit": 2.16, "tabby": 1.84}},
    {"text": "If another movement feels comfortable, you might try it gently. We can also spend the next moment with both feet resting where they are.", "clip": "stretch-5", "kind": "long", "wordCount": 24, "durations": {"sleepy": 9.92, "rabbit": 8.96, "tabby": 7.2}},
    {"text": "We have time to pause here.", "clip": "stretch-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.4, "rabbit": 2.24, "tabby": 2.0}},
    {"text": "I like sharing a break that leaves room for pauses. You can stop stretching and still stay here with me for a while.", "clip": "stretch-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.16, "rabbit": 7.52, "tabby": 5.84}},
    ...commonCues,
  ],
  tidy: [
    {"text": "One little corner is enough.", "clip": "tidy-0", "kind": "short", "wordCount": 5, "durations": {"sleepy": 2.4, "rabbit": 2.24, "tabby": 1.92}},
    {"text": "We can choose a small space and leave the rest of the room alone. One object is a perfectly good place to begin.", "clip": "tidy-1", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.16, "rabbit": 7.84, "tabby": 5.68}},
    {"text": "I'll stay beside you for this.", "clip": "tidy-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.0, "rabbit": 2.48, "tabby": 1.92}},
    {"text": "Some objects already belong where they are. You can take a moment to decide whether anything needs moving before reaching for it.", "clip": "tidy-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.16, "rabbit": 7.92, "tabby": 6.64}},
    {"text": "There's no need to rush around.", "clip": "tidy-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.48, "rabbit": 2.72, "tabby": 2.08}},
    {"text": "If you move something, maybe choose a place that's easy to reach again. We're making this small space work for you.", "clip": "tidy-5", "kind": "long", "wordCount": 21, "durations": {"sleepy": 8.24, "rabbit": 7.44, "tabby": 5.52}},
    {"text": "We can leave the rest for later.", "clip": "tidy-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.4, "rabbit": 2.56, "tabby": 2.0}},
    {"text": "A corner doesn't have to look a certain way for us to stop. You can decide when this little bit feels finished.", "clip": "tidy-7", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.76, "rabbit": 6.88, "tabby": 5.68}},
    ...commonCues,
  ],
  doodle: [
    {"text": "A dot is a lovely beginning.", "clip": "doodle-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.72, "rabbit": 2.48, "tabby": 2.48}},
    {"text": "We can put a mark anywhere on the page and see what happens next. It can stay a dot if that's what you fancy.", "clip": "doodle-1", "kind": "long", "wordCount": 24, "durations": {"sleepy": 7.76, "rabbit": 7.28, "tabby": 5.6}},
    {"text": "I'm curious where this line goes.", "clip": "doodle-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.28, "rabbit": 2.8, "tabby": 2.32}},
    {"text": "A line on a page can wander without becoming a picture. You might let it bend, or give it a friend beside it.", "clip": "doodle-3", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.0, "rabbit": 7.28, "tabby": 5.76}},
    {"text": "A wonky shape belongs here too.", "clip": "doodle-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.28, "rabbit": 2.48, "tabby": 2.56}},
    {"text": "I like a drawing with room for surprises. If a mark goes somewhere unexpected, it can become part of what you're making.", "clip": "doodle-5", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.72, "rabbit": 7.28, "tabby": 6.56}},
    {"text": "We can put the pencil down.", "clip": "doodle-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.32, "rabbit": 1.76, "tabby": 1.44}},
    {"text": "You can keep this doodle just for yourself. I'm glad we could spend a little time with a page and some imagination.", "clip": "doodle-7", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.84, "rabbit": 6.8, "tabby": 6.32}},
    ...commonCues,
  ],
  walk: [
    {"text": "I'll come along for this walk.", "clip": "walk-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.4, "rabbit": 2.56, "tabby": 2.0}},
    {"text": "You can put your phone away while we walk. Keep your attention on the path, and I'll be here in your pocket.", "clip": "walk-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 6.88, "rabbit": 6.56, "tabby": 5.28}},
    {"text": "A few comfortable steps will do.", "clip": "walk-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.72, "rabbit": 2.48, "tabby": 2.16}},
    {"text": "There's no distance we have to reach together. You can choose a familiar route or turn back whenever that feels right.", "clip": "walk-3", "kind": "long", "wordCount": 21, "durations": {"sleepy": 8.24, "rabbit": 6.48, "tabby": 5.92}},
    {"text": "We can stop at a safe spot.", "clip": "walk-4", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.48, "rabbit": 2.72, "tabby": 1.84}},
    {"text": "If you pause somewhere comfortable, you might notice one color nearby. Then we can carry on or stay there a little longer.", "clip": "walk-5", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.4, "rabbit": 8.0, "tabby": 7.04}},
    {"text": "I'm glad to be along with you.", "clip": "walk-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.8, "rabbit": 2.0, "tabby": 1.84}},
    {"text": "A walk can hold all sorts of thoughts. You can let them come and go while keeping an eye on where you're heading.", "clip": "walk-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.28, "rabbit": 6.96, "tabby": 5.76}},
    ...commonCues,
  ],
  dance: [
    {"text": "My dance starts with a wiggle.", "clip": "dance-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.56, "rabbit": 2.72, "tabby": 1.68}},
    {"text": "We can make this a very small dance. A seated sway or a tap of one hand can have a rhythm of its own.", "clip": "dance-1", "kind": "long", "wordCount": 24, "durations": {"sleepy": 7.92, "rabbit": 6.88, "tabby": 6.08}},
    {"text": "I'll leave the fancy moves to you.", "clip": "dance-2", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.96, "rabbit": 2.88, "tabby": 2.0}},
    {"text": "There isn't a routine to remember here. You might repeat one comfortable movement, or change it when you feel like trying something else.", "clip": "dance-3", "kind": "long", "wordCount": 23, "durations": {"sleepy": 9.6, "rabbit": 8.08, "tabby": 7.36}},
    {"text": "A little sway suits me fine.", "clip": "dance-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.88, "rabbit": 2.4, "tabby": 2.32}},
    {"text": "It's okay if your movement feels a bit awkward. I'm happy to share the moment, and we can keep it playful or quiet.", "clip": "dance-5", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.76, "rabbit": 7.84, "tabby": 6.24}},
    {"text": "We can take a breather together.", "clip": "dance-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.64, "rabbit": 2.48, "tabby": 1.6}},
    {"text": "You can rest whenever your body asks for it. The music can carry on while we settle back into a comfortable position.", "clip": "dance-7", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.48, "rabbit": 7.12, "tabby": 5.92}},
    ...commonCues,
  ],
  wonders: [
    {"text": "Let's give something ordinary a moment.", "clip": "wonders-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.28, "rabbit": 3.04, "tabby": 2.64}},
    {"text": "A nearby object might have an edge or a color you usually pass over. We can spend a little time with just that.", "clip": "wonders-1", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.92, "rabbit": 8.16, "tabby": 6.32}},
    {"text": "I'm curious about the small details.", "clip": "wonders-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.2, "rabbit": 2.72, "tabby": 2.16}},
    {"text": "You might turn your attention to a corner or a pattern. There's no need to find anything unusual for it to be interesting.", "clip": "wonders-3", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.16, "rabbit": 7.04, "tabby": 5.76}},
    {"text": "We can look a little closer.", "clip": "wonders-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.32, "rabbit": 2.16, "tabby": 1.92}},
    {"text": "An everyday thing can have lots of tiny differences across its surface. You can follow one of them with your eyes for a moment.", "clip": "wonders-5", "kind": "long", "wordCount": 24, "durations": {"sleepy": 9.04, "rabbit": 8.16, "tabby": 6.24}},
    {"text": "It's nice to share a curious pause.", "clip": "wonders-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.96, "rabbit": 3.12, "tabby": 2.32}},
    {"text": "Whatever caught your attention can stay a small discovery. You can tell someone about it later, or simply keep the moment for yourself.", "clip": "wonders-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 9.04, "rabbit": 8.0, "tabby": 6.64}},
    ...commonCues,
  ],
  cushion: [
    {"text": "A cushion sounds like good company.", "clip": "cushion-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.8, "rabbit": 2.72, "tabby": 2.48}},
    {"text": "If you have one nearby, it can rest in your lap or against your side. We can take a moment to settle in.", "clip": "cushion-1", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.44, "rabbit": 6.48, "tabby": 5.44}},
    {"text": "I'll stay close while we rest.", "clip": "cushion-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.88, "rabbit": 2.64, "tabby": 1.92}},
    {"text": "You might notice a seam or a patch of fabric beneath your hand. It gives us something simple to come back to.", "clip": "cushion-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.04, "rabbit": 7.36, "tabby": 6.16}},
    {"text": "There's no need to squeeze tightly.", "clip": "cushion-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.8, "rabbit": 2.56, "tabby": 2.4}},
    {"text": "The cushion can just rest where it's comfortable. You can adjust your position or let your hands loosen whenever you want.", "clip": "cushion-5", "kind": "long", "wordCount": 21, "durations": {"sleepy": 8.24, "rabbit": 7.76, "tabby": 6.0}},
    {"text": "We can be quiet for a bit.", "clip": "cushion-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.32, "rabbit": 2.64, "tabby": 1.76}},
    {"text": "Sometimes having something soft nearby is a pleasant way to spend a minute. I'll keep you company without needing you to say anything.", "clip": "cushion-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 9.92, "rabbit": 8.88, "tabby": 6.64}},
    ...commonCues,
  ],
  listen: [
    {"text": "Let's listen to the room together.", "clip": "listen-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.04, "rabbit": 2.56, "tabby": 2.4}},
    {"text": "There might be a steady sound nearby, or a brief one that comes and goes. We can let our attention rest there.", "clip": "listen-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.76, "rabbit": 7.44, "tabby": 5.92}},
    {"text": "I'll leave a little quiet now.", "clip": "listen-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.04, "rabbit": 2.72, "tabby": 2.16}},
    {"text": "A sound doesn't need a name for us to notice it. You might hear it change, or simply listen until it fades.", "clip": "listen-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.68, "rabbit": 7.28, "tabby": 5.92}},
    {"text": "We can listen without looking around.", "clip": "listen-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.88, "rabbit": 2.96, "tabby": 1.84}},
    {"text": "Some sounds seem close, while others feel farther away. You can follow whichever catches your attention without having to search for more.", "clip": "listen-5", "kind": "long", "wordCount": 22, "durations": {"sleepy": 10.16, "rabbit": 9.6, "tabby": 6.8}},
    {"text": "The quiet parts belong here too.", "clip": "listen-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.8, "rabbit": 2.96, "tabby": 2.48}},
    {"text": "If the room is mostly quiet, we can share that as well. I'll pause again so you have room to listen.", "clip": "listen-7", "kind": "long", "wordCount": 21, "durations": {"sleepy": 7.52, "rabbit": 6.88, "tabby": 5.44}},
    ...commonCues,
  ],
  photo: [
    {"text": "We can look at one photo.", "clip": "photo-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.16, "rabbit": 1.92, "tabby": 1.84}},
    {"text": "Choose a photo that feels okay to spend time with today. You can focus on a color or an ordinary detail in the background.", "clip": "photo-1", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.64, "rabbit": 8.0, "tabby": 6.0}},
    {"text": "I'll stay with you while you look.", "clip": "photo-2", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.4, "rabbit": 2.32, "tabby": 1.92}},
    {"text": "A photo can bring up more than one feeling at once. You can keep those feelings to yourself, or put the photo down.", "clip": "photo-3", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.88, "rabbit": 7.68, "tabby": 6.08}},
    {"text": "There's no story you have to tell.", "clip": "photo-4", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.72, "rabbit": 2.56, "tabby": 1.92}},
    {"text": "Even familiar pictures sometimes have details we have never noticed. We can give one small corner a little time today.", "clip": "photo-5", "kind": "long", "wordCount": 20, "durations": {"sleepy": 8.88, "rabbit": 7.92, "tabby": 6.96}},
    {"text": "We can take a little pause.", "clip": "photo-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.64, "rabbit": 2.24, "tabby": 2.0}},
    {"text": "You can decide when you've looked long enough. I'm happy to stay with you whether you keep the photo nearby or set it aside.", "clip": "photo-7", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.48, "rabbit": 7.68, "tabby": 5.84}},
    ...commonCues,
  ],
  read: [
    {"text": "I'll keep you company while you read.", "clip": "read-0", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.64, "rabbit": 2.8, "tabby": 2.24}},
    {"text": "We can open a page without deciding how much to finish. A sentence or even one word can be our place to start.", "clip": "read-1", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.6, "rabbit": 7.84, "tabby": 6.08}},
    {"text": "One line at a time is fine.", "clip": "read-2", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.64, "rabbit": 2.56, "tabby": 1.92}},
    {"text": "If your thoughts drift away from the page, you can return to any line you like. We haven't got a reading deadline.", "clip": "read-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.76, "rabbit": 7.44, "tabby": 5.6}},
    {"text": "I'll give the words some room.", "clip": "read-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.32, "rabbit": 2.64, "tabby": 1.92}},
    {"text": "There may be a phrase you'd like to linger over. You can read it again, skip ahead, or simply rest with the book open.", "clip": "read-5", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.88, "rabbit": 8.08, "tabby": 5.68}},
    {"text": "We can mark this page for later.", "clip": "read-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 3.04, "rabbit": 2.4, "tabby": 2.4}},
    {"text": "You get to choose where to stop reading. I'll be glad to share another page with you whenever you feel like coming back.", "clip": "read-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.92, "rabbit": 7.12, "tabby": 5.44}},
    ...commonCues,
  ],
  fold: [
    {"text": "One towel is a good start.", "clip": "fold-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.88, "rabbit": 2.88, "tabby": 2.24}},
    {"text": "We can lay it on a surface that's easy to reach. For a moment, you can simply notice where its edges fall.", "clip": "fold-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.6, "rabbit": 7.2, "tabby": 6.32}},
    {"text": "I'll keep you company through the folds.", "clip": "fold-2", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.8, "rabbit": 2.8, "tabby": 2.08}},
    {"text": "Two corners can meet without lining up perfectly. You might smooth the fabric with your hand, or leave it just as it lands.", "clip": "fold-3", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.96, "rabbit": 7.84, "tabby": 6.32}},
    {"text": "A crooked fold is welcome here.", "clip": "fold-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.64, "rabbit": 2.88, "tabby": 1.84}},
    {"text": "There's something simple about giving your hands one thing to do. We can take each fold separately and pause between them.", "clip": "fold-5", "kind": "long", "wordCount": 21, "durations": {"sleepy": 8.56, "rabbit": 7.84, "tabby": 6.0}},
    {"text": "The rest of the laundry can wait.", "clip": "fold-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.8, "rabbit": 3.12, "tabby": 2.0}},
    {"text": "When you want to stop, the towel can stay folded or unfolded. I'm happy we could share a little time with an everyday task.", "clip": "fold-7", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.8, "rabbit": 8.08, "tabby": 6.48}},
    ...commonCues,
  ],
  plant: [
    {"text": "Let's spend a moment with a plant.", "clip": "plant-0", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.8, "rabbit": 2.48, "tabby": 2.08}},
    {"text": "We can start by looking at one leaf or the shape of the pot. You don't have to change anything about it.", "clip": "plant-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.12, "rabbit": 6.32, "tabby": 5.44}},
    {"text": "I'm curious about those leafy shapes.", "clip": "plant-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.36, "rabbit": 3.2, "tabby": 2.8}},
    {"text": "A leaf might have a curved edge or a line running through it. You can follow one detail with your eyes for a while.", "clip": "plant-3", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.16, "rabbit": 7.2, "tabby": 6.16}},
    {"text": "We can just look for now.", "clip": "plant-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.24, "rabbit": 2.4, "tabby": 1.76}},
    {"text": "I like how different the leaves can be, even on one plant. We can spend this moment looking at their shapes together.", "clip": "plant-5", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.64, "rabbit": 7.68, "tabby": 6.16}},
    {"text": "I'll stay here while you notice things.", "clip": "plant-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.96, "rabbit": 2.72, "tabby": 2.48}},
    {"text": "The pot and the soil have their own details too. You can choose one place to rest your attention before we move on.", "clip": "plant-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.32, "rabbit": 7.52, "tabby": 6.56}},
    ...commonCues,
  ],
  snack: [
    {"text": "A familiar snack sounds rather nice.", "clip": "snack-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.68, "rabbit": 3.36, "tabby": 2.32}},
    {"text": "You can choose something ready to eat that suits you. I'll keep you company while you find a comfortable spot for it.", "clip": "snack-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 7.04, "rabbit": 7.92, "tabby": 5.84}},
    {"text": "We can take a moment before eating.", "clip": "snack-2", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.8, "rabbit": 2.96, "tabby": 2.48}},
    {"text": "Maybe there's a color or a texture you'd like to notice. We can spend a moment with that before taking a bite.", "clip": "snack-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.0, "rabbit": 6.96, "tabby": 5.68}},
    {"text": "I'll leave you time for each bite.", "clip": "snack-4", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.72, "rabbit": 2.8, "tabby": 2.0}},
    {"text": "There's no need to keep up with my words while you eat. You can set the phone down and enjoy your own rhythm.", "clip": "snack-5", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.36, "rabbit": 6.8, "tabby": 5.44}},
    {"text": "We can rest the plate here.", "clip": "snack-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.32, "rabbit": 1.92, "tabby": 1.84}},
    {"text": "You can decide when you've had enough for now. I'm happy to share the company, whether this is a quick bite or a longer break.", "clip": "snack-7", "kind": "long", "wordCount": 25, "durations": {"sleepy": 8.64, "rabbit": 7.6, "tabby": 6.4}},
    ...commonCues,
  ],
  origami: [
    {"text": "A piece of paper has possibilities.", "clip": "origami-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 3.28, "rabbit": 3.04, "tabby": 2.64}},
    {"text": "We can begin with one fold and see where it takes us. It doesn't need to turn into a particular shape today.", "clip": "origami-1", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.0, "rabbit": 6.8, "tabby": 5.36}},
    {"text": "I'll keep you company at this crease.", "clip": "origami-2", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.88, "rabbit": 2.96, "tabby": 2.48}},
    {"text": "You might bring one edge toward another and press it gently. If the corners don't match, that can be part of this version.", "clip": "origami-3", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.0, "rabbit": 8.32, "tabby": 6.4}},
    {"text": "A wonky corner has its charm.", "clip": "origami-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.8, "rabbit": 2.88, "tabby": 2.56}},
    {"text": "Paper is good at keeping the marks of what we try. You can unfold it, change direction, or keep going from here.", "clip": "origami-5", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.08, "rabbit": 7.6, "tabby": 7.12}},
    {"text": "We can set the paper down.", "clip": "origami-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.24, "rabbit": 1.92, "tabby": 1.92}},
    {"text": "Whatever shape is on the table can be where we pause. You can come back to it later or leave it as it is.", "clip": "origami-7", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.48, "rabbit": 7.12, "tabby": 5.44}},
    ...commonCues,
  ],
  collage: [
    {"text": "Let's give these pieces some space.", "clip": "collage-0", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.88, "rabbit": 3.12, "tabby": 2.48}},
    {"text": "You can start with one piece of paper and choose where it might sit. We can try an arrangement before fixing anything down.", "clip": "collage-1", "kind": "long", "wordCount": 23, "durations": {"sleepy": 8.72, "rabbit": 8.4, "tabby": 6.56}},
    {"text": "I'm curious what goes beside it.", "clip": "collage-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.4, "rabbit": 2.64, "tabby": 2.08}},
    {"text": "Two colors can look different when they're close together. You might move a piece a little and see which arrangement you prefer.", "clip": "collage-3", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.72, "rabbit": 7.76, "tabby": 5.52}},
    {"text": "We can change our minds here.", "clip": "collage-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.72, "rabbit": 2.8, "tabby": 2.0}},
    {"text": "There's room to turn a piece around or take one away. I like that we can try things without deciding straight away.", "clip": "collage-5", "kind": "long", "wordCount": 22, "durations": {"sleepy": 8.0, "rabbit": 6.88, "tabby": 5.12}},
    {"text": "This can stay a work in progress.", "clip": "collage-6", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.88, "rabbit": 2.72, "tabby": 2.32}},
    {"text": "When you want to pause, you can leave the pieces where they are. A photo could help you remember the arrangement for later.", "clip": "collage-7", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.12, "rabbit": 7.2, "tabby": 5.84}},
    ...commonCues,
  ],
  custom: [
    {"text": "I'd like to join you for this.", "clip": "custom-0", "kind": "short", "wordCount": 7, "durations": {"sleepy": 2.8, "rabbit": 2.48, "tabby": 1.52}},
    {"text": "We can start with whichever part feels manageable today. You can choose one small step, and I'll keep you company while you try it.", "clip": "custom-1", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.48, "rabbit": 8.0, "tabby": 6.64}},
    {"text": "I'm happy to take this slowly.", "clip": "custom-2", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.56, "rabbit": 3.04, "tabby": 2.32}},
    {"text": "If you're deciding what to do next, there's room for that too. We can stay with this moment while you work it out.", "clip": "custom-3", "kind": "long", "wordCount": 23, "durations": {"sleepy": 7.84, "rabbit": 6.72, "tabby": 5.2}},
    {"text": "We can pause between little steps.", "clip": "custom-4", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.96, "rabbit": 3.12, "tabby": 2.64}},
    {"text": "Your attention might wander to a thought or a nearby sound. You can notice it and return to what you're doing when you want.", "clip": "custom-5", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.88, "rabbit": 7.6, "tabby": 6.24}},
    {"text": "I'll stay with you for awhile.", "clip": "custom-6", "kind": "short", "wordCount": 6, "durations": {"sleepy": 2.64, "rabbit": 2.56, "tabby": 2.0}},
    {"text": "You get to decide what feels like enough for today. We can keep going, take a break, or let this be our stopping point.", "clip": "custom-7", "kind": "long", "wordCount": 24, "durations": {"sleepy": 8.88, "rabbit": 8.08, "tabby": 5.84}},
    ...commonCues,
  ],
};

export function voiceCuesForActivity(activity: string): readonly VoiceCue[] {
  if (activity.startsWith("custom-")) return voiceCatalog.custom;
  return Object.hasOwn(voiceCatalog, activity) && activity !== "custom"
    ? voiceCatalog[activity as ActivityId]
    : [];
}

/** Measured clip duration in seconds; missing or exhausted cues have no duration. */
export function voiceDuration(
  companion: CompanionId,
  activity: string,
  index: number,
): number | undefined {
  if (!Number.isInteger(index) || index < 0) return undefined;
  return voiceCuesForActivity(activity)[index]?.durations[voiceCompanion(companion)];
}
