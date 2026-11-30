# ALONG assets

The native app uses artwork and typefaces from the team's ALONG web prototype in `output/along-he-v9/runtime/assets/`. The port includes the ALONG logo, Sleepy, Rabbit, Tabby, home and navigation icons, window and outdoor scenes, and the original Sleepy activity artwork. The three native launch images in `assets/` use the same ALONG logo. The adaptive and splash variants have transparent padding around the original illustration.

`Inter-HomeAction.ttf` and `Lora-HomeCompanion.ttf` are static instances of the bundled original variable fonts, at weights 650 and 550 respectively (Inter optical size 15). They preserve the running prototype's Home typography on native platforms, whose `fontWeight` accepts only standard hundred-step weights. Their licenses remain the adjacent original OFL files. Other screens continue to use the original Inter and Lora families.

The 36 `activity-rabbit-*.png` and `activity-tabby-*.png` files in `assets/along/` are transparent 384 × 384 exports. They come from the prototype's `illustratedActivity` SVG composition in `app.js`, which arranges the existing companion portraits and activity props. The paw, library, and lock icons were also rasterized from their original SVGs.

Inter and Lora are bundled in `assets/along/` with their SIL Open Font License files, `Inter-OFL.txt` and `Lora-OFL.txt`.

To replace an in-app asset, keep its filename in `assets/along/` or update the corresponding static `require()` in [src/theme/assets.ts](../src/theme/assets.ts). If replacing an activity image under a new filename, check both the catalog and scene maps. Keep the launch image paths in [app.json](../app.json) consistent with the files in `assets/` and rebuild the native app after changing them.

`sleepy-cheer.png` is the original completion illustration saved from the current Figma code-layer preview on 2026-11-19. It is used for Sleepy’s completed activities; stopped activities use the existing companion portrait. `DiscoverySymbol.tsx` preserves the prototype’s original inline discovery/bookmark/clock SVG definitions.


## Companion voice packs

