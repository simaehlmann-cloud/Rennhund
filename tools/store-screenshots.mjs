// Erzeugt Store-Screenshots in den von Apple und Google verlangten Größen nach store/screenshots/.
// Deutsch nach store/screenshots/, Englisch nach store/screenshots/en/.
// Aufruf: npm run screenshots
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = new URL("..", import.meta.url).pathname;
const LANGS = {
  de: { page: "index.html", locale: "de-DE", out: "store/screenshots", kennel: "Zwinger Moorlicht", tagline: "Windhund-Manager · seit 1986" },
  en: { page: "en.html", locale: "en-GB", out: "store/screenshots/en", kennel: "Moorlicht Kennel", tagline: "Greyhound manager · since 1986" },
};

// Zielgrößen: iPhone 6,9" 1320×2868, iPad 13" 2064×2752, Android-Handy 1080×1920
const DEVICES = [
  { id: "iphone-6.9", viewport: { width: 440, height: 956 }, scale: 3 },
  { id: "ipad-13", viewport: { width: 1032, height: 1376 }, scale: 2 },
  { id: "android", viewport: { width: 360, height: 640 }, scale: 3 },
];
const SCENES = ["zwinger", "rennen-live", "rennen", "tabelle", "auktion"];

const browser = await chromium.launch();
for (const L of Object.values(LANGS)) {
const out = join(root, L.out);
mkdirSync(out, { recursive: true });
const url = pathToFileURL(join(root, "www", L.page)).href;
for (const d of DEVICES) {
  const page = await browser.newPage({ viewport: d.viewport, deviceScaleFactor: d.scale, hasTouch: true, isMobile: true, locale: L.locale });
  await page.goto(url);
  await page.waitForFunction(() => typeof window.__bf === "object");
  // Ein glaubwürdiger Spielstand: ein paar Wochen gespielt, zwei Hunde gekauft
  await page.evaluate(kennel => {
    Math.random = (() => { let s = 1986; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    closeModal(); newGame([kennel], "normal"); S.tut = 99;
    S.cash += 6000;
    for (const m of S.market.slice().sort((a, b) => a.price - b.price).slice(0, 2)) ACT.buy({ id: m.id });
    for (let i = 0; i < 5; i++) {
      for (const dog of S.dogs) dog.train = "sprint";
      for (const r of S.races.filter(r => r.league === S.league)) {
        const sl = r.slots.find(s => s.kind === "P"); const free = S.dogs.find(x => x.age >= 2 && !x.inj && !S.races.some(q => q.slots.some(s => s.entry === x.id)));
        if (sl && free) { sl.entry = free.id; computeOdds(r); }
      }
      endWeek();
    }
    closeModal(); render();
  }, L.kennel);
  for (const sc of SCENES) {
    await page.evaluate(sc => {
      closeModal();
      if (sc === "rennen-live") {
        ACT.nav({ v: "rennen" });
        const r = S.races.find(r => r.league === S.league && !r.done) || S.races.find(r => !r.done);
        startRace(r, false); modalState.anim.stop = false;
      } else ACT.nav({ v: sc });
      window.scrollTo(0, 0);
    }, sc);
    await page.waitForTimeout(sc === "rennen-live" ? 4200 : 400);
    await page.screenshot({ path: join(out, `${d.id}-${SCENES.indexOf(sc) + 1}-${sc}.png`) });
  }
  await page.close();
}

// Play-Store-Grafik 1024×500
const fg = await browser.newPage({ viewport: { width: 1024, height: 500 } });
await fg.goto(url);
await fg.setContent(`<html><head><link rel="stylesheet" href="${pathToFileURL(join(root, "www/fonts/fonts.css")).href}"></head>
<body style="margin:0;width:1024px;height:500px;background-color:#8c8c8c;background-image:repeating-conic-gradient(#7a7a7a 0 25%,#8c8c8c 0 50%);background-size:4px 4px;display:flex;align-items:center;justify-content:center;gap:48px;font-family:Silkscreen,monospace">
<img src="${pathToFileURL(join(root, "assets/icon-only.png")).href}" style="width:300px;height:300px;image-rendering:pixelated;box-shadow:8px 8px 0 #000">
<div style="background:#fff;border:4px solid #000;box-shadow:8px 8px 0 #000;padding:26px 34px">
<div style="font-size:64px;font-weight:700;letter-spacing:2px">RENNHUND</div>
<div style="font-family:VT323,monospace;font-size:38px;margin-top:8px">${L.tagline}</div></div></body></html>`);
await fg.waitForTimeout(500);
await fg.screenshot({ path: join(out, "play-feature-graphic-1024x500.png") });
await fg.close();
}
await browser.close();
console.log("Screenshots in store/screenshots/");
