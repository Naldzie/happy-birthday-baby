/* ============================================================
   flower.js — the midnight flower gift
   Inspired by the layered CSS flowers of septiandwica/kado
   (original flower concept by Md Usman Ansari), rebuilt in blue.
   ============================================================ */
(function () {
  "use strict";

  const B = window.Birthday;
  if (!B) return;

  const garden = B.$("#flower-garden");
  const stage = B.$("#flower-stage");
  const starField = B.$("#flower-stars");
  const pollenField = B.$("#flower-pollen");
  const acceptButton = B.$("#flower-accept");
  const actions = B.$(".flower-actions");
  const message = B.$("#flower-message");
  if (!garden || !stage) return;

  let accepted = false;

  function makeElement(tag, className, styles = {}) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    Object.entries(styles).forEach(([key, value]) => {
      if (key.startsWith("--")) element.style.setProperty(key, value);
      else element.style[key] = value;
    });
    return element;
  }

  function createFlower(config) {
    const flower = makeElement("div", "flower", {
      "--x": config.x,
      "--stem": config.stem,
      "--s": String(config.scale),
      "--tilt": config.tilt,
      "--z": String(config.z),
      "--delay": config.delay,
      "--sway": config.sway,
    });
    const inner = makeElement("div", "flower__inner");
    const halo = makeElement("span", "flower__halo");
    const stem = makeElement("div", "flower__stem");

    [34, 56, 76].forEach((position, index) => {
      const leaf = makeElement("span", "flower__leaf" + (index % 2 === 1 ? " flower__leaf--left" : ""), {
        "--pos": `${position}%`,
        "--delay": `${(index * 0.2).toFixed(2)}s`,
        "--flip": "1",
      });
      stem.appendChild(leaf);
    });

    const head = makeElement("div", "flower__head", {
      "--head": config.head,
      "--delay": config.delay,
    });
    head.appendChild(halo);

    const layers = [
      { count: 10, step: 36, offset: 0, className: "" },
      { count: 8, step: 45, offset: 22.5, className: "flower__petal--mid" },
      { count: 6, step: 60, offset: 30, className: "flower__petal--inner" },
    ];

    layers.forEach((layer, layerIndex) => {
      for (let i = 0; i < layer.count; i += 1) {
        const petal = makeElement("span", `flower__petal ${layer.className}`.trim(), {
          "--r": `${(i * layer.step + layer.offset).toFixed(2)}deg`,
          "--pd": `${(layerIndex * 0.12 + i * 0.025).toFixed(2)}s`,
        });
        head.appendChild(petal);
      }
    });

    const core = makeElement("span", "flower__core");
    head.appendChild(core);

    for (let i = 1; i <= 4; i += 1) {
      head.appendChild(makeElement("span", `flower__spark flower__spark--${i}`));
    }

    inner.append(stem, head);
    flower.appendChild(inner);
    return flower;
  }

  const flowerConfigs = [
    { x: "50%", stem: "57%", head: "clamp(40px, 5.6vw, 62px)", scale: 1, tilt: "0deg", z: 4, delay: "0.1s", sway: "7s" },
    { x: "29%", stem: "44%", head: "clamp(28px, 3.6vw, 42px)", scale: 0.96, tilt: "-8deg", z: 2, delay: "0.35s", sway: "8.2s" },
    { x: "71%", stem: "49%", head: "clamp(30px, 3.9vw, 46px)", scale: 1, tilt: "8deg", z: 3, delay: "0.24s", sway: "6.4s" },
  ];

  flowerConfigs.forEach((config) => garden.appendChild(createFlower(config)));

  /* Little buds appear when she accepts the flower */
  [
    { x: "17%", b: "13%", bd: "0.3s" },
    { x: "84%", b: "18%", bd: "0.55s" },
    { x: "62%", b: "9%", bd: "0.42s" },
    { x: "39%", b: "7%", bd: "0.68s" },
  ].forEach((bud) => {
    garden.appendChild(
      makeElement("span", "flower__bud", {
        "--x": bud.x,
        "--b": bud.b,
        "--bd": bud.bd,
      })
    );
  });

  /* Grass + stars + drifting pollen */
  const grass = makeElement("div", "flower-grass");
  for (let i = 0; i < 32; i += 1) {
    const left = (i / 31) * 100 + (Math.random() - 0.5) * 2.6;
    grass.appendChild(
      makeElement("span", "grass-blade", {
        "--x": `${left.toFixed(2)}%`,
        "--h": `${(8 + Math.random() * 28).toFixed(1)}px`,
        "--r": `${(Math.random() * 24 - 12).toFixed(1)}deg`,
        "--dur": `${(3.2 + Math.random() * 3).toFixed(2)}s`,
        "--delay": `${(-Math.random() * 4).toFixed(2)}s`,
      })
    );
  }
  garden.appendChild(grass);

  if (starField) {
    for (let i = 0; i < 34; i += 1) {
      const star = makeElement("i", "", {
        left: `${(Math.random() * 100).toFixed(2)}%`,
        top: `${(Math.random() * 74).toFixed(2)}%`,
        width: `${(4 + Math.random() * 7).toFixed(1)}px`,
        height: `${(4 + Math.random() * 7).toFixed(1)}px`,
      });
      star.style.setProperty("--dur", `${(3 + Math.random() * 4).toFixed(2)}s`);
      star.style.setProperty("--delay", `${(-Math.random() * 6).toFixed(2)}s`);
      starField.appendChild(star);
    }
  }

  if (pollenField) {
    for (let i = 0; i < 20; i += 1) {
      const pollen = makeElement("i", "", {
        "--x": `${(Math.random() * 100).toFixed(2)}%`,
        "--y": `${(Math.random() * 34).toFixed(2)}%`,
        "--s": `${(2 + Math.random() * 4).toFixed(1)}px`,
        "--dur": `${(7 + Math.random() * 7).toFixed(2)}s`,
        "--delay": `${(-Math.random() * 12).toFixed(2)}s`,
      });
      pollenField.appendChild(pollen);
    }
  }

  function acceptFlower() {
    if (accepted) return;
    accepted = true;
    stage.classList.add("is-bloomed");
    B.audio.correct();
    B.fx.confetti();
    if (actions) actions.classList.add("is-hidden");
    const rect = stage.getBoundingClientRect();
    B.fx.hearts(rect.left + rect.width / 2, rect.top + rect.height * 0.42, 36);
    B.toast("It bloomed for you. Just like my heart. 💙", 3400);

    window.setTimeout(() => {
      if (actions) actions.hidden = true;
      if (message) {
        message.hidden = false;
        window.setTimeout(() => {
          message.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 180);
      }
    }, 700);
    if (acceptButton) {
      acceptButton.disabled = true;
      acceptButton.setAttribute("aria-label", "Flower accepted");
    }
  }

  if (acceptButton) acceptButton.addEventListener("click", acceptFlower);

  B.flower = { accept: acceptFlower };
})();
