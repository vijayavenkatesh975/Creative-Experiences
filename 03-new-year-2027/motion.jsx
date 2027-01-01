import React from "react";
import {
  registerRoot,
  Composition,
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  interpolate,
  spring,
} from "remotion";
function Five() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse,#ffc244,#f95718)",
        overflow: "hidden",
      }}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        let u = spring({ fps: 24, frame: f - i * 3, config: { damping: 14 } });
        let offset = i - 2;
        return (
          <React.Fragment key={i}>
            <Img
              src={staticFile("f" + [1, 5, 6, 9, 10][i] + ".webp")}
              style={{
                position: "absolute",
                width: 125,
                top: 180 + 100 * Math.sin(i * 4 + f / 12),
                left: 370 + offset * (145 + u * 50),
                transform:
                  "rotate(" + (f * 3 + i * 30) + "deg) scale(" + u + ")",
              }}
            />
            <Img
              src={staticFile("b" + i + ".webp")}
              style={{
                position: "absolute",
                height: 295,
                top: 90 + 450 * (1 - u),
                left: 369 + offset * 127,
                transform:
                  "scale(" +
                  (1.12 - 0.08 * Math.abs(offset)) +
                  ") rotate(" +
                  (offset * 6 * (1 - u) + 4 * Math.sin(f / 12 + i)) +
                  "deg)",
                filter: "drop-shadow(5px 12px 8px #551d0033)",
              }}
            />
          </React.Fragment>
        );
      })}
      <div
        style={{
          textAlign: "center",
          marginTop: 414,
          font: "bold 22px sans-serif",
          color: "#fff6df",
          letterSpacing: 3,
          opacity: interpolate(f, [20, 34], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        FRESHNESS IN EVERY SCROLL.
      </div>
    </AbsoluteFill>
  );
}
registerRoot(() => (
  <Composition
    id="Five"
    component={Five}
    width={850}
    height={478}
    fps={24}
    durationInFrames={60}
  />
));
