# ALONG companion voice assets

## Current release

The current release contains 492 English MP3 clips: 164 each for Sleepy, Rabbit, and Tabby. Eighteen activities and a custom-activity set each have eight tailored lines. Twelve shared lines complete each session sequence of twenty unique cues. Short lines (4–8 words) and longer lines (18–28 words) alternate; sequences do not loop.

`expanded-lines.json` is the script source. `EXPANDED_VOICE_LINES.csv` lists the exact delivered dialogue and measured duration for every clip. `build-expanded-voices/` holds the complete normalized generation output. The runtime delivery is `../runtime/assets/voices/`, and `../runtime/voice-lines.js` maps each activity to its twenty cues with durations for all three companions.

The aliases `lines.json`, `VOICE_LINES.csv`, `manifest.json`, `QA_SUMMARY.json`, `validation.json`, and `VOICE_PACK_README.md` describe this current 492-clip release. The previous 171-clip release and its documentation are preserved under `legacy-171/`. Preview and retry directories are working evidence, not delivery assets.

## References and generation

The three `*-reference.mp3` files are unchanged copies of the user-supplied recordings. `references.json` records their hashes, selected reference windows, and transcripts. Reference recordings stay outside the runtime and downloadable voice pack.

Generation runs locally using `mlx-community/Qwen3-TTS-12Hz-0.6B-Base-bf16`, revision `1eccf1cb2519b5a4e8a95b5f0544f3303568164f`, through `mlx-audio` 0.6.6. Each companion uses its own reference audio and transcript. No system voice substitution, pitch shift, or speaking-rate processing is applied. Public model weights were downloaded; the user’s recordings were not uploaded to a speech service or public host.

Sampling uses temperature 0.7, top-k 40, top-p 0.95, repetition penalty 1.05, max tokens 550, and English language conditioning. Deterministic seed offsets support targeted retries.

Delivery is 24 kHz mono MP3 at 64 kbps. Constant gain targets RMS 0.09 with a 0.84 peak ceiling before encoding. Eight-millisecond boundary fades avoid clicks. There is no compression or time stretching.

## Reproduction

The isolated Apple Silicon environment is `/tmp/along-voice-venv`, using Python 3.13.7, `mlx-audio==0.6.6`, `mlx-whisper==0.4.3`, `av==19.0.2`, and `soundfile==0.14.0`. The generation script defaults to the expanded catalog and staging directory, and skips existing entries unless `--force` is supplied.

Run from the project root:

```sh
/tmp/along-voice-venv/bin/python output/along-he-v9/voice-source/generate_voices.py --catalog expanded-lines.json --output-dir output/along-he-v9/voice-source/build-expanded-voices --batch-size 4
/tmp/along-voice-venv/bin/python output/along-he-v9/voice-source/normalize_voices.py --assets output/along-he-v9/voice-source/build-expanded-voices --no-copy
/tmp/along-voice-venv/bin/python output/along-he-v9/voice-source/validate_voices.py --assets output/along-he-v9/voice-source/build-expanded-voices --report expanded-validation.json
```

`build_voice_catalog.py` writes measured durations into the runtime catalog. `package_expanded_voices.py` validates the current release, publishes complete asset directories, and builds `../ALONG_companion_voice_pack.zip`. Running it changes the frozen delivery files; do so only when intentionally producing a new release. `package_voices.py` belongs to the historical 171-clip workflow.

## Final quality record

The frozen release has 492 decodable clips totaling 2,397.28 seconds and 19,515,024 MP3 bytes. Every runtime clip has a checked SHA-256 in its manifest. The catalog has complete measured durations for all three companions.

Local Whisper transcription matched 491 of 492 scripts after case and punctuation normalization and treating “awhile” as “a while.” The remaining result expands “I’m” to “I am” in `sleepy/plant-2.mp3`; there are no significant word-difference flags. Raw recognized text and retry decisions remain in `expanded-validation.json`, `expanded-retry-decisions.json`, and `EXPANDED_QA_SUMMARY.json`.

No human listening review was performed. Transcription checks establish wording coverage, not subjective voice similarity.

Model source: https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-0.6B-Base-bf16

Reference-conditioning implementation: https://github.com/Blaizzy/mlx-audio/tree/main/mlx_audio/tts/models/qwen3_tts
