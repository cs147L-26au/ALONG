# ALONG P0 rebuild handoff

Prepared 2026-11-29. Changes 038–040 refer to [the modification log](temp-app-modifications.md). This is a draft for the user to review; no private post has been sent and no paid EAS build has been triggered.

**November 30 delivery update:** The peer-feedback commits and subsequent Home swipe, speech-frequency and headphone fixes are published on `Lyra-changes` in [PR #1](https://github.com/cs147L-26au/ALONG/pull/1), for Haoran to review and merge. The seven code-delivery commits end at `0620e28`; see the [complete change and acceptance record](temp-app-modifications.md#delivery-2026-11-30). References below to `codex/peer-feedback-021-036`, 115 tests, and an installed client missing ExpoAudio describe earlier stages. The later code delivery passed 165 tests and type checking; the user confirmed Home swiping/layering and subsequent High-session speech through headphones in Expo Go on iPhone. This does not verify the old development client, a new native build, or AR. Keep the native freeze and choose the reviewed merged commit only when the teacher rebuild is actually requested.

**Final integration decision (2026-11-30):** Merge the reading implementation (`026eb26`) and Lyra’s work through `06825fa`, but retain only expanded voice/caption content from the frequency trial. The reviewed app uses the original **Occasional / On request** controls and independent Mute/Captions; the speech-frequency slider and its new scheduling/migration behavior are removed. Build from the final reviewed main commit after this integration, not from Lyra’s earlier trial tip. Existing native versions/configuration remain frozen; a Git merge does not itself rebuild or install a native client.

## Source to build

**2026-11-30 user decision:** The teacher rebuild has not been requested yet. The user plans to submit a reviewed, pushed combined commit after the partner finishes changes 021, 022, 030, 026, 027, 035 and 036. Change 001 is handled separately by the user. [9cbe882](https://github.com/cs147L-26au/ALONG/commit/9cbe882a5d62beabd49e93e33a56c1162900fe37) is the existing P0 native baseline, not automatically the final source commit to give the teacher. Preserve its native dependencies/configuration, course identifiers and signing setup. Supply the exact immutable combined-commit URL when the rebuild is actually requested.

- Expo 58.0.26 / React Native 0.88.1 / React 19.3.
- Existing expo-audio 58.0.12 and its explicit expo-asset 58.0.21 peer must be included: the currently installed client throws Cannot find native module ExpoAudio when an activity starts.
- Add @reactvision/react-viro 3.2.2 and its plugin, plus the local camera-only/AR-Optional permission plugin. No app AR UI is enabled yet; that is P1 after review.
- Supabase JS 2.119.2 and URL polyfill 4.0.0 are JavaScript dependencies; existing AsyncStorage persists anonymous credentials and caches. Existing EAS profiles already include only the public Supabase URL/publishable key for the ALONG project. No secret key or .env file is committed.
- iOS/Android scene artwork remains the existing transparent 2D companions. Camera denial and unsupported devices will retain photo-scene fallback when P1 is implemented.

## Validation

115 tests, TypeScript and iOS/Android/web JS exports passed. Browser startup, invitation/session and journal-reload flows passed. Two-user real cloud verification passed. iOS/Android prebuild passed; Android arm64 debug build passed with ARCore/Viro and ExpoAudio linked. iOS native signing/install and both-platform real AR tracking remain to be tested. No SDK downgrade, app identity change, new 3D model, LLM, or partial reward rule was introduced.

Expo Doctor currently passes 19/20: its remaining version check recommends newer Expo SDK 58 releases. The existing Expo 58.0.26 / dev-client 58.0.21 / router 58.0.32 / splash-screen 58.0.14 combination is retained with the tested lockfile. No check is disabled; use npm ci. The expo-audio peer dependency finding has been fixed.

## Suggested private post text

Please rebuild the ALONG development client from the reviewed P0 commit: [insert pushed commit link]. The currently installed client is missing ExpoAudio and fails when Start together opens an activity. This version includes expo-audio and the SDK-58-compatible ViroReact native dependencies for our planned iOS/Android AR feature. App IDs, EAS project and signing configuration remain unchanged. Public Supabase client configuration is in the existing build profiles. We have passed TypeScript, 115 tests, real Supabase isolation checks, both-platform prebuild and an Android arm64 debug compile. Please use the course's normal iOS development/TestFlight profile; the actual AR interaction UI will follow as JS after we review P1.

## After installing the rebuilt client

Start Metro with `npm run start:dev` (or `npm run start:dev:tunnel`). Use the ALONG icon. Verify that Start together loads without ExpoAudio errors, existing local progress migrates once without resetting or double rewards, anonymous cloud state survives an app restart, and normal sound/captions work. Actual AR placement is not available before the P1 implementation.

## 2026-11-30 native dependency freeze and remaining release check

- This reviewed P0 baseline keeps ViroReact **3.2.2** and the existing Expo/RN versions; it does not silently upgrade packages. JS/UI peer work must not alter package.json, lockfile, app.json, eas.json, plugins, permissions, native projects, or signing/app identity.
- [ViroReact 3.2.3](https://viro-community.readme.io/changelog/viroreact-323-web-closes-most-remaining-gaps-and-a-fix-for-android-minified-release-builds) includes an Android R8/minified-release WorkManager startup fix. The existing Android verification is a debug build, so it does not establish that 3.2.2 is ready for the final minified Android release. The native owner should evaluate the patch or verify the release configuration separately before shipping Android; the teammate must not upgrade it as part of UI changes.
- The iOS development build remains a request for native integration testing, not a claim that iOS signing/install or AR tracking has passed. The final standalone app and real-device acceptance still need their own checks.


## Peer-feedback branch, 2026-11-30

Changes 021, 022, 026, 027, 030, 035 and 036 are implemented on the separate `codex/peer-feedback-021-036` branch based on `e5a9044`. This is not the final combined main commit to send the teacher. Change 001 remains with its owner; SessionScreen changes here are confined to caption labeling and accessible state.

The date archive and edit/delete/selected-day Clear keep the existing journal JSON, anonymous identity and cloud outbox. The user approved the 0.85-second chime, which reuses ExpoAudio; it does not require another native dependency. The peer branch keeps the frozen dependency, lockfile, app/build configuration, plugin and native baseline intact. Do not run prebuild or upgrade packages to test these JS changes.

See [current test evidence and pending checks](testing.md#peer-feedback-021022026027030035036-2026-11-30). Device inventory during this work found no booted iOS simulator and no connected Android device. Native sound, speech/chime handoff, interruptions, keyboard, VoiceOver/TalkBack and real device journal persistence/retry remain pending. Pulling this branch into a client missing ExpoAudio cannot establish those results. No teacher message or EAS build was sent or started for this work.
