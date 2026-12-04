const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const { spawn } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const { existsSync } = require("node:fs");
const { mkdir, readdir, rm, stat } = require("node:fs/promises");
const { basename, delimiter, dirname, extname, join, parse, relative } = require("node:path");
const { pathToFileURL } = require("node:url");
const ffmpegStaticPath = require("ffmpeg-static");
const ffprobeStaticPath = require("ffprobe-static").path;

const modelName = "htdemucs_6s";
const stemSources = ["vocals", "drums", "bass", "guitar", "piano", "other"];

const audioExtensions = [
  "aac",
  "ac3",
  "aif",
  "aiff",
  "alac",
  "amr",
  "ape",
  "caf",
  "dts",
  "flac",
  "m4a",
  "mka",
  "mp3",
  "mpga",
  "oga",
  "ogg",
  "opus",
  "wav",
  "webm",
  "wma",
];

let mainWindow;
let separationInProgress = false;
const selectedAudioFiles = new Map();

function getBundledBinaryPath(binaryPath) {
  if (!app.isPackaged) {
    return binaryPath;
  }

  const packagePath = relative(app.getAppPath(), binaryPath);
  return join(process.resourcesPath, "app.asar.unpacked", packagePath);
}

function getPythonExecutable() {
  if (process.env.MUSIC_TRAINER_PYTHON) {
    return process.env.MUSIC_TRAINER_PYTHON;
  }

  const localAppData = process.env.LOCALAPPDATA;
  if (process.platform === "win32" && localAppData) {
    const virtualEnvironmentPython = join(
      localAppData,
      "Music Trainer Pro",
      "stems-venv",
      "Scripts",
      "python.exe",
    );
    if (existsSync(virtualEnvironmentPython)) {
      return virtualEnvironmentPython;
    }
  }

  return process.platform === "win32" ? "python.exe" : "python3";
}

function sendSeparationProgress(sender, progress) {
  if (!sender.isDestroyed()) {
    sender.send("audio:separation-progress", progress);
  }
}

function runDemucs(filePath, outputDirectory, sender) {
  if (!ffmpegStaticPath || !ffprobeStaticPath) {
    throw new Error("Bundled FFmpeg tools are missing. Reinstall the application dependencies.");
  }

  const ffmpegPath = getBundledBinaryPath(ffmpegStaticPath);
  const ffprobePath = getBundledBinaryPath(ffprobeStaticPath);
  if (!existsSync(ffmpegPath) || !existsSync(ffprobePath)) {
    throw new Error("Bundled FFmpeg tools were not found. Reinstall the application dependencies.");
  }
  const pathEntries = [dirname(ffmpegPath), dirname(ffprobePath), process.env.PATH]
    .filter(Boolean)
    .join(delimiter);
  const environment = {
    ...process.env,
    PATH: pathEntries,
  };
  const pythonExecutable = getPythonExecutable();
  const args = [
    "-m",
    "demucs",
    "--name",
    modelName,
    "--jobs",
    "1",
    "--out",
    outputDirectory,
    filePath,
  ];

  return new Promise((resolve, reject) => {
    let errorOutput = "";
    let latestProgress = -1;
    let child;

    function reportProgress(output) {
      const percentages = output.match(/(\d{1,3})%/g);
      if (!percentages) {
        return;
      }

      const value = Number(percentages[percentages.length - 1].slice(0, -1));
      if (value !== latestProgress) {
        latestProgress = value;
        sendSeparationProgress(sender, {
          percent: value,
          message: `Separating locally · ${value}%`,
        });
      }
    }

    try {
      child = spawn(pythonExecutable, args, {
        env: environment,
        windowsHide: true,
      });
    } catch (error) {
      reject(error);
      return;
    }

    child.stdout.on("data", (chunk) => {
      reportProgress(chunk.toString());
    });

    child.stderr.on("data", (chunk) => {
      const output = chunk.toString();
      errorOutput = `${errorOutput}${output}`.slice(-4000);
      reportProgress(output);
    });

    child.once("error", (error) => {
      if (error.code === "ENOENT") {
        reject(new Error("Python was not found. Install Python 3.10 or newer, then run setup-stems.bat."));
        return;
      }
      reject(error);
    });

    child.once("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      if (errorOutput.includes("No module named demucs")) {
        reject(new Error("Stem separation is not set up. Run setup-stems.bat, then restart the app."));
        return;
      }

      const details = errorOutput.trim().slice(-1200);
      reject(new Error(details || `The separation process exited with code ${code}.`));
    });
  });
}

