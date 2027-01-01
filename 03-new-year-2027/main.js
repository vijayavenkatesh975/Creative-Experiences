import { taste } from "./src/taste";
import { lab } from "./src/lab";
import { theme } from "./src/theme";
import { processFrame } from "./src/film";

import "@fontsource/anton/latin-400.css";
import "@fontsource/dm-sans/latin-700.css";
import "./style.css";
import "./two.css";
import { studio } from "./src/studio";
import { vending } from "./src/vend";
const cache = new Map();
const $ = (s) => {
    if (!/^#[a-zA-Z]+$/.test(s)) return document.querySelector(s);
    if (!cache.has(s)) cache.set(s, document.querySelector(s));
    return cache.get(s);
  },
  all = (s) => [...document.querySelectorAll(s)],
  cl = (x) => Math.min(1, Math.max(0, x)),
  smooth = (x) => cl(x) ** 2 * (3 - 2 * cl(x));
const data = [
  [
    "Citrus Rush",
    "Orange",
    "Bright orange pulp with a sharp, zesty finish.",
    "ffb936",
    "ff7312",
    "eb4806",
    0,
    1,
    "Tangy",
  ],
  [
    "Mango Magic",
    "Mango",
    "Velvety mango with a golden, honeyed finish.",
    "ffda71",
    "f59b0c",
    "ed6206",
    4,
    5,
    "Tropical",
  ],
  [
    "Berry Bliss",
    "Strawberry",
    "Ripe strawberry with a soft, jammy sweetness.",
    "ffb3bb",
    "fa4868",
    "bc123e",
    6,
    7,
    "Sweet",
  ],
  [
    "Kiwi Kick",
    "Kiwi",
    "A tart green bite with a tiny seed crunch.",
    "cee757",
    "80be24",
    "08794a",
    8,
    9,
    "Tart",
  ],
  [
    "Melon Wave",
    "Watermelon",
    "Crisp melon with a cool, clean finish.",
    "ffaaa5",
    "ff5254",
    "cd213b",
    10,
    10,
    "Refreshing",
  ],
];
const img = (n, c = "") =>
    '<img class="' + c + '" src="/' + n + '.webp" alt="">',
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let current = 0,
  manual = 0,
  tone = 0,
  px = 0,
  py = 0,
  pos = 0,
  last = -1,
  small,
  unit,
  dirty = true;
const dlg = $("dialog"),
  box = $("article");
function modal(content) {
  box.innerHTML = content;
  if (!dlg.open) dlg.showModal();
  dlg.setAttribute(
    "aria-label",
    box.querySelector("h3")?.textContent || "PULP.",
  );
}
function show(i) {
  current = i;
  wake();
  let d = data[i],
    old = $(".layer:last-child"),
    layer = document.createElement("div");
  layer.className = "layer";
  const pieces = [
    [-64, 25, 73, -22, d[7]],
    [154, 67, 88, 28, i ? d[6] : 2],
    [148, 3, 44, 19, 3],
    [-102, 75, 41, -62, 3],
    [102, 92, 39, -8, i === 4 ? 11 : d[7]],
  ];
  layer.innerHTML =
    pieces
      .map(
        ([x, y, w, a, n], k) =>
          '<button aria-label="' +
          (n === 3 || n === 11 ? "About " : "Taste ") +
          d[1] +
          " " +
          (k + 1) +
          '" class="fruit" style="--x:' +
          x +
          "%;--y:" +
          y +
          "%;--size:" +
          w +
          "%;--a:" +
          a +
          'deg">' +
          img("f" + n) +
          "</button>",
      )
      .join("") + img("b" + i, "bottle");
  $("#art").append(layer);
  layer.querySelectorAll("button").forEach((b) => (b.onclick = () => note(i)));
  const bottle = layer.lastChild;
  bottle.alt = "Inspect " + d[0];
  bottle.tabIndex = 0;
  bottle.role = "button";
  bottle.draggable = false;
  let origin,
    swiped = false;
  bottle.onpointerdown = (e) => {
    origin = e.clientX;
    swiped = false;
    bottle.setPointerCapture(e.pointerId);
  };
  bottle.onpointerup = (e) => {
    let dx = e.clientX - origin;
    if (Math.abs(dx) > 48) {
      swiped = true;
      select(i - Math.sign(dx));
    }
  };
  bottle.onclick = (e) => {
    if (!swiped || !e.detail) viewer(i);
  };
  bottle.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      viewer(i);
    }
  };

  if (old) {
    for (const stale of all(".layer"))
      if (stale !== old && stale !== layer) stale.remove();
    old.inert = true;
    old.style.pointerEvents = "none";
    old.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: reduced ? 0 : 450,
      fill: "forwards",
    }).onfinish = () => old.remove();
    layer.animate([{ opacity: 0 }, { opacity: 1 }], reduced ? 0 : 500);
    if (!reduced)
      layer.querySelectorAll("button").forEach((b, j) =>
        b.animate(
          [
            {
              transform: [
                "scale(.1)",
                "translateY(90%)",
                "translateY(-70%)",
                "rotate(-170deg)",
                "translateX(90%)",
              ][i],
            },
            { transform: "none" },
          ],
          { duration: 700 + j * 65, easing: "cubic-bezier(.2,.85,.2,1)" },
        ),
      );
  }
  $("#selector h3").textContent = d[0];
  $("#count").textContent = "0" + (i + 1) + "  /  05";
  all("#dots button").forEach((b, j) =>
    b.setAttribute("aria-pressed", i === j),
  );
  dirty = true;
}
function select(i) {
  manual = (i + 5) % 5;
  show(manual);
  if (pos >= 3.5 && pos < 8.6) {
    override = { anchor: pos, index: manual };
  } else if (pos >= 8.6) {
    override = null;
    window.scrollTo({ top: (4 + manual) * unit, behavior: "instant" });
  }
}
data.forEach((d, i) => {
  for (let [id, html, fn] of [
    ["dots", "", () => select(i)],
    ["choices", img("f" + d[6]), () => mixer.mix(i)],
    ["range", img("b" + i) + d[0], () => select(i)],
  ]) {
    let b = document.createElement("button");
    b.innerHTML = html.replace("<img ", '<img loading="lazy" ');
    b.setAttribute("aria-label", id === "choices" ? d[1] : d[0]);
    b.style.setProperty("--color", "#" + d[4]);
    b.onclick = fn;
    $("#" + id).append(b);
  }
});
$(".row>button").onclick = () => select(current - 1);
$(".row>button:last-child").onclick = () => select(current + 1);
$("#view").onclick = () => viewer(current);
const canvas = $("#drops"),
  ctx = canvas.getContext("2d");
