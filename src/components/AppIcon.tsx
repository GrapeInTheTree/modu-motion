import React from "react";
import { Img, staticFile } from "remotion";

// App icon tile from public/apps/<file>.png, with the iOS-style corner radius.
export const AppIcon: React.FC<{ file: string; size: number }> = ({ file, size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, overflow: "hidden", boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)", flexShrink: 0 }}>
    <Img src={staticFile(`apps/${file}.png`)} style={{ width: size, height: size, display: "block" }} />
  </div>
);
