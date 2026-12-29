/* Trois téléphones en relief (accueil, /clients/ et /prestataires/) : ils s'inclinent vers le curseur, ou flottent au doigt (fixnowRelief, refonte.js). */
(function () {
  var trio = document.querySelector(".trio:not(.solo)");
  // Sur mobile, la rangée de /clients/ défile : elle garde un arrêt au clavier seulement quand il y a de quoi défiler
  if (trio.hasAttribute("tabindex")) {
    var regler = function () { if (getComputedStyle(trio).overflowX !== "visible" && trio.scrollWidth > trio.clientWidth + 1) trio.tabIndex = 0; else trio.removeAttribute("tabindex"); };
    regler(); addEventListener("resize", regler);
  }
  fixnowRelief(trio, { hote: trio.classList.contains("parcours-trio") ? trio.parentNode : trio });
})();
