const { app, BrowserWindow, dialog, ipcMain, session, shell } = require("electron");
const { spawn } = require("node:child_process");
const { createHash, randomUUID } = require("node:crypto");
const { createReadStream, existsSync, rmSync } = require("node:fs");
const {
  copyFile,
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  stat,
  writeFile,
} = require("node:fs/promises");
const { basename, delimiter, dirname, extname, join, parse, relative } = require("node:path");
const { pathToFileURL } = require("node:url");
const ffmpegStaticPath = require("ffmpeg-static");
const ffprobeStaticPath = require("ffprobe-static").path;
const feedbackConfig = require("./feedback-config.cjs");

const modelName = "htdemucs_6s";
const stemSources = ["vocals", "drums", "bass", "guitar", "piano", "other"];
const dashboardModuleIds = [
  "week",
  "month",
  "year",
  "focus",
  "top-song",
  "top-stem",
  "audible-muted",
  "songs",
  "recent",
];
const feedbackCategories = {
  bug: "Bug",
  comment: "Comment",
  feature: "New Feature Request",
};

function isValidBeatGrid(beatTimes) {
  if (!Array.isArray(beatTimes) || beatTimes.length > 10_000) {
    return false;
  }
  let previousBeatTime = -1;
  for (const beatTime of beatTimes) {
    if (!Number.isFinite(beatTime) || beatTime < 0 || beatTime <= previousBeatTime) {
      return false;
    }
    previousBeatTime = beatTime;
  }
  return true;
}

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
const selectedAudioHashes = new Map();
let libraryDirectory;
let libraryDirectories;
let usageData;
let usageWriteQueue = Promise.resolve();
let appPreferences;
let preferencesWriteQueue = Promise.resolve();
const temporaryOutputDirectories = new Set();
const pythonBootstrap = {
  version: "3.13.17",
  url: "https://www.python.org/ftp/python/3.13.17/python-3.13.17-amd64.exe",
  sha256: "5da012101ba2e17113a9a1cd901e9ce1441086f2b7ecb5de06ec94163899a190",
};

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
    const appDataDirectory = join(localAppData, "Music Trainer Pro");
    const pythonExecutables = [
      join(appDataDirectory, "stems-venv-313", "Scripts", "python.exe"),
      join(appDataDirectory, "stems-venv", "Scripts", "python.exe"),
      join(appDataDirectory, "stems-venv-313-auto", "Scripts", "python.exe"),
    ];
    for (const pythonExecutable of pythonExecutables) {
      if (existsSync(pythonExecutable)) {
        return pythonExecutable;
      }
    }
  }

  return process.platform === "win32" ? "python.exe" : "python3";
}

function getStemRuntimeDirectory() {
  const localAppData = process.env.LOCALAPPDATA;
  return localAppData
    ? join(localAppData, "Music Trainer Pro")
    : join(app.getPath("userData"), "runtime");
}

function runProcess(executable, args, { sender, message } = {}) {
  return new Promise((resolve, reject) => {
    let output = "";
    let child;
    if (message) {
      sendSeparationProgress(sender, { percent: 0, message });
    }
    try {
      child = spawn(executable, args, { windowsHide: true });
    } catch (error) {
      reject(error);
      return;
    }

    child.stdout.on("data", (chunk) => {
      output = `${output}${chunk.toString()}`.slice(-8000);
    });
    child.stderr.on("data", (chunk) => {
      output = `${output}${chunk.toString()}`.slice(-8000);
    });
    child.once("error", reject);
    child.once("close", (code) => {
      if (code === 0) {
        resolve(output.trim());
        return;
      }
      reject(new Error(output.trim() || `${executable} exited with code ${code}.`));
    });
  });
}

async function hasStemDependencies(pythonExecutable) {
  try {
    await runProcess(pythonExecutable, [
      "-c",
      "import demucs, librosa, numpy, torch, torchaudio",
    ]);
    return true;
  } catch {
    return false;
  }
}

async function findPython313() {
  const checkVersion = "import sys; print(sys.executable if sys.version_info[:2] == (3, 13) else '')";
  for (const [executable, args] of [
    ["py.exe", ["-3.13", "-c", checkVersion]],
    ["python.exe", ["-c", checkVersion]],
  ]) {
    try {
      const pythonPath = await runProcess(executable, args);
      if (pythonPath) {
        return pythonPath;
      }
    } catch {
      // Try the next installed Python command.
    }
  }
  return undefined;
}

