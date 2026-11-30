import { activities } from "../data/activities.ts";
import { parseProfile } from "../domain/profile.ts";
import { parseSessionSettings } from "../domain/session.ts";
import { parseJournal } from "../domain/journal.ts";

export const documentKeys = {
  profile: "along-native-profile-v1",
  settings: "along-native-session-settings-v1",
  journal: "along-native-journal-v1",
} as const;
export type DocumentScope = keyof typeof documentKeys;
export const documentScopes = Object.keys(documentKeys) as DocumentScope[];
export function scopeForKey(key: string): DocumentScope | undefined {
  return documentScopes.find(scope => documentKeys[scope] === key);
}
/** Keep the exact existing domain schema, including journal's saved reply text. */
export function normalizeDocument(scope: DocumentScope, raw: string): string {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid cloud document.");
  if (scope === "settings") return JSON.stringify(parseSessionSettings(raw));
  if (!("version" in value) || value.version !== 1) throw new Error("Unsupported document version.");
  return JSON.stringify(scope === "profile"
    ? parseProfile(raw, activities.map(activity => activity.id))
    : parseJournal(raw));
}
