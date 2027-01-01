/* Page d'aide : la recherche, les 6 thèmes et leur démonstration, le téléphone, les visuels en relief. Sans JavaScript ou sans ce fichier, toutes les questions restent affichées.
   Ce fichier est chargé dans l'en-tête et le premier affichage l'attend (base.html) : ce qu'il cache ne clignote pas. */
(function () {
  if (!window.fixnowRelief) return; // refonte.js n'a pas chargé : la page reste entière
  var champ = document.getElementById("aide-q"), liste = document.getElementById("aide-resultats"), etat = document.getElementById("aide-etat");
  var carte = document.getElementById("aide-carte"), calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cartes = [].slice.call(carte.querySelectorAll(".theme-carte")), themes = [].slice.call(carte.querySelectorAll(".aide-theme"));
  var ecrans = [], cadre = null, anime = !calme && "IntersectionObserver" in window;

  /* Départ : un seul thème ouvert, celui de l'adresse (/aide/#…) ou le premier. Sans adresse précise, les thèmes défilent */
  (function () {
    var but = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var n = but ? Math.max(0, themes.findIndex(function (t) { return t.contains(but); })) : 0;
    carte.classList.add("en-themes");
    if (location.hash.length < 2 && anime) carte.classList.add("defile", "scenes", "hors-ecran");
    themes[n].classList.add("actif"); cartes[n].classList.add("actif");
  })();

  /* ---------- Les thèmes : une carte, ses questions, son écran ---------- */
  var nav = document.getElementById("themes");
  nav.setAttribute("role", "tablist");
  cartes.forEach(function (c, i) {
    c.setAttribute("role", "tab");
    c.id = "carte-" + (i + 1);
    c.setAttribute("aria-controls", themes[i].id);
    themes[i].setAttribute("role", "tabpanel");
  });
  function choisir(n) {
    cartes.forEach(function (c, i) {
      var ici = i === n;
      c.classList.toggle("actif", ici);
      c.setAttribute("aria-selected", ici);
      c.tabIndex = ici ? 0 : -1;
      if (themes[i].classList.contains("actif") !== ici) {
        themes[i].classList.toggle("actif", ici);
        themes[i].classList.toggle("arrive", ici);
      }
    });
    ecrans.forEach(function (e, i) { e.classList.toggle("actif", i === n); });
    if (cadre) cadre.setAttribute("aria-label", ecrans[n].getAttribute("data-alt"));
  }
  function actuel() { return Math.max(0, cartes.findIndex(function (c) { return c.classList.contains("actif"); })); }
  function adresse(id) { history.replaceState(null, "", "#" + id); }
  cartes.forEach(function (c, i) {
    c.addEventListener("click", function (e) { e.preventDefault(); arreter(); choisir(i); adresse(themes[i].id); });
    c.addEventListener("keydown", function (e) {
      var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: cartes.length - 1 }[fixnowFleche(e.key)];
      if (e.key === " ") { e.preventDefault(); return c.click(); }
      if (n === undefined) return;
      e.preventDefault();
      n = (n + cartes.length) % cartes.length;
      arreter(); choisir(n); cartes[n].focus(); adresse(themes[n].id);
    });
  });

  /* ---------- Démonstration : avant tout clic, les thèmes défilent seuls ----------
     Le rythme vient de la barre de la carte active : une animation CSS de 6 s (aide.css). À sa fin, on passe au thème suivant.
     Pause : souris ou clavier dans la section, bouton pause, section hors écran, onglet caché. Un clic, un toucher ou une recherche l'arrête pour de bon.
     Elle ne touche ni à l'adresse, ni à la position de la page, et n'annonce rien aux lecteurs d'écran. */
  var section = document.getElementById("faq"), pause = carte.querySelector(".aide-pause");
  function arreter(sansScene) {
    if (sansScene) carte.classList.remove("scenes");
    if (!carte.classList.contains("defile")) return;
    carte.classList.remove("defile", "hors-ecran", "en-pause", "retenue");
    pause.hidden = true;
  }
  if (carte.classList.contains("defile")) {
    var souris = false, clavier = false, visible = false;
    var tenir = function () { carte.classList.toggle("retenue", souris || clavier); };
    var montree = function () { carte.classList.toggle("hors-ecran", !visible || document.hidden); };
    pause.hidden = false;
    pause.addEventListener("click", function () {
      pause.setAttribute("aria-label", fixnowT(carte.classList.toggle("en-pause") ? "Relancer la démonstration" : "Mettre la démonstration en pause"));
    });
    nav.addEventListener("animationend", function (e) { if (e.animationName === "aide-barre" && carte.classList.contains("defile")) choisir((actuel() + 1) % cartes.length); });
    // une souris immobile pendant que la page défile ne compte pas : il faut un vrai mouvement
    section.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse" && !souris && (e.movementX || e.movementY)) { souris = true; tenir(); } });
    section.addEventListener("pointerleave", function () { souris = false; tenir(); });
    section.addEventListener("focusin", function (e) { clavier = e.target !== pause && e.target.matches(":focus-visible"); tenir(); });
    section.addEventListener("focusout", function () { clavier = false; tenir(); });
    // souris : un clic sur une question ; au doigt : n'importe où dans la section. Le bouton pause n'arrête pas la démonstration
    section.addEventListener("click", function (e) {
      if (e.target.closest(".aide-pause")) return;
      if (e.target.closest(".aide-item") || !matchMedia("(hover: hover) and (pointer: fine)").matches) arreter();
    });
    document.addEventListener("visibilitychange", montree);
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; montree(); }, { rootMargin: "-22% 0px" }).observe(carte);
  }

  /* Le téléphone n'est créé que sur grand écran */
  var large = matchMedia("(min-width: 960px)");
  function telephone() {
    if (cadre || !large.matches) return;
    carte.appendChild(document.getElementById("aide-tel").content.cloneNode(true));
    cadre = carte.querySelector(".aide-tel .phone");
    ecrans = [].slice.call(carte.querySelectorAll(".aide-ecran"));
    choisir(actuel());
    // le fondu n'est actif qu'après le premier affichage
    requestAnimationFrame(function () { requestAnimationFrame(function () { cadre.classList.add("fondu"); }); });
    fixnowRelief(carte.querySelector(".aide-tel .trio"), { angle: 15, hote: false });
  }

  /* ---------- Ouvrir une question ---------- */
  var articles = [].slice.call(carte.querySelectorAll(".aide-item"));
  articles.forEach(function (d) {
    d.querySelector("summary").addEventListener("click", function () { if (!d.open) d.classList.add("ouvre"); });
    // repli pour les navigateurs sans <details name> : une seule question ouverte par thème
    d.addEventListener("toggle", function () {
      if (d.open) d.parentNode.querySelectorAll(".aide-item[open]").forEach(function (o) { if (o !== d) o.open = false; });
      else d.classList.remove("ouvre");
    });
  });
  function amener(el, doux) { el.scrollIntoView({ behavior: doux && !calme ? "smooth" : "auto", block: "start" }); }
  function ouvrir(d, doux) {
    arreter(true);
    choisir(themes.indexOf(d.closest(".aide-theme")));
    d.parentNode.querySelectorAll(".aide-item").forEach(function (o) { o.open = o === d; });
    // les cartes restent visibles si la question tient aussi à l'écran
    amener(d.getBoundingClientRect().bottom - nav.getBoundingClientRect().top < innerHeight - 100 ? nav : d, doux);
  }
  function selonAdresse(doux) {
    var id = decodeURIComponent(location.hash.slice(1)), el = id && document.getElementById(id);
    if (!el || !carte.contains(el)) return;
    if (el.classList.contains("aide-item")) return ouvrir(el, doux);
    if (el.classList.contains("aide-theme")) { arreter(true); choisir(themes.indexOf(el)); amener(nav, doux); }
  }
  addEventListener("hashchange", function () { selonAdresse(true); });

  /* ---------- Recherche : d'abord les questions, puis les réponses ---------- */
  var VIDES = (FIXNOW_TEXTES.vides_aide || " a ai au aux avec ce ces comment dans de des du elle en est et il ils je l la le les leur ma mes mon ne nous on ou par pas plus pour puis que quel quelle qui sa se ses si son sont sur t un une vos votre vous y d j m n qu s ").split(" ");
  // mots proches : ce que l'on tape, puis ce que l'on cherche
  var PROCHES = FIXNOW_TEXTES.proches || {
    facture: ["recu"], ticket: ["recu"], recu: ["recu"],
    carte: ["carte", "payer"], espece: ["payer", "espece"], cash: ["payer", "espece"], argent: ["payer"], paiement: ["payer", "paiement"], paye: ["payer"], regler: ["payer"],
    retard: ["tarde"], artisan: ["prestataire"], pro: ["prestataire"], professionnel: ["prestataire"], technicien: ["prestataire"],
    numero: ["numero"], telephone: ["telephone", "numero"], tel: ["telephone", "numero"],
    commission: ["commission"], tarif: ["prix", "coute"], cout: ["coute", "prix"], prix: ["prix", "coute"],
    effacer: ["supprimer"], identite: ["identite", "nationale"], arnaque: ["probleme", "verifie"], litige: ["probleme"], ville: ["quartier"], zone: ["quartier", "zone"]
  };
  function mots(t) {
    return fixnowSimple(t).split(" ").filter(function (m) { return m && VIDES.indexOf(m) < 0; })
      .map(function (m) { return m.length > 3 ? m.replace(/[sx]$/, "") : m; });
  }
  // « reçu d'offre » ne parle pas du reçu
  var index = articles.map(function (d) {
    var q = d.querySelector("summary").textContent.trim();
    return { el: d, question: q, theme: d.closest(".aide-theme").querySelector("h2").textContent, q: mots(q.replace("reçu d'offre", "d'offre") + " " + (d.dataset.mots || "")), r: mots(d.querySelector(".faq-body p").textContent), t: 0 };
  });
  index.forEach(function (i) { i.t = mots(i.theme); });
  // même début, ou même famille (annuler et annulation, supprimer et suppression)
  function pareil(a, b) {
    if (a === b) return 1;
    if (a.length > 1 && b.indexOf(a) === 0) return .9;
    var k = 0; while (k < a.length && a[k] === b[k]) k++;
    return k >= 5 && k >= a.length - 3 ? .7 : 0;
  }
  function dans(m, texte) { return texte.reduce(function (x, y) { return Math.max(x, pareil(m, y)); }, 0); }
  function chercher(texte) {
    var voulus = mots(texte);
    if (!voulus.length) return [];
    return index.map(function (i, ordre) {
      var total = 0, tous = voulus.every(function (v) {
        var n = 0;
        (PROCHES[v] || [v]).forEach(function (m, k) {
          var f = k ? .8 : 1;
          n = Math.max(n, 10 * f * dans(m, i.q), 4 * f * dans(m, i.t), 3 * f * dans(m, i.r));
        });
        total += n;
        return n > 0;
      });
      return { i: i, note: tous ? total : 0, ordre: ordre };
    }).filter(function (x) { return x.note; }).sort(function (a, b) { return b.note - a.note || a.ordre - b.ordre; }).slice(0, 6).map(function (x) { return x.i; });
  }

  /* ---------- Panneau des résultats ---------- */
  var trouves = [], choix = -1, vide = false;
  function fermer() { liste.hidden = true; champ.setAttribute("aria-expanded", "false"); champ.removeAttribute("aria-activedescendant"); choix = -1; }
  function viser(n) {
    choix = n;
    [].forEach.call(liste.children, function (li, i) { li.setAttribute("aria-selected", i === n); if (i === n) li.scrollIntoView({ block: "nearest" }); });
    champ.setAttribute("aria-activedescendant", "res-" + n);
  }
  function aller(n) {
    if (vide) { location.href = document.querySelector(".aide-fin .cta-link").href; return; }
    var d = trouves[n] && trouves[n].el;
    if (!d) return;
    fermer();
    ouvrir(d, true);
    adresse(d.id);
    d.querySelector("summary").focus({ preventScroll: true });
  }
  function montrer() {
    liste.textContent = "";
    if (!mots(champ.value).length) { etat.textContent = ""; vide = false; trouves = []; return fermer(); }
    arreter(true);
    trouves = chercher(champ.value);
    vide = !trouves.length;
    (vide ? [null] : trouves).forEach(function (t, n) {
      var li = document.createElement("li"), bloc = document.createElement("div");
      li.id = "res-" + n; li.setAttribute("role", "option"); li.setAttribute("aria-selected", "false");
      if (t) {
        var b = document.createElement("b"), s = document.createElement("small");
        b.textContent = t.question; s.textContent = t.theme; bloc.append(b, s);
      } else {
        var lien = document.createElement("span");
        lien.textContent = fixnowT("Écrivez-nous"); bloc.append(fixnowT("Pas de réponse trouvée. "), lien, fixnowT(", l'équipe vous répond."));
      }
      li.append(bloc);
      li.addEventListener("click", function () { aller(n); });
      liste.append(li);
    });
    choix = -1;
    champ.removeAttribute("aria-activedescendant");
    liste.hidden = false; liste.scrollTop = 0;
    champ.setAttribute("aria-expanded", "true");
    etat.textContent = vide ? liste.textContent : fixnowT(trouves.length > 1 ? "[n] réponses trouvées" : "[n] réponse trouvée").replace("[n]", trouves.length);
  }
  champ.addEventListener("input", montrer);
  champ.addEventListener("focus", function () { if (champ.value && liste.hidden) montrer(); });
  champ.addEventListener("keydown", function (e) {
    var total = liste.children.length;
    if (e.key === "Escape") { if (!liste.hidden) { e.preventDefault(); fermer(); } return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (liste.hidden) montrer();
    total = liste.children.length;
    if (total && !liste.hidden) viser(e.key === "ArrowDown" ? (choix + 1) % total : (choix <= 0 ? total : choix) - 1);
  });
  document.getElementById("aide-recherche").addEventListener("submit", function (e) {
    e.preventDefault();
    if (liste.hidden) montrer();
    if (!liste.hidden) aller(Math.max(0, choix));
  });
  document.querySelectorAll(".recherche-mots button").forEach(function (b) {
    b.addEventListener("click", function () {
      champ.value = b.textContent;
      // au doigt, pas de clavier par-dessus les résultats
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) champ.focus();
      montrer();
    });
  });
  // le mousedown garde le champ actif ; un clic ou un Tab ailleurs ferme le panneau
  liste.addEventListener("mousedown", function (e) { e.preventDefault(); });
  document.addEventListener("pointerdown", function (e) { if (!e.target.closest(".recherche")) fermer(); });
  document.getElementById("aide-recherche").addEventListener("focusout", function (e) { if (e.relatedTarget && !e.relatedTarget.closest(".recherche")) fermer(); });

  /* ---------- Visuels en relief : ils arrivent une seule fois, puis se tournent vers le curseur. Déjà à l'écran : pas d'arrivée ---------- */
  var affiche = performance.getEntriesByType("paint").length;
  [["interro", 17], ["bulles", 18]].forEach(function (v) {
    var el = document.getElementById(v[0]);
    if (anime && !(affiche && v[0] === "interro")) el.classList.add("attente");
    if (el.classList.contains("attente")) fixnowArrivee(el, .2, function () { el.classList.add("joue"); el.classList.remove("attente"); }, function () { el.classList.remove("attente"); });
    fixnowRelief(el, { angle: v[1] });
  });

  choisir(actuel());
  telephone();
  large.addEventListener("change", telephone);
  selonAdresse(false);
  // la police et le placement du navigateur arrivent ensuite et décalent la page : on se replace, sauf si la personne a déjà bougé
  if (location.hash) {
    var bouge = false;
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (n) { addEventListener(n, function () { bouge = true; }, { once: true, passive: true }); });
    var replacer = function () { requestAnimationFrame(function () { if (!bouge) selonAdresse(false); }); };
    if (document.fonts) document.fonts.ready.then(replacer);
    addEventListener("load", replacer);
  }
})();
