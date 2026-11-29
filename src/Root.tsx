import React from "react";
import { CalculateMetadataFunction, Composition, staticFile } from "remotion";
import { Short } from "./Short";
import { Lab } from "./lab/Lab";
import type { Timeline, VideoProps } from "./types";

const FPS = 30;

const calc: CalculateMetadataFunction<VideoProps> = async ({ props }) => {
  let timeline = props.timeline;
  if (!timeline) {
    const res = await fetch(staticFile(`build/${props.id}_${props.kind}.json`));
    timeline = (await res.json()) as Timeline;
  }
  return {
    props: { ...props, timeline },
    durationInFrames: Math.ceil((timeline.duration + 0.8) * FPS),
  };
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="Kisa"
      component={Short}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={300}
      defaultProps={{ id: "VID_001", kind: "kisa", style: "illustrasyon" } as VideoProps}
      calculateMetadata={calc}
    />
    <Composition id="Lab" component={Lab as React.FC<any>} width={1080} height={1920} fps={FPS} durationInFrames={300} defaultProps={{ motion: "stampSlam" }} />
  </>
);
