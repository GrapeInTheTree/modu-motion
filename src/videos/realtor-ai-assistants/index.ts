import type { VideoDef } from "../../core/types";
import { Video } from "./Video";
import { Thumbnail } from "./Thumbnail";
import { FPS, T } from "./timeline";

export const realtorAiAssistants: VideoDef = {
  id: "realtor-ai-assistants",
  title: "공인중개사반 — AI 비서 둘을 직원처럼",
  component: Video,
  durationInFrames: T.end,
  fps: FPS,
  width: 1080,
  height: 1920,
  thumbnail: Thumbnail,
};
