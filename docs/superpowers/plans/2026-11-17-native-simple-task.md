# ALONG native Simple Task implementation plan

**Goal:** Port the approved Simple Task to the course Expo repository: choose an energy, find an activity, save it, and reach its preparation screen. Include a basic timed session to exercise completed history.

**Architecture:** Expo Router root Stack with a nested discovery navigator. Typed catalog and pure discovery/session models, React context for local state, AsyncStorage persistence, reusable native components. Keep course EAS identity unchanged.

**Scope and constraints:** React Native iOS/Android; 18 activities, six per energy; three matching suggestions, replacement Refresh and one-level Undo; all/energy Library and Saved/Recently done History; three starter companions; existing art and palette; minimum 48-point controls and screen reader labels. Setup does not start a session. Duration 15–3600 integer seconds or no timer. Completion rewards Low 5 / Medium 8 / High 10; early exit 0. Never credit twice. No AR, voice, invitation, journal, unlock system in this slice. No placeholder button pretending to implement those flows. Supabase and external API are full-project requirements, not assumed complete by offline persistence.

## Task 1: Data and assets
- Copy current 18 activity definitions, guides, illustrations, fonts and initial companion artwork.
- Export existing Rabbit/Tabby SVG illustrations faithfully; static require map for native bundling.
- Check catalog counts, source filenames, and representative renders.

## Task 2: Discovery and session model
- Test energy grouping, refresh exclusion, undo, duration boundaries, pause/resume and rewards first.
- Implement pure typed models with explicit time parameters; no UI dependency.
- Preserve saved order; completed history must exclude merely selected and stopped sessions.

## Task 3: Native app
- Install SDK-matched native dependencies. Add Home, suggestions, Library/History, setup, duration modal, running/result screens.
- Restore companion/bookmarks/completions after restart; handle malformed storage without crashing.
- Accessible slider plus tappable labels, separate bookmark target, safe areas, scrolling for small screens.
- Preserve source navigation when returning from setup.

## Task 4: Services, verification, handoff
- Add one meaningful read-only external API if it supports this slice; retain offline behavior and error/retry states.
- Inspect existing Supabase access before configuration. Use owner-scoped RLS and public client keys only if configured; otherwise document exact remaining setup without claiming a live database.
- Typecheck, pure tests, Expo dependency check, Android/iOS compile and visible device testing where available.
- README: clean clone setup, run commands, code map, workflows, storage/services, tests, limitations, remaining final-project requirements, AI use.
