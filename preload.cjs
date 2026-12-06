const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("musicTrainer", {
  selectAudioFile: () => ipcRenderer.invoke("audio:select-file"),
  releaseAudioFile: (fileId) => ipcRenderer.invoke("audio:release-file", fileId),
  detectBpm: (fileId) => ipcRenderer.invoke("audio:detect-bpm", fileId),
  getAudioMetadata: (fileId) => ipcRenderer.invoke("audio:metadata", fileId),
  checkAudioDuplicate: (fileId) => ipcRenderer.invoke("audio:check-duplicate", fileId),
  separateAudioFile: (fileId, options) => ipcRenderer.invoke("audio:separate", fileId, options),
  getLibrary: () => ipcRenderer.invoke("library:get"),
  chooseSaveFolder: () => ipcRenderer.invoke("library:choose-save-folder"),
  chooseLibraryFolder: () => ipcRenderer.invoke("library:choose-folder"),
  openLibraryFolder: () => ipcRenderer.invoke("library:open-folder"),
  loadLibraryTrack: (trackId) => ipcRenderer.invoke("library:load-track", trackId),
  getPracticeMetrics: (instrument) => instrument === undefined
    ? ipcRenderer.invoke("metrics:get")
    : ipcRenderer.invoke("metrics:get", instrument),
  recordPracticeUsage: (record) => ipcRenderer.invoke("metrics:record", record),
  getAppPreferences: () => ipcRenderer.invoke("preferences:get"),
  saveAppPreferences: (preferences) => ipcRenderer.invoke("preferences:save", preferences),
  openFeedbackDraft: (feedback) => ipcRenderer.invoke("feedback:open", feedback),
  getAppVersion: () => ipcRenderer.invoke("app:get-version"),
  onSeparationProgress: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on("audio:separation-progress", listener);
    return () => ipcRenderer.removeListener("audio:separation-progress", listener);
  },
});
