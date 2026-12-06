const tabButtons = [...document.querySelectorAll("[data-tab]")];
const tabPanels = [...document.querySelectorAll("[data-panel]")];
const practiceTab = document.querySelector("#tab-practice");
const practiceTabStatus = document.querySelector("#practice-tab-status");
const practiceInstrument = document.querySelector("#practice-instrument");
const startInstrumentLabel = document.querySelector("#start-instrument-label");
const startInstrumentIcon = document.querySelector("#start-instrument-icon");
const practiceInstrumentIcon = document.querySelector("#practice-instrument-icon");
const chooseAudioButton = document.querySelector("#choose-audio");
const selectedFile = document.querySelector("#selected-file");
const fileName = document.querySelector("#file-name");
const fileSize = document.querySelector("#file-size");
const audioPreview = document.querySelector("#audio-preview");
const practiceAudioCard = document.querySelector("#practice-audio-card");
const practiceEmpty = document.querySelector("#practice-empty");
const practiceEmptyMessage = "Convert a song or open saved stems from your Library to start practicing.";
const practiceTrackName = document.querySelector("#practice-track-name");
const originalBpmMessage = document.querySelector("#original-bpm-message");
const practiceStatus = document.querySelector("#practice-status");
const removeFileButton = document.querySelector("#remove-file");
const uploadStatus = document.querySelector("#upload-status");
const statusMessage = document.querySelector("#status-message");
const separationAction = document.querySelector("#separation-action");
const separateAudioButton = document.querySelector("#separate-audio");
const separationStatus = document.querySelector("#separation-status");
const separationProgress = document.querySelector("#separation-progress");
const stemsPanel = document.querySelector("#stems-panel");
const stemCount = document.querySelector("#stem-count");
const matchStemsToMasterButton = document.querySelector("#match-stems-master");
const stemsList = document.querySelector("#stems-list");
const playStemsButton = document.querySelector("#play-stems");
const playbackSeek = document.querySelector("#playback-seek");
const playbackTime = document.querySelector("#playback-time");
const playbackDuration = document.querySelector("#playback-duration");
const masterVolume = document.querySelector("#master-volume");
const playbackSpeedBpm = document.querySelector("#playback-speed-bpm");
const practiceMetronomeBpm = document.querySelector("#practice-metronome-bpm");
const practiceMetronomeRatio = document.querySelector("#practice-metronome-ratio");
const practiceMetronomeDown = document.querySelector("#practice-metronome-down");
const practiceMetronomeUp = document.querySelector("#practice-metronome-up");
const metronomeVolume = document.querySelector("#metronome-volume");
const metronomeToggle = document.querySelector("#metronome-toggle");
const toolsMetronomeBpm = document.querySelector("#tools-metronome-bpm");
const toolsMetronomeVolume = document.querySelector("#tools-metronome-volume");
const toolsMetronomeToggle = document.querySelector("#tools-metronome-toggle");
const toolsMetronomeStatus = document.querySelector("#tools-metronome-status");
const audioOutputDevice = document.querySelector("#audio-output-device");
const refreshAudioDevicesButton = document.querySelector("#refresh-audio-devices");
const audioInputDevice = document.querySelector("#audio-input-device");
const startInputMonitorButton = document.querySelector("#start-input-monitor");
const stopInputMonitorButton = document.querySelector("#stop-input-monitor");
const inputLevelMeter = document.querySelector("#input-level");
const inputClipStatus = document.querySelector("#input-clip-status");
const audioDeviceStatus = document.querySelector("#audio-device-status");
const inputMonitorStatus = document.querySelector("#input-monitor-status");
const libraryPath = document.querySelector("#library-path");
const libraryList = document.querySelector("#library-list");
const libraryStatus = document.querySelector("#library-status");
const metricsReports = document.querySelector("#metrics-reports");
const metricsNote = document.querySelector("#metrics-note");
const dashboardGrid = document.querySelector("#dashboard-grid");
const dashboardInstrument = document.querySelector("#dashboard-instrument");
const dashboardStatus = document.querySelector("#dashboard-status");
const metricsInstrument = document.querySelector("#metrics-instrument");
const welcomeDialog = document.querySelector("#welcome-dialog");
const welcomeForm = document.querySelector("#welcome-form");
const welcomeInstrument = document.querySelector("#welcome-instrument");
const welcomeDefaultInstrument = document.querySelector("#welcome-default-instrument");
const welcomeStatus = document.querySelector("#welcome-status");
const instrumentDialog = document.querySelector("#instrument-dialog");
const instrumentForm = document.querySelector("#instrument-form");
const instrumentChoice = document.querySelector("#instrument-choice");
const instrumentStatus = document.querySelector("#instrument-status");
const defaultInstrumentDialog = document.querySelector("#default-instrument-dialog");
const defaultInstrumentQuestion = document.querySelector("#default-instrument-question");
const dashboardDialog = document.querySelector("#dashboard-dialog");
const dashboardForm = document.querySelector("#dashboard-form");
const dashboardChoices = document.querySelector("#dashboard-choices");
const dashboardConfigStatus = document.querySelector("#dashboard-config-status");
const selectAllDashboardButton = document.querySelector("#select-all-dashboard");
const feedbackDialog = document.querySelector("#feedback-dialog");
const feedbackForm = document.querySelector("#feedback-form");
const feedbackCategory = document.querySelector("#feedback-category");
const feedbackSubject = document.querySelector("#feedback-subject");
const feedbackMessage = document.querySelector("#feedback-message");
const feedbackDialogStatus = document.querySelector("#feedback-dialog-status");
const feedbackStatus = document.querySelector("#feedback-status");
const conversionDialog = document.querySelector("#conversion-dialog");
const conversionForm = document.querySelector("#conversion-form");
const conversionLocation = document.querySelector("#conversion-location");
const conversionTitle = document.querySelector("#conversion-title");
const conversionArtist = document.querySelector("#conversion-artist");
const conversionAlbum = document.querySelector("#conversion-album");
const conversionGenre = document.querySelector("#conversion-genre");
const conversionSave = document.querySelector("#conversion-save");
const conversionDialogStatus = document.querySelector("#conversion-dialog-status");

const instrumentNames = {
  vocals: "Vocals",
  drums: "Drums",
  bass: "Bass",
  guitar: "Guitar",
  piano: "Piano",
  other: "Other",
};
const dashboardModules = [
  { id: "week", title: "This week", description: "Practice time for the current week." },
  { id: "month", title: "This month", description: "Practice time for the current month." },
  { id: "year", title: "This year", description: "Practice time for the current year." },
  { id: "focus", title: "Instrument focus", description: "Time on the selected instrument's stem." },
  { id: "top-song", title: "Top song", description: "Your most practiced song this year." },
  { id: "top-stem", title: "Top stem", description: "Your most practiced stem this year." },
  { id: "audible-muted", title: "Audible vs muted", description: "Stem listening balance this year." },
  { id: "songs", title: "Songs practiced", description: "Different songs practiced this year." },
  { id: "recent", title: "Last practice", description: "The most recent day with practice." },
];

let selectedAudio;
let activeInstrument = "vocals";
let defaultInstrument;
let visibleDashboardModules = dashboardModules.map(({ id }) => id);
let bpmAnalysisPromise = Promise.resolve({ bpm: null, beatTimes: [], error: null });
let currentTrackId;
let currentTrackName = "Practice session";
let currentBpm = 120;
let currentBeatTimes = [];
let practiceBeatTimes = [];
let playbackRate = 1;
let practiceMetronomeAdjustment = 0;
let stemPlayers = [];
let masterGain = 1;
let practiceTimer;
let lastPracticeTick;
let metronomeContext;
let metronomeTimer;
let metronomeFrame;
let metronomeEnabled = false;
let metronomeMode;
let standaloneMetronomeBpm = 120;
let metronomeFollowingPlayback = false;
let metronomeSyncPlayer;
let lastSyncedMetronomeBeat = -1;
let nextMetronomeTick = 0;
let metronomeBeat = 0;
let selectedAudioOutputDeviceId = "";
let selectedAudioInputDeviceId = "";
let inputMonitorStream;
let inputMonitorContext;
let inputMonitorSource;
let inputMonitorAnalyser;
let inputMeterFrame;
const scheduledMetronomeTones = new Set();

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  uploadStatus.classList.toggle("is-error", isError);
}

function setSeparationStatus(message, isError = false) {
  separationStatus.textContent = message;
  separationStatus.classList.toggle("is-error", isError);
}

function setLibraryStatus(message, isError = false) {
  libraryStatus.textContent = message;
  libraryStatus.classList.toggle("is-error", isError);
}

function setAudioDeviceStatus(message, isError = false) {
  audioDeviceStatus.textContent = message;
  audioDeviceStatus.classList.toggle("is-error", isError);
}

function setInputMonitorStatus(message, isError = false) {
  inputMonitorStatus.textContent = message;
  inputMonitorStatus.classList.toggle("is-error", isError);
}

function updatePracticeInstrument() {
  practiceInstrument.textContent = `Selected instrument: ${instrumentNames[activeInstrument]}`;
  startInstrumentLabel.textContent = instrumentNames[activeInstrument];
  const instrumentIcon = `#instrument-icon-${activeInstrument}`;
  startInstrumentIcon.setAttribute("href", instrumentIcon);
  practiceInstrumentIcon.setAttribute("href", instrumentIcon);
}

function getAudioDeviceError(error) {
  if (error?.name === "NotFoundError"
      || (error?.name === "OverconstrainedError" && error.constraint === "deviceId")) {
    return "That audio device is no longer available. Choose another device or use the system default.";
  }
  if (error?.name === "NotAllowedError") {
    return "Audio-device access was denied. Check Windows microphone privacy when starting input monitoring, or choose another output.";
  }
  return error instanceof Error ? error.message : "The audio device could not be changed.";
}

