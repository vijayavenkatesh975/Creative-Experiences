const duration = 6.55;
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import { createRig } from "../studio/rig";
const $ = (s) => document.querySelector(s),
  id = (s) => $("#" + s),
  click = (s, f) => id(s)?.addEventListener("click", f);
const stage = $("main"),
  art = id("art"),
  body = document.body,
  panel = $("aside");
// Motion easing curves weighted by object type
// Heavy objects: ease-in-out with slower velocity
// Light objects: spring dynamics with overshoot
// Liquid: smooth bezier with wave pattern
// Mechanical: precise cubic-bezier paths
const easing = {
  // Standard ease-out
  standard: (v) => clamp(v) ** 2 * (3 - 2 * clamp(v)),
  // Heavy object inertia
  heavy: (v) => {
    const t = clamp(v);
    return t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2;
  },
  // Light/spring dynamics with overshoot
  spring: (v, stiffness = 0.3, damping = 0.2) => {
    const t = clamp(v);
    const velocity = -stiffness * t + damping * (1 - t);
    return t + velocity * 0.16;
  },
  // Liquid motion with wave pattern
  liquid: (v) => {
    const t = clamp(v);
    return 0.5 * (1 - cos(t * PI)) * (1 + 0.1 * sin(t * 8));
  },
  // Mechanical precision
  mechanical: (v) => {
    const t = clamp(v);
    return 3 * t * t - 2 * t * t * t;
  },
  // Anticipation before action
  anticipate: (v) => {
    const t = clamp(v);
    return t < 0.3 ? 0 : 2.5 * pow(t - 0.3, 3) * (1 - t);
  },
  // Follow-through with gradual decay
  followthrough: (v, lastV = 0) => {
    const t = clamp(v);
    const decay = 0.85;
    return t * decay + lastV * (1 - decay);
  },
};
const names = [
  "The spark",
  "Creative direction",
  "Product advertising",
  "Digital experiences",
  "Motion design",
  "Beyond the scroll",
];
const titles = [
  "Beyond|the scroll",
  "Through|our lens",
  "From idea|to product",
  "Made for|every screen",
  "Motion|without limits",
  "Creative|Experiences",
];
const subtitles = [
  "We don’t just build websites.<br>We create experiences.",
  "A closer look at the optics behind the shot.",
  "Forma 35  /  An original camera concept.",
  "One campaign, from desktop to mobile.",
  "Liquid chrome takes on a new shape.",
  "This is just the beginning.",
];
const stops = [0, 1.23, 2.69, 3.36, 4.81, 6];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let draw,
  quality = navigator.hardwareConcurrency >= 8 ? 3 : 2,
  birth = 1;
let position = 0,
  target = 0,
  px = 0,
  py = 0,
  playing = false,
  capture = false,
  prev = "",
  last = 0,
  frames = [],
  start = 0,
  running = false,
  limit = 0.55,
  replayAt = null,
  introAt = 0;
