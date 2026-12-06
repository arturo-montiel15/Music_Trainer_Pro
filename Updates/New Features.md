# New Features

## Implement

- Add stop botton to play stem section, will be available, play and stop bottons for that reproduction section. 
- Into Practice section add the ability to change the instrument the user is practicing on.
try to identify if the uploaded file is a duplicated file just after the file is selected from the local folder.
- add a botton to mute all or unmute all stems.
- in original audio, show the given name by the user once the file is uploaded and just add as additional information the original file name.
- add a pop up message to advide the user once a file is converted.
- Add the estimated porcentage the stem play audio is reproduced. 
- playback tempo can be modified by bpm or porcentage, bpm could be changed one by one bpm, porcentage can be changed by one point each as well, match the bpm and porcentage to the same playback speed.
- Ask the user if he wants to create a desktop shortcut, and create it if the user allows to create it.


## Completed

- **System volume as the app's output ceiling** — Playback uses the operating-system-selected output and does not change or exceed system volume. App-level stem and metronome sliders are bounded to 0–100% and only attenuate; the Practice screen explains that system volume controls maximum loudness. Implemented 2026-12-05.
- **Windows installer and local dependency bootstrap** — `npm run make` builds the Windows installer. On first conversion, the app verifies or installs Python 3.13 and the local audio dependencies in a per-user environment; setup is automatic, checksum-verifies the official Python installer, and requires internet. Audio separation remains on-device. Implemented 2026-12-05.
- **Transferable Windows x64 setup bundle** — `npm.cmd run make:bundle` creates a ZIP containing the installer, first-use setup instructions, and a SHA-256 checksum. Python packages and the Demucs model download during first use, so this is not an offline bundle. Implemented 2026-12-05.
- **External audio interfaces (monitor only)** — Output routing and monitor-only input support remain implemented, but the controls are temporarily hidden from the Practice screen and the feature is tracked in `Feature Implementations.md`. Implemented 2026-12-05.
- **Feedback by email** — Added Bug, Comment, and New Feature Request categories and a form that opens a prefilled draft in the user's default mail app. The recipient can be changed in `feedback-config.cjs`; the app never sends mail automatically. Implemented 2026-12-05.
- **Welcome and instrument selection** — Added first-run descriptions for Start, Convert, Practice, Library, and Metrics. Users choose from all six Demucs outputs (Vocals, Drums, Bass, Guitar, Piano, and Other) and can make the selection their default. If they do not choose a default, the app asks for the active instrument on later launches. Implemented 2026-12-05.
- **Instrument-specific practice history** — New usage records are saved under the selected instrument while preserving the original all-instruments history. Metrics can be filtered by instrument. Implemented 2026-12-05.
- **Custom nine-module Start dashboard** — Added a responsive 3-by-3 dashboard with weekly, monthly, yearly, instrument-focus, top-song, top-stem, audible-versus-muted, songs-practiced, and recent-practice modules. Users can choose which modules to show. Implemented 2026-12-05.
- **Metronome and tempo controls** — The Practice metronome follows a locally analyzed per-track beat grid, including its initial phase and tempo variations. It pauses with the track, realigns after seeking or speed changes, and accents each bar. A standalone metronome with its own BPM and volume controls is available in Tools. Implemented 2026-12-05.
- **Master and per-stem volume controls** — Added an overall mix-volume slider, individual stem levels, mute controls, and a one-click action at the end of the stem list that copies the Master slider value to every stem. Implemented 2026-12-05.
- **Tools, sticky navigation, and maximized layout** — Added a Tools tab with a standalone metronome, kept the app header visible while scrolling, and made the Electron window open maximized with responsive content sizing. Implemented 2026-12-05.
- **Practice metronome tempo calibration** — Added ±1 BPM controls that adjust the Practice metronome independently while preserving its playback-clock phase alignment; the UI shows the adjusted BPM as an approximate percentage of the current playback tempo. Implemented 2026-12-05.
- **Instrument illustrations** — Added prominent current-instrument displays on Start and Practice with locally embedded SVG artwork for all six instrument choices. Implemented 2026-12-05.
- **Start instrument banner and navigation** — Added a banner for the active instrument, removed the Start screen's Choose a song button, and ordered tabs Start, Practice, Convert, Library, Metrics, and Tools. Implemented 2026-12-05.
- **BPM identification and playback speed controls** — Added local BPM estimation and speed controls that apply to original and separated audio and display effective BPM. Implemented 2026-12-05.
- **Persistent local library and custom folder** — Original audio and generated stems can be saved together in the system Music folder or a chosen folder. Implemented 2026-12-05.
- **Start, Convert, Practice, Library, and Metrics tabs** — Added app version, copyright, and a practice disclaimer; local separation; original and stem playback; saved songs; and weekly, monthly, and yearly audible/muted reports. Implemented 2026-12-05.
