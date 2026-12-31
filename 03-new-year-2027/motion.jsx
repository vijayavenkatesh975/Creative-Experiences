import React from "react";
import {
  Composition,
  registerRoot,
  useCurrentFrame,
  Img,
  staticFile,
} from "remotion";
function Swirl() {
  const u = useCurrentFrame() / 32;
  return (
    <Img
      src={staticFile("swirl.webp")}
      style={{
        width: 480,
        transform:
          "rotate(" +
          u * 360 +
          "deg) scale(" +
          (1 + 0.12 * Math.sin(u * 6.283)) +
          ")",
      }}
    />
  );
}
registerRoot(() => (
  <Composition
    id="Swirl"
    component={Swirl}
    width={480}
    height={480}
    fps={24}
    durationInFrames={32}
  />
));