function renderAudioDeviceOptions(select, devices, kind, selectedId, defaultLabel) {
  const options = [];
  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = defaultLabel;
  options.push(defaultOption);
  const availableIds = new Set();
  let deviceNumber = 0;
  for (const device of devices.filter((item) => item.kind === kind && item.deviceId !== "default")) {
    deviceNumber += 1;
    availableIds.add(device.deviceId);
    const option = document.createElement("option");
    option.value = device.deviceId;
    option.textContent = device.label || `${kind === "audiooutput" ? "Output" : "Input"} device ${deviceNumber}`;
    options.push(option);
  }
  if (selectedId && !availableIds.has(selectedId)) {
    const savedOption = document.createElement("option");
    savedOption.value = selectedId;
    savedOption.textContent = "Previously selected device (not currently listed)";
    options.push(savedOption);
  }
  select.replaceChildren(...options);
  select.value = selectedId;
}

async function refreshAudioDevices() {
  if (!navigator.mediaDevices?.enumerateDevices) {
    setAudioDeviceStatus("Audio-device selection is unavailable; playback will use the system default.", true);
    return null;
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    renderAudioDeviceOptions(
      audioOutputDevice,
      devices,
      "audiooutput",
      selectedAudioOutputDeviceId,
      "System default output",
    );
    renderAudioDeviceOptions(
      audioInputDevice,
      devices,
      "audioinput",
      selectedAudioInputDeviceId,
      "System default input",
    );
    return devices;
  } catch (error) {
    setAudioDeviceStatus(`Unable to list audio devices. ${getAudioDeviceError(error)}`, true);
    return null;
  }
}

async function routePlayerToOutput(player, deviceId) {
  if (typeof player.setSinkId === "function") {
    await player.setSinkId(deviceId);
    return;
  }
  if (deviceId) {
    throw new Error("This Electron audio engine cannot route media players to a selected output device.");
  }
}

async function applyAudioOutput(deviceId) {
  const players = [audioPreview, ...stemPlayers.map(({ player }) => player)];
  if (
    deviceId
    && (players.some((player) => typeof player.setSinkId !== "function")
      || (metronomeContext && typeof metronomeContext.setSinkId !== "function"))
  ) {
    throw new Error("This Electron audio engine cannot route all audio, including the metronome, to that device.");
  }

  const previousId = selectedAudioOutputDeviceId;
  try {
    await Promise.all(players.map((player) => routePlayerToOutput(player, deviceId)));
    if (metronomeContext?.setSinkId) {
      await metronomeContext.setSinkId(deviceId);
    }
  } catch (error) {
    const rollback = players.map((player) => routePlayerToOutput(player, previousId).catch((rollbackError) => {
      console.error("Unable to restore an audio player's previous output.", rollbackError);
    }));
    if (metronomeContext?.setSinkId) {
      rollback.push(metronomeContext.setSinkId(previousId).catch((rollbackError) => {
        console.error("Unable to restore the metronome's previous output.", rollbackError);
      }));
    }
    await Promise.all(rollback);
    throw error;
  }
  selectedAudioOutputDeviceId = deviceId;
  audioOutputDevice.value = deviceId;
}

async function saveAudioDevicePreferences(updates) {
  await window.musicTrainer.saveAppPreferences(updates);
}

async function changeAudioOutput(deviceId) {
  try {
    await applyAudioOutput(deviceId);
  } catch (error) {
    if (deviceId && error?.name === "NotFoundError") {
      try {
        await applyAudioOutput("");
      } catch (fallbackError) {
        setAudioDeviceStatus(
          `The selected output is unavailable, and the system-default fallback failed. ${getAudioDeviceError(fallbackError)}`,
          true,
        );
        return false;
      }
      try {
        await saveAudioDevicePreferences({ audioOutputDeviceId: "" });
      } catch (preferenceError) {
        setAudioDeviceStatus(
          `The selected output is unavailable. Playback is using the system default, but this fallback could not be saved. ${getAudioDeviceError(preferenceError)}`,
          true,
        );
        return false;
      }
      setAudioDeviceStatus("The selected output is unavailable. Playback returned to the system default.");
      return true;
    }
    audioOutputDevice.value = selectedAudioOutputDeviceId;
    setAudioDeviceStatus(getAudioDeviceError(error), true);
    return false;
  }

  try {
    await saveAudioDevicePreferences({ audioOutputDeviceId: deviceId });
  } catch (error) {
    setAudioDeviceStatus(
      `Using the selected output, but could not save this preference. ${getAudioDeviceError(error)}`,
      true,
    );
    return false;
  }
  const selectedOption = audioOutputDevice.selectedOptions[0];
  setAudioDeviceStatus(
    deviceId
      ? `Playback, stems, and metronome are routed to ${selectedOption?.textContent || "the selected output"}.`
      : "Playback, stems, and metronome use the system default output.",
  );
  return true;
}

async function initializeAudioDevicePreferences(preferences) {
  selectedAudioOutputDeviceId = preferences.audioOutputDeviceId || "";
  selectedAudioInputDeviceId = preferences.audioInputDeviceId || "";
  await refreshAudioDevices();
  try {
    await applyAudioOutput(selectedAudioOutputDeviceId);
    setAudioDeviceStatus(selectedAudioOutputDeviceId
      ? "Restored the saved playback output."
      : "Playback, stems, and metronome use the system default output.");
  } catch (error) {
    const message = getAudioDeviceError(error);
    selectedAudioOutputDeviceId = "";
    audioOutputDevice.value = "";
    try {
      await applyAudioOutput("");
    } catch (fallbackError) {
      setAudioDeviceStatus(
        `${message} The system-default fallback failed: ${getAudioDeviceError(fallbackError)}`,
        true,
      );
      return;
    }
    try {
      await saveAudioDevicePreferences({ audioOutputDeviceId: "" });
    } catch (preferenceError) {
      setAudioDeviceStatus(
        `${message} Playback is using the system default, but the fallback could not be saved. ${getAudioDeviceError(preferenceError)}`,
        true,
      );
      return;
    }
    setAudioDeviceStatus(`${message} Returned playback to the system default.`, true);
  }
}

async function handleAudioDevicesChanged() {
  const devices = await refreshAudioDevices();
  if (!devices) {
    return;
  }
  const listedOutputs = devices.filter((device) => (
    device.kind === "audiooutput" && device.deviceId !== "default"
  ));
  if (selectedAudioOutputDeviceId && listedOutputs.length > 0
      && !listedOutputs.some((device) => device.deviceId === selectedAudioOutputDeviceId)) {
    if (await changeAudioOutput("")) {
      setAudioDeviceStatus("The selected output was disconnected. Playback returned to the system default.");
    }
  }
  const listedInputs = devices.filter((device) => (
    device.kind === "audioinput" && device.deviceId !== "default"
  ));
  if (selectedAudioInputDeviceId && listedInputs.length > 0
      && !listedInputs.some((device) => device.deviceId === selectedAudioInputDeviceId)) {
    selectedAudioInputDeviceId = "";
    audioInputDevice.value = "";
    try {
      await saveAudioDevicePreferences({ audioInputDeviceId: "" });
      setInputMonitorStatus("The selected input was disconnected. The system default input is selected.");
    } catch (error) {
      setInputMonitorStatus(`The disconnected input could not be cleared from preferences. ${getAudioDeviceError(error)}`, true);
    }
  }
}

function updateInputMeter() {
  if (!inputMonitorAnalyser) {
    return;
  }
  const samples = new Uint8Array(inputMonitorAnalyser.fftSize);
  inputMonitorAnalyser.getByteTimeDomainData(samples);
  let peak = 0;
  for (const sample of samples) {
    peak = Math.max(peak, Math.abs(sample - 128) / 128);
  }
  inputLevelMeter.value = peak;
  inputClipStatus.hidden = peak < 0.98;
  inputMeterFrame = requestAnimationFrame(updateInputMeter);
}

function stopInputMonitoring(message = "Input monitor stopped.") {
  if (!inputMonitorStream) {
    return;
  }
  if (inputMeterFrame !== undefined) {
    cancelAnimationFrame(inputMeterFrame);
    inputMeterFrame = undefined;
  }
  inputMonitorSource?.disconnect();
  inputMonitorAnalyser?.disconnect();
  for (const track of inputMonitorStream.getTracks()) {
    track.stop();
  }
  inputMonitorStream = undefined;
  inputMonitorSource = undefined;
  inputMonitorAnalyser = undefined;
  if (inputMonitorContext) {
    const context = inputMonitorContext;
    inputMonitorContext = undefined;
    void context.close().catch((error) => {
      console.error("Unable to close the input monitor audio context.", error);
    });
  }
  inputLevelMeter.value = 0;
  inputClipStatus.hidden = true;
  startInputMonitorButton.hidden = false;
  startInputMonitorButton.disabled = false;
  stopInputMonitorButton.hidden = true;
  setInputMonitorStatus(message);
}

