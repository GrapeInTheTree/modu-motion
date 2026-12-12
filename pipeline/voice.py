"""Voice-over, start to finish: design a voice → generate takes → pick the clearest → tighten → measure word times.

Models run locally: Qwen3-TTS (voice design + cloning, Apple-silicon MPS or CPU) and faster-whisper (scoring, timing).
Heavy imports live inside the functions so `python -m pipeline timeline` etc. work without the voice extras.
"""
from __future__ import annotations

import glob
import json
import os
import re
import subprocess
from math import gcd

import numpy as np
import scipy.signal as ss
import soundfile as sf

from .project import ROOT, Project

SR = 48000
TTS_BASE = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
TTS_DESIGN = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"


def _device():
    import torch

    return "mps" if torch.backends.mps.is_available() else "cpu"


def _tts(model: str):
    import torch
    from qwen_tts import Qwen3TTSModel

    return Qwen3TTSModel.from_pretrained(model, device_map=_device(), dtype=torch.bfloat16, attn_implementation="sdpa")


def _whisper():
    from faster_whisper import WhisperModel

    return WhisperModel("small", device="cpu", compute_type="int8")


def voice_dir(name: str) -> str:
    return os.path.join(ROOT, "voices", name)


# ---------------------------------------------------------------- design
def design(name: str, description: str, text: str, n: int = 2, seed: int = 2000) -> None:
    """Invent a new voice from a text description. Listen to the candidates, keep one as voices/<name>/reference.wav."""
    import torch

    out = os.path.join(voice_dir(name), "candidates")
    os.makedirs(out, exist_ok=True)
    m = _tts(TTS_DESIGN)
    for k in range(n):
        torch.manual_seed(seed + k)
        w, sr = m.generate_voice_design(text=text, language="Korean", instruct=description)
        p = os.path.join(out, f"{name}_{k}.wav")
        sf.write(p, w[0], sr)
        print(p, round(len(w[0]) / sr, 2))


# ---------------------------------------------------------------- takes
def takes(p: Project, only: list[str] | None = None, n: int = 4) -> None:
    """Clone the video's voice onto every script line, n takes per line (different seeds)."""
    import torch

    script = p.script
    v = json.load(open(os.path.join(voice_dir(script["voice"]), "voice.json")))
    m = _tts(TTS_BASE)
    prompt = m.create_voice_clone_prompt(ref_audio=os.path.join(voice_dir(script["voice"]), v["reference"]), ref_text=v["text"])
    out = p.work("takes")
    for lid, line in script["lines"].items():
        if only and lid not in only:
            continue
        for k in range(n):
            torch.manual_seed(v.get("seed", 3000) + k)
            w, sr = m.generate_voice_clone(text=line["text"], language="Korean", voice_clone_prompt=prompt)
            sf.write(os.path.join(out, f"{lid}_{k}.wav"), w[0], sr)
            print(lid, k, round(len(w[0]) / sr, 2), flush=True)


# ---------------------------------------------------------------- pick
def _norm(s: str) -> str:
    s = s.replace("AI", "에이아이").replace("에이 아이", "에이아이")
    return re.sub(r"[^가-힣a-zA-Z0-9]", "", s)


def cer(hyp: str, ref: str) -> float:
    """Character error rate between what Whisper heard and the script (punctuation/spacing ignored)."""
    a, b = _norm(hyp), _norm(ref)
    d = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, cb in enumerate(b, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (ca != cb))
    return d[len(b)] / max(1, len(b))


def _trim(x: np.ndarray, sr: int, thr_db: float = -42, pad: float = 0.04) -> np.ndarray:
    e = np.convolve(np.abs(x), np.ones(int(0.01 * sr)) / int(0.01 * sr), mode="same")
    on = np.where(20 * np.log10(e + 1e-9) > thr_db)[0]
    if len(on) == 0:
        return x
    return x[max(0, on[0] - int(pad * sr)) : min(len(x), on[-1] + int(pad * 2 * sr))]


def _longest_pause(x: np.ndarray, sr: int, thr_db: float = -42) -> float:
    e = np.convolve(np.abs(x), np.ones(int(0.01 * sr)) / int(0.01 * sr), mode="same")
    best = run = 0
    for q in 20 * np.log10(e + 1e-9) < thr_db:
        run = run + 1 if q else 0
        best = max(best, run)
    return best / sr


def _to16k(x: np.ndarray, sr: int) -> np.ndarray:
    x = x if x.ndim == 1 else x.mean(1)
    return ss.resample_poly(x, 16000, sr).astype(np.float32)


