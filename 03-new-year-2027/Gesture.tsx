import { useRef, useEffect } from "react";
import gsap from "gsap";
import { still } from "./Visual";

export function Clock({ finish }: { finish: () => void }) {
  const dial = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = dial.current!,
      ring = button.querySelector("circle")!,
      hand = button.querySelector("b")!,
      label = button.querySelector("span")!,
      sky = button.parentElement!.querySelector(".sky")!;
    let start = 0,
      angle = 0,
      progress = 0,
      done = false;
    const timeline = gsap
      .timeline({
        paused: true,
        onComplete: () => {
          done = true;
          finish();
        },
      })
      .to(ring, { strokeDashoffset: 0, duration: 1, ease: "none" }, 0)
      .to(hand, { rotate: still ? 0 : 720, duration: 1, ease: "none" }, 0)
      .to(
        sky,
        {
          transformOrigin: "71% 49%",
          transform: still ? "none" : "scale(1.18)",
          filter: "brightness(1.6) saturate(1.4)",
          duration: 1,
        },
        0,
      );
    const direction = (e: PointerEvent) => {
      let r = button.getBoundingClientRect();
      return Math.atan2(
        e.clientY - r.y - r.height / 2,
        e.clientX - r.x - r.width / 2,
      );
    };
    function down(e: PointerEvent) {
      if (done || !e.isPrimary) return;
      button.setPointerCapture(e.pointerId);
      angle = direction(e);
      start = performance.now();
      progress = 0;
      timeline.timeScale(0.78).play(0);
      label.textContent = "Keep holding…";
    }
    function move(e: PointerEvent) {
      if (!button.hasPointerCapture(e.pointerId) || done) return;
      const a = direction(e);
      progress +=
        Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle))) / 5;
      angle = a;
      timeline.progress(Math.min(1, Math.max(timeline.progress(), progress)));
    }
    function up(e: PointerEvent) {
      if (done) return;
      label.textContent = "Hold or turn";
      if (e.type === "pointerup" && performance.now() - start >= 1150)
        timeline.progress(1);
      else if (e.type === "pointerup" && performance.now() - start < 350)
        timeline.timeScale(2).play();
      else timeline.timeScale(2).reverse();
    }
    button.onpointerdown = down;
    button.onpointermove = move;
    button.onpointerup = up;
    button.onpointercancel = up;
    button.onclick = (e) => {
      if (e.detail === 0) timeline.timeScale(2).play();
    };
    return () => {
      timeline.revert();
    };
  }, []);
  return (
    <button className="dial" aria-label="Wind the clock to begin" ref={dial}>
      <svg viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="48"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset="100"
          fill="none"
          stroke="currentColor"
        />
      </svg>
      <b />
      <span>Hold or turn</span>
    </button>
  );
}
export function flick(change: (d: number) => void) {
  let dx = 0,
    x = 0,
    skip = false;
  function reset(el: HTMLElement) {
    el.style.translate = "";
    el.style.rotate = "";
    el.style.transition = "";
  }
  return {
    onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
      if (!e.isPrimary) return;
      const el = e.currentTarget;
      el.setPointerCapture(e.pointerId);
      dx = 0;
      x = e.clientX;
      skip = false;
      el.style.transition = "none";
    },
    onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
      const el = e.currentTarget;
      if (!el.hasPointerCapture(e.pointerId)) return;
      dx = e.clientX - x;
      if (!still) {
        el.style.translate = "calc(-50% + " + dx + "px) -50%";
        el.style.rotate = dx * 0.06 + "deg";
      }
    },
    onPointerCancel(e: React.PointerEvent<HTMLButtonElement>) {
      reset(e.currentTarget);
    },
    onPointerUp(e: React.PointerEvent<HTMLButtonElement>) {
      reset(e.currentTarget);
      if (Math.abs(dx) > 34) {
        skip = true;
        e.currentTarget.addEventListener(
          "click",
          (event) => event.stopPropagation(),
          { once: true },
        );
        change(dx < 0 ? 1 : -1);
      }
    },
    onClick(e: React.MouseEvent) {
      if (!skip || !e.detail) change(1);
      skip = false;
    },
  };
}
export function tilt(e: React.PointerEvent<HTMLButtonElement>) {
  if (still) return;
  const el = e.currentTarget,
    r = el.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height;
  el.style.transform =
    "perspective(420px) rotateY(" +
    (x - 0.5) * 32 +
    "deg) rotateX(" +
    (0.5 - y) * 32 +
    "deg) translateZ(14px)";
  el.style.setProperty("--shine", x * 100 + "% " + y * 100 + "%");
}
