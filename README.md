# Music Trainer Pro

Music Trainer Pro is a cross-platform desktop music-practice app for learners of instruments such as guitar and piano. The goal is to let users choose a song from their device, separate it into instrument stems, and practice along with the parts they want to learn.

## Current feature

The first feature is an Electron desktop shell with a native audio file picker and local audio preview. No browser or web server is required. Audio stays on the device; stem separation is not implemented yet.

## Run the desktop app

Install Node.js 20 or newer and install the project dependencies once with `npm.cmd ci`. After that, double-click `start-app.bat` whenever you want to launch the desktop app. The launcher does not install or update anything.

To install dependencies or launch from PowerShell:

```sh
npm.cmd ci
npm.cmd start
```

In Command Prompt, `npm ci` and `npm start` work as well.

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