const clamp = (v) => Math.max(0, Math.min(1, v)),
  smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const buttons = names.map((name, i) => {
  const b = document.createElement("button");
  b.title = name;
  b.ariaLabel = name;
  b.onclick = () => seek(stops[i]);
  $("nav").append(b);
  id("scene").add(new Option(name));
  return b;
});
const range = () => document.documentElement.scrollHeight - innerHeight;
function seek(v) {
  target = v;
  scrollTo(0, (v / 6) * range());
  wake();
}
onscroll = () => {
  if (!capture) {
    target = (scrollY / Math.max(1, range())) * 6;
    if (target > 5.997) target = 6;
    wake();
  }
};
onpointermove = (e) => {
  if (!capture && !motion.matches) {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
    wake();
  }
};
const format = (n) => "0" + (n + 1);
function paint(p) {
  const loop = smooth((p - 6) / 0.55);
  const n = loop > 0.5 ? 0 : Math.min(5, Math.floor(p));
  const w = stage.clientWidth,
    h = stage.clientHeight,
    m = w < h;
  const title = titles[n];
  const key = title + w + "-" + h;
  if (prev !== key) {
    prev = key;
    id("tag").textContent = format(n) + "  /  " + names[n];
    id("sub").innerHTML = subtitles[n];
    id("counter").innerHTML =
      "<strong>" + format(n) + "</strong> &nbsp;/&nbsp; 06";
    const heading = $("h1");
    heading.innerHTML =
      title
        .split("|")
        .map((line) => [...line].map((c) => "<span>" + c + "</span>").join(""))
        .join("<br>") + "<em></em>";
    heading.ariaLabel = title.replaceAll("|", " ");
    heading.style.fontSize = "";
    const max = (m ? 0.89 : n === 3 ? 0.385 : 0.44) * w;
    const needed = Math.max(
      ...title.split("|").map((line) => {
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.font = getComputedStyle(heading).fontSize + ' "Bebas Neue"';
        return ctx.measureText(line).width;
      }),
    );
    if (needed > max)
      heading.style.fontSize =
        (parseFloat(getComputedStyle(heading).fontSize) * max) / needed + "px";
  }
  const still = motion.matches && !capture;
  const [a, b, c, d] = [
    [-1, 0, 0.61, 0.91],
    [1, 1.14, 1.43, 1.72],
    [2.21, 2.55, 2.83, 3],
    [3.02, 3.25, 3.55, 3.75],
    [4.05, 4.31, 4.84, 5],
    [5.06, 5.5, 6, 6.28],
  ][n];
  const reel = capture || body.classList.contains("capture");
  const alpha = still
    ? 1
    : loop > 0.5
      ? reel
        ? 0
        : smooth((loop - 0.5) * 2)
      : smooth((p - a) / (b - a)) *
        (1 - smooth((p - c) / (d - c))) *
        (n === 0 ? smooth(reel ? p * 4 : birth * 1.7) : 1);
  id("copy").style.opacity = alpha;
  $("h1")
    .querySelectorAll("span")
    .forEach(
      (e, i) =>
        (e.style.transform =
          alpha === 1
            ? "none"
            : "translate3d(0," +
              (1 - alpha) * (12 + i * 3) +
              "px," +
              (1 - alpha) * i * 7 +
              "px)"),
    );
  const final = n === 5 && p > 5.5 && p <= 6;
  stage.classList.toggle("finish", n === 5);
  id("end").style.display = final ? "flex" : "none";
  id("next").style.visibility = final ? "hidden" : "visible";
  buttons.forEach((btn, i) => {
    btn.style.setProperty(
      "--p",
      i < n ? "100%" : i === n ? 28 + 72 * clamp(p - n) + "%" : "0%",
    );
    btn.setAttribute("aria-current", i === n ? "step" : "false");
  });
  let time = still ? stops[n] : p;
  if (!reel && time < 0.61)
    time = 0.39 * birth + time * (1 - (0.39 * birth) / 0.61);
  if (loop) time = 6 + 0.55 * loop;
  const x = capture || still ? 0 : px,
    y = capture || still ? 0 : py;
  if (draw) draw(time, w, h, x, y, quality, reel);
  else {
    stage.classList.add("flat");
    art.style.backgroundImage = "url(/studio/f" + n + ".webp)";
  }
}
let request = 0;
function wake() {
  if (running && !request && !document.hidden)
    request = requestAnimationFrame(tick);
}
function tick(t) {
  try {
    animate(t);
  } catch (error) {
    fail(error);
  }
}
function animate(t) {
  request = 0;
  const dt = t - last;
  last = t;

  if (replayAt !== null) {
    if (capture || target < 5.7) replayAt = null;
    else {
      const k = clamp((t - replayAt) / 1650);
      paint(6 + 0.55 * k);
      if (k < 1) return wake();
      replayAt = null;
      position = 0;
      return seek(0);
    }
  }
  if (birth < 1)
    birth =
      target > 0 || capture ? 1 : 0.55 + 0.45 * smooth((t - introAt) / 850);
  if (playing && limit === duration) {
    const elapsed = (t - start) / 1000 / Number(id("duration").value);
    position = target =
      from() + (span() === duration ? elapsed % 1 : clamp(elapsed)) * span();
    if (elapsed >= 1 && span() !== duration) pause();
  }
  const reachable = Math.min(limit, target);
  const diff = reachable - position;
  position +=
    diff * (motion.matches ? 1 : 1 - Math.exp(-Math.min(48, dt) / 78));
  if (Math.abs(diff) < 0.0003) position = reachable;
  paint(position, Math.abs(diff));
  body.dataset.position = position.toFixed(3);
  if (dt > 0 && dt < 150 && (playing || diff)) {
    frames.push(dt);
    if (frames.length === 36) {
      const avg = frames.reduce((a, b) => a + b) / 36;
      quality = Math.min(
        4,
        Math.max(0, quality + (avg > 23 ? -1 : avg < 17.4 ? 1 : 0)),
      );
      frames = [];
    }
  }
  sonify(position, Math.abs(diff));
  if (birth < 1 || (playing && limit === duration) || position !== reachable)
    wake();
}
onresize = () => {
  if (capture) fit();
  else window.onscroll();
  wake();
};

document.onvisibilitychange = wake;
click("next", () => seek(stops.find((t) => t > position + 0.04) ?? 6));
click("replay", () => {
  if (motion.matches) return seek(0);
  replayAt = performance.now();
  wake();
});
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.();
}
click("full", fullscreen);
click("expand", fullscreen);
const from = () => Math.max(0, id("scene").selectedIndex - 1),
  span = () =>
    id("scene").selectedIndex ? (from() === 5 ? 1.55 : 0.999) : duration;
