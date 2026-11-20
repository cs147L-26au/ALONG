# Testing the Simple task

Run these commands from the repository root with Node.js 22.23.3 after `npm ci`.

| Command                    | Current result                                                                                                                                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                 | 26 passing tests. Coverage includes energy groups, Refresh and Undo, filters, duration limits, pause/resume, familiarity, stored profile parsing, and mocked PoetryDB responses and failure cases. |
| `npm run typecheck`        | Passed.                                                                                                                                                                                            |
| `npx expo install --check` | Passed.                                                                                                                                                                                            |
| `npx expo-doctor@latest`   | 20 of 20 checks passed.                                                                                                                                                                            |

## Device walkthrough

Use a development build or Expo Go for these checks on an iOS or Android device. A standalone preview additionally needs an install-and-launch check away from Metro. Record the platform, device or emulator, build profile, and observed result.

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
