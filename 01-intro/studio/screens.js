import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";

const b = await chromium.launch({ channel: "chrome" });
const photo = readFileSync("public/studio/camera.webp").toString("base64");

for (const mobile of [false, true]) {
  const page = await b.newPage({
    viewport: mobile
      ? { width: 480, height: 1024 }
      : { width: 1440, height: 830 },
  });
  await page.setContent(`<!doctype html>
  <html><head><style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Helvetica Neue", Arial, sans-serif;
      background: radial-gradient(circle at 72% 46%, #f7f4ee 0%, #eae6dc 58%, #dfdad0 100%);
      color: #10100f;
      overflow: hidden;
      height: 100vh;
    }
    header, footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 0 5%;
      height: 11%;
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    header { border-bottom: 1.5px solid rgba(16,16,15,0.22); }
    strong { font-size: 28px; letter-spacing: -0.06em; text-transform: none; }
    main {
      position: absolute;
      left: 5%;
      top: 23%;
      font-size: 10.6vw;
      letter-spacing: -0.065em;
      font-weight: 800;
      line-height: 0.85;
      z-index: 2;
    }
    small {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      margin-bottom: 32px;
      color: #d84315;
    }
    small::before { content: ""; width: 32px; height: 2px; background: currentColor; }
    p {
      margin: 26px 0 0;
      font-size: 20px;
      font-weight: 500;
      letter-spacing: -0.015em;
      color: rgba(16,16,15,0.68);
      line-height: 1.35;
      max-width: 360px;
    }
    .product {
      position: absolute;
      top: 10%;
      right: 1%;
      width: 60%;
      filter: drop-shadow(18px 42px 34px rgba(32,18,10,0.42)) drop-shadow(0 6px 12px rgba(0,0,0,0.18));
      z-index: 1;
    }
    footer {
      position: absolute;
      bottom: 0;
      left: 5%;
      right: 5%;
      margin: 0;
      border-top: 1.5px solid rgba(16,16,15,0.22);
    }
    b {
      background: #ff5017;
      color: #120905;
      padding: 15px 28px;
      border-radius: 50px;
      font-size: 13px;
      letter-spacing: 0.14em;
    }
    .spec { color: rgba(16,16,15,0.72); }
    @media (max-width: 600px) {
      header { height: 9%; font-size: 11px; }
      strong { font-size: 24px; }
      main { top: 14%; font-size: 21vw; }
      small { font-size: 12px; margin-bottom: 18px; }
      p { font-size: 15px; margin-top: 14px; max-width: 280px; }
      .product { width: 108%; right: -4%; top: 44%; }
      footer { height: 10%; font-size: 10px; }
      b { padding: 12px 18px; font-size: 11px; }
    }
  </style></head>
  <body>
    <header><strong>FORMA®</strong><span>OPTICS &nbsp;/&nbsp; 01</span><span>MENU ☰</span></header>
    <main><small>35MM &nbsp;/&nbsp; F1.4</small><br/>Focus<br/>closer.<p>Machined titanium. Coated glass. Built for every frame.</p></main>
    <img class="product" src="data:image/webp;base64,${photo}" />
    <footer><b>EXPLORE ↗</b><span class="spec">FORMA 35 &nbsp;/&nbsp; TITANIUM</span></footer>
  </body></html>`);
  await page.screenshot({
    path: ".qa/proofs/" + (mobile ? "phone" : "display") + ".png",
  });
}
await b.close();
console.log("SCREENS_DONE");
