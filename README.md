# ALONG

ALONG pairs short everyday activities with a companion. This Expo SDK 58 app implements companion activities and custom invitations in React Native for iOS and Android. From Home, choose Sleepy, Rabbit, or Tabby, then tap **Activities** to begin with Low energy and three matching suggestions, or browse all 18 illustrated activities. Returning from Library, History or Setup within that flow preserves the selected energy and Refresh/Undo state. Library and History also lead to activity setup. From setup, you can save the activity, read its instructions, change the duration, and start a session.

The loop ends with a result and a history entry for completed activities. Completed low-, medium-, and high-energy activities add 5, 8, and 10 familiarity points. Finishing a timed session early or leaving an active session adds zero. Use **Finish** to complete an untimed activity. The app pauses an unfinished session when it goes into the background. The companion, saved activities, familiarity, completion history, custom activities, settings, and journal use on-device caching with anonymous Supabase synchronization when configured. An in-progress session clears when the app process closes.

From **Invite Sleepy / Rabbit / Tabby**, type an activity (up to 200 characters), choose a duration with the shared time sheet, and tap **Send invite**. The definition is saved in **Library → Customized activities** immediately; it does not count as a completion or automatically enter **Saved**. Bookmark to add it to Saved. **All activities** mixes built-in and custom entries; the three energy filters and random suggestions use only the 18 built-in activities. Reusing an activity creates a new session, while Continue never grants a second reward for the same session. Custom editing/deletion is deferred to change 032.

On iPhone, text input can use the system keyboard’s Dictation when enabled; there is no separate recording button or app transcription service. Local voices include all three companions’ original custom prompts. Existing development clients need a rebuild for `expo-audio`. Friends shows all nine companions, but only the three starters are selectable; reaching 100 familiarity shows a construction notice and resets the current score without deleting history.

From **My day**, share a feeling, a few words, or both. Each saved moment includes a fixed, prewritten companion reply. **Read my day** offers a date dropdown (newest saved dates first, with today always available), showing original sharing times, moods, words and companion replies. Edit changes text and/or mood and regenerates only that moment’s prewritten reply when saved; its original identity, date, time and companion stay unchanged. Individual deletion asks for confirmation. **Clear journal entries** confirms and clears only the viewed date: today on My day, or the selected archive date. Other dates remain intact, and clearing an older day preserves today’s unshared draft. All mutations use the same journal document and cloud retry queue; journal actions do not earn familiarity or activity history. LLM integration remains cancelled.

The session control always displays **Captions** with its existing state icon and accessible on/off state; captions and Mute remain independent. **Activity settings → Companion prompts** offers only **Occasional** and **On request**. Occasional shows the first line immediately and advances after each full minute of active activity time. On request starts empty and advances one line only when **Ask for a prompt** is tapped; pause disables requests. Each activity and custom invitation has twenty matching captions and prerecorded cues from the expanded local pack. The sequence ends at **All prompts shared**, without looping. Captions Off hides both request/exhaustion controls; muting keeps captions available. Existing On request preferences are retained without forcing mute; the rejected speech-frequency field is ignored. There is no speech-frequency slider or Low/Medium/High speech mode.

A short approved chime plays once when a timed activity naturally expires, obeys Mute, and may play again after **Continue a little longer** reaches its next deadline. Early exits and No timer completions remain silent; Continue still adds no duplicate reward or history.

