/* Page prestataires : simulateur de gains, écran « Revenus » et réseau des métiers.
   Sans JavaScript ou avec les animations réduites, tout est affiché à sa place, sans mouvement. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches, observe = "IntersectionObserver" in window;

  /* Simulateur : calcul dans gains.js */
  (function () {
    var form = $("#simu"), prix = $("#s-prix"), nombre = $("#s-nombre"), dh = fixnowDH;
    function calculer() {
      var p = +prix.value, n = +nombre.value, g = fixnowGains(p, n, +form.dataset.commission, +form.dataset.credit);
      $("#s-prix-vu").textContent = p + "\u00a0DH";
      $("#s-vu").textContent = n;
      prix.setAttribute("aria-valuetext", p + " DH");
      prix.style.setProperty("--p", (p - prix.min) / (prix.max - prix.min) * 100 + "%");
      nombre.style.setProperty("--p", (n - 1) / 19 * 100 + "%");
      $("#r-premier").textContent = dh(g.premier);
      $("#r-net").textContent = dh(g.net);
      $("#r-brut").textContent = dh(g.brut);
      $("#r-com").textContent = dh(g.commission);
      $("#r-reste").textContent = dh(g.reste);
      // « Vous gardez tout » : seulement quand le crédit paie toute la commission du mois
      $("#r-credit-tout").hidden = g.reste > 0;
      $("#r-credit-partie").hidden = !g.reste;
    }
    form.addEventListener("input", calculer);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    calculer();
  })();

  /* Revenus : à l'arrivée, les barres montent, le montant défile, puis le ticket et sa ligne apparaissent. Une seule fois.
     Le premier des deux à l'écran, téléphone ou ticket, suffit (arrivée : fixnowArrivee, dans refonte.js). */
  (function () {
    var bloc = $("#revenus"), compte = $("[data-compte]", bloc);

    /* Relief : le téléphone et le ticket flottent, décalés, et suivent le curseur. Le ticket, devant, bouge un peu plus.
       La ligne jaune est retracée à chaque image, entre la barre « Sem. 4 » et le ticket. Ses deux bouts sont calculés avec les mêmes
       transformations que le CSS (.outil-tel .tel, .papier-bloc) : rien n'est mesuré pendant le mouvement. */
    var fil = $(".fil", bloc), cote = matchMedia("(min-width: 1440px)"), doigt = !matchMedia("(hover: hover) and (pointer: fine)").matches;
    var scene = $(".outil-tel", bloc), tel = $(".tel", scene), feuille = $(".billet", bloc), semaine = $(".r-barres span:last-child", bloc), M = null, entree = 0;
    var P = { d: [0, 0, 1], a: 0, f: 0 }, Q = { d: [0, 0, 1], a: 0, f: 0 }, tourner = fixnowTourner;
    // Les places de repos, à l'arrivée et quand la mise en page change. Les deux points partent du centre de leur objet.
    function mesurer() {
      M = null;
      if (getComputedStyle(fil).display === "none") return;
      var v = bloc.getBoundingClientRect(), s = getComputedStyle(feuille), i = getComputedStyle($("i", semaine)), avant = tel.style.transform;
      tel.style.transform = "none";
      var t = tel.getBoundingClientRect(), b = semaine.getBoundingClientRect(), bas = b.top + parseFloat(getComputedStyle(semaine).gridTemplateRows);
      tel.style.transform = avant;
      var l = parseFloat(s.width), h = parseFloat(s.height);
      M = {
        tel: [t.left - v.left + t.width / 2, t.top - v.top + t.height / 2], loin: parseFloat(getComputedStyle(scene).perspective),
        p: [b.left + b.width / 2 + parseFloat(i.width) / 2 - t.left - t.width / 2, bas - parseFloat(i.height) * .62 - t.top - t.height / 2, 0],
        billet: [parseFloat(s.left) + l / 2, parseFloat(s.top) + h / 2], recul: parseFloat(s.perspective),
        q: [parseFloat(s.getPropertyValue("--ax")) - l / 2, parseFloat(s.getPropertyValue("--ay")) - h / 2, 0], pente: parseFloat(s.getPropertyValue("--pente")),
        g: $(cote.matches ? ".fil-cote" : ".fil-coin", fil)
      };
      M.chemin = $("path", M.g); M.rond = $("circle", M.g);
    }
    function tracer() {
      if (!M) return;
      var p = tourner(tourner(tourner(M.p, 0, 1, 0, 9 * P.d[2]), 1, 0, 0, 2 * P.d[2]), -P.d[1], P.d[0], 0, P.a), k = M.loin / (M.loin - p[2]);
      var x = M.tel[0] + p[0] * k, y = M.tel[1] + (p[1] + P.f) * k, d;
      var q = tourner(tourner(M.q, 0, 0, 1, M.pente), -Q.d[1], Q.d[0], 0, Q.a);
      k = M.recul / (M.recul - q[2]);
      q = [(q[0] + Q.d[0] * 10) * k, (q[1] + Q.d[1] * 7 + Q.f) * k, 0];
      // Pendant l'arrivée du ticket (translate(50px, 40px) rotate(6deg) dans le CSS), le bout de la ligne arrive avec lui
      if (entree && feuille.getAnimations) {
        var a = feuille.getAnimations().filter(function (a) { return a.transitionProperty === "transform"; })[0], r = a && a.effect.getComputedTiming().progress;
        if (r == null) entree = 0; else { q = tourner(q, 0, 0, 1, 6 * (1 - r)); q[0] += 50 * (1 - r); q[1] += 40 * (1 - r); }
      }
      var X = M.billet[0] + q[0], Y = M.billet[1] + q[1];
      if (cote.matches) {
        var c = x + (X - x) * .42, l = Math.min(Math.abs(Y - y), X - c - 14); // un coude à 45 degrés
        d = [x, y, "H", c, "L", c + l, Y, "H", X];
      } else d = [x, y, "H", X - 26, "L", X, y + 26, "V", Y];
      M.chemin.setAttribute("d", "M" + d.map(function (n) { return n.toFixed ? n.toFixed(2) : n; }).join(" "));
      M.rond.setAttribute("cx", x.toFixed(2)); M.rond.setAttribute("cy", y.toFixed(2));
    }
    // Un seul tracé par image : après le ticket, ou après le téléphone si le ticket est hors écran
    function garder(o) { return function (d, a, f) { o.d = d; o.a = a; o.f = f; if (o === Q || !feuille.classList.contains("vue")) tracer(); }; }
    fixnowRelief(scene, { angle: 16, hote: bloc, onde: { haut: doigt ? 2 : 5, duree: 7 }, rendu: garder(P) });
    fixnowRelief(feuille, { angle: 17, hote: bloc, onde: { haut: doigt ? 2.5 : 8, duree: 5.6, phase: .4 }, rendu: garder(Q) });
    fixnowMesurer(function () { mesurer(); tracer(); });

    if (calme || !observe) return;
    var texte = compte.textContent, fin = +texte.replace(/\D/g, "");
    bloc.classList.add("attente", "sans-ticket");
    compte.textContent = "0";
    var billet = $(".billet", bloc), parti = false;
    function ticket() { bloc.classList.remove("sans-ticket"); }
    function glisser() { bloc.classList.add("ticket-joue"); ticket(); entree = 1; }
    function jouer() {
      if (parti) return;
      parti = true;
      var debut = 0;
      bloc.classList.add("joue");
      bloc.classList.remove("attente");
      setTimeout(glisser, 1250);
      requestAnimationFrame(function tour(m) {
        debut = debut || m;
        var t = Math.min(1, (m - debut) / 1300);
        compte.textContent = t < 1 ? fixnowDH(Math.round(fin * (1 - Math.pow(1 - t, 3)))) : texte;
        if (t < 1) requestAnimationFrame(tour);
      });
    }
    fixnowArrivee($(".tel", bloc), .4, jouer, function () {
      if (!parti) { parti = true; compte.textContent = texte; bloc.classList.remove("attente"); }
      ticket();
    });
    // Sous le téléphone (mobile), le ticket arrive sans attendre les barres ; à côté, il les fait partir
    fixnowArrivee(billet, .05, function () { if (getComputedStyle(billet).position === "absolute") jouer(); else glisser(); }, ticket);
  })();

  /* Métiers : ils sortent du logo, puis suivent un peu le curseur. Des rues les relient au logo ; celle du métier choisi s'allume. */
  (function () {
    var zone = $("#reseau"), plan = $(".rues", zone), coeur = $(".coeur", zone), NS = "http://www.w3.org/2000/svg";
    var ici = [0, 0, 1], image = 0, // place du curseur autour du logo (fixnowRelief, refonte.js)
      depart = 0, entree = calme || !observe ? 1 : 0, C, choisi = null, doigt = false;
    var noeuds = [].slice.call(zone.querySelectorAll(".noeud")).map(function (li, i) {
      var g = document.createElementNS(NS, "g"), traits = [0, 1, 2].map(function (k) {
        var t = document.createElementNS(NS, "path");
        t.setAttribute("class", ["ruelle", "rue", "rue-axe"][k]);
        return g.appendChild(t);
      });
      plan.appendChild(g);
      return { li: li, a: $("a", li), g: g, traits: traits, d: +li.dataset.profondeur, retard: i * 55, sens: i % 2 ? 1 : -1 };
    });
    function mesurer() {
      var b = zone.getBoundingClientRect(), c = coeur.getBoundingClientRect();
      C = [c.left - b.left + c.width / 2, c.top - b.top + c.height / 2];
      plan.setAttribute("viewBox", "0 0 " + b.width + " " + b.height);
      // Places de repos : sans le déplacement en cours
      noeuds.forEach(function (n) { n.li.style.transform = ""; });
      noeuds.forEach(function (n) {
        var r = $(".noeud-icone", n.li).getBoundingClientRect();
        n.x = r.left - b.left + r.width / 2; n.y = r.top - b.top + r.height / 2;
      });
    }
    function dessiner() {
      noeuds.forEach(function (n) {
        var t = entree >= 1 ? 1 : Math.max(0, Math.min(1, (entree * 1500 - n.retard) / 850)), e = 1 - Math.pow(1 - t, 3);
        var dx = (C[0] - n.x) * (1 - e) - ici[0] * 20 * n.d, dy = (C[1] - n.y) * (1 - e) - ici[1] * 14 * n.d;
        n.li.style.transform = e < 1 || dx || dy ? "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + (.3 + .7 * e).toFixed(3) + ")" : "";
        n.li.style.opacity = e < 1 ? Math.min(1, t * 2.5) : "";
        // La rue : deux coudes, comme sur le plan, et une ruelle qui part du premier
        var X = n.x + dx - C[0], Y = n.y + dy - C[1], r = Math.max(22, Math.hypot(X, Y) * .13) * n.sens * e;
        var L = Math.hypot(X, Y) || 1, nx = -Y / L * r, ny = X / L * r;
        var a = [C[0] + X * .46 + nx, C[1] + Y * .46 + ny], b = [C[0] + X * .72 + nx * .8, C[1] + Y * .72 + ny * .8];
        var rue = "M" + C + "L" + a + "L" + b + "L" + (C[0] + X) + "," + (C[1] + Y);
        n.traits[1].setAttribute("d", rue); n.traits[2].setAttribute("d", rue);
        n.traits[0].setAttribute("d", "M" + a + "l" + nx * 1.3 + "," + ny * 1.3 + "l" + (X / L * 26 * e) + "," + (Y / L * 26 * e) + "M" + b + "l" + -nx * .9 + "," + -ny * .9);
      });
    }
    // Sortie des métiers, une seule fois
    function tour(m) {
      image = 0;
      entree = Math.min(1, (m - depart) / 1500);
      dessiner();
      if (entree < 1) lancer();
    }
    function lancer() { if (!image) image = requestAnimationFrame(tour); }
    function choisir(n) {
      if (choisi === n) return;
      if (choisi) { choisi.li.classList.remove("choisi"); choisi.g.classList.remove("choisie"); }
      choisi = n;
      zone.classList.toggle("actif", !!n);
      if (n) { n.li.classList.add("choisi"); n.g.classList.add("choisie"); plan.appendChild(n.g); }
    }
    noeuds.forEach(function (n) {
      n.a.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") choisir(n); });
      n.a.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch" && choisi === n) choisir(null); });
      n.a.addEventListener("focus", function () { if (!doigt) choisir(n); });
      n.a.addEventListener("blur", function () { if (choisi === n) choisir(null); });
      // Au doigt : la première touche montre les besoins, la deuxième ouvre la page
      n.a.addEventListener("click", function (e) { if (doigt && choisi !== n) { e.preventDefault(); choisir(n); } });
    });
    document.addEventListener("pointerdown", function (e) { doigt = e.pointerType === "touch"; if (doigt && choisi && !choisi.a.contains(e.target)) choisir(null); });
    document.addEventListener("keydown", function (e) { doigt = false; if (e.key === "Escape") choisir(null); });
    // Le logo se tourne vers le curseur, de 32 degrés au plus ; les métiers glissent un peu, selon leur profondeur
    fixnowRelief(coeur, { angle: 32, cible: zone, vu: zone, doux: false, rendu: function (v) { ici = v; if (entree >= 1) dessiner(); } });
    function placer() { mesurer(); dessiner(); }
    if ("ResizeObserver" in window) new ResizeObserver(placer).observe(zone); else addEventListener("resize", placer);
    placer();
    if (entree < 1) fixnowArrivee(zone, .3, function () { depart = performance.now(); lancer(); }, function () { entree = 1; dessiner(); });
  })();
})();
