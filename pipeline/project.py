"""Where a video's files live. One slug, one folder per concern:

  src/videos/<slug>/                 the Remotion code (Video.tsx, scenes/, timeline.json …)
  src/videos/<slug>/production/      what the pipeline reads: script.json, music.json, timeline.py, soundtrack.py
  public/videos/<slug>/              what the render reads: vo/*.wav, soundtrack.wav
  .work/<slug>/                      scratch (TTS takes, picks, raw mix) — git-ignored, safe to delete
"""
from __future__ import annotations

import importlib.util
import json
import math
import os
from dataclasses import dataclass

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


@dataclass
class Project:
    slug: str

    def __post_init__(self):
        if not os.path.isdir(self.code):
            known = sorted(os.listdir(os.path.join(ROOT, "src", "videos")))
            raise SystemExit(f"unknown video '{self.slug}'. Known: {', '.join(k for k in known if not k.endswith('.ts'))}")

    # ---- folders ----
    @property
    def code(self) -> str:
        return os.path.join(ROOT, "src", "videos", self.slug)

    @property
    def production(self) -> str:
        return os.path.join(self.code, "production")

    @property
    def public(self) -> str:
        return os.path.join(ROOT, "public", "videos", self.slug)

    def work(self, *parts: str) -> str:
        p = os.path.join(ROOT, ".work", self.slug, *parts)
        os.makedirs(p if not os.path.splitext(p)[1] else os.path.dirname(p), exist_ok=True)
        return p

    @property
    def vo_dir(self) -> str:
        p = os.path.join(self.public, "vo")
        os.makedirs(p, exist_ok=True)
        return p

    # ---- data ----
    def read(self, name: str):
        with open(os.path.join(self.production, name)) as f:
            return json.load(f)

    def write(self, name: str, data) -> str:
        p = os.path.join(self.production, name)
        with open(p, "w") as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
            f.write("\n")
        return p

    @property
    def script(self) -> dict:
        return self.read("script.json")

    @property
    def timeline(self) -> dict:
        with open(os.path.join(self.code, "timeline.json")) as f:
            return json.load(f)

    @property
    def act(self) -> dict:
        """Optional fixed choreography clock (act.json) for videos that retime authored scenes."""
        p = os.path.join(self.code, "act.json")
        if not os.path.exists(p):
            return {}
        with open(p) as f:
            return json.load(f)

    def module(self, name: str):
        """Import production/<name>.py (the video's own timeline or soundtrack recipe)."""
        p = os.path.join(self.production, f"{name}.py")
        spec = importlib.util.spec_from_file_location(f"{self.slug}.{name}", p)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        return mod


def frames(seconds: float, fps: int = 30) -> int:
    """Seconds → whole frames, rounded up so a cue never starts before its sound."""
    return int(math.ceil(seconds * fps))
