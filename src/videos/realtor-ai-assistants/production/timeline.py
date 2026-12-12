"""Lay the video out on the voice-over: every scene and cue frame is derived from the measured VO (vo.json).

Change a line in script.json, regenerate the voice, run `npm run timeline` — the picture re-times itself.
Returns (cues, vo_starts): cues go to timeline.json → T in the TSX, vo_starts tell the mixer where each line plays.
"""


def build(vo, F):
    d = {k: F(v["dur"]) for k, v in vo.items()}  # line lengths in frames

    def key(lid, frac):  # frame of the line's key word (or a fallback fraction of the line)
        return F(vo[lid]["key"]) if vo[lid].get("key") is not None else int(d[lid] * frac)

    def cue(lid, start, fracs):  # frames of the line's cue words
        ts = vo[lid].get("cues") or [None] * len(fracs)
        return [start + (F(t) if t is not None else int(d[lid] * fr)) for t, fr in zip(ts, fracs)]

    T = {}
    # S0 — the to-do pile: the three named tasks land on their words, then the feed speeds up
    v1 = 4
    v2 = v1 + d["v1"] + 6
    T["v2"] = v2
    t = [v1, v1 + key("v1", 0.35), v1 + int(d["v1"] * 0.62)]
    cur = v1 + int(d["v1"] * 0.86)
    for g in [12, 10, 9, 8, 7, 6, 5, 5, 4]:
        t.append(cur)
        cur += g
    T["t"] = t
    T["h2"] = v2 + key("v2", 0.45)
    # S1 — the ID cards drop and absorb the pile
    s1 = v2 + d["v2"] + 10
    T["s1"] = s1
    v3 = s1 + 4
    T["absorb"] = max(s1 + 14, t[-1] + 12)
    T["h3"] = max(v3 + max(16, key("v3", 0.4) - 6), T["absorb"] + 6 * 3 + 21)
    # S2/S3 — 뮤즈, 피클 introductions with their skill cards
    s2 = max(v3 + d["v3"] + 8, T["h3"] + 10 + 81)
    T["s2"] = s2
    v4 = s2 + 8
    T["mu"] = cue("v4", v4, [0.18, 0.32, 0.48, 0.66])
    s3 = max(v4 + d["v4"] + 8, s2 + 72)
    T["s3"] = s3
    v5 = s3 + 8
    T["pk"] = cue("v5", v5, [0.35, 0.6])
    # S4–S6 — the phone day
    s4 = max(v5 + d["v5"] + 12, s3 + 62, T["pk"][1] + 80)
    T["s4"] = s4
    v6 = s4 + 20
    s5 = max(v6 + d["v6"] + 24, s4 + 198)
    T["s5"] = s5
    v7 = s5 + 8
    s6 = max(v7 + d["v7"] + 18, s5 + 186)
    T["s6"] = s6
    v8 = s6 + 14
    # S7 — the twist: "직접" → the hurdles → the expert does it with you
    s7 = max(v8 + d["v8"] + 16, s6 + 126)
    T["s7"] = s7
    v9a = s7 + 8
    v9b = v9a + d["v9a"] + 10
    T["c1"] = v9b
    T["c2"] = v9b + key("v9b", 0.45)
    T["c3"] = T["c2"] + 10
    v9c = v9b + d["v9b"] + 12
    T["dz"] = cue("v9c", v9c, [0.0, 0.25, 0.45, 0.72])
    T["c4"] = v9c
    v10 = v9c + d["v9c"] + 16
    T["swA"] = v10
    T["x"] = cue("v10", v10, [0.12, 0.3, 0.55])
    T["swC"] = v10 + key("v10", 0.5)
    T["tg"] = [max(T["x"][0], v10 + 18) + 34 + 18 * i for i in range(4)]
    T["on"] = max(T["swC"] + 14, T["tg"][3] + 16)
    # S8 — end card
    s8 = max(T["on"] + 56, v10 + d["v10"] + 16)
    T["s8"] = s8
    v11 = s8 + 30
    T["e1"] = v11
    v12 = v11 + d["v11"] + 8
    T["cta"] = v12
    T["press"] = v12 + d["v12"] + 4
    T["end"] = T["press"] + 40

    vo_starts = dict(v1=v1, v2=v2, v3=v3, v4=v4, v5=v5, v6=v6, v7=v7, v8=v8, v9a=v9a, v9b=v9b, v9c=v9c, v10=v10, v11=v11, v12=v12)
    return T, vo_starts
