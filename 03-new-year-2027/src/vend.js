export function vending(data, studio, wake, reduced) {
  const $ = (s) => document.querySelector(s),
    slots = $("#slots"),
    action = $("#action"),
    tray = $("#tray"),
    reset = $("#cancel"),
    custom = $("#custom");
  let state = "Idle",
    choice = 0,
    animation,
    run = 0;
  const labels = {
    Idle: "Select a bottle",
    Selected: "Dispense ↓",
    Dispensing: "Dispensing…",
    Ready: "Collect bottle",
    Collected: "Dispense again",
  };
  const buttons = data.map((d, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", d[0]);
    b.innerHTML =
      '<img loading="lazy" src="/b' +
      i +
      '.webp" alt=""><b>0' +
      (i + 1) +
      "</b>";
    b.onclick = () => {
      if (state === "Dispensing" || state === "Ready") return;
      choice = i;
      set("Selected");
    };
    slots.append(b);
    return b;
  });
  function set(next) {
    state = next;
    $("#vend").dataset.state = state;
    buttons.forEach((b, i) => {
      b.disabled = ["Dispensing", "Ready"].includes(state);
      b.setAttribute("aria-pressed", i === choice && state !== "Idle");
    });
    $("#picked").textContent =
      state === "Idle" ? "Take your pick." : data[choice][0];
    $("#tasting").textContent =
      state === "Idle"
        ? "Choose one of five juices behind the glass."
        : data[choice][2];
    action.textContent = labels[state];
    action.disabled = ["Idle", "Dispensing"].includes(state);
    custom.hidden = state !== "Collected";
    reset.disabled = state === "Idle";
    tray.replaceChildren();
    if (["Ready", "Collected"].includes(state))
      tray.append(buttons[choice].firstChild.cloneNode());
    wake();
  }
  action.onclick = async () => {
    if (state === "Ready") {
      set("Collected");
      return;
    }
    if (!["Selected", "Collected"].includes(state)) return;
    let id = ++run;
    set("Dispensing");
    const source = buttons[choice].firstChild,
      bottle = source.cloneNode();
    bottle.loading = "eager";
    tray.append(bottle);
    let rect = source.getBoundingClientRect(),
      dest = tray.getBoundingClientRect();
    let x = rect.x + rect.width / 2 - dest.x - dest.width / 2,
      y = rect.y + rect.height / 2 - dest.y - dest.height / 2;
    animation = bottle.animate(
      [
        {
          transform: "translate(" + x + "px," + y + "px) rotate(0) scale(1.8)",
        },
        {
          transform: "translate(0," + y + "px) rotate(-8deg) scale(1.5)",
          offset: 0.46,
        },
        { transform: "translateY(8px) rotate(4deg)", offset: 0.85 },
        { transform: "none" },
      ],
      { duration: reduced ? 1 : 1500, easing: "ease-in-out" },
    );
    try {
      await animation.finished;
    } catch {
    } finally {
      if (id === run) set("Ready");
    }
  };
  reset.onclick = () => {
    run++;
    animation?.cancel();
    set("Idle");
  };
  custom.onclick = () => studio.select(choice);
  set("Idle");
  return () => (state === "Idle" ? null : choice);
}
