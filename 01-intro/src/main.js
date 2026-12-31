const duration = 6.55;
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import { createRig } from "../studio/rig";
import {
  CAPABILITIES,
  HOTSPOTS,
  LIGHTINGS,
  MATERIALS,
  PROJECTS,
  STYLES,
} from "./projects.js";

const $ = (s) => document.querySelector(s),
  id = (s) => $("#" + s),
  on = (s, ev, f, opts) => id(s)?.addEventListener(ev, f, opts),
  click = (s, f) => on(s, "click", f);

const stage = $("main"),
  art = id("art"),
  body = document.body,
  panel = $("aside"),
  track = id("journey-track"),
  stageTint = id("stage-tint"),
  hotspotLayer = id("hotspots"),
  hotspotCard = id("hotspot-card"),
  inspectHint = id("inspect-hint"),
  resetBtn = id("reset-view"),
  custSection = id("customizer"),
  custStage = id("customizer-stage");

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
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v) => {
  const c = clamp(v);
  return c * c * (3 - 2 * c);
};

let draw,
  quality = navigator.hardwareConcurrency >= 8 ? 3 : 2,
  birth = 1;
let position = 0,
  target = 0,
  px = 0,
  py = 0,
  playing = false,
  autoTour = false,
  autoStart = 0,
  autoOrigin = 0,
  capture = false,
  prev = "",
  last = 0,
  frames = [],
  start = 0,
  running = false,
  limit = 0.55,
  replayAt = null,
  introAt = 0,
  currentScene = 0,
  inspecting = false,
  showHotspots = false,
  activeHotspotId = null,
  inShowcase = false,
  inCustomizer = false,
  toastTimer = 0;

const userConfig = {
  subject: "camera",
  style: "luxury",
  material: "original",
  lighting: "cinematic",
  intensity: 0.72,
};

// Floating scene navigator buttons (6 exact chapters)
const buttons = names.map((name, i) => {
  const b = document.createElement("button");
  b.title = `${format(i)} — ${name}`;
  b.ariaLabel = name;
  b.onclick = () => {
    stopAutoTour();
    seek(stops[i]);
  };
  $("nav").append(b);
  id("scene").add(new Option(name));
  return b;
});

function format(n) {
  return "0" + (n + 1);
}

// Exact scroll range for the 6-scene film (keeps 0 -> 6 pacing intact even with #showcase below!)
const journeyRange = () =>
  Math.max(1, (track?.offsetHeight || document.documentElement.scrollHeight) - innerHeight);

function seek(v) {
  target = clamp(v, 0, 6);
  scrollTo({ top: (target / 6) * journeyRange(), behavior: "instant" });
  wake();
}

function stopAutoTour() {
  if (!autoTour) return;
  autoTour = false;
  syncAutoUI();
}

function syncAutoUI() {
  const btn = id("autoplay");
  if (!btn) return;
  btn.setAttribute("aria-pressed", String(autoTour));
  const label = id("autoplay-label");
  if (label) label.textContent = autoTour ? "Pause tour" : "Play tour";
  const icon = id("autoplay-icon");
  if (icon) {
    icon.innerHTML = autoTour
      ? '<rect x="6" y="5" width="4" height="14" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" fill="currentColor" stroke="none"/>'
      : '<polygon points="7,5 19,12 7,19" fill="currentColor" stroke="none"/>';
  }
}

function scrollToSection(selector) {
  stopAutoTour();
  if (inspecting) setInspect(false);
  const el = document.querySelector(selector);
  if (!el) return;
  el.scrollIntoView({ behavior: motion.matches ? "instant" : "smooth", block: "start" });
}

