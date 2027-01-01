// All coordinates in a gravity-aligned 400 x 640 studio.
const clamp = (x) => Math.min(1, Math.max(0, x)),
  wave = Math.sin;
const bottle =
  "M137 116H263V164 Q263 177 288 195 Q311 213 311 245V590Q311 611 291 611H109Q89 611 89 590V245Q89 213 112 195Q137 177 137 164Z";
const glass = "M60 196H340L322 579Q321 610 295 610H105Q79 610 78 579Z";
export function paint(canvas, opt) {
  let {
    level,
    time: t,
    colors,
    base,
    force = 0,
    mix = 0,
    pulp = 1,
    ice = 0,
    jar = false,
    cap = 0,
    brand = "",
    sweet = 0,
    flow = force,
  } = opt;
  const c = canvas.getContext("2d"),
    path = new Path2D(jar ? bottle : glass),
    rim = jar ? 116 : 196,
    L = jar ? 89 : 65,
    R = 400 - L;
  c.setTransform(canvas.width / 400, 0, 0, canvas.height / 640, 0, 0);
  c.clearRect(0, 0, 400, 640);
  function ellipse(x, y, w, h, fill) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 7);
    c.fillStyle = fill;
    c.fill();
  }
  function grad(a, b, ...colors) {
    let g = c.createLinearGradient(a, 0, b, 0);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function stream(x, y, end, color, width) {
    c.beginPath();
    c.moveTo(x, 0);
    c.bezierCurveTo(
      x,
      60,
      200 + (x - 200) * 0.15,
      42,
      200 + (x - 200) * 0.15,
      y,
    );
    c.lineTo(200 + (x - 200) * 0.15, end);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
    c.lineWidth = width * 0.18;
    c.strokeStyle = "#fff9";
    c.stroke();
  }
  ellipse(200, 620, 155, 14, "#53220123");
  c.fillStyle = grad(L, R, "#fff9", "#fbffff22", "#fff5", "#fffe");
  c.fill(path);
  c.strokeStyle = "#fff9";
  c.lineWidth = 8;
  c.stroke(path);
  ellipse(200, rim, jar ? 65 : 141, 10, "#fff8");
  ellipse(200, rim, jar ? 58 : 134, 6, "#8c532431");
  const y = 606 - level * (jar ? 441 : 388);
  if (flow > 0 && cap === 0)
    colors.forEach((v, i) =>
      stream(
        200 + (i - (colors.length - 1) / 2) * 100,
        rim,
        y,
        v,
        (20 + wave(t * 16 + i) * 3) * flow,
      ),
    );
  c.save();
  c.clip(path);
  if (level > 0) {
    c.save();
    c.beginPath();
    c.moveTo(40, 625);
    for (let x = 40; x <= 360; x += 4)
      c.lineTo(
        x,
        y +
          Math.min(level * 200, 1) *
            ((wave(x / 31 + t * 6) * 6 +
              wave(x / 11 - t * 9) * 3 +
              13 * Math.exp(-(((x - 200) / 30) ** 2))) *
              force -
              4 * Math.exp(-Math.abs(x - L) / 10)),
      );
    c.lineTo(360, 625);
    c.closePath();
    c.clip();
    c.fillStyle = base;
    c.fillRect(0, 0, 400, 640);
    c.globalAlpha = mix;
    if (mix)
      for (let j = 0; j < 10; j++) {
        c.beginPath();
        for (let x = 35; x < 380; x += 4) {
          let u = (x - 200) / 140;
          c.lineTo(
            x,
            y +
              j * 48 +
              Math.cos(u * 3 + t * 4 + j) * 29 +
              wave(u * 5 + t * 6) * 14 +
              wave(u * 2 + j) * 45,
          );
        }
        c.strokeStyle = colors[j % colors.length];
        c.lineWidth = 14 + 10 * wave(j + t);
        c.stroke();
      }
    if (mix > 0) {
      for (let k = 0; k < 18; k++) {
        let u = k / 18,
          z = y + u * 230,
          r = 119 * (1 - u ** 0.5) + 7;
        c.beginPath();
        c.ellipse(
          200 + wave(u * 8 + t) * 13,
          z,
          r,
          r * 0.26,
          wave(t + u) * 0.12,
          t * 8 + k * 0.47,
          t * 8 + k * 0.47 + 4.7,
        );
        c.lineWidth = 3 + (1 - u) * 8;
        c.strokeStyle = k % 3 ? "#ffefad9c" : "#b84b1178";
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    c.fillStyle = grad(
      L,
      R,
      "#70180077",
      "#fff3",
      "#ffdb640e",
      "#79100030",
      "#fff6",
      "#70250088",
    );
    c.fillRect(0, 0, 400, 640);
    c.fillStyle = "rgba(255,235,150," + sweet * 0.0015 + ")";
    c.fillRect(0, 0, 400, 640);
    for (let j = 0; j < 80 + pulp * 190; j++) {
      let x = L + ((j * 61.31) % (R - L)) + wave(t * 4 + j) * force * 10,
        h = 606 - ((j * 79 + t * (15 + (j % 28))) % Math.max(1, 606 - y));
      ellipse(
        x,
        h,
        j % 4 ? 0.95 : 2,
        j % 4 ? 2.6 : 2,
        j % 5 ? "#fff8ce72" : pulp ? "#62220266" : "#ffffff80",
      );
    }
    for (let i = 0; i < ice; i++) {
      c.save();
      c.translate(145 + (i % 2) * 95, y + 42 + Math.floor(i / 2) * 75);
      c.rotate(0.35 + i);
      if (cube.complete && cube.naturalWidth)
        c.drawImage(cube, -44, -44, 88, 88);
      c.restore();
    }
    ellipse(200, y + 2, jar ? 112 : 140, 7 + force * 5, "#fff5");
    for (let j = 0; j < 60; j++)
      ellipse(
        L + (j * (R - L)) / 60,
        y + 5 + wave(j * 9) * 5,
        1 + (j % 4),
        1 + (j % 4),
        "#fff9",
      );
    c.restore();
  }
  c.strokeStyle = "#fff9";
  c.lineWidth = 3;
  c.stroke(path);
  c.fillStyle = grad(L, R, "#fff7", "#fff0", "#ffffff05", "#fff0", "#fff4");
  c.fillRect(0, 0, 400, 640);
  for (let [x, w] of [
    [L + 14, 5],
    [L + 25, 13],
    [R - 23, 4],
  ]) {
    c.fillStyle = "#ffffff75";
    c.fillRect(x, 200, w, 382);
  }
  c.font = "76px Anton";
  c.textAlign = "center";
  c.fillStyle = "#fff8de";
  if (jar) {
    c.save();
    c.translate(200, 365);
    c.rotate(-Math.PI / 2);
    c.font = "124px Anton";
    c.fillText("PULP.", 0, 52, 285);
    c.restore();
  } else c.fillText("PULP.", 200, 390);
  c.font = "bold 19px sans-serif";
  c.fillText(brand, 200, jar ? 554 : 428, 202);
  for (let j = 0; j < Math.floor(130 * clamp(cap * 2)); j++) {
    let x = L + ((j * 47.5) % (R - L)),
      z = 180 + ((j * 83) % 395);
    ellipse(x, z, 3, 4, "#6e35072b");
    ellipse(x - 1, z - 1, 1.3, 1.5, "#ffffffe0");
  }
  c.restore();
  if (cap > 0) {
    c.save();
    c.translate(0, (cap - 1) * 110);
    c.fillStyle = grad(
      130,
      270,
      "#ac8e69",
      "#fff8de",
      "#e9d4ab",
      "#fff7e4",
      "#bea177",
    );
    c.beginPath();
    c.roundRect(129, 70, 142, 54, 8);
    c.fill();
    c.fillStyle = "#714a233d";
    for (let i = 0; i < 27; i++)
      c.fillRect(131 + i * 5 + ((cap * 150) % 5), 75, 2, 40);
    c.restore();
  }
}
const cube = new Image();
cube.src = "/assets/thumb/f11.webp";
