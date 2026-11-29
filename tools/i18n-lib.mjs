// Englische Fassung: findet anzeigbare Texte im Spielcode, damit scripts/build-web.mjs sie
// beim Bauen durch die Übersetzungen aus i18n/en.json ersetzen kann.
// Einheit ist ein "Textlauf": Text außerhalb von HTML-Tags oder im Wert von
// title/aria-label/placeholder/alt, begrenzt durch Tags und ${…}-Ausdrücke.
import * as acorn from "acorn";

export function gameScripts(html) {
  // Die beiden letzten <script>-Blöcke sind QR-Tausch und Spiel; davor stehen fremde Bibliotheken.
  const out = []; const re = /<script>([\s\S]*?)<\/script>/g; let m;
  while ((m = re.exec(html))) out.push({ start: m.index + 8, code: m[1] });
  return out.slice(-2);
}

const LETTERS = /[A-Za-zÄÖÜäöüß]{2,}/;
// Einzelne kleingeschriebene Wörter sind meist Bezeichner. Sie werden nur übersetzt,
// wenn das Wörterbuch sie ausdrücklich nennt ("word").
export const isWord = s => /^[a-z][a-zA-Z0-9_-]*$/.test(s);
export function isText(s, words) {
  if (!s || !LETTERS.test(s)) return false;
  if (isWord(s)) return !!(words && words.has(s));
  if (/^[#.\[]\S*$/.test(s)) return false;                     // Selektor
  if (/^[a-z-]+:/.test(s) && /;|\(/.test(s)) return false;     // CSS
  return true;
}

const SEP = "\u0000";
const DISPLAY_ATTR = /^(title|aria-label|placeholder|alt)$/i;

// pieces: [{raw, off}] – Template-Stücke; zwischen ihnen stehen ${…}-Ausdrücke.
// Liefert Läufe als absolute Offsets [{a,b}].
export function runsOf(pieces, words) {
  let s = "", map = [];
  pieces.forEach((p, k) => {
    if (k) { s += SEP; map.push(-1); }
    for (let i = 0; i < p.raw.length; i++) { s += p.raw[i]; map.push(p.off + i); }
  });
  const out = [];
  let start = -1;
  const open = i => { if (start < 0) start = i; };
  const close = i => {
    if (start < 0) return;
    let a = start, b = i; start = -1;
    while (a < b && /\s/.test(s[a])) a++;
    while (b > a && /\s/.test(s[b - 1])) b--;
    if (a < b && isText(s.slice(a, b), words)) out.push({ a: map[a], b: map[b - 1] + 1 });
  };
  let st = "text", q = "", attr = "", collect = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (st === "text") {
      if (c === SEP) { close(i); continue; }
      if (c === "<" && /[a-zA-Z\/!]/.test(s[i + 1] || "")) { close(i); st = "tag"; attr = ""; continue; }
      open(i);
    } else if (st === "tag") {
      if (c === ">") { st = "text"; continue; }
      if (c === '"' || c === "'") {
        const m = s.slice(Math.max(0, i - 40), i).match(/([a-zA-Z-]+)=$/);
        st = "attr"; q = c; collect = !!(m && DISPLAY_ATTR.test(m[1]));
        continue;
      }
    } else if (st === "attr") {
      if (c === q) { if (collect) close(i); st = "tag"; continue; }
      if (!collect) continue;
      if (c === SEP) { close(i); continue; }
      open(i);
    }
  }
  if (st === "text" || (st === "attr" && collect)) close(s.length);
  return out;
}

const SKIP_CALLS = /^(getElementById|querySelector|querySelectorAll|getItem|setItem|removeItem|addEventListener|removeEventListener|includes|startsWith|endsWith|indexOf|split|createElement|getAttribute|setAttribute|hasAttribute|closest|matches|add|remove|toggle|contains|replace|replaceAll|join|test|getContext|toLocaleString|toLocaleDateString|toLocaleTimeString|vibrate|impact|notification|keepAwake|allowSleep|postMessage|fillText)$/;

const NAME_LISTS = new Set(["ADJ", "NOUN", "TOWNS", "TOWNS2", "PREF", "FIRSTN", "LASTN"]);

// Alle Läufe mit absoluter Position im HTML, dazu Literale, die verglichen werden.
export function collect(html, words) {
  const found = [], compared = new Set();
  for (const { start, code } of gameScripts(html)) {
    const ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script" });
    const skip = new Set();
    const mark = n => { if (n && n.type === "Literal" && typeof n.value === "string") { skip.add(n); compared.add(n.value); } };
    (function walk(n) {
      if (!n || typeof n.type !== "string") return;
      // Namenslisten bleiben deutsch (Hunde, Orte, Zwinger, Personen)
      if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && NAME_LISTS.has(n.id.name)) return;
      if (n.type === "Property" && !n.computed && n.key.type === "Literal") skip.add(n.key);
      if (n.type === "BinaryExpression" && /^(===|!==|==|!=|in)$/.test(n.operator)) { mark(n.left); mark(n.right); }
      if (n.type === "SwitchCase" && n.test) mark(n.test);
      if (n.type === "MemberExpression" && n.computed) mark(n.property);
      if (n.type === "CallExpression" && n.callee.type === "MemberExpression" && !n.callee.computed && SKIP_CALLS.test(n.callee.property.name))
        for (const a of n.arguments) mark(a);
      if (n.type === "Literal" && typeof n.value === "string" && !skip.has(n))
        for (const r of runsOf([{ raw: code.slice(n.start + 1, n.end - 1), off: start + n.start + 1 }], words)) found.push(r);
      if (n.type === "TemplateLiteral")
        for (const r of runsOf(n.quasis.map(e => ({ raw: e.value.raw, off: start + e.start })), words)) found.push(r);
      for (const k of Object.keys(n)) {
        const v = n[k];
        if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === "string") walk(v);
      }
    })(ast);
  }
  found.sort((x, y) => x.a - y.a);
  return { runs: found.map(r => ({ ...r, text: html.slice(r.a, r.b) })), compared };
}

// Ersetzt alle Läufe nach dem Wörterbuch. dict[text] = Übersetzung | null (bleibt);
// "text#n" (n = Vorkommen ab 1) überschreibt für ein einzelnes Vorkommen.
export function translate(html, { text: dict, patches = [] }) {
  const words = new Set(Object.keys(dict).filter(isWord));
  const { runs } = collect(html, words);
  const seen = new Map(), missing = new Set();
  let out = "", pos = 0;
  for (const r of runs) {
    const n = (seen.get(r.text) || 0) + 1; seen.set(r.text, n);
    let t = Object.prototype.hasOwnProperty.call(dict, r.text + "#" + n) ? dict[r.text + "#" + n] : dict[r.text];
    if (t === undefined) { missing.add(r.text); continue; }
    if (t === null) continue;
    let before = html.slice(pos, r.a);
    if (t.startsWith("⟵")) { t = t.slice(1); before = before.replace(/\s+$/, ""); }
    out += before + t; pos = r.b;
  }
  out += html.slice(pos);
  const unused = [];
  for (const [a, b] of patches) { if (!out.includes(a)) unused.push(a); out = out.split(a).join(b); }
  return { html: out, missing: [...missing], unused };
}