function updateScrollContext() {
  if (capture) return;
  const jr = journeyRange();
  const y = scrollY;
  target = clamp((y / jr) * 6, 0, 6);
  if (target > 5.997) target = 6;

  // Detect seamless showcase & live customizer handoff
  const pastJourney = y > jr + innerHeight * 0.22;
  let custVisible = false;
  if (custSection) {
    const r = custSection.getBoundingClientRect();
    custVisible = r.top < innerHeight && r.bottom > 0;
  }

  const changedMode = custVisible !== inCustomizer || pastJourney !== inShowcase;
  inShowcase = pastJourney;
  inCustomizer = custVisible;

  stage.classList.toggle("showcase-dim", inShowcase && !inCustomizer);
  stage.classList.toggle("customizer-active", inCustomizer);
  if (changedMode && draw?.control) {
    draw.control.setState({
      mode: inCustomizer ? "customizer" : "journey",
      style: userConfig.style,
      material: userConfig.material,
      lighting: userConfig.lighting,
      intensity: userConfig.intensity,
      subject: userConfig.subject,
    });
    if (inCustomizer) {
      draw.control.resetView();
      setInspect(false);
      closeHotspotCard();
    }
    applyStyleTint(inCustomizer ? userConfig.style : "luxury", inCustomizer ? 0.92 : 0);
  }
  wake();
}

onscroll = () => {
  if (autoTour && Math.abs(scrollY - (target / 6) * journeyRange()) > 36) {
    stopAutoTour();
  }
  updateScrollContext();
};

onpointermove = (e) => {
  if (!capture && !motion.matches) {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
    wake();
  }
};

// Apply subtle CSS tint for Visual Style presets
function applyStyleTint(styleKey, opacity = 0) {
  const st = STYLES[styleKey] || STYLES.luxury;
  document.documentElement.style.setProperty("--accent", st.accent);
  document.documentElement.style.setProperty(
    "--accent-ink",
    styleKey === "minimal" ? "#0d0d0f" : "#130905",
  );
  if (stageTint) {
    stageTint.style.background = st.bgTint;
    stageTint.style.opacity = String(opacity);
  }
}

// -----------------------------------------------------------------------------
// Build Interactive Controls: Material Swatches, Capabilities, Projects, Customizer
// -----------------------------------------------------------------------------
function setMaterial(matKey) {
  userConfig.material = matKey;
  draw?.control?.setState({ material: matKey });
  document.querySelectorAll("[data-material]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.material === matKey));
  });
  wake();
}

function setStyle(styleKey) {
  userConfig.style = styleKey;
  draw?.control?.setState({ style: styleKey });
  document.querySelectorAll("[data-style]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.style === styleKey));
  });
  const note = id("cust-style-note");
  if (note) note.textContent = STYLES[styleKey].note;
  if (inCustomizer) applyStyleTint(styleKey, 0.92);
  else applyStyleTint(styleKey, 0);
  wake();
}

function setLighting(lightKey) {
  userConfig.lighting = lightKey;
  draw?.control?.setState({ lighting: lightKey });
  document.querySelectorAll("[data-lighting]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lighting === lightKey));
  });
  wake();
}

function setSubject(subj) {
  userConfig.subject = subj;
  draw?.control?.setState({ subject: subj });
  document.querySelectorAll("[data-subject]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.subject === subj));
  });
  wake();
}

