const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const { stat } = require("node:fs/promises");
const { basename, extname, join } = require("node:path");
const { pathToFileURL } = require("node:url");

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
  "mid",
  "midi",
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

  return {
    name: basename(filePath),
    size: fileStats.size,
    url: pathToFileURL(filePath).href,
  };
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
