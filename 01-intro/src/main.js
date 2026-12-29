import { duration, travel } from "./journeys";
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import { world } from "./world";
const $ = (s) => document.querySelector(s),
  id = (s) => $("#" + s),
  click = (s, f) => (id(s).onclick = f);
const stage = $("main"),
  art = id("art"),
  body = document.body,
  panel = $("aside");
const names = [
  "The beginning",
  "Product marketing",
  "Luxury",
  "Engineering",
  "Architecture",
  "Identity",
];
const titles = [
  "Beyond|the scroll",
  "Turn products|into experiences",
  "Make every detail|unforgettable",
  "Bring imagination|to life",
  "Build beyond|boundaries",
  "Creative|Experiences",
];
const subtitles = [
  "We don’t just build websites.<br>We create experiences.",
  "Bruma  /  Dark roast",
  "Orève  /  Eau de parfum",
  "Axis  /  Forged series",
  "Residence 01  /  At dusk",
  "This is just the beginning.",
];
const stops = [0, 1.72, 2.7, 3.65, 4.72, 6],
  files = ["chrome", "product0", "product1", "axis", "product2"];
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let draw,
  quality = navigator.hardwareConcurrency >= 8 ? 3 : 2;
try {
  draw = world(id("world"));
} catch (err) {
  console.warn(err.message);
  quality = 0;
}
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
  loaded = 0;
