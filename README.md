# Music Trainer Pro

Music Trainer Pro is a music-practice app for learners of instruments such as guitar and piano. The goal is to let users choose a song from their device, separate it into instrument stems, and practice along with the parts they want to learn.

## Current feature

The first feature is a browser-based local audio picker. Open `index.html` in a modern browser, choose or drop one audio file, and preview it. The selected file is read locally by the browser; this prototype does not upload it to a server or separate stems yet.

## Branch workflow

- `main` contains release-ready code and is the branch used for releases.
- `develop` is the integration branch for completed features and defect fixes.
- Create a `feature/<short-name>` branch from `develop` for each feature. Use `fix/<short-name>` for a focused defect fix.
- Open a pull request from the work branch into `develop`. Do not merge until the required approval is given.
- Promote reviewed, release-ready changes from `develop` to `main` with a separate release pull request.
