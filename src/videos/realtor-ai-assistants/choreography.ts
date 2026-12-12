// The phone scenes (S2–S7) were choreographed once on a fixed "act clock" (act.json).
// timeline.json moves each scene's start to fit the voice-over; toActFrame maps a real frame back
// onto the act clock, so the choreography stretches with the VO instead of being re-keyed by hand.
import act from "./act.json";
import { T } from "./timeline";

export const ACT = act;

const REAL = [T.s2, T.s3, T.s4, T.s5, T.s6, T.s7];
const ACTS = [ACT.s2, ACT.s3, ACT.s4, ACT.s5, ACT.s6, ACT.s7];

export const toActFrame = (f: number) => {
  if (f <= REAL[0]) return f - (REAL[0] - ACTS[0]);
  for (let i = 1; i < REAL.length; i++) {
    if (f <= REAL[i]) return ACTS[i - 1] + ((f - REAL[i - 1]) * (ACTS[i] - ACTS[i - 1])) / (REAL[i] - REAL[i - 1]);
  }
  return f - (REAL[REAL.length - 1] - ACTS[ACTS.length - 1]);
};
