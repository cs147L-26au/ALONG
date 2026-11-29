import type { Activity } from "../data/activities.ts";
import { validateDuration } from "./session.ts";

export type CustomActivityId = `custom-${string}`;
export type CustomActivity = {
  id: CustomActivityId;
  title: string;
  seconds: number;
  noTimer: boolean;
  createdAt: number;
};
export const CUSTOM_TITLE_LIMIT = 200;
export function customTitleError(title: string): string | null {
  if (!title.trim()) return "Write an activity you'd like to do together.";
  if (title.trim().length > CUSTOM_TITLE_LIMIT) return "Keep your activity to 200 characters or fewer.";
  return null;
}
export function createCustomActivity(id: string, title: string, seconds: number | null, now: number): CustomActivity {
  const error = customTitleError(title);
  if (error) throw new Error(error);
  if (!/^custom-[A-Za-z0-9-]+$/.test(id)) throw new Error("Invalid custom activity ID.");
  if (!Number.isSafeInteger(now) || now < 0) throw new Error("Invalid creation time.");
  return { id: id as CustomActivityId, title: title.trim(), seconds: validateDuration(seconds ?? 120), noTimer: seconds === null, createdAt: now };
}
export function parseCustomActivities(raw: unknown): CustomActivity[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: CustomActivity[] = [];
  for (const value of raw) {
    if (!value || typeof value !== "object" || typeof value.id !== "string" || typeof value.title !== "string" || typeof value.noTimer !== "boolean" || !Number.isInteger(value.seconds) || value.seconds < 15 || value.seconds > 3600 || seen.has(value.id)) continue;
    try {
      const activity = createCustomActivity(value.id, value.title, value.seconds, value.createdAt);
      seen.add(activity.id);
      result.push({ ...activity, noTimer: value.noTimer });
    } catch { /* Invalid records cannot become routes or bookmarks. */ }
  }
  return result;
}
export function addCustomActivity<T extends { customActivities?: CustomActivity[] }>(profile: T, activity: CustomActivity): T {
  if (profile.customActivities?.some(item => item.id === activity.id)) return profile;
  return { ...profile, customActivities: [activity, ...(profile.customActivities ?? [])] };
}
export function customActivityDefinition(item: CustomActivity): Activity {
  return {
    ...item, custom: true, energy: "low", scene: "window", materials: "",
    steps: ["Gather anything you want to use.", "To change companion prompts during your activity, open Activity settings."],
    ready: "I'm here with you.", done: "A little time, shared.",
  };
}
export type ActivityFilter = "low" | "medium" | "high" | "all" | "custom";
export function filterCatalog(catalog: readonly Activity[], filter: ActivityFilter): Activity[] {
  if (filter === "all") return [...catalog];
  if (filter === "custom") return catalog.filter(item => item.custom);
  return catalog.filter(item => !item.custom && item.energy === filter);
}
