/* Barre de langue, en bas de l'écran. Deux cas :
   1. la page n'est pas dans la langue du navigateur : elle est proposée dans cette langue ;
   2. la première visite a changé de langue toute seule (fixnow-visite = auto) : retour au français proposé, dans les deux langues.
   Langue du navigateur : FIXNOW_VOULUE (_includes/langue/tete.html). Jamais après un choix (fixnow-langue), ni après une fermeture (fixnow-barre), ni si la page n'existe pas dans cette langue. */
(function () {
  var TEXTES = {
    en: { dir: "ltr", texte: "This page is available in English.", bouton: "Read in English", fermer: "Close", nom: "Language", retour: "This page is also available in French." },
    ar: { dir: "rtl", texte: "هذه الصفحة متوفرة بالعربية.", bouton: "اقرأ بالعربية", fermer: "إغلاق", nom: "اللغة", retour: "هذه الصفحة متوفرة أيضاً بالفرنسية." }
  };
  if (!window.FIXNOW_VOULUE || fixnowMemoire("fixnow-langue") || fixnowMemoire("fixnow-barre")) return;
  var retour = FIXNOW_VOULUE === FIXNOW_LANGUE && fixnowMemoire("fixnow-visite") === "auto";
  var t = TEXTES[FIXNOW_VOULUE], vers = retour ? "fr" : FIXNOW_VOULUE, page = FIXNOW_PAGES[vers];
  if (!t || !page || vers === FIXNOW_LANGUE) return;
  function creer(nom, attributs, texte) {
    var e = document.createElement(nom);
    for (var a in attributs) e.setAttribute(a, attributs[a]);
    if (texte) e.textContent = texte;
    return e;
  }
  var barre = creer("div", { "class": "barre-langue", role: "region", "aria-label": t.nom, lang: FIXNOW_VOULUE, dir: t.dir });
  var fermer = creer("button", { type: "button", "aria-label": t.fermer });
  fermer.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  fermer.addEventListener("click", function () { fixnowMemoire("fixnow-barre", "1"); barre.remove(); });
  var texte = creer("p", {}, retour ? t.retour : t.texte);
  if (retour) texte.append(" ", creer("span", { lang: "fr", dir: "ltr" }, "Cette page existe aussi en français."));
  barre.append(texte, creer("a", { href: page + location.search, hreflang: vers, lang: vers, "data-langue": vers }, retour ? "Lire en français" : t.bouton), fermer);
  document.body.appendChild(barre);
})();
