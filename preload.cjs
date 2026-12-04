const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("musicTrainer", {
  selectAudioFile: () => ipcRenderer.invoke("audio:select-file"),
});