function mountDynamicUI() {
  // 1. Scene inspector swatches
  const sceneSwatches = id("scene-swatches");
  if (sceneSwatches) {
    for (const [key, cfg] of Object.entries(MATERIALS)) {
      const b = document.createElement("button");
      b.className = "swatch-btn";
      b.dataset.material = key;
      b.title = cfg.label + " finish";
      b.ariaLabel = cfg.label + " material";
      b.setAttribute("aria-pressed", String(key === userConfig.material));
      b.style.background = cfg.swatch;
      b.onclick = () => setMaterial(key);
      sceneSwatches.append(b);
    }
  }

  // 2. Capabilities cards
  const capGrid = id("cap-grid");
  if (capGrid) {
    CAPABILITIES.forEach((cap) => {
      const btn = document.createElement("button");
      btn.className = "cap-card";
      btn.innerHTML = `
        <div class="cap-media">
          <img src="${cap.preview}" alt="${cap.title}" loading="lazy" />
          <span class="cap-tag">${cap.tag}</span>
        </div>
        <div class="cap-body">
          <h3>${cap.title}</h3>
          <p>${cap.summary}</p>
          <span class="cap-action">${cap.target === "customizer" ? "Open customizer →" : "Preview live scene →"}</span>
        </div>`;
      btn.onclick = () => {
        if (cap.target === "customizer") {
          setSubject(cap.subject || "camera");
          scrollToSection("#customizer");
        } else {
          seek(cap.scene ?? 0);
        }
      };
      capGrid.append(btn);
    });
  }

  // 3. Customizer buttons
  const styleRow = id("cust-style");
  if (styleRow) {
    for (const [key, cfg] of Object.entries(STYLES)) {
      const b = document.createElement("button");
      b.dataset.style = key;
      b.textContent = cfg.label;
      b.setAttribute("aria-pressed", String(key === userConfig.style));
      b.onclick = () => setStyle(key);
      styleRow.append(b);
    }
  }

  const matGrid = id("cust-material");
  if (matGrid) {
    for (const [key, cfg] of Object.entries(MATERIALS)) {
      const b = document.createElement("button");
      b.className = "swatch-tile";
      b.dataset.material = key;
      b.setAttribute("aria-pressed", String(key === userConfig.material));
      b.innerHTML = `<span class="dot" style="background:${cfg.swatch}"></span><span>${cfg.label}</span>`;
      b.onclick = () => setMaterial(key);
      matGrid.append(b);
    }
  }

  const lightRow = id("cust-lighting");
  if (lightRow) {
    for (const [key, cfg] of Object.entries(LIGHTINGS)) {
      const b = document.createElement("button");
      b.dataset.lighting = key;
      b.title = cfg.note;
      b.textContent = cfg.label;
      b.setAttribute("aria-pressed", String(key === userConfig.lighting));
      b.onclick = () => setLighting(key);
      lightRow.append(b);
    }
  }

  document.querySelectorAll("[data-subject]").forEach((btn) => {
    btn.onclick = () => setSubject(btn.dataset.subject);
  });

  const slider = id("cust-intensity");
  const sliderVal = id("cust-intensity-val");
  if (slider) {
    slider.oninput = () => {
      const v = Number(slider.value) / 100;
      userConfig.intensity = v;
      if (sliderVal) sliderVal.textContent = `${slider.value}%`;
      draw?.control?.setState({ intensity: v });
      wake();
    };
  }

  // 4. Project showcase cards (easy to extend in src/projects.js)
  const projList = id("project-list");
  if (projList) {
    PROJECTS.forEach((p) => {
      const card = document.createElement("article");
      card.className = "project-card glass-panel";
      const metricsHtml = p.metrics
        .map((m) => `<div><dt>${m.label}</dt><dd>${m.value}</dd></div>`)
        .join("");
      const tagsHtml = p.tags.map((t) => `<span>${t}</span>`).join("");
      const primaryAction = p.liveUrl
        ? `<a class="btn-primary magnetic" href="${p.liveUrl}" target="_blank" rel="noopener noreferrer">${p.liveLabel} ↗</a>`
        : p.actionTarget && p.actionLabel ? `<button class="btn-primary magnetic" data-proj-action="${p.actionTarget}">${p.actionLabel} →</button>` : "";
      card.innerHTML = `
        <div class="device-stage" aria-label="${p.title} desktop and mobile previews">
          <div class="frame-desktop">
            <div class="frame-bar" aria-hidden="true"><i></i><i></i><i></i></div>
            <img src="${p.desktopImage}" alt="${p.title} desktop preview" loading="lazy" />
          </div>
          <div class="frame-mobile">
            <img src="${p.mobileImage}" alt="${p.title} mobile preview" loading="lazy" />
          </div>
        </div>
        <div class="proj-info">
          <span class="proj-cat">${p.index} / ${p.category}</span>
          <h3>${p.title}</h3>
          <p class="proj-sub">${p.subtitle}</p>
          <p class="proj-summary">${p.summary}</p>
          <div class="proj-tags">${tagsHtml}</div>
          <dl class="proj-metrics">${metricsHtml}</dl>
          ${primaryAction ? `<div class="proj-actions">${primaryAction}</div>` : ""}
        </div>`;
      const actionBtn = card.querySelector("[data-proj-action]");
      if (actionBtn) {
        actionBtn.onclick = () => {
          setSubject("camera");
          scrollToSection("#customizer");
        };
      }
      projList.append(card);
    });
  }

  // Smooth section shortcut links
  document.querySelectorAll("[data-scroll]").forEach((el) => {
    el.addEventListener("click", () => scrollToSection(el.dataset.scroll));
  });
}

