import type { VideoDef } from "../../core/types";
import { Video } from "./Video";
import { FPS, T } from "./timeline";

export const __EXPORT__: VideoDef = {
  id: "__SLUG__",
  title: "__TITLE__",
  component: Video,
  durationInFrames: T.end,
  fps: FPS,
  width: 1080,
  height: 1920,
};
