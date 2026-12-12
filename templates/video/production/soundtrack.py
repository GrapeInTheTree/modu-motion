"""Soundtrack recipe: music bed + a little foley + voice-over. Run `npm run soundtrack -- __SLUG__`."""
import numpy as np

from pipeline.audio import Bus, Synth, load_mono, load_track, lowpass, normalize, smooth, SR


def build(T, act, vo_starts, vo_path, music_path, music):
    fps, END = 30, T["end"]
    bus = Bus(END, fps)
    syn = Synth(seed=7)

    trk = load_track(music_path, music["beat_s"] - T[music["beat_on"]] / fps, END / fps + 1)
    mus = bus.zeros()
    mus[: min(bus.n, len(trk))] = trk[: bus.n]
    lvl = np.ones(bus.n)
    bus.ramp(lvl, 0, 12, 0.0, 1.0)
    bus.ramp(lvl, END - 45, END, 1.0, 0.0)
    mus *= lvl

    sfx = bus.zeros()
    bus.add(sfx, syn.thud(0.9, 80), T["cards"] + 9)
    bus.add(sfx, syn.marimba(86, 0.4, 0.3), T["cards"] + 9)
    bus.add(sfx, syn.kick(1.2), T["stamp"])
    bus.add(sfx, syn.thud(1.0, 55), T["stamp"])

    vo, gate = bus.zeros(), bus.zeros()
    for lid, at in vo_starts.items():
        x = load_mono(vo_path(lid))
        bus.add(vo, x, at)
        i = bus.at(at)
        gate[max(0, i - int(0.08 * SR)) : i + len(x) + int(0.15 * SR)] = 1

    vo = normalize(vo, -16)
    mus = normalize(mus, -18) * 10 ** (-7 * smooth(gate, 0.12) / 20)
    sfx = lowpass(sfx, 8500) * 0.44
    mixed = vo + mus + sfx
    return np.stack([mixed, mixed], 1)[: bus.at(END)]
