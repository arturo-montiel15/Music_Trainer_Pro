# Music Trainer Pro

Music Trainer Pro is a cross-platform desktop music-practice app for learners of instruments such as guitar and piano. The goal is to let users choose a song from their device, separate it into instrument stems, and practice along with the parts they want to learn.

## Current features

The Electron desktop app can open and preview a local audio file, then use Demucs' experimental six-source model to separate vocals, drums, bass, guitar, piano, and other. The six stems can be played together, seeked together, and muted independently. Guitar and piano separation may contain bleed or artifacts. Audio processing runs locally; model data is downloaded the first time separation is run.

## Run the desktop app

Install Node.js 20 or newer and install the locked application dependencies once with `npm.cmd ci`. On Windows, double-click `start-app.bat` to launch the app; the launcher does not install dependencies.

To run it from a terminal:

```sh
npm.cmd start
```

In Command Prompt, `npm start` works as well.

## Set up local stem separation

On Windows, run `setup-stems.bat` once to create a per-user Python environment and install the pinned Demucs, PyTorch, and torchaudio packages. This is separate from launching the app and may take some time. The first separation may also download the model weights. For a packaged Windows app, the setup script and requirements file are in its `resources` folder.

The app requires Python 3.10 or newer for setup. Guitar and piano are experimental stems and may contain bleed or artifacts.

To package the app for the current operating system:

```sh
npm.cmd run package
```

To build a distributable installer:

```sh
npm.cmd run make
```

Build output is written to `dist/`.

## Branch workflow

- `main` contains release-ready code and is the branch used for releases.
- `develop` is the integration branch for completed features and defect fixes.
- Create a `feature/<short-name>` branch from `develop` for each feature. Use `fix/<short-name>` for a focused defect fix.
- Open a pull request from the work branch into `develop`. Do not merge until the required approval is given.
- Promote reviewed, release-ready changes from `develop` to `main` with a separate release pull request.
