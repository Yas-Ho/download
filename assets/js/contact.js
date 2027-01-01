/* Page contact : relief du téléphone et des quatre cartes, chat en boucle, copie de l'adresse et message surligné.
   Sans JavaScript, sans ce fichier ou avec les animations réduites, le chat entier et les trois surlignages sont affichés.
   Ce fichier est chargé dans l'en-tête et le premier affichage l'attend (base.html) : ce qu'il cache ne clignote pas. */
(function () {
  if (!window.fixnowRelief) return; // refonte.js n'a pas chargé : la page reste entière
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches, observe = "IntersectionObserver" in window;

  /* Chat : boucle CSS de 9 s (contact.css). Arrêt hors écran. Le premier message reste toujours affiché. En pause, les deux le sont. */
  (function () {
    var zone = $("#contact-tel"), pause = $(".visite-pause", zone);
    // Les cartes se posent une par une, une seule fois. Elles suivent ensuite un peu le curseur, avec le téléphone. Déjà à l'écran : pas d'arrivée.
    if (!calme && observe && !performance.getEntriesByType("paint").length) zone.classList.add("attente");
    if (zone.classList.contains("attente")) fixnowArrivee(zone, .2, function () { zone.classList.add("joue"); zone.classList.remove("attente"); }, function () { zone.classList.remove("attente"); });
    fixnowRelief(zone, { angle: 20, cible: $(".solo", zone), hote: false });
    if (calme || !observe) return;
    zone.classList.add("boucle", "hors-ecran");
    pause.hidden = false;
    pause.addEventListener("click", function () {
      var arrete = zone.classList.toggle("en-pause");
      pause.setAttribute("aria-label", fixnowT(arrete ? "Relancer le chat" : "Mettre le chat en pause"));
    });
    new IntersectionObserver(function (e) { zone.classList.toggle("hors-ecran", !e[e.length - 1].isIntersecting); }, { threshold: .1 }).observe(zone);
  })();

  /* Copier l'adresse */
  (function () {
    var b = $("#copier"), texte = $("span", b), etat = $("#copie-etat"), nom = texte.textContent, minuteur = 0;
    // Navigateurs qui refusent navigator.clipboard
    function ancienne(t) {
      var c = document.createElement("textarea"), ok = false;
      c.value = t; c.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(c); c.select();
      try { ok = document.execCommand("copy"); } catch (e) {}
      c.remove(); b.focus({ preventScroll: true });
      return ok;
    }
    function dire(ok) {
      texte.textContent = etat.textContent = fixnowT(ok ? "Adresse copiée" : "Copie impossible");
      b.classList.toggle("fait", ok);
      clearTimeout(minuteur);
      minuteur = setTimeout(function () { texte.textContent = nom; etat.textContent = ""; b.classList.remove("fait"); }, 2500);
    }
    b.hidden = false;
    b.addEventListener("click", function () {
      var a = b.dataset.adresse;
      if (texte.textContent === nom) b.style.minWidth = b.getBoundingClientRect().width + "px"; // le bouton garde sa largeur
      if (navigator.clipboard) navigator.clipboard.writeText(a).then(function () { dire(true); }, function () { dire(ancienne(a)); });
      else dire(ancienne(a));
    });
  })();

  /* Écrire avec ce modèle : le menu des e-mails (email-menu.html) ne garde que l'adresse dans Gmail. On y ajoute l'objet et les rubriques. */
  (function () {
    var lien = $(".modele a[href*='?subject=']"), modele = lien.getAttribute("href").split("?")[1].replace("subject=", "su=");
    lien.addEventListener("click", function () { var gmail = $(".mail-menu a[href*='mail.google.com']"); if (gmail) gmail.href += "&" + modele; });
  })();

  /* Message : les surlignages et leurs légendes arrivent l'un après l'autre. Une seule fois. */
  (function () {
    var c = $("#courriel");
    if (calme || !observe) return;
    c.classList.add("attente");
    fixnowArrivee(c, .35, function () { c.classList.add("joue"); c.classList.remove("attente"); }, function () { c.classList.remove("attente"); });
  })();
})();
