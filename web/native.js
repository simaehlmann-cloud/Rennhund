/* Nur in der nativen App (Capacitor) aktiv, im Browser passiert hier nichts.
   Wird vor dem Spiel geladen, damit die Speicher-Sicherung jeden Schreibvorgang mitbekommt. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins || {};

  /* 1. Spielstände zusätzlich als Datei sichern. iOS darf den WebView-Speicher bei Platzmangel
        leeren; die Datei im App-Ordner bleibt und wird beim nächsten Start zurückgespielt. */
  var F = P.Filesystem;
  if (F) {
    var FILE = "rennhund-spielstaende.json", PRE = /^(bahnfieber-|rennhund-)/, LS = window.localStorage,
        si = Storage.prototype.setItem, ri = Storage.prototype.removeItem, t = null, wait = false;
    var dump = function () { var o = {}; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (PRE.test(k)) o[k] = LS.getItem(k); } return JSON.stringify(o); };
    var write = function () { if (wait) return; F.writeFile({ path: FILE, directory: "DATA", encoding: "utf8", data: dump() }).catch(function () {}); };
    var later = function () { clearTimeout(t); t = setTimeout(write, 800); };
    Storage.prototype.setItem = function (k, v) { si.call(this, k, v); if (this === LS && PRE.test(k)) later(); };
    Storage.prototype.removeItem = function (k) { ri.call(this, k); if (this === LS && PRE.test(k)) later(); };
    document.addEventListener("visibilitychange", function () { if (document.hidden) { clearTimeout(t); write(); } });
    if (!LS.getItem("bahnfieber-v2")) {
      // Leerer Speicher: erst nachsehen, ob es eine Sicherung gibt, bevor das neue Spiel sie überschreibt.
      wait = true;
      F.readFile({ path: FILE, directory: "DATA", encoding: "utf8" }).then(function (r) {
        var o = JSON.parse(r.data);
        if (o && o["bahnfieber-v2"]) { for (var k in o) si.call(LS, k, o[k]); location.reload(); return; }
        wait = false; later();
      }).catch(function () { wait = false; later(); });
    }
  }

  /* 2. Android-Zurück-Taste: offenes Fenster schließen, sonst App in den Hintergrund. */
  var A = P.App;
  if (A) A.addListener("backButton", function () {
    var m = document.getElementById("modal");
    if (m && m.innerHTML) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    else A.minimizeApp();
  });
})();
