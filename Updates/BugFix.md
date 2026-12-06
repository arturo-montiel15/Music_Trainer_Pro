# Bug Fixes

## Pending

No pending items.

## Completed

| Date | Bug | Fix |
| --- | --- | --- |
| 2026-12-05 | Original audio and separated stems could play simultaneously. | Starting either playback mode pauses the other. |
| 2026-12-05 | The selected instrument was not visible while practicing. | The Practice page now displays the active instrument and updates it when the selection changes. |
| 2026-12-05 | Opening a saved song for practice took too long to show the Practice page. | The app switches to Practice and shows a loading message immediately while the saved track loads. |
| 2026-12-05 | Duplicate audio was detected only after conversion began. | The app hashes the selected audio immediately and warns when the same file is already saved locally. |
| 2026-12-05 | Stem playback lacked a global volume control and matching used the loudest stem. | Added a Master volume slider; the match action sets each stem slider to the Master slider's numeric value. |
| 2026-12-05 | Full-screen mode hid window controls and made multitasking difficult. | The app now opens maximized rather than in exclusive full-screen mode. |
| 2026-12-05 | Changing the default instrument used generic OK/Cancel choices. | Replaced the prompt with explicit Yes/No buttons. |
| 2026-12-05 | The stem-matching action was separated from the end of the stem list. | Moved the action after the stem list so it is next to the stem controls it affects. |
