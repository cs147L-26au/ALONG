import assert from "node:assert/strict";
import test from "node:test";
import { activities } from "../src/data/activities.ts";
import { createCustomActivity, customTitleError, parseCustomActivities, addCustomActivity, customActivityDefinition, filterCatalog } from "../src/domain/customActivities.ts";
import { initialProfile, parseProfile, recordCompletion, toggleSaved } from "../src/domain/profile.ts";
import { createSession, finishSession, continueSession } from "../src/domain/session.ts";
import { createSuggestions } from "../src/domain/discovery.ts";
import { promptsForActivity, customPrompts } from "../src/data/companionPrompts.ts";
const ids = activities.map(item => item.id);
const custom = createCustomActivity("custom-test", "  Make a cup of tea  ", 120, 10);

test("custom definition validation trims and rejects invalid IDs, text, timestamps and duration", () => {
  assert.equal(custom.title, "Make a cup of tea");
  assert.equal(customTitleError("  ") !== null, true);
  assert.equal(customTitleError("a".repeat(200)), null);
  assert.notEqual(customTitleError("a".repeat(201)), null);
  for (const seconds of [0, 14, 3601, 1.5, NaN]) assert.throws(()=>createCustomActivity("custom-ok", "Tea", seconds, 0));
  assert.throws(()=>createCustomActivity("water", "Tea", 30, 0));
  assert.throws(()=>createCustomActivity("custom-ok", "Tea", 30, -1));
  assert.equal(createCustomActivity("custom-open", "Tea", null, 0).noTimer, true);
});
test("sending creates a persistent reusable definition without bookmark, history or reward", () => {
  const profile = addCustomActivity(initialProfile, custom);
  assert.equal(profile.customActivities?.length, 1);
  assert.equal(profile.savedIds.length, 0);
  assert.equal(profile.completed.length, 0);
  assert.equal(profile.familiarity, 0);
  assert.deepEqual(parseProfile(JSON.stringify(profile), ids), profile);
  assert.equal(addCustomActivity(profile, custom), profile);
});
test("customized filter and mixed all stay separate from energy groups and random suggestions", () => {
  const definition = customActivityDefinition(custom);
  const catalog = [...activities, definition];
  assert.deepEqual(filterCatalog(catalog, "custom"), [definition]);
  assert.equal(filterCatalog(catalog, "all").length, 19);
  for (const filter of ["low", "medium", "high"] as const) assert.equal(filterCatalog(catalog, filter).length, 6);
  const suggestions = createSuggestions(activities);
  assert.ok(Object.values(suggestions.current).flat().every(id=>!id.startsWith("custom-")));
});
test("bookmark and unbookmark only change Saved, not definition or completion", () => {
  const profile = addCustomActivity(initialProfile, custom);
  const saved = toggleSaved(profile, custom.id);
  const restored = parseProfile(JSON.stringify(saved), ids);
  assert.deepEqual(restored.savedIds, [custom.id]);
  const unsaved = toggleSaved(restored, custom.id);
  assert.deepEqual(unsaved.customActivities, [custom]);
  assert.equal(unsaved.completed.length, 0);
});
test("early stop preserves definition without history; completion survives restart and Continue is deduplicated", () => {
  const profile = addCustomActivity(initialProfile, custom);
  const running = createSession("first", custom.id, "low", 120, 0);
  assert.equal(recordCompletion(profile, finishSession(running, 1000), 1000), profile);
  const completed = finishSession(running, 120000);
  const earned = recordCompletion(profile, completed, 120000);
  assert.equal(earned.familiarity, 5);
  assert.equal(earned.savedIds.length, 0);
  assert.deepEqual(earned.completed[0].activitySnapshot, {title:custom.title, seconds:120});
  const restored = parseProfile(JSON.stringify(earned), ids);
  assert.deepEqual(restored, earned);
  const continued = finishSession(continueSession(completed, 120001), 180001);
  assert.equal(recordCompletion(restored, continued, 180001), restored);
  const repeat = finishSession(createSession("second", custom.id, "low", null, 0), 1);
  const repeated = recordCompletion(restored, repeat, 1);
  assert.equal(repeated.completed.length, 2);
  assert.equal(repeated.customActivities?.length, 1);
  assert.equal(repeated.familiarity, 10);
});
test("corrupt custom definitions are filtered before resolving bookmarks and history", () => {
  const bad = [null, {}, {...custom,id:"water"}, {...custom,title:""}, {...custom,seconds:14}, {...custom,noTimer:"yes"}, custom, custom];
  assert.deepEqual(parseCustomActivities(bad), [custom]);
  const restored = parseProfile(JSON.stringify({...initialProfile,customActivities:bad,savedIds:[custom.id,"custom-missing","water"]}), ids);
  assert.deepEqual(restored.savedIds,[custom.id,"water"]);
  assert.deepEqual(restored.customActivities,[custom]);
});
test("custom sessions use the exact bundled generic captions; unknown IDs have no prompt sequence", () => {
  assert.deepEqual(promptsForActivity(custom.id), customPrompts);
  assert.deepEqual(promptsForActivity("unknown"), []);
});
