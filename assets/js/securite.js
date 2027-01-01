/* Page sécurité : bouclier, onglets et chat du support. Relief vers le curseur : fixnowRelief, dans refonte.js.
   Sans JavaScript, sans ce fichier ou avec les animations réduites, tout est affiché à sa place, sans mouvement.
   Ce fichier est chargé dans l'en-tête et le premier affichage l'attend (base.html) : ce qu'il cache ne clignote pas. */
(function () {
  if (!window.fixnowRelief) return; // refonte.js n'a pas chargé : la page reste entière
  var $ = function (s, r) { return (r || document).querySelector(s); }, tous = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches, observe = "IntersectionObserver" in window;
  function montrer(e) { e.hidden = false; }

  /* Bouclier : les cartes se posent et se cochent, il s'illumine, puis « Vérifié » apparaît. Une seule fois. Déjà à l'écran : pas d'arrivée. */
  (function () {
    var garde = $("#garde");
    if (!calme && observe && !performance.getEntriesByType("paint").length) garde.classList.add("attente");
    if (garde.classList.contains("attente")) fixnowArrivee(garde, .2, function () { garde.classList.add("joue"); garde.classList.remove("attente"); }, function () { garde.classList.remove("attente"); });
    fixnowRelief(garde, { angle: 17 });
  })();

  /* Onglets, dans les deux sections : ils avancent seuls toutes les 5 secondes, au rythme de la barre jaune (animation CSS).
     La barre s'arrête hors écran, avec le bouton pause, et tant que le clavier est sur les onglets. */
  function onglets(racine, blocs, textes, vertical, change) {
    var liste = $("[role=tablist]", racine), boutons = tous("[role=tab]", liste), pause = $(".visite-pause", racine), actif = 0, arrete = false;
    textes.forEach(function (t, i) { t.setAttribute("role", "tabpanel"); t.setAttribute("aria-labelledby", boutons[i].id); t.tabIndex = 0; });
    function sens() { liste.setAttribute("aria-orientation", vertical && vertical.matches ? "vertical" : "horizontal"); }
    sens();
    if (vertical && vertical.addEventListener) vertical.addEventListener("change", sens);
    function ouvrir(n) {
      actif = (n + boutons.length) % boutons.length;
      boutons.forEach(function (o, i) { o.setAttribute("aria-selected", i === actif); o.tabIndex = i === actif ? 0 : -1; });
      blocs.forEach(function (v, i) { v.classList.toggle("actif", i === actif); });
      if (change) change(actif);
      // Mobile : la rangée glisse jusqu'à l'onglet ouvert, sans bouger la page
      var o = boutons[actif];
      if (liste.scrollWidth > liste.clientWidth + 1) liste.scrollTo({ left: o.offsetLeft - (liste.clientWidth - o.offsetWidth) / 2, behavior: calme ? "auto" : "smooth" });
    }
    boutons.forEach(function (o, i) { o.addEventListener("click", function () { ouvrir(i); }); });
    liste.addEventListener("keydown", function (e) {
      var n = { ArrowDown: actif + 1, ArrowRight: actif + 1, ArrowUp: actif - 1, ArrowLeft: actif - 1, Home: 0, End: boutons.length - 1 }[fixnowFleche(e.key)];
      if (n === undefined) return;
      e.preventDefault();
      ouvrir(n);
      boutons[actif].focus({ preventScroll: true });
    });
    if (calme || !observe) { pause.hidden = true; return; }
    racine.classList.add("avance", "hors-ecran");
    liste.addEventListener("animationend", function (e) { if (e.animationName === "remplir") ouvrir(actif + 1); });
    pause.addEventListener("click", function () {
      arrete = !arrete;
      racine.classList.toggle("en-pause", arrete);
      pause.setAttribute("aria-label", fixnowT(arrete ? "Reprendre le changement automatique" : "Mettre en pause le changement automatique"));
    });
    new IntersectionObserver(function (e) { racine.classList.toggle("hors-ecran", !e[e.length - 1].isIntersecting); }, { threshold: .25 }).observe(racine);
  }

  (function () {
    var visite = $("#visite"), volets = tous(".volet", visite);
    visite.classList.add("en-onglets");
    tous("[hidden]", visite).forEach(montrer);
    onglets(visite, volets, tous(".volet-texte", visite), matchMedia("(min-width: 960px)"));
    volets.forEach(function (v) { fixnowRelief($(".solo", v), { angle: 20, hote: false }); });
  })();

  /* Pendant le travail : l'interface ne change pas, l'élément de la mesure ouverte (data-actif) grandit à sa place (refonte.css).
     Avec les animations réduites, pas d'onglets : les quatre textes sont affichés. */
  (function () {
    var zone = $("#mesures"), textes = tous(".mesure", zone);
    if (calme || !observe) return;
    zone.classList.add("en-mesures", "attente");
    zone.dataset.actif = 1;
    tous("[hidden]", zone).forEach(montrer);
    onglets(zone, textes, textes, null, function (n) { zone.dataset.actif = n + 1; });
    // À la souris ou au doigt, un clic sur un élément de l'interface ouvre sa mesure. Au clavier, ce sont les onglets.
    tous("[data-mesure]", zone).forEach(function (e) { e.addEventListener("click", function () { $("#repere-" + e.dataset.mesure).click(); }); });
    fixnowArrivee($("#appli"), .3, function () { zone.classList.remove("attente"); });
  })();

  /* Chat du support : les messages arrivent l'un après l'autre, puis la ligne relie les étapes. Une seule fois. */
  (function () {
    var tel = $("#secours-tel"), section = tel.closest("section"), etapes = $(".secours-etapes", section);
    fixnowRelief(tel, { angle: 20 });
    if (calme || !observe) return;
    [[tel, .4], [etapes, .3]].forEach(function (c) {
      var el = c[0];
      el.classList.add("attente");
      fixnowArrivee(el, c[1], function () { el.classList.add("joue"); el.classList.remove("attente"); }, function () { el.classList.remove("attente"); });
    });
  })();
})();