// -----------------------------------------------------------------------------
// Hotspots projection & animated Liquid Glass panel
// -----------------------------------------------------------------------------
const hotspotEls = new Map();
function buildHotspots() {
  if (!hotspotLayer) return;
  hotspotLayer.innerHTML = "";
  HOTSPOTS.forEach((hs) => {
    const b = document.createElement("button");
    b.className = "hotspot-dot";
    b.dataset.scene = String(hs.scene);
    b.ariaLabel = `Inspect hotspot: ${hs.label}`;
    b.hidden = true;
    b.innerHTML = `<span class="hotspot-label">${hs.label}</span>`;
    b.onclick = (e) => {
      e.stopPropagation();
      openHotspotCard(hs);
    };
    hotspotLayer.append(b);
    hotspotEls.set(hs.id, { el: b, data: hs });
  });
}

function openHotspotCard(hs) {
  if (!hotspotCard) return;
  activeHotspotId = hs.id;
  id("hc-cat").textContent = hs.category;
  id("hc-title").textContent = hs.label;
  id("hc-effect").textContent = hs.effect;
  id("hc-marketing").textContent = hs.marketing;
  hotspotCard.hidden = false;
}

function closeHotspotCard() {
  activeHotspotId = null;
  if (hotspotCard) hotspotCard.hidden = true;
}

function updateHotspots(sceneIdx, w, h) {
  if (!hotspotLayer || !draw?.control) return;
  const visibleAllowed = showHotspots && !capture && !inShowcase && !inCustomizer;
  for (const { el, data } of hotspotEls.values()) {
    if (!visibleAllowed || data.scene !== sceneIdx) {
      el.hidden = true;
      continue;
    }
    const proj = draw.control.projectAnchor(data.anchor, w, h);
    if (!proj.visible) {
      el.hidden = true;
      continue;
    }
    const cx = clamp(proj.x, 42, w - 42);
    const cy = clamp(proj.y, 90, h - 140);
    el.hidden = false;
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
  }
}

// -----------------------------------------------------------------------------
// Interactive 3D Orbit / Pinch / Wheel / Tap Controller (works on Stage & Customizer)
// -----------------------------------------------------------------------------
function attachOrbitGestures(el, isEnabled) {
  if (!el) return;
  const pointers = new Map();
  let lastPinch = 0;
  let moved = 0;

  el.addEventListener("pointerdown", (e) => {
    if (!isEnabled()) return;
    if (e.target.closest("button, a, input, select, #hotspot-card, #hotspots")) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = 0;
    el.classList.add("dragging");
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      lastPinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });

  el.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId) || !draw?.control) return;
    const prevP = pointers.get(e.pointerId);
    const dx = e.clientX - prevP.x;
    const dy = e.clientY - prevP.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved += Math.abs(dx) + Math.abs(dy);

    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch > 0) draw.control.zoom((dist - lastPinch) * 0.0045);
      lastPinch = dist;
    } else if (pointers.size === 1) {
      draw.control.orbit(dx * 0.0078, dy * 0.0068);
      if (resetBtn && inspecting) resetBtn.hidden = false;
    }
    wake();
  });

  const endPointer = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinch = 0;
    if (pointers.size === 0) {
      el.classList.remove("dragging");
      // Short tap/click pokes the 3D object!
      if (moved < 8 && isEnabled() && draw?.control) {
        const ndcX = (e.clientX / innerWidth) * 2 - 1;
        const ndcY = -((e.clientY / innerHeight) * 2 - 1);
        const res = draw.control.poke(ndcX, ndcY);
        if (res.hit) {
          showToast(`${res.name} · Interactive response`);
          wake();
        }
      }
    }
  };
  el.addEventListener("pointerup", endPointer);
  el.addEventListener("pointercancel", endPointer);

  el.addEventListener(
    "wheel",
    (e) => {
      if (!isEnabled() || !draw?.control) return;
      if (el === stage && !inspecting) return;
      // Inside customizer, only intercept wheel when holding ctrl/meta or when user prefers zoom via pointer drag
      if (el === custStage && !e.shiftKey && !e.ctrlKey) return;
      e.preventDefault();
      draw.control.zoom(-e.deltaY * 0.0014);
      if (resetBtn && inspecting) resetBtn.hidden = false;
      wake();
    },
    { passive: false },
  );

  el.addEventListener("dblclick", () => {
    if (!isEnabled() || !draw?.control) return;
    draw.control.resetView();
    if (resetBtn) resetBtn.hidden = true;
    wake();
  });
}