The user supplied `assets/voices/` on 2026-11-20 from the current Figma code-layer project ([ALONG, node 2256:3](https://www.figma.com/design/TMWUATmc7UnVC3Wdv5RoK1/ALONG?node-id=2256-3)). In its code editor, open Files → `assets/voices/`; root `voice-player.js` defines the original companion/activity/prompt-index lookup. `manifest.json` records text, size, SHA-256 and self-reported generation provenance. Preserve those original files and metadata when replacing or regenerating a pack.

Sleepy, Rabbit and Tabby each have 19 activities with three MP3 clips, for 171 files total. All files match the manifest's sizes and hashes and decode as mono 24 kHz audio. `src/data/voiceAssets.ts` statically bundles the 162 clips for the current 18 supported activities; nine `custom-*` clips were initially unused and are now connected by 031 (see below). Every currently bundled clip matches the corresponding `src/data/companionPrompts.ts` text. `assets/voices.zip` is the user's source archive and is not referenced by the app.

`useCompanionVoice` connects local Expo Audio playback to the existing session prompt sequence. Mute stops the current cue and unmuting does not replay it. Captions are independent; pausing and resuming retains the current audio position. Leaving or ending a session cleans up playback. Foregrounding requires the user to resume the activity. The provider's current-session voice ledger prevents replaying old prompts when continuing an activity.

`expo-audio` is configured for playback only, with microphone permissions, Android recording, background playback and background recording disabled. Rebuild an existing development client after this native dependency/configuration change; a compatible Expo Go includes the module. No network audio request or recording permission is needed. iPhone speaker/headphone, silent-switch and interruption behavior still require physical-device verification.


## Friends collection artwork (016)

`friend-hamster.png`, `friend-squirrel.png`, `friend-snake.png`, `friend-fox.png`, `friend-piglet.png` and `friend-alpaca.png` are the original transparent 512 × 512 companion body images from the current ALONG Figma file, saved on 2026-11-20. The source component IDs on the Assets page are respectively 122:4146, 122:4150, 122:4154, 122:4158, 122:4162 and 122:4166. Piglet was saved from the running prototype when the connector's read limit was reached; the other five use its original component image downloads. No replacement illustrations were generated.

`src/data/companions.ts` reuses the existing Sleepy, Rabbit and Tabby body images and adds these six images for the collection and individual detail pages. Only the three starter companions can be selected. Caption icons were approved and added later; see the Captions controls section below.


## Captions controls (020)

`captions-on.png` and `captions-off.png` are the transparent imagegen previews approved by the user on 2026-11-20. The original Pause/Mute PNGs supplied the style reference. Off edits the same speech-bubble base with a red diagonal slash. Both now appear in the session controls at 25 × 25, alongside the existing Pause/Mute icons. This replaces the previous inline speech-bubble symbol without changing caption or audio behavior.


## Invite companion (031)

`assets/along/24-send.png` is the original transparent 128×128 Send invite artwork exported from the running Figma prototype on 2026-11-20. `InviteIdeaIcon.tsx` reuses the complete original tea/leaf/book SVG symbols; the web-only aria-hidden attribute is applied by the native accessible wrapper instead. The greeting portraits, Browse activities illustration, and custom companion bodies reuse existing files in `assets/along/`. All new Figma app image assets belong in `ALONG/assets/along/`, not CS147.

The nine original `custom-*` voice clips are now statically bundled alongside the 162 built-in activity clips. Their three exact captions are in `customPrompts`; the manifest size/hash checks remain unchanged. New custom activities reuse these generic cues for the selected companion; no new speech is generated or recorded.


## My Day journal (034)

`assets/along/34-review.png` and `40-goodbye.png` are the original transparent 128×128 Read my day and Done for now artwork downloaded from the running ALONG Figma code-layer preview on 2026-11-20 (file TMWUATmc7UnVC3Wdv5RoK1, node 2256:3). They were saved directly in ALONG/assets/along. My Day reuses the existing 39-share-my-day, 24-send, companion bodies, and sample room photo.

The four `mood-{heavy,mixed,calm,bright}.svg` files preserve the original inline 26×26 SVG shapes with the prototype’s computed CSS fill/stroke colors embedded. `MoodIcon.tsx` uses the same complete SVG definitions for native rendering. These are original prototype icons, not generated replacements. The runtime preview and original CSS were inspected; Figma MCP’s Starter quota prevented a fresh precision-layer export.


## Completion chime (036), approved 2026-11-30

`assets/sounds/completion-chime.wav` is the user's approved audition candidate, copied unchanged into the app. It is an original nonverbal C5/G5 two-note bell synthesized for ALONG from sine partials; no third-party samples, recordings or music are used. The user listened and explicitly approved this candidate on 2026-11-30.

The file is 0.85 seconds, mono 44,100 Hz 16-bit PCM WAV (37,485 frames), with a sample peak approximately −15 dBFS and no clipping; its first and last samples are zero. SHA-256: `2a7666d8efed085c2c423d886a83c31b634e9a7ac90f8bb740cb4c05b0a0e171`. Its rounded 18 ms attacks, exponential decay and 80 ms tail fades keep the cue brief and gentle. The two notes start at 20 ms and 145 ms.

Existing `expo-audio` plays the file only for a natural timed completion, after companion speech stops. Mute consumes the event without playing it; a later unmute does not replay it. Each continuation's next expiry can sound once while rewards and history remain session-idempotent. No new audio policy, dependency or native capability is introduced. Physical-device volume, speech handoff, interruptions and headphones still need acceptance with a compatible rebuilt client.

## Expanded companion voice release (041), 2026-11-30

The active mobile mapping now uses `assets/voices-expanded/`: 492 existing prerecorded MP3s, 164 for each of Sleepy, Rabbit and Tabby, totaling 19,515,024 audio bytes. Each activity uses eight tailored lines followed by twelve shared lines, without looping. All eighteen activities and custom invitations have twenty matching captions and measured per-companion durations. The prior 171-clip `assets/voices/` pack is retained unchanged.

These files were copied from the preserved ALONG Figma runtime export, not newly synthesized in this change. Current Figma code-layer metadata and asset links include the expanded pack; the saved export’s `voice-lines.js`, `voice-player.js` and speech-frequency screenshot supply the catalog, timing and visual reference. `provenance.json` records original source hashes. Every copied MP3 matches the source manifest byte-for-byte; the three reference hashes also match the user’s freshly supplied Sleepy.mp3, Rabbit.mp3 and Tabby.mp3. Original reference recordings remain outside the app bundle.

`src/data/voiceCatalog.ts` contains pure text/duration metadata; `voiceAssets.ts` statically bundles each unique clip once. Captions, file mapping and durations are checked together. Existing Expo Audio handles playback, loading readiness, errors and recovery; no new playback library, audio mode, recording capability or native configuration is introduced. The source release’s README describes its earlier generation and transcription checks; those records do not establish new iPhone listening acceptance.


Final 041 decision (2026-11-30): retain this expanded pack and matching captions with the original Occasional/On request interaction. The three-frequency slider and playback-end-based cadence were rejected. Original recordings and the expanded manifest are unchanged by the integration; no regeneration or new native capability is required.
