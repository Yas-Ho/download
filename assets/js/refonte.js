/* Recherche : texte sans accents ni majuscules, mots séparés par un espace. Arabe : sans voyelles, une seule forme pour les lettres proches, sans article (sauf « الغاء », où ال fait partie du mot). */
function fixnowSimple(x) {
  return x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "").replace(/\u0629/g, "\u0647").replace(/\u0649/g, "\u064a")
    .replace(/[^a-z0-9\u0621-\u064a]+/g, " ").replace(/(^| )(?:[\u0648\u0628\u0643\u0641]?\u0627\u0644|\u0644\u0644)(?=[\u0621-\u064a]{3})(?!\u063a(?:\u0627\u0621|\u064a(?:\u062a)?(?: |$)))/g, "$1").trim();
}
/* Pages de droite à gauche (arabe) : 1 dans le sens de la lecture vers la droite, -1 vers la gauche. Flèches du clavier : « suivant » est du côté de la fin de ligne. */
var fixnowSens = document.documentElement.dir === "rtl" ? -1 : 1;
function fixnowFleche(touche) { return fixnowSens > 0 ? touche : { ArrowLeft: "ArrowRight", ArrowRight: "ArrowLeft" }[touche] || touche; }

/* Arrivée à l'écran, une seule fois. jouer : l'animation ; montrer : l'état final, sans attendre (par défaut, jouer).
   - la part voulue (seuil, de 0 à 1) est visible : jouer
   - l'élément est arrivé par le haut (page remontée, saut, rechargement plus bas) : montrer
   - il reste un peu visible sans atteindre le seuil : jouer après une courte pause
   Ainsi rien ne reste caché à l'écran, quels que soient le sens et la vitesse du défilement. */
function fixnowArrivee(el, seuil, jouer, montrer) {
  var fini = false, pause = 0, o;
  function finir(f) { if (fini) return; fini = true; clearTimeout(pause); if (o) o.disconnect(); f(); }
  if (!("IntersectionObserver" in window)) return finir(montrer || jouer);
  o = new IntersectionObserver(function (e) {
    e = e[e.length - 1];
    if (e.isIntersecting && e.intersectionRatio >= seuil) finir(jouer);
    else if (e.boundingClientRect.top < 0) finir(montrer || jouer);
    else if (!e.isIntersecting) { clearTimeout(pause); pause = 0; }
    else if (!pause) pause = setTimeout(function () { finir(jouer); }, 500);
  }, { threshold: [0, seuil] });
  o.observe(el);
}

/* Mesures partagées : f lit les positions tout de suite, puis seulement quand la mise en page change (taille, polices, images).
   Rien n'est mesuré pendant les mouvements. Les positions sont dans la page, sans les déplacements en cours. */
var fixnowMesurer = (function () {
  var liste = [], image = 0;
  function tout() { image = 0; liste.forEach(function (f) { f(); }); }
  function demander() { if (!image) image = requestAnimationFrame(tout); }
  addEventListener("resize", tout); addEventListener("load", demander);
  if (document.fonts) document.fonts.ready.then(demander);
  if ("ResizeObserver" in window) new ResizeObserver(demander).observe(document.body);
  return function (f) { liste.push(f); f(); };
})();
function fixnowPlace(el) {
  var x = 0, y = 0, e = el;
  while (e) { x += e.offsetLeft + (e === el ? 0 : e.clientLeft); y += e.offsetTop + (e === el ? 0 : e.clientTop); e = e.offsetParent; }
  return { x: x, y: y, l: el.offsetWidth, h: el.offsetHeight };
}

/* Tourne le point p de « a » degrés autour de l'axe (x, y, z), comme rotate3d en CSS : pour suivre un point d'un objet 3D sans le mesurer. */
function fixnowTourner(p, x, y, z, a) {
  var n = Math.hypot(x, y, z);
  if (!n || !a) return p;
  x /= n; y /= n; z /= n; a *= Math.PI / 180;
  var c = Math.cos(a), s = Math.sin(a), k = (x * p[0] + y * p[1] + z * p[2]) * (1 - c);
  return [p[0] * c + (y * p[2] - z * p[1]) * s + x * k, p[1] * c + (z * p[0] - x * p[2]) * s + y * k, p[2] * c + (x * p[1] - y * p[0]) * s + z * k];
}