function size() {
  unit = $("#film").offsetHeight / 10;
  small = innerWidth <= innerHeight;
  const ratio = Math.min(1, 1080 / innerWidth);
  canvas.width = innerWidth * ratio;
  canvas.height = unit * ratio;
  ctx.scale(ratio, ratio);
  dirty = true;
}
size();
onresize = size;
onscroll = () => (dirty = true);
onpointermove = (e) => {
  if (reduced || e.pointerType !== "mouse") return;
  px = e.clientX / innerWidth - 0.5;
  py = e.clientY / innerHeight - 0.5;
  if (pos < 9) wake();
  dirty = true;
};
all(".pill,#quiz").forEach((b) => {
  b.onpointermove = (e) => {
    if (e.pointerType === "mouse" && !reduced) {
      let r = b.getBoundingClientRect();
      b.style.translate =
        (e.clientX - r.x - r.width / 2) * 0.1 +
        "px " +
        (e.clientY - r.y - r.height / 2) * 0.2 +
        "px";
    }
  };
  b.onpointerleave = () => (b.style.translate = "");
});
function opacity(el, v) {
  v = cl(v);
  el.style.opacity = v;
  el.inert = v < 0.1;
  el.style.visibility = v ? "visible" : "hidden";
}
const tint = theme(data),
  press = all("#press img"),
  vessel = $("#assembly");
let override = null;
let frame = 0,
  scheduled = false,
  quality = innerWidth < 700 ? 1 : 2,
  samples = [];
