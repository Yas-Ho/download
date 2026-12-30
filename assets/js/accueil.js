/* Accueil : maquette du haut de page, recherche de métier, démo, carte. Les téléphones 3D sont dans trio.js.
   Sans JavaScript ou sans ce fichier, tout le contenu utile reste affiché. */
(function () {
  if (!window.fixnowRelief) return; // refonte.js n'a pas chargé : la page reste entière
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var CALME = matchMedia("(prefers-reduced-motion: reduce)").matches, IO = "IntersectionObserver" in window;
  var ICONES = { pause: "M9 6v12M15 6v12", lire: "M9 6l9 6-9 6z" };
  // Prévient quand un élément entre à l'écran ou en sort
  function suivre(el, part, f) {
    if (!IO) return f(true);
    new IntersectionObserver(function (e) { f(e[e.length - 1].isIntersecting); }, { threshold: part }).observe(el);
  }
  // Petit bouton rond : pause ou lecture
  function icone(bouton, marche, quoi) {
    $("path", bouton).setAttribute("d", ICONES[marche ? "pause" : "lire"]);
    bouton.setAttribute("aria-label", marche ? "Mettre " + quoi + " en pause" : "Lire " + quoi);
  }

  /* ---------- Relief : le téléphone du haut de page et celui de la démo suivent le curseur dans toute leur section ---------- */
  fixnowRelief($("#vedette"), { angle: 22, doux: false });

  // Lien vers une section : toute la page est dessinée d'abord (content-visibility, accueil.css), pour une arrivée exacte
  (function () {
    var page = $("main.accueil");
    function dessiner() { page.classList.add("entier"); }
    if (location.hash.length > 1) dessiner();
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href^="#"], a[href^="/#"]')) dessiner(); }, true);
    addEventListener("popstate", function () { if (location.hash.length > 1) dessiner(); });
  })();

  // Arrivée par une ancre (/#services) : la police, une fois prête, change la hauteur du haut de page.
  // On vise alors de nouveau la section, sauf après un rechargement ou si la personne a déjà bougé.
  (function () {
    var cible = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), nav = performance.getEntriesByType("navigation")[0], libre = true;
    if (!cible || !document.fonts || !nav || nav.type !== "navigate") return;
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (e) { addEventListener(e, function () { libre = false; }, { once: true, passive: true }); });
    document.body.offsetHeight; // lance le chargement de la police
    document.fonts.ready.then(function () { if (libre) cible.scrollIntoView(); });
  })();
  fixnowRelief($("#demo .trio"), { angle: 18, doux: false });
  // Le logo et ses trois cartes flottent, avec la souris comme au doigt
  fixnowRelief($("#logo-3d"), { angle: 30, onde: { haut: matchMedia("(hover: hover) and (pointer: fine)").matches ? 7 : 4, duree: 6 } });

  // Les deux bulles des questions fréquentes : elles arrivent une fois, puis se tournent vers le curseur
  (function (el) {
    if (!CALME && IO) el.classList.add("attente");
    if (el.classList.contains("attente")) fixnowArrivee(el, .2, function () { el.classList.add("joue"); el.classList.remove("attente"); }, function () { el.classList.remove("attente"); });
    fixnowRelief(el, { angle: 18 });
  })($("#bulles"));

  /* ---------- Maquette : carte 3D et carrousel des métiers ---------- */
  (function () {
    var visible = true, arrete = false, minuteur, echange, actif = 0, section = $("#top"), pause = $("#hero-pause");
    // Carte 3D : l'image fixe (poster) d'abord. La vidéo est téléchargée après la page, dans un moment libre, et seulement si elle est à l'écran.
    // Jamais si le visiteur réduit les animations ou économise ses données : l'image fixe reste. Hors écran, elle est en pause.
    var carte = $("#hero-map"), jouer = null;
    if (!CALME && IO && !(navigator.connection && navigator.connection.saveData)) {
      jouer = function () { var p = carte.play(); if (p && p.catch) p.catch(function () {}); };
      var suivreCarte = function () {
        suivre(carte, .1, function (vue) {
          if (!vue) { if (carte.src) carte.pause(); return; }
          if (arrete) return;
          if (!carte.src) carte.src = carte.dataset.src;
          jouer();
        });
      };
      var apres = function () { if (window.requestIdleCallback) requestIdleCallback(suivreCarte); else setTimeout(suivreCarte, 300); };
      if (document.readyState === "complete") apres(); else window.addEventListener("load", apres);
    }
    // Carrousel : la carte du milieu est choisie, le bouton suit. Arrêté hors écran et onglet masqué.
    var holo = $("#holo"), bouton = $("#holo-cta"), cartes = $$(".holo-card", holo), n = cartes.length;
    function choisir(i) {
      actif = i % n;
      cartes.forEach(function (c, k) {
        var d = (k - actif + n) % n;
        if (d > n / 2) d -= n;
        var ad = Math.abs(d);
        c.style.setProperty("--d", d); c.style.setProperty("--ad", ad); c.style.zIndex = 10 - ad;
        c.classList.toggle("is-active", d === 0); c.classList.toggle("is-bord", ad === 2); c.classList.toggle("is-far", ad > 2);
      });
      bouton.classList.add("is-swapping");
      clearTimeout(echange);
      echange = setTimeout(function () { bouton.textContent = "Rechercher " + cartes[actif].dataset.pro; bouton.classList.remove("is-swapping"); }, 180);
    }
    function relancer() {
      clearInterval(minuteur);
      if (!CALME && !arrete && visible && !document.hidden) minuteur = setInterval(function () { choisir(actif + 1); }, 2400);
    }
    cartes.forEach(function (c, i) { c.addEventListener("click", function () { choisir(i); relancer(); }); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; relancer(); }).observe(holo);
    document.addEventListener("visibilitychange", relancer);
    relancer();
    // Bouton pause : la vidéo de la carte et le défilement des services
    if (CALME) return;
    pause.hidden = false;
    pause.addEventListener("click", function () {
      arrete = section.classList.toggle("en-pause");
      pause.setAttribute("aria-label", arrete ? "Relancer le téléphone" : "Mettre le téléphone en pause");
      if (arrete) carte.pause(); else if (jouer) { if (!carte.src) carte.src = carte.dataset.src; jouer(); }
      relancer();
    });
  })();

  /* ---------- Services : les cartes arrivent en cascade, puis une icône s'anime de temps en temps, une carte après l'autre (accueil.css) ---------- */
  (function () {
    var section = $("#services"), grille = $(".grid", section), cartes = $$(".tile", grille), bouton = $("#metiers-pause");
    if (CALME || !IO) return;
    var visible = false, pause = false, dessus = false, minuteur = 0, suivante = 0;
    function eteindre() { cartes.forEach(function (c) { c.classList.remove("anime"); }); }
    function tour() {
      eteindre();
      cartes[suivante].classList.add("anime");
      suivante = (suivante + 5) % cartes.length; // 5 cartes plus loin : elles passent toutes, sans suivre l'ordre de lecture
    }
    function regler() {
      clearInterval(minuteur);
      if (pause || dessus || !visible || document.hidden) eteindre(); else minuteur = setInterval(tour, 2600);
    }
    grille.classList.add("attente");
    fixnowArrivee(grille, .12, function () { grille.classList.add("cascade"); grille.classList.remove("attente"); }, function () { grille.classList.remove("attente"); });
    // La carte survolée anime déjà son icône : les autres attendent
    grille.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { dessus = true; regler(); } });
    grille.addEventListener("pointerleave", function () { dessus = false; regler(); });
    bouton.hidden = false;
    bouton.addEventListener("click", function () {
      pause = !pause;
      section.classList.toggle("en-pause", pause); bouton.setAttribute("aria-label", pause ? "Relancer les icônes" : "Mettre les icônes en pause");
      regler();
    });
    document.addEventListener("visibilitychange", regler);
    suivre(grille, .1, function (v) { visible = v; regler(); });
  })();

  /* ---------- Démo : une demande, trois offres, un choix, une arrivée, en boucle ---------- */
  (function () {
    // Durées en millisecondes, depuis le début de la boucle
    var TEMPS = {
      besoin: 200, photo: 650, vocal: 800, video: 950,        // étape 1 : la demande
      offres: 2000, offre1: 2050, offre2: 2300, offre3: 2550, // étape 2 : les offres arrivent, puis restent
      choix: 5500, toucher: 6000,                             // étape 3 : le doigt arrive, puis touche « Accepter »
      route: 6500,                                            // étape 3 : le prestataire est en route
      boucle: 8000
    };
    var DEBUT = [0, TEMPS.offres, TEMPS.choix];             // un clic pendant la boucle reprend ici
    var COMPLET = [TEMPS.video, TEMPS.offre3, TEMPS.route]; // un clic pendant la pause montre l'étape entière, et la lecture repart d'ici

    var demo = $("#demo"), liste = $("#demo-etapes"), bouton = $("#demo-pause"), etat = $("#demo-etat");
    var offres = $$(".scene-offres .e-offre", demo), choisie = $(".e-doigt", demo).closest(".e-offre");
    var seuils = Object.keys(TEMPS).map(function (k) { return TEMPS[k]; }).sort(function (x, y) { return x - y; });
    var t = 0, depart = 0, minuteur = 0, pause = CALME, visible = false, manuel = false;
    // Chaque ligne d'étape devient un vrai bouton, à la même place
    var etapes = $$("li", liste).map(function (li, i) {
      var b = document.createElement("button"), s = document.createElement("span");
      b.type = "button"; s.innerHTML = $("p", li).innerHTML; b.appendChild(s); b.appendChild(document.createElement("i"));
      li.replaceChild(b, $("p", li));
      b.addEventListener("click", function () { aller(i); });
      return b;
    });
    liste.classList.add("suivies");
    // La barre de l'étape en cours se remplit pendant sa durée ; elle suit l'horloge de la démo, pause comprise
    var barre = null, encours = -1;
    function remplir(marche) {
      if (CALME || !etapes[0].animate) return;
      var e = t < TEMPS.offres ? 0 : t < TEMPS.choix ? 1 : 2, fin = e === 2 ? TEMPS.boucle : DEBUT[e + 1];
      if (e !== encours) {
        if (barre) barre.cancel();
        encours = e;
        barre = $("i", etapes[e]).animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: fin - DEBUT[e], fill: "both" });
      }
      barre.currentTime = t - DEBUT[e];
      if (marche) barre.play(); else barre.pause();
    }

    function dessiner() {
      demo.dataset.scene = t < TEMPS.offres ? "demande" : t < TEMPS.route ? "offres" : "suivi";
      ["besoin", "photo", "vocal", "video"].forEach(function (n) { demo.classList.toggle("a-" + n, t >= TEMPS[n]); });
      offres.forEach(function (o, i) { o.classList.toggle("la", t >= TEMPS["offre" + (i + 1)]); });
      demo.classList.toggle("a-doigt", t >= TEMPS.choix);
      demo.classList.toggle("a-route", t >= TEMPS.route);
      choisie.classList.toggle("choisie", t >= TEMPS.toucher);
      var e = t < TEMPS.offres ? 0 : t < TEMPS.choix ? 1 : 2;
      etapes.forEach(function (b, i) { if (i === e) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    }
    // Mouvements CSS en cours dans le téléphone : f(mouvement, durée en ms, sans fin ?)
    function mouvements(f) {
      if (demo.getAnimations) demo.getAnimations({ subtree: true }).forEach(function (a) {
        var d = a.effect.getTiming();
        f(a, d.duration, d.iterations === Infinity);
      });
    }
    function arreter() {
      if (minuteur) { clearTimeout(minuteur); minuteur = 0; t = Math.min(TEMPS.boucle - 1, t + performance.now() - depart); }
    }
    function avancer() {
      dessiner(); remplir(true);
      var suivant = seuils.filter(function (s) { return s > t; })[0];
      depart = performance.now();
      minuteur = setTimeout(function () { t = suivant % TEMPS.boucle; avancer(); }, suivant - t);
    }
    function regler() {
      arreter();
      if (visible && !pause && !document.hidden) avancer(); else remplir(false);
      // À l'arrêt, les mouvements longs (trajet, halo) se figent ; les courts finissent, pour garder une image nette
      mouvements(function (a, duree) { if (pause && duree > 600) a.pause(); else if (a.playState === "paused") a.play(); });
    }
    function aller(i) {
      arreter();
      var entier = pause || !visible;
      t = entier ? COMPLET[i] : DEBUT[i]; manuel = true;
      dessiner();
      // Changement net : les mouvements en cours se terminent tout de suite, seul le doigt garde son arrivée pendant la boucle
      mouvements(function (a, duree, sansFin) { if (!sansFin && (entier || !a.effect.target.classList.contains("e-doigt"))) a.finish(); });
      regler();
      etat.textContent = "Étape " + (i + 1) + " sur 3 affichée";
    }
    if (CALME) { t = COMPLET[1]; dessiner(); return; } // pas de boucle : un clic montre l'image fixe de l'étape
    bouton.addEventListener("click", function () {
      pause = !pause; manuel = true;
      demo.classList.toggle("en-pause", pause); bouton.setAttribute("aria-label", pause ? "Relancer la démo" : "Mettre la démo en pause");
      regler();
    });
    document.addEventListener("visibilitychange", regler);
    demo.dataset.anime = ""; // les éléments de l'écran attendent leur tour (refonte.css)
    bouton.hidden = false; dessiner();
    suivre($(".tel", demo), .2, function (v) { // sous 20 %, aucun texte en attente n'est à l'écran
      if (v === visible) return;
      visible = v;
      if (v && !manuel) t = 0; // après un clic du visiteur, la démo reprend où elle en était
      regler();
    });
  })();

  /* ---------- Recherche de métier, à partir des cartes de la section Services ---------- */
  (function () {
    var form = $("#trouver"), champ = $("#trouver-q"), liste = $("#trouver-liste"), etat = $("#trouver-etat"), actif = -1;
    var VIDES = "de du des un une le la les et est ma mon mes ne pas plus au aux qui en ai je il ma chez pour a l d j m n c s".split(" ");
    function simple(x) { return x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
    var metiers = $$("#services .tile").map(function (li) {
      return { li: li, nom: $("a", li).textContent, url: $("a", li).getAttribute("href"), bientot: li.classList.contains("tile-bientot"),
               exemples: $("p", li).textContent, mots: simple(li.dataset.mots).split(" ") };
    });
    function chercher() {
      var q = simple(champ.value).split(" ").filter(function (m) { return m && VIDES.indexOf(m) < 0; });
      return metiers.map(function (m) {
        var score = 0;
        q.forEach(function (x) {
          if (m.mots.indexOf(x) > -1) score += 3;
          else if (x.length > 1 && m.mots.some(function (y) { return y.indexOf(x) === 0 || (y.length > 3 && x.indexOf(y) === 0); })) score += 2;
        });
        return { m: m, score: score };
      }).filter(function (r) { return r.score; }).sort(function (a, b) { return b.score - a.score; })
        .filter(function (r, i, tous) { return r.score >= tous[0].score - 1; }).slice(0, 4).map(function (r) { return r.m; });
    }
    function fermer() { liste.hidden = true; actif = -1; champ.setAttribute("aria-expanded", "false"); champ.removeAttribute("aria-activedescendant"); }
    function viser(i) {
      var o = $$("[role=option]", liste);
      if (!o.length) return;
      actif = (i + o.length) % o.length;
      o.forEach(function (x, k) { x.setAttribute("aria-selected", k === actif); });
      champ.setAttribute("aria-activedescendant", o[actif].id);
    }
    function montrer() {
      liste.textContent = ""; actif = -1; champ.removeAttribute("aria-activedescendant");
      if (simple(champ.value).length < 2) { etat.textContent = ""; return fermer(); }
      var r = chercher();
      r.forEach(function (m, i) {
        var li = document.createElement("li"), a = document.createElement("a"), txt = document.createElement("span"), b = document.createElement("b"), s = document.createElement("small");
        li.id = "metier-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", "false");
        a.href = m.url; a.tabIndex = -1; b.textContent = m.nom; s.textContent = m.exemples;
        a.appendChild($("svg", m.li).cloneNode(true)); txt.appendChild(b);
        if (m.bientot) { var t = document.createElement("i"); t.className = "bientot"; t.textContent = "Bientôt"; txt.appendChild(t); }
        txt.appendChild(s); a.appendChild(txt); li.appendChild(a); liste.appendChild(li);
      });
      if (!r.length) {
        var vide = document.createElement("li"); vide.className = "trouver-vide"; vide.setAttribute("role", "option"); vide.setAttribute("aria-disabled", "true");
        vide.textContent = "Aucun métier trouvé avec ces mots. Essayez un mot plus simple, ou choisissez dans les services plus haut.";
        liste.appendChild(vide);
      }
      etat.textContent = r.length ? r.length + (r.length > 1 ? " métiers proposés : " : " métier proposé : ") + r.map(function (m) { return m.nom + (m.bientot ? ", bientôt disponible" : ""); }).join(", ") : vide.textContent;
      liste.hidden = false; champ.setAttribute("aria-expanded", "true");
    }
    champ.addEventListener("input", montrer);
    champ.addEventListener("focus", function () { if (liste.hidden) montrer(); });
    champ.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (liste.hidden) montrer(); viser(e.key === "ArrowDown" ? actif + 1 : actif < 0 ? -1 : actif - 1); }
      else if (e.key === "Escape") fermer();
    });
    form.addEventListener("focusout", function (e) { if (!e.relatedTarget || !form.contains(e.relatedTarget)) fermer(); });
    liste.addEventListener("pointerdown", function (e) { e.preventDefault(); }); // garde la liste ouverte jusqu'au clic
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var l = $$("a", liste)[Math.max(0, actif)];
      if (l) location.href = l.href; else montrer();
    });
    $$(".trouver-idees button", form).forEach(function (b) {
      b.addEventListener("click", function () { champ.value = b.textContent; champ.focus(); montrer(); });
    });
  })();

  /* ---------- Carte : le plan sort du pin, puis un repère tombe sur un quartier à la fois ---------- */
  (function () {
    var RYTHME = 2000, DEPART = 1000; // un quartier toutes les 2 s ; le repère part 1 s après le curseur
    var carte = $("#carte"), plan = $("#plan"), liste = $("#lieux"), repere = $("#repere"), bulle = $("#bulle"), bouton = $("#plan-pause");
    var lieux = $$(".lieu", liste).map(function (li) { return { li: li, nom: $("span", li).textContent, x: parseFloat(li.style.left), y: parseFloat(li.style.top) }; });
    var actif = -1, auto = !CALME, visible = false, minuteur = 0, sortie = 0;

    function montrer(i) {
      clearTimeout(sortie);
      if (i === actif) return;
      cacher();
      actif = i;
      var l = lieux[i], L = plan.clientWidth, H = plan.clientHeight, x = l.x / 100 * L, y = l.y / 100 * H;
      l.li.classList.add("actif"); l.li.setAttribute("aria-selected", "true"); liste.setAttribute("aria-activedescendant", l.li.id);
      repere.style.left = l.x + "%"; repere.style.top = l.y + "%"; repere.hidden = false;
      $("b", bulle).textContent = l.nom; bulle.hidden = false;
      // Bulle sous le point, toujours entière dans la carte ; à côté du point si la place manque en bas
      var bas = y + 14 + bulle.offsetHeight < H - 8, g = bas ? x - bulle.offsetWidth / 2 : x + 20;
      bulle.style.left = Math.max(8, Math.min(L - bulle.offsetWidth - 8, g)) + "px";
      bulle.style.top = (bas ? y + 14 : y - bulle.offsetHeight / 2) + "px";
      // Un nom à moitié caché par la bulle ou le pin s'efface en entier
      var b = bulle.getBoundingClientRect(), p = plan.getBoundingClientRect(), px = p.left + plan.clientLeft + x, py = p.top + plan.clientTop + y;
      var gene = [b, { left: px - 18, right: px + 18, top: py - 44, bottom: py }];
      lieux.map(function (o) {
        var r = $("span", o.li).getBoundingClientRect();
        return r.width > 0 && gene.some(function (g) { return r.left < g.right + 2 && r.right > g.left - 2 && r.top < g.bottom && r.bottom > g.top; });
      }).forEach(function (cache, n) { lieux[n].li.classList.toggle("couvert", cache); });
    }
    function cacher() {
      if (actif < 0) return;
      lieux[actif].li.classList.remove("actif"); lieux[actif].li.setAttribute("aria-selected", "false"); liste.removeAttribute("aria-activedescendant");
      lieux.forEach(function (o) { o.li.classList.remove("couvert"); });
      actif = -1; repere.hidden = bulle.hidden = true;
      void repere.offsetWidth; // relance la chute au prochain quartier
    }
    function partir() { clearTimeout(sortie); sortie = setTimeout(cacher, DEPART); }
    function hasard() { var i; do i = Math.floor(Math.random() * lieux.length); while (i === actif); montrer(i); }
    function regler() {
      clearInterval(minuteur); minuteur = 0;
      icone(bouton, auto, "la carte");
      if (auto && visible && !document.hidden) { hasard(); minuteur = setInterval(hasard, RYTHME); }
    }
    function arreter() { if (auto) { auto = false; regler(); } }

    // Curseur ou doigt : le quartier le plus proche répond, même quand les points sont serrés
    function viser(e) {
      if (e.target.closest("a, button")) return;
      arreter();
      var b = plan.getBoundingClientRect(), portee = e.pointerType === "mouse" ? 30 : 48, mieux = -1;
      lieux.forEach(function (l, i) {
        var d = Math.hypot(b.left + l.x / 100 * b.width - e.clientX, b.top + l.y / 100 * b.height - e.clientY);
        if (d < portee) { portee = d; mieux = i; }
      });
      if (mieux > -1) montrer(mieux); else if (actif > -1) partir();
    }
    plan.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") viser(e); });
    plan.addEventListener("pointerdown", viser);
    plan.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !auto) partir(); });
    liste.addEventListener("focus", function () { if (liste.matches(":focus-visible")) { arreter(); montrer(0); } });
    liste.addEventListener("blur", function () { if (!auto) partir(); });
    liste.addEventListener("keydown", function (e) {
      var n = lieux.length, i = { ArrowRight: actif + 1, ArrowDown: actif + 1, ArrowLeft: actif - 1, ArrowUp: actif - 1, Home: 0, End: n - 1 }[e.key];
      if (i === undefined) return;
      e.preventDefault(); arreter(); montrer((i + n) % n);
    });
    bouton.addEventListener("click", function () { auto = !auto; regler(); if (!auto) partir(); });
    document.addEventListener("visibilitychange", regler);
    if (CALME) return;
    bouton.hidden = false; icone(bouton, true, "la carte");
    suivre(plan, .4, function (v) { if (v !== visible) { visible = v; regler(); } });
    if (!IO) return;
    carte.classList.add("fermee");
    // Le Maroc ou le plan : le premier des deux à l'écran suffit
    [".maroc", ".zoom"].forEach(function (s) { fixnowArrivee($(s, carte), .3, function () { carte.classList.remove("fermee"); }); });
  })();
})();
