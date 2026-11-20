# ALONG assets

The native app uses artwork and typefaces from the team's ALONG web prototype in `output/along-he-v9/runtime/assets/`. The port includes the ALONG logo, Sleepy, Rabbit, Tabby, home and navigation icons, window and outdoor scenes, and the original Sleepy activity artwork. The three native launch images in `assets/` use the same ALONG logo. The adaptive and splash variants have transparent padding around the original illustration.

`Inter-HomeAction.ttf` and `Lora-HomeCompanion.ttf` are static instances of the bundled original variable fonts, at weights 650 and 550 respectively (Inter optical size 15). They preserve the running prototype's Home typography on native platforms, whose `fontWeight` accepts only standard hundred-step weights. Their licenses remain the adjacent original OFL files. Other screens continue to use the original Inter and Lora families.

The 36 `activity-rabbit-*.png` and `activity-tabby-*.png` files in `assets/along/` are transparent 384 × 384 exports. They come from the prototype's `illustratedActivity` SVG composition in `app.js`, which arranges the existing companion portraits and activity props. The paw, library, and lock icons were also rasterized from their original SVGs.

Inter and Lora are bundled in `assets/along/` with their SIL Open Font License files, `Inter-OFL.txt` and `Lora-OFL.txt`.

To replace an in-app asset, keep its filename in `assets/along/` or update the corresponding static `require()` in [src/theme/assets.ts](../src/theme/assets.ts). If replacing an activity image under a new filename, check both the catalog and scene maps. Keep the launch image paths in [app.json](../app.json) consistent with the files in `assets/` and rebuild the native app after changing them.

`sleepy-cheer.png` is the original completion illustration saved from the current Figma code-layer preview on 2026-11-19. It is used for Sleepy’s completed activities; stopped activities use the existing companion portrait. `DiscoverySymbol.tsx` preserves the prototype’s original inline discovery/bookmark/clock SVG definitions.


## Companion voice packs

The user supplied `assets/voices/` on 2026-11-20 from the current Figma code-layer project ([ALONG, node 2256:3](https://www.figma.com/design/TMWUATmc7UnVC3Wdv5RoK1/ALONG?node-id=2256-3)). In its code editor, open Files → `assets/voices/`; root `voice-player.js` defines the original companion/activity/prompt-index lookup. `manifest.json` records text, size, SHA-256 and self-reported generation provenance. Preserve those original files and metadata when replacing or regenerating a pack.

Sleepy, Rabbit and Tabby each have 19 activities with three MP3 clips, for 171 files total. All files match the manifest's sizes and hashes and decode as mono 24 kHz audio. `src/data/voiceAssets.ts` statically bundles the 162 clips for the current 18 supported activities; nine `custom-*` clips remain unused until custom activities are implemented. Every currently bundled clip matches the corresponding `src/data/companionPrompts.ts` text. `assets/voices.zip` is the user's source archive and is not referenced by the app.

`useCompanionVoice` connects local Expo Audio playback to the existing session prompt sequence. Mute stops the current cue and unmuting does not replay it. Captions are independent; pausing and resuming retains the current audio position. Leaving or ending a session cleans up playback. Foregrounding requires the user to resume the activity. The provider's current-session voice ledger prevents replaying old prompts when continuing an activity.

`expo-audio` is configured for playback only, with microphone permissions, Android recording, background playback and background recording disabled. Rebuild an existing development client after this native dependency/configuration change; a compatible Expo Go includes the module. No network audio request or recording permission is needed. iPhone speaker/headphone, silent-switch and interruption behavior still require physical-device verification.


## Friends collection artwork (016)

`friend-hamster.png`, `friend-squirrel.png`, `friend-snake.png`, `friend-fox.png`, `friend-piglet.png` and `friend-alpaca.png` are the original transparent 512 × 512 companion body images from the current ALONG Figma file, saved on 2026-11-20. The source component IDs on the Assets page are respectively 122:4146, 122:4150, 122:4154, 122:4158, 122:4162 and 122:4166. Piglet was saved from the running prototype when the connector's read limit was reached; the other five use its original component image downloads. No replacement illustrations were generated.

`src/data/companions.ts` reuses the existing Sleepy, Rabbit and Tabby body images and adds these six images for the collection and individual detail pages. Only the three starter companions can be selected. Caption icon previews are pending user approval and have not been added to the application.


## Captions controls (020)

`captions-on.png` and `captions-off.png` are the transparent imagegen previews approved by the user on 2026-11-20. The original Pause/Mute PNGs supplied the style reference. Off edits the same speech-bubble base with a red diagonal slash. Both now appear in the session controls at 25 × 25, alongside the existing Pause/Mute icons. This replaces the previous inline speech-bubble symbol without changing caption or audio behavior.