def pick(p: Project, force: dict[str, int] | None = None) -> None:
    """Score every take (Whisper CER, longest pause, length) and keep the best one per line, trimmed, at 48 kHz."""
    force = force or {}
    wm = _whisper()
    out = p.work("picked")
    report = {}
    for lid, line in p.script["lines"].items():
        cands = []
        for path in sorted(glob.glob(os.path.join(p.work("takes"), f"{lid}_*.wav"))):
            x, sr = sf.read(path)
            y = _trim(x, sr)
            segs, _ = wm.transcribe(_to16k(x, sr), language="ko", word_timestamps=True, beam_size=5)
            hyp = "".join(w.word for s in segs for w in s.words).strip()
            cands.append(dict(path=path, cer=round(cer(hyp, line["text"]), 3), dur=round(len(y) / sr, 2), gap=round(_longest_pause(y, sr), 2), hyp=hyp, y=y, sr=sr))
        if not cands:
            print(f"{lid}: no takes — run `voice takes` first")
            continue
        if lid in force:
            best = next(c for c in cands if c["path"].endswith(f"_{force[lid]}.wav"))
        else:  # clean read first (CER ≤ 8%), then no dead air (> 0.7 s), then lowest CER, then shortest
            best = sorted(cands, key=lambda c: (c["cer"] > 0.08, c["gap"] > 0.7, c["cer"], c["dur"]))[0]
        for c in cands:
            print(("* " if c is best else "  ") + f"{os.path.basename(c['path'])} cer={c['cer']} dur={c['dur']} gap={c['gap']} | {c['hyp']}")
        y, sr = best["y"], best["sr"]
        if sr != SR:
            g = gcd(SR, sr)
            y = ss.resample_poly(y, SR // g, sr // g)
        sf.write(os.path.join(out, f"{lid}.wav"), y, SR)
        report[lid] = dict(take=os.path.basename(best["path"]), cer=best["cer"])
    json.dump(report, open(os.path.join(out, "pick.json"), "w"), ensure_ascii=False, indent=1)


# ---------------------------------------------------------------- tighten
def _squeeze(x: np.ndarray, maxgap: float = 0.17, thr_db: float = -40) -> np.ndarray:
    """Shorten every pause longer than maxgap, keeping its middle with 10 ms fades."""
    w = int(0.01 * SR)
    q = 20 * np.log10(np.convolve(np.abs(x), np.ones(w) / w, mode="same") + 1e-9) < thr_db
    out, i, n = [], 0, len(x)
    while i < n:
        j = i
        while j < n and q[j] == q[i]:
            j += 1
        run = j - i
        keep = min(run, int(maxgap * SR))
        if q[i] and run > keep:
            h = keep // 2
            a, b = x[i : i + h].copy(), x[j - h : j].copy()
            f = min(h, int(0.01 * SR))
            if f > 0:
                a[-f:] *= np.linspace(1, 0, f)
                b[:f] *= np.linspace(0, 1, f)
            out += [a, b]
        else:
            out.append(x[i:j])
        i = j
    return np.concatenate(out)


def tighten(p: Project, tempo: float | None = None) -> None:
    """Close up long pauses and speed the read up slightly (pitch kept). Writes the final stems to public/videos/<slug>/vo."""
    tempo = tempo or p.script.get("tempo", 1.0)
    src = p.work("picked")
    for path in sorted(glob.glob(os.path.join(src, "*.wav"))):
        lid = os.path.splitext(os.path.basename(path))[0]
        x, _ = sf.read(path)
        tmp = p.work(f"_{lid}.wav")
        sf.write(tmp, _squeeze(x), SR)
        dst = os.path.join(p.vo_dir, f"{lid}.wav")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", tmp, "-af", f"atempo={tempo}", "-ar", str(SR), "-ac", "1", dst], check=True)
        os.remove(tmp)
        print(lid, "->", round(sf.info(dst).duration, 2), "s")


# ---------------------------------------------------------------- measure
def _find(words, key: str, start: int = 0):
    """First word (from index start) that contains the key, tolerant of Whisper splitting or mishearing a syllable."""
    for w in words[start:]:
        t = w.word.replace(" ", "")
        if key[:1] in w.word and (key in t or key[:2] in w.word):
            return w
    return next((w for w in words if key[:1] in w.word), None)


def measure(p: Project) -> None:
    """Measure each final stem: duration, the line's key word, and its cue words. Writes production/vo.json."""
    wm = _whisper()
    vo = {}
    for lid, line in p.script["lines"].items():
        path = os.path.join(p.vo_dir, f"{lid}.wav")
        x, sr = sf.read(path)
        x = x.mean(1) if x.ndim > 1 else x
        words = [w for s in wm.transcribe(_to16k(x, sr), language="ko", word_timestamps=True, beam_size=5)[0] for w in s.words]
        rec = {"dur": round(len(x) / sr, 2)}
        if "key" in line:
            hit = next((w for w in words if line["key"] in w.word.replace(" ", "")), None)
            rec["key"] = round(hit.start, 3) if hit else None
        if "cues" in line:
            rec["cues"] = [(w.start if (w := _find(words, k)) else None) for k in line["cues"]]
        vo[lid] = rec
        print(lid, rec, "|", "".join(w.word for w in words).strip())
    print("wrote", p.write("vo.json", vo))