function fit() {
  const [a, b] = id("ratio").value.split(":").map(Number);
  const unit = Math.min(innerWidth / a, innerHeight / b);
  stage.style.width = a * unit + "px";
  stage.style.height = b * unit + "px";
  wake();
}
function pause() {
  playing = false;
  id("play").textContent = "Play";
}
function play() {
  if (playing) return pause();
  if (position >= from() + span() - 0.0011) position = from();
  start =
    performance.now() -
    ((position - from()) / span()) * Number(id("duration").value) * 1000;
  playing = true;
  id("play").textContent = "Pause";
  wake();
}
click("record", () => {
  capture = true;
  panel.hidden = false;
  body.className = "capture";
  position = target = from();
  fit();
});
click("play", play);
click("reset", () => {
  pause();
  position = target = from();
  play();
});
click("exit", () => {
  pause();
  panel.hidden = true;
  capture = false;
  body.className = "";
  stage.removeAttribute("style");
  window.onscroll();
});
click("hide", () => body.classList.add("clean"));
stage.onclick = () => body.classList.remove("clean");
onkeydown = (e) => {
  if (capture && e.key === "Escape") body.classList.remove("clean");
  if (capture && e.code === "Space" && e.target === body) {
    e.preventDefault();
    play();
  }
};
id("ratio").onchange = fit;
id("scene").onchange = () => {
  pause();
  position = target = from();
  wake();
};
id("duration").onchange = pause;
let ac,
  gain,
  filter,
  beat = -1;
click("sound", async () => {
  if (!ac) {
    ac = new AudioContext();
    gain = ac.createGain();
    filter = ac.createBiquadFilter();
    const noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
    gain.gain.value = 0.13;
    filter.frequency.value = 180;
    await ac.resume();
  } else if (ac.state === "running") await ac.suspend();
  else await ac.resume();
  $("#sound span").textContent =
    ac.state === "running" ? "Sound on" : "Sound off";
  $("#sound b").style.color = ac.state === "running" ? "white" : "";
  wake();
});
function sonify(p, v) {
  if (ac?.state !== "running") return;
  const t = ac.currentTime;
  filter.frequency.setTargetAtTime(
    180 + Math.min(1300, v * 1900) + 350 * Math.sin(p * Math.PI) ** 8,
    t,
    0.05,
  );
  filter.frequency.setTargetAtTime(180, t + 0.08, 0.2);
  if (beat !== Math.floor(p * 2)) {
    beat = Math.floor(p * 2);
    const o = ac.createOscillator(),
      g = ac.createGain();
    o.frequency.value = 130;
    o.frequency.exponentialRampToValueAtTime(32, t + 0.37);
    g.gain.value = 0.24;
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + 0.7);
  }
}

const canvas = id("world");
function phase(name, label) {
  body.dataset.state = name;
  performance.mark(name);
  if (label) $("output").value = label;
}
function fail(error) {
  running = false;
  cancelAnimationFrame(request);
  request = 0;
  clearTimeout(window.bootTimer);
  console.error(error);
  window.recover("Unable to render this scene");
}
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  running = false;
  cancelAnimationFrame(request);
  request = 0;
  clearTimeout(window.bootTimer);
  window.recover("Graphics interrupted");
});
canvas.addEventListener("webglcontextrestored", () => {
  if (sessionStorage.getItem("restoring")) return;
  sessionStorage.setItem("restoring", "1");
  location.reload();
});
addEventListener("pagehide", (e) => {
  if (!e.persisted) {
    running = false;
    draw?.dispose();
  }
});
function boot() {
  try {
    phase("critical", "Preparing light and particles");
    if (canvas.getContext("webgl2", { alpha: true, antialias: true })) {
      draw = createRig(canvas);
      if (typeof draw !== "function") throw Error("Invalid renderer");
      body.dataset.mode = "webgl";
    } else {
      body.dataset.mode = "unsupported";
      limit = duration;
    }
    phase("renderer", "Drawing the first frame");
    birth = motion.matches ? 1 : 0.55;
    paint(0);
    phase("first-frame");
    requestAnimationFrame(() => {
      if (body.dataset.state !== "first-frame") return;
      clearTimeout(window.bootTimer);
      id("load").hidden = true;
      phase("interactive");
      running = true;
      introAt = performance.now();
      window.onscroll();
      document.fonts.ready.then(() => {
        prev = "";
        wake();
      });
      if (!draw) return;
      phase("background");
      draw.modelReady = () => {
        limit = 2.68;
        wake();
      };
      draw
        .prepare()
        .then(() => {
          limit = duration;
          window.frame = (p) => {
            birth = 1;
            pause();
            position = target = p;
            paint(p);
          };
          if (!running) return;
          phase("ready");
          wake();
          setTimeout(() => sessionStorage.removeItem("restoring"), 15000);
        })
        .catch((error) => {
          if (running) fail(error);
        });
    });
  } catch (error) {
    fail(error);
  }
}
requestAnimationFrame(() => requestAnimationFrame(boot));
for (const el of [id("next"), id("replay")]) {
  el.onpointermove = (e) => {
    if (e.pointerType !== "mouse" || motion.matches) return;
    const r = el.getBoundingClientRect();
    el.style.translate =
      (e.clientX - r.left - r.width / 2) * 0.1 +
      "px " +
      (e.clientY - r.top - r.height / 2) * 0.16 +
      "px";
  };
  el.onpointerleave = () => (el.style.translate = "");
}