function wake() {
  dirty = true;
  if (!scheduled && !document.hidden) {
    scheduled = true;
    requestAnimationFrame(draw);
  }
}
addEventListener("scroll", wake, { passive: true });
addEventListener("resize", wake);
addEventListener("pulp:ready", wake);
document.addEventListener("visibilitychange", wake);
show(0);
function draw(now) {
  scheduled = false;
  if (document.hidden) return;
  if (frame && now - frame < 200) {
    samples.push(now - frame);
    if (samples.length === 20) {
      const avg = samples.reduce((a, b) => a + b) / 20;
      quality = avg > 46 ? 0 : avg > 23 ? 1 : 2;
      document.body.dataset.quality = ["lite", "standard", "high"][quality];
      samples = [];
    }
  }
  frame = now;

  let p = Math.max(0, scrollY / unit),
    changed = Math.abs(p - pos) > 0.00001;
  if (
    override &&
    (p < 3.5 || p >= 8.55 || Math.abs(p - override.anchor) > 0.55)
  )
    override = null;
  if (changed && p >= 3.5 && !override) {
    let i = Math.round(Math.min(4, Math.max(0, p - 4)));
    if (i !== current) show(i);
    manual = 0;
  }
  if (changed && p < 3.5 && pos >= 3.5) show(manual);
  pos = p;
  let target =
    p < 3.5 ? manual * (1 - smooth(p)) : Math.min(4, Math.max(0, p - 4));
  if (override) target = override.index;
  let moving = Math.abs(target - tone) > 0.005;
  tone = moving && !reduced ? tone + (target - tone) * 0.24 : target;
  if (moving && !reduced) wake();
  if (dirty || changed) {
    const end = smooth((scrollY - $("#end").offsetTop + unit) / unit),
      percent = Math.round((tone % 1) * 100);
    if (p < 9.65)
      tint([Math.floor(tone), Math.ceil(tone)], [100 - percent, percent]);
    else sectionTheme();
    $("#progress").style.transform =
      "scaleX(" + scrollY / (document.body.scrollHeight - innerHeight) + ")";
    $("#range").style.transform = "scale(" + (1 + 0.18 * (1 - end)) + ")";
    if (p > 10.01) {
      dirty = false;
      return;
    }
    let hero = 1 - smooth(p * 1.6),
      fl = smooth((p - 3.45) * 2),
      macro = smooth((p - 8) * 1.3),
      local = override ? 0 : p - 4 - current;
    opacity($("#intro"), hero);
    opacity($("#scroll"), hero);
    opacity($("#selector"), hero + fl - macro);
    opacity($("#view"), fl - macro);
    opacity($("h1"), hero + fl * 0.26 - macro);
    $("h1").style.transform = "scale(" + (1 + (1 - hero) * (1 - fl)) + ")";
    opacity($("#art"), hero + fl);
    opacity($("#shadow"), hero + fl - macro);
    let layer = $(".layer:last-child"),
      scale = 1 + (1 - hero) * (1 - fl) + macro * 2.3;
    $("#art").style.transform =
      "translate(" + px * 18 + "px," + py * 18 + "px) scale(" + scale + ")";
    layer.lastChild.style.transform =
      "rotate(" +
      (13 +
        px * 6 +
        fl * ([0, -22, -6, -28, 0][current] + Math.sin(local * 3) * 9) -
        macro * 31) +
      "deg)";
    layer.querySelectorAll("button").forEach((el, j) => {
      let dir = j % 2 ? -1 : 1;
      el.style.transform =
        "translate(" +
        ((j + 1) * px * 17 + dir * (fl + hero - 1) * 240) +
        "px," +
        py * 24 * dir +
        "px) rotate(" +
        p * (current === 3 ? 118 : 24) * dir +
        "deg)";
    });
    let cut = smooth((p - 0.97) * 1.6),
      juice = smooth((p - 1.48) * 3),
      fill = smooth((p - 2.62) * 1.38);
    opacity(press[0], smooth(p * 1.6) - cut);
    press[0].style.transform =
      "scale(" + (1 + smooth(p) * 1.3) + ") rotate(" + p * 50 + "deg)";
    press.slice(1, 4).forEach((el, j) => {
      opacity(el, cut - juice);
      el.style.transform =
        "translate(" +
        (j - 1) * cut * (small ? 54 : 98) +
        "%," +
        (j === 1 ? 40 : -30) * cut +
        "%) rotate(" +
        ((j - 1) * 92 * cut + juice * 270) +
        "deg) scale(" +
        (1.3 + 2.3 * juice) +
        ")";
    });
    const spray = $("#spray");
    opacity(spray, hero + fl - macro);
    spray.style.transform =
      "translate(" +
      px * 28 +
      "px," +
      py * 24 +
      "px) rotate(" +
      (-8 + current * 3) +
      "deg) scale(" +
      (1 + Math.sin(p * 4) * 0.12) +
      ")";
    spray.style.filter =
      "hue-rotate(" + [0, 15, -48, 62, -28][current] + "deg)";

    processFrame(vessel, p);
    opacity(vessel, smooth((p - 1.28) * 2.8) - fl);
    if (quality === 0 && vessel.width !== 340) {
      vessel.width = 340;
      vessel.height = 544;
      processFrame(vessel, p);
    }
    vessel.style.transform =
      "scale(" + (1.12 - 0.12 * smooth((p - 2.25) / 0.45)) + ")";
    opacity($("#ice"), macro);
    $("#ice").style.transform =
      "rotate(" + (1 - macro) * 90 + "deg) scale(" + (2 - macro) + ")";
    let cap = $("#caption"),
      d = data[current],
      copy =
        p < 1.34
          ? ["01 / THE FRUIT", "Take a slice.", ""]
          : p < 1.8
            ? ["02 / INSIDE", "Down to the pulp.", ""]
            : p < 2.5
              ? ["02 / THE PRESS", "The perfect blend.", ""]
              : p < 3.6
                ? ["03 / THE BOTTLE", "Fill it up.", ""]
                : p < 8.55
                  ? [d[1].toUpperCase(), d[0], d[2]]
                  : ["UP CLOSE", "Ice cold.", ""];
    if (cap.children[1].textContent !== copy[1]) {
      [...cap.children].forEach((el, j) => (el.textContent = copy[j]));
      if (!reduced)
        cap.animate(
          [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
          450,
        );
    }
    opacity(cap, 1 - hero);

    dirty = false;
  }
  if (
    dlg.open ||
    p > 9.9 ||
    (!changed && reduced && last === tone) ||
    document.hidden
  )
    return;

  last = tone;
  ctx.clearRect(0, 0, innerWidth, unit);
  for (let i = 1; i < (quality === 0 ? 14 : small ? 30 : 55); i++) {
    let t = reduced ? 0 : now / 1700,
      a = i * 9.26 + p * 0.37,
      r = (0.18 + ((i * 0.713) % 1) * 0.36) * (1 + 0.38 * Math.sin(p * 4)),
      x = innerWidth * (0.5 + r * Math.cos(a)) + px * i,
      y =
        unit * ((small ? 0.39 : 0.44) + 0.74 * r * Math.sin(a)) +
        11 * Math.sin(i + t),
      w = 1 + (i % 6);
    let g = ctx.createRadialGradient(x - w * 0.34, y - w * 0.45, 0, x, y, w);
    g.addColorStop(0, "#ffffffe0");
    g.addColorStop(0.38, "#" + data[current][3] + "77");
    g.addColorStop(0.78, "#80300027");
    g.addColorStop(1, "#ffffff80");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, w, 0, 7);
    ctx.fill();
  }
}
wake();
const mixer = lab(data, modal, wake, reduced);
const designer = studio(data, mixer, wake, graphics),
  vend = vending(data, designer, wake, reduced);
