// Scroll is the playhead. Requests for an old seek must never replace the current drawing.
export function pressFilm(el, reduced) {
  const canvas = el.querySelector("canvas"),
    ctx = canvas.getContext("2d"),
    name = el.querySelector("h2"),
    index = el.querySelector("small");
  const compact =
    matchMedia("(max-width:700px)").matches || navigator.connection?.saveData;
  const cache = new Map(),
    loading = new Map(),
    bad = new Set();
  const chapters = [
    "The split.",
    "Into the pulp.",
    "Two streams.",
    "The pour.",
    "Ice cold.",
  ];
  const keys = [0, 0.18, 0.32, 0.5, 0.84];
  const limit = compact ? 9 : 15;
  let visible = false,
    target = 0,
    direction = 1,
    plan = [],
    queued = false;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const path = (i) =>
    "/press/" +
    (compact ? "small/" : "") +
    (i < 32
      ? "o" + String(i).padStart(2, "0")
      : "j" + String(i - 32).padStart(3, "0")) +
    ".webp";
  function draw() {
    queued = false;
    if (!visible) return;
    const find = (key) => {
      if (cache.has(key)) return cache.get(key);
      let nearest;
      for (let k of cache.keys())
        if (
          (key < 32) === (k < 32) &&
          (nearest == null || Math.abs(k - key) < Math.abs(nearest - key))
        )
          nearest = k;
      return cache.get(nearest);
    };
    const fruit = find(Math.min(31, target)),
      juice = find(Math.max(32, target));
    if (!fruit && !juice) return;
    const u = clamp((target - 29) / 8);
    if ((target >= 37 && !juice) || (target < 32 && !fruit)) return;
    canvas.style.background = "none";
    ctx.clearRect(0, 0, 440, 660);
    if (fruit && u < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - u;
      // Match the macro lens to the tall frame, then track the jets down.
      const crop = clamp((target - 19) / 10);
      const h = 489 + 171 * crop;
      ctx.drawImage(fruit, 220 - h * 0.45, (660 - h) / 2 - u * 240, 0.9 * h, h);
      ctx.restore();
    }
    if (juice && target >= 32) ctx.drawImage(juice, 0, 0, 440, 660);
  }
  function queue() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(draw);
    }
  }
  async function decode(i) {
    const controller = new AbortController();
    loading.set(i, controller);
    try {
      const r = await fetch(path(i), { signal: controller.signal });
      if (!r.ok) throw Error();
      const picture = await createImageBitmap(await r.blob());
      if (
        controller.signal.aborted ||
        !visible ||
        Math.abs(i - target) > limit + 3
      ) {
        picture.close();
        return;
      }
      cache.set(i, picture);
      if (cache.size > limit) {
        const oldest = [...cache.keys()].sort(
          (a, b) => Math.abs(b - target) - Math.abs(a - target),
        )[0];
        cache.get(oldest).close();
        cache.delete(oldest);
      }
      if (i === target || !cache.has(target) || (i === 31 && target < 37))
        queue();
    } catch {
      if (controller.signal.aborted) return;
      bad.add(i);
      if (!cache.size)
        canvas.style.background = "center / contain no-repeat url(/b0.webp)";
    } finally {
      if (loading.get(i) === controller) loading.delete(i);
      pump();
    }
  }
  function pump() {
    while (visible && loading.size < 3 && plan.length) {
      const i = plan.shift();
      if (i >= 0 && i <= 185 && !loading.has(i) && !cache.has(i) && !bad.has(i))
        decode(i);
    }
  }
  function cancelStale(all = false) {
    for (const [i, controller] of loading) {
      if (all || Math.abs(i - target) > limit + 3) {
        loading.delete(i);
        controller.abort();
      }
    }
  }
  let idle,
    lastProgress = -1;
  function anticipate() {
    if (!visible) return;
    plan = [
      target,
      target + direction,
      target - direction,
      ...Array.from(
        { length: document.body.dataset.quality === "lite" ? 2 : 6 },
        (_, j) => target + (j + 2) * direction,
      ),
    ];
    if (target >= 30 && target < 37) plan.unshift(31);
    pump();
  }
  function scrub(progress) {
    const u = clamp(progress),
      chapter = keys.filter((v) => u >= v).length - 1;
    if (name && name.textContent !== chapters[chapter]) {
      name.textContent = chapters[chapter];
      index.textContent = "THE PRESS   /   0" + (chapter + 1);
      if (!reduced)
        name.animate(
          [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
          300,
        );
    }
    if (u !== lastProgress) {
      el.style.setProperty("--p", u);
      lastProgress = u;
    }
    const next = Math.round(
      u < 0.32 ? (u * 31) / 0.32 : 32 + ((u - 0.32) * 153) / 0.68,
    );
    if (next === target && (cache.has(next) || loading.has(next))) return;
    const stride = Math.abs(next - target);
    if (stride) direction = Math.sign(next - target);
    target = next;
    if (!visible) return;
    clearTimeout(idle);
    cancelStale();
    if (stride > 3) {
      // Prioritize the actual seek. Speculative frames can wait for the scroll to slow.
      plan = target >= 32 && target < 37 ? [target, 31] : [target];
      pump();
      idle = setTimeout(anticipate, 120);
    } else anticipate();
    queue();
  }
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible) scrub(+el.style.getPropertyValue("--p"));
      else {
        clearTimeout(idle);
        plan = [];
        cancelStale(true);
        bad.clear();
        for (const f of cache.values()) f.close();
        cache.clear();
      }
    },
    { rootMargin: "-1px" },
  ).observe(el);
  return scrub;
}
