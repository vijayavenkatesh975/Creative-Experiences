import { card } from "./lab";
import { paint } from "./liquid";
export function studio(data, lab, wake, graphics) {
  const $ = (s) => document.querySelector(s),
    select = $("#flavour"),
    holder = $("#model"),
    form = $("#designer"),
    zoom = $("#scale");
  let model,
    angle = 0,
    drag,
    token = 0,
    active = false;
  data.forEach((d, i) => select.add(new Option(d[0], i)));
  select.add(new Option("My Juice Lab blend", 5));
  const opts = () => {
    const i = +select.value;
    return {
      color: i === 5 ? lab.base() : "#" + data[i][4],
      name: $("#label").value.trim() || (i === 5 ? lab.title() : data[i][0]),
      size: +$("#capacity").value,
      font: $("#font").value,
      ink: $("#ink").value,
      cap: $("#cap").value,
    };
  };
  const fallback = holder.firstElementChild;
  function draw() {
    if (model) model.draw(angle, +zoom.value);
    else
      fallback.style.transform =
        "scale(" + zoom.value + ") rotate(" + Math.sin(angle) * 16 + "deg)";
  }
  function refresh() {
    let o = opts();
    if (model) model.label(o);
    else {
      paint(fallback, {
        level: 0.98,
        jar: true,
        cap: 1,
        time: 0,
        colors: [o.color],
        base: o.color,
        brand: o.name,
      });
      const c = fallback.getContext("2d");
      c.fillStyle = o.cap;
      c.fillRect(130, 72, 140, 50);
      c.fillStyle = o.ink;
      c.font = "20px " + o.font;
      c.fillText(o.size + " ml", 200, 460);
    }
    draw();
    wake();
  }
  form.oninput = refresh;
  form.onreset = () => {
    angle = 0;
    queueMicrotask(refresh);
  };
  holder.onpointerdown = (e) => {
    drag = e.clientX;
    holder.setPointerCapture(e.pointerId);
  };
  holder.onpointermove = (e) => {
    if (drag != null) {
      angle += (e.clientX - drag) * 0.019;
      drag = e.clientX;
      draw();
    }
  };
  holder.onlostpointercapture = () => (drag = null);
  $("#spin").onclick = () => {
    angle += Math.PI / 3;
    draw();
  };
  $("#productCard").onclick = () => {
    let o = opts();
    draw();
    card(
      model?.canvas || fallback,
      o.name,
      o.size + " ml · Bottle Studio",
      o.color,
    );
  };
  new IntersectionObserver(async ([e]) => {
    const id = ++token;
    active = e.isIntersecting;
    if (!active) {
      model?.close();
      model = null;
      holder.replaceChildren(fallback);
      return;
    }
    refresh();
    try {
      if (!graphics()) throw Error();
      const view = await (await import("../viewer")).load(fallback, data[0]);
      if (id !== token) {
        view.close();
        return;
      }
      model = view;
      holder.replaceChildren(view.canvas);
      view.canvas.style.height = "100%";
      refresh();
    } catch {
      if (active) $("#hint").textContent = "Flat preview · Drag to tilt";
    }
  }).observe($("#studio"));
  return {
    select(i) {
      select.value = i;
      $("#label").value = "";
      angle = 0;
      refresh();
      $("#studio").scrollIntoView();
    },
    get: () => +select.value,
  };
}
