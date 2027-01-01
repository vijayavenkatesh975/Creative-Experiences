import { taste } from "./src/taste";
import { lab } from "./src/lab";
import { theme } from "./src/theme";
import { pressFilm } from "./src/film";

import "@fontsource/anton/latin-400.css";
import "@fontsource/dm-sans/latin-700.css";
import "./style.css";
import "./two.css";
import "./store.css";
import { shop } from "./src/shop";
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
  px = 0,
  py = 0,
  queued = false,
  preview = null;
const dlg = $("dialog"),
  box = $("article");
function modal(content) {
  dlg.className = "";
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
    [-38, 28, 67, -27, d[7]],
    [135, 76, 86, 22, i ? d[6] : 2],
    [119, 7, 37, 10, 3],
    [-68, 68, 37, -50, 3],
    [12, 94, 32, 8, i === 4 ? 11 : d[7]],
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
          img("assets/portrait/f" + n) +
          "</button>",
      )
      .join("") +
    `<img class="bottle" alt="" fetchpriority="high" src="/b${i}.webp" srcset="/assets/portrait/b${i}.webp 212w, /b${i}.webp 338w" sizes="(max-width: 720px) 145px, 250px">`;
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
  const words = d[0].split(" ");
  $("h1").replaceChildren(
    document.createTextNode(words[0] + " "),
    document.createElement("br"),
    document.createTextNode(words[1] + "."),
  );
  $("#hero").dataset.flavour = i;
  if (!reduced)
    $("h1").animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
      490,
    );
  $("#notes").textContent = d[2];
  $("#count").textContent = "0" + (i + 1) + " / 05";
  all("#dots button").forEach((b, j) =>
    b.setAttribute("aria-pressed", i === j),
  );
  wake();
}
function select(i) {
  show((i + 5) % 5);
  if (scrollY > innerHeight * 0.7) $("#home").scrollIntoView();
}
data.forEach((d, i) => {
  for (let [id, html, fn] of [
    [
      "dots",
      img("assets/thumb/f" + d[7]) + "<span>" + d[1] + "</span>",
      () => select(i),
    ],
    ["choices", img("assets/thumb/f" + d[6]), () => mixer.mix(i)],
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
$(".stepper button").onclick = () => select(current - 1);
$(".stepper button:last-child").onclick = () => select(current + 1);
$("#view").onclick = () => viewer(current);
const tint = theme(data),
  film = pressFilm($("#story"), reduced);
function wake() {
  if (!queued && !document.hidden) {
    queued = true;
    requestAnimationFrame(draw);
  }
}
let playing = false,
  epoch,
  previous = -1,
  level = 2,
  total = 0,
  ticks = 0;
const play = $("#play");
function pause() {
  if (!playing) return;
  playing = false;
  play.textContent = "Play film ▷";
}
document.addEventListener("click", (e) => {
  if (!play.contains(e.target) && playing) pause();
});
play.onclick = () => {
  if (playing) return pause();
  const at = cl(
    (scrollY - story.offsetTop) / (story.offsetHeight - innerHeight),
  );
  epoch = performance.now() - 8500 * (at > 0.998 ? 0 : at);
  playing = true;
  wake();
};
for (const e of ["wheel", "touchstart", "keydown"])
  addEventListener(
    e,
    (event) => {
      if (!(event.target instanceof Node && play.contains(event.target)))
        pause();
    },
    { passive: true },
  );
function draw(now) {
  queued = false;
  if (document.hidden) return;
  if (playing) {
    const t = cl((now - epoch) / 8500);
    window.scrollTo({
      top: story.offsetTop + t * (story.offsetHeight - innerHeight),
      behavior: "instant",
    });
    if (t === 1) pause();
    else {
      if (play.textContent !== "Pause Ⅱ") play.textContent = "Pause Ⅱ";
      wake();
    }
  }
  const y = scrollY,
    h = innerHeight,
    mid = y + h * 0.45;
  if (previous > 0 && now - previous < 160) {
    total += now - previous;
    if (++ticks === 18) {
      level = total / ticks > 48 ? 0 : total / ticks > 26 ? 1 : 2;
      document.body.dataset.quality = ["lite", "normal", "high"][level];
      total = ticks = 0;
    }
  }
  previous = now;
  const progress = cl((y - story.offsetTop) / (story.offsetHeight - h));
  const lab = mixer.get();
  let id =
    mid < story.offsetTop
      ? current
      : mid < $("#flavours").offsetTop
        ? 0
        : mid < $("#lab").offsetTop
          ? (preview ?? current)
          : mid < $("#studio").offsetTop
            ? 5
            : mid < $("#packs").offsetTop
              ? designer.get()
              : mid < $("#vend").offsetTop
                ? (preview ?? current)
                : (vend() ?? current);
  if (id === 5) tint(lab.ids, lab.weights);
  else tint([id], [100]);
  document.body.classList.toggle("past", y > 65);
  $("#progress").style.transform =
    "scaleX(" + y / Math.max(1, document.body.scrollHeight - h) + ")";
  if (y < story.offsetTop && !reduced && level) {
    $("#art").style.translate = px * 22 + "px " + (py * 18 - y * 0.094) + "px";
    $("#burst").style.translate =
      -px * 17 + "px " + (-py * 13 - y * 0.04) + "px";
  }
  film(progress);
}
const story = $("#story");
addEventListener("scroll", wake, { passive: true });
addEventListener("resize", wake);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
  wake();
});
$("#hero").onpointermove = (e) => {
  if (e.pointerType === "mouse" && level && !reduced) {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
    wake();
  }
};
show(0);
const mixer = lab(data, modal, wake, reduced);
const designer = studio(data, mixer, wake, graphics),
  vend = vending(data, designer, wake, reduced);
const fruitIndex = taste(data, modal, (i) => store.detail(i), designer.select);
const { note } = fruitIndex;
$("#toStudio").onclick = () => designer.select(5);
const store = shop(
  data,
  modal,
  viewer,
  designer,
  (i) => {
    preview = i;
    wake();
  },
  fruitIndex,
);
$("#shop").onclick = () => store.detail(current);
$("#seal").onclick = () => note(current);
$("#finder").onclick = () => $("#quiz").click();
$("#pack").onclick = () => $("#packs").scrollIntoView();
let supported;
export function graphics() {
  if (supported !== undefined) return supported;
  const test = document.createElement("canvas").getContext("webgl2");
  supported = Boolean(test);
  test?.getExtension("WEBGL_lose_context")?.loseContext();
  return supported;
}
async function viewer(i, back) {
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
  if (back) {
    const b = document.createElement("button");
    b.textContent = "Back to juice";
    box.append(b);
    b.onclick = () => {
      dlg.close();
      setTimeout(back, 60);
    };
  }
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
    '<h3>Explore PULP.</h3><div class="links"><a href="#story">The film</a><a href="#packs">Build a pack</a><a href="#flavours">Flavours</a><a href="#lab">Juice Lab</a><a href="#studio">Bottle Studio</a><a href="#vend">Vending machine</a><a href="#end">Collection</a><button>Compare flavours</button></div>',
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
        '</div><button>Mix these fruits →</button><div class="pairActions"><button>Customize left</button><button>Customize right</button></div>',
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
    scrollY > innerHeight * 0.72
  )
    return;
  if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    select(current + (e.key === "ArrowLeft" ? -1 : 1));
  }
});
