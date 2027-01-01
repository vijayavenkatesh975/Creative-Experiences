export function taste(data, modal, select, custom) {
  const $ = (s) => document.querySelector(s),
    buttons = (fn) =>
      document
        .querySelectorAll("article button")
        .forEach((b, i) => (b.onclick = () => fn(i)));
  const close = (fn) => {
    $("dialog").close();
    fn();
  };
  let favourites = [],
    pack = [];
  try {
    const saved = JSON.parse(localStorage.getItem("pulp.favourites"));
    if (Array.isArray(saved))
      favourites = saved.filter((i) => Number.isInteger(i) && data[i]);
  } catch {}
  const labels = [
    "Citrus oil from the rind gives way to little pockets of juice.",
    "Soft mango fibres make this the thickest pour.",
    "Tiny seeds on the outside contrast with tender berry flesh.",
    "Black seeds and a pale centre give each slice its starburst.",
    "The crisp red flesh breaks into a delicate, light juice.",
  ];
  function note(i) {
    const d = data[i];
    modal(
      '<div class="fruitStudy"><img alt="" src="/f' +
        d[6] +
        '.webp"><img alt="" src="/f' +
        d[7] +
        '.webp"></div><h3>' +
        d[1] +
        "</h3><p>" +
        d[2] +
        " " +
        labels[i] +
        "</p><button>" +
        d[0] +
        " ↗</button><button>" +
        (favourites.includes(i) ? "♥ Saved" : "♡ Favourite") +
        "</button><button>All ingredients</button>",
    );
    buttons((j) => {
      if (!j) return close(() => select(i));
      if (j === 2) return library();
      favourites = favourites.includes(i)
        ? favourites.filter((v) => v !== i)
        : [...favourites, i];
      try {
        localStorage.setItem("pulp.favourites", JSON.stringify(favourites));
      } catch {}
      note(i);
    });
  }
  function library() {
    modal(
      '<h3>Fruit index</h3><div class="index">' +
        data
          .map(
            (d, i) =>
              '<button><img src="/f' +
              d[7] +
              '.webp" alt="">' +
              d[1] +
              (favourites.includes(i) ? " ♥" : "") +
              "</button>",
          )
          .join("") +
        "</div><p>♥ marks your favourites.</p>",
    );
    buttons(note);
  }
  function six() {
    modal(
      '<h3>Make a six-pack</h3><p>Choose a flavour to add it. Tap a packed bottle to take it out.</p><div class="index">' +
        data
          .map(
            (d, i) =>
              "<button " +
              (pack.length === 6 ? "disabled" : "") +
              '><img alt="" src="/f' +
              d[7] +
              '.webp">' +
              d[1] +
              "</button>",
          )
          .join("") +
        '</div><div class="pack">' +
        pack
          .map(
            (i) =>
              '<button aria-label="Remove ' +
              data[i][0] +
              '"><img src="/b' +
              i +
              '.webp" alt=""></button>',
          )
          .join("") +
        "</div><p>" +
        pack.length +
        " / 6</p><button>Clear</button>",
    );
    buttons((j) => {
      if (j < 5) {
        if (pack.length < 6) pack.push(j);
      } else if (j === pack.length + 5) pack = [];
      else pack.splice(j - 5, 1);
      six();
    });
  }
  $("#library").onclick = library;
  $("#pack").onclick = six;
  $("#quiz").onclick = () => {
    modal(
      "<small>01 / 02</small><h3>What are you craving?</h3>" +
        data.map((d) => "<button>" + d[8] + "</button>").join(""),
    );
    buttons((i) => {
      modal(
        "<small>02 / 02</small><h3>How should it feel?</h3><button>Light and crisp</button><button>Rich and silky</button><button>Full of pulp</button>",
      );
      buttons((j) => {
        let k = [
            [0, 1, 0],
            [4, 1, 1],
            [2, 2, 2],
            [3, 1, 3],
            [4, 2, 4],
          ][i][j],
          d = data[k];
        modal(
          '<small>YOUR MATCH</small><img src="/b' +
            k +
            '.webp" alt=""><h3>' +
            d[0] +
            "</h3><p>" +
            d[2] +
            "</p><button>Explore flavour</button><button>Customize</button>",
        );
        buttons((n) => close(() => (n ? custom(k) : select(k))));
      });
    });
  };
  return note;
}
