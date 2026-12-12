"""Soundtrack recipe: music bed + foley + voice-over, placed on the same frames as the picture.

`npm run soundtrack` calls build() and masters the result into public/videos/realtor-ai-assistants/soundtrack.wav.
Foley notes sit in D major to match the track (D=62/74/86, F#=66/78/90, A=69/81/93).
"""
import numpy as np

from pipeline.audio import Bus, Synth, load_mono, load_track, loudness, lowpass, normalize, smooth, SR


def build(T, act, vo_starts, vo_path, music_path, music):
    fps, END = 30, T["end"]
    bus = Bus(END, fps)
    syn = Synth(seed=7)
    add = bus.add

    # phone-scene foley was keyed on the act clock (act.json); map act frames to real frames
    real = [T[k] for k in ("s2", "s3", "s4", "s5", "s6", "s7")]
    acts = [act[k] for k in ("s2", "s3", "s4", "s5", "s6", "s7")]

    def at_act(o):
        for i in range(1, len(acts)):
            if o <= acts[i]:
                return real[i - 1] + (o - acts[i - 1]) * (real[i] - real[i - 1]) / (acts[i] - acts[i - 1])
        return o + real[-1] - acts[-1]

    A = act

    # ---------------- music bed: a beat of the track lands on S1 ----------------
    start = music["beat_s"] - T[music["beat_on"]] / fps
    trk = load_track(music_path, start, END / fps + 1)
    mus = bus.zeros()
    mus[: min(bus.n, len(trk))] = trk[: bus.n]

    lvl = np.ones(bus.n)
    bus.ramp(lvl, 0, 12, 0.0, 0.5)
    bus.ramp(lvl, 12, T["s1"], 0.5, 0.8)  # opening builds as the tasks pile up
    bus.ramp(lvl, T["swA"] + 4, T["s8"], 1.0, 0.85)  # "그래서": the music opens back up
    lvl[bus.at(T["s8"]) : bus.at(T["s8"]) + 1] = 1
    bus.ramp(lvl, END - 45, END, 1.0, 0.0)
    lvl[bus.at(END) :] = 0

    # the twist: the track doesn't stop — it sinks under water (low-passed) and resurfaces on "그래서"
    under = lowpass(mus, 420)
    dry, wet = np.ones(bus.n), np.zeros(bus.n)
    bus.ramp(dry, T["s7"] - 12, T["s7"] + 18, 1, 0)
    dry[bus.at(T["s7"] + 18) : bus.at(T["swA"] - 14)] = 0
    bus.ramp(dry, T["swA"] - 14, T["swA"] + 6, 0, 1)
    bus.ramp(wet, T["s7"] - 12, T["s7"] + 18, 0, 1.15)
    wet[bus.at(T["s7"] + 18) : bus.at(T["swA"] - 14)] = 1.15
    bus.ramp(wet, T["swA"] - 14, T["swA"] + 6, 1.15, 0)
    mus = (mus * dry + under * wet) * lvl

    # ---------------- foley ----------------
    sfx = bus.zeros()
    # S0: notifications slide in, the feed pushes down
    for i, t in enumerate(T["t"]):
        hero = i < 3
        add(sfx, syn.ding([88, 90, 93][i % 3], 0.14 if hero else 0.08), t + 1)
        add(sfx, syn.tick(0.3 if hero else 0.18), t + 2)
        add(sfx, syn.sweep(0.14, 700, 3000, 0.05 if hero else 0.035), t)
    # S1: the ID cards land and absorb the pile, top card first
    add(sfx, syn.sweep(0.35, 300, 1500, 0.1), T["s1"] + 2)
    add(sfx, syn.thud(0.9, 80), T["s1"] + 9)
    add(sfx, syn.marimba(86, 0.4, 0.3), T["s1"] + 9)
    add(sfx, syn.thud(0.8, 90), T["s1"] + 19)
    add(sfx, syn.marimba(90, 0.4, 0.3), T["s1"] + 19)
    for r in range(7):
        e = T["absorb"] + r * 3
        add(sfx, syn.sweep(0.18, 900, 5000, 0.08), e + 3)
        add(sfx, syn.marimba(86 + [0, 4, 7, 12, 7, 12, 16][r], 0.22, 0.12), e + 15)
    add(sfx, syn.sweep(0.3, 1800, 4200, 0.05), T["h3"] + 20)  # headline colour sweep
    add(sfx, syn.sweep(0.45, 300, 6000, 0.35), T["s2"] - 13)  # whip zoom
    # S2/S3: skill cards pop out of the ID cards, each with a check
    for n, k in enumerate(T["mu"]):
        add(sfx, syn.sweep(0.14, 800, 4000, 0.05), k - 2)
        add(sfx, syn.marimba(79 + [0, 4, 7, 11][n], 0.25, 0.16), k + 2)
        add(sfx, syn.tick(0.45), k + 11)
    for n, k in enumerate(T["pk"]):
        add(sfx, syn.sweep(0.14, 800, 4000, 0.05), k - 2)
        add(sfx, syn.marimba(81 + 5 * n, 0.25, 0.16), k + 2)
        add(sfx, syn.tick(0.45), k + 11)
    add(sfx, syn.ding(90, 0.12), T["pk"][1] + 14)  # reply bubble
    # S2–S6 on the act clock
    add(sfx, syn.thud(0.3, 140), at_act(A["s2"] + 26))
    add(sfx, syn.sweep(0.4, 6000, 400, 0.3, rise=False), at_act(A["s3"] - 10))
    add(sfx, syn.tick(0.6), at_act(A["s3"] + 20))
    add(sfx, syn.thud(0.35, 140), at_act(A["s3"] + 20))
    add(sfx, syn.sweep(0.35, 800, 5000, 0.25), at_act(A["s4"] - 14))
    add(sfx, syn.tick(0.5), at_act(A["s4"] + 18))
    for k in range(4):
        add(sfx, syn.tick(0.25), at_act(A["s4"] + 42 + k * 3))
    for k in range(2):
        add(sfx, syn.ding(81, 0.25) * 0.6, at_act(A["s4"] + 60 + k * 10))
    add(sfx, syn.ding(93, 0.3), at_act(A["s4"] + 76))
    add(sfx, syn.ding(86, 0.25), at_act(A["s4"] + 186))
    add(sfx, syn.sweep(0.35, 5000, 600, 0.22, rise=False), at_act(A["s4"] + 194))
    add(sfx, syn.sweep(0.4, 600, 5000, 0.28), at_act(A["s5"] - 12))
    add(sfx, syn.thud(0.4, 160), at_act(A["s5"] + 76))
    add(sfx, syn.tick(0.8), at_act(A["s5"] + 148))
    add(sfx, syn.sweep(0.3, 1500, 4000, 0.18), at_act(A["s5"] + 152))
    add(sfx, syn.ding(91, 0.25), at_act(A["s5"] + 188))
    add(sfx, syn.sweep(0.4, 4000, 500, 0.22, rise=False), at_act(A["s6"] - 8))
    add(sfx, syn.ding(88, 0.35), at_act(A["s6"] + 22))
    add(sfx, syn.ding(88, 0.35), at_act(A["s6"] + 52))
    add(sfx, syn.tick(1.0), at_act(A["s6"] + 92))
    add(sfx, syn.ding(95, 0.3), at_act(A["s6"] + 100))
    # S7: the twist
    add(sfx, syn.sweep(0.3, 3000, 300, 0.25, rise=False), T["s7"] - 8)  # phone drops out
    add(sfx, syn.kick(0.7), T["c2"])  # "직접" slams in
    add(sfx, syn.thud(0.6, 70), T["c2"])
    for k in T["dz"][:3]:  # setup hurdles stack up
        add(sfx, syn.thud(0.32, 120), k)
        add(sfx, syn.tick(0.4), k + 1)
    for n in range(3):  # warning badges
        add(sfx, syn.marimba([64, 61, 57][n], 0.4, 0.17), T["dz"][3] + n * 4)
    add(sfx, syn.sweep(0.25, 3000, 400, 0.12, rise=False), T["swA"] - 4)  # hurdles drop away
    add(sfx, syn.sweep(0.22, 700, 3200, 0.08), max(T["x"][0], T["swA"] + 18))  # expert cursor arrives
    add(sfx, syn.sweep(0.3, 4500, 500, 0.15, rise=False), T["swA"] - 2)  # part 1 leaves
    add(sfx, syn.sweep(0.3, 500, 3000, 0.12), T["swA"] + 8)  # panel rises
    for n, k in enumerate(T["tg"]):  # the expert flips each switch
        add(sfx, syn.tick(0.5), k + 1)
        add(sfx, syn.marimba(79 + [0, 4, 7, 12][n], 0.35, 0.16), k + 2)
    add(sfx, syn.ding(86, 0.26), T["on"])  # apps switch on
    add(sfx, syn.ding(93, 0.24), T["on"] + 5)
    # S8: end card
    add(sfx, syn.sweep(0.35, 1200, 5000, 0.14), T["s8"] - 10)  # stage clears
    add(sfx, syn.kick(1.2), T["s8"])  # stamp
    add(sfx, syn.thud(1.0, 55), T["s8"])
    add(sfx, syn.thud(0.5, 90), T["s8"] + 25)
    add(sfx, syn.thud(0.5, 100), T["s8"] + 33)
    add(sfx, syn.tick(0.9), T["press"])

    # ---------------- voice-over, with the music ducking under it ----------------
    vo = bus.zeros()
    gate = bus.zeros()
    for lid, at in vo_starts.items():
        x = load_mono(vo_path(lid))
        add(vo, x, at)
        i = bus.at(at)
        gate[max(0, i - int(0.08 * SR)) : i + len(x) + int(0.15 * SR)] = 1

    vo = normalize(vo, -16)
    mus = normalize(mus, -18)
    mus *= 10 ** (-7 * smooth(gate, 0.12) / 20)  # -7 dB under the voice
    sfx = lowpass(sfx, 8500) * 0.44  # take the sizzle off the foley and sit it under the music

    mixed = vo + mus + sfx
    out = np.stack([mixed, mixed], 1)[: bus.at(END)]
    print("pre-master LUFS", round(loudness(out), 2), "peak dBFS", round(20 * np.log10(np.abs(out).max()), 2))
    return out
