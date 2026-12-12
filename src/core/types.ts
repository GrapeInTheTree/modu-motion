import type React from "react";

// Everything Root.tsx needs to register one video (and its optional still thumbnail).
export type VideoDef = {
  id: string; // Remotion composition id, also the folder name under src/videos and public/videos
  title: string; // human title, shown in docs
  component: React.FC;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
  thumbnail?: React.FC; // rendered as `<id>-thumb`, a 1-frame still
};
