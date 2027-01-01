/* Calcul des gains d'un prestataire, commun à l'accueil et à /prestataires/ (même règle en Liquid dans les deux pages, sans JavaScript) :
   brut = prix x interventions par semaine x 4,3 semaines ; net = brut - commission (en %), chacun arrondi au dirham. Seul le net est affiché.
   Les produits restent en nombres entiers jusqu'à la division : pas d'erreur d'arrondi. */
function fixnowGains(prix, parSemaine, commission) {
  var dixiemes = prix * parSemaine * 43;
  return { net: Math.round(dixiemes / 10) - Math.round(dixiemes * commission / 1000) };
}
// Séparateur des milliers : celui de la langue de la page (_data/textes/<langue>/js.yml), espace insécable en français
function fixnowDH(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, FIXNOW_TEXTES.milliers || "\u00a0"); }
