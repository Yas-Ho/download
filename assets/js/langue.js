/* Barre de langue : proposée une fois, en bas de l'écran, si la page n'est pas dans la langue du navigateur.
   Langue du visiteur : la première de son navigateur qui est le français, l'anglais ou l'arabe, avec toutes leurs variantes ; sinon l'anglais.
   Jamais pour un navigateur en français, ni après un choix (fixnow-langue), ni après une fermeture (fixnow-barre), ni si la page n'existe pas dans cette langue. */
(function () {
  var TEXTES = {
    en: { dir: "ltr", texte: "This page is available in English.", bouton: "Read in English", fermer: "Close", nom: "Language" },
    ar: { dir: "rtl", texte: "هذه الصفحة متوفرة بالعربية.", bouton: "اقرأ بالعربية", fermer: "إغلاق", nom: "اللغة" }
  };
  var langues = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""], voulue = "en";
  for (var i = 0; i < langues.length; i++) {
    var m = /^(fr|en|ar)y?(?:[-_]|$)/i.exec(langues[i]);
    if (m) { voulue = m[1].toLowerCase(); break; }
  }
  var t = TEXTES[voulue], page = FIXNOW_PAGES[voulue];
  if (!t || !page || voulue === FIXNOW_LANGUE || fixnowMemoire("fixnow-langue") || fixnowMemoire("fixnow-barre")) return;
  function creer(nom, attributs, texte) {
    var e = document.createElement(nom);
    for (var a in attributs) e.setAttribute(a, attributs[a]);
    if (texte) e.textContent = texte;
    return e;
  }
  var barre = creer("div", { "class": "barre-langue", role: "region", "aria-label": t.nom, lang: voulue, dir: t.dir });
  var fermer = creer("button", { type: "button", "aria-label": t.fermer });
  fermer.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  fermer.addEventListener("click", function () { fixnowMemoire("fixnow-barre", "1"); barre.remove(); });
  barre.append(creer("p", {}, t.texte), creer("a", { href: page + location.search, hreflang: voulue, "data-langue": voulue }, t.bouton), fermer);
  document.body.appendChild(barre);
})();
