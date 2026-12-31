import "@fontsource/anton/latin-400.css";
import "@fontsource/dm-sans/latin-700.css";
import "./style.css";
const $ = (s) => document.querySelector(s),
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
  dlg.showModal();
}
function note(i) {
  let d = data[i];
  modal(
    img("f" + d[7]) +
      "<h3>" +
      d[1] +
      "</h3><p>" +
      d[2] +
      "</p><button>" +
      d[0] +
      " ↗</button>",
  );
  $("article button").onclick = () => {
    dlg.close();
    show(i);
  };
}
function show(i) {
  current = i;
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
  if (pos >= 3.5)
    window.scrollTo({ top: (4 + manual) * unit, behavior: "instant" });
}
data.forEach((d, i) => {
  for (let [id, html, fn] of [
    ["dots", "", () => select(i)],
    ["choices", img("f" + d[6]), () => mix(i)],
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
$("#quiz").onclick = () => {
  modal(
    "<h3>What are you craving?</h3>" +
      data.map((d) => "<button>" + d[8] + "</button>").join(""),
  );
  all("article button").forEach(
    (b, i) =>
      (b.onclick = () => {
        let d = data[i];
        box.innerHTML =
          img("b" + i) +
          "<h3>" +
          d[0] +
          "</h3><p>" +
          d[2] +
          "</p><button>Explore this flavour</button>";
        $("article button").onclick = () => {
          dlg.close();
          scrollTo(0, (4 + i) * unit);
        };
      }),
  );
};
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
function color(t, k) {
  let a = data[Math.floor(t)][k],
    b = data[Math.ceil(t)][k];
  return (
    "rgb(" +
    [0, 2, 4]
      .map((j) => {
        let x = parseInt(a.slice(j, j + 2), 16),
          y = parseInt(b.slice(j, j + 2), 16);
        return Math.round(x + (y - x) * (t % 1));
      })
      .join(",") +
    ")"
  );
}
show(0);
const press = all("#press img"),
  parts = all("#assembly img");
let frame = 0,
  previousGradient = "";
function draw(now) {
  requestAnimationFrame(draw);
  let p = Math.max(0, scrollY / unit),
    changed = Math.abs(p - pos) > 0.00001;
  if (changed && p >= 3.5) {
    let i = Math.round(Math.min(4, Math.max(0, p - 4)));
    if (i !== current) show(i);
    manual = 0;
  }
  if (changed && p < 3.5 && pos >= 3.5) show(manual);
  pos = p;
  let target =
    p < 3.5 ? manual * (1 - smooth(p)) : Math.min(4, Math.max(0, p - 4));
  if (p > 9) target = 4 - 2 * smooth(p - 9);
  if (Math.abs(target - tone) > 0.001) {
    tone += (target - tone) * (reduced ? 1 : 0.15);
    dirty = true;
  }
  if (dirty || changed) {
    let a = color(tone, 3),
      b = color(tone, 4),
      c = color(tone, 5),
      end = smooth(p - 10);
    const key = [a, b, c, Math.round(end * 100)].join();
    if (key !== previousGradient) {
      previousGradient = key;
      $("#sky").style.background =
        "radial-gradient(ellipse at 90% 75%,rgba(141,207,48," +
        end +
        "),transparent 60%),radial-gradient(ellipse at " +
        (48 + 15 * Math.sin(tone)) +
        "% " +
        (40 + tone * 6) +
        "%," +
        a +
        "," +
        b +
        " 60%," +
        c +
        " 115%)";
    }
    $("#progress").style.transform =
      "scaleX(" + scrollY / (document.body.scrollHeight - innerHeight) + ")";
    let hero = 1 - smooth(p * 1.6),
      fl = smooth((p - 3.45) * 2),
      macro = smooth((p - 8) * 1.3),
      local = p - 4 - current;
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
      juice = smooth((p - 1.55) * 1.5),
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
        (1.3 - juice) +
        ")";
    });
    if (p > 1.55 && p < 3.45 && !reduced) {
      const path = "/flow/" + (Math.floor((p - 1.55) * 30) % 32) + ".webp";
      if (press[4].getAttribute("src") !== path) press[4].src = path;
    }
    opacity(press[4], juice - fill);
    press[4].style.transform =
      "translateY(" + fill * 60 + "%) scale(" + (2.65 - 2 * fill) + ")";
    opacity($("#assembly"), smooth((p - 2.36) * 3) - fl);
    opacity($("#ice"), macro);
    $("#ice").style.transform =
      "rotate(" + (1 - macro) * 90 + "deg) scale(" + (2 - macro) + ")";
    $(".fill").style.clipPath =
      "inset(" + Math.max(9, 100 - 100 * fill) + "% 0 0)";
    parts[0].style.clipPath =
      "inset(9% " + (1 - smooth((p - 3.1) * 2.6)) * 100 + "% 0 0)";
    parts[1].style.transform =
      "translateY(" +
      -48 * (1 - smooth((p - 3.2) * 3)) +
      "%) rotateY(" +
      (1 - smooth((p - 3.2) * 3)) * 540 +
      "deg)";
    let cap = $("#caption"),
      d = data[current],
      copy =
        p < 1.55
          ? ["01 / THE FRUIT", "Take a slice.", ""]
          : p < 2.5
            ? ["02 / THE PRESS", "Into the swirl.", ""]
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
    $("#range").style.transform = "scale(" + (1 + 0.4 * (1 - end)) + ")";
    dirty = false;
  }
  if (
    dlg.open ||
    p > 9.9 ||
    (!changed && reduced && last === tone) ||
    now - frame < 40
  )
    return;
  frame = now;
  last = tone;
  ctx.clearRect(0, 0, innerWidth, unit);
  for (let i = 1; i < (small ? 30 : 65); i++) {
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
    g.addColorStop(0.38, "#ffffff22");
    g.addColorStop(0.78, "#80300027");
    g.addColorStop(1, "#ffffff80");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, w, 0, 7);
    ctx.fill();
  }
}
requestAnimationFrame(draw);
let selected = [0, 1],
  level = 0,
  holding = false,
  start;
const liquid = $("#glass div");
const ratio = $("#ratio");
function balance() {
  let [a, b] = selected.map((i) => data[i]),
    r = Number(ratio.value);
  $("#ratioLabels").innerHTML =
    "<span>" +
    a[1] +
    " " +
    r +
    "%</span><span>" +
    b[1] +
    " " +
    (100 - r) +
    "%</span>";
  ratio.setAttribute("aria-valuetext", $("#ratioLabels").innerText);
  const x = "#" + a[4],
    y = "#" + b[4],
    color = "color-mix(in oklab," + x + " " + r + "%, " + y + ")";
  ratio.style.background = "linear-gradient(90deg," + x + "," + y + ")";
  $("#result").style.setProperty("--juice", color);
  $("#glass").style.setProperty(
    "--blend",
    "linear-gradient(150deg," + x + " -35%," + color + " 45%," + y + " 135%)",
  );
  $("#blend").textContent =
    r === 50
      ? a[8] + " meets " + b[8].toLowerCase() + "."
      : (r > 50 ? a : b)[8] +
        " with a hint of " +
        (r > 50 ? b : a)[1].toLowerCase() +
        ".";
}
ratio.oninput = balance;
function mix(i) {
  if (i !== undefined && !selected.includes(i)) selected = [selected[1], i];
  else if (i !== undefined) selected.reverse();
  let [a, b] = selected.map((i) => data[i]);
  all("#choices button").forEach((b, j) =>
    b.setAttribute("aria-pressed", selected.includes(j)),
  );
  $("#mix h3").textContent = a[1] + " × " + b[1];
  $("#garnish").innerHTML = img("f" + a[7]) + img("f" + b[6]);
  balance();
  if (!reduced)
    liquid.animate(
      [{ backgroundPosition: "0% 0%" }, { backgroundPosition: "90% 100%" }],
      700,
    );
  paintLevel();
}
function paintLevel() {
  $("#amount").textContent = Math.round(level * 330) + " / 330 ml";
  liquid.style.transform = "translateY(" + (100 - level * 98) + "%)";
  $("#pour").textContent = level === 1 ? "Glass full ✓" : "Hold to pour";
}
function pour(now) {
  if (!holding) return;
  level = Math.min(1, level + (now - start) / 2100);
  start = now;
  paintLevel();
  if (level === 1) stopPour();
  else requestAnimationFrame(pour);
}
function begin() {
  if (holding || level === 1) return;
  holding = true;
  start = performance.now();
  $("#glass").classList.add("flow");
  requestAnimationFrame(pour);
}
function stopPour() {
  holding = false;
  $("#glass").classList.remove("flow");
}
function reset() {
  stopPour();
  level = 0;
  paintLevel();
}
let hold = $("#pour");
hold.onpointerdown = (e) => {
  hold.setPointerCapture(e.pointerId);
  begin();
};
hold.onlostpointercapture =
  hold.onpointercancel =
  hold.onpointerup =
  hold.onblur =
  window.onblur =
    stopPour;
hold.onkeydown = (e) => {
  if ([" ", "Enter"].includes(e.key)) {
    e.preventDefault();
    begin();
  }
};
hold.onkeyup = stopPour;
$("#reset").onclick = reset;
mix();
let slider = $("#slice input");
slider.oninput = () => {
  let x = slider.value / 50;
  all("#orange img").forEach((el, i) => {
    el.style.opacity = cl(1 - Math.abs(x - i));
    el.style.transform =
      "rotate(" + x * 100 + "deg) scale(" + (1 - cl(x - 1)) + ")";
  });
  $("#glass").style.opacity = cl(x - 1);
  liquid.style.transform = "translateY(" + (100 - 96 * cl(x - 1)) + "%)";
};
all("#tabs button").forEach(
  (b, i) =>
    (b.onclick = () => {
      all("#tabs button").forEach((el) =>
        el.classList.toggle("active", el === b),
      );
      $("#mix").hidden = !!i;
      $("#amount").hidden = $("#garnish").hidden = !!i;
      stopPour();
      $("#orange").hidden = $("#slice").hidden = !i;
      if (i) {
        $("#glass").style.setProperty("--blend", "#ff8c00");
        slider.oninput();
      } else {
        $("#glass").style.opacity = 1;
        mix();
      }
    }),
);
$("#tabs button").click();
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
    if (!document.createElement("canvas").getContext("webgl2")) throw Error();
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
$("#shuffle").onclick = () => {
  let a = Math.floor(Math.random() * 5);
  selected = [a, (a + 1 + Math.floor(Math.random() * 4)) % 5];
  ratio.value = 20 + Math.floor(Math.random() * 13) * 5;
  mix();
};
let recipes = [];
try {
  recipes = JSON.parse(localStorage.getItem("pulp.blends") || "[]").filter(
    ([a, b, r]) => data[a] && data[b] && r >= 10 && r <= 90,
  );
} catch {
  recipes = [];
}
function storeBlends() {
  try {
    localStorage.setItem("pulp.blends", JSON.stringify(recipes));
    return true;
  } catch {
    return false;
  }
}
$("#save").onclick = () => {
  const recipe = [...selected, +ratio.value];
  recipes = [recipe, ...recipes.filter((r) => r.join() !== recipe.join())];
  $("#save").textContent = storeBlends() ? "✓ Saved" : "✓ This session";
  clearTimeout(feedback);
  feedback = setTimeout(() => ($("#save").textContent = "♡ Save blend"), 1800);
};
let feedback;
$("#saved").onclick = () => {
  modal(
    "<h3>My blends</h3>" +
      (recipes.length
        ? recipes
            .map(
              ([a, b, r], j) =>
                '<div class="recipe"><button data-load="' +
                j +
                '">' +
                img("f" + data[a][6]) +
                data[a][1] +
                " " +
                r +
                "% · " +
                data[b][1] +
                " " +
                (100 - r) +
                '%</button><button aria-label="Remove blend" data-remove="' +
                j +
                '">×</button></div>',
            )
            .join("")
        : "<p>Save a blend to bring it back here.</p>"),
  );
  all("[data-load]").forEach(
    (el) =>
      (el.onclick = () => {
        const [a, b, r] = recipes[el.dataset.load];
        selected = [a, b];
        ratio.value = r;
        mix();
        dlg.close();
      }),
  );
  all("[data-remove]").forEach(
    (el) =>
      (el.onclick = () => {
        recipes.splice(+el.dataset.remove, 1);
        storeBlends();
        $("#saved").click();
      }),
  );
};
$("#menu").onclick = () => {
  modal(
    '<h3>Explore PULP.</h3><div class="links"><a href="#story">Our Process</a><a href="#flavours">Flavours</a><a href="#lab">Juice Lab</a><a href="#end">Collection</a><button>Compare flavours</button></div>',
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
              "</select>" +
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
        "</div><button>Mix these fruits ↗</button>",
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
      selected = pair.slice();
      ratio.value = 50;
      $("#tabs button").click();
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
