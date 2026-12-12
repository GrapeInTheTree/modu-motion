import "./core/fonts";
import React from "react";
import { Composition, Folder } from "remotion";
import { VIDEOS } from "./videos";

export const RemotionRoot: React.FC = () => (
  <>
    {VIDEOS.map((v) => (
      <Folder key={v.id} name={v.id}>
        <Composition id={v.id} component={v.component} durationInFrames={v.durationInFrames} fps={v.fps} width={v.width} height={v.height} />
        {v.thumbnail ? <Composition id={`${v.id}-thumb`} component={v.thumbnail} durationInFrames={1} fps={v.fps} width={v.width} height={v.height} /> : null}
      </Folder>
    ))}
  </>
);
