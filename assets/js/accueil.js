/* Accueil : maquette du haut de page, recherche de métier, démo, sécurité, gains, carte. Les téléphones 3D sont dans trio.js.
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
    bouton.setAttribute("aria-label", fixnowT(marche ? "Mettre " + quoi + " en pause" : "Lire " + quoi));
  }

  /* ---------- Relief : le téléphone du haut de page et celui de la démo suivent le curseur dans toute leur section ---------- */
  fixnowRelief($("#vedette"), { angle: 22, doux: false });

  // Lien vers une section : toute la page est dessinée d'abord (content-visibility, accueil.css), pour une arrivée exacte
  (function () {
    var page = $("main.accueil");
    function dessiner() { page.classList.add("entier"); }
    if (location.hash.length > 1) dessiner();
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href^="#"], a[href^="' + location.pathname + '#"]')) dessiner(); }, true);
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
    // Jamais si le visiteur réduit les animations, économise ses données ou a un réseau lent (2G, 3G) : l'image fixe reste. Réseau inconnu (Safari) : la vidéo est gardée.
    // Deux fichiers pour la même vidéo : AV1, plus léger, si le navigateur sait le lire ; sinon, ou en cas d'erreur, le MP4 H.264. Hors écran, elle est en pause.
    var carte = $("#hero-map"), jouer = null, reseau = navigator.connection || {};
    if (!CALME && IO && !reseau.saveData && !/2g|3g/.test(reseau.effectiveType || "")) {
      var source = carte.canPlayType('video/mp4; codecs="av01.0.04M.08"') === "probably" ? carte.dataset.av1 : carte.dataset.src;
      carte.addEventListener("error", function () {
        if (source === carte.dataset.src) return;
        source = carte.src = carte.dataset.src;
        if (!arrete) jouer();
      });
      jouer = function () { var p = carte.play(); if (p && p.catch) p.catch(function () {}); };
      var suivreCarte = function () {
        suivre(carte, .1, function (vue) {
          if (!vue) { if (carte.src) carte.pause(); return; }
          if (arrete) return;
          if (!carte.src) carte.src = source;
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
      echange = setTimeout(function () { bouton.textContent = fixnowT("Rechercher") + " " + cartes[actif].dataset.pro; bouton.classList.remove("is-swapping"); }, 180);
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
      pause.setAttribute("aria-label", fixnowT(arrete ? "Relancer le téléphone" : "Mettre le téléphone en pause"));
      if (arrete) carte.pause(); else if (jouer) { if (!carte.src) carte.src = source; jouer(); }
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
      section.classList.toggle("en-pause", pause); bouton.setAttribute("aria-label", fixnowT(pause ? "Relancer les icônes" : "Mettre les icônes en pause"));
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
      etat.textContent = fixnowT("Étape [n] sur 3 affichée").replace("[n]", i + 1);
    }
    if (CALME) { t = COMPLET[1]; dessiner(); return; } // pas de boucle : un clic montre l'image fixe de l'étape
    bouton.addEventListener("click", function () {
      pause = !pause; manuel = true;
      demo.classList.toggle("en-pause", pause); bouton.setAttribute("aria-label", fixnowT(pause ? "Relancer la démo" : "Mettre la démo en pause"));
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
    var VIDES = (FIXNOW_TEXTES.vides || "de du des un une le la les et est ma mon mes ne pas plus au aux qui en ai je il ma chez pour a l d j m n c s").split(" "), simple = fixnowSimple;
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
        if (m.bientot) { var t = document.createElement("i"); t.className = "bientot"; t.textContent = fixnowT("Bientôt"); txt.appendChild(t); }
        txt.appendChild(s); a.appendChild(txt); li.appendChild(a); liste.appendChild(li);
      });
      if (!r.length) {
        var vide = document.createElement("li"); vide.className = "trouver-vide"; vide.setAttribute("role", "option"); vide.setAttribute("aria-disabled", "true");
        vide.textContent = fixnowT("Aucun métier trouvé avec ces mots. Essayez un mot plus simple, ou choisissez dans les services plus haut.");
        liste.appendChild(vide);
      }
      etat.textContent = r.length ? fixnowT(r.length > 1 ? "[n] métiers proposés : " : "[n] métier proposé : ").replace("[n]", r.length) + r.map(function (m) { return m.nom + (m.bientot ? fixnowT(", bientôt disponible") : ""); }).join(fixnowT(", ")) : vide.textContent;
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

  /* ---------- Sécurité : la porte. Il sonne, on regarde, on vérifie, c'est bon. Une boucle de 9 s, à l'horloge de fixnowRelief (refonte.js) ----------
     Les lignes sont retracées à chaque image, du judas aux cartes : leurs bouts sont calculés avec les transformations du CSS (.porte-bloc, .battant), rien n'est mesuré. */
  (function () {
    var BOUCLE = 9, SONNE = .4, OEIL = 1.8, LUMIERE = [2.9, 3.65, 4.4, 5.15], TRAJET = .75, VERIFIE = 6.1, OUVRE = 6.35, FERME = 8, FIN = 8.15, ANGLE = 23;
    var schema = $("#schema"), porte = $("#porte"), battant = $(".battant", porte), judas = $(".judas", porte), cartes = $$(".protections li", schema);
    var large = matchMedia("(min-width: 700px)"), NS = "http://www.w3.org/2000/svg", M = null, debut = null, etat = {};
    if (CALME || !IO) return;
    function creer(nom, classe, parent) { var e = document.createElementNS(NS, nom); e.setAttribute("class", classe); return parent.appendChild(e); }
    var plan = creer("svg", "liens", schema);
    plan.setAttribute("aria-hidden", "true");
    schema.insertBefore(plan, $(".protections", schema));
    var liens = cartes.map(function (c, i) {
      var g = creer("g", "lien", plan), l = { g: g };
      ["lueur-ligne", "base", "plein", "eclat-halo", "eclat"].forEach(function (n) { (l[n] = creer("path", n, g)).setAttribute("pathLength", "1"); });
      l.plein.style.strokeDasharray = "1 2";
      c.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") g.classList.add("vif"); });
      c.addEventListener("pointerleave", function () { g.classList.remove("vif"); });
      return l;
    });
    function mesurer() {
      var s = fixnowPlace(schema), p = fixnowPlace(porte), w = battant.offsetWidth, b = (p.l - w) / 2, h = battant.offsetHeight;
      M = { w: w, cx: p.x - s.x + p.l / 2, cy: p.y - s.y + p.h / 2, loin: w * 5.6, L: p.l / 2, gond: b - p.l / 2, droite: b + w - p.l / 2,
            rayon: judas.offsetWidth / 2 + w * .011, jx: 0, jy: b + h * .28 - p.h / 2, rail: b + h * .565 - p.h / 2,
            cartes: cartes.map(function (c) { var r = fixnowPlace(c); return { x: r.x - s.x, y: r.y - s.y, l: r.l, h: r.h }; }) };
    }
    // Un point de la porte (depuis son centre), à l'écran. battant : il tourne avec lui, de « o » degrés.
    function voir(x, y, z, ici, a, o) {
      var p = [x, y, z];
      if (o !== undefined) { p = fixnowTourner([x - M.gond, y, z], 0, 1, 0, o); p[0] += M.gond; p[2] -= M.w * .03; }
      p = fixnowTourner(fixnowTourner(fixnowTourner(p, 0, 1, 0, 13 * ici[2]), 1, 0, 0, 3 * ici[2]), -ici[1], ici[0], 0, a);
      var k = M.loin / (M.loin - p[2]);
      return [M.cx + p[0] * k, M.cy + p[1] * k];
    }
    // De la porte à la carte : à plat, une diagonale à 45 degrés, à plat
    function rejoindre(d, p, x, y) {
      var sx = x > p[0] ? 1 : -1, sy = y > p[1] ? 1 : -1, dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]);
      if (dy < dx * .7) { var a = (dx - dy) * .45; d.push([p[0] + sx * a, p[1]], [p[0] + sx * (a + dy), y]); }
      else { var r = dx * .3, m = p[0] + sx * (dx * .2 + r); d.push([p[0] + sx * dx * .2, p[1]], [m, p[1] + sy * r], [m, y - sy * r], [m + sx * r, y]); }
      d.push([x, y]);
    }
    function tracer(ici, a, o, flotte) {
      cartes.forEach(function (c, i) {
        var s = (i % 2 ? 1 : -1) * fixnowSens, bas = i > 1, r = M.cartes[i], y = r.y + flotte[i], d, z = M.w * .045, q, p;
        if (large.matches) {
          if (bas) { q = M.rail; d = [voir(0, M.jy + M.rayon, z, ici, a, o), voir(0, q, 0, ici, a, o)]; }
          else { q = M.jy; d = [voir(s * M.rayon, q, z, ici, a, o)]; }
          d.push(voir(s > 0 ? M.droite : M.gond, q, 0, ici, a, o)); d.push(p = voir(s * M.L, q, 0, ici, a));
          rejoindre(d, p, s < 0 ? r.x + r.l - 14 : r.x + 14, y + r.h / 2);
        } else {
          // Mobile : la première rangée par le haut, la deuxième par l'extérieur, sans croiser un texte
          var angle = bas ? .5 : 0, x = bas ? (s < 0 ? r.x - 9 : r.x + r.l + 9) : r.x + r.l / 2 + s * r.l * .22, k = bas ? 26 : 14;
          q = M.jy + M.rayon * Math.sin(angle);
          d = [voir(s * M.rayon * Math.cos(angle), q, z, ici, a, o), voir(s > 0 ? M.droite : M.gond, q, 0, ici, a, o), p = voir(s * M.L, q, 0, ici, a)];
          d.push([x - s * k, p[1]], [x, p[1] + k]);
          if (bas) d.push([x, y + r.h / 2], [x - s * 20, y + r.h / 2]); else d.push([x, y + 14]);
        }
        d = "M" + d.map(function (n) { return n[0].toFixed(1) + " " + n[1].toFixed(1); }).join("L");
        for (var n in liens[i]) if (n !== "g") liens[i][n].setAttribute("d", d);
      });
    }
    function doux(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
    function classe(el, nom, oui, cle) { if (etat[cle] !== oui) { etat[cle] = oui; el.classList.toggle(nom, oui); } }
    function rendu(ici, a, f, temps) {
      if (!M) return;
      if (debut === null && pret) debut = temps;
      var t = debut === null ? 0 : (temps - debut) % BOUCLE;
      var o = ANGLE * (doux((t - OUVRE) / 1.1) - doux((t - FERME) / .9));
      battant.style.setProperty("--o", o.toFixed(2) + "deg");
      classe(porte, "entrouverte", o > .05, "jour");
      classe(schema, "m-sonne", t > SONNE && t < OEIL, "sonne");
      classe(schema, "m-oeil", t > OEIL && t < FIN + .15, "oeil");
      classe(schema, "m-verifie", t > VERIFIE && t < FIN, "verifie");
      classe(schema, "m-ouvre", t > OUVRE + .15 && t < FERME, "ouvre");
      // Les cartes flottent un peu, chacune à son rythme ; la ligne suit
      var flotte = cartes.map(function (c, i) {
        var y = 3.5 * Math.min(1, temps / 2) * Math.sin((temps / (5.2 + i * .45) + i * .3) * 2 * Math.PI), u = (t - LUMIERE[i]) / TRAJET, l = liens[i], court = u > 0 && u < 1;
        c.style.transform = "translateY(" + y.toFixed(2) + "px)";
        classe(c, "allume", u > .92 && t < FIN, "c" + i);
        // La lumière part du judas ; derrière elle, la ligne reste allumée
        var v = 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 1.6);
        l.eclat.style.opacity = court ? 1 : 0; l["eclat-halo"].style.opacity = court ? .38 : 0;
        l.eclat.style.strokeDashoffset = l["eclat-halo"].style.strokeDashoffset = (-v * .9).toFixed(3);
        l.plein.style.strokeDashoffset = (1 - v).toFixed(3);
        l.plein.style.opacity = u > 0 ? (1 - doux((t - FIN) / .6)).toFixed(2) : 0;
        return y;
      });
      tracer(ici, a, o, flotte);
    }
    var pret = false;
    schema.classList.add("vivante");
    fixnowMesurer(function () { mesurer(); tracer([0, 0, 1], 0, 0, [0, 0, 0, 0]); });
    fixnowArrivee(porte, .45, function () { pret = true; });
    fixnowRelief(porte, { angle: 20, onde: { haut: 0, duree: 6 }, hote: schema, quoi: "la scène", rendu: rendu });
  })();

  /* ---------- Gains d'un prestataire : calcul dans gains.js, commun avec /prestataires/ ---------- */
  (function () {
    var form = $("#gains"), prix = $("#g-prix"), nombre = $("#g-nombre");
    if (!window.fixnowGains) return; // gains.js n'a pas chargé : l'exemple reste affiché
    function calculer() {
      var g = fixnowGains(+prix.value, +nombre.value, +form.dataset.commission);
      $("#g-prix-vu").textContent = prix.value; prix.setAttribute("aria-valuetext", prix.value + " " + fixnowT("DH"));
      $("#g-nombre-vu").textContent = nombre.value;
      [prix, nombre].forEach(function (c) { c.style.setProperty("--p", (c.value - c.min) / (c.max - c.min) * 100 + "%"); });
      $("#g-net").textContent = $("#g-net-barre").textContent = fixnowDH(g.net);
    }
    form.addEventListener("input", calculer);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    calculer();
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
      var n = lieux.length, i = { ArrowRight: actif + 1, ArrowDown: actif + 1, ArrowLeft: actif - 1, ArrowUp: actif - 1, Home: 0, End: n - 1 }[fixnowFleche(e.key)];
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
