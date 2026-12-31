import { useState } from "react";
export function download(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
async function card(h: number, name: string, msg: string) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = h;
  const g = c.getContext("2d")!;
  const img = new Image();
  img.src = "/clock.webp";
  await img.decode();
  g.fillStyle = "#070a1d";
  g.fillRect(0, 0, 1080, h);
  g.drawImage(img, -940, 0, 2040, 1148);
  const fade = g.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, "#070a1d44");
  fade.addColorStop(0.54, "#070a1d");
  fade.addColorStop(1, "#10112c");
  g.fillStyle = fade;
  g.fillRect(0, 0, 1080, h);
  g.textAlign = "center";
  g.fillStyle = "#ffda93";
  g.strokeStyle = "#dfbb7d";
  g.strokeRect(36, 36, 1008, h - 72);
  g.font = "150px Georgia";
  g.fillText("2027", 540, h * 0.4);
  g.font = "64px Georgia";
  g.fillText("Happy New Year" + (name ? ", " + name : ""), 540, h * 0.51, 920);
  g.fillStyle = "#fff5dd";
  g.font = "43px Georgia";
  let lines = [""];
  for (let ch of msg.replace(/\s/g, " ")) {
    if (g.measureText(lines.at(-1) + ch).width > 920) {
      let rest = lines.pop()!,
        cut = rest.lastIndexOf(" ");
      if (cut < 10) cut = rest.length;
      lines.push(rest.slice(0, cut), rest.slice(cut).trimStart());
    }
    lines[lines.length - 1] += ch;
  }
  lines.forEach((l, i) =>
    g.fillText(
      l,
      540,
      h * 0.6 + i * Math.min(56, (h * 0.27) / lines.length),
      920,
    ),
  );
  g.font = "26px Georgia";
  g.fillText("✦    Created by Unstatic    ✦", 540, h - 75);
  download(c.toDataURL(), "2027-" + h + ".png");
}
const greetings = {
  Friends:
    "To the friends who made ordinary evenings unforgettable. More late-night laughs and long drives in 2027!",
  Family:
    "Wherever this year takes us, home will always be the people around our table. Happy 2027!",
  Love: "Of all the things I look forward to in 2027, my favourite is another year with you.",
  Everyone:
    "May 2027 bring you quiet mornings, brave beginnings and people who make you feel at home.",
};
export default function Share({ close }: { close: () => void }) {
  const [name, N] = useState(""),
    [msg, M] = useState(greetings.Everyone),
    [status, S] = useState("");
  const url =
    location.origin +
    location.pathname +
    "#" +
    new URLSearchParams({ to: name, message: msg });
  const text = "Happy New Year 2027" + (name ? ", " + name : "") + "! " + msg;
  return (
    <div className="share">
      <h2>Create a greeting</h2>
      <p>Only the recipient and message will appear in your link.</p>
      <input
        placeholder="Recipient name (optional)"
        maxLength={32}
        value={name}
        onChange={(e) => N(e.target.value)}
      />
      <select
        aria-label="Greeting for"
        defaultValue="Everyone"
        onChange={(e) => M(greetings[e.target.value as keyof typeof greetings])}
      >
        {Object.keys(greetings).map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <textarea
        maxLength={180}
        value={msg}
        aria-label="Message"
        onChange={(e) => M(e.target.value)}
      />
      <div className="row">
        <button onClick={() => card(1920, name, msg)}>↓ Story PNG</button>
        <button onClick={() => card(1080, name, msg)}>↓ Square PNG</button>
        <a
          className="btn"
          target="_blank"
          rel="noreferrer"
          href={"https://wa.me/?text=" + encodeURIComponent(text + " " + url)}
        >
          WhatsApp
        </a>
        <button
          onClick={() =>
            navigator.clipboard?.writeText(url).then(
              () => S("Link copied"),
              () => S(url),
            ) ?? S(url)
          }
        >
          Copy link
        </button>
        {navigator.share !== undefined && (
          <button
            onClick={() =>
              navigator.share({ text, url }).catch(() => S("Sharing cancelled"))
            }
          >
            Share
          </button>
        )}
      </div>
      <small role="status">{status}</small>
      <button onClick={close}>Back</button>
    </div>
  );
}
