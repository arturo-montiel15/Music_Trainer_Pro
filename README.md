# Music Trainer Pro

Music Trainer Pro is a cross-platform desktop music-practice app for learners of instruments such as guitar and piano. The goal is to let users choose a song from their device, separate it into instrument stems, and practice along with the parts they want to learn.

## Download for Windows

Download the latest Windows x64 installation bundle from [GitHub Releases](https://github.com/arturo-montiel15/Music_Trainer_Pro/releases/latest/download/Music%20Trainer%20Pro%201.0.0%20Windows%20x64%20Bundle.zip). Extract the ZIP and run the setup executable. Verify the installer using the SHA-256 checksum included in the bundle.

If setup finds a previous installation or Music Trainer Pro data, it asks whether to clean it. Choosing **Yes** removes the app's settings, practice history, downloaded models and Python runtime, saved conversions/stems, and abandoned temporary conversion files. In custom library folders, only recognized Music Trainer Pro track folders are removed; unrelated files are preserved. Choosing **No** keeps app data and continues upgrading the installed program. Silent installs skip cleanup and preserve app data.

The bundle is an online setup, not an offline installer. An internet connection is needed the first time you convert a song so the app can install its Python runtime and audio packages and download the Demucs model.

## Current features

The Electron desktop app uses Demucs' experimental six-source model to separate a local audio file into vocals, drums, bass, guitar, piano, and other. The six stems can be played together, seeked together, muted independently, and adjusted with individual volume sliders. A Master volume control scales the complete mix, and "Match stems to Master" copies its current value to every stem slider. Playback speed can be adjusted for the original or stems. The Practice metronome follows the analyzed beat grid, including its initial offset and tempo changes, and pauses or re-aligns on seek and speed changes. Its separate ±1 BPM controls preserve playback phase alignment and show the adjusted tempo as an approximate percentage of the current playback tempo. Tools provides a standalone metronome with its own BPM and volume controls.

The app has Start, Practice, Convert, Library, Metrics, and Tools tabs, with a maximized window and a sticky header. A first-run welcome explains each tab and lets users select a practice instrument from the six Demucs outputs. Start and Practice prominently display the selected instrument with a locally embedded illustration. Start also has a customizable nine-module dashboard. New practice history is tracked per selected instrument, while Metrics can also show the all-instruments history.

Before conversion, an editable details dialog reads available title, artist, album, and genre tags from the audio and lets users select a local folder and choose whether to save. Saved conversions keep the original audio and stems together. Unsaved conversions use temporary stem files that are removed when the app closes. After conversion, the selection and conversion details are cleared from Convert.

The Start tab also includes a feedback form for bug reports, comments, and feature requests. It opens a prefilled draft in the system mail app and never sends automatically. To change the destination, edit `feedback-config.cjs`.

The selected audio is checked against the local library using a SHA-256 hash before conversion, and the app warns when a matching file is already saved. During conversion, users can keep the saved copy or replace it; replacement removes old app-managed copies only after the new conversion succeeds. Practice reports show audible and muted time for each stem and song by week, month, and year.

Separation and tempo analysis run locally, so audio is not uploaded to an online service. This avoids per-song service fees and keeps your audio on this device, but can take longer on slower computers. Demucs downloads its model the first time it is used. Guitar and piano stems are experimental and may contain bleed or artifacts.

## Run the desktop app

Install Node.js 20 or newer and install the locked application dependencies once with `npm.cmd ci`. On Windows, double-click `start-app.bat` to launch the app; the launcher does not install application dependencies.

To install dependencies or launch from PowerShell:

```sh
npm.cmd start
```

In Command Prompt, `npm start` works as well.

## Set up local stem separation

The first time you convert a song, the app checks for Python 3.13 and the local audio libraries. If they are missing on Windows, it downloads a checksum-verified Python installer, creates a per-user environment, and installs the pinned libraries automatically. This one-time setup requires an internet connection and can take several minutes; the Demucs model is downloaded separately on first conversion. After setup, audio separation runs locally and is not uploaded. The Windows installer does not bundle these large dependencies.

Developers who prefer manual setup can install Python 3.13 and run `setup-stems.bat`. Guitar and piano are experimental Demucs stems and may contain bleed or artifacts.

To package the app for the current operating system:

```sh
npm.cmd run package
```

To build a distributable installer:

```sh
npm.cmd run make
```

To create a transportable Windows x64 bundle:

```sh
npm.cmd run make:bundle
```

The ZIP in `dist/` contains the Windows installer, installation instructions, and an installer SHA-256 checksum. This is the online-setup bundle: the destination computer needs internet access on first conversion so the app can install Python and the pinned audio packages and download the Demucs model. It is not a full offline installer.

Build output is written to `dist/`.

## Branch workflow

- `master` contains release-ready code and is the branch used for releases.
- `develop` is the integration branch for completed features and defect fixes.
- Create a `feature/<short-name>` branch from `develop` for each feature. Use `fix/<short-name>` for a focused defect fix.
- Open a pull request from the work branch into `develop`. Do not merge until the required approval is given.
- Promote reviewed, release-ready changes from `develop` to `master` with a separate release pull request.
