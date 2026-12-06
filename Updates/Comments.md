# Developer Comments

## Open notes

No pending notes.


## Resolved

- When Practice is unavailable, hovering shows that a song must be converted or loaded from the Library first; clicking also announces the requirement. Implemented 2026-12-05.
- Removed the default-instrument checkbox from the Change instrument dialog. After confirming a different selection, the app asks whether to make it the startup default; declining preserves the existing default. Implemented 2026-12-05.
- Added a Select all button to dashboard customization. Implemented 2026-12-05.
- Removed the bottom-right "Desktop app · Local audio" footer message. Implemented 2026-12-05.
- The Start screen's "Choose a song" button was removed; the active instrument banner and dashboard are the focus of Start. Implemented 2026-12-05.
- Moved the "Audio stays on this device" status beneath "Choose a song to get started" in Convert. Implemented 2026-12-05.
- Added a Practice tab. Convert contains file selection and separation; after conversion, the app opens Practice with the original player, stems, and tempo information. Saved library tracks open there too. Implemented 2026-12-05.
- Removed the separate estimated-BPM control. BPM is informational text under the original player; playback tempo displays the effective BPM as speed changes. Implemented 2026-12-05.
- The Practice metronome follows the analyzed beat grid and only starts while original audio or stems are playing. Standalone metronome use moved to Tools. Implemented 2026-12-05.
- Added a master mix-volume control and individual stem sliders. "Match stems to Master" copies the Master slider's numeric value to each stem. Implemented 2026-12-05.
- Reordered Practice controls to master volume, stem playback, metronome, and playback-speed controls. Stem mute controls remain, and speed controls apply to both the original and separated audio. Implemented 2026-12-05.
- Reordered the navigation to Start, Practice, Convert, Library, Metrics, and Tools. Implemented 2026-12-05.
- Hid the audio-interface controls temporarily while retaining the output-routing and related implementation for possible future use; moved the deferred note to `Feature Implementations.md`. Implemented 2026-12-05.
- Fixed stem playback URLs: conversion responses include each saved WAV's local file URL. Implemented 2026-12-05.
- Added a conversion-details dialog with editable title, artist, album, and genre, prefilled from available audio tags; a selectable local folder; and a save checkbox. Choosing not to save keeps stems temporary until the app closes. Implemented 2026-12-05.
- Added SHA-256 duplicate detection. When matching audio is already saved, the app identifies it and asks whether to keep the saved copy, replace it, or cancel. Keeping routes to Library with a duplicate warning. Replacing removes old app-managed copies only after the new conversion succeeds. Implemented 2026-12-05.
- Replaced the previous per-conversion save-folder prompt with the folder selection in the conversion-details dialog. The selected location is remembered when a conversion is saved; cancelling writes nothing. Original audio is copied in its existing format, without transcoding. Implemented 2026-12-05.
- After successful conversion or loading a duplicate, the selected file and conversion controls are cleared from Convert without interrupting the Practice session. Implemented 2026-12-05.
- Practice metronome tempo now has separate ±1 BPM controls; its beat grid stays phase-aligned to playback, and the UI reports its approximate percentage of the current playback tempo. Implemented 2026-12-05.
- Enlarged the current-instrument message on Start and Practice and added locally embedded SVG instrument illustrations. Implemented 2026-12-05.