async function startInputMonitoring() {
  const mediaDevices = navigator.mediaDevices;
  if (!mediaDevices?.getUserMedia) {
    setInputMonitorStatus("Live input monitoring is unavailable in this app session.", true);
    return;
  }

  startInputMonitorButton.disabled = true;
  setInputMonitorStatus("Waiting for permission to use the selected audio input.");
  let stream;
  let context;
  let fallbackNotice = "";
  try {
    const baseAudioConstraints = {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    };
    const inputConstraints = (deviceId) => ({
      audio: {
        ...baseAudioConstraints,
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      },
      video: false,
    });
    const requestedInputDeviceId = selectedAudioInputDeviceId;
    try {
      stream = await mediaDevices.getUserMedia(inputConstraints(requestedInputDeviceId));
    } catch (error) {
      const selectedInputUnavailable = requestedInputDeviceId
        && (error?.name === "NotFoundError"
          || (error?.name === "OverconstrainedError" && error.constraint === "deviceId"));
      if (!selectedInputUnavailable) {
        throw error;
      }
      selectedAudioInputDeviceId = "";
      audioInputDevice.value = "";
      fallbackNotice = "The saved input is unavailable; using the system default. ";
      try {
        await saveAudioDevicePreferences({ audioInputDeviceId: "" });
      } catch (preferenceError) {
        fallbackNotice += `This fallback could not be saved: ${getAudioDeviceError(preferenceError)}. `;
      }
      stream = await mediaDevices.getUserMedia(inputConstraints(""));
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      throw new Error("This device does not support live input level monitoring.");
    }
    context = new AudioContextClass({ latencyHint: "interactive" });
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    await context.resume();

    inputMonitorStream = stream;
    inputMonitorContext = context;
    inputMonitorSource = source;
    inputMonitorAnalyser = analyser;
    const track = stream.getAudioTracks()[0];
    track.addEventListener("ended", () => {
      if (inputMonitorStream === stream) {
        stopInputMonitoring("The selected input disconnected. Choose another device and start monitoring again.");
      }
    }, { once: true });
    const inputLabel = track.label || audioInputDevice.selectedOptions[0]?.textContent || "selected input";
    const trackSettings = track.getSettings();
    const sampleRate = trackSettings.sampleRate || context.sampleRate;
    const sampleRateNote = sampleRate === context.sampleRate
      ? `${Math.round(sampleRate / 1000)} kHz`
      : `${Math.round(sampleRate / 1000)} kHz input, resampled to ${Math.round(context.sampleRate / 1000)} kHz for metering`;
    const latencyNote = Number.isFinite(trackSettings.latency)
      ? `driver-reported input latency ${Math.round(trackSettings.latency * 1000)} ms`
      : "input latency depends on the device/driver and is not reported";
    startInputMonitorButton.hidden = true;
    stopInputMonitorButton.hidden = false;
    setInputMonitorStatus(
      `${fallbackNotice}Monitoring ${inputLabel} locally (${sampleRateNote}; ${latencyNote}). Meter only—no recording or speaker playback.`,
    );
    await refreshAudioDevices();
    updateInputMeter();
  } catch (error) {
    for (const track of stream?.getTracks() || []) {
      track.stop();
    }
    if (context && context !== inputMonitorContext) {
      void context.close().catch((closeError) => {
        console.error("Unable to close an input context after startup failed.", closeError);
      });
    }
    const message = error?.name === "NotAllowedError"
      ? "Input permission was denied. Allow microphone access in Windows privacy settings, then try again."
      : getAudioDeviceError(error);
    setInputMonitorStatus(message, true);
  } finally {
    if (!inputMonitorStream) {
      startInputMonitorButton.disabled = false;
    }
  }
}

refreshAudioDevicesButton.addEventListener("click", async () => {
  const devices = await refreshAudioDevices();
  if (!devices) {
    return;
  }
  setAudioDeviceStatus(
    "Audio devices refreshed. Choose a playback output below, or leave System default selected. Input devices appear after you start monitoring and allow access.",
  );
});

audioOutputDevice.addEventListener("change", () => {
  void changeAudioOutput(audioOutputDevice.value);
});

audioInputDevice.addEventListener("change", async () => {
  const wasMonitoring = Boolean(inputMonitorStream);
  if (wasMonitoring) {
    stopInputMonitoring("Input changed. Start monitoring again to activate the newly selected device.");
  }
  selectedAudioInputDeviceId = audioInputDevice.value;
  try {
    await saveAudioDevicePreferences({ audioInputDeviceId: selectedAudioInputDeviceId });
    setAudioDeviceStatus("The live input preference was saved on this device.");
  } catch (error) {
    setAudioDeviceStatus(`The input preference could not be saved. ${getAudioDeviceError(error)}`, true);
  }
});

startInputMonitorButton.addEventListener("click", () => {
  void startInputMonitoring();
});
stopInputMonitorButton.addEventListener("click", () => {
  stopInputMonitoring();
});

navigator.mediaDevices?.addEventListener?.("devicechange", () => {
  void handleAudioDevicesChanged();
});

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

