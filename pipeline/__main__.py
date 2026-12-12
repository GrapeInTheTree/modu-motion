"""CLI. Every command takes a video slug (the folder name under src/videos).

  python -m pipeline voice takes      <slug> [line ids…]   generate TTS takes (Qwen3-TTS, local)
  python -m pipeline voice pick       <slug> [--force v1=2] keep the clearest take per line
  python -m pipeline voice tighten    <slug> [--tempo 1.04] trim pauses, light speed-up → public/videos/<slug>/vo
  python -m pipeline voice measure    <slug>               word times → production/vo.json
  python -m pipeline voice design     <name> --prompt …    invent a new narrator voice → voices/<name>/candidates
  python -m pipeline timeline         <slug>               vo.json → timeline.json (all cue frames)
  python -m pipeline music            <slug>               download + verify the licensed music bed
  python -m pipeline soundtrack       <slug>               music + foley + VO → public/videos/<slug>/soundtrack.wav
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys

from .project import ROOT, Project, frames


def cmd_timeline(p: Project) -> None:
    vo = p.read("vo.json")
    fps = 30
    cues, starts = p.module("timeline").build(vo, lambda s: frames(s, fps))
    data = {"fps": fps, "cues": cues, "vo": starts}
    s = json.dumps(data, ensure_ascii=False, indent=2)
    s = re.sub(r"\[\s+([\d,\s]+?)\s+\]", lambda m: "[" + ", ".join(x.strip() for x in m.group(1).split(",")) + "]", s)
    path = os.path.join(p.code, "timeline.json")
    with open(path, "w") as f:
        f.write(s + "\n")
    print(f"wrote {os.path.relpath(path, ROOT)} — {cues['end']} frames ({cues['end'] / fps:.1f} s)")


def music_path(p: Project) -> str:
    m = p.read("music.json")
    return os.path.join(ROOT, ".work", "music", os.path.basename(m["url"]))


def cmd_music(p: Project) -> str:
    m = p.read("music.json")
    path = music_path(p)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not os.path.exists(path):
        print("downloading", m["title"], "from", m["url"])
        subprocess.run(["curl", "-fsSL", "-A", "Mozilla/5.0", "-o", path, m["url"]], check=True)
    digest = hashlib.md5(open(path, "rb").read()).hexdigest()
    if digest != m["md5"]:
        raise SystemExit(f"{path}: md5 {digest} ≠ expected {m['md5']} — the source file changed; re-check the track and update music.json")
    print("music ok:", os.path.relpath(path, ROOT))
    return path


def cmd_soundtrack(p: Project) -> None:
    import soundfile as sf

    from .audio import SR, master

    tl = p.timeline
    out = p.module("soundtrack").build(tl["cues"], p.act, tl["vo"], lambda lid: os.path.join(p.vo_dir, f"{lid}.wav"), cmd_music(p), p.read("music.json"))
    raw = p.work("soundtrack_raw.wav")
    sf.write(raw, out, SR, subtype="FLOAT")
    dst = os.path.join(p.public, "soundtrack.wav")
    master(raw, dst)
    print("wrote", os.path.relpath(dst, ROOT))


def main(argv=None) -> None:
    ap = argparse.ArgumentParser(prog="python -m pipeline", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    v = sub.add_parser("voice").add_subparsers(dest="step", required=True)
    t = v.add_parser("takes")
    t.add_argument("slug")
    t.add_argument("ids", nargs="*")
    t.add_argument("--n", type=int, default=4)
    k = v.add_parser("pick")
    k.add_argument("slug")
    k.add_argument("--force", nargs="*", default=[], help="line=take, e.g. v1=2")
    g = v.add_parser("tighten")
    g.add_argument("slug")
    g.add_argument("--tempo", type=float)
    v.add_parser("measure").add_argument("slug")
    d = v.add_parser("design")
    d.add_argument("name")
    d.add_argument("--prompt", required=True, help="English description of the voice")
    d.add_argument("--text", default="할 일은 쌓이는데, 사람 쓰긴 아깝죠. 그럴 땐, 에이아이 비서 둘을 직원처럼 쓰세요.")
    d.add_argument("--n", type=int, default=2)

    for name in ("timeline", "music", "soundtrack"):
        sub.add_parser(name).add_argument("slug")

    a = ap.parse_args(argv)
    if a.cmd == "voice":
        from . import voice

        if a.step == "design":
            return voice.design(a.name, a.prompt, a.text, a.n)
        p = Project(a.slug)
        if a.step == "takes":
            voice.takes(p, a.ids, a.n)
        elif a.step == "pick":
            voice.pick(p, {kv.split("=")[0]: int(kv.split("=")[1]) for kv in a.force})
        elif a.step == "tighten":
            voice.tighten(p, a.tempo)
        elif a.step == "measure":
            voice.measure(p)
    else:
        {"timeline": cmd_timeline, "music": cmd_music, "soundtrack": cmd_soundtrack}[a.cmd](Project(a.slug))


if __name__ == "__main__":
    sys.exit(main())
