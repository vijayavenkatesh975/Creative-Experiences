export const optics = [0.82, 1.35, 1.1, 1.22, 0.46];
export function blend(colors, weights) {
  let sum = weights[0],
    v = colors[0];
  for (let i = 1; i < colors.length; i++) {
    sum += weights[i];
    v =
      "color-mix(in oklab," +
      v +
      ", " +
      colors[i] +
      " " +
      (100 * weights[i]) / sum +
      "%)";
  }
  return v;
}
export function theme(data) {
  let key = "",
    sky = document.querySelector("#sky");
  return (indices, weights) => {
    const id = indices.join() + ":" + weights.join();
    if (key === id) return;
    key = id;
    const [a, b, c] = [3, 4, 5].map((k) =>
      blend(
        indices.map((i) => "#" + data[i][k]),
        weights,
      ),
    );
    sky.style.setProperty("--top", a);
    sky.style.setProperty("--mid", b);
    sky.style.setProperty("--low", c);
    sky.style.setProperty(
      "--spot",
      36 + indices.reduce((n, i, j) => n + i * weights[j] * 0.07, 0) + "%",
    );
    document.documentElement.style.setProperty("--accent", b);
    document.documentElement.style.setProperty("--light", a);
  };
}
