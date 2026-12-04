const fileInput = document.querySelector("#audio-file");
const dropzone = document.querySelector("#dropzone");
const selectedFile = document.querySelector("#selected-file");
const fileName = document.querySelector("#file-name");
const fileSize = document.querySelector("#file-size");
const audioPreview = document.querySelector("#audio-preview");
const removeFileButton = document.querySelector("#remove-file");
const uploadStatus = document.querySelector("#upload-status");
const statusMessage = document.querySelector("#status-message");

const audioExtensions = new Set([
  "aac",
  "aiff",
  "flac",
  "m4a",
  "mp3",
  "ogg",
  "opus",
  "wav",
  "wma",
]);

let previewUrl;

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

function isAudioFile(file) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  return file.type.startsWith("audio/") || audioExtensions.has(extension);
}

function clearSelection() {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = undefined;
  }

  fileInput.value = "";
  audioPreview.removeAttribute("src");
  audioPreview.load();
  audioPreview.hidden = true;
  selectedFile.hidden = true;
  setStatus("Your file stays on this device");
}

function selectFile(file) {
  if (!file) {
    return;
  }

  if (!isAudioFile(file)) {
    setStatus("Choose an audio file such as MP3, WAV, FLAC, or M4A.", true);
    return;
  }

  clearSelection();
  previewUrl = URL.createObjectURL(file);
  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  selectedFile.hidden = false;
  audioPreview.src = previewUrl;
  audioPreview.hidden = false;
  setStatus("Ready to preview · Your file stays on this device");
}

fileInput.addEventListener("change", () => {
  selectFile(fileInput.files[0]);
});

removeFileButton.addEventListener("click", clearSelection);

audioPreview.addEventListener("error", () => {
  setStatus("This file could not be previewed by your browser.", true);
});

for (const eventName of ["dragenter", "dragover"]) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("is-dragging");
  });
}

for (const eventName of ["dragleave", "drop"]) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("is-dragging");
  });
}

dropzone.addEventListener("drop", (event) => {
  selectFile(event.dataTransfer.files[0]);
});

window.addEventListener("beforeunload", () => {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
});
