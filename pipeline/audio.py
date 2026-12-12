"""Sound building blocks: a frame-addressed mix bus, a small deterministic foley synth, music beds, mastering.

Everything is placed by *video frame*, so a sound lands on exactly the frame its picture does.
"""
from __future__ import annotations

import subprocess

import numpy as np
import pyloudnorm as pyln
import scipy.signal as ss
import soundfile as sf

SR = 48000


class Bus:
    """A mono buffer covering the whole video, addressed in video frames."""

    def __init__(self, end_frame: int, fps: int = 30, tail_s: float = 1.0):
        self.fps = fps
        self.end = end_frame
        self.n = int(end_frame / fps * SR) + int(tail_s * SR)

    def at(self, frame: float) -> int:
        """Sample index of a video frame."""
        return int(round(frame / self.fps * SR))

    def zeros(self) -> np.ndarray:
        return np.zeros(self.n)

    def add(self, buf: np.ndarray, x: np.ndarray, frame: float, gain: float = 1.0, offset_s: float = 0.0) -> None:
        """Mix clip x into buf starting at a video frame."""
        i = self.at(frame) + int(offset_s * SR)
        if i < 0:
            x = x[-i:]
            i = 0
        j = min(len(buf), i + len(x))
        buf[i:j] += x[: j - i] * gain

    def ramp(self, buf: np.ndarray, a: float, b: float, v0: float, v1: float) -> None:
        """Write a linear ramp v0→v1 into buf between two frames (for gain envelopes)."""
        buf[self.at(a) : self.at(b)] = np.linspace(v0, v1, self.at(b) - self.at(a))


def _env(n: int, attack: float, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def mtof(m: float) -> float:
    return 440 * 2 ** ((m - 69) / 12)


class Synth:
    """Short UI foley, synthesized so it is royalty-free and tunable to the music's key.

    Noise-based sounds draw from one seeded generator, so the same call order gives the same audio every run.
    """

    def __init__(self, seed: int = 7):
        self.rng = np.random.default_rng(seed)

    def marimba(self, midi: float, dur: float = 0.5, vel: float = 1.0) -> np.ndarray:
        n = int(dur * SR)
        t = np.arange(n) / SR
        f = mtof(midi)
        x = np.sin(2 * np.pi * f * t) * _env(n, 0.002, 0.22) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * _env(n, 0.001, 0.03)
        x += 0.12 * np.sin(2 * np.pi * f * 10 * t) * _env(n, 0.0005, 0.008)
        return x * vel

    def kick(self, vel: float = 1.0) -> np.ndarray:
        n = int(0.35 * SR)
        t = np.arange(n) / SR
        ph = 2 * np.pi * np.cumsum(45 + 110 * np.exp(-t / 0.03)) / SR
        return np.sin(ph) * _env(n, 0.001, 0.12) * vel

    def sweep(self, dur: float, f0: float, f1: float, vel: float = 1.0, rise: bool = True) -> np.ndarray:
        """Filtered-noise whoosh whose cutoff glides f0→f1 (rising = arrival, falling = departure)."""
        n = int(dur * SR)
        x = self.rng.standard_normal(n)
        fc = np.geomspace(f0, f1, n)
        a = np.exp(-2 * np.pi * fc / SR)
        y = np.zeros(n)
        s = 0.0
        for i in range(n):
            s = (1 - a[i]) * x[i] + a[i] * s
            y[i] = s
        e = np.sin(np.linspace(0, np.pi, n)) ** (0.6 if rise else 2)
        return y * e * vel * 3

    def thud(self, vel: float = 1.0, f: float = 70) -> np.ndarray:
        n = int(0.25 * SR)
        t = np.arange(n) / SR
        x = np.sin(2 * np.pi * (f + 40 * np.exp(-t / 0.02)) * t) * _env(n, 0.001, 0.06)
        x += self.rng.standard_normal(n) * _env(n, 0.0005, 0.01) * 0.3
        return x * vel

    def tick(self, vel: float = 1.0) -> np.ndarray:
        n = int(0.03 * SR)
        t = np.arange(n) / SR
        return np.sin(2 * np.pi * 3200 * t) * _env(n, 0.0002, 0.004) * vel

    def ding(self, midi: float = 88, vel: float = 1.0) -> np.ndarray:
        n = int(1.0 * SR)
        t = np.arange(n) / SR
        f = mtof(midi)
        return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t)) * _env(n, 0.002, 0.25) * vel


def load_track(path: str, start_s: float, dur_s: float) -> np.ndarray:
    """Decode a slice of any audio file to mono float64 at SR (via ffmpeg)."""
    raw = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-ss", f"{start_s:.3f}", "-t", f"{dur_s:.3f}", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def load_mono(path: str) -> np.ndarray:
    x, sr = sf.read(path)
    if x.ndim > 1:
        x = x.mean(1)
    assert sr == SR, f"{path}: expected {SR} Hz, got {sr}"
    return x


def lowpass(x: np.ndarray, hz: float, order: int = 2) -> np.ndarray:
    b, a = ss.butter(order, hz / (SR / 2), "low")
    return ss.filtfilt(b, a, x)


_meter = pyln.Meter(SR)


def loudness(x: np.ndarray) -> float:
    return _meter.integrated_loudness(x)


def normalize(x: np.ndarray, lufs: float) -> np.ndarray:
    return x * 10 ** ((lufs - loudness(x)) / 20)


def smooth(x: np.ndarray, seconds: float) -> np.ndarray:
    k = int(seconds * SR)
    return np.convolve(x, np.ones(k) / k, mode="same")


# Final master for social video: a little headroom, a soft limiter, then -14 LUFS / -1.5 dBTP.
MASTER_CHAIN = "volume=-4dB,alimiter=limit=0.89:attack=2:release=50,loudnorm=I=-14:TP=-1.5:LRA=11"


def master(raw_wav: str, out_wav: str) -> None:
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", raw_wav, "-af", MASTER_CHAIN, "-ar", str(SR), out_wav], check=True)