const note = taste(
  data,
  modal,
  (i) => {
    manual = i;
    show(i);
    window.scrollTo({ top: (4 + i) * unit, behavior: "instant" });
  },
  designer.select,
);
$("#toStudio").onclick = () => designer.select(5);
function sectionTheme() {
  let r = mixer.get(),
    y = scrollY + innerHeight * 0.47,
    i =
      y >= $("#vend").offsetTop
        ? vend()
        : y >= $("#studio").offsetTop
          ? designer.get()
          : 5;
  if (i === null) i = current;
  if (i === 5) tint(r.ids, r.weights);
  else tint([i], [100]);
}
let supported;
export function graphics() {
  if (supported !== undefined) return supported;
  const test = document.createElement("canvas").getContext("webgl2");
  supported = Boolean(test);
  test?.getExtension("WEBGL_lose_context")?.loseContext();
  return supported;
}
async function viewer(i) {
  let d = data[i];
  modal(
    "<h3>" +
      d[0] +
      "</h3>" +
      img("b" + i) +
      '<p>Drag to rotate</p><label class="magnify">Zoom <input type="range" aria-label="Zoom" min="1" max="2.5" step=".1" value="1"></label><button aria-label="Rotate left">←</button><button>Reset</button><button aria-label="Rotate right">→</button>',
  );
  let el = $("article img"),
    zoom = 1,
    angle = 0,
    update = () => (el.style.transform = "scaleX(" + Math.cos(angle) + ")"),
    down;
  function bind() {
    el.onpointerdown = (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      down = e.clientX;
    };
    el.onpointermove = (e) => {
      if (down != null) {
        angle += (e.clientX - down) * 0.023;
        down = e.clientX;
        update();
      }
    };
    el.onlostpointercapture = () => (down = null);
  }
  bind();
  const magnify = $(".magnify input");
  magnify.oninput = () => {
    zoom = +magnify.value;
    update();
  };
  all("article button").forEach(
    (b, j) =>
      (b.onclick = () => {
        if (j === 1) magnify.value = zoom = 1;
        angle = j === 1 ? 0 : angle + (j - 1) * 0.5;
        update();
      }),
  );
  try {
    if (!graphics()) throw Error();
    let render = await (await import("./viewer.js")).load(el, d);
    if (!dlg.open || !el.isConnected) {
      render.close();
      return;
    }
    el.replaceWith(render.canvas);
    el = render.canvas;
    bind();
    update = () => render.draw(angle, zoom);
    update();
    dlg.addEventListener("close", render.close, { once: true });
  } catch {
    if (!el.isConnected) return;
    $(".magnify").hidden = true;
    $("article p").textContent = "Image preview · Drag to tilt";
    update = () =>
      (el.style.transform = "rotate(" + Math.sin(angle) * 24 + "deg)");
  }
}
$("#menu").onclick = () => {
  modal(
    '<h3>Explore PULP.</h3><div class="links"><a href="#story">Our Process</a><a href="#flavours">Flavours</a><a href="#lab">Juice Lab</a><a href="#studio">Bottle Studio</a><a href="#vend">Vending machine</a><a href="#end">Collection</a><button>Compare flavours</button></div>',
  );
  all(".links a").forEach((el) => (el.onclick = () => dlg.close()));
  $(".links button").onclick = () => $("#compare").click();
};
$("#compare").onclick = () => {
  let pair = [current, (current + 1) % 5];
  const scores = [
    [3, 5, 2],
    [5, 1, 5],
    [4, 2, 3],
    [2, 5, 3],
    [4, 1, 1],
  ];
  function render() {
    modal(
      '<small>TASTING NOTES</small><h3>Compare flavours</h3><div class="duo">' +
        pair
          .map(
            (i, j) =>
              "<div>" +
              img("b" + i) +
              '<select aria-label="Flavour ' +
              (j + 1) +
              '">' +
              data
                .map(
                  (d, k) =>
                    '<option value="' +
                    k +
                    '" ' +
                    (k === i ? "selected" : "") +
                    ">" +
                    d[0] +
                    "</option>",
                )
                .join("") +
              "</select><p>" +
              data[i][2] +
              "</p>" +
              ["Sweetness", "Tang", "Body"]
                .map(
                  (label, k) =>
                    "<label>" +
                    label +
                    '<meter min="0" max="5" value="' +
                    scores[i][k] +
                    '"></meter></label>',
                )
                .join("") +
              "</div>",
          )
          .join("") +
        '</div><button>Mix these fruits ↗</button><div class="pairActions"><button>Customize left</button><button>Customize right</button></div>',
    );
    all(".pairActions button").forEach(
      (el, i) =>
        (el.onclick = () => {
          dlg.close();
          designer.select(pair[i]);
        }),
    );
    all(".duo select").forEach(
      (el, j) =>
        (el.onchange = () => {
          if (+el.value === pair[1 - j]) pair.reverse();
          else pair[j] = +el.value;
          render();
          all(".duo select")[j].focus();
        }),
    );
    $("article button").onclick = () => {
      dlg.close();
      mixer.pair(pair.slice());
      $("#lab").scrollIntoView();
    };
  }
  render();
};
window.addEventListener("keydown", (e) => {
  if (
    dlg.open ||
    e.target.matches("input,select") ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    !(pos < 0.5 || (pos >= 4 && pos <= 8))
  )
    return;
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    select(current + (e.key === "ArrowLeft" ? -1 : 1));
  }
});