Current changes and remaining device checks are tracked in [the modification log](docs/temp-app-modifications.md), including the [November 30 integration and final prompt decision](docs/temp-app-modifications.md#integration-2026-11-30). The current cloud scope and migration behavior are documented in [the Supabase setup](docs/supabase-setup-plan.md).

## Run locally

Open the checkout containing this README. Use Node.js **22.23.3** and npm.

```sh
npm ci
npm run start:dev
```

Open the QR code in a compatible rebuilt ALONG development client on the same network. Use `npm run start:dev:tunnel` if local access is blocked, or `npm run web` for browser layout checks. An old installed client missing ExpoAudio cannot validate audio, and Git pull does not rebuild native modules. Native sound, interruptions, safe areas and accessibility need iOS/Android device checks with the rebuilt client.

For cloud sync, copy `.env.example` to `.env` before starting Metro. It contains only the project URL and public publishable key; the actual `.env` file stays ignored. Without those variables the app keeps working locally. Existing EAS profiles include the same public client configuration for teacher builds. In **Read a little page**, **Find something to read** (Setup) and **Open the reading** (during the activity) open a shared poetry modal. It fetches a random short poem from PoetryDB, shows the author/source, and offers **Refresh · Another poem**. The same poem stays available across both screens and reopening; reading does not pause the timer. Failed refreshes keep the current poem. You can also start with your own reading without fetching a poem. [Reading API details](docs/backend-next-steps.md#existing-reading-api)

## Build the native app

The teaching team has already configured the ALONG app in `app.json`. Keep the iOS bundle identifier, Android package, Expo owner, slug, URL scheme, and EAS project ID attached to that project. The development client is already in the lockfile.

With Android Studio and the Android SDK configured, or with Xcode installed on macOS, run the corresponding command to compile and install a local development build:

```sh
npm run build:android
npm run build:ios
```

Once the development app is installed, run `npm run start:dev` and open the device QR code, or press `a` or `i` for an emulator or simulator. Use `npm run start:dev:tunnel` if needed. Rebuild after changing native dependencies or app configuration.

### Local Android release APK

```sh
npx expo run:android --variant release
```

The APK is written to `android/app/build/outputs/apk/release/app-release.apk`. It bundles JavaScript and assets for testing without Metro and uses a local debug signature. Use the EAS preview profile below for the course build.

### Shared builds with EAS

Sign in with your invited Expo account and check that `project:info` points to the course's ALONG project. Choose the platform and profile you need.

```sh
npx eas-cli@latest login
npx eas-cli@latest whoami
npx eas-cli@latest project:info

# Development build, which loads code from a development server
npx eas-cli@latest build --profile development --platform ios
npx eas-cli@latest build --profile development --platform android

# Standalone preview, which bundles the app for independent testing
npx eas-cli@latest build --profile preview --platform ios
npx eas-cli@latest build --profile preview --platform android

# iOS Simulator development build
npx eas-cli@latest build --profile development-simulator --platform ios
npx eas-cli@latest build:run --platform ios
```

The preview profile produces an Android APK. A physical iOS device must be registered in the class Apple Developer provisioning profile. Development and preview share an app identity, so preview replaces the development app on the device. Reinstall the development app before connecting to Metro again. Keep credentials and signing files out of Git.

## Where to make changes

| Change                                | Files                                                                                                                                                                                                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a screen or change navigation     | [src/app/](src/app/) contains Expo Router entry points. Screen implementations live in [src/screens/](src/screens/). Discovery starts at `/discover`, Library and History live under it, and setup uses `/activity/[id]`.                                                                   |
| Edit an activity or its art           | Edit [activities.ts](src/data/activities.ts) for titles, energy, defaults, materials, and steps. Keep existing IDs stable for saved items and history. Pair each new ID with its illustration entries in [assets.ts](src/theme/assets.ts), which references [assets/along/](assets/along/). |
| Change suggestions or library filters | Edit [discovery.ts](src/domain/discovery.ts). Refresh draws a replacement set and Undo restores the previous set for the current energy.                                                                                                                                                    |
| Change timing or familiarity          | Edit [session.ts](src/domain/session.ts) for elapsed time, completion, and reward values. [DurationEditor.tsx](src/components/DurationEditor.tsx) handles the time entry. The valid setting is 15–3,600 whole seconds or `null` for **No timer**.                                           |
| Change profile or storage             | [AlongProvider.tsx](src/state/AlongProvider.tsx) connects AsyncStorage, app lifecycle, and session state. [profile.ts](src/domain/profile.ts) parses saved data and records completion once per session ID.                                                                                 |
| Change the optional poem              | [ReadingCard.tsx](src/components/ReadingCard.tsx) renders the request states. [poetry.ts](src/services/poetry.ts) fetches random poems; [readingStore.ts](src/services/readingStore.ts) shares the current reading across Setup and Session.                                                                                                                                       |

## Verify changes

```sh
npm test
npm run typecheck
npx expo install --check
npx expo-doctor@latest
```

See [Testing the Simple task](docs/testing.md) for checks, a device walkthrough, and the current verification status.

## Final project scope

The room and garden scenes use labeled sample photos. AR interaction, new-companion unlocks and custom activity editing/deletion remain deferred. My Day’s date archive and entry management use the existing local cache and anonymous cloud synchronization, with device acceptance checks pending. Local companion audio and invitations are implemented. The user confirmed Home swiping/layering and subsequent speech in a fresh High session through headphones on iPhone; broader iOS/Android device, audio-route switching and accessibility checks remain pending. A local Android release APK has been built, installed, and launched on an emulator. The shared course EAS previews, the final teacher rebuild and device acceptance remain pending. Supabase anonymous document sync is connected; LLM responses are cancelled. AR native dependencies are prepared for both platforms, while the AR interaction UI awaits the user’s P1 review. See the [CS 147L final project requirements](https://docs.google.com/document/d/1JYTKLeSa6cYHQ8Osds0tUg7I2VA52CppNQjR1blsymc/edit?tab=t.0#heading=h.at6o2fr2z837) and [Backend next steps](docs/backend-next-steps.md).

Codex helped implement the Simple task from the user-approved prototype and artwork, including the React Native screens, application logic, and tests.