async function installPython313(sender) {
  const runtimeDirectory = getStemRuntimeDirectory();
  const installDirectory = join(runtimeDirectory, `python-${pythonBootstrap.version}`);
  const pythonExecutable = join(installDirectory, "python.exe");
  if (existsSync(pythonExecutable)) {
    return pythonExecutable;
  }

  sendSeparationProgress(sender, {
    percent: 0,
    message: "Downloading Python for local stem separation. This one-time setup requires internet.",
  });
  const response = await fetch(pythonBootstrap.url, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) {
    throw new Error(`Python download failed with HTTP ${response.status}.`);
  }
  const installer = Buffer.from(await response.arrayBuffer());
  const checksum = createHash("sha256").update(installer).digest("hex");
  if (checksum !== pythonBootstrap.sha256) {
    throw new Error("The downloaded Python installer failed its SHA-256 integrity check.");
  }

  await mkdir(runtimeDirectory, { recursive: true });
  const installerPath = join(runtimeDirectory, `python-${pythonBootstrap.version}-amd64.exe`);
  try {
    await writeFile(installerPath, installer);
    sendSeparationProgress(sender, {
      percent: 0,
      message: "Installing the local Python runtime.",
    });
    await runProcess(installerPath, [
      "/quiet",
      "InstallAllUsers=0",
      `TargetDir=${installDirectory}`,
      "PrependPath=0",
      "Include_launcher=0",
      "Include_pip=1",
      "Include_test=0",
      "Include_doc=0",
      "Include_tcltk=0",
      "Include_tools=0",
      "Include_dev=0",
    ]);
  } finally {
    await rm(installerPath, { force: true });
  }

  if (!existsSync(pythonExecutable)) {
    throw new Error("Python setup finished without creating the expected runtime.");
  }
  return pythonExecutable;
}

async function ensureStemDependencies(sender) {
  if (process.env.MUSIC_TRAINER_PYTHON) {
    if (await hasStemDependencies(process.env.MUSIC_TRAINER_PYTHON)) {
      return process.env.MUSIC_TRAINER_PYTHON;
    }
    throw new Error("MUSIC_TRAINER_PYTHON is set, but the selected Python is missing Demucs or its audio dependencies.");
  }

  if (process.platform === "win32") {
    const appDataDirectory = getStemRuntimeDirectory();
    for (const environmentName of ["stems-venv-313", "stems-venv", "stems-venv-313-auto"]) {
      const pythonExecutable = join(appDataDirectory, environmentName, "Scripts", "python.exe");
      if (existsSync(pythonExecutable) && await hasStemDependencies(pythonExecutable)) {
        return pythonExecutable;
      }
    }
  }

  if (process.platform !== "win32") {
    const pythonExecutable = getPythonExecutable();
    if (await hasStemDependencies(pythonExecutable)) {
      return pythonExecutable;
    }
    throw new Error("Demucs is not set up. Install Python and run the local stem setup for this platform.");
  }

  const basePython = await findPython313() || await installPython313(sender);
  const runtimeDirectory = getStemRuntimeDirectory();
  const environmentDirectory = join(runtimeDirectory, "stems-venv-313-auto");
  const environmentPython = join(environmentDirectory, "Scripts", "python.exe");
  const requirementsPath = app.isPackaged
    ? join(process.resourcesPath, "requirements-stems.txt")
    : join(__dirname, "requirements-stems.txt");
  if (!existsSync(requirementsPath)) {
    throw new Error("The bundled stem-separation requirements file is missing.");
  }

  await mkdir(runtimeDirectory, { recursive: true });
  sendSeparationProgress(sender, {
    percent: 0,
    message: "Preparing the local stem-separation environment.",
  });
  await runProcess(basePython, ["-m", "venv", "--clear", environmentDirectory]);
  sendSeparationProgress(sender, {
    percent: 0,
    message: "Downloading local stem-separation libraries. This can take several minutes.",
  });
  await runProcess(environmentPython, ["-m", "pip", "install", "--disable-pip-version-check", "--upgrade", "pip"], {
    sender,
    message: "Installing the package manager for local audio libraries.",
  });
  await runProcess(environmentPython, [
    "-m",
    "pip",
    "install",
    "--disable-pip-version-check",
    "-r",
    requirementsPath,
  ], {
    sender,
    message: "Downloading local stem-separation libraries. This can take several minutes.",
  });
  if (!await hasStemDependencies(environmentPython)) {
    throw new Error("Local audio dependencies were installed, but their verification failed.");
  }
  return environmentPython;
}

function getSeparationEnvironment() {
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
  return {
    ...process.env,
    PATH: pathEntries,
  };
}

function sendSeparationProgress(sender, progress) {
  if (!sender.isDestroyed()) {
    sender.send("audio:separation-progress", progress);
  }
}

async function runDemucs(filePath, outputDirectory, sender) {
  const environment = getSeparationEnvironment();
  const pythonExecutable = await ensureStemDependencies(sender);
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
        reject(new Error("Python 3.13 was not found. Install it, then run setup-stems.bat."));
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
        reject(new Error("Demucs is not set up. Run setup-stems.bat, then restart the app."));
        return;
      }

      const details = errorOutput.trim().slice(-1200);
      reject(new Error(details || `The separation process exited with code ${code}.`));
    });
  });
}