/* Relief : un seul système pour tous les éléments 3D du site (téléphones, logo, bouclier, point d'interrogation, bulles, tickets).
   Un élément suit le curseur dès qu'il est dans sa section, sur toute la largeur de l'écran. Quand le curseur sort, il revient lentement.
   Une seule boucle, qui ne calcule que les éléments visibles et s'arrête quand plus rien ne bouge.
   fixnowRelief(el, options) :
   - --tx et --ty : place du curseur autour du centre, de -1 à 1. 0 sur l'élément, 1 au bord de l'écran, régulier entre les deux (.7 au plus en hauteur)
   - angle : inclinaison au bord de l'écran, en degrés, dans --a
   - --r : 1 au repos, 0 quand le curseur est suivi. La pose de repos du CSS est multipliée par --r : elle ne s'ajoute pas au suivi
   - cible : l'élément qui sert de centre ; doux : au doigt, léger flottement CSS (classe flotte), oui par défaut
   - onde : flottement continu, en px dans --f : { haut, duree en s, phase de 0 à 1 }, avec la souris comme au doigt
   - hote : où poser l'icône pause du flottement ; false si une icône pause existe déjà à côté
   - quoi : ce que l'icône met en pause, pour son étiquette (« le flottement » par défaut)
   - vu : l'élément qui doit être à l'écran pour que le mouvement tourne (el par défaut)
   - rendu : appelé après chaque image, avec les valeurs [x, y, repos], l'angle en degrés, le flottement en px et l'horloge du mouvement en s (arrêtée en pause et hors écran)
   Au doigt : pas de suivi. Animations réduites : ni suivi ni flottement. */
var fixnowRelief = (function () {
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches, curseur = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var liste = [], image = 0, avant = 0, X = 0, Y = 0, L = 0, H = 0, defile = 0, present = false;
  function borne(v) { return Math.max(-1, Math.min(1, v)); }
  // Où regarder : vers le curseur s'il est dans la section, sinon droit devant
  function viser(o) {
    var s = o.zone, b = o.centre, haut = Y + defile;
    o.dedans = present && haut >= s.y && haut < s.y + s.h;
    o.but = o.dedans ? [part(X, b.x + b.l / 2, L), part(Y, b.y + b.h / 2 - defile, H) * .7, 0] : [0, 0, 1];
  }
  // Du centre c au bord de l'écran, de 0 à 1 (ou -1). Près d'un bord, la distance compte pour un quart d'écran au moins : pas de mouvement brusque
  function part(v, c, taille) { return borne((v - c) / Math.max(taille / 4, v < c ? c : taille - c)); }
  // Ressort amorti : départ et arrivée doux, sans dépassement. Le retour est deux fois plus lent que le suivi.
  function avancer(o, dt) {
    var w = o.dedans ? 8 : 4, frein = Math.exp(-w * dt), bouge = false;
    o.ici = o.ici.map(function (v, i) {
      var d = v - o.but[i], n = (o.vite[i] + w * d) * dt;
      if (Math.abs(d) < .001 && Math.abs(o.vite[i]) < .004) { o.vite[i] = 0; return o.but[i]; }
      bouge = true;
      o.vite[i] = (o.vite[i] - w * n) * frein;
      return o.but[i] + (d + n) * frein;
    });
    return bouge;
  }
  function ecrire(o) {
    var s = o.el.style;
    s.setProperty("--tx", o.ici[0].toFixed(3));
    s.setProperty("--ty", o.ici[1].toFixed(3));
    s.setProperty("--r", o.ici[2].toFixed(3));
    if (o.angle) { o.a = Math.hypot(o.ici[0], o.ici[1]) * o.angle; s.setProperty("--a", o.a.toFixed(2) + "deg"); }
  }
  function tour(m) {
    image = 0;
    var dt = Math.min(.05, avant ? (m - avant) / 1000 : .016), encore = false, vus = liste.filter(function (o) { return o.visible; });
    avant = m;
    if (curseur) vus.forEach(viser);
    vus.forEach(function (o) {
      if (curseur && avancer(o, dt)) { encore = true; ecrire(o); }
      if (!o.onde) return;
      // En pause, le flottement ralentit puis s'arrête sur place
      o.allure += ((o.arrete ? 0 : 1) - o.allure) * Math.min(1, dt * 4);
      if (o.arrete && o.allure < .01) return;
      encore = true;
      o.temps += dt * o.allure;
      o.f = o.onde.haut * Math.min(1, o.temps / 2) * Math.sin((o.temps / o.onde.duree + (o.onde.phase || 0)) * 2 * Math.PI);
      o.el.style.setProperty("--f", o.f.toFixed(2) + "px");
    });
    vus.forEach(function (o) { if (o.rendu) o.rendu(o.ici, o.a, o.f, o.temps); });
    if (encore) lancer(); else avant = 0;
  }
  function lancer() { if (!image && !document.hidden && liste.some(function (o) { return o.visible; })) image = requestAnimationFrame(tour); }
  if (curseur && !calme) {
    document.addEventListener("pointermove", function (e) { X = e.clientX; Y = e.clientY; present = true; lancer(); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () { present = false; lancer(); });
    addEventListener("scroll", function () { defile = scrollY; if (present) lancer(); }, { passive: true });
  }
  // Onglet caché : la boucle s'arrête, puis reprend sans saut
  document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(image); image = avant = 0; } else lancer(); });
  // Icône pause, posée une fois par scène
  function pause(o) {
    var b = o.hote.querySelector(":scope > .flotte-pause"), quoi = o.quoi || "le flottement";
    if (!b) {
      b = document.createElement("button");
      b.type = "button"; b.className = "flotte-pause";
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p-pause" d="M9 6v12M15 6v12"/><path class="p-lecture" d="M8.5 5.5v13l10-6.5z"/></svg>';
      b.setAttribute("aria-label", fixnowT("Mettre " + quoi + " en pause"));
      o.hote.appendChild(b);
      b.addEventListener("click", function () {
        var arrete = o.hote.classList.toggle("flottement-arrete");
        b.setAttribute("aria-label", fixnowT(arrete ? "Reprendre " + quoi : "Mettre " + quoi + " en pause"));
        liste.forEach(function (x) { if (x.hote === o.hote) x.arrete = arrete; });
        lancer();
      });
    }
  }
  return function (el, o) {
    if (calme) return;
    var doux = !curseur && !o.onde && o.doux !== false;
    if (!curseur && !o.onde && !doux) return;
    o.el = el; o.section = el.closest("section"); o.cible = o.cible || el;
    o.but = [0, 0, 1]; o.ici = [0, 0, 1]; o.vite = [0, 0, 0]; o.temps = o.a = o.f = 0; o.allure = 1; o.visible = false;
    function mesurer() { defile = scrollY; L = document.documentElement.clientWidth; H = innerHeight; o.zone = fixnowPlace(o.section); o.centre = fixnowPlace(o.cible); }
    fixnowMesurer(mesurer);
    if ((o.onde || doux) && o.hote !== false) { o.hote = o.hote || el; pause(o); }
    function voir(v) {
      if (v) mesurer();
      o.visible = v && !doux;
      el.classList.toggle("vue", v);
      if (doux) el.classList.toggle("flotte", v);
      lancer();
    }
    liste.push(o);
    if (!("IntersectionObserver" in window)) return voir(true);
    new IntersectionObserver(function (e) { voir(e[e.length - 1].isIntersecting); }, { threshold: .05 }).observe(o.vu || el);
  };
})();

