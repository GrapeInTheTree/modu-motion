"""Lay the picture out on the voice-over (production/vo.json → timeline.json). Run `npm run timeline -- __SLUG__`."""


def build(vo, F):
    d = {k: F(v["dur"]) for k, v in vo.items()}  # line lengths in frames
    key = lambda lid, frac: F(vo[lid]["key"]) if vo[lid].get("key") is not None else int(d[lid] * frac)

    T = {}
    hook = 6
    T["hook"] = hook
    T["cards"] = hook + key("hook", 0.5)  # the cards drop on the key word
    T["stamp"] = hook + d["hook"] + 30
    cta = T["stamp"] + 24
    T["cta"] = cta
    T["end"] = cta + d["cta"] + 36
    return T, {"hook": hook, "cta": cta}