function showToast(msg) {
  const el = id("poke-toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 1900);
}

function setInspect(onFlag) {
  inspecting = onFlag;
  stage.classList.toggle("inspecting", onFlag);
  const btn = id("inspect-toggle");
  if (btn) btn.setAttribute("aria-pressed", String(onFlag));
  if (inspectHint) inspectHint.hidden = !onFlag;
  if (resetBtn) resetBtn.hidden = !onFlag;
  if (!onFlag && draw?.control) {
    draw.control.resetView();
    wake();
  }
}

// -----------------------------------------------------------------------------
// Before & After Draggable Comparison
// -----------------------------------------------------------------------------
function initComparison() {
  const frame = id("compare-frame");
  const handle = id("compare-handle");
  if (!frame || !handle) return;
  let pct = 50;
  let dragging = false;

  const setPct = (v) => {
    pct = clamp(v, 4, 96);
    frame.style.setProperty("--split", `${pct}%`);
    handle.setAttribute("aria-valuenow", String(Math.round(pct)));
  };

  const updateFromClientX = (cx) => {
    const r = frame.getBoundingClientRect();
    setPct(((cx - r.left) / Math.max(1, r.width)) * 100);
  };

  frame.addEventListener("pointerdown", (e) => {
    dragging = true;
    updateFromClientX(e.clientX);
    try {
      frame.setPointerCapture(e.pointerId);
    } catch {}
  });
  frame.addEventListener("pointermove", (e) => {
    if (dragging) updateFromClientX(e.clientX);
  });
  const stopDrag = () => {
    dragging = false;
  };
  frame.addEventListener("pointerup", stopDrag);
  frame.addEventListener("pointercancel", stopDrag);

  handle.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPct(pct - 5);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPct(pct + 5);
    }
  });
}

// -----------------------------------------------------------------------------
// Brief Builder Modal (verified contact rule: zero invented emails/phones!)
// -----------------------------------------------------------------------------
function buildBriefText() {
  return [
    "Beyond the Scroll — Project Direction",
    `• Visual style: ${STYLES[userConfig.style].label}`,
    `• Primary material: ${MATERIALS[userConfig.material].label}`,
    `• Lighting rig: ${LIGHTINGS[userConfig.lighting].label}`,
    `• Featured 3D subject: ${userConfig.subject}`,
    `• Animation intensity: ${Math.round(userConfig.intensity * 100)}%`,
    "• Showcase reference: https://creative-experiences-intro.onrender.com/",
  ].join("\n");
}

function openBriefModal() {
  const dlg = id("brief-modal");
  if (!dlg) return;
  id("brief-preview").textContent = buildBriefText();
  id("brief-status").textContent = "";
  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
}