function getBundledFfmpegPath() {
  if (!ffmpegStaticPath) {
    throw new Error("Bundled FFmpeg is missing. Reinstall the application dependencies.");
  }
  const ffmpegPath = getBundledBinaryPath(ffmpegStaticPath);
  if (!existsSync(ffmpegPath)) {
    throw new Error("Bundled FFmpeg was not found. Reinstall the application dependencies.");
  }
  return ffmpegPath;
}

function getBeatTrackerPath() {
  return app.isPackaged
    ? join(process.resourcesPath, "beat_tracker.py")
    : join(__dirname, "beat_tracker.py");
}

function runBeatGridAnalysis(filePath) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawn(
        getPythonExecutable(),
        [getBeatTrackerPath(), getBundledFfmpegPath(), filePath],
        { windowsHide: true },
      );
    } catch (error) {
      reject(error);
      return;
    }

    let output = "";
    let errorOutput = "";
    child.stdout.on("data", (chunk) => {
      output = `${output}${chunk.toString()}`.slice(-1_000_000);
    });
    child.stderr.on("data", (chunk) => {
      errorOutput = `${errorOutput}${chunk.toString()}`.slice(-4000);
    });
    child.once("error", reject);
    child.once("close", (code) => {
      if (code !== 0) {
        reject(new Error(errorOutput.trim() || `Beat tracking exited with code ${code}.`));
        return;
      }

      let analysis;
      try {
        analysis = JSON.parse(output);
      } catch (error) {
        reject(new Error(`Beat tracking returned invalid JSON: ${error.message}`));
        return;
      }
      if (
        !analysis
        || !isValidBeatGrid(analysis.beatTimes)
        || (analysis.bpm !== null
          && (!Number.isFinite(analysis.bpm) || analysis.bpm < 40 || analysis.bpm > 240))
      ) {
        reject(new Error("Beat tracking returned invalid tempo or beat positions."));
        return;
      }
      resolve(analysis);
    });
  });
}

async function decodeAudioForBpm(filePath) {
  try {
    const analysis = await runBeatGridAnalysis(filePath);
    if (analysis.beatTimes.length >= 2) {
      return analysis;
    }
    throw new Error("The audio did not contain enough detectable beats to build a beat grid.");
  } catch (error) {
    console.warn("Beat-grid analysis failed; falling back to a fixed-tempo estimate.", error);
    return {
      bpm: await decodeAudioForBpmFallback(filePath),
      beatTimes: [],
    };
  }
}

function decodeAudioForBpmFallback(filePath) {
  const ffmpegPath = getBundledFfmpegPath();
  const sampleRate = 11025;
  const args = [
    "-v", "error",
    "-i", filePath,
    "-t", "90",
    "-ac", "1",
    "-ar", String(sampleRate),
    "-f", "f32le",
    "pipe:1",
  ];

  return new Promise((resolve, reject) => {
    const chunks = [];
    let errorOutput = "";
    let child;
    try {
      child = spawn(ffmpegPath, args, { windowsHide: true });
    } catch (error) {
      reject(error);
      return;
    }

    child.stdout.on("data", (chunk) => chunks.push(chunk));
    child.stderr.on("data", (chunk) => {
      errorOutput = `${errorOutput}${chunk.toString()}`.slice(-2000);
    });
    child.once("error", reject);
    child.once("close", (code) => {
      if (code !== 0) {
        reject(new Error(errorOutput.trim() || `FFmpeg exited with code ${code}.`));
        return;
      }

      const buffer = Buffer.concat(chunks);
      const sampleCount = Math.floor(buffer.length / 4);
      const frameSize = 220;
      const frameCount = Math.floor(sampleCount / frameSize);
      if (frameCount < 100) {
        resolve(null);
        return;
      }

      const energy = new Float64Array(frameCount);
      for (let frame = 0; frame < frameCount; frame += 1) {
        let sum = 0;
        const start = frame * frameSize;
        for (let index = start; index < start + frameSize; index += 1) {
          const sample = buffer.readFloatLE(index * 4);
          sum += sample * sample;
        }
        energy[frame] = Math.sqrt(sum / frameSize);
      }

      const onsets = new Float64Array(frameCount);
      for (let frame = 1; frame < frameCount; frame += 1) {
        onsets[frame] = Math.max(0, energy[frame] - energy[frame - 1]);
      }

      const framesPerSecond = sampleRate / frameSize;
      let bestLag = 0;
      let bestScore = 0;
      for (let lag = Math.floor(framesPerSecond * 60 / 200);
        lag <= Math.ceil(framesPerSecond * 60 / 60);
        lag += 1) {
        let score = 0;
        for (let frame = lag; frame < frameCount; frame += 1) {
          score += onsets[frame] * onsets[frame - lag];
        }
        if (score > bestScore) {
          bestScore = score;
          bestLag = lag;
        }
      }

      resolve(bestLag && bestScore > 0
        ? Math.round((60 * framesPerSecond) / bestLag)
        : null);
    });
  });
}

