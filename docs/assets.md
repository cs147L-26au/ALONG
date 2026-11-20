# ALONG assets

The native app uses artwork and typefaces from the team's ALONG web prototype in `output/along-he-v9/runtime/assets/`. The port includes the ALONG logo, Sleepy, Rabbit, Tabby, home and navigation icons, window and outdoor scenes, and the original Sleepy activity artwork. The three native launch images in `assets/` use the same ALONG logo. The adaptive and splash variants have transparent padding around the original illustration.

`Inter-HomeAction.ttf` and `Lora-HomeCompanion.ttf` are static instances of the bundled original variable fonts, at weights 650 and 550 respectively (Inter optical size 15). They preserve the running prototype's Home typography on native platforms, whose `fontWeight` accepts only standard hundred-step weights. Their licenses remain the adjacent original OFL files. Other screens continue to use the original Inter and Lora families.

The 36 `activity-rabbit-*.png` and `activity-tabby-*.png` files in `assets/along/` are transparent 384 × 384 exports. They come from the prototype's `illustratedActivity` SVG composition in `app.js`, which arranges the existing companion portraits and activity props. The paw, library, and lock icons were also rasterized from their original SVGs.

Inter and Lora are bundled in `assets/along/` with their SIL Open Font License files, `Inter-OFL.txt` and `Lora-OFL.txt`.

To replace an in-app asset, keep its filename in `assets/along/` or update the corresponding static `require()` in [src/theme/assets.ts](../src/theme/assets.ts). If replacing an activity image under a new filename, check both the catalog and scene maps. Keep the launch image paths in [app.json](../app.json) consistent with the files in `assets/` and rebuild the native app after changing them.

`sleepy-cheer.png` is the original completion illustration saved from the current Figma code-layer preview on 2026-11-19. It is used for Sleepy’s completed activities; stopped activities use the existing companion portrait. `DiscoverySymbol.tsx` preserves the prototype’s original inline discovery/bookmark/clock SVG definitions. Voice packs and their manifest are not yet present in this repository.
