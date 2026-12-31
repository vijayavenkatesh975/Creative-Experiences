import { sparks } from "./sparks";
import { useEffect, useRef } from "react";
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export default function Visual({ n, active }: { n: number; active: boolean }) {
  let ref = useRef<HTMLCanvasElement>(null),
    stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancel: undefined | (() => void),
      live = true;
    if ((n >= 6 || (active && n >= 4)) && !document.hidden)
      import("./stage")
        .then((m) => {
          if (live) cancel = m.mount(stage.current!, n, still);
        })
        .catch(() => {});
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    const fx = still ? null : sparks(ctx, n);
    let id = 0,
      t = 0,
      last = 0;
    let points = Array.from({ length: innerWidth < 600 ? 85 : 190 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.7,
    }));
    function frame(now: number) {
      if (!still) id = requestAnimationFrame(frame);
      if (now - last < 30 && last) return;
      last = now;
      t = now / 1000;
      if (c.width !== innerWidth || c.height !== innerHeight) {
        c.width = innerWidth;
        c.height = innerHeight;
      }
      const w = c.width,
        h = c.height;
      ctx.clearRect(0, 0, w, h);
      points.forEach(({ x, y, r }, i) => {
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * r + i);
        ctx.fillStyle = "#ffdc9a";
        ctx.beginPath();
        ctx.arc(
          x * w + 12 * Math.sin(t * r * 0.4),
          (y * h - ((t * r * 8) % h) + h) % h,
          r,
          0,
          7,
        );
        ctx.fill();
        if (n === 4 && i < 7) {
          ctx.shadowBlur = 16;
          ctx.shadowColor = "#ff9900";
          ctx.fillStyle = "#ffb054";
          ctx.fillRect(x * w, (y * h - ((t * 18) % h) + h) % h, 5 * r, 8 * r);
          ctx.shadowBlur = 0;
        }
        if (n === 7 || (active && n === 2)) {
          for (let j = 0; j < 4; j++) {
            const u = (t + j * 0.63) % 2.5,
              a = x * 6.28,
              v = (0.28 + y) * Math.min(w, h) * 0.24;
            ctx.globalAlpha = Math.max(0, 1 - u * 0.45);
            ctx.strokeStyle = ["#ffbb68", "#f397bd", "#ffe4aa", "#bdaaff"][j];
            ctx.beginPath();
            for (let k of [u, u + 0.045])
              ctx.lineTo(
                w * (0.13 + j * 0.24) + Math.sin(a) * v * k,
                h * (0.18 + 0.35 * (j % 2)) + Math.cos(a) * v * k + 58 * k * k,
              );
            ctx.stroke();
          }
          if (n === 7) {
            ctx.fillStyle = i % 2 ? "#ffb061" : "#ebb0df";
            ctx.fillRect(
              x * w,
              (y * h + t * 100 * r) % h,
              4 * Math.cos(i + t * 5),
              7,
            );
          }
        }
      });
      fx?.draw(now);
    }

    frame(performance.now());
    return () => {
      fx?.stop();
      live = false;
      cancel?.();
      cancelAnimationFrame(id);
    };
  }, [n, active]);
  return (
    <>
      <canvas ref={ref} />
      <div className="stage" ref={stage} />
    </>
  );
}