function hashFile(filePath) {
  return new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    const stream = createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.once("error", reject);
    stream.once("end", () => resolve(hash.digest("hex")));
  });
}

async function getSelectedAudioHash(fileId, filePath) {
  const fileStats = await stat(filePath);
  const cached = selectedAudioHashes.get(fileId);
  if (cached?.size === fileStats.size && cached.mtimeMs === fileStats.mtimeMs) {
    return cached.sourceHash;
  }

  const sourceHash = await hashFile(filePath);
  const updatedStats = await stat(filePath);
  if (updatedStats.size !== fileStats.size || updatedStats.mtimeMs !== fileStats.mtimeMs) {
    throw new Error("The audio file changed while it was being checked. Choose it again.");
  }
  selectedAudioHashes.set(fileId, {
    sourceHash,
    size: updatedStats.size,
    mtimeMs: updatedStats.mtimeMs,
  });
  return sourceHash;
}

async function checkAudioDuplicate(_event, fileId) {
  if (typeof fileId !== "string" || !selectedAudioFiles.has(fileId)) {
    throw new Error("Choose an audio file before checking for duplicates.");
  }
  const filePath = selectedAudioFiles.get(fileId);
  const sourceHash = await getSelectedAudioHash(fileId, filePath);
  const duplicate = (await getLibraryInfo()).tracks
    .find((track) => track.sourceHash === sourceHash);
  return duplicate ? { id: duplicate.id, name: duplicate.name } : null;
}

function readAudioMetadata(filePath) {
  if (!ffprobeStaticPath) {
    throw new Error("Bundled FFprobe is missing. Reinstall the application dependencies.");
  }
  const ffprobePath = getBundledBinaryPath(ffprobeStaticPath);
  if (!existsSync(ffprobePath)) {
    throw new Error("Bundled FFprobe was not found. Reinstall the application dependencies.");
  }
  return new Promise((resolve, reject) => {
    const child = spawn(ffprobePath, [
      "-v", "error",
      "-show_entries", "format_tags:stream_tags",
      "-of", "json",
      filePath,
    ], { windowsHide: true });
    const chunks = [];
    let errorOutput = "";
    child.stdout.on("data", (chunk) => chunks.push(chunk));
    child.stderr.on("data", (chunk) => {
      errorOutput = `${errorOutput}${chunk.toString()}`.slice(-2000);
    });
    child.once("error", reject);
    child.once("close", (code) => {
      if (code !== 0) {
        reject(new Error(errorOutput.trim() || `FFprobe exited with code ${code}.`));
        return;
      }
      try {
        const probe = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        const tags = [probe.format?.tags, ...(probe.streams || []).map((stream) => stream.tags)]
          .filter(Boolean);
        const readTag = (key) => {
          for (const group of tags) {
            const entry = Object.entries(group).find(([name]) => name.toLowerCase() === key);
            if (entry && typeof entry[1] === "string") {
              return entry[1].trim();
            }
          }
          return "";
        };
        resolve({
          title: readTag("title"),
          artist: readTag("artist"),
          album: readTag("album"),
          genre: readTag("genre"),
        });
      } catch (error) {
        reject(new Error(`Unable to read audio metadata. ${error.message}`));
      }
    });
  });
}

async function getLibraryDirectory() {
  if (!libraryDirectories) {
    const settingsPath = join(app.getPath("userData"), "settings.json");
    try {
      const settings = JSON.parse(await readFile(settingsPath, "utf8"));
      if (Array.isArray(settings.libraryDirectories)) {
        libraryDirectories = settings.libraryDirectories
          .filter((directory) => typeof directory === "string" && directory);
      }
      if (typeof settings.libraryDirectory === "string" && settings.libraryDirectory) {
        libraryDirectory = settings.libraryDirectory;
      }
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }
    libraryDirectories ||= [];
    if (!libraryDirectory) {
      libraryDirectory = join(app.getPath("music"), "Music Trainer Pro");
    }
    if (!libraryDirectories.includes(libraryDirectory)) {
      libraryDirectories.push(libraryDirectory);
    }
  }

  await mkdir(libraryDirectory, { recursive: true });
  return libraryDirectory;
}

async function setLibraryDirectory(directory) {
  await mkdir(directory, { recursive: true });
  libraryDirectories ||= [];
  if (!libraryDirectories.includes(directory)) {
    libraryDirectories.push(directory);
  }
  libraryDirectory = directory;
  const settingsPath = join(app.getPath("userData"), "settings.json");
  await writeFile(settingsPath, JSON.stringify({
    libraryDirectory,
    libraryDirectories,
  }, null, 2), "utf8");
}

