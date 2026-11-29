// Spieltest: spielt mehrere Saisons mit allen Schwierigkeitsgraden und Mehrspielern durch,
// klickt dabei wie ein Spieler durch alle Ansichten und meldet jeden Fehler.
// Aufruf: npm test  (vorher npm run build). Umgebung: SEASONS=3 (Standard)
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const root = new URL("..", import.meta.url).pathname;
const pageUrl = f => pathToFileURL(join(root, "www", f)).href;
const SEASONS = +(process.env.SEASONS || 3);
// Jede Sprachfassung läuft mit; die englische wird aus i18n/en.json gebaut.
const CONFIGS = [
  { diff: "leicht", players: 1, lang: "de" },
  { diff: "normal", players: 2, lang: "de" },
  { diff: "schwer", players: 4, lang: "de" },
  { diff: "normal", players: 2, lang: "en" },
];

const browser = await chromium.launch();
let failed = 0;

for (const cfg of CONFIGS) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: cfg.lang === "en" ? "en-GB" : "de-DE" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.stack || e.message));
  page.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
  await page.goto(pageUrl(cfg.lang === "en" ? "en.html" : "index.html"));
  await page.waitForFunction(() => typeof window.__bf === "object");
  const t0 = Date.now();
  const res = await page.evaluate(async ({ cfg, SEASONS }) => {
    const log = [];
    const rand = a => a[Math.floor(Math.random() * a.length)];
    const fail = m => { throw new Error(m); };
    const names = ["Zwinger Nord", "Zwinger Süd", "Zwinger Ost", "Zwinger West"].slice(0, cfg.players);
    closeModal(); newGame(names, cfg.diff); render(); closeModal();
    if (S.diff !== cfg.diff) fail("Schwierigkeit nicht gesetzt");

    // sucht NaN/Infinity in allen Zahlen des Spielstands
    const badNumbers = (o, path = "S", out = []) => {
      if (out.length > 5) return out;
      if (typeof o === "number" && !Number.isFinite(o)) out.push(path);
      else if (o && typeof o === "object") for (const k of Object.keys(o)) badNumbers(o[k], path + "." + k, out);
      return out;
    };
    const planTurn = () => {
      for (const [v] of VIEWS) { ACT.nav({ v }); }               // jede Ansicht einmal zeichnen
      ACT.allTrain({ p: rand(["ruhe", "sprint", "ausdauer", "start", "intensiv"]) });
      ACT.nav({ v: "markt" });
      if (Math.random() < .25) { const b = rand([...document.querySelectorAll('[data-act="buy"]')]); if (b) ACT.buy(b.dataset); }
      if (Math.random() < .15) { const b = rand([...document.querySelectorAll('[data-act="sell"]')]); if (b) { ACT.sell(b.dataset); const ok = document.getElementById("okBtn"); if (ok) ok.click(); } }
      ACT.nav({ v: "rennen" });
      for (const sel of document.querySelectorAll('select[id^="entry-"]')) {
        const opts = [...sel.options].filter(o => +o.value);
        if (opts.length && Math.random() < .8) { sel.value = rand(opts).value; ACT.enter({ r: sel.id.slice(6) }); }
      }
      for (const b of [...document.querySelectorAll('[data-act="bet"]')].filter(() => Math.random() < .08)) {
        const inp = document.getElementById("stake-" + b.dataset.r); if (inp) inp.value = rand([10, 20, 50]);
        ACT.bet(b.dataset);
      }
      if (Math.random() < .2) {                                     // Auktion ohne Wartezeit durchspielen
        ACT.nav({ v: "auktion" });
        const b = document.querySelector('[data-act="alot"]:not([disabled])');
        if (b) {
          ACT.alot(b.dataset);
          const A = modalState && modalState.auction; let n = 0;
          while (A && !A.done && n++ < 200) { clearTimeout(A.timer); if (Math.random() < .3 && !A.out) ACT.abid({}); clearTimeout(A.timer); auctionTick(A); }
          if (A && !A.done) fail("Auktion endet nicht");
          ACT.close();
        }
      }
      closeModal(); render();
    };

    for (let w = 0; w < SEASONS * WEEKS; w++) {
      if (allOver()) { log.push(`alle pleite nach ${w} Wochen`); break; }
      if (isMulti()) {
        let guard = 0;
        while (S.phase === "plan" && guard++ < 10) { planTurn(); ACT.endturn(); closeModal(); }
        if (S.phase !== "race") fail("Renntag beginnt nicht");
      } else planTurn();
      // ein Rennen mit Ergebnisanzeige laufen lassen, Rest beim Wochenwechsel
      const open = S.races.find(r => !r.done);
      if (open) { ACT.run({ r: open.id, q: "1" }); closeModal(); }
      const rep = endWeek(); showWeekReport(rep); closeModal(); render();
      const bad = badNumbers(S); if (bad.length) fail(`Ungültige Zahlen nach Woche ${w + 1}: ${bad.join(", ")}`);
      for (const p of S.players) if (!Array.isArray(p.dogs)) fail("Spieler ohne Hundeliste");
    }
    // Speicherplätze: sichern, weiterspielen, zurückladen
    const wk = S.week, ss = S.season;
    ACT.slotsave({ n: 2 }); { const ok = document.getElementById("okBtn"); if (ok) ok.click(); }
    if (!slotMeta(2)) fail("Speicherplatz 2 leer nach dem Speichern");
    if (!allOver()) { endWeek(); closeModal(); }
    ACT.slotload({ n: 2 }); document.getElementById("okBtn").click();
    if (S.week !== wk || S.season !== ss) fail(`Speicherplatz lädt falschen Stand (${S.season}/${S.week} statt ${ss}/${wk})`);
    ACT.nav({ v: "buero" }); ACT.slotdel({ n: 2 }); document.getElementById("okBtn").click();
    if (slotMeta(2)) fail("Speicherplatz 2 nicht gelöscht");
    for (const [v] of VIEWS) ACT.nav({ v });
    // Speichern und Laden
    save(); const back = load(); if (!back || back.players.length !== S.players.length) fail("Spielstand lässt sich nicht laden");
    return { log, season: S.season, week: S.week, players: S.players.map(p => `${p.kennel}: ${LIG[p.league].short}, ${Math.round(p.cash)} DM, ${p.dogs.length} Hunde${p.over ? ", pleite" : ""}`) };
  }, { cfg, SEASONS }).catch(e => ({ error: e.message }));
  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  if (res.error || errors.length) {
    failed++;
    console.log(`✗ ${cfg.lang}, ${cfg.diff}, ${cfg.players} Spieler (${dt} s)`);
    if (res.error) console.log("  " + res.error);
    for (const e of errors.slice(0, 5)) console.log("  " + e.split("\n").slice(0, 4).join("\n  "));
  } else {
    console.log(`✓ ${cfg.lang}, ${cfg.diff}, ${cfg.players} Spieler: bis Saison ${1985 + res.season} Woche ${res.week} in ${dt} s`);
    for (const p of res.players) console.log("    " + p);
    for (const l of res.log) console.log("    " + l);
  }
  await page.close();
}
await browser.close();
if (failed) { console.log(`${failed} von ${CONFIGS.length} Durchläufen fehlgeschlagen.`); process.exit(1); }
console.log("Alle Durchläufe ohne Fehler.");
