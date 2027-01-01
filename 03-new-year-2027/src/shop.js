const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const money = (cents) => "$" + (cents / 100).toFixed(2);
const textures = [
  "Bright, finely pulped",
  "Thick, silky nectar",
  "Soft, crushed berry",
  "Juicy with tiny seeds",
  "Light, crisp and clean",
];
const sizes = [250, 330, 500],
  prices = [425, 525, 575, 525, 475];
const cost = (i, size) => prices[i] + { 250: -75, 330: 0, 500: 150 }[size];
const packCost = (ids) => ids.reduce((n, i) => n + cost(i, 330), 0);
const photo = (i) => '<img loading="lazy" src="/b' + i + '.webp" alt="">';
const key = "pulp.demo.v1";
const valid = (i) => Number.isInteger(i) && i >= 0 && i < 5;
export function shop(data, modal, viewer, studio, theme, fruitIndex) {
  const dialog = $("dialog");
  let lines = [],
    capacity = 6,
    ids = [],
    edit = -1;
  try {
    lines = JSON.parse(localStorage.getItem(key) || "[]").filter(
      (x) =>
        x &&
        Number.isInteger(x.qty) &&
        x.qty > 0 &&
        x.qty <= 99 &&
        (Array.isArray(x.pack)
          ? [4, 6, 12].includes(x.pack.length) && x.pack.every(valid)
          : valid(x.i) && sizes.includes(x.size)),
    );
  } catch {
    lines = [];
  }
  const count = () => lines.reduce((n, x) => n + x.qty, 0);
  const unit = (x) => (x.pack ? packCost(x.pack) : cost(x.i, x.size));
  function persist() {
    $("#items").textContent = count();
    try {
      localStorage.setItem(key, JSON.stringify(lines));
    } catch {}
  }
  function add(i, size) {
    let line = lines.find((x) => !x.pack && x.i === i && x.size === size);
    if (line) line.qty = Math.min(99, line.qty + 1);
    else lines.push({ i, size, qty: 1 });
    edit = -1;
    persist();
    bag();
  }
  function bag(focus) {
    modal(
      "<small>PULP. / DEMO CART</small><h3>Your bag (" +
        count() +
        ')</h3><div id="lines"></div><div class="summary"></div>',
    );
    dialog.className = "drawer";
    const summary = $(".summary");
    if (!lines.length) {
      summary.innerHTML =
        "<p>Your bag is empty.</p><button>Browse all juices ↓</button>";
      summary.firstChild.nextSibling.onclick = () => {
        dialog.close();
        $("#flavours").scrollIntoView();
      };
      return;
    }
    lines.forEach((x, n) => {
      let row = document.createElement("div"),
        name = x.pack ? x.pack.length + "-bottle mix" : data[x.i][0];
      row.className = "line";
      row.innerHTML =
        '<div class="thumb">' +
        (x.pack ? x.pack.slice(0, 3).map(photo).join("") : photo(x.i)) +
        "</div><div><b>" +
        name +
        "</b><p>" +
        (x.pack
          ? data
              .map((d, i) => {
                let k = x.pack.filter((v) => v === i).length;
                return k ? k + " × " + d[1] : "";
              })
              .filter(Boolean)
              .join(", ") + " · 330 ml"
          : x.size + " ml") +
        '</p><div class="qty"><button aria-label="Decrease ' +
        name +
        '">−</button>' +
        x.qty +
        '<button aria-label="Increase ' +
        name +
        '">+</button></div></div><div><b>' +
        money(unit(x) * x.qty) +
        "</b><button>Remove</button>" +
        (x.pack ? "<button>Edit pack</button>" : "") +
        "</div>";
      const [less, more, remove, change] = row.querySelectorAll("button");
      less.disabled = x.qty === 1;
      more.disabled = x.qty === 99;
      function update(delta) {
        if (delta) x.qty += delta;
        else lines.splice(n, 1);
        edit = -1;
        persist();
        renderCase();
        bag(n);
      }
      less.onclick = () => update(-1);
      more.onclick = () => update(1);
      remove.onclick = () => update(0);
      if (change)
        change.onclick = () => {
          edit = n;
          ids = x.pack.slice();
          capacity = ids.length;
          renderCase();
          dialog.close();
          $("#packs").scrollIntoView();
        };
      $("#lines").append(row);
    });
    const bottles = lines.reduce(
      (n, x) => n + x.qty * (x.pack?.length || 1),
      0,
    );
    summary.innerHTML =
      "<div><b>" +
      bottles +
      " bottle" +
      (bottles === 1 ? "" : "s") +
      "</b><b>" +
      money(lines.reduce((n, x) => n + unit(x) * x.qty, 0)) +
      " USD</b></div><p>Demo only. No payment or order will be processed.</p><button>Continue exploring</button>";
    summary.querySelector("button").onclick = () => dialog.close();
    if (focus !== undefined)
      all(".line")
        [Math.min(focus, lines.length - 1)]?.querySelector(
          "button:not(:disabled)",
        )
        ?.focus();
  }
  function detail(i, size = 330) {
    const d = data[i];
    theme(i);
    modal(
      '<div class="detailHero" style="--wash:#' +
        d[3] +
        '">' +
        photo(i) +
        '<button id="heart" aria-label="Favourite this flavour"></button><button id="rotate">↻ View 360°</button></div><small>0' +
        (i + 1) +
        " / 05 · " +
        d[8].toUpperCase() +
        "</small><h3>" +
        d[0] +
        "</h3><p>" +
        d[2] +
        "</p><dl><dt>Ingredients</dt><dd>" +
        d[1] +
        " juice</dd><dt>Texture</dt><dd>" +
        textures[i] +
        '</dd></dl><div class="sizes"></div><button id="add"></button><button id="personal">Customize bottle →</button><p class="fine">Fictional product · Demo prices in USD</p>',
    );
    dialog.className = "drawer productDrawer";
    const heart = $("#heart");
    function refresh() {
      const saved = fruitIndex.saved(i);
      heart.textContent = saved ? "♥" : "♡";
      heart.setAttribute("aria-pressed", saved);
    }
    heart.onclick = () => {
      fruitIndex.toggle(i);
      refresh();
    };
    refresh();
    const choose = (s) => {
      size = s;
      all(".sizes button").forEach((b, j) =>
        b.setAttribute("aria-pressed", sizes[j] === s),
      );
      $("#add").textContent = "Add to cart · " + money(cost(i, s));
    };
    sizes.forEach((s) => {
      let b = document.createElement("button");
      b.textContent = s + " ml";
      b.onclick = () => choose(s);
      $(".sizes").append(b);
    });
    choose(size);
    $("#add").onclick = () => add(i, size);
    $("#rotate").onclick = () => viewer(i, () => detail(i, size));
    $("#personal").onclick = () => {
      dialog.close();
      $("#capacity").value = size;
      studio.select(i);
    };
  }
  function renderCase() {
    $("#capacities").innerHTML = [4, 6, 12]
      .map(
        (k) =>
          '<button aria-pressed="' +
          (k === capacity) +
          '">' +
          k +
          " pack</button>",
      )
      .join("");
    all("#capacities button").forEach(
      (b, j) =>
        (b.onclick = () => {
          capacity = [4, 6, 12][j];
          ids = ids.slice(0, capacity);
          renderCase();
          all("#capacities button")[j].focus({ preventScroll: true });
        }),
    );
    $("#box").style.setProperty("--columns", capacity === 4 ? 4 : 6);
    $("#box").innerHTML = Array.from({ length: capacity }, (_, i) =>
      i < ids.length
        ? '<button aria-label="Remove ' +
          data[ids[i]][0] +
          '">' +
          photo(ids[i]) +
          "</button>"
        : "<i></i>",
    ).join("");
    all("#box button").forEach(
      (b, j) =>
        (b.onclick = () => {
          ids.splice(j, 1);
          renderCase();
        }),
    );
    all("#pickList .pick").forEach((row, j) => {
      const [less, more] = row.querySelectorAll("button"),
        k = ids.filter((v) => v === j).length;
      row.querySelector("output").textContent = k;
      less.disabled = !k;
      more.disabled = ids.length === capacity;
    });
    $("#packInfo").textContent =
      ids.length + " of " + capacity + " bottles • " + money(packCost(ids));
    $("#caseStatus").textContent = $("#packInfo").textContent + " ↓";
    $("#packBuy").disabled = ids.length !== capacity;
    $("#packBuy").textContent = edit >= 0 ? "Update pack" : "Add pack to cart";
    $("#packReset").textContent = edit >= 0 ? "Cancel edit" : "Clear";
  }
  data.forEach((d, i) => {
    const tile = document.createElement("div");
    tile.className = "juice";
    tile.style.setProperty("--wash", "#" + d[3]);
    tile.innerHTML =
      '<button class="tile" aria-label="View ' +
      d[0] +
      '"><div>' +
      photo(i) +
      '<img loading="lazy" class="slice" src="/assets/portrait/f' +
      d[7] +
      '.webp" alt=""><span>→</span></div><h3>' +
      d[0] +
      "</h3><p>" +
      d[2] +
      '</p></button><button class="quick">330 ml · ' +
      money(cost(i, 330)) +
      " <span>+</span></button>";
    tile.firstChild.onclick = () => detail(i);
    tile.lastChild.onclick = () => add(i, 330);
    tile.onpointerenter = tile.onfocusin = () => theme(i);
    $("#products").append(tile);
    const row = document.createElement("div");
    row.className = "pick";
    row.innerHTML =
      '<img loading="lazy" alt="" src="/assets/thumb/f' +
      d[7] +
      '.webp"><b>' +
      d[0] +
      '</b><button aria-label="Remove ' +
      d[0] +
      '">−</button><output>0</output><button aria-label="Add ' +
      d[0] +
      '">+</button>';
    row.lastChild.onclick = () => {
      if (ids.length < capacity) {
        ids.push(i);
        theme(i);
        renderCase();
      }
    };
    row.querySelector("button").onclick = () => {
      let n = ids.lastIndexOf(i);
      if (n !== -1) {
        ids.splice(n, 1);
        renderCase();
      }
    };
    $("#pickList").append(row);
  });
  $("#packBuy").onclick = () => {
    if (ids.length !== capacity) return;
    if (edit >= 0 && lines[edit]?.pack) lines[edit].pack = ids.slice();
    else lines.push({ pack: ids.slice(), qty: 1 });
    edit = -1;
    ids = [];
    persist();
    renderCase();
    bag();
  };
  $("#packReset").onclick = () => {
    edit = -1;
    ids = [];
    renderCase();
  };
  $("#bag").onclick = () => bag();
  persist();
  renderCase();
  return { detail };
}