async function openAudioFile() {
  if (!mainWindow) {
    throw new Error("The application window is not available.");
  }

  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Choose an audio file",
    properties: ["openFile"],
    filters: [
      { name: "Audio files", extensions: audioExtensions },
      { name: "All files", extensions: ["*"] },
    ],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  const filePath = result.filePaths[0];
  const extension = extname(filePath).slice(1).toLowerCase();
  if (!audioExtensions.includes(extension)) {
    throw new Error("Choose a supported audio file.");
  }

  const fileStats = await stat(filePath);
  if (!fileStats.isFile()) {
    throw new Error("The selected path is not a file.");
  }

  const id = randomUUID();
  selectedAudioFiles.set(id, filePath);

  return {
    id,
    name: basename(filePath),
    size: fileStats.size,
    url: pathToFileURL(filePath).href,
  };
}

async function separateAudioFile(event, fileId) {
  if (typeof fileId !== "string" || !selectedAudioFiles.has(fileId)) {
    throw new Error("Choose an audio file before separating stems.");
  }
  if (separationInProgress) {
    throw new Error("A separation is already in progress.");
  }

  const filePath = selectedAudioFiles.get(fileId);
  const trackName = parse(filePath).name.replace(/[<>:"/\\|?*\x00-\x1f]/g, "_");
  const outputDirectory = join(
    app.getPath("userData"),
    "separated",
    `${trackName}-${randomUUID()}`,
  );
  const trackDirectory = join(outputDirectory, modelName, parse(filePath).name);

  separationInProgress = true;
  sendSeparationProgress(event.sender, {
    percent: 0,
    message: "Preparing the local model. First use may download model data.",
  });

  try {
    await mkdir(outputDirectory, { recursive: true });
    await runDemucs(filePath, outputDirectory, event.sender);

    const availableFiles = new Set(await readdir(trackDirectory));
    const stems = [];
    for (const source of stemSources) {
      const filename = `${source}.wav`;
      if (!availableFiles.has(filename)) {
        throw new Error(`The separation model did not produce the ${source} stem.`);
      }

      const stemPath = join(trackDirectory, filename);
      const stemStats = await stat(stemPath);
      if (!stemStats.isFile()) {
        throw new Error(`The ${source} stem output is not a file.`);
      }

      stems.push({
        id: source,
        name: source.charAt(0).toUpperCase() + source.slice(1),
        size: stemStats.size,
        url: pathToFileURL(stemPath).href,
      });
    }

    sendSeparationProgress(event.sender, {
      percent: 100,
      message: "Six stems are ready. Audio was processed on this device.",
    });
    return stems;
  } catch (error) {
    await rm(outputDirectory, { recursive: true, force: true });
    throw error;
  } finally {
    separationInProgress = false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 920,
    minWidth: 360,
    minHeight: 640,
    backgroundColor: "#f5f4f0",
    title: "Music Trainer Pro",
    show: false,
    webPreferences: {
      preload: join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => {
    mainWindow = undefined;
  });
  mainWindow.loadFile(join(__dirname, "index.html")).catch((error) => {
    dialog.showErrorBox("Unable to start Music Trainer Pro", error.message);
    app.quit();
  });
}

ipcMain.handle("audio:select-file", openAudioFile);
ipcMain.handle("audio:release-file", (_event, fileId) => {
  if (typeof fileId !== "string") {
    throw new Error("Invalid audio file reference.");
  }
  selectedAudioFiles.delete(fileId);
});
ipcMain.handle("audio:separate", separateAudioFile);

app.whenReady().then(() => {
  app.setName("Music Trainer Pro");
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