/* Fond lumineux : le halo et les bordures des cartes suivent le curseur. Au doigt ou avec les animations réduites, le halo reste fixe. */
(function () {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".lueur").forEach(function (zone) {
    function creer(classe, parent) { var i = document.createElement("i"); i.className = classe; return parent.appendChild(i); }
    // Le plan éclairé est dessiné une fois, en entier. Une fenêtre ronde se déplace devant ; le plan recule d'autant et reste en place.
    var fond = zone.querySelector(".lueur-fond"), rond = creer("lueur-rond", fond), plan = creer("lueur-plan", rond), halo = fond.querySelector(".lueur-halo");
    creer("lueur-rues", plan); fond.appendChild(halo);
    var cartes = [].slice.call(zone.querySelectorAll(".lueur-carte")).map(function (c) { return { el: c, lumiere: creer("", creer("lueur-bord", c)) }; });
    var b, x = 0, y = 0, touche = false, image = 0;
    function glisser(el, x, y) { el.style.transform = "translate3d(" + x + "px," + y + "px,0)"; }
    function placer() {
      image = 0;
      var X = Math.round(touche ? x - b.x : b.l * .88), Y = Math.round(touche ? y - b.y : b.h * .06);
      glisser(rond, X, Y); glisser(plan, -X, -Y); glisser(halo, X, Y);
      cartes.forEach(function (c) { glisser(c.lumiere, Math.round(touche ? x - c.place.x : c.place.l / 2), Math.round(touche ? y - c.place.y : 0)); });
    }
    zone.classList.add("vive");
    fixnowMesurer(function () {
      b = fixnowPlace(zone);
      plan.style.width = b.l + "px"; plan.style.height = zone.getBoundingClientRect().height + "px";
      cartes.forEach(function (c) { c.place = fixnowPlace(c.el); });
      placer();
    });
    zone.addEventListener("pointermove", function (e) {
      x = e.pageX; y = e.pageY; touche = true;
      if (!image) image = requestAnimationFrame(placer);
    });
  });
})();
