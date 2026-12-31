export function sparks(ctx: CanvasRenderingContext2D, scene: number) {
  const bursts: { x: number; y: number; born: number; color: string }[] = [];
  let last = 0;
  function add(e: PointerEvent) {
    if ((e.target as Element).closest("input,textarea,nav,.share,select"))
      return;
    const t = performance.now();
    if (
      e.type === "pointermove" &&
      (t - last < 55 || (scene !== 0 && !e.buttons))
    )
      return;
    last = t;
    if (e.type === "pointerdown" || scene === 7) {
      bursts.push({
        x: e.clientX,
        y: e.clientY,
        born: t,
        color: ["#fdd381", "#ff97b8", "#8cdeff", "#e7bdff"][
          scene === 7 ? Math.floor(Math.random() * 4) : 0
        ],
      });
      if (bursts.length > 8) bursts.shift();
    } else {
      const star = document.createElement("i");
      star.className = "glint";
      star.style.left = e.clientX + "px";
      star.style.top = e.clientY + "px";
      document.body.append(star);
      star.animate(
        [
          { opacity: 1 },
          {
            opacity: 0,
            transform: "translateY(-25px) scale(.1) rotate(160deg)",
          },
        ],
        { duration: 590 },
      ).onfinish = () => star.remove();
    }
  }
  window.addEventListener("pointerdown", add);
  window.addEventListener("pointermove", add);
  return {
    draw(now: number) {
      const big = scene === 7;
      while (bursts.length && now - bursts[0].born > 1500) bursts.shift();
      for (const b of bursts) {
        const t = Math.max(0, (now - b.born) / 1000);
        ctx.globalAlpha = (1 - t / 1.5) ** 2;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = big ? 2 : 1;
        ctx.beginPath();
        for (let i = 0; i < (big ? 90 : 24); i++) {
          const a = i * 2.4,
            v =
              (big ? Math.min(300, innerWidth * 0.42) : 65) *
              (0.45 + 0.55 * Math.sin(i * 17) ** 2);
          for (let k of [Math.max(0, t - 0.04), t]) {
            const d = v * (1 - Math.exp(-k * 3));
            const x = b.x + Math.sin(a) * d,
              y = b.y + Math.cos(a) * d + 65 * k * k;
            if (k === t) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
        }
        ctx.stroke();
      }
    },
    stop() {
      window.removeEventListener("pointerdown", add);
      window.removeEventListener("pointermove", add);
    },
  };
}
