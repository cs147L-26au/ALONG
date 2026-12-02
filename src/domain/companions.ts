export const starterCompanions = ["sleepy", "rabbit", "tabby"] as const;
export const additionalCompanions = ["hamster", "squirrel", "snake", "fox", "piglet", "alpaca"] as const;
export const companionIds = [...starterCompanions, ...additionalCompanions] as const;
export type VoiceCompanionId = (typeof starterCompanions)[number];
export type CompanionId = (typeof companionIds)[number];

export function isCompanionId(value: unknown): value is CompanionId {
  return companionIds.some(id => id === value);
}

export function voiceCompanion(id: CompanionId): VoiceCompanionId {
  return id === "rabbit" || id === "tabby" ? id : "sleepy";
}
