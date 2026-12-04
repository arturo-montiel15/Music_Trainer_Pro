const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("musicTrainer", {
  selectAudioFile: () => ipcRenderer.invoke("audio:select-file"),
  releaseAudioFile: (fileId) => ipcRenderer.invoke("audio:release-file", fileId),
  separateAudioFile: (fileId) => ipcRenderer.invoke("audio:separate", fileId),
  compareWithMdxNet: (fileId) => ipcRenderer.invoke("audio:compare-mdx", fileId),
  onSeparationProgress: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on("audio:separation-progress", listener);
    return () => ipcRenderer.removeListener("audio:separation-progress", listener);
  },
});
