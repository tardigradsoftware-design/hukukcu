import React from "react";
import { AbsoluteFill } from "remotion";
import { MOTIONS, type MotionKey } from "./motions";

// Kütüphane bileşenini varsayılan + verilen proplarla tek başına gösterir (test için)
export const Lab: React.FC<{ motion: MotionKey; props?: Record<string, unknown> }> = ({ motion, props }) => {
  const m = MOTIONS[motion];
  const Comp = m.component as React.FC<Record<string, unknown>>;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <Comp {...(m.defaultProps as Record<string, unknown>)} {...props} />
    </AbsoluteFill>
  );
};