const clamp = (v) => Math.max(0, Math.min(1, v)),
  smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const layers = Array.from({ length: 12 }, (_, i) => {
  const el = document.createElement("div");
  art.append(el);
  return el;
});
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
    target = (scrollY / range()) * 6;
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
function paint(p, v = 0) {
  const trip = motion.matches && !capture ? null : travel(p);
  const loop = trip?.shot === 5 ? trip.t : 0;
  if (loop > 0.5) p = 0;
  else p = Math.min(p, 6);
  const n = Math.min(5, Math.floor(p)),
    u =
      motion.matches && !capture
        ? n === 0 && p < 0.3
          ? 0
          : n === 5
            ? 1
            : 0.72
        : p - n,
    w = stage.clientWidth,
    h = stage.clientHeight,
    m = w < h;
  const x = capture ? 0 : px,
    y = capture ? 0 : py;
  const question = n === 0 && u > 0.31,
    imagine = n === 5 && u < 0.56;
  const title = question
    ? "What if scrolling|could tell a story?"
    : imagine
      ? "Imagine|Design|Animate"
      : titles[n];
  const key = title + w + "-" + h;
  if (prev !== key) {
    prev = key;
    id("tag").textContent = format(n) + "  /  " + names[n];
    id("sub").innerHTML = question || imagine ? "" : subtitles[n];
    id("counter").innerHTML =
      "<strong>" + format(n) + "</strong> &nbsp;/&nbsp; 06";
    const heading = $("h1");
    heading.innerHTML =
      title
        .split("|")
        .map((line) => [...line].map((c) => "<span>" + c + "</span>").join(""))
        .join("<br>") + (question ? "" : "<em></em>");
    heading.ariaLabel = title.replaceAll("|", " ");
    heading.style.fontSize = "";
    const max = (m ? 0.91 : 0.45) * w;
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
    layers.forEach((el, i) => {
      el.style.transform = "";
      const count = n === 4 ? 8 : n === 2 ? 12 : 1;
      el.style.display = i < count && files[n] ? "block" : "none";
      el.style.backgroundImage = files[n]
        ? "url(/assets/images/" + files[n] + ".webp)"
        : "none";
      el.style.clipPath =
        count === 1
          ? "none"
          : n === 4
            ? "inset(" + (7 - i) * 12.5 + "% 0 " + i * 12.49 + "% 0)"
            : "inset(" +
              Math.floor(i / 4) * 33.3 +
              "% " +
              (3 - (i % 4)) * 24.98 +
              "% " +
              (2 - Math.floor(i / 4)) * 33.3 +
              "% " +
              (i % 4) * 25 +
              "%)";
    });
  }
  const reveal =
    n === 0
      ? question
        ? smooth((u - 0.31) * 7)
        : 1 - smooth((u - 0.17) * 7)
      : n === 5
        ? imagine
          ? smooth(u * 6) * (1 - smooth((u - 0.43) * 8))
          : smooth((u - 0.56) * 6)
        : smooth((u - 0.26) * 5);

  const strength =
    reveal *
    (n === 5
      ? 1 - smooth(loop * 4)
      : loop
        ? smooth((loop - 0.67) * 3.3)
        : 1 - smooth((u - 0.72) * 10));
  stage.classList.toggle("finish", n === 5 && u > 0.79);
  if (!draw) {
    stage.classList.add("flat");
    id("fallback").textContent = n === 5 ? "CE" : "";
    id("fallback").classList.toggle("wheel", n === 3);
  }
  id("copy").style.opacity = strength;
  $("h1")
    .querySelectorAll("span")
    .forEach((s, i) => {
      s.style.transform = motion.matches
        ? ""
        : strength === 1
          ? "none"
          : "translate3d(0," +
            (1 - strength) * Math.sin(i) * 65 +
            "px," +
            (1 - strength) * (i % 6) * 65 +
            "px)";
    });
  id("end").style.display = n === 5 && u > 0.79 ? "flex" : "none";
  id("next").style.visibility = n === 5 && u > 0.79 ? "hidden" : "visible";
  buttons.forEach((b, i) => b.style.setProperty("--p", i <= n ? "100%" : "0%"));
  const zoom = trip?.shot === n && n !== 5 ? smooth(trip.t * 3) : 0;
  const width =
    n === 3
      ? w * (m ? 0.99 : 0.51)
      : n === 0
        ? Math.min(w * (m ? 0.86 : 0.485), h * (m ? 0.45 : 0.8))
        : Math.min(w * (m ? 0.75 : 0.45), h * (m ? 0.33 : 0.59));
  const height = n === 0 || n === 3 ? width : 2 * width;
  const cx = w * (m ? 0.5 : 0.75),
    cy = h * (m ? 0.303 : 0.5);
  art.style.width = width + "px";
  art.style.height = height + "px";
  const scale =
    (n === 0 ? 1 + u * 0.33 : 0.89 + 0.17 * u) *
    (1 + zoom * [4, 3, 2, 5, 3, 0][n]);
  art.style.transform =
    "translate(" +
    (cx -
      width / 2 +
      x * 20 -
      zoom *
        (cx -
          w / 2 +
          width * scale * [-0.05, -0.055, 0.34, 0.283, -0.13, 0][n])) +
    "px," +
    (cy -
      height / 2 +
      y * 20 -
      zoom * (cy - h / 2 + height * scale * [0, -0.08, 0, 0.04, -0.1, 0][n])) +
    "px) perspective(1000px) rotateY(" +
    (x * 9 + (n === 2 ? (u - 0.7) * 65 : 0)) +
    "deg) rotate(" +
    (n === 0 ? u * 42 + zoom * 12 : 0) +
    "deg) scale(" +
    scale +
    ")";
  art.style.opacity =
    (loop ? smooth((loop - 0.42) * 2.4) : 1) *
    (n === 3
      ? smooth((u - 0.39) * 6)
      : n === 0
        ? 1
        : smooth((u - (draw ? 0.32 : 0)) * 5));
  art.style.maskImage =
    n === 0
      ? "none"
      : "linear-gradient(transparent,black 17%,black 80%,transparent),linear-gradient(90deg,transparent,black 14%,black 86%,transparent)";
  art.style.maskComposite = "intersect";
  if (n === 2 || n === 4)
    layers.forEach((el, i) => {
      const off = 1 - smooth((u - 0.32 - i * 0.019) * 5);
      el.style.transform =
        n === 4
          ? "translateY(" + off * (i + 1) * -18 + "%) scaleY(" + (1 - off) + ")"
          : "translate(" +
            off * ((i % 4) - 1.5) * 60 +
            "%," +
            off * (i / 4 - 1) * 45 +
            "%) rotate(" +
            off * i * 18 +
            "deg)";
    });
  draw?.(n, u, w, h, x, y, quality, Math.min(0.12, v), trip);
}
let request = 0;
function wake() {
  if (!request && !document.hidden) request = requestAnimationFrame(tick);
}
function tick(t) {
  request = 0;
  const dt = t - last;
  last = t;
  if (playing) {
    const elapsed = (t - start) / 1000 / Number(id("duration").value);
    position = target =
      from() + (span() === duration ? elapsed % 1 : clamp(elapsed)) * span();
    if (elapsed >= 1 && span() !== duration) pause();
  }
  const diff = target - position;
  position +=
    diff * (motion.matches ? 1 : 1 - Math.exp(-Math.min(48, dt) / 78));
  if (Math.abs(diff) < 0.0003) position = target;
  paint(position, Math.abs(diff));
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
  if (playing || position !== target) wake();
}
onresize = () => {
  if (capture) fit();
  else window.onscroll();
  wake();
};
window.addEventListener("journeyready", wake);
document.onvisibilitychange = wake;
click("next", () => seek(stops.find((t) => t > position + 0.04) ?? 6));
click("replay", () => {
  if (motion.matches) return seek(0);
  const begin = performance.now();
  function replay(t) {
    if (capture || target < 5.7) return;
    const k = clamp((t - begin) / 1650);
    paint(6 + 0.55 * k);
    if (k < 1) requestAnimationFrame(replay);
    else {
      position = 0;
      seek(0);
    }
  }
  requestAnimationFrame(replay);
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
const assets = files.filter(Boolean).map((f) => {
  const img = new Image();
  img.src = "/assets/images/" + f + ".webp";
  return img.decode().catch(() => console.warn("Unavailable", f));
});
assets.push(document.fonts.load('80px "Bebas Neue"'), document.fonts.ready);
assets.forEach((a) =>
  a.finally(
    () =>
      ($("output").value = Math.round((++loaded / assets.length) * 100) + "%"),
  ),
);
Promise.allSettled(assets).then(() => {
  if (draw && !motion.matches) {
    paint(0.96);
    paint(1.12);
    paint(2.12);
    paint(3.18);
  }
  window.frame = (p) => {
    pause();
    position = target = p;
    paint(p);
  };
  window.onscroll();
  paint(position);
  id("load").remove();
  if (!motion.matches)
    art.animate(
      [
        { scale: ".08", opacity: 0 },
        { scale: "1", opacity: 1 },
      ],
      { duration: 950, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
});
