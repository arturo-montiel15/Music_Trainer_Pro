import json
import subprocess
import sys

import librosa
import numpy as np


def main():
    if len(sys.argv) != 3:
        raise ValueError("Usage: beat_tracker.py <ffmpeg-path> <audio-path>")

    ffmpeg_path, audio_path = sys.argv[1:]
    sample_rate = 11025
    result = subprocess.run(
        [
            ffmpeg_path,
            "-v",
            "error",
            "-i",
            audio_path,
            "-ac",
            "1",
            "-ar",
            str(sample_rate),
            "-f",
            "f32le",
            "pipe:1",
        ],
        check=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    audio = np.frombuffer(result.stdout, dtype="<f4")
    if audio.size < sample_rate:
        raise ValueError("The audio is too short to detect a beat grid.")

    tempo, beats = librosa.beat.beat_track(
        y=audio,
        sr=sample_rate,
        hop_length=128,
        units="time",
        trim=False,
    )
    beat_times = np.asarray(beats, dtype=np.float64)
    beat_times = beat_times[np.isfinite(beat_times)]
    beat_times = beat_times[(beat_times >= 0) & (beat_times < audio.size / sample_rate)]
    beat_times = np.unique(beat_times)

    tempo_values = np.asarray(tempo, dtype=np.float64).reshape(-1)
    if beat_times.size > 1 and beat_times[-1] > beat_times[0]:
        bpm = 60 * (beat_times.size - 1) / (beat_times[-1] - beat_times[0])
    else:
        bpm = float(tempo_values[0]) if tempo_values.size else None
    print(json.dumps({
        "bpm": round(float(bpm), 3) if bpm is not None and np.isfinite(bpm) else None,
        "beatTimes": np.round(beat_times, 4).tolist(),
    }))


if __name__ == "__main__":
    main()
