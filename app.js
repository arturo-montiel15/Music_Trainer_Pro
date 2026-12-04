const chooseAudioButton = document.querySelector("#choose-audio");
const selectedFile = document.querySelector("#selected-file");
const fileName = document.querySelector("#file-name");
const fileSize = document.querySelector("#file-size");
const audioPreview = document.querySelector("#audio-preview");
const removeFileButton = document.querySelector("#remove-file");
const uploadStatus = document.querySelector("#upload-status");
const statusMessage = document.querySelector("#status-message");
const separationAction = document.querySelector("#separation-action");
const separateAudioButton = document.querySelector("#separate-audio");
const compareMdxButton = document.querySelector("#compare-mdx");
const separationStatus = document.querySelector("#separation-status");
const separationProgress = document.querySelector("#separation-progress");
const stemsPanel = document.querySelector("#stems-panel");
const stemCount = document.querySelector("#stem-count");
const stemsList = document.querySelector("#stems-list");
const playStemsButton = document.querySelector("#play-stems");
const playbackSeek = document.querySelector("#playback-seek");
const playbackTime = document.querySelector("#playback-time");
const playbackDuration = document.querySelector("#playback-duration");

let selectedAudio;
let stemPlayers = [];

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  uploadStatus.classList.toggle("is-error", isError);
}

