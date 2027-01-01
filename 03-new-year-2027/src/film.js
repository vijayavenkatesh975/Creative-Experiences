import { paint } from "./liquid";
let jets;
const sat = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
const chamber = document.createElement("canvas");
export function processFrame(canvas, p) {
  if (p < 1.21 || p > 3.97) return;
  if (!jets) {
    jets = [];
    fetch("/assets/sequences/jets.json")
      .then((r) => r.json())
      .then((x) => {
        jets = x;
        window.dispatchEvent(new Event("pulp:ready"));
      })
      .catch(() => {});
  }
  const c = canvas.getContext("2d"),
    u = sat((p - 1.62) / 0.68),
    v = sat((p - 2.54) / 0.75),
    cap = ease((p - 3.35) * 5),
    handoff = ease((p - 2.27) / 0.37);
  const colors = ["#ff7103", "#ffcd32"];
  if (handoff > 0) {
    paint(canvas, {
      level: v,
      time: p * 5,
      colors: ["#ff9410"],
      base: "#ff9410",
      force: sat((p - 2.49) * 15) * sat((3.36 - p) * 10),
      cap,
      jar: true,
      brand: "CITRUS RUSH",
    });
  }
  if (handoff < 1) {
    if (chamber.width !== canvas.width) {
      chamber.width = canvas.width;
      chamber.height = canvas.height;
    }
    paint(chamber, {
      level: u * (1 - handoff),
      time: p * 5,
      colors,
      base: "#ff9410",
      force: sat((p - 1.64) * 8) * sat((2.37 - p) * 6),
      mix: 1 - ease((p - 2) * 3),
      brand: "BLEND  /  01",
    });
    c.resetTransform();
    if (handoff === 0) c.clearRect(0, 0, canvas.width, canvas.height);
    c.save();
    c.globalAlpha = 1 - handoff;
    c.translate(canvas.width / 2, canvas.height * (0.5 - 0.7 * handoff));
    c.scale(1 - handoff * 0.52, 1 - handoff * 0.52);
    c.drawImage(chamber, -canvas.width / 2, -canvas.height / 2);
    c.restore();
  }
  if (p < 2.14) {
    c.setTransform(canvas.width / 400, 0, 0, canvas.height / 640, 0, 0);
    let points = jets[Math.floor(sat((p - 1.15) / 0.97) * 47)] || [];
    c.globalAlpha = sat((2.14 - p) * 5);
    for (let i = 0; i < points.length; i += 3) {
      const x = 200 + points[i],
        y = points[i + 1];
      if (y > 190 && (x < 90 || x > 310)) continue;
      c.beginPath();
      c.ellipse(x, y, 2 + (i % 5), 6, 0, 0, 7);
      c.fillStyle = colors[+(points[i + 2] > 0)];
      c.fill();
    }
    c.globalAlpha = 1;
  }
}