// -----------------------------------------------------------------------------
// Paint & Animation Loop
// -----------------------------------------------------------------------------
function paint(p) {
  const loop = smooth((p - 6) / 0.55);
  const n = loop > 0.5 ? 0 : Math.min(5, Math.floor(p));
  currentScene = n;
  const w = stage.clientWidth,
    h = stage.clientHeight,
    m = w < h;
  const title = titles[n];
  const key = title + w + "-" + h;
  if (prev !== key) {
    prev = key;
    id("tag").textContent = format(n) + "  /  " + names[n];
    id("sub").innerHTML = subtitles[n];
    id("counter").innerHTML = "<strong>" + format(n) + "</strong> &nbsp;/&nbsp; 06";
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
  if (draw) {
    // Keep the shared canvas in the same coordinate space as the gesture target.
    const host = inCustomizer && !reel ? custStage : stage;
    if (canvas.parentElement !== host) {
      if (host === stage) art.after(canvas);
      else host.prepend(canvas);
    }
    draw(time, host.clientWidth, host.clientHeight, x, y, quality, reel);
  }
  else {
    stage.classList.add("flat");
    art.style.backgroundImage = "url(/studio/f" + n + ".webp)";
  }
  if (activeHotspotId) {
    const active = HOTSPOTS.find((hs) => hs.id === activeHotspotId);
    if (!active || active.scene !== n || !showHotspots) closeHotspotCard();
  }
  updateHotspots(n, w, h);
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

  if (autoTour && !capture && !inShowcase) {
    const tourSeconds = 22;
    const elapsed = (t - autoStart) / 1000 / tourSeconds;
    const nextPos = Math.min(limit, autoOrigin + elapsed * 6);
    if (nextPos >= 6) {
      position = target = 6;
      stopAutoTour();
    } else {
      position = target = nextPos;
    }
    scrollTo({ top: (target / 6) * journeyRange(), behavior: "instant" });
  }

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

  if (dt > 0 && dt < 150 && (playing || autoTour || diff || inCustomizer)) {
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

  const pending = draw?.hasPending?.() || false;
  if (
    birth < 1 ||
    autoTour ||
    (playing && limit === duration) ||
    position !== reachable ||
    pending ||
    (inCustomizer && !motion.matches && userConfig.intensity > 0.02)
  ) {
    wake();
  }
}

onresize = () => {
  if (capture) fit();
  else updateScrollContext();
  wake();
};
document.onvisibilitychange = wake;

// -----------------------------------------------------------------------------
// Button Bindings
// -----------------------------------------------------------------------------
click("next", () => {
  stopAutoTour();
  seek(stops.find((t) => t > position + 0.04) ?? 6);
});
click("replay", () => {
  stopAutoTour();
  if (motion.matches) return seek(0);
  replayAt = performance.now();
  wake();
});
click("inspect-toggle", () => setInspect(!inspecting));
click("reset-view", () => {
  draw?.control?.resetView();
  if (resetBtn) resetBtn.hidden = true;
  wake();
});
click("cust-reset-btn", () => {
  draw?.control?.resetView();
  wake();
});
click("hotspot-toggle", () => {
  showHotspots = !showHotspots;
  id("hotspot-toggle")?.setAttribute("aria-pressed", String(showHotspots));
  if (!showHotspots) closeHotspotCard();
  wake();
});
click("hc-close", closeHotspotCard);
click("autoplay", () => {
  if (autoTour) {
    stopAutoTour();
  } else {
    if (position >= 5.95 || inShowcase) seek(0);
    autoTour = true;
    autoOrigin = clamp(position, 0, 5.99);
    autoStart = performance.now();
    syncAutoUI();
    wake();
  }
});
click("cust-open-brief", openBriefModal);
click("cta-start", openBriefModal);
click("cta-explore", () => seek(0));
click("brief-close", () => id("brief-modal")?.close());
click("brief-copy", async () => {
  const status = id("brief-status");
  try {
    await navigator.clipboard.writeText(buildBriefText());
    if (status) status.textContent = "Brief copied to clipboard.";
  } catch {
    if (status) status.textContent = "Select the text above to copy manually.";
  }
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
  stopAutoTour();
  setInspect(false);
  closeHotspotCard();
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
  updateScrollContext();
});
click("hide", () => body.classList.add("clean"));
stage.addEventListener("click", (e) => {
  if (body.classList.contains("clean")) {
    body.classList.remove("clean");
    return;
  }
  if (e.target === stage && activeHotspotId) closeHotspotCard();
});
onkeydown = (e) => {
  if (e.key === "Escape") {
    if (activeHotspotId) closeHotspotCard();
    if (capture) body.classList.remove("clean");
  }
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

// Ambient procedural Web Audio soundscape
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

// -----------------------------------------------------------------------------
// Startup Lifecycle (strictly preserves startup recovery & progressive loading!)
// -----------------------------------------------------------------------------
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

function initRevealsAndMagnetics() {
  if (motion.matches || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        }
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }

  // Subtle magnetic pull on desktop buttons
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || motion.matches) return;
      const r = el.getBoundingClientRect();
      el.style.translate =
        ((e.clientX - r.left - r.width / 2) * 0.1).toFixed(1) +
        "px " +
        ((e.clientY - r.top - r.height / 2) * 0.14).toFixed(1) +
        "px";
    });
    el.addEventListener("pointerleave", () => {
      el.style.translate = "";
    });
  });
}

function boot() {
  try {
    mountDynamicUI();
    buildHotspots();
    initComparison();
    attachOrbitGestures(stage, () => inspecting && !inShowcase);
    attachOrbitGestures(custStage, () => inCustomizer);
    initRevealsAndMagnetics();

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
      updateScrollContext();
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
            stopAutoTour();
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
