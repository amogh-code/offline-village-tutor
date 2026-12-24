// Waits for the letters, then starts. Says sorry if the browser is too old.
export function ready(go) {
  function first() { try { go(); } catch (e) { var l = document.getElementById('load'), o = document.getElementById('oops'); if (l) l.style.display = 'none'; if (o) o.hidden = false; if (window.console) console.error(e); } }
  if (document.fonts && document.fonts.load) { var n = 0, once = function () { if (!n++) first(); }; Promise.all([document.fonts.load('700 20px Quilt', 'Aअ'), document.fonts.load('700 20px QuiltK', 'ಅ')]).then(once, once); setTimeout(once, 2500); } else setTimeout(first, 600);
}
