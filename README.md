# ALONG

ALONG pairs short everyday activities with a companion. It is a React Native app for iOS and Android built with Expo SDK 58 for the CS 147L final project.

## Try the standalone preview

Install the **ALONG preview build** shared through the course and launch it from the home screen. The preview includes the app and its assets and runs without a Metro server. The Android preview is an APK. The internal iOS preview uses course-managed provisioning, so the device needs to be included in the course provisioning profile. Both preview and development builds use the same app identity and can replace each other on a device.

Camera access is optional. On a compatible physical device, **Turn on camera** opens the AR scene and lets you place a companion on a detected surface. The illustrated scene supports the full activity flow when the camera is off, permission is declined, or AR is unavailable. Poetry lookup and cloud sync require internet access. Activities, local audio, and on-device saves are available offline.

## Run from source

Use **Node.js 22.23.3** and npm. From the repository root, place the `.env` supplied with the Canvas submission next to `package.json`. [`.env.example`](.env.example) documents the two client configuration variables, `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. A checkout without these variables uses on-device storage. Keep your `.env` outside Git.

```sh
npm ci
npm run start:dev
```

Open the QR code in a compatible **ALONG development build** on a device on the same network. If the device cannot reach the local server, use `npm run start:dev:tunnel`. Use `npm run web` for a browser preview of the illustrated flow. For native AR, use the ALONG build on a supported physical device.

To compile and install a development build locally, use `npm run build:ios` on macOS with Xcode or `npm run build:android` with Android Studio and the Android SDK. The course's EAS project and build profiles are configured in [`app.json`](app.json) and [`eas.json`](eas.json). The `development` profile loads JavaScript from Metro. The `preview` profile bundles the app for standalone use. Use the course-managed signing setup for shared builds.

## Quick walkthrough

1. **Start an activity.** Choose Sleepy, Rabbit, or Tabby on Home and open **Activities**. Pick an energy level and choose one of the suggestions, or open **Library**. In Setup, open **Edit time**, choose a short duration, and tap **Start together**. Let the timer finish, then look for the completed activity in **History**.
2. **Try session controls.** In **Activity settings**, select **On request** and use **Ask for a prompt**. Mute and Captions are independent. **Continue a little longer** extends a completed activity without adding a second reward or history entry.
3. **Try AR and reading.** Turn on the camera from Home, place a companion, and enter an activity to see it stay in place. Use **Turn off camera** to return to the illustrated scene. In **Read a little page**, **Find something to read** and **Open the reading** open the same poem from PoetryDB. **Refresh** requests another poem.
4. **Try an invite or journal entry.** Create a custom activity with **Invite [companion]** and reopen it under **Library → Customized activities**. In **My day**, save a test mood or note, then open **Read my day** to review, edit, or delete it.
5. **Try a friend unlock.** Start with a test profile that has locked companions. In **Friends**, tap **Unlock friend demo** to set the current familiarity score to 99. Complete an activity to unlock a companion and carry the points above 100 into the next round.

## Verification

```sh
npm run typecheck
npm test
```

The team checked VoiceOver and TalkBack, large-text navigation, and the screen-reader actions on the AR scene. To spot-check on a device, enable its screen reader, open and close **Edit time**, and confirm focus returns to its button. In a timed session, focus **Time remaining** and double-tap to hear the current value. With **On request**, **Mute**, and **Captions On**, request a prompt and check that the caption is read once.

## Services and credits

ALONG uses anonymous Supabase sync for saved activity data, preferences, and journal entries. Changes save on-device first and can sync when connectivity returns. ViroReact powers native AR, and Expo Audio plays bundled companion recordings. Poems are fetched from [PoetryDB](https://poetrydb.org/).

The artwork and companion designs come from the team's ALONG prototype. [Inter](assets/along/Inter-OFL.txt) and [Lora](assets/along/Lora-OFL.txt) are distributed with their font licenses. [Companion voice provenance](assets/voices-expanded/SOURCE_README.md) is included with the assets. The team used Codex for programming support.