function formatPracticeTime(seconds) {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  }
  const totalMinutes = Math.floor(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes}m`;
  }
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function activateTab(tabName, refreshLibraryPanel = true) {
  const targetButton = tabButtons.find((button) => button.dataset.tab === tabName);
  if (!targetButton) {
    return;
  }
  if (targetButton.getAttribute("aria-disabled") === "true") {
    practiceTabStatus.textContent = "Convert a song first, or open saved stems from your Library, to unlock Practice.";
    practiceTabStatus.hidden = false;
    return;
  }
  practiceTabStatus.hidden = true;
  for (const button of tabButtons) {
    const active = button.dataset.tab === tabName;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active || (button === practiceTab && button.getAttribute("aria-disabled") === "true")
      ? 0
      : -1;
  }
  for (const panel of tabPanels) {
    const active = panel.dataset.panel === tabName;
    panel.hidden = !active;
    panel.classList.toggle("is-active", active);
  }
  if (tabName === "library" && refreshLibraryPanel) {
    void refreshLibrary();
  } else if (tabName === "metrics") {
    void refreshMetrics();
  }
}

for (const button of tabButtons) {
  button.addEventListener("click", () => activateTab(button.dataset.tab));
}
for (const link of document.querySelectorAll("[data-tab-link]")) {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    activateTab(link.dataset.tabLink);
  });
}

function getPlaybackBpm() {
  return Math.round(currentBpm * playbackRate);
}

function getPracticeMetronomeBpm() {
  return Math.max(40, Math.min(240, getPlaybackBpm() + practiceMetronomeAdjustment));
}

function getPracticeMetronomeBeatDuration() {
  return (playbackRate * 60) / getPracticeMetronomeBpm();
}

function updatePracticeMetronomeTempo() {
  const playbackBpm = getPlaybackBpm();
  const targetBpm = getPracticeMetronomeBpm();
  const ratio = Math.round((targetBpm / playbackBpm) * 100);
  practiceMetronomeBpm.textContent = `${targetBpm} BPM`;
  practiceMetronomeRatio.textContent = `About ${ratio}% of the current playback tempo`;
  practiceMetronomeDown.disabled = practiceAudioCard.hidden || targetBpm <= 40;
  practiceMetronomeUp.disabled = practiceAudioCard.hidden || targetBpm >= 240;

  const firstBeat = currentBeatTimes[0] || 0;
  const timeScale = playbackBpm / targetBpm;
  practiceBeatTimes = currentBeatTimes.map(
    (beatTime) => firstBeat + (beatTime - firstBeat) * timeScale,
  );

  if (metronomeEnabled && metronomeMode === "practice") {
    silenceFutureMetronomeTones();
    const player = getPlayingAudioPlayer();
    if (player && player === metronomeSyncPlayer) {
      lastSyncedMetronomeBeat = getLastCompletedMetronomeBeat(
        player.currentTime,
        getPracticeMetronomeBeatDuration(),
      );
    }
  }
}

async function flushPracticeMetrics() {
  if (!lastPracticeTick) {
    return;
  }
  const now = Date.now();
  const elapsedSeconds = Math.min(10, Math.max(0, (now - lastPracticeTick) / 1000));
  lastPracticeTick = now;
  const isPlaying = stemPlayers.some(({ player }) => !player.paused);
  if (!isPlaying || elapsedSeconds < 0.1 || !window.musicTrainer) {
    return;
  }

  const stems = {};
  for (const { stem, muted, gain } of stemPlayers) {
    stems[stem.id] = muted || masterGain === 0 || gain === 0 ? "muted" : "played";
  }

  try {
    await window.musicTrainer.recordPracticeUsage({
      date: dateKey(new Date(now)),
      trackId: currentTrackId || selectedAudio?.id || "practice-session",
      trackName: currentTrackName,
      instrument: activeInstrument,
      seconds: elapsedSeconds,
      stems,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save practice metrics.";
    metricsNote.textContent = `Unable to save metrics locally. ${message}`;
    metricsNote.classList.add("is-error");
  }
}

function startPracticeTimer() {
  if (practiceTimer) {
    clearInterval(practiceTimer);
  }
  lastPracticeTick = Date.now();
  practiceTimer = setInterval(() => {
    void flushPracticeMetrics();
  }, 5000);
}

function pauseStemPlayers() {
  void flushPracticeMetrics();
  if (practiceTimer) {
    clearInterval(practiceTimer);
    practiceTimer = undefined;
  }
  lastPracticeTick = undefined;
  for (const { player } of stemPlayers) {
    player.pause();
  }
  playStemsButton.textContent = "Play stems";
  playStemsButton.setAttribute("aria-label", "Play all stems");
}

function silenceFutureMetronomeTones() {
  if (!metronomeContext) {
    return;
  }
  const now = metronomeContext.currentTime;
  for (const tone of scheduledMetronomeTones) {
    if (tone.startTime > now) {
      tone.gain.gain.cancelScheduledValues(now);
      tone.gain.gain.setValueAtTime(0, now);
    }
  }
}

function updateMetronomeButtons() {
  const practiceMetronomeActive = metronomeEnabled && metronomeMode === "practice";
  const toolsMetronomeActive = metronomeEnabled && metronomeMode === "tools";
  metronomeToggle.textContent = practiceMetronomeActive ? "Stop metronome" : "Start metronome";
  metronomeToggle.setAttribute("aria-pressed", String(practiceMetronomeActive));
  metronomeToggle.disabled = !practiceMetronomeActive && !getPlayingAudioPlayer();
  toolsMetronomeToggle.textContent = toolsMetronomeActive ? "Stop metronome" : "Start metronome";
  toolsMetronomeToggle.setAttribute("aria-pressed", String(toolsMetronomeActive));
}

function stopMetronome() {
  const stoppedMode = metronomeMode;
  if (metronomeTimer) {
    clearInterval(metronomeTimer);
    metronomeTimer = undefined;
  }
  if (metronomeFrame !== undefined) {
    cancelAnimationFrame(metronomeFrame);
    metronomeFrame = undefined;
  }
  silenceFutureMetronomeTones();
  metronomeEnabled = false;
  metronomeMode = undefined;
  metronomeFollowingPlayback = false;
  metronomeSyncPlayer = undefined;
  lastSyncedMetronomeBeat = -1;
  updateMetronomeButtons();
  if (stoppedMode === "tools") {
    toolsMetronomeStatus.textContent = "Standalone metronome stopped.";
    toolsMetronomeStatus.classList.remove("is-error");
  } else if (stoppedMode === "practice") {
    practiceStatus.textContent = "Practice metronome stopped.";
    practiceStatus.classList.remove("is-error");
  }
}

function clearStems() {
  pauseStemPlayers();
  for (const { player } of stemPlayers) {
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

function setPlaybackRate(value) {
  playbackRate = Math.max(0.5, Math.min(1.5, Math.round(Number(value) * 20) / 20));
  playbackSpeedBpm.textContent = `${getPlaybackBpm()} BPM`;
  audioPreview.playbackRate = playbackRate;
  for (const { player } of stemPlayers) {
    player.playbackRate = playbackRate;
  }
  updatePracticeMetronomeTempo();
}

function clearSelection() {
  clearStems();
  stopMetronome();
  stopInputMonitoring("Input monitor stopped because the practice session was cleared.");
  if (selectedAudio && window.musicTrainer) {
    window.musicTrainer.releaseAudioFile(selectedAudio.id).catch((error) => {
      console.error("Unable to release the selected audio file.", error);
    });
  }
  selectedAudio = undefined;
  bpmAnalysisPromise = Promise.resolve({ bpm: null, beatTimes: [], error: null });
  currentTrackId = undefined;
  currentTrackName = "Practice session";
  currentBpm = 120;
  currentBeatTimes = [];
  practiceMetronomeAdjustment = 0;
  setPlaybackRate(1);
  audioPreview.pause();
  audioPreview.removeAttribute("src");
  audioPreview.load();
  audioPreview.hidden = true;
  practiceAudioCard.hidden = true;
  practiceEmpty.hidden = false;
  practiceEmpty.textContent = practiceEmptyMessage;
  practiceTab.setAttribute("aria-disabled", "true");
  practiceTabStatus.hidden = true;
  practiceTrackName.textContent = "";
  originalBpmMessage.textContent = "";
  practiceStatus.textContent = "";
  updatePracticeMetronomeTempo();
  selectedFile.hidden = true;
  fileName.textContent = "";
  fileSize.textContent = "";
  separationAction.hidden = true;
  separateAudioButton.disabled = true;
  separationProgress.hidden = true;
  separationProgress.value = 0;
  setSeparationStatus("Choose a song to begin.");
  setStatus("Audio stays on this device");
}

function clearConvertedSelection() {
  const file = selectedAudio;
  selectedAudio = undefined;
  bpmAnalysisPromise = Promise.resolve({ bpm: null, beatTimes: [], error: null });
  if (file && window.musicTrainer) {
    window.musicTrainer.releaseAudioFile(file.id).catch((error) => {
      console.error("Unable to release the converted audio file.", error);
    });
  }
  selectedFile.hidden = true;
  fileName.textContent = "";
  fileSize.textContent = "";
  separationAction.hidden = true;
  separationProgress.hidden = true;
  separationProgress.value = 0;
  setSeparationStatus("Conversion complete. Choose another audio file.");
  setStatus("Audio stays on this device");
}

async function estimateBpm(file) {
  try {
    const analysis = await window.musicTrainer.detectBpm(file.id);
    const bpm = Number.isFinite(analysis?.bpm) && analysis.bpm >= 40 && analysis.bpm <= 240
      ? analysis.bpm
      : null;
    const beatTimes = Array.isArray(analysis?.beatTimes) ? analysis.beatTimes : [];
    return { bpm, beatTimes, error: null };
  } catch (error) {
    return {
      bpm: null,
      beatTimes: [],
      error: error instanceof Error ? error.message : "Tempo analysis failed.",
    };
  }
}

function selectFile(file) {
  if (!file) {
    return;
  }

  clearSelection();
  selectedAudio = file;
  currentTrackName = file.name;
  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  selectedFile.hidden = false;
  separationAction.hidden = false;
  separateAudioButton.disabled = false;
  setStatus("Ready to convert · Audio stays on this device");
  bpmAnalysisPromise = estimateBpm(file);
}

function updatePlaybackPosition() {
  const master = stemPlayers[0]?.player;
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
  icon.textContent = "♫";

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
  player.playbackRate = playbackRate;
  watchMetronomePlayer(player);
  const entry = { player, stem, muted: false, gain: 1 };
  player.volume = masterGain * entry.gain;
  stemPlayers.push(entry);
  void routePlayerToOutput(player, selectedAudioOutputDeviceId).catch((error) => {
    setAudioDeviceStatus(`Unable to route ${stem.name} to the selected output. ${getAudioDeviceError(error)}`, true);
  });

  const muteButton = document.createElement("button");
  muteButton.className = "mute-stem";
  muteButton.type = "button";
  muteButton.textContent = "Mute";
  muteButton.setAttribute("aria-label", `Mute ${stem.name}`);
  muteButton.setAttribute("aria-pressed", "false");
  muteButton.addEventListener("click", () => {
    void flushPracticeMetrics();
    entry.muted = !entry.muted;
    player.muted = entry.muted;
    muteButton.textContent = entry.muted ? "Unmute" : "Mute";
    muteButton.setAttribute("aria-label", `${entry.muted ? "Unmute" : "Mute"} ${stem.name}`);
    muteButton.setAttribute("aria-pressed", String(entry.muted));
    card.classList.toggle("is-muted", entry.muted);
  });

  const volumeControl = document.createElement("label");
  volumeControl.className = "stem-volume-control";
  const volumeLabel = document.createElement("span");
  volumeLabel.textContent = "Volume";
  const volumeValue = document.createElement("output");
  volumeValue.textContent = "100%";
  const volumeSlider = document.createElement("input");
  volumeSlider.type = "range";
  volumeSlider.min = "0";
  volumeSlider.max = "1";
  volumeSlider.step = "0.01";
  volumeSlider.value = "1";
  volumeSlider.setAttribute("aria-label", `${stem.name} volume`);
  volumeSlider.addEventListener("input", () => {
    void flushPracticeMetrics();
    entry.gain = Number(volumeSlider.value);
    player.volume = masterGain * entry.gain;
    volumeValue.textContent = `${Math.round(entry.gain * 100)}%`;
  });
  entry.volumeSlider = volumeSlider;
  entry.volumeValue = volumeValue;
  volumeControl.append(volumeLabel, volumeValue, volumeSlider);

  card.append(icon, info, volumeControl, muteButton);
  return { card, player: entry };
}

function displayTrack(track, statusMessageText, tempoError = null) {
  stopMetronome();
  clearStems();
  currentTrackId = track.id;
  currentTrackName = track.name;
  currentBpm = Number.isFinite(track.bpm) && track.bpm >= 40 && track.bpm <= 240
    ? track.bpm
    : 120;
  currentBeatTimes = Array.isArray(track.beatTimes) && track.beatTimes.length >= 2
    ? track.beatTimes
    : [];
  practiceMetronomeAdjustment = 0;
  setPlaybackRate(1);
  practiceTrackName.textContent = track.sourceName || track.name;
  audioPreview.src = track.sourceUrl;
  audioPreview.hidden = false;
  audioPreview.load();
  originalBpmMessage.textContent = Number.isFinite(track.bpm)
    ? `Estimated original tempo: ${Number(track.bpm.toFixed(1))} BPM.`
      + (currentBeatTimes.length >= 2
        ? " Metronome uses the analyzed beat grid."
        : " Beat-grid tracking is unavailable; metronome uses a fixed tempo.")
    : `${tempoError ? `Tempo estimate failed: ${tempoError}. ` : "Original tempo could not be estimated. "}`
      + "Metronome and tempo display use 120 BPM.";
  practiceStatus.textContent = statusMessageText;
  practiceStatus.classList.remove("is-error");
  practiceAudioCard.hidden = false;
  updatePracticeMetronomeTempo();
  practiceEmpty.hidden = true;
  practiceTab.setAttribute("aria-disabled", "false");
  practiceTabStatus.hidden = true;

  for (const stem of track.stems) {
    const { card, player: entry } = makeStemCard(stem);
    entry.player.addEventListener("loadedmetadata", updatePlaybackPosition, { once: true });
    entry.player.addEventListener("timeupdate", () => {
      if (entry === stemPlayers[0]) {
        updatePlaybackPosition();
      }
    });
    entry.player.addEventListener("ended", () => {
      if (entry === stemPlayers[0]) {
        for (const { player } of stemPlayers) {
          player.currentTime = 0;
        }
        pauseStemPlayers();
        playbackSeek.value = "0";
        playbackTime.textContent = "0:00";
      }
    });
    stemsList.append(card, entry.player);
  }

  if (stemPlayers.length > 0) {
    stemsPanel.hidden = false;
    stemCount.textContent = `${stemPlayers.length} STEMS`;
    playStemsButton.disabled = false;
    playbackSeek.disabled = false;
  }
}

async function chooseAudioFile() {
  if (!window.musicTrainer) {
    return;
  }
  try {
    const file = await window.musicTrainer.selectAudioFile();
    if (!file) {
      return;
    }
    selectFile(file);
    setSeparationStatus("Checking your local library for a matching audio file.");
    try {
      const duplicate = await window.musicTrainer.checkAudioDuplicate(file.id);
      setSeparationStatus(duplicate
        ? `"${duplicate.name}" is already saved in your Library. Practice the saved copy there, or continue converting this file.`
        : "No matching audio was found in your Library. The file is ready to convert.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "The duplicate check failed.";
      setSeparationStatus(`Unable to check for duplicates. You can still convert this file. ${message}`, true);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    setStatus(`Unable to open audio file. ${message}`, true);
  }
}

chooseAudioButton.addEventListener("click", chooseAudioFile);

async function showConversionDialog(file) {
  const [metadata, library] = await Promise.all([
    window.musicTrainer.getAudioMetadata(file.id),
    window.musicTrainer.getLibrary(),
  ]);
  conversionTitle.value = metadata.title || file.name.replace(/\.[^.]+$/, "");
  conversionArtist.value = metadata.artist;
  conversionAlbum.value = metadata.album;
  conversionGenre.value = metadata.genre;
  conversionLocation.value = library.directory;
  conversionSave.checked = true;
  conversionDialogStatus.textContent = "";
  conversionDialogStatus.classList.remove("is-error");
  updateSaveOption();

  return new Promise((resolve) => {
    let settled = false;
    const cancelButton = document.querySelector("#cancel-conversion");
    const cleanup = () => {
      conversionForm.removeEventListener("submit", submitHandler);
      conversionDialog.removeEventListener("close", closeHandler);
      cancelButton.removeEventListener("click", cancelHandler);
    };
    const closeHandler = () => {
      if (!settled) {
        settled = true;
        cleanup();
        resolve(null);
      }
    };
    const submitHandler = (event) => {
      event.preventDefault();
      if (conversionSave.checked && !conversionLocation.value) {
        conversionDialogStatus.textContent = "Choose a local folder or turn off saving.";
        conversionDialogStatus.classList.add("is-error");
        return;
      }
      const result = {
        title: conversionTitle.value.trim(),
        artist: conversionArtist.value.trim(),
        album: conversionAlbum.value.trim(),
        genre: conversionGenre.value.trim(),
        save: conversionSave.checked,
        directory: conversionSave.checked ? conversionLocation.value : "",
      };
      settled = true;
      cleanup();
      resolve(result);
      conversionDialog.close();
    };
    const cancelHandler = () => conversionDialog.close();
    conversionForm.addEventListener("submit", submitHandler);
    conversionDialog.addEventListener("close", closeHandler, { once: true });
    cancelButton.addEventListener("click", cancelHandler);
    conversionDialog.showModal();
  });
}

function updateSaveOption() {
  const folderButton = document.querySelector("#choose-conversion-folder");
  conversionLocation.disabled = !conversionSave.checked;
  folderButton.disabled = !conversionSave.checked;
  if (!conversionSave.checked) {
    conversionDialogStatus.textContent = "Temporary stems will be removed when the app closes.";
    conversionDialogStatus.classList.remove("is-error");
  } else if (conversionDialogStatus.textContent === "Temporary stems will be removed when the app closes.") {
    conversionDialogStatus.textContent = "";
  }
}

document.querySelector("#choose-conversion-folder").addEventListener("click", async () => {
  try {
    const directory = await window.musicTrainer.chooseSaveFolder();
    if (directory) {
      conversionLocation.value = directory;
      conversionDialogStatus.textContent = "";
      conversionDialogStatus.classList.remove("is-error");
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to choose the save folder.";
    conversionDialogStatus.textContent = message;
    conversionDialogStatus.classList.add("is-error");
  }
});

conversionSave.addEventListener("change", () => {
  updateSaveOption();
});

async function runSeparation() {
  if (!window.musicTrainer || !selectedAudio) {
    return;
  }

  separateAudioButton.disabled = true;
  removeFileButton.disabled = true;
  chooseAudioButton.disabled = true;
  separationProgress.hidden = true;
  separationProgress.value = 0;

  try {
    const conversion = await showConversionDialog(selectedAudio);
    if (!conversion) {
      setSeparationStatus("Conversion cancelled. No files were written.");
      return;
    }
    separationProgress.hidden = false;
    setSeparationStatus("Analyzing tempo locally before conversion.");
    const tempo = await bpmAnalysisPromise;
    const track = await window.musicTrainer.separateAudioFile(selectedAudio.id, {
      ...conversion,
      bpm: tempo.bpm,
      beatTimes: tempo.beatTimes,
    });
    if (!track) {
      setSeparationStatus("Conversion cancelled. No files were written.");
      return;
    }

    if (track.isDuplicate) {
      clearConvertedSelection();
      await refreshLibrary();
      activateTab("library", false);
      setLibraryStatus(`DUPLICATE DETECTED — kept the saved copy of "${track.name}".`);
      return;
    }

    const message = track.temporary
      ? "Temporary stems are ready. They will be removed when the app closes."
      : track.replacedDuplicate
        ? "The duplicate library copy was replaced. Your practice session is ready."
        : "The original audio and stems were saved. Your practice session is ready.";
    displayTrack(track, message, tempo.error);
    clearConvertedSelection();
    activateTab("practice");
    if (!track.temporary) {
      await refreshLibrary();
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    setSeparationStatus(message, true);
  } finally {
    separateAudioButton.disabled = false;
    removeFileButton.disabled = false;
    chooseAudioButton.disabled = false;
  }
}

separateAudioButton.addEventListener("click", runSeparation);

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

  const isPlaying = stemPlayers.some(({ player }) => !player.paused);
  if (isPlaying) {
    pauseStemPlayers();
    return;
  }

  const masterTime = stemPlayers[0].player.currentTime;
  try {
    audioPreview.pause();
    await Promise.all(stemPlayers.map(({ player }) => (
      routePlayerToOutput(player, selectedAudioOutputDeviceId)
    )));
    await Promise.all(stemPlayers.map(({ player }) => {
      player.currentTime = masterTime;
      return player.play();
    }));
    playStemsButton.textContent = "Pause stems";
    playStemsButton.setAttribute("aria-label", "Pause all stems");
    startPracticeTimer();
  } catch (error) {
    pauseStemPlayers();
    const message = error instanceof Error ? error.message : "An unexpected playback error occurred.";
    practiceStatus.textContent = `Unable to play the stems. ${message}`;
    practiceStatus.classList.add("is-error");
  }
});

playbackSeek.addEventListener("input", () => {
  const master = stemPlayers[0]?.player;
  if (!master || !Number.isFinite(master.duration)) {
    return;
  }
  const seekTime = (Number(playbackSeek.value) / 1000) * master.duration;
  for (const { player } of stemPlayers) {
    player.currentTime = seekTime;
  }
  updatePlaybackPosition();
});

masterVolume.addEventListener("input", () => {
  void flushPracticeMetrics();
  masterGain = Number(masterVolume.value);
  document.querySelector("#master-volume-value").textContent = `${Math.round(masterGain * 100)}%`;
  for (const { player, gain } of stemPlayers) {
    player.volume = masterGain * gain;
  }
});

matchStemsToMasterButton.addEventListener("click", () => {
  if (stemPlayers.length === 0) {
    return;
  }
  void flushPracticeMetrics();
  for (const entry of stemPlayers) {
    entry.gain = masterGain;
    entry.volumeSlider.value = String(masterGain);
    entry.volumeValue.textContent = `${Math.round(masterGain * 100)}%`;
    entry.player.volume = masterGain * entry.gain;
  }
});

function setPlaybackSpeed(value) {
  setPlaybackRate(value);
}

document.querySelector("#speed-down").addEventListener("click", () => {
  setPlaybackSpeed(playbackRate - 0.05);
});
document.querySelector("#speed-up").addEventListener("click", () => {
  setPlaybackSpeed(playbackRate + 0.05);
});
document.querySelector("#speed-reset").addEventListener("click", () => setPlaybackSpeed(1));

function adjustPracticeMetronomeTempo(amount) {
  const targetBpm = Math.max(40, Math.min(240, getPracticeMetronomeBpm() + amount));
  practiceMetronomeAdjustment = targetBpm - getPlaybackBpm();
  updatePracticeMetronomeTempo();
}

practiceMetronomeDown.addEventListener("click", () => adjustPracticeMetronomeTempo(-1));
practiceMetronomeUp.addEventListener("click", () => adjustPracticeMetronomeTempo(1));

function playMetronomeTone(beat, startTime) {
  if (!metronomeContext || Number(metronomeVolume.value) <= 0) {
    return;
  }
  const oscillator = metronomeContext.createOscillator();
  const gain = metronomeContext.createGain();
  const tone = { startTime, gain };
  scheduledMetronomeTones.add(tone);
  oscillator.frequency.value = beat % 4 === 0 ? 1100 : 780;
  gain.gain.setValueAtTime(Number(metronomeVolume.value), startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.06);
  oscillator.connect(gain);
  gain.connect(metronomeContext.destination);
  oscillator.onended = () => scheduledMetronomeTones.delete(tone);
  oscillator.start(startTime);
  oscillator.stop(startTime + 0.07);
}

function scheduleMetronomeTicks() {
  if (!metronomeContext) {
    return;
  }
  while (nextMetronomeTick < metronomeContext.currentTime + 0.12) {
    playMetronomeTone(metronomeBeat, nextMetronomeTick);
    const bpm = metronomeMode === "tools" ? standaloneMetronomeBpm : getPracticeMetronomeBpm();
    nextMetronomeTick += 60 / bpm;
    metronomeBeat += 1;
  }
}

function getPlayingAudioPlayer() {
  if (!audioPreview.paused && !audioPreview.ended) {
    return audioPreview;
  }
  return stemPlayers.find(({ player }) => !player.paused && !player.ended)?.player;
}

function getLastBeatIndexAtOrBefore(mediaTime, beatDuration, beatTimes = practiceBeatTimes) {
  if (beatTimes.length === 0) {
    return Math.floor(mediaTime / beatDuration);
  }
  let low = 0;
  let high = beatTimes.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (beatTimes[middle] <= mediaTime) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return low - 1;
}

function getLastCompletedMetronomeBeat(currentTime, beatDuration) {
  if (practiceBeatTimes.length > 0) {
    return getLastBeatIndexAtOrBefore(currentTime + 0.000001, beatDuration, practiceBeatTimes);
  }
  if (currentTime < 0.1) {
    return -1;
  }
  return Math.ceil(currentTime / beatDuration - 0.000001) - 1;
}

function getPracticeMetronomeBeatTime(beat, beatDuration) {
  if (practiceBeatTimes[beat] !== undefined) {
    return practiceBeatTimes[beat];
  }
  if (practiceBeatTimes.length > 0) {
    const lastBeat = practiceBeatTimes.length - 1;
    return practiceBeatTimes[lastBeat] + (beat - lastBeat) * beatDuration;
  }
  return beat * beatDuration;
}

function schedulePlaybackSyncedMetronome() {
  metronomeFrame = undefined;
  if (!metronomeEnabled || !metronomeFollowingPlayback || !metronomeContext) {
    return;
  }
  const player = getPlayingAudioPlayer();
  if (!player) {
    updateMetronomePlaybackMode();
    return;
  }
  if (player !== metronomeSyncPlayer) {
    metronomeSyncPlayer = player;
    const beatDuration = getPracticeMetronomeBeatDuration();
    lastSyncedMetronomeBeat = getLastCompletedMetronomeBeat(player.currentTime, beatDuration);
    silenceFutureMetronomeTones();
  }

  const beatDuration = getPracticeMetronomeBeatDuration();
  const rate = player.playbackRate || 1;
  const lookahead = 0.04;
  const lastBeatToSchedule = getLastBeatIndexAtOrBefore(
    player.currentTime + rate * lookahead,
    beatDuration,
    practiceBeatTimes,
  );
  while (lastSyncedMetronomeBeat < lastBeatToSchedule) {
    const beat = lastSyncedMetronomeBeat + 1;
    const beatTime = getPracticeMetronomeBeatTime(beat, beatDuration);
    const mediaSecondsUntilBeat = beatTime - player.currentTime;
    const secondsUntilBeat = mediaSecondsUntilBeat / rate;
    if (secondsUntilBeat >= -0.05) {
      playMetronomeTone(
        beat,
        metronomeContext.currentTime + Math.max(0, secondsUntilBeat),
      );
    }
    lastSyncedMetronomeBeat = beat;
  }
  metronomeFrame = requestAnimationFrame(schedulePlaybackSyncedMetronome);
}

function updateMetronomePlaybackMode() {
  if (!metronomeEnabled || !metronomeContext) {
    updateMetronomeButtons();
    return;
  }
  if (metronomeMode === "tools") {
    metronomeFollowingPlayback = false;
    metronomeSyncPlayer = undefined;
    if (!metronomeTimer) {
      nextMetronomeTick = metronomeContext.currentTime + 0.05;
      scheduleMetronomeTicks();
      metronomeTimer = setInterval(scheduleMetronomeTicks, 25);
    }
    updateMetronomeButtons();
    return;
  }
  const player = getPlayingAudioPlayer();
  if (player) {
    if (!metronomeFollowingPlayback || metronomeSyncPlayer !== player) {
      metronomeFollowingPlayback = true;
      if (metronomeTimer) {
        clearInterval(metronomeTimer);
        metronomeTimer = undefined;
      }
      if (metronomeFrame !== undefined) {
        cancelAnimationFrame(metronomeFrame);
        metronomeFrame = undefined;
      }
      metronomeSyncPlayer = player;
      const beatDuration = 60 / currentBpm;
      lastSyncedMetronomeBeat = getLastCompletedMetronomeBeat(player.currentTime, beatDuration);
      silenceFutureMetronomeTones();
    }
    if (metronomeFrame === undefined) {
      metronomeFrame = requestAnimationFrame(schedulePlaybackSyncedMetronome);
    }
    updateMetronomeButtons();
    return;
  }

  if (metronomeFollowingPlayback) {
    if (metronomeFrame !== undefined) {
      cancelAnimationFrame(metronomeFrame);
      metronomeFrame = undefined;
    }
    silenceFutureMetronomeTones();
    updateMetronomeButtons();
    return;
  }
  updateMetronomeButtons();
}

function handleAudioPlaybackChange(event) {
  updateMetronomeButtons();
  if (!metronomeEnabled) {
    return;
  }
  const player = event.currentTarget;
  if ((event.type === "seeking" || event.type === "seeked")
      && player === metronomeSyncPlayer) {
    silenceFutureMetronomeTones();
  }
  if (event.type === "seeked" && player === metronomeSyncPlayer) {
    lastSyncedMetronomeBeat = getLastCompletedMetronomeBeat(
      player.currentTime,
      getPracticeMetronomeBeatDuration(),
    );
  } else if (event.type === "ratechange") {
    silenceFutureMetronomeTones();
  }
  updateMetronomePlaybackMode();
}

function watchMetronomePlayer(player) {
  for (const event of ["play", "pause", "seeking", "seeked", "ratechange", "ended"]) {
    player.addEventListener(event, handleAudioPlaybackChange);
  }
}

async function enableMetronome(mode) {
  if (metronomeEnabled) {
    stopMetronome();
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("This device does not support the metronome audio engine.");
  }
  metronomeContext ||= new AudioContextClass();
  if (selectedAudioOutputDeviceId) {
    if (typeof metronomeContext.setSinkId !== "function") {
      throw new Error("This Electron audio engine cannot route the metronome to the selected output.");
    }
    await metronomeContext.setSinkId(selectedAudioOutputDeviceId);
  }
  await metronomeContext.resume();
  metronomeEnabled = true;
  metronomeMode = mode;
  metronomeBeat = 0;
  metronomeFollowingPlayback = false;
  metronomeSyncPlayer = undefined;
  lastSyncedMetronomeBeat = -1;
  updateMetronomePlaybackMode();
}

metronomeToggle.addEventListener("click", async () => {
  if (metronomeEnabled && metronomeMode === "practice") {
    stopMetronome();
    practiceStatus.textContent = "Practice metronome stopped.";
    practiceStatus.classList.remove("is-error");
    return;
  }
  if (!getPlayingAudioPlayer()) {
    practiceStatus.textContent = "Start the original or stems before enabling the Practice metronome. Use the standalone metronome in Tools without a song.";
    practiceStatus.classList.add("is-error");
    updateMetronomeButtons();
    return;
  }
  try {
    await enableMetronome("practice");
    practiceStatus.textContent = "Metronome follows the playing audio.";
    practiceStatus.classList.remove("is-error");
  } catch (error) {
    stopMetronome();
    const message = error instanceof Error ? error.message : "Unable to start the metronome.";
    practiceStatus.textContent = message;
    practiceStatus.classList.add("is-error");
  }
});

function updateMetronomeVolume(source) {
  const volume = Number(source.value);
  metronomeVolume.value = String(volume);
  toolsMetronomeVolume.value = String(volume);
  document.querySelector("#metronome-volume-value").textContent = `${Math.round(volume * 100)}%`;
  document.querySelector("#tools-metronome-volume-value").textContent = `${Math.round(volume * 100)}%`;
}

metronomeVolume.addEventListener("input", () => updateMetronomeVolume(metronomeVolume));
toolsMetronomeVolume.addEventListener("input", () => updateMetronomeVolume(toolsMetronomeVolume));

toolsMetronomeBpm.addEventListener("change", () => {
  if (!toolsMetronomeBpm.checkValidity()) {
    toolsMetronomeBpm.value = String(standaloneMetronomeBpm);
    toolsMetronomeStatus.textContent = "Choose a tempo between 40 and 240 BPM.";
    toolsMetronomeStatus.classList.add("is-error");
    return;
  }
  standaloneMetronomeBpm = Number(toolsMetronomeBpm.value);
  toolsMetronomeStatus.textContent = metronomeEnabled && metronomeMode === "tools"
    ? `Running independently at ${standaloneMetronomeBpm} BPM.`
    : "";
  toolsMetronomeStatus.classList.remove("is-error");
  if (metronomeEnabled && metronomeMode === "tools") {
    if (metronomeTimer) {
      clearInterval(metronomeTimer);
      metronomeTimer = undefined;
    }
    silenceFutureMetronomeTones();
    metronomeBeat = 0;
    nextMetronomeTick = metronomeContext.currentTime + 0.05;
    updateMetronomePlaybackMode();
  }
});

toolsMetronomeToggle.addEventListener("click", async () => {
  if (metronomeEnabled && metronomeMode === "tools") {
    stopMetronome();
    toolsMetronomeStatus.textContent = "Standalone metronome stopped.";
    toolsMetronomeStatus.classList.remove("is-error");
    return;
  }
  if (!toolsMetronomeBpm.checkValidity()) {
    toolsMetronomeStatus.textContent = "Choose a tempo between 40 and 240 BPM.";
    toolsMetronomeStatus.classList.add("is-error");
    return;
  }
  standaloneMetronomeBpm = Number(toolsMetronomeBpm.value);
  try {
    await enableMetronome("tools");
    toolsMetronomeStatus.textContent = `Running independently at ${standaloneMetronomeBpm} BPM.`;
    toolsMetronomeStatus.classList.remove("is-error");
  } catch (error) {
    stopMetronome();
    const message = error instanceof Error ? error.message : "Unable to start the metronome.";
    toolsMetronomeStatus.textContent = message;
    toolsMetronomeStatus.classList.add("is-error");
  }
});

audioPreview.addEventListener("error", () => {
  practiceStatus.textContent = "The original audio could not be played by this device.";
  practiceStatus.classList.add("is-error");
});
audioPreview.addEventListener("play", () => {
  if (stemPlayers.some(({ player }) => !player.paused)) {
    pauseStemPlayers();
  }
});
watchMetronomePlayer(audioPreview);

function renderLibrary(tracks) {
  libraryList.replaceChildren();
  if (tracks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "library-empty";
    empty.textContent = "No saved songs yet. Convert a song to add it here.";
    libraryList.append(empty);
    return;
  }
  for (const track of tracks) {
    const item = document.createElement("article");
    item.className = "library-track";
    const info = document.createElement("div");
    info.className = "library-track-info";
    const title = document.createElement("h3");
    title.className = "library-track-title";
    title.textContent = track.name;
    const meta = document.createElement("p");
    meta.className = "library-track-meta";
    const savedDate = new Date(track.createdAt).toLocaleDateString();
    const details = [track.artist, track.album, track.genre].filter(Boolean);
    meta.textContent = [
      track.sourceName,
      ...details,
      `${track.stems.length} stems`,
      `${track.bpm || "BPM unavailable"}`,
      `Saved ${savedDate}`,
    ].join(" · ");
    info.append(title, meta);

    const practice = document.createElement("button");
    practice.className = "secondary-button";
    practice.type = "button";
    practice.textContent = "Practice stems";
    practice.addEventListener("click", async () => {
      practice.disabled = true;
      const practiceTabWasDisabled = practiceTab.getAttribute("aria-disabled") === "true";
      practiceTab.setAttribute("aria-disabled", "false");
      activateTab("practice");
      if (practiceAudioCard.hidden) {
        practiceEmpty.textContent = `Loading ${track.name} from your library...`;
      } else {
        practiceStatus.textContent = `Loading ${track.name} from your library...`;
        practiceStatus.classList.remove("is-error");
      }
      try {
        const trackToPractice = await window.musicTrainer.loadLibraryTrack(track.id);
        clearSelection();
        displayTrack(trackToPractice, `Loaded ${track.name} from your local library.`);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load this saved track.";
        if (practiceTabWasDisabled) {
          practiceTab.setAttribute("aria-disabled", "true");
          practiceEmpty.textContent = practiceEmptyMessage;
        }
        activateTab("library", false);
        setLibraryStatus(message, true);
      } finally {
        practice.disabled = false;
      }
    });
    item.append(info, practice);
    libraryList.append(item);
  }
}

async function refreshLibrary() {
  if (!window.musicTrainer) {
    return;
  }
  try {
    const library = await window.musicTrainer.getLibrary();
    libraryPath.textContent = library.directory;
    renderLibrary(library.tracks);
    setLibraryStatus("");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to read the local library.";
    setLibraryStatus(message, true);
  }
}

document.querySelector("#change-library-folder").addEventListener("click", async () => {
  try {
    const library = await window.musicTrainer.chooseLibraryFolder();
    libraryPath.textContent = library.directory;
    renderLibrary(library.tracks);
    setLibraryStatus("Default folder updated. Files already saved remain where they are.");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to change the library folder.";
    setLibraryStatus(message, true);
  }
});

document.querySelector("#open-library-folder").addEventListener("click", async () => {
  try {
    await window.musicTrainer.openLibraryFolder();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to open the library folder.";
    setLibraryStatus(message, true);
  }
});

document.querySelector("#refresh-library").addEventListener("click", refreshLibrary);

function getReportRange(period) {
  const now = new Date();
  if (period === "week") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - weekday);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      start: dateKey(start),
      end: dateKey(end),
      label: `${start.toLocaleDateString()} – ${end.toLocaleDateString()}`,
    };
  }
  if (period === "month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      start: dateKey(start),
      end: dateKey(end),
      label: now.toLocaleDateString(undefined, { month: "long", year: "numeric" }),
    };
  }
  const start = new Date(now.getFullYear(), 0, 1);
  const end = new Date(now.getFullYear(), 11, 31);
  return { start: dateKey(start), end: dateKey(end), label: String(now.getFullYear()) };
}

function collectReport(data, period) {
  const range = getReportRange(period);
  const stems = new Map();
  const tracks = new Map();
  for (const [dayKey, day] of Object.entries(data.days || {})) {
    if (dayKey < range.start || dayKey > range.end) {
      continue;
    }
    for (const [trackId, track] of Object.entries(day.tracks || {})) {
      const trackTotals = tracks.get(trackId) || {
        id: trackId,
        name: track.name,
        seconds: 0,
        stems: new Map(),
      };
      let dailyTrackSeconds = 0;
      for (const [stemId, value] of Object.entries(track.stems || {})) {
        const totals = stems.get(stemId) || {
          id: stemId,
          name: stemId.charAt(0).toUpperCase() + stemId.slice(1),
          playedSeconds: 0,
          mutedSeconds: 0,
        };
        const playedSeconds = value.playedSeconds || 0;
        const mutedSeconds = value.mutedSeconds || 0;
        totals.playedSeconds += playedSeconds;
        totals.mutedSeconds += mutedSeconds;
        stems.set(stemId, totals);

        const trackStem = trackTotals.stems.get(stemId) || {
          id: stemId,
          name: totals.name,
          playedSeconds: 0,
          mutedSeconds: 0,
        };
        trackStem.playedSeconds += playedSeconds;
        trackStem.mutedSeconds += mutedSeconds;
        trackTotals.stems.set(stemId, trackStem);
        dailyTrackSeconds = Math.max(dailyTrackSeconds, playedSeconds + mutedSeconds);
      }
      trackTotals.name = track.name;
      trackTotals.seconds += dailyTrackSeconds;
      tracks.set(trackId, trackTotals);
    }
  }
  const trackReports = [...tracks.values()]
    .map((track) => ({ ...track, stems: [...track.stems.values()] }))
    .sort((left, right) => right.seconds - left.seconds);
  return {
    ...range,
    stems: [...stems.values()],
    tracks: trackReports,
    totalSeconds: trackReports.reduce((sum, track) => sum + track.seconds, 0),
  };
}

function renderDashboard(data) {
  const week = collectReport(data, "week");
  const month = collectReport(data, "month");
  const year = collectReport(data, "year");
  const focusStem = year.stems.find((stem) => stem.id === activeInstrument);
  const topSong = year.tracks[0];
  const topStem = [...year.stems]
    .sort((left, right) => (right.playedSeconds + right.mutedSeconds)
      - (left.playedSeconds + left.mutedSeconds))[0];
  const audibleSeconds = year.stems.reduce((sum, stem) => sum + stem.playedSeconds, 0);
  const mutedSeconds = year.stems.reduce((sum, stem) => sum + stem.mutedSeconds, 0);
  const totalStemSeconds = audibleSeconds + mutedSeconds;
  const playedPercent = totalStemSeconds > 0
    ? Math.round((audibleSeconds / totalStemSeconds) * 100)
    : 0;
  const songCount = new Set(year.tracks.map((track) => track.id)).size;
  const latestPractice = Object.keys(data.days || {})
    .filter((day) => Object.keys(data.days[day].tracks || {}).length > 0)
    .sort()
    .pop();
  const values = {
    week: { value: formatPracticeTime(week.totalSeconds), detail: week.label },
    month: { value: formatPracticeTime(month.totalSeconds), detail: month.label },
    year: { value: formatPracticeTime(year.totalSeconds), detail: year.label },
    focus: {
      value: formatPracticeTime(focusStem ? focusStem.playedSeconds + focusStem.mutedSeconds : 0),
      detail: `${instrumentNames[activeInstrument]} stem · this year`,
    },
    "top-song": {
      value: topSong?.name || "No practice yet",
      detail: topSong ? formatPracticeTime(topSong.seconds) : "This year",
    },
    "top-stem": {
      value: topStem?.name || "No practice yet",
      detail: topStem
        ? formatPracticeTime(topStem.playedSeconds + topStem.mutedSeconds)
        : "This year",
    },
    "audible-muted": {
      value: totalStemSeconds > 0 ? `${formatPracticeTime(audibleSeconds)} audible` : "No practice yet",
      detail: totalStemSeconds > 0 ? `${formatPracticeTime(mutedSeconds)} muted` : "This year",
      chart: totalStemSeconds > 0,
      playedPercent,
    },
    songs: { value: String(songCount), detail: "different songs · this year" },
    recent: {
      value: latestPractice ? new Date(`${latestPractice}T00:00:00`).toLocaleDateString() : "No practice yet",
      detail: "Most recent practice day",
    },
  };

  dashboardGrid.replaceChildren();
  for (const module of dashboardModules) {
    if (!visibleDashboardModules.includes(module.id)) {
      continue;
    }
    const dataForModule = values[module.id];
    const card = document.createElement("article");
    card.className = "dashboard-module";
    const title = document.createElement("h3");
    title.textContent = module.title;
    const value = document.createElement("strong");
    value.className = "dashboard-module-value";
    value.textContent = dataForModule.value;
    const detail = document.createElement("p");
    detail.className = "dashboard-module-detail";
    detail.textContent = dataForModule.detail;
    card.append(title, value, detail);

    if (dataForModule.chart) {
      const chart = document.createElement("div");
      chart.className = "dashboard-balance-chart";
      chart.setAttribute("role", "img");
      chart.setAttribute("aria-label", `${dataForModule.playedPercent}% audible, ${100 - dataForModule.playedPercent}% muted`);
      const audible = document.createElement("span");
      audible.className = "dashboard-balance-audible";
      audible.style.width = `${dataForModule.playedPercent}%`;
      const muted = document.createElement("span");
      muted.className = "dashboard-balance-muted";
      muted.style.width = `${100 - dataForModule.playedPercent}%`;
      chart.append(audible, muted);
      card.append(chart);
    }
    dashboardGrid.append(card);
  }
}

async function refreshDashboard() {
  if (!window.musicTrainer) {
    return;
  }
  try {
    const data = await window.musicTrainer.getPracticeMetrics(activeInstrument);
    renderDashboard(data);
    dashboardInstrument.textContent = `Progress and reports are scoped to ${instrumentNames[activeInstrument]}.`;
    dashboardStatus.textContent = "";
    dashboardStatus.classList.remove("is-error");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load your dashboard.";
    dashboardStatus.textContent = message;
    dashboardStatus.classList.add("is-error");
  }
}

function showInstrumentDialog(fromStartup = false) {
  instrumentChoice.value = activeInstrument;
  instrumentStatus.textContent = fromStartup && !defaultInstrument
    ? "Choose an instrument for this session. You can make it your default after confirming."
    : "";
  instrumentStatus.classList.remove("is-error");
  instrumentDialog.showModal();
}

function askWhetherToSetDefaultInstrument(instrument) {
  defaultInstrumentQuestion.textContent = `Make ${instrumentNames[instrument]} your default instrument at startup?`;
  return new Promise((resolve) => {
    defaultInstrumentDialog.addEventListener("close", () => {
      resolve(defaultInstrumentDialog.returnValue === "yes");
    }, { once: true });
    defaultInstrumentDialog.showModal();
  });
}

async function saveInstrumentSelection(instrument, makeDefault) {
  try {
    await flushPracticeMetrics();
    const preferences = await window.musicTrainer.saveAppPreferences({
      activeInstrument: instrument,
      defaultInstrument: makeDefault ? instrument : defaultInstrument ?? null,
    });
    activeInstrument = preferences.activeInstrument;
    defaultInstrument = preferences.defaultInstrument;
    updatePracticeInstrument();
    await refreshDashboard();
    if (!document.querySelector("#panel-metrics").hidden) {
      await refreshMetrics();
    }
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save the instrument selection.";
    instrumentStatus.textContent = message;
    instrumentStatus.classList.add("is-error");
    welcomeStatus.textContent = message;
    welcomeStatus.classList.add("is-error");
    return false;
  }
}

welcomeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const instrument = welcomeInstrument.value;
  try {
    const preferences = await window.musicTrainer.saveAppPreferences({
      onboardingComplete: true,
      activeInstrument: instrument,
      defaultInstrument: welcomeDefaultInstrument.checked ? instrument : null,
    });
    activeInstrument = preferences.activeInstrument;
    defaultInstrument = preferences.defaultInstrument;
    updatePracticeInstrument();
    visibleDashboardModules = preferences.dashboardModules;
    welcomeDialog.close();
    await refreshDashboard();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save your welcome preferences.";
    welcomeStatus.textContent = message;
    welcomeStatus.classList.add("is-error");
  }
});

instrumentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const instrument = instrumentChoice.value;
  const shouldAskForDefault = instrument !== activeInstrument || !defaultInstrument;
  const makeDefault = shouldAskForDefault
    ? await askWhetherToSetDefaultInstrument(instrument)
    : false;
  if (await saveInstrumentSelection(instrument, makeDefault)) {
    instrumentDialog.close();
  }
});

document.querySelector("#change-instrument").addEventListener("click", () => {
  showInstrumentDialog();
});

function showDashboardDialog() {
  dashboardChoices.replaceChildren();
  dashboardConfigStatus.textContent = "";
  dashboardConfigStatus.classList.remove("is-error");
  for (const module of dashboardModules) {
    const label = document.createElement("label");
    label.className = "dashboard-choice";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = module.id;
    checkbox.checked = visibleDashboardModules.includes(module.id);
    const text = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = module.title;
    const description = document.createElement("small");
    description.textContent = module.description;
    text.append(name, description);
    label.append(checkbox, text);
    dashboardChoices.append(label);
  }
  dashboardDialog.showModal();
}

document.querySelector("#customize-dashboard").addEventListener("click", showDashboardDialog);
selectAllDashboardButton.addEventListener("click", () => {
  for (const checkbox of dashboardChoices.querySelectorAll("input[type='checkbox']")) {
    checkbox.checked = true;
  }
});
document.querySelector("#cancel-dashboard").addEventListener("click", () => dashboardDialog.close());
dashboardForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const selectedModules = [...dashboardChoices.querySelectorAll("input:checked")]
    .map((checkbox) => checkbox.value);
  if (selectedModules.length === 0) {
    dashboardConfigStatus.textContent = "Select at least one dashboard module.";
    dashboardConfigStatus.classList.add("is-error");
    return;
  }
  try {
    const preferences = await window.musicTrainer.saveAppPreferences({
      dashboardModules: selectedModules,
    });
    visibleDashboardModules = preferences.dashboardModules;
    dashboardDialog.close();
    const data = await window.musicTrainer.getPracticeMetrics(activeInstrument);
    renderDashboard(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save dashboard settings.";
    dashboardConfigStatus.textContent = message;
    dashboardConfigStatus.classList.add("is-error");
  }
});

document.querySelector("#send-feedback").addEventListener("click", () => {
  feedbackForm.reset();
  feedbackDialogStatus.textContent = "";
  feedbackDialogStatus.classList.remove("is-error");
  feedbackDialog.showModal();
});

document.querySelector("#cancel-feedback").addEventListener("click", () => {
  feedbackDialog.close();
});

feedbackForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = feedbackForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    await window.musicTrainer.openFeedbackDraft({
      category: feedbackCategory.value,
      subject: feedbackSubject.value,
      message: feedbackMessage.value,
    });
    feedbackDialog.close();
    feedbackStatus.textContent = "Your email draft is open. Review it and send it from your mail app.";
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to open the feedback email draft.";
    feedbackDialogStatus.textContent = message;
    feedbackDialogStatus.classList.add("is-error");
  } finally {
    submitButton.disabled = false;
  }
});

async function initializeAppPreferences() {
  try {
    const preferences = await window.musicTrainer.getAppPreferences();
    await initializeAudioDevicePreferences(preferences);
    activeInstrument = preferences.defaultInstrument || preferences.activeInstrument || "vocals";
    updatePracticeInstrument();
    defaultInstrument = preferences.defaultInstrument;
    visibleDashboardModules = preferences.dashboardModules;
    await refreshDashboard();
    if (!preferences.onboardingComplete) {
      welcomeInstrument.value = activeInstrument;
      welcomeDefaultInstrument.checked = defaultInstrument === activeInstrument;
      welcomeDialog.showModal();
    } else if (!defaultInstrument) {
      showInstrumentDialog(true);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load your app preferences.";
    dashboardStatus.textContent = message;
    dashboardStatus.classList.add("is-error");
  }
}

function renderReport(title, report) {
  const card = document.createElement("article");
  card.className = "metrics-report";
  const heading = document.createElement("h2");
  heading.textContent = title;
  const range = document.createElement("p");
  range.className = "report-range";
  range.textContent = report.label;
  const total = document.createElement("p");
  total.className = "report-total";
  total.textContent = formatPracticeTime(report.totalSeconds);
  const totalLabel = document.createElement("p");
  totalLabel.className = "report-total-label";
  totalLabel.textContent = "Total time in playback";
  card.append(heading, range, total, totalLabel);

  const list = document.createElement("div");
  list.className = "report-stems";
  if (report.stems.length === 0) {
    const empty = document.createElement("p");
    empty.className = "library-empty";
    empty.textContent = "No practice time recorded.";
    list.append(empty);
  } else {
    for (const stem of report.stems) {
      const row = document.createElement("div");
      row.className = "report-stem";
      const name = document.createElement("strong");
      name.textContent = stem.name;
      const played = document.createElement("span");
      played.textContent = formatPracticeTime(stem.playedSeconds);
      const detail = document.createElement("small");
      detail.textContent = `Audible · ${formatPracticeTime(stem.playedSeconds)}   Muted · ${formatPracticeTime(stem.mutedSeconds)}`;
      row.append(name, played, detail);
      list.append(row);
    }
  }
  card.append(list);

  if (report.tracks.length > 0) {
    const trackHeading = document.createElement("h3");
    trackHeading.className = "report-section-heading";
    trackHeading.textContent = "By song";
    card.append(trackHeading);
    for (const track of report.tracks) {
      const details = document.createElement("details");
      details.className = "report-track";
      const summary = document.createElement("summary");
      const trackName = document.createElement("strong");
      trackName.textContent = track.name;
      const trackTime = document.createElement("span");
      trackTime.textContent = formatPracticeTime(track.seconds);
      summary.append(trackName, trackTime);
      details.append(summary);

      const trackStems = document.createElement("div");
      trackStems.className = "report-stems report-track-stems";
      for (const stem of track.stems) {
        const row = document.createElement("div");
        row.className = "report-stem";
        const name = document.createElement("strong");
        name.textContent = stem.name;
        const played = document.createElement("span");
        played.textContent = formatPracticeTime(stem.playedSeconds);
        const detail = document.createElement("small");
        detail.textContent = `Audible · ${formatPracticeTime(stem.playedSeconds)}   Muted · ${formatPracticeTime(stem.mutedSeconds)}`;
        row.append(name, played, detail);
        trackStems.append(row);
      }
      details.append(trackStems);
      card.append(details);
    }
  }
  return card;
}

async function refreshMetrics() {
  if (!window.musicTrainer) {
    return;
  }
  try {
    const data = await window.musicTrainer.getPracticeMetrics(metricsInstrument.value);
    metricsReports.replaceChildren(
      renderReport("This week", collectReport(data, "week")),
      renderReport("This month", collectReport(data, "month")),
      renderReport("This year", collectReport(data, "year")),
    );
    metricsNote.textContent = "Practice reports are stored locally on this device.";
    metricsNote.classList.remove("is-error");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load practice reports.";
    metricsNote.textContent = message;
    metricsNote.classList.add("is-error");
  }
}

metricsInstrument.addEventListener("change", refreshMetrics);

if (window.musicTrainer) {
  document.querySelector("#copyright-year").textContent = String(new Date().getFullYear());
  window.musicTrainer.getAppVersion().then((version) => {
    document.querySelector("#app-version").textContent = version;
  }).catch((error) => {
    document.querySelector("#app-version").textContent = "unavailable";
    console.error("Unable to load the app version.", error);
  });
  void refreshLibrary();
  void initializeAppPreferences();
}

window.addEventListener("beforeunload", () => {
  void flushPracticeMetrics();
  stopMetronome();
  stopInputMonitoring();
  if (metronomeContext) {
    void metronomeContext.close();
  }
});
