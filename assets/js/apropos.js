/* Page À propos : logo en relief, deux scènes qui jouent une fois, et la carte des quartiers. Relief et arrivées : refonte.js.
   Sans JavaScript ou avec les animations réduites : tout est affiché dans son état final. */
(function () {
  function $(s, d) { return (d || document).querySelector(s); }
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

  fixnowRelief($("#logo-3d .coeur"), { angle: 34, doux: false });

  /* La mission et les contrôles : en attente, puis une seule lecture */
  if (!calme && "IntersectionObserver" in window) [["#mission", .45], ["#verif", .5]].forEach(function (s) {
    var el = $(s[0]);
    el.classList.add("attente");
    fixnowArrivee(el, s[1], function () { el.classList.add("joue"); el.classList.remove("attente"); }, function () { el.classList.remove("attente"); });
  });

  /* ---------- Quartiers : l'étiquette allume le point, le point allume l'étiquette ---------- */
  var plan = $("#zone-carte .zoom-plan"), repere = $(".repere", plan), bulle = $(".bulle", plan), actif = -1, garde = -1;
  var lieux = [].map.call(plan.querySelectorAll(".lieu"), function (li) { return { li: li, nom: $("span", li).textContent, x: parseFloat(li.style.left), y: parseFloat(li.style.top), bouton: null }; });

  function montrer(i) {
    if (i === actif) return;
    if (actif > -1) {
      lieux[actif].li.classList.remove("actif");
      if (lieux[actif].bouton) lieux[actif].bouton.classList.remove("allume");
      lieux.forEach(function (o) { o.li.classList.remove("couvert"); });
    }
    repere.hidden = bulle.hidden = true;
    actif = i;
    if (i < 0) return;
    void repere.offsetWidth; // relance la chute du repère
    var l = lieux[i], L = plan.clientWidth, H = plan.clientHeight, x = l.x / 100 * L, y = l.y / 100 * H;
    l.li.classList.add("actif");
    if (l.bouton) l.bouton.classList.add("allume");
    repere.style.left = l.x + "%"; repere.style.top = l.y + "%"; repere.hidden = false;
    $("b", bulle).textContent = l.nom; bulle.hidden = false;
    // bulle sous le point, toujours entière dans la carte ; à côté du point si la place manque en bas
    var bas = y + 14 + bulle.offsetHeight < H - 8, g = bas ? x - bulle.offsetWidth / 2 : x + 20;
    bulle.style.left = Math.max(8, Math.min(L - bulle.offsetWidth - 8, g)) + "px";
    bulle.style.top = (bas ? y + 14 : y - bulle.offsetHeight / 2) + "px";
    // un nom à moitié caché par la bulle ou le repère s'efface en entier
    var bx = parseFloat(bulle.style.left), by = parseFloat(bulle.style.top), p = plan.getBoundingClientRect(), ox = p.left + plan.clientLeft, oy = p.top + plan.clientTop;
    var gene = [{ left: ox + bx, right: ox + bx + bulle.offsetWidth, top: oy + by, bottom: oy + by + bulle.offsetHeight }, { left: ox + x - 18, right: ox + x + 18, top: oy + y - 44, bottom: oy + y }];
    lieux.map(function (o) {
      var r = $("span", o.li).getBoundingClientRect();
      return r.width > 0 && gene.some(function (z) { return r.left < z.right + 2 && r.right > z.left - 2 && r.top < z.bottom && r.bottom > z.top; });
    }).forEach(function (cache, n) { lieux[n].li.classList.toggle("couvert", cache); });
  }
  function garder(i) {
    garde = i;
    lieux.forEach(function (l, n) { if (l.bouton) l.bouton.setAttribute("aria-pressed", n === i); });
    montrer(i);
  }
  // un quartier qui a un point sur la carte devient un bouton ; les autres restent de simples étiquettes
  document.querySelectorAll(".quartiers li").forEach(function (li) {
    var i = lieux.findIndex(function (l) { return l.nom === li.textContent.trim(); });
    if (i < 0) return;
    var b = document.createElement("button");
    b.type = "button"; b.textContent = lieux[i].nom; b.setAttribute("aria-pressed", "false");
    li.textContent = ""; li.appendChild(b); lieux[i].bouton = b;
    b.addEventListener("click", function () { garder(garde === i ? -1 : i); });
    b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") montrer(i); });
    b.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") montrer(garde); });
    b.addEventListener("focus", function () { if (b.matches(":focus-visible")) montrer(i); });
    b.addEventListener("blur", function () { montrer(garde); });
  });
  /* Mobile : les étiquettes sont sur une ligne qui défile. Un bord s'efface tant qu'il reste des noms de ce côté */
  var ligne = document.querySelector(".quartiers");
  function bords() {
    ligne.classList.toggle("suite-g", Math.abs(ligne.scrollLeft) > 4);
    ligne.classList.toggle("suite-d", Math.abs(ligne.scrollLeft) + ligne.clientWidth < ligne.scrollWidth - 4);
  }
  ligne.addEventListener("scroll", bords, { passive: true });
  addEventListener("resize", bords);
  if (document.fonts) document.fonts.ready.then(bords);
  bords();

  // sur la carte : le point le plus proche du curseur ou du doigt
  function viser(e) {
    if (e.target.closest("a")) return -1;
    var b = plan.getBoundingClientRect(), portee = e.pointerType === "mouse" ? 30 : 48, mieux = -1;
    lieux.forEach(function (l, i) {
      var d = Math.hypot(b.left + l.x / 100 * b.width - e.clientX, b.top + l.y / 100 * b.height - e.clientY);
      if (d < portee) { portee = d; mieux = i; }
    });
    return mieux;
  }
  plan.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { var i = viser(e); montrer(i > -1 ? i : garde); } });
  plan.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") montrer(garde); });
  plan.addEventListener("click", function (e) { var i = viser(e), b;
    if (i < 0) return;
    garder(i);
    b = lieux[i].bouton; // l'étiquette allumée vient au milieu de la ligne
    if (b && ligne.scrollWidth > ligne.clientWidth) ligne.scrollTo({ left: b.getBoundingClientRect().left - ligne.getBoundingClientRect().left + ligne.scrollLeft - (ligne.clientWidth - b.offsetWidth) / 2, behavior: calme ? "auto" : "smooth" });
  });
})();