function setSeparationStatus(message, isError = false) {
  separationStatus.textContent = message;
  separationStatus.classList.toggle("is-error", isError);
}

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) {
    return "0:00";
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function pauseStemPlayers() {
  for (const player of stemPlayers) {
    player.pause();
  }
  playStemsButton.textContent = "Play";
  playStemsButton.setAttribute("aria-label", "Play all stems");
}

function clearStems() {
  pauseStemPlayers();
  for (const player of stemPlayers) {
    player.removeAttribute("src");
    player.load();
  }
  stemPlayers = [];
  stemsList.replaceChildren();
  stemsPanel.hidden = true;
  stemCount.textContent = "";
  playStemsButton.disabled = true;
  playbackSeek.value = "0";
  playbackSeek.disabled = true;
  playbackTime.textContent = "0:00";
  playbackDuration.textContent = "0:00";
}

function clearSelection() {
  clearStems();
  if (selectedAudio && window.musicTrainer) {
    window.musicTrainer.releaseAudioFile(selectedAudio.id).catch((error) => {
      console.error("Unable to release the selected audio file.", error);
    });
  }
  selectedAudio = undefined;
  audioPreview.pause();
  audioPreview.removeAttribute("src");
  audioPreview.load();
  audioPreview.hidden = true;
  selectedFile.hidden = true;
  separationAction.hidden = true;
  separateAudioButton.disabled = true;
  compareMdxButton.disabled = true;
  separationProgress.hidden = true;
  separationProgress.value = 0;
  setSeparationStatus("Separate locally into vocals, drums, bass, guitar, piano, and other.");
  setStatus("Audio stays on this device");
}

function selectFile(file) {
  if (!file) {
    return;
  }

  clearSelection();
  selectedAudio = file;
  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  selectedFile.hidden = false;
  audioPreview.src = file.url;
  audioPreview.hidden = false;
  separationAction.hidden = false;
  separateAudioButton.disabled = false;
  compareMdxButton.disabled = false;
  setStatus("Ready to preview · Audio stays on this device");
}

function updatePlaybackPosition() {
  const master = stemPlayers[0];
  if (!master || !Number.isFinite(master.duration) || master.duration <= 0) {
    return;
  }
  playbackTime.textContent = formatTime(master.currentTime);
  playbackDuration.textContent = formatTime(master.duration);
  playbackSeek.value = String(Math.round((master.currentTime / master.duration) * 1000));
}

function makeStemCard(stem) {
  const card = document.createElement("article");
  card.className = "stem-card";

  const icon = document.createElement("span");
  icon.className = "stem-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M4 13h3l2-7 4 12 2-8 2 3h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const info = document.createElement("span");
  info.className = "stem-info";
  const name = document.createElement("span");
  name.className = "stem-name";
  name.textContent = stem.name;
  const size = document.createElement("span");
  size.className = "stem-size";
  size.textContent = formatFileSize(stem.size);
  info.append(name, size);

  const player = document.createElement("audio");
  player.className = "stem-audio";
  player.preload = "auto";
  player.src = stem.url;
  player.dataset.stemId = stem.id;
  stemPlayers.push(player);

  const muteButton = document.createElement("button");
  muteButton.className = "mute-stem";
  muteButton.type = "button";
  muteButton.textContent = "Mute";
  muteButton.setAttribute("aria-label", `Mute ${stem.name}`);
  muteButton.setAttribute("aria-pressed", "false");
  muteButton.addEventListener("click", () => {
    player.muted = !player.muted;
    muteButton.textContent = player.muted ? "Unmute" : "Mute";
    muteButton.setAttribute("aria-label", `${player.muted ? "Unmute" : "Mute"} ${stem.name}`);
    muteButton.setAttribute("aria-pressed", String(player.muted));
    card.classList.toggle("is-muted", player.muted);
  });

  card.append(icon, info, muteButton);
  return { card, player };
}

function displayStems(stems) {
  clearStems();
  for (const stem of stems) {
    const { card, player } = makeStemCard(stem);
    player.addEventListener("loadedmetadata", updatePlaybackPosition, { once: true });
    player.addEventListener("timeupdate", () => {
      if (player === stemPlayers[0]) {
        updatePlaybackPosition();
      }
    });
    player.addEventListener("ended", () => {
      if (player === stemPlayers[0]) {
        for (const stemPlayer of stemPlayers) {
          stemPlayer.currentTime = 0;
        }
        pauseStemPlayers();
        playbackSeek.value = "0";
        playbackTime.textContent = "0:00";
      }
    });
    stemsList.append(card, player);
  }

  if (stemPlayers.length > 0) {
    stemsPanel.hidden = false;
    stemCount.textContent = `${stemPlayers.length} STEMS`;
    playStemsButton.disabled = false;
    playbackSeek.disabled = false;
  }
}

chooseAudioButton.addEventListener("click", async () => {
  if (!window.musicTrainer) {
    return;
  }
  try {
    selectFile(await window.musicTrainer.selectAudioFile());
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    setStatus(`Unable to open audio file. ${message}`, true);
  }
});

async function runSeparation(backend) {
  if (!window.musicTrainer || !selectedAudio) {
    return;
  }

  const isMdx = backend === "mdx";
  separateAudioButton.disabled = true;
  compareMdxButton.disabled = true;
  removeFileButton.disabled = true;
  chooseAudioButton.disabled = true;
  separationProgress.hidden = false;
  separationProgress.value = 0;
  setSeparationStatus(
    isMdx
      ? "Preparing MDX-Net with ONNX Runtime. The model downloads on first use."
      : "Preparing Demucs. The model downloads on first use.",
  );

  try {
    const stems = isMdx
      ? await window.musicTrainer.compareWithMdxNet(selectedAudio.id)
      : await window.musicTrainer.separateAudioFile(selectedAudio.id);
    displayStems(stems);
    setSeparationStatus(
      isMdx
        ? "MDX-Net vocals/instrumental results are ready. Run Demucs again to return to six stems."
        : "Six Demucs stems are ready. Try MDX-Net to compare vocals and instrumental.",
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    setSeparationStatus(message, true);
  } finally {
    separateAudioButton.disabled = false;
    compareMdxButton.disabled = false;
    removeFileButton.disabled = false;
    chooseAudioButton.disabled = false;
  }
}

separateAudioButton.addEventListener("click", () => runSeparation("demucs"));
compareMdxButton.addEventListener("click", () => runSeparation("mdx"));

if (window.musicTrainer) {
  window.musicTrainer.onSeparationProgress((progress) => {
    if (typeof progress.message === "string") {
      setSeparationStatus(progress.message);
    }
    if (Number.isFinite(progress.percent)) {
      separationProgress.value = progress.percent;
    }
  });
} else {
  chooseAudioButton.disabled = true;
  setStatus("Launch Music Trainer Pro to choose an audio file.", true);
}

removeFileButton.addEventListener("click", clearSelection);

playStemsButton.addEventListener("click", async () => {
  if (stemPlayers.length === 0) {
    return;
  }

  const isPlaying = stemPlayers.some((player) => !player.paused);
  if (isPlaying) {
    pauseStemPlayers();
    return;
  }

  const masterTime = stemPlayers[0].currentTime;
  try {
    audioPreview.pause();
    await Promise.all(stemPlayers.map((player) => {
      player.currentTime = masterTime;
      return player.play();
    }));
    playStemsButton.textContent = "Pause";
    playStemsButton.setAttribute("aria-label", "Pause all stems");
  } catch (error) {
    pauseStemPlayers();
    const message = error instanceof Error ? error.message : "An unexpected playback error occurred.";
    setSeparationStatus(`Unable to play the stems. ${message}`, true);
  }
});

playbackSeek.addEventListener("input", () => {
  const master = stemPlayers[0];
  if (!master || !Number.isFinite(master.duration)) {
    return;
  }
  const seekTime = (Number(playbackSeek.value) / 1000) * master.duration;
  for (const player of stemPlayers) {
    player.currentTime = seekTime;
  }
  updatePlaybackPosition();
});

audioPreview.addEventListener("error", () => {
  setStatus("This file could not be previewed by your device.", true);
});
