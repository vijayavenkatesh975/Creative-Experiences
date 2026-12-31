import { Clock, flick, tilt } from "./Gesture";
import React, { useState as state, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowLeft,
  Maximize,
  Minimize,
  Menu,
  X,
  RotateCcw,
  ChevronDown,
  SkipForward,
  Images,
  AudioLines,
  VolumeX,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Visual, { still } from "./Visual";
import Share, { download } from "./Share";
import { chapters, photos, captions, fortunes } from "./data";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/caveat/latin-400.css";
import "./style.css";
gsap.registerPlugin(ScrollTrigger);
const midnight = Date.parse("2027-01-01T00:00:00+05:30");
const seconds = () => Math.max(0, Math.ceil((midnight - Date.now()) / 1000));
const pad = (v: number) => String(v).padStart(2, "0");
function Countdown({ time }: { time: number }) {
  return (
    <div className="count">
      {["Days", "Hours", "Minutes", "Seconds"].map((x, i) => (
        <div key={x}>
          {pad(
            Math.floor(time / [86400, 3600, 60, 1][i]) % [10000, 24, 60, 60][i],
          )}
          <small>{x}</small>
        </div>
      ))}
    </div>
  );
}
let context: AudioContext | undefined;
function chime() {
  if (!context) return;
  const ctx = context;
  for (const f of [523, 784, 1046]) {
    const o = ctx.createOscillator(),
      v = ctx.createGain();
    o.frequency.value = f;
    v.gain.value = 0.025;
    v.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 2);
    o.connect(v).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 2);
  }
}
function App() {
  const incoming = new URLSearchParams(location.hash.slice(1)),
    received = incoming.has("message");
  const [time, T] = state(seconds),
    [n, set] = state(!time || received ? 7 : 0),
    [menu, B] = state(false),
    [sound, A] = state(false),
    [full, F] = state(false),
    [share, H] = state(false),
    [name, N] = state(received ? (incoming.get("to") || "").slice(0, 32) : ""),
    [message, M] = state(incoming.get("message")?.slice(0, 180)),
    [version, V] = state(0);
  const [pics, P] = state<string[]>([]),
    [slide, I] = state(0),
    [words, W] = state<string[]>([]),
    [custom, C] = state(""),
    [active, D] = state(false),
    [card, K] = state(""),
    [fortune, Q] = state(""),
    [wish, U] = state(""),
    [letter, L] = state(""),
    [goal, G] = state(""),
    [line, R] = state(0),
    [error, E] = state("");
  const drag = useRef<ReturnType<typeof flick> | null>(null);
  drag.current ??= flick((step) => I((v) => (v + step + 5) % 5));
  const section = useRef<HTMLElement>(null);
  function go(i: number) {
    if (i < 0 || i > 7) return;
    set(i);
    B(false);
    H(false);
    D(false);
    K("");
    R(0);
    I(0);
    E("");
    V((v) => v + 1);
    chime();
  }
  function restart() {
    pics.forEach((p) => URL.revokeObjectURL(p));
    P([]);
    W([]);
    C("");
    U("");
    L("");
    G("");
    N("");
    M(undefined);
    history.replaceState(null, "", location.pathname);
    go(0);
  }
  useEffect(() => {
    let prev = seconds();
    const tick = setInterval(() => {
      let t = seconds();
      if (prev && !t) go(7);
      prev = t;
      T(t);
    }, 250);
    document.onfullscreenchange = () => F(!!document.fullscreenElement);
    return () => clearInterval(tick);
  }, []);
  useEffect(() => {
    if (!still)
      gsap.fromTo(
        section.current,
        { opacity: 0, y: 15, scale: 0.975 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, overwrite: true },
      );
    const timer =
      n === 6
        ? setInterval(() => R((v) => Math.min(3, v + 1)), 2300)
        : undefined;
    return () => clearInterval(timer);
  }, [version, share]);
  useEffect(() => {
    let y = 0,
      last = performance.now();
    function move(d: number) {
      if (menu || share || performance.now() - last < 700) return;
      last = performance.now();
      go(n + d);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        B(false);
        H(false);
      }
      if (/INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement).tagName))
        return;
      if (["ArrowRight", "ArrowDown"].includes(e.key)) move(1);
      if (["ArrowLeft", "ArrowUp"].includes(e.key)) move(-1);
    }
    const observer = ScrollTrigger.observe({
      target: window,
      type: "wheel,touch",
      tolerance: 45,
      ignore: "input,textarea,select,nav,.share,.dial,.photo",
      onChangeY: (_s) => {
        const d = _s.deltaY;
        if (section.current!.scrollHeight > section.current!.clientHeight + 2)
          return;
        y += d;
        if (Math.abs(y) > 44) {
          move(-Math.sign(y));
          y = 0;
        }
      },
      wheelSpeed: -1,
    });
    window.addEventListener("keydown", key);
    return () => {
      observer.kill();
      window.removeEventListener("keydown", key);
    };
  }, [version, menu, share]);
  const next = (
    <button className="primary" onClick={() => go(n + 1)}>
      {n === 0 ? "Begin the journey" : n === 6 ? "Welcome 2027" : "Continue"}{" "}
      <ArrowRight />
    </button>
  );
  const tags = [
    "Heartbreak",
    "Overthinking",
    "Fear",
    "Regrets",
    "Stress",
    "Failures",
    "Self-doubt",
  ];
  const chosen = [...words, custom.trim()].filter(Boolean);
  return (
    <div
      className={"scene s" + n + (active ? " active" : "")}
      onPointerMove={(e) => {
        if (!still && e.pointerType === "mouse")
          document.body.style.setProperty(
            "--pan",
            (e.clientX / innerWidth - 0.5) * 12 + "px",
          );
      }}
    >
      <div className="sky" />
      <Visual key={version} n={n} active={active} />
      {n === 0 && <Clock key={version} finish={() => go(1)} />}
      <header>
        <a
          className="brand"
          href="https://unstatic.onrender.com/"
          target="_blank"
          rel="noreferrer"
        >
          <i>✴</i> UNSTATIC
        </a>
        {"AudioContext" in window && (
          <button
            title={sound ? "Mute" : "Enable sound effects"}
            onClick={() => {
              if (sound) {
                context?.close();
                context = undefined;
              } else {
                context = new AudioContext();
                chime();
              }
              A(!sound);
            }}
          >
            {sound ? <AudioLines /> : <VolumeX />}
          </button>
        )}
        {document.fullscreenEnabled && (
          <button
            title="Toggle fullscreen"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen()
            }
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        )}
        <button title="Chapters" onClick={() => B(!menu)}>
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main key={version + String(share)} ref={section}>
        {n === 0 ? (
          <div className="hero">
            <div className="orn">✦</div>
            <h1>2027</h1>
            <h2>A New Chapter</h2>
            <p>Every ending is a new beginning.</p>
            {time ? <Countdown time={time} /> : <p>Happy New Year!</p>}
            {next}
          </div>
        ) : share ? (
          <Share close={() => H(false)} />
        ) : (
          <div className="content">
            {n < 6 && <h2>{chapters[n]}</h2>}
            {n === 1 && (
              <>
                <div className="album">
                  {[-1, 1, 0].map((d) => {
                    let j = (slide + d + 5) % 5;
                    return (
                      <button
                        key={j}
                        className={"photo p" + d}
                        {...(d
                          ? { onClick: () => I((slide + d + 5) % 5) }
                          : drag.current!)}
                      >
                        <img
                          draggable={false}
                          src={pics[j] || photos[j]}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.src = photos[j];
                            E("Unreadable photo. Try a JPEG or PNG.");
                          }}
                        />
                        {captions[j]}
                      </button>
                    );
                  })}
                </div>
                <div className="dots" aria-label="Memories">
                  {photos.map((_, i) => (
                    <button
                      key={i}
                      title={"Memory " + (i + 1)}
                      aria-current={i === slide}
                      onClick={() => I(i)}
                    />
                  ))}
                </div>
                <label className="btn">
                  <Images /> Add photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      if (!files.length) return;
                      pics.forEach((x) => URL.revokeObjectURL(x));
                      P(files.slice(0, 5).map((x) => URL.createObjectURL(x)));
                      I(0);
                      E(
                        files.length > 5
                          ? "Only the first five were used."
                          : "",
                      );
                    }}
                  />
                </label>
                <p>Swipe a photo · Add up to five privately</p>
              </>
            )}
            {n === 2 && (
              <>
                <p>You don't have to carry everything into the next chapter.</p>
                {active ? (
                  <div className="break">
                    {chosen
                      .join("  ")
                      .split("")
                      .map((c, i) => (
                        <b style={{ animationDelay: i * 0.014 + "s" }} key={i}>
                          {c}
                        </b>
                      ))}
                  </div>
                ) : (
                  <>
                    <div className="row">
                      {tags.map((x) => (
                        <button
                          key={x}
                          aria-pressed={words.includes(x)}
                          onClick={() =>
                            W(
                              words.includes(x)
                                ? words.filter((y) => x !== y)
                                : [...words, x],
                            )
                          }
                        >
                          {x}
                        </button>
                      ))}
                    </div>
                    <input
                      maxLength={36}
                      placeholder="Something else…"
                      value={custom}
                      onChange={(e) => C(e.target.value)}
                    />
                    <button
                      disabled={!chosen.length}
                      onClick={() => {
                        D(true);
                        chime();
                      }}
                    >
                      Release
                    </button>
                  </>
                )}
              </>
            )}
            {n === 3 && (
              <>
                <p>Pick a card · Fictional predictions, just for fun</p>
                <div className="cards">
                  {Object.entries(fortunes).map(([x, a], i) => (
                    <button
                      key={x}
                      onPointerMove={tilt}
                      onPointerDown={tilt}
                      onPointerLeave={(e) =>
                        e.currentTarget.removeAttribute("style")
                      }
                      aria-pressed={x === card}
                      onClick={() => {
                        K(x);
                        Q(a[Math.floor(Math.random() * a.length)]);
                        D(true);
                        chime();
                      }}
                    >
                      <i>{["♡", "✧", "☼", "◈", "✈︎", "♧"][i]}</i>
                      {x}
                    </button>
                  ))}
                </div>
                <p className="prediction" key={fortune} aria-live="polite">
                  {card && fortune}
                </p>
              </>
            )}
            {n === 4 &&
              (!active ? (
                <>
                  <textarea
                    className="paper"
                    maxLength={200}
                    placeholder="In 2027, I wish…"
                    value={wish}
                    onChange={(e) => U(e.target.value)}
                  />
                  <button
                    disabled={!wish.trim()}
                    onClick={() => {
                      D(true);
                      chime();
                    }}
                  >
                    Release lantern
                  </button>
                </>
              ) : (
                <div className="fold">{wish}</div>
              ))}
            {n === 5 && (
              <>
                <p>Private on this device. Download to keep it.</p>
                {!active ? (
                  <>
                    <select
                      aria-label="Goal"
                      value={goal}
                      onChange={(e) => G(e.target.value)}
                    >
                      <option value="">Optional goal</option>
                      {["Health", "Relationships", "Career", "Growth"].map(
                        (x) => (
                          <option key={x}>{x}</option>
                        ),
                      )}
                    </select>
                    <textarea
                      className="paper"
                      value={letter}
                      onChange={(e) => L(e.target.value)}
                      placeholder="Dear future me…"
                    />
                    <button disabled={!letter.trim()} onClick={() => D(true)}>
                      Seal letter
                    </button>
                  </>
                ) : (
                  <div className="fold">✉</div>
                )}
                {letter.trim() && (
                  <button
                    onClick={() =>
                      download(
                        "data:text/plain;charset=utf-8," +
                          encodeURIComponent(goal + "\n" + letter),
                        "future-me.txt",
                      )
                    }
                  >
                    Download letter
                  </button>
                )}
              </>
            )}
            {n === 6 && (
              <>
                <h2 key={line}>
                  {
                    [
                      "You survived the days you thought you couldn't.",
                      "You grew in ways you didn't notice.",
                      "Your story isn't over.",
                      "It's just beginning.",
                    ][line]
                  }
                </h2>
                <input
                  placeholder="Your name (optional)"
                  value={name}
                  maxLength={32}
                  onChange={(e) => N(e.target.value)}
                />
              </>
            )}
            {n === 7 ? (
              <>
                <small className="sparkhint">Tap the sky for fireworks</small>
                <h2>Happy New Year{name.trim() ? ", " + name : ""}!</h2>
                <p>
                  {message ||
                    "Some memories stay. Some things change. Life begins again."}
                </p>
                {time > 0 && (
                  <>
                    <small>Celebration preview · Midnight IST in</small>
                    <Countdown time={time} />
                  </>
                )}
                <button className="primary" onClick={() => H(true)}>
                  Create & share greeting <ArrowRight />
                </button>
                <button onClick={() => go(7)}>Replay celebration</button>
                <button onClick={restart}>Restart</button>
              </>
            ) : (
              next
            )}
            <p role="alert">{error}</p>
          </div>
        )}
      </main>
      <footer>
        <button
          className="progress"
          title="Scene navigation"
          onClick={() => B(true)}
        >
          0{n + 1}
          <span>
            {chapters.map((x, i) => (
              <em key={x} className={i <= n ? "lit" : ""} />
            ))}
          </span>
          08
        </button>
        {!n ? (
          <button className="scroll" onClick={() => go(1)}>
            Explore the chapters <ChevronDown />
          </button>
        ) : (
          <div>
            <button title="Previous" onClick={() => go(n - 1)}>
              <ArrowLeft />
            </button>
            <button title="Replay scene" onClick={() => go(n)}>
              <RotateCcw />
            </button>
          </div>
        )}
        {!n ? (
          <button onClick={() => go(7)}>
            Skip intro <SkipForward />
          </button>
        ) : (
          <a href="https://unstatic.onrender.com/">Created by Unstatic</a>
        )}
      </footer>
      {menu && (
        <nav>
          <button title="Close" onClick={() => B(false)}>
            <X />
          </button>
          {chapters.map((x, i) => (
            <button key={x} onClick={() => go(i)} aria-current={i === n}>
              0{i + 1}　{x}
            </button>
          ))}
          <button onClick={restart}>Restart experience</button>
        </nav>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
