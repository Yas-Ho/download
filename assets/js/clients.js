/* Page clients : le ticket sort comme d'une imprimante, une seule fois, puis flotte et suit le curseur (fixnowRelief, refonte.js).
   Sans JavaScript, sans ce fichier ou avec les animations réduites, il est affiché, sans mouvement. */
(function () {
  if (!window.fixnowRelief) return; // refonte.js n'a pas chargé : le ticket reste affiché
  var ticket = document.getElementById("recu"), doigt = !matchMedia("(hover: hover) and (pointer: fine)").matches, parti = false;
  function flotter() {
    if (parti) return;
    parti = true;
    ticket.classList.remove("attente", "imprime");
    fixnowRelief(ticket, { angle: 16, onde: { haut: doigt ? 2.5 : 6, duree: 6 } });
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return flotter();
  ticket.classList.add("attente");
  ticket.addEventListener("animationend", function (e) { if (e.animationName === "imprimer") flotter(); });
  fixnowArrivee(ticket, .35, function () { ticket.classList.remove("attente"); ticket.classList.add("imprime"); }, flotter);
})();
