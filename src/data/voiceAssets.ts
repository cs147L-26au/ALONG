import type { ActivityId } from "./activities";
import type { CompanionId } from "../theme/assets";

// Static requires keep the verified original clips bundled for offline native playback.
export const voiceAssets: Partial<
  Record<CompanionId, Record<ActivityId, readonly number[]>>
> = {
  sleepy: {
    water: [
      require("../../assets/voices/sleepy/water-0.mp3"),
      require("../../assets/voices/sleepy/water-1.mp3"),
      require("../../assets/voices/sleepy/water-2.mp3"),
    ],
    window: [
      require("../../assets/voices/sleepy/window-0.mp3"),
      require("../../assets/voices/sleepy/window-1.mp3"),
      require("../../assets/voices/sleepy/window-2.mp3"),
    ],
    outside: [
      require("../../assets/voices/sleepy/outside-0.mp3"),
      require("../../assets/voices/sleepy/outside-1.mp3"),
      require("../../assets/voices/sleepy/outside-2.mp3"),
    ],
    stretch: [
      require("../../assets/voices/sleepy/stretch-0.mp3"),
      require("../../assets/voices/sleepy/stretch-1.mp3"),
      require("../../assets/voices/sleepy/stretch-2.mp3"),
    ],
    tidy: [
      require("../../assets/voices/sleepy/tidy-0.mp3"),
      require("../../assets/voices/sleepy/tidy-1.mp3"),
      require("../../assets/voices/sleepy/tidy-2.mp3"),
    ],
    doodle: [
      require("../../assets/voices/sleepy/doodle-0.mp3"),
      require("../../assets/voices/sleepy/doodle-1.mp3"),
      require("../../assets/voices/sleepy/doodle-2.mp3"),
    ],
    walk: [
      require("../../assets/voices/sleepy/walk-0.mp3"),
      require("../../assets/voices/sleepy/walk-1.mp3"),
      require("../../assets/voices/sleepy/walk-2.mp3"),
    ],
    dance: [
      require("../../assets/voices/sleepy/dance-0.mp3"),
      require("../../assets/voices/sleepy/dance-1.mp3"),
      require("../../assets/voices/sleepy/dance-2.mp3"),
    ],
    wonders: [
      require("../../assets/voices/sleepy/wonders-0.mp3"),
      require("../../assets/voices/sleepy/wonders-1.mp3"),
      require("../../assets/voices/sleepy/wonders-2.mp3"),
    ],
    cushion: [
      require("../../assets/voices/sleepy/cushion-0.mp3"),
      require("../../assets/voices/sleepy/cushion-1.mp3"),
      require("../../assets/voices/sleepy/cushion-2.mp3"),
    ],
    listen: [
      require("../../assets/voices/sleepy/listen-0.mp3"),
      require("../../assets/voices/sleepy/listen-1.mp3"),
      require("../../assets/voices/sleepy/listen-2.mp3"),
    ],
    photo: [
      require("../../assets/voices/sleepy/photo-0.mp3"),
      require("../../assets/voices/sleepy/photo-1.mp3"),
      require("../../assets/voices/sleepy/photo-2.mp3"),
    ],
    read: [
      require("../../assets/voices/sleepy/read-0.mp3"),
      require("../../assets/voices/sleepy/read-1.mp3"),
      require("../../assets/voices/sleepy/read-2.mp3"),
    ],
    fold: [
      require("../../assets/voices/sleepy/fold-0.mp3"),
      require("../../assets/voices/sleepy/fold-1.mp3"),
      require("../../assets/voices/sleepy/fold-2.mp3"),
    ],
    plant: [
      require("../../assets/voices/sleepy/plant-0.mp3"),
      require("../../assets/voices/sleepy/plant-1.mp3"),
      require("../../assets/voices/sleepy/plant-2.mp3"),
    ],
    snack: [
      require("../../assets/voices/sleepy/snack-0.mp3"),
      require("../../assets/voices/sleepy/snack-1.mp3"),
      require("../../assets/voices/sleepy/snack-2.mp3"),
    ],
    origami: [
      require("../../assets/voices/sleepy/origami-0.mp3"),
      require("../../assets/voices/sleepy/origami-1.mp3"),
      require("../../assets/voices/sleepy/origami-2.mp3"),
    ],
    collage: [
      require("../../assets/voices/sleepy/collage-0.mp3"),
      require("../../assets/voices/sleepy/collage-1.mp3"),
      require("../../assets/voices/sleepy/collage-2.mp3"),
    ],
  },
  rabbit: {
    water: [
      require("../../assets/voices/rabbit/water-0.mp3"),
      require("../../assets/voices/rabbit/water-1.mp3"),
      require("../../assets/voices/rabbit/water-2.mp3"),
    ],
    window: [
      require("../../assets/voices/rabbit/window-0.mp3"),
      require("../../assets/voices/rabbit/window-1.mp3"),
      require("../../assets/voices/rabbit/window-2.mp3"),
    ],
    outside: [
      require("../../assets/voices/rabbit/outside-0.mp3"),
      require("../../assets/voices/rabbit/outside-1.mp3"),
      require("../../assets/voices/rabbit/outside-2.mp3"),
    ],
    stretch: [
      require("../../assets/voices/rabbit/stretch-0.mp3"),
      require("../../assets/voices/rabbit/stretch-1.mp3"),
      require("../../assets/voices/rabbit/stretch-2.mp3"),
    ],
    tidy: [
      require("../../assets/voices/rabbit/tidy-0.mp3"),
      require("../../assets/voices/rabbit/tidy-1.mp3"),
      require("../../assets/voices/rabbit/tidy-2.mp3"),
    ],
    doodle: [
      require("../../assets/voices/rabbit/doodle-0.mp3"),
      require("../../assets/voices/rabbit/doodle-1.mp3"),
      require("../../assets/voices/rabbit/doodle-2.mp3"),
    ],
    walk: [
      require("../../assets/voices/rabbit/walk-0.mp3"),
      require("../../assets/voices/rabbit/walk-1.mp3"),
      require("../../assets/voices/rabbit/walk-2.mp3"),
    ],
    dance: [
      require("../../assets/voices/rabbit/dance-0.mp3"),
      require("../../assets/voices/rabbit/dance-1.mp3"),
      require("../../assets/voices/rabbit/dance-2.mp3"),
    ],
    wonders: [
      require("../../assets/voices/rabbit/wonders-0.mp3"),
      require("../../assets/voices/rabbit/wonders-1.mp3"),
      require("../../assets/voices/rabbit/wonders-2.mp3"),
    ],
    cushion: [
      require("../../assets/voices/rabbit/cushion-0.mp3"),
      require("../../assets/voices/rabbit/cushion-1.mp3"),
      require("../../assets/voices/rabbit/cushion-2.mp3"),
    ],
    listen: [
      require("../../assets/voices/rabbit/listen-0.mp3"),
      require("../../assets/voices/rabbit/listen-1.mp3"),
      require("../../assets/voices/rabbit/listen-2.mp3"),
    ],
    photo: [
      require("../../assets/voices/rabbit/photo-0.mp3"),
      require("../../assets/voices/rabbit/photo-1.mp3"),
      require("../../assets/voices/rabbit/photo-2.mp3"),
    ],
    read: [
      require("../../assets/voices/rabbit/read-0.mp3"),
      require("../../assets/voices/rabbit/read-1.mp3"),
      require("../../assets/voices/rabbit/read-2.mp3"),
    ],
    fold: [
      require("../../assets/voices/rabbit/fold-0.mp3"),
      require("../../assets/voices/rabbit/fold-1.mp3"),
      require("../../assets/voices/rabbit/fold-2.mp3"),
    ],
    plant: [
      require("../../assets/voices/rabbit/plant-0.mp3"),
      require("../../assets/voices/rabbit/plant-1.mp3"),
      require("../../assets/voices/rabbit/plant-2.mp3"),
    ],
    snack: [
      require("../../assets/voices/rabbit/snack-0.mp3"),
      require("../../assets/voices/rabbit/snack-1.mp3"),
      require("../../assets/voices/rabbit/snack-2.mp3"),
    ],
    origami: [
      require("../../assets/voices/rabbit/origami-0.mp3"),
      require("../../assets/voices/rabbit/origami-1.mp3"),
      require("../../assets/voices/rabbit/origami-2.mp3"),
    ],
    collage: [
      require("../../assets/voices/rabbit/collage-0.mp3"),
      require("../../assets/voices/rabbit/collage-1.mp3"),
      require("../../assets/voices/rabbit/collage-2.mp3"),
    ],
  },
  tabby: {
    water: [
      require("../../assets/voices/tabby/water-0.mp3"),
      require("../../assets/voices/tabby/water-1.mp3"),
      require("../../assets/voices/tabby/water-2.mp3"),
    ],
    window: [
      require("../../assets/voices/tabby/window-0.mp3"),
      require("../../assets/voices/tabby/window-1.mp3"),
      require("../../assets/voices/tabby/window-2.mp3"),
    ],
    outside: [
      require("../../assets/voices/tabby/outside-0.mp3"),
      require("../../assets/voices/tabby/outside-1.mp3"),
      require("../../assets/voices/tabby/outside-2.mp3"),
    ],
    stretch: [
      require("../../assets/voices/tabby/stretch-0.mp3"),
      require("../../assets/voices/tabby/stretch-1.mp3"),
      require("../../assets/voices/tabby/stretch-2.mp3"),
    ],
    tidy: [
      require("../../assets/voices/tabby/tidy-0.mp3"),
      require("../../assets/voices/tabby/tidy-1.mp3"),
      require("../../assets/voices/tabby/tidy-2.mp3"),
    ],
    doodle: [
      require("../../assets/voices/tabby/doodle-0.mp3"),
      require("../../assets/voices/tabby/doodle-1.mp3"),
      require("../../assets/voices/tabby/doodle-2.mp3"),
    ],
    walk: [
      require("../../assets/voices/tabby/walk-0.mp3"),
      require("../../assets/voices/tabby/walk-1.mp3"),
      require("../../assets/voices/tabby/walk-2.mp3"),
    ],
    dance: [
      require("../../assets/voices/tabby/dance-0.mp3"),
      require("../../assets/voices/tabby/dance-1.mp3"),
      require("../../assets/voices/tabby/dance-2.mp3"),
    ],
    wonders: [
      require("../../assets/voices/tabby/wonders-0.mp3"),
      require("../../assets/voices/tabby/wonders-1.mp3"),
      require("../../assets/voices/tabby/wonders-2.mp3"),
    ],
    cushion: [
      require("../../assets/voices/tabby/cushion-0.mp3"),
      require("../../assets/voices/tabby/cushion-1.mp3"),
      require("../../assets/voices/tabby/cushion-2.mp3"),
    ],
    listen: [
      require("../../assets/voices/tabby/listen-0.mp3"),
      require("../../assets/voices/tabby/listen-1.mp3"),
      require("../../assets/voices/tabby/listen-2.mp3"),
    ],
    photo: [
      require("../../assets/voices/tabby/photo-0.mp3"),
      require("../../assets/voices/tabby/photo-1.mp3"),
      require("../../assets/voices/tabby/photo-2.mp3"),
    ],
    read: [
      require("../../assets/voices/tabby/read-0.mp3"),
      require("../../assets/voices/tabby/read-1.mp3"),
      require("../../assets/voices/tabby/read-2.mp3"),
    ],
    fold: [
      require("../../assets/voices/tabby/fold-0.mp3"),
      require("../../assets/voices/tabby/fold-1.mp3"),
      require("../../assets/voices/tabby/fold-2.mp3"),
    ],
    plant: [
      require("../../assets/voices/tabby/plant-0.mp3"),
      require("../../assets/voices/tabby/plant-1.mp3"),
      require("../../assets/voices/tabby/plant-2.mp3"),
    ],
    snack: [
      require("../../assets/voices/tabby/snack-0.mp3"),
      require("../../assets/voices/tabby/snack-1.mp3"),
      require("../../assets/voices/tabby/snack-2.mp3"),
    ],
    origami: [
      require("../../assets/voices/tabby/origami-0.mp3"),
      require("../../assets/voices/tabby/origami-1.mp3"),
      require("../../assets/voices/tabby/origami-2.mp3"),
    ],
    collage: [
      require("../../assets/voices/tabby/collage-0.mp3"),
      require("../../assets/voices/tabby/collage-1.mp3"),
      require("../../assets/voices/tabby/collage-2.mp3"),
    ],
  },
};

export const customVoiceAssets: Record<CompanionId, readonly number[]> = {
  sleepy: [
    require("../../assets/voices/sleepy/custom-0.mp3"),
    require("../../assets/voices/sleepy/custom-1.mp3"),
    require("../../assets/voices/sleepy/custom-2.mp3"),
  ],
  rabbit: [
    require("../../assets/voices/rabbit/custom-0.mp3"),
    require("../../assets/voices/rabbit/custom-1.mp3"),
    require("../../assets/voices/rabbit/custom-2.mp3"),
  ],
  tabby: [
    require("../../assets/voices/tabby/custom-0.mp3"),
    require("../../assets/voices/tabby/custom-1.mp3"),
    require("../../assets/voices/tabby/custom-2.mp3"),
  ],
};

export function voiceSource(
  companion: CompanionId,
  activity: string,
  index: number,
): number | undefined {
  return activity.startsWith("custom-")
    ? customVoiceAssets[companion]?.[index]
    : voiceAssets[companion]?.[activity as ActivityId]?.[index];
}
