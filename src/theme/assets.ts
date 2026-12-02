import type { ActivityId, Energy } from "../data/activities";

import type { CompanionId, VoiceCompanionId } from "../domain/companions";
export type { CompanionId } from "../domain/companions";

type CompanionAssets = {
  name: string;
  body: number;
  activities: number;
  invite: number;
  chat: number;
  energy: Record<Energy, number>;
};

function bodyOnly(name: string, body: number): CompanionAssets {
  return { name, body, activities: body, invite: body, chat: body, energy: { low: body, medium: body, high: body } };
}

export const companionAssets: Record<CompanionId, CompanionAssets> = {
  sleepy: {
    name: "Sleepy",
    body: require("../../assets/along/11-companion-seated.png"),
    activities: require("../../assets/along/03-activities-beckon.png"),
    invite: require("../../assets/along/04-invite-hug.png"),
    chat: require("../../assets/along/39-share-my-day.png"),
    energy: {
      low: require("../../assets/along/05-energy-low.png"),
      medium: require("../../assets/along/06-energy-medium.png"),
      high: require("../../assets/along/07-energy-high.png"),
    },
  },
  rabbit: {
    name: "Rabbit",
    body: require("../../assets/along/friend-rabbit.png"),
    activities: require("../../assets/along/home-rabbit-activities.png"),
    invite: require("../../assets/along/home-rabbit-invite.png"),
    chat: require("../../assets/along/home-rabbit-chat.png"),
    energy: {
      low: require("../../assets/along/45-head-rabbit.png"),
      medium: require("../../assets/along/45-head-rabbit.png"),
      high: require("../../assets/along/45-head-rabbit.png"),
    },
  },
  tabby: {
    name: "Tabby",
    body: require("../../assets/along/friend-tabby.png"),
    activities: require("../../assets/along/home-tabby-activities.png"),
    invite: require("../../assets/along/home-tabby-invite.png"),
    chat: require("../../assets/along/home-tabby-chat.png"),
    energy: {
      low: require("../../assets/along/52-head-tabby.png"),
      medium: require("../../assets/along/52-head-tabby.png"),
      high: require("../../assets/along/52-head-tabby.png"),
    },
  },
  hamster: bodyOnly("Hamster", require("../../assets/along/friend-hamster.png")),
  squirrel: bodyOnly("Squirrel", require("../../assets/along/friend-squirrel.png")),
  snake: bodyOnly("Snake", require("../../assets/along/friend-snake.png")),
  fox: bodyOnly("Fox", require("../../assets/along/friend-fox.png")),
  piglet: bodyOnly("Piglet", require("../../assets/along/friend-piglet.png")),
  alpaca: bodyOnly("Alpaca", require("../../assets/along/friend-alpaca.png")),
};

export const activityAssets: Record<ActivityId, number> = {
  water: require("../../assets/along/water-holding.png"),
  window: require("../../assets/along/09-by-window.png"),
  outside: require("../../assets/along/10-sit-outside.png"),
  stretch: require("../../assets/along/medium-stretch.png"),
  tidy: require("../../assets/along/medium-tidy.png"),
  doodle: require("../../assets/along/medium-doodle.png"),
  walk: require("../../assets/along/high-walk.png"),
  dance: require("../../assets/along/high-dance.png"),
  wonders: require("../../assets/along/high-wonders.png"),
  cushion: require("../../assets/along/low-cushion.png"),
  listen: require("../../assets/along/low-listen.png"),
  photo: require("../../assets/along/low-photo.png"),
  read: require("../../assets/along/medium-read.png"),
  fold: require("../../assets/along/medium-fold.png"),
  plant: require("../../assets/along/medium-plant.png"),
  snack: require("../../assets/along/high-snack.png"),
  origami: require("../../assets/along/high-origami.png"),
  collage: require("../../assets/along/high-collage.png"),
};

const sleepySceneActivityAssets: Record<ActivityId, number> = {
  water: require("../../assets/along/water-holding.png"),
  window: require("../../assets/along/11-companion-seated.png"),
  outside: require("../../assets/along/11-companion-seated.png"),
  stretch: require("../../assets/along/medium-stretch.png"),
  tidy: require("../../assets/along/medium-tidy.png"),
  doodle: require("../../assets/along/medium-doodle.png"),
  walk: require("../../assets/along/high-walk.png"),
  dance: require("../../assets/along/high-dance.png"),
  wonders: require("../../assets/along/high-wonders.png"),
  cushion: require("../../assets/along/low-cushion.png"),
  listen: require("../../assets/along/low-listen.png"),
  photo: require("../../assets/along/low-photo.png"),
  read: require("../../assets/along/medium-read.png"),
  fold: require("../../assets/along/medium-fold.png"),
  plant: require("../../assets/along/medium-plant.png"),
  snack: require("../../assets/along/high-snack.png"),
  origami: require("../../assets/along/high-origami.png"),
  collage: require("../../assets/along/high-collage.png"),
};

export const companionActivityAssets: Record<
  VoiceCompanionId,
  Record<ActivityId, number>