async function loadAppPreferences() {
  if (appPreferences) {
    return appPreferences;
  }
  const preferencesPath = join(app.getPath("userData"), "app-preferences.json");
  let saved = {};
  try {
    saved = JSON.parse(await readFile(preferencesPath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    throw new Error("App preferences are invalid.");
  }
  appPreferences = {
    onboardingComplete: false,
    activeInstrument: null,
    defaultInstrument: null,
    dashboardModules: [...dashboardModuleIds],
    audioOutputDeviceId: "",
    audioInputDeviceId: "",
    ...saved,
  };
  if (
    typeof appPreferences.onboardingComplete !== "boolean"
    || (appPreferences.activeInstrument !== null && !stemSources.includes(appPreferences.activeInstrument))
    || (appPreferences.defaultInstrument !== null && !stemSources.includes(appPreferences.defaultInstrument))
    || !Array.isArray(appPreferences.dashboardModules)
    || appPreferences.dashboardModules.length === 0
    || appPreferences.dashboardModules.some((id) => !dashboardModuleIds.includes(id))
    || new Set(appPreferences.dashboardModules).size !== appPreferences.dashboardModules.length
    || typeof appPreferences.audioOutputDeviceId !== "string"
    || appPreferences.audioOutputDeviceId.length > 512
    || typeof appPreferences.audioInputDeviceId !== "string"
    || appPreferences.audioInputDeviceId.length > 512
  ) {
    appPreferences = undefined;
    throw new Error("App preferences contain invalid values.");
  }
  return appPreferences;
}

async function getAppPreferences() {
  await preferencesWriteQueue;
  return loadAppPreferences();
}

async function saveAppPreferences(_event, updates) {
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    throw new Error("Invalid app preference update.");
  }
  const allowedKeys = new Set([
    "onboardingComplete",
    "activeInstrument",
    "defaultInstrument",
    "dashboardModules",
    "audioOutputDeviceId",
    "audioInputDeviceId",
  ]);
  if (Object.keys(updates).some((key) => !allowedKeys.has(key))) {
    throw new Error("Unsupported app preference.");
  }

  const operation = preferencesWriteQueue.then(async () => {
    const current = await loadAppPreferences();
    const updated = { ...current, ...updates };
    if (
      typeof updated.onboardingComplete !== "boolean"
      || (updated.activeInstrument !== null && !stemSources.includes(updated.activeInstrument))
      || (updated.defaultInstrument !== null && !stemSources.includes(updated.defaultInstrument))
      || !Array.isArray(updated.dashboardModules)
      || updated.dashboardModules.length === 0
      || updated.dashboardModules.some((id) => !dashboardModuleIds.includes(id))
      || new Set(updated.dashboardModules).size !== updated.dashboardModules.length
      || typeof updated.audioOutputDeviceId !== "string"
      || updated.audioOutputDeviceId.length > 512
      || typeof updated.audioInputDeviceId !== "string"
      || updated.audioInputDeviceId.length > 512
    ) {
      throw new Error("App preference update contains invalid values.");
    }
    const preferencesPath = join(app.getPath("userData"), "app-preferences.json");
    const temporaryPath = `${preferencesPath}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(updated, null, 2), "utf8");
    await rename(temporaryPath, preferencesPath);
    appPreferences = updated;
    return updated;
  });
  preferencesWriteQueue = operation.catch((error) => {
    console.error("Unable to save app preferences.", error);
  });
  return operation;
}

async function chooseSaveDirectory() {
  const defaultPath = await getLibraryDirectory();
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Choose where to save the original song and stems",
    defaultPath,
    properties: ["openDirectory", "createDirectory"],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
}

async function chooseLibraryDirectory() {
  const currentDirectory = await getLibraryDirectory();
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Choose the Music Trainer Pro library folder",
    defaultPath: currentDirectory,
    properties: ["openDirectory", "createDirectory"],
  });
  if (!result.canceled && result.filePaths.length > 0) {
    await setLibraryDirectory(result.filePaths[0]);
  }
  return getLibraryInfo();
}

async function getLibraryInfo() {
  const directory = await getLibraryDirectory();
  const directories = [...new Set([directory, ...libraryDirectories])];
  const tracks = [];
  for (const libraryRoot of directories) {
    let entries;
    try {
      entries = await readdir(libraryRoot, { withFileTypes: true });
    } catch (error) {
      if (error.code === "ENOENT") {
        continue;
      }
      throw error;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      const manifestPath = join(libraryRoot, entry.name, "track.json");
      let manifest;
      try {
        manifest = JSON.parse(await readFile(manifestPath, "utf8"));
      } catch (error) {
        if (error.code === "ENOENT") {
          continue;
        }
        throw error;
      }
      if (
        manifest.id !== entry.name
        || typeof manifest.sourceFile !== "string"
        || basename(manifest.sourceFile) !== manifest.sourceFile
        || !Array.isArray(manifest.stems)
        || (manifest.beatTimes !== undefined && !isValidBeatGrid(manifest.beatTimes))
      ) {
        throw new Error(`The library entry "${entry.name}" has an invalid track manifest.`);
      }
      const stems = manifest.stems.map(({ id, name, filename, size }) => {
        const relativeFilename = typeof filename === "string"
          ? filename.replace(/\\/g, "/")
          : "";
        if (!stemSources.includes(id) || relativeFilename !== `stems/${id}.wav`) {
          throw new Error(`The library entry "${entry.name}" has an invalid stem path.`);
        }
        return {
          id,
          name,
          filename: relativeFilename,
          size,
          url: pathToFileURL(join(libraryRoot, entry.name, relativeFilename)).href,
        };
      });
      tracks.push({
        ...manifest,
        directory: libraryRoot,
        sourceUrl: pathToFileURL(join(libraryRoot, entry.name, manifest.sourceFile)).href,
        stems,
      });
    }
  }
  tracks.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  return { directory, tracks };
}

async function openLibraryFolder() {
  const directory = await getLibraryDirectory();
  const errorMessage = await shell.openPath(directory);
  if (errorMessage) {
    throw new Error(errorMessage);
  }
}

async function loadLibraryTrack(_event, trackId) {
  if (typeof trackId !== "string" || !/^[\w-]+$/.test(trackId)) {
    throw new Error("Invalid library track reference.");
  }
  const { tracks } = await getLibraryInfo();
  const track = tracks.find((entry) => entry.id === trackId);
  if (!track) {
    throw new Error("The selected track was not found in the library.");
  }
  const analysis = isValidBeatGrid(track.beatTimes) && track.beatTimes.length >= 2
    ? null
    : await decodeAudioForBpm(join(track.directory, track.id, track.sourceFile));
  return {
    ...track,
    bpm: analysis?.bpm ?? track.bpm,
    beatTimes: analysis?.beatTimes ?? track.beatTimes ?? [],
    stems: await Promise.all(track.stems.map(async (stem) => ({
      ...stem,
      size: (await stat(join(track.directory, trackId, stem.filename))).size,
    }))),
  };
}

async function openFeedbackDraft(_event, feedback) {
  if (
    !feedback
    || !Object.hasOwn(feedbackCategories, feedback.category)
    || typeof feedback.subject !== "string"
    || feedback.subject.trim().length === 0
    || /[\r\n]/.test(feedback.subject)
    || feedback.subject.length > 180
    || typeof feedback.message !== "string"
    || feedback.message.trim().length === 0
    || feedback.message.length > 5000
  ) {
    throw new Error("Enter a category, subject, and message before sending feedback.");
  }
  const recipient = feedbackConfig.recipient;
  if (typeof recipient !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    throw new Error("The developer feedback email is not configured.");
  }

  const category = feedbackCategories[feedback.category];
  const subject = `Music Trainer Pro — ${category}: ${feedback.subject.trim()}`;
  const body = `Category: ${category}\r\n\r\n${feedback.message.trim()}\r\n\r\nMusic Trainer Pro ${app.getVersion()}`;
  const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  if (mailtoUrl.length > 2000) {
    throw new Error("The feedback email is too long to open in your mail app. Please shorten the message.");
  }
  await shell.openExternal(mailtoUrl);
}

async function loadUsageData() {
  if (usageData) {
    return usageData;
  }
  const usagePath = join(app.getPath("userData"), "practice-metrics.json");
  try {
    usageData = JSON.parse(await readFile(usagePath, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
    usageData = { days: {} };
  }
  if (!usageData || typeof usageData.days !== "object" || Array.isArray(usageData.days)) {
    throw new Error("Practice metrics data is invalid.");
  }
  return usageData;
}

async function recordPracticeUsage(_event, record) {
  if (
    !record
    || typeof record.date !== "string"
    || !/^\d{4}-\d{2}-\d{2}$/.test(record.date)
    || typeof record.trackId !== "string"
    || typeof record.trackName !== "string"
    || !stemSources.includes(record.instrument)
    || !Number.isFinite(record.seconds)
    || record.seconds <= 0
    || record.seconds > 10
    || !record.stems
    || typeof record.stems !== "object"
    || Array.isArray(record.stems)
  ) {
    throw new Error("Invalid practice metrics record.");
  }
  const stemEntries = Object.entries(record.stems);
  for (const [stemId, state] of stemEntries) {
    if (!stemSources.includes(stemId) || !["played", "muted"].includes(state)) {
      throw new Error("Invalid stem state in practice metrics record.");
    }
  }

  const operation = usageWriteQueue.then(async () => {
    const data = await loadUsageData();
    const day = data.days[record.date] || (data.days[record.date] = { tracks: {} });
    const addRecord = (tracks) => {
      const track = tracks[record.trackId] || (tracks[record.trackId] = {
        name: record.trackName,
        stems: {},
      });
      track.name = record.trackName;
      for (const [stemId, state] of stemEntries) {
        const stem = track.stems[stemId] || (track.stems[stemId] = {
          playedSeconds: 0,
          mutedSeconds: 0,
        });
        const field = state === "played" ? "playedSeconds" : "mutedSeconds";
        stem[field] += record.seconds;
      }
    };
    day.tracks ||= {};
    addRecord(day.tracks);
    day.instruments ||= {};
    const instrument = day.instruments[record.instrument]
      || (day.instruments[record.instrument] = { tracks: {} });
    instrument.tracks ||= {};
    addRecord(instrument.tracks);

    const usagePath = join(app.getPath("userData"), "practice-metrics.json");
    const temporaryPath = `${usagePath}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(data), "utf8");
    await rename(temporaryPath, usagePath);
  });
  usageWriteQueue = operation.catch((error) => {
    console.error("Unable to save practice metrics.", error);
  });
  await operation;
}

