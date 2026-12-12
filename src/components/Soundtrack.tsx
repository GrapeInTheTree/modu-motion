import React from "react";
import { Audio, getStaticFiles, staticFile } from "remotion";

// Plays public/videos/<id>/soundtrack.wav once `npm run soundtrack -- <id>` has built it; silent until then,
// so a brand-new video previews before it has any sound.
export const Soundtrack: React.FC<{ id: string }> = ({ id }) => {
  const file = `videos/${id}/soundtrack.wav`;
  return getStaticFiles().some((f) => f.name === file) ? <Audio src={staticFile(file)} /> : null;
};
