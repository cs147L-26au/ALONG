# Testing the Simple task

Run these commands from the repository root with Node.js 22.23.3 after `npm ci`.

| Command                    | Current result                                                                                                                                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test` | 165 passing tests (2026-11-30), including Home gestures/layering, speech cadence/playback recovery, expanded voice assets, date-scoped journal retention/reconnect races, completion sound and existing regressions. |
| `npm run typecheck`        | Passed.                                                                                                                                                                                            |
| `npx expo install --check` | Reports newer recommended SDK 58 versions; retained the tested lockfile.                                                                                                                                                                                            |
| `npx expo-doctor@latest`   | 19/20 passed (2026-11-29); only version recommendation check remains.                                                                                                                                                                            |

## Device walkthrough

Use a compatible rebuilt ALONG development client for these checks on an iOS or Android device; Expo Go or an old client missing ExpoAudio cannot establish current native audio acceptance. A standalone preview additionally needs an install-and-launch check away from Metro. Record the platform, device or emulator, build profile, and observed result.

| Check                        | Steps and expected result                                                                                                                                                                                                                                             |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Companion                    | Change from Sleepy to Rabbit or Tabby on Home. Tap **Choose activities** and verify the illustrations use the selected companion. Reopen the app and verify the selection returns.                                                                                    |
| Energy and suggestions       | Move the slider and tap the three energy labels. Each level shows three matching cards. Refresh replaces all three. Undo restores the previous set and then becomes disabled.                                                                                         |
| Library and saved activities | Open Library and verify All shows 18 cards and each energy filter shows six. Open a card and tap the paw. From History, open **Saved** and find the card. Reopen the app and confirm the bookmark remains. Unsave the card and verify it disappears.                  |
| Setup                        | Open a suggestion. Expand **How to do this activity**. Edit time and try 0:14 and 60:01 to see validation. Save 0:15 and verify that the clock starts only after tapping **Start together**.                                                                          |
| Countdown                    | Start a 15-second activity. Pause, wait, then resume. Background the app and return. The session should be paused with its remaining time. Resume and let it finish. Verify the result credits 5, 8, or 10 according to energy. Check **Recently done** in History.   |
| Early exit | Start a timed activity and tap **Finish** before the timer ends. The confirmation pauses the session. Tap **Finish now** and verify zero points and no new history entry. |
| No timer | Turn on **No timer** in setup. Start the session, observe the count-up, then tap **Finish**. Verify familiarity and history update. Start another untimed session, tap Back or Home, then confirm **Leave activity**. Verify familiarity and history are unchanged. |
| Deadline | Pause at timer expiry. Verify the activity completes and the points are credited once. |
| Direct activity link | Open a valid activity link in a fresh app and tap Back to return Home. Open a link with an unknown ID such as `constructor`. Verify the activity fallback offers **Browse activities**. |
| Poem                         | In the setup for **Read a little page**, tap **Find something to read**. Expect the credited Wordsworth poem with a connection. With the connection disabled, expect an error and retry option. The activity still starts.                                            |
| Relaunch                     | After saving and finishing an activity, close the app and reopen it. Verify the choice, bookmark, points, and history remain. Repeat while a session is running. The active session clears on full process exit.                                                      |
| Accessibility                | Use VoiceOver and TalkBack for companion selection, the energy control, bookmarks, the duration modal, and session controls. Check announced labels and selected states, modal focus, and larger text on a small screen. Human screen-reader verification is pending. |

## Observed UI checks

A browser preview at 390 × 844 showed all three companion choices on Home. With Medium selected, Refresh replaced all three suggestions and Undo restored the original set. Saving from the chooser made the card visible in History.

- **iPhone 16e, iOS 26.3, Expo Go (SDK 58).** Selected Rabbit, switched the energy slider to High, saved **Fold a paper bird**, and set its duration to 0:15. Pause held the clock at 0:09. Tapping **Finish** and then **Keep going** preserved the paused state. After **Resume**, the session completed and earned +10 familiarity. Home showed a total of 10, and **Saved** and **Recently done** both showed the activity. Starting it again with **No timer**, then tapping Home and **Leave activity**, returned to Home with familiarity still at 10.
- **Android emulator (CS147L_Android).** The native development build compiled successfully and installed.
- **Android standalone release.** The 45 MB local APK for arm64-v8a compiled successfully. Android's `apksigner` verified the signature, and the APK installed on the CS147L_Android emulator (API 36). Using its bundled code without a Metro connection, the APK launched to Home and displayed all three companions and a familiarity total of 0. No React Native or Android runtime errors appeared during launch. The full Android interaction walkthrough is pending.
- **Pending.** Standalone install and launch without Metro on iOS, plus VoiceOver and TalkBack walkthroughs.


## Invite companion (031), 2026-11-20

TypeScript, 82 tests, and iOS/Android/Web exports pass. No additional doctor or dependency audit was run for 031; the doctor/install-check rows above are earlier verification results.

Browser checks at 390×844 and 320×740 covered empty input, original idea chips, Chinese text, shared duration sheet (15 seconds and No timer), accepted setup, custom-only versus mixed All lists, isolation from the six-per-energy built-in lists, bookmark/unbookmark, reload restoration, generic custom captions, pause/resume, completion and Continue deduplication. Each of Sleepy/Rabbit/Tabby’s custom audio reached the real `playing` state. A timed early exit added 0 points and no Recently done entry; its definition remained reusable.

The browser verification created two local definitions, Make a cup of tea and 整理书桌, and completed only the tea activity once (+5). Existing history was preserved; no phone profile was seeded or cleared. Tests did not add a production demo or editing/deletion controls.

Physical iPhone checks remain: system keyboard Dictation (including settings/language availability), keyboard avoidance, native duration wheels/sheet gestures, safe areas, and audio interruptions. Browser playback and native compilation do not establish these device results. Existing development clients require a rebuild for the previously added expo-audio dependency.


## My Day journal (034), 2026-11-20

93 tests, TypeScript, and iOS/Android/Web exports pass. The 11 new tests exercise journal validation, fixed replies, share-time dates and DST, retaining older days while displaying today, corrupt data and duplicate IDs, saved reply restoration, failed writes and retry, serialized share/clear races, clearing all journal days without touching activity/familiarity/settings keys, and failed-clear recovery.

Browser checks at 390×844 and 320×740 covered the empty journal, mood-only Share, example-to-draft without auto-sharing, text-only Share and exact saved reply, today’s reading view, draft retention during navigation but not reload, shared-entry persistence after reload, current Sleepy/Rabbit/Tabby scenes with original Rabbit authors retained, Clear confirmation text, Keep entries cancellation, equal 58px Done/Clear buttons and the light red color, and no horizontal overflow. Existing familiarity remained 26. Two synthetic records were saved in the browser only; no phone journal was seeded. Actual Clear and failure/race behavior were tested through mock storage; the browser popup was cancelled with Keep entries.

On iPhone, verify Dictation through the system keyboard, keyboard avoidance, safe areas and scrolling, actual AsyncStorage persistence across a full relaunch, and VoiceOver modal focus. These native checks remain pending; browser checks and exports do not establish them. There is no past-date archive UI, LLM call, or individual edit/delete control yet (035). Test evidence is stored outside the repo in CS147/A8/verification-034.


## Home companion depth (017), 2026-11-21

93 existing tests, TypeScript, and iOS/Android/Web exports pass. The depth fix uses one native-driven normalized seat for position, scale, shadow, and integer stacking; the original 270ms easing, artwork, coordinates, and transparent hit regions remain. AR preview and Expand remain above all companion depths. No native dependency or configuration changes were made.

An isolated copy of the actual component changed only duration to 2700ms for slow-motion verification. Six directional transitions produced 982 sampled frames (827 while moving), with no depth-order inversions when comparing each pet’s foot position and zIndex. Five interrupted selections produced another 197 frames (121 with all three still moving), also without inversions, and settled to the latest target. The fixture’s Reduce Motion prop snapped directly to the correct final seat. It lives outside the repo and uses no real profile storage.

The normal 270ms app was checked at 390×844 and 320×740: six directions, Previous/Next wrap, direct selection of all three companions, correct final pressed state and front layer, no horizontal overflow, and no app console warnings/errors. Original Rabbit selection was restored. Evidence is in CS147/A8/verification-017. Actual iPhone compositing, touch interruptions and the system Reduce Motion setting remain pending; browser sampling and native export do not establish those results.


## Duration wheel follow-up (033), 2026-11-28

The user reported intermittent abrupt stops and bold numbers outside the green selection band. The native wheel now commits only after settling, acknowledges its own value without feeding it back into scrollTo, and renders the bold numeric strip through a clipped overlay driven by the same native scroll offset. A full 220px viewport sits inside the 2px border, so both endpoint rows align to the center. Save waits until both wheels stop, and the outer form does not compete for the wheel gesture. Native inertia remains enabled; a no-event fallback handles releases without momentum callbacks. Once native momentum begins, no quiet timer can end it—even if JS receives no events for a while.

101 tests pass, including eight new controller/geometry regressions for native event sequencing, no intermediate commits during inertia, quiet releases, fractional snaps, interrupted scrolling, external reset/disposal, missing snap events, border-independent centering, and restricted ranges. TypeScript and whitespace checks pass; final iOS/Android/Web export results are in the verification logs.

A separate web rendering of the actual native component measured 0px between the bold number and selection-band centers (both y=468; band 44px; bordered wheel 222px). This checks geometry only. Actual app Web checks passed for 15 seconds, 60 minutes with 00 seconds, No timer, and Cancel keeping the prior value. Evidence is in CS147/A8/verification-033-followup. No simulator was running; actual iPhone velocity, deceleration, direction changes and gesture handoff remain pending.


**033 user acceptance, 2026-11-28:** After the latest fix, the user confirmed that 033 works very well and explicitly approved marking it resolved. The earlier device-check limitations describe the implementation-time status; 033 is now resolved based on user acceptance. This does not claim that the user separately ran every item in the suggested device checklist. No app code changed for this status update.


## P0 Supabase and native capability preparation (038–040), 2026-11-29

115 tests and type checking pass. The 14 cloud storage tests cover local-only mode, full legacy migration/backups, same-owner restoration, offline persistence, Clear without touching other scopes, in-flight supersession, server success with a lost response, restart recovery, write-ahead recovery, revision conflict, owner/project mismatch, corrupt metadata, and remote restoration notifications.

Real Supabase integration used the production CloudStorage and transport with synthetic anonymous users. It confirmed persisted anonymous session restoration, completed Low/Medium/High rewards summing to 23 without duplicate completions, journal Clear isolation, cross-owner read/write denial and unauthenticated read denial. QA users were not real device profiles. Cleanup confirmation expired, so deletion was not executed.

Both native projects generate successfully. Android arm64 `assembleDebug` passed (523 tasks); the 116MB debug APK contains ARCore and Viro libraries, and the Expo modules list includes ExpoAudio. iOS camera-only declarations and Viro device/simulator framework slices were checked, but CocoaPods/signing/install and real iPhone AR were not tested. Android ARM64 emulators cannot establish ARCore tracking support; final AR acceptance needs a supported physical device.

P1 interactions and polish were not implemented. The normal app layouts and current completion rules are preserved. Evidence is outside the repository in CS147/A8/verification-p0-20261129.

A separate localhost:8083 browser origin verified no login gate, companion choice after reload, custom invitation → Start together → early exit with zero points, and a synthetic My Day entry/reply surviving reload. No browser console errors were captured. The database also confirmed the synthetic custom activity and journal document were uploaded; no real phone data was used. All three platform JS exports passed.

Final Expo check: expo-asset 58.0.21 is now explicitly declared as required by expo-audio; the successful APK already linked this exact AssetModule. Doctor passes 19/20; its only remaining finding recommends Expo 58.1.0, dev-client 58.0.22, router 58.0.33 and splash-screen 58.0.15 over the existing tested 58.0.26/58.0.21/58.0.32/58.0.14. This task preserves those existing framework versions rather than introducing an unverified upgrade. No checks are suppressed.


## Approved decisions only — 2026-11-30

This documentation update does not implement or re-test the new behaviors. 001 moves to the user: random API poetry in a shared modal with Refresh, available in setup and session; no curated-list review prerequisite. 026 is bullets inside the existing expandable help, not a popup. 035 is a date dropdown with preserved historical conversation data, text/mood edits that recompute only the edited entry’s prewritten reply at save time, confirmed single-entry deletion, and Clear limited to the selected date. Other dates, profile and settings must remain untouched. Existing whole-journal Clear tests describe old code; the partner must add/update tests for date-scoped retention and synchronization when implementing 035. 036 sounds only on natural timed completion, respects Mute and allows a new sound after Continue a little longer reaches its next deadline without duplicate rewards. Native/device checks remain pending where the current client lacks modules.


## Change 001 — shared random reading, 2026-11-30

Implemented after the decisions-only update above; partner items remain separate. All **127 tests**, TypeScript, whitespace checks and the real project Web export pass. Poetry tests cover random short requests, ordinary-random fallback, bounded duplicate avoidance, arbitrary valid poems, malformed/oversized responses, cancellation and the shared eight-second timeout. Reading-store tests cover Setup → Session continuity, personal-reading start without fetching, explicit refresh, close/reopen, error retention, request deduplication and stale response/error isolation.

A temporary copy of current app source on localhost:8082 used no cloud credentials and separate browser-origin storage. The real PoetryDB short endpoint returned distinct poems on reload; the app’s initial retrieval and Refresh also succeeded. At 390×844, Setup shows Find something to read above How to do this activity within the first screen. At 320×568, the modal keeps close/Refresh available while the poem scrolls internally. Setup → Start → Session and close/reopen retained the selected poem; Open the reading sits below the four controls and above Activity settings. The running timer advanced from 2:57 to 2:52 with the modal open; manually paused time stayed at 2:47 while opening and closing. Starting without a Setup poem fetched successfully during the session. A 15-second activity naturally completed with the modal open, dismissed it and entered the existing result flow.

Screenshots are outside the repo at CS147/A8/verification-001. Native iPhone touch/accessibility/network verification remains pending; browser checks do not substitute for it. No dependencies, native configuration, permissions, AR or cloud schemas changed. Work is intentionally uncommitted for user review and later teammate integration.


## Peer feedback 021/022/026/027/030/035/036, 2026-11-30

Baseline `e5a9044` passed 115 tests before editing, with Node 22.23.3 and `npm ci` using the unchanged lockfile. The independent branch implements only the seven approved items. The following checks distinguish code/browser evidence from native acceptance.

- Journal behavior tests cover authoritative stored dates, original metadata/authors/replies, edit-only reply recomputation, validation, individual removal, empty-day no-op and date-scoped retention. Repository/cloud tests exercise serialization, offline restart, in-flight acknowledgements and reconnect restoration without changing profile/settings or reviving removed entries. No live Supabase user or phone record was edited during this branch's checks.
- Completion tests use injected audio outputs to verify natural timed completion, once-per-occurrence consumption, mute without replay, another expiry after Continue with one reward/history, speech-before-chime ordering, cancellation during pending preparation, cleanup and nonblocking audio failures. They do not prove speaker output or operating-system interruptions.
- Discovery tests and browser navigation cover new-flow Low initialization, matching captions/paw/suggestions and per-energy Refresh/Undo preservation on Library/History/Setup return.

Browser journal checks at 390×844 and 320×740 used one synthetic record on the independent localhost:8091 origin with no cloud configuration: today dropdown, saved companion reply, editing words/mood, disabled Save for empty words and no mood, in-place updated reply with original sharing time, individual deletion confirmation/cancel, date-named Clear confirmation explaining other dates remain, cancel and reload restoration. Both Done and Clear keep their 58px minimum height and the original light-red Clear appearance. Historical-day isolation and actual destructive mutations are covered by repository/cloud tests; this browser pass did not clear a real journal.

Native acceptance is pending: no booted iOS simulator or attached Android device was available. Use the compatible rebuilt development client to verify safe areas/large text, keyboard and Dictation, VoiceOver/TalkBack focus, real AsyncStorage persistence and offline retry, audible chime/speech separation, hardware audio routes and interruption behavior. Do not mark these items resolved on the strength of browser checks or unit tests.


Final branch checks on 2026-11-30: `npm test` **126/126**, `npm run typecheck` and `git diff --check` passed. A comparison against `e5a9044` confirmed package.json, package-lock.json, app.json, eas.json, plugins/, ios/ and android/ unchanged. No .env, auth material or voices.zip was added. No package upgrades, prebuild or native rebuild were run.

Independent review caught and fixed two boundary cases before delivery: journal mutation retry now compares the expected cached document atomically inside the existing cloud write queue, so a reconnect restore cannot be overwritten by a stale snapshot; Result exit actions, focus loss and Android back cancel pending/active chimes immediately. A gated regression reproduced the journal race before the fix. Independent clear/delete/edit variants each retained the server's added date, omitted its removed date, synced and survived a fresh storage restart. Sound tests cover both pending setup and active-player cancellation with late callbacks.

Additional browser checks on the same independent origin: all three Library/History/Setup return paths preserved High, the exact refreshed suggestions and Undo; Home and Choose another started at Low. At 320px, the familiarity accordion's five bullets remained inline and readable after collapse/reopen; Captions remained one line and white, with selected state/icons, and both request/exhausted controls hid on Off without resetting the third prompt. A timed early exit showed zero points on the stopped page. A 15-second High collage reached the complete page with its original closing copy and +10; Continue reached a second natural completion with one history entry and no repeat reward. A No timer Read completion retained its original closing copy and +8. Complete/stopped/Read/collage layouts were visually checked at the tested 320px or 390px widths. No new browser errors were captured; logs contained an earlier Metro restart disconnect and the baseline router initialRouteName deprecation. Browser observation does not establish audible or native audio acceptance.

## Home finger swipe and iPhone depth follow-up, 2026-11-30

The previous Home implementation animated taps/arrows but had no swipe recognizer. A shared cyclic position now follows horizontal single-finger drags, settles on release, returns on a short/cancelled drag, preserves vertical scrolling and taps, and ignores stale native position reads. Rapid arrows settle to the nearest equivalent position rather than accumulating full rotations. Reduced Motion keeps selection but skips movement.

The user confirmed the first gesture fix felt very smooth, then reported fixed Tabby > Rabbit > Sleepy layering. Installed RN Fabric source showed that native Animated prop updates bypass shadow-tree sibling sorting. Depth now determines ordinary React zIndex ranks, committed only when rank order changes, while motion remains native-driven. The user reloaded on iPhone and confirmed the layering was fixed.

137 tests and type checking pass, including 11 new gesture/order cases: horizontal intent, finger-following without intermediate profile writes, both cyclic boundaries, short drags/flings, reversals, cancellation, interrupted animation, delayed/stale reads, rapid targets, negative-cycle depth ranks and nearest-equivalent settling. The active Metro served the updated iOS bundle with HTTP 200. No new dependencies, native/config changes, commit, push or build. Browser automation was unavailable during this follow-up; iPhone acceptance is user-reported, and Android/VoiceOver/Reduce Motion device combinations were not separately verified.

## Historical speech-frequency trial and headphone playback (041), 2026-11-30

The frequency control and scheduler below were subsequently rejected. The final integration restores the original two prompt modes while retaining expanded assets and audio recovery; see the final integration section below.

Restored the later Figma export’s three-stop Companion speech control and 20-cue sequences. The three newly supplied reference MP3 hashes match the preserved reference hashes. All 492 imported recordings and all 57 companion/activity sequences pass byte/hash, text, duration, mapping, exhaustion and invalid-input checks; the previous 171 recordings remain unchanged.

165 tests and type checking pass. Scheduling regressions cover four-second startup, every frequency interval, real playback-end acknowledgements, measured muted reading time, switching frequency during speech and silence, pause exclusion, retry re-arming, near-expiry fit, no backlog or looping, stale callbacks and Continue. Controller/ready-gate regressions cover setup failure before the first cue, late-loaded audio, no playback after pause/removal, true pause/resume, headphone-route pause without completion, frozen progress, startup and progress timeouts, stop-before-fallback ordering, normal end events and stale-event cleanup.

The user first confirmed the new settings appeared, then reported the first line played but subsequent lines sometimes stayed silent through headphones. Independent reproduction showed an unexpected native pause could leave the scheduler waiting indefinitely. The recovered implementation stops stalled players before releasing the cue, retains Retry voice, and waits for loaded audio before playback. After Reload and a fresh High session, the user confirmed subsequent speech played normally.

The running Expo manifest’s actual iOS launch URL (including `transform.routerRoot=src/app`) returned an approximately 8 MB bundle containing the new frequency code and expanded assets. A subsequent-line MP3 returned HTTP 200 and its expected bytes. A bare Expo Router bundle URL without routerRoot does not establish app-route inclusion. Browser automation remained unavailable; live iPhone UI/audio acceptance is user-reported. No dependency, SDK, native permissions/configuration, EAS build, commit or push was introduced.


## Integrated main: original prompt modes, 2026-11-30

Change 001 was committed independently as `026eb26`, then integrated with Lyra’s eight commits through `06825fa`. The sole textual conflict in this file retained both sides’ verification histories. Final product behavior follows the user’s explicit correction: expanded 492-clip content and twenty matching captions per activity/custom invitation, with only Occasional/On request, immediate first automatic prompt and sixty active seconds between starts. Manual requests advance exactly one cue, stay disabled during pause, and exhaust without looping. Mute and caption controls remain independent; Captions Off hides request/exhausted controls. No new speech-frequency slider, four-second startup, playback-end scheduling, forced On request mute migration or recording-duration-based rejection of manual requests remains.

All **176 tests** and TypeScript checks pass. Restored original session-control coverage is combined with expanded manual/automatic exhaustion, all output combinations, explicit request preference round trips, ignored trial-frequency fields, near-deadline requests, mode changes, pause/Continue and stale Infinity-deadline compatibility. The real voice-controller regression confirms stalled audio cannot auto-advance On request or block a subsequent explicit request. The full suite retains poem sharing/cancellation, 492-clip caption/path/hash checks, carousel, journal/cloud races, sound and reward/history deduplication.

The original 001 and Lyra browser/device evidence above retain their original scope. The real project iOS, Android and Web JavaScript exports all pass. Physical iPhone confirmation of the final two-mode build remains pending. No native configuration, dependencies, environment files, database migration or identity changed; the source voices.zip archive remains local and excluded.

Combined browser verification used an isolated localhost:8093 source copy with cloud credentials disabled, at 390×844 and 320×740. Settings exposed only Occasional/On request and no speech slider. Requesting the first expanded cue produced its matching caption and a real browser playback state of `playing`. Further requests reached the fourth line and then all twenty; exhaustion disabled All prompts shared. Caption Off hid request/exhaustion controls, re-enabling captions retained exhaustion, and Mute toggled independently. Pause disabled requesting. A full page reload retained On request with muted=false; a new session initially had no caption and did not force mute. The Setup poem A Birthday remained the same in Session, and opening/closing the reading while paused retained the timer at 2:43. No browser error logs were captured. Evidence: CS147/A8/verification-integration-1130, outside the repo.
