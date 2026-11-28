// Baut www/ aus src-game.html: Google-Fonts-Link wird durch lokal gebündelte Schriften ersetzt,
// damit die App komplett offline läuft (Android, iOS, Browser).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const www = join(root, "www");
rmSync(www, { recursive: true, force: true });
mkdirSync(join(www, "fonts"), { recursive: true });

const fonts = [
  ["VT323", 400, "vt323", "vt323-latin-400-normal.woff2"],
  ["VT323", 400, "vt323", "vt323-latin-ext-400-normal.woff2", "U+0100-02AF,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF"],
  ["Silkscreen", 400, "silkscreen", "silkscreen-latin-400-normal.woff2"],
  ["Silkscreen", 700, "silkscreen", "silkscreen-latin-700-normal.woff2"],
];
let css = "";
for (const [family, weight, pkg, file, range] of fonts) {
  copyFileSync(join(root, "node_modules/@fontsource", pkg, "files", file), join(www, "fonts", file));
  css += `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(${file}) format("woff2")${range ? `;unicode-range:${range}` : ""}}\n`;
}
writeFileSync(join(www, "fonts", "fonts.css"), css);

let html = readFileSync(join(root, "src-game.html"), "utf8");
html = html
  .replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*/g, "")
  .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/g, '<link rel="stylesheet" href="fonts/fonts.css">')
  .replace("<meta charset=utf8>", '<meta charset="utf-8"><meta name="theme-color" content="#8c8c8c"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png">');
html = html.replace("</body></html>", `<script>if("serviceWorker" in navigator && !window.Capacitor && location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{})</script>
<script>/* Android-Zurück-Taste: offenes Fenster schließen, sonst App in den Hintergrund */
(function(){var A=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;if(!A)return;
A.addListener("backButton",function(){var m=document.getElementById("modal");
if(m&&m.innerHTML){document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))}else{A.minimizeApp()}});})();</script>\n</body></html>`);
if (/fonts\.googleapis|fonts\.gstatic/.test(html)) throw new Error("Spiel lädt noch Schriften von Google");
writeFileSync(join(www, "index.html"), html);

// Rechtstexte (Datenschutz, Impressum, Lizenzen) im Stil des Spiels
const escHtml = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const lic = p => escHtml(readFileSync(join(root, "node_modules", p, "LICENSE"), "utf8").trim());
const head = readFileSync(join(root, "web/_head.html"), "utf8"), foot = readFileSync(join(root, "web/_foot.html"), "utf8");
for (const [file, title] of [["datenschutz", "Datenschutzerklärung"], ["impressum", "Impressum"], ["lizenzen", "Lizenzen"]]) {
  const body = readFileSync(join(root, "web", file + ".body.html"), "utf8")
    .replace("{{LICENSE_CAPACITOR}}", () => lic("@capacitor/core"))
    .replace("{{LICENSE_VT323}}", () => lic("@fontsource/vt323"))
    .replace("{{LICENSE_SILKSCREEN}}", () => lic("@fontsource/silkscreen"))
    .replace("{{LICENSE_JSQR}}", () => escHtml(readFileSync(join(root, "web/jsqr-LICENSE.txt"), "utf8").trim()));
  writeFileSync(join(www, file + ".html"), head.replaceAll("{{TITLE}}", title) + body + foot);
}

for (const f of ["manifest.webmanifest", "icon-192.png", "icon-512.png", "sw.js"]) {
  try { copyFileSync(join(root, "web", f), join(www, f)); } catch {}
}
console.log("www/ gebaut");