> = {
  sleepy: activityAssets,
  rabbit: {
    water: require("../../assets/along/activity-rabbit-water.png"),
    window: require("../../assets/along/activity-rabbit-window.png"),
    outside: require("../../assets/along/activity-rabbit-outside.png"),
    stretch: require("../../assets/along/activity-rabbit-stretch.png"),
    tidy: require("../../assets/along/activity-rabbit-tidy.png"),
    doodle: require("../../assets/along/activity-rabbit-doodle.png"),
    walk: require("../../assets/along/activity-rabbit-walk.png"),
    dance: require("../../assets/along/activity-rabbit-dance.png"),
    wonders: require("../../assets/along/activity-rabbit-wonders.png"),
    cushion: require("../../assets/along/activity-rabbit-cushion.png"),
    listen: require("../../assets/along/activity-rabbit-listen.png"),
    photo: require("../../assets/along/activity-rabbit-photo.png"),
    read: require("../../assets/along/activity-rabbit-read.png"),
    fold: require("../../assets/along/activity-rabbit-fold.png"),
    plant: require("../../assets/along/activity-rabbit-plant.png"),
    snack: require("../../assets/along/activity-rabbit-snack.png"),
    origami: require("../../assets/along/activity-rabbit-origami.png"),
    collage: require("../../assets/along/activity-rabbit-collage.png"),
  },
  tabby: {
    water: require("../../assets/along/activity-tabby-water.png"),
    window: require("../../assets/along/activity-tabby-window.png"),
    outside: require("../../assets/along/activity-tabby-outside.png"),
    stretch: require("../../assets/along/activity-tabby-stretch.png"),
    tidy: require("../../assets/along/activity-tabby-tidy.png"),
    doodle: require("../../assets/along/activity-tabby-doodle.png"),
    walk: require("../../assets/along/activity-tabby-walk.png"),
    dance: require("../../assets/along/activity-tabby-dance.png"),
    wonders: require("../../assets/along/activity-tabby-wonders.png"),
    cushion: require("../../assets/along/activity-tabby-cushion.png"),
    listen: require("../../assets/along/activity-tabby-listen.png"),
    photo: require("../../assets/along/activity-tabby-photo.png"),
    read: require("../../assets/along/activity-tabby-read.png"),
    fold: require("../../assets/along/activity-tabby-fold.png"),
    plant: require("../../assets/along/activity-tabby-plant.png"),
    snack: require("../../assets/along/activity-tabby-snack.png"),
    origami: require("../../assets/along/activity-tabby-origami.png"),
    collage: require("../../assets/along/activity-tabby-collage.png"),
  },
};

export const companionSceneActivityAssets: Record<
  VoiceCompanionId,
  Record<ActivityId, number>
> = {
  sleepy: sleepySceneActivityAssets,
  rabbit: companionActivityAssets.rabbit,
  tabby: companionActivityAssets.tabby,
};

export function companionActivityArt(companion: CompanionId, activityId: string, kind: "scene" | "card" = "scene") {
  if (companion === "sleepy" || companion === "rabbit" || companion === "tabby") {
    const poses = (kind === "card" ? companionActivityAssets : companionSceneActivityAssets)[companion];
    if (Object.hasOwn(poses, activityId)) return poses[activityId as ActivityId];
  }
  return companionAssets[companion].body;
}

export const sceneAssets = {
  window: require("../../assets/along/camera-window.jpg"),
  outside: require("../../assets/along/camera-outside.jpg"),
};

export const navigationAssets = {
  logo: require("../../assets/along/along-logo.png"),
  back: require("../../assets/along/01-back.png"),
  home: require("../../assets/along/02-home.png"),
  choose: require("../../assets/along/28-choose-selected.png"),
  timer: require("../../assets/along/12-timer.png"),
  pause: require("../../assets/along/13-pause.png"),
  resume: require("../../assets/along/14-resume.png"),
  stop: require("../../assets/along/17-stop-activity.png"),
  soundOn: require("../../assets/along/15-sound-on.png"),
  soundOff: require("../../assets/along/16-sound-off.png"),
  captionsOn: require("../../assets/along/captions-on.png"),
  captionsOff: require("../../assets/along/captions-off.png"),
  cameraOn: require("../../assets/along/18-camera-on.png"),
  cameraOff: require("../../assets/along/19-camera-off.png"),
  review: require("../../assets/along/34-review.png"),
  goodbye: require("../../assets/along/40-goodbye.png"),
  day: require("../../assets/along/39-share-my-day.png"),
  send: require("../../assets/along/24-send.png"),
  start: require("../../assets/along/25-start.png"),
  place: require("../../assets/along/26-place-sleepy.png"),
  move: require("../../assets/along/27-move-sleepy.png"),
  close: require("../../assets/along/35-close-cancel.png"),
  scan: require("../../assets/along/53-ar-scan.png"),
  cheer: require("../../assets/along/sleepy-cheer.png"),
  finished: require("../../assets/along/29-activity-ended.png"),
  energyPaw: require("../../assets/along/energy-paw.png"),
  library: require("../../assets/along/puppy-library.png"),
  lock: require("../../assets/along/lock.png"),
};

export const fontAssets = {
  inter: require("../../assets/along/Inter.ttf"),
  lora: require("../../assets/along/Lora.ttf"),
  homeAction: require("../../assets/along/Inter-HomeAction.ttf"),
  homeCompanion: require("../../assets/along/Lora-HomeCompanion.ttf"),
};
