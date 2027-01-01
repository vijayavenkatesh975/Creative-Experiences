import { paint } from "./liquid";
import { blend, optics } from "./theme";
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const defaults = {
  v: 2,
  ids: [0, 1],
  weights: [50, 50],
  name: "",
  size: 330,
  ice: 0,
  sweet: 50,
  pulp: 1,
  jar: 0,
};
const key = "pulp.blends";
function migrate(entry) {
  if (Array.isArray(entry)) {
    let [a, b, r] = entry;
    entry = { ...defaults, ids: [a, b], weights: [r, 100 - r] };
  }
  if (
    !entry ||
    entry.v !== 2 ||
    !Array.isArray(entry.ids) ||
    ![2, 3].includes(entry.ids.length) ||
    !entry.ids.every((i) => Number.isInteger(i) && i >= 0 && i < 5) ||
    !Array.isArray(entry.weights) ||
    entry.weights.length !== entry.ids.length ||
    !entry.weights.every((n) => Number.isInteger(n) && n > 0) ||
    entry.weights.reduce((a, b) => a + b) !== 100
  )
    return null;
  const copy = {
    ...defaults,
    ids: entry.ids,
    weights: entry.weights,
    name: String(entry.name || "").slice(0, 26),
  };
  for (let [k, values] of Object.entries({
    size: [250, 330, 500],
    jar: [0, 1],
    ice: [0, 1, 2, 3],
    pulp: [0, 1],
  }))
    if (values.includes(entry[k])) copy[k] = entry[k];
  copy.sweet = Math.max(0, Math.min(100, Number(entry.sweet) || 0));
  return copy;
}
export function card(canvas, title, detail, color) {
  const out = document.createElement("canvas");
  out.width = 1000;
  out.height = 1250;
  const c = out.getContext("2d"),
    g = c.createRadialGradient(500, 465, 60, 500, 510, 850);
  g.addColorStop(0, "#fff2c4");
  g.addColorStop(1, color);
  c.fillStyle = g;
  c.fillRect(0, 0, 1000, 1250);
  c.textAlign = "center";
  c.fillStyle = "#321c11";
  c.font = "100px Anton";
  c.fillText("PULP.", 500, 140);
  let width = Math.min(930, (800 * canvas.width) / canvas.height);
  c.drawImage(canvas, 500 - width / 2, 155, width, 800);
  c.font = "68px Anton";
  c.fillText(title, 500, 1040, 910);
  c.font = "bold 30px sans-serif";
  detail.split("|").forEach((s, i) => c.fillText(s, 500, 1110 + i * 50, 900));
  let link = document.createElement("a");
  link.download = "PULP.png";
  link.href = out.toDataURL();
  link.click();
}
export function lab(data, modal, wake, reduced) {
  let r = structuredClone(defaults),
    ml = 0,
    holding = false,
    last = 0,
    stamp = 0,
    frame,
    visible = false,
    recipes = [],
    editing = -1,
    previous,
    from;
  const canvas = $("#glass"),
    ratio = $("#ratio"),
    hold = $("#pour"),
    dlg = $("dialog");
  try {
    recipes = JSON.parse(localStorage.getItem(key) || "[]")
      .map(migrate)
      .filter(Boolean);
  } catch {}
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(recipes));
      return true;
    } catch {
      return false;
    }
  }
  function colors() {
    return r.ids.map((i) => "#" + data[i][4]);
  }
  const base = () => blend(colors(), r.weights),
    title = () => r.name || r.ids.map((i) => data[i][1]).join(" × ");
  function draw(t) {
    frame = null;
    if (!visible || document.hidden) return;
    if (!$("#slice").hidden) {
      fresh();
      return;
    }
    if (holding) {
      ml = Math.min(r.size, ml + Math.max(0, t - last) * 0.148);
      last = t;
      if (ml >= r.size) stop();
    }
    const life = Math.max(0, 1 - (t - stamp) / 1650),
      power = reduced ? 0 : life;
    let color = base();
    if (from && life > 0)
      color =
        "color-mix(in oklab," +
        from +
        " " +
        Math.round(life * 100) +
        "%," +
        color +
        ")";
    paint(canvas, {
      ...r,
      time: t / 1000,
      colors: colors(),
      base: color,
      brand: r.name || r.size + " ml",
      level: ml / r.size,
      flow: holding ? 1 : 0,
      force: holding ? 1 : power * 0.48,
      mix: power * 0.85,
      pulp:
        r.pulp *
        r.ids.reduce((n, i, j) => n + (r.weights[j] * optics[i]) / 100, 0),
      cap: r.jar && !holding && ml === r.size ? 1 : 0,
    });
    $("#amount").value = Math.round(ml) + " / " + r.size + " ml";
    hold.textContent = holding
      ? "Pouring…"
      : ml === r.size
        ? "Glass full ✓"
        : ml
          ? "Hold to resume"
          : "Hold to pour";
    if (power || holding || (life && from)) request();
  }
  function request() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function stir() {
    from = previous;
    previous = base();
    stamp = performance.now();
    request();
    wake();
  }
  function stop() {
    if (holding) {
      holding = false;
      stamp = performance.now();
      from = null;
      request();
    }
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) stop();
    else request();
  }).observe($("#lab"));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else request();
  });
  function refresh() {
    $("#mix h3").textContent = title();
    $("#ratioLabels").textContent = r.ids
      .map((i, j) => data[i][1] + " " + r.weights[j] + "%")
      .join("   /   ");
    $("#blend").textContent =
      data[r.ids[r.weights.indexOf(Math.max(...r.weights))]][8] +
      " · " +
      (r.pulp ? "Pulpy" : "Smooth") +
      " · " +
      r.size +
      " ml";
    $("#result").style.setProperty("--juice", base());
    ratio.style.background = "linear-gradient(90deg," + colors() + ")";
    all("#balances input").forEach((el, j) => {
      el.value = r.weights[j];
      el.setAttribute("aria-label", data[r.ids[j]][1] + " percentage");
      el.max = r.ids.length === 3 ? 80 : 90;
    });
    stir();
  }
  function sync() {
    $("#advanced").checked = r.ids.length === 3;
    $("#balances").innerHTML = "";
    $("#balances").append(ratio);
    if (r.ids.length === 3)
      for (let j = 1; j < 3; j++) {
        let el = ratio.cloneNode();
        el.removeAttribute("id");
        $("#balances").append(el);
      }
    all("#balances input").forEach(
      (el, j) =>
        (el.oninput = () => {
          const next = (j + 1) % r.ids.length,
            other = (j + 2) % 3;
          r.weights[j] = +el.value;
          if (r.ids.length === 3)
            r.weights[other] = Math.min(90 - r.weights[j], r.weights[other]);
          r.weights[next] =
            100 - r.weights[j] - (r.ids.length === 3 ? r.weights[other] : 0);
          refresh();
        }),
    );
    all("#choices button").forEach((b, i) =>
      b.setAttribute("aria-pressed", r.ids.includes(i)),
    );
    $("#garnish").replaceChildren(
      ...r.ids.slice(0, 2).map((i, j) => {
        let x = new Image();
        x.src = "/f" + data[i][7 - j] + ".webp";
        x.alt = "";
        return x;
      }),
    );
    for (let el of all("[data-recipe]")) el.value = r[el.dataset.recipe];
    refresh();
  }
  function mix(i) {
    editing = -1;
    if (r.ids.includes(i)) r.ids = [i, ...r.ids.filter((n) => n !== i)];
    else r.ids = [...r.ids.slice(1), i];
    sync();
  }
  $("#advanced").onchange = (e) => {
    if (e.target.checked) {
      r.ids.push(data.findIndex((_, i) => !r.ids.includes(i)));
      r.weights = [40, 30, 30];
    } else {
      r.ids.pop();
      r.weights = [50, 50];
    }
    sync();
  };
  for (let el of all("[data-recipe]"))
    el.oninput = () => {
      let k = el.dataset.recipe;
      r[k] = k === "name" ? el.value : +el.value;
      ml = Math.min(ml, r.size);
      refresh();
    };
  all("#choices button").forEach((b, i) => {
    b.draggable = true;
    b.ondragstart = (e) => e.dataTransfer.setData("text/plain", i);
  });
  $("#result").ondragover = (e) => e.preventDefault();
  $("#result").ondrop = (e) => {
    e.preventDefault();
    let i = e.dataTransfer.getData("text/plain");
    if (/^[0-4]$/.test(i)) mix(+i);
  };
  function begin() {
    if (holding || ml >= r.size) return;
    last = performance.now();
    holding = true;
    stir();
  }
  hold.onpointerdown = (e) => {
    hold.setPointerCapture(e.pointerId);
    begin();
  };
  hold.onpointerup =
    hold.onpointercancel =
    hold.onlostpointercapture =
    hold.onblur =
    window.onblur =
      stop;
  hold.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      begin();
    }
  };
  hold.onkeyup = stop;
  $("#reset").onclick = () => {
    stop();
    ml = 0;
    request();
  };
  $("#stir").onclick = () => {
    if (!ml) ml = r.size * 0.62;
    stir();
  };
  $("#shuffle").onclick = () => {
    editing = -1;
    r.ids = data
      .map((_, i) => i)
      .sort(() => Math.random() - 0.5)
      .slice(0, r.ids.length);
    r.name = "";
    sync();
  };
  $("#recipeCard").onclick = () => {
    let el = document.createElement("canvas");
    el.width = 600;
    el.height = 960;
    paint(el, {
      ...r,
      time: 1,
      colors: colors(),
      base: base(),
      brand: r.name,
      level: 0.9,
    });
    card(
      el,
      title(),
      $("#ratioLabels").textContent +
        "|" +
        $("#blend").textContent +
        " · Ice " +
        r.ice +
        " · Sweetness " +
        r.sweet,
      base(),
    );
  };
  let timeout;
  $("#save").onclick = () => {
    if (editing >= 0) recipes.splice(editing, 1);
    recipes.unshift(structuredClone(r));
    editing = -1;
    $("#save").textContent = save() ? "✓ Saved" : "Session only";
    clearTimeout(timeout);
    timeout = setTimeout(() => ($("#save").textContent = "♡ Save blend"), 1500);
  };
  $("#saved").onclick = () => {
    modal("<h3>My blends</h3><p></p>");
    const list = $("article p");
    if (!recipes.length)
      list.textContent = "Save a blend to bring it back here.";
    recipes.forEach((item, j) => {
      let row = document.createElement("div");
      row.className = "recipe";
      row.innerHTML =
        '<button data-load></button><button aria-label="Delete blend" data-remove>×</button>';
      row.firstChild.textContent =
        (item.name ? item.name + " · " : "") +
        item.ids
          .map((i, k) => data[i][1] + " " + item.weights[k] + "%")
          .join(" / ");
      row.firstChild.onclick = () => {
        r = structuredClone(item);
        editing = j;
        ml = Math.min(ml, r.size);
        dlg.close();
        sync();
      };
      row.lastChild.onclick = () => {
        recipes.splice(j, 1);
        editing = -1;
        save();
        $("#saved").click();
      };
      list.append(row);
    });
  };
  const slider = $("#slice input");
  function fresh() {
    let x = slider.value / 50;
    all("#orange img").forEach((el, i) => {
      el.style.opacity = Math.max(0, 1 - Math.abs(x - i));
      el.style.transform = "rotate(" + x * 100 + "deg)";
    });
    canvas.style.opacity = Math.max(0, x - 1);
    paint(canvas, {
      time: 1,
      level: Math.max(0, x - 1),
      colors: ["orange"],
      base: "#ff9810",
    });
  }
  slider.oninput = fresh;
  all("#tabs button").forEach(
    (b, i) =>
      (b.onclick = () => {
        stop();
        all("#tabs button").forEach((el) =>
          el.classList.toggle("active", el === b),
        );
        $("#mix").hidden = $("#amount").hidden = $("#garnish").hidden = !!i;
        $("#orange").hidden = $("#slice").hidden = !i;
        canvas.style.opacity = 1;
        if (i) fresh();
        else sync();
      }),
  );
  $("#tabs button").click();
  return {
    mix,
    get: () => r,
    title,
    base,
    pair(ids) {
      editing = -1;
      r = { ...defaults, ids, weights: [50, 50] };
      ml = Math.min(ml, 330);
      $("#tabs button").click();
    },
  };
}