async function getPracticeMetrics(_event, instrumentId) {
  await usageWriteQueue;
  const data = await loadUsageData();
  if (instrumentId === undefined || instrumentId === "all") {
    return data;
  }
  if (!stemSources.includes(instrumentId)) {
    throw new Error("Unknown instrument metrics selection.");
  }
  const days = {};
  for (const [dayKey, day] of Object.entries(data.days)) {
    const tracks = day.instruments?.[instrumentId]?.tracks;
    if (tracks && typeof tracks === "object" && Object.keys(tracks).length > 0) {
      days[dayKey] = { tracks };
    }
  }
  return { days };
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

async function separateAudioFile(event, fileId, options) {
  if (typeof fileId !== "string" || !selectedAudioFiles.has(fileId)) {
    throw new Error("Choose an audio file before separating stems.");
  }
  if (separationInProgress) {
    throw new Error("A separation is already in progress.");
  }
  if (
    !options
    || typeof options.save !== "boolean"
    || (options.bpm !== null
      && (!Number.isFinite(options.bpm) || options.bpm < 40 || options.bpm > 240))
    || !isValidBeatGrid(options.beatTimes)
  ) {
    throw new Error("The estimated tempo or beat grid is invalid.");
  }
  for (const field of ["title", "artist", "album", "genre"]) {
    if (typeof options[field] !== "string" || options[field].length > 256) {
      throw new Error(`The ${field} metadata is invalid.`);
    }
  }
  if (options.save && (typeof options.directory !== "string" || !options.directory)) {
    throw new Error("Choose a local folder before saving the converted song.");
  }

  separationInProgress = true;
  let outputDirectory;
  try {
    sendSeparationProgress(event.sender, {
      percent: 0,
      message: "Checking your local library before separating.",
    });
    const filePath = selectedAudioFiles.get(fileId);
    const sourceHash = await getSelectedAudioHash(fileId, filePath);
    let existingTracks = [];
    if (options.save) {
      existingTracks = (await getLibraryInfo()).tracks
        .filter((track) => track.sourceHash === sourceHash);
      if (existingTracks.length > 0) {
        const duplicateChoice = await dialog.showMessageBox(mainWindow, {
          type: "warning",
          title: "Duplicate audio detected",
          message: `"${options.title.trim() || parse(filePath).name}" is already saved in your library.`,
          detail: "Keep the saved copy, or replace it with this file and its metadata?",
          buttons: ["Keep saved copy", "Replace with this file", "Cancel"],
          defaultId: 0,
          cancelId: 2,
        });
        if (duplicateChoice.response === 0) {
          return {
            ...existingTracks[0],
            bpm: options.bpm,
            beatTimes: options.beatTimes,
            alreadySaved: true,
            isDuplicate: true,
          };
        }
        if (duplicateChoice.response === 2) {
          return null;
        }
      }
    }

    let libraryRoot;
    if (options.save) {
      libraryRoot = options.directory;
      await setLibraryDirectory(libraryRoot);
    } else {
      outputDirectory = join(app.getPath("temp"), `music-trainer-pro-${randomUUID()}`);
      temporaryOutputDirectories.add(outputDirectory);
    }

    const trackId = randomUUID();
    outputDirectory ||= join(libraryRoot, trackId);
    const trackDirectory = join(outputDirectory, modelName, parse(filePath).name);
    const stemsDirectory = join(outputDirectory, "stems");
    await mkdir(outputDirectory, { recursive: true });
    await runDemucs(filePath, outputDirectory, event.sender);

    const availableFiles = new Set(await readdir(trackDirectory));
    const stems = [];
    await mkdir(stemsDirectory, { recursive: true });
    for (const source of stemSources) {
      const filename = `${source}.wav`;
      if (!availableFiles.has(filename)) {
        throw new Error(`The separation model did not produce the ${source} stem.`);
      }

      const generatedStemPath = join(trackDirectory, filename);
      const stemStats = await stat(generatedStemPath);
      if (!stemStats.isFile()) {
        throw new Error(`The ${source} stem output is not a file.`);
      }
      const libraryStemPath = join(stemsDirectory, filename);
      await rename(generatedStemPath, libraryStemPath);

      stems.push({
        id: source,
        name: source.charAt(0).toUpperCase() + source.slice(1),
        size: stemStats.size,
        filename: `stems/${filename}`,
        url: pathToFileURL(libraryStemPath).href,
      });
    }

    const sourceFile = options.save ? basename(filePath) : null;
    if (sourceFile) {
      await copyFile(filePath, join(outputDirectory, sourceFile));
    }
    const manifest = {
      id: trackId,
      name: options.title.trim() || parse(filePath).name,
      sourceName: basename(filePath),
      sourceFile: sourceFile || basename(filePath),
      sourceHash,
      artist: options.artist.trim(),
      album: options.album.trim(),
      genre: options.genre.trim(),
      bpm: options.bpm ?? null,
      beatTimes: options.beatTimes,
      createdAt: new Date().toISOString(),
      stems: stems.map(({ id, name, filename, size }) => ({ id, name, filename, size })),
    };
    if (options.save) {
      await writeFile(join(outputDirectory, "track.json"), JSON.stringify(manifest, null, 2), "utf8");
    }
    await rm(join(outputDirectory, modelName), { recursive: true, force: true });
    if (options.save && existingTracks.length > 0) {
      for (const existing of existingTracks) {
        await rm(join(existing.directory, existing.id), { recursive: true, force: true });
      }
    }

    sendSeparationProgress(event.sender, {
      percent: 100,
      message: options.save
        ? `Six stems are saved in ${libraryRoot}. Audio was processed on this device.`
        : "Six stems are ready for this session and will be removed when the app closes.",
    });
    return {
      ...manifest,
      sourceUrl: options.save
        ? pathToFileURL(join(outputDirectory, sourceFile)).href
        : pathToFileURL(filePath).href,
      temporary: !options.save,
      replacedDuplicate: options.save && existingTracks.length > 0,
      stems,
    };
  } catch (error) {
    if (outputDirectory) {
      await rm(outputDirectory, { recursive: true, force: true });
      temporaryOutputDirectories.delete(outputDirectory);
    }
    throw error;
  } finally {
    separationInProgress = false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    maximized: true,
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

function canGrantAppMediaPermission(webContents, permission, details) {
  if (
    !mainWindow
    || webContents !== mainWindow.webContents
    || webContents.isDestroyed()
    || webContents.getURL() !== pathToFileURL(join(__dirname, "index.html")).href
  ) {
    return false;
  }
  if (permission === "speaker-selection") {
    return true;
  }
  const mediaTypes = Array.isArray(details?.mediaTypes)
    ? details.mediaTypes
    : details?.mediaType
      ? [details.mediaType]
      : [];
  return permission === "media"
    && mediaTypes.length === 1
    && mediaTypes[0] === "audio";
}

ipcMain.handle("audio:select-file", openAudioFile);
ipcMain.handle("audio:detect-bpm", async (_event, fileId) => {
  if (typeof fileId !== "string" || !selectedAudioFiles.has(fileId)) {
    throw new Error("Choose an audio file before detecting its BPM.");
  }
  return decodeAudioForBpm(selectedAudioFiles.get(fileId));
});
ipcMain.handle("audio:metadata", async (_event, fileId) => {
  if (typeof fileId !== "string" || !selectedAudioFiles.has(fileId)) {
    throw new Error("Choose an audio file before reading its metadata.");
  }
  return readAudioMetadata(selectedAudioFiles.get(fileId));
});
ipcMain.handle("audio:check-duplicate", checkAudioDuplicate);
ipcMain.handle("audio:release-file", (_event, fileId) => {
  if (typeof fileId !== "string") {
    throw new Error("Invalid audio file reference.");
  }
  selectedAudioFiles.delete(fileId);
  selectedAudioHashes.delete(fileId);
});
ipcMain.handle("audio:separate", separateAudioFile);
ipcMain.handle("library:get", getLibraryInfo);
ipcMain.handle("library:choose-folder", chooseLibraryDirectory);
ipcMain.handle("library:choose-save-folder", chooseSaveDirectory);
ipcMain.handle("library:open-folder", openLibraryFolder);
ipcMain.handle("library:load-track", loadLibraryTrack);
ipcMain.handle("metrics:get", getPracticeMetrics);
ipcMain.handle("metrics:record", recordPracticeUsage);
ipcMain.handle("preferences:get", getAppPreferences);
ipcMain.handle("preferences:save", saveAppPreferences);
ipcMain.handle("feedback:open", openFeedbackDraft);
ipcMain.handle("app:get-version", () => app.getVersion());

app.whenReady().then(() => {
  app.setName("Music Trainer Pro");
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    callback(canGrantAppMediaPermission(webContents, permission, details));
  });
  session.defaultSession.setPermissionCheckHandler((webContents, permission, _origin, details) => (
    canGrantAppMediaPermission(webContents, permission, details)
  ));
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });

  app.on("will-quit", () => {
    for (const directory of temporaryOutputDirectories) {
      try {
        rmSync(directory, { recursive: true, force: true });
      } catch (error) {
        console.error(`Unable to remove temporary audio output "${directory}".`, error);
      }
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
