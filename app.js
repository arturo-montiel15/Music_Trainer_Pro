const chooseAudioButton = document.querySelector("#choose-audio");
const selectedFile = document.querySelector("#selected-file");
const fileName = document.querySelector("#file-name");
const fileSize = document.querySelector("#file-size");
const audioPreview = document.querySelector("#audio-preview");
const removeFileButton = document.querySelector("#remove-file");
const uploadStatus = document.querySelector("#upload-status");
const statusMessage = document.querySelector("#status-message");

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  uploadStatus.classList.toggle("is-error", isError);
}

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function clearSelection() {
  audioPreview.removeAttribute("src");
  audioPreview.load();
  audioPreview.hidden = true;
  selectedFile.hidden = true;
  setStatus("Audio stays on this device");
}

function selectFile(file) {
  if (!file) {
    return;
  }

  clearSelection();
  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  selectedFile.hidden = false;
  audioPreview.src = file.url;
  audioPreview.hidden = false;
  setStatus("Ready to preview · Audio stays on this device");
}

if (window.musicTrainer) {
  chooseAudioButton.addEventListener("click", async () => {
    try {
      selectFile(await window.musicTrainer.selectAudioFile());
    } catch (error) {
      const message = error instanceof Error ? error.message : "An unexpected error occurred.";
      setStatus(`Unable to open audio file. ${message}`, true);
    }
  });
} else {
  chooseAudioButton.disabled = true;
  setStatus("Launch Music Trainer Pro to choose an audio file.", true);
}

removeFileButton.addEventListener("click", clearSelection);

audioPreview.addEventListener("error", () => {
  setStatus("This file could not be previewed by your device.", true);
});
