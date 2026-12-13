/* Runs before first paint: picks the enhanced or the plain layout. If the motion code never arrives, fall back to the plain one. */
(function () {
  var h = document.documentElement;
  h.className = h.className.replace('no-js', 'js');
  try {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      h.classList.add('motion');
      setTimeout(function () { if (!window.__tulasi) h.classList.remove('motion'); }, 4000);
    }
  } catch (e) {}
})();
