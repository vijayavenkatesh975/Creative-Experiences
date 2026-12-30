import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
const b = await chromium.launch({ channel: "chrome" });
for (const mobile of [false, true]) {
  const page = await b.newPage({
    viewport: mobile
      ? { width: 480, height: 1024 }
      : { width: 1440, height: 830 },
  });
  const photo = readFileSync("public/studio/camera.webp").toString("base64");
  await page.setContent(
    `<style>body{margin:0;font-family:Arial;background:#e8e6de;color:#10100f}header,footer{display:flex;justify-content:space-between;align-items:center;margin:0 5%;height:12%;border-bottom:2px solid;font-weight:bold;letter-spacing:1px}strong{font-size:30px;letter-spacing:-2px}main{position:absolute;left:5%;top:24%;font-size:10.8vw;letter-spacing:-.09em;font-weight:bold;line-height:.84}img{position:absolute;top:13%;right:1%;width:59%;filter:drop-shadow(10px 32px 27px #39241665)}footer{position:absolute;bottom:0;width:90%;border-top:2px solid}b{background:#ff5017;padding:17px 28px;border-radius:50px}small{display:block;font-size:18px;letter-spacing:2px;margin-bottom:36px}@media(max-width:600px){header{height:9%}main{top:15%;font-size:22vw}img{width:104%;top:43%}small{font-size:14px}footer{font-size:12px}}</style><header><strong>FORMA®</strong> <span>OPTICS &nbsp; / &nbsp; 01</span> <span>MENU ☰</span></header><main><small>35 MM &nbsp; / &nbsp; F1.4</small>Focus<br>closer.</main><img src="data:image/webp;base64,${photo}"><footer><b>EXPLORE ↗</b> FORM 35 &nbsp; / &nbsp; GRAPHITE</footer>`,
  );
  await page.screenshot({
    path: ".qa/proofs/" + (mobile ? "phone" : "display") + ".png",
  });
}
await b.close();
