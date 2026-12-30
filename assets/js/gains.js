/* Calcul des gains d'un prestataire, commun à l'accueil et à /prestataires/ (même règle en Liquid dans les deux pages, sans JavaScript) :
   brut = prix x interventions par semaine x 4,3 semaines ; net = brut - commission (en %). Montants arrondis au dirham, net + commission = brut.
   Les produits restent en nombres entiers jusqu'à la division : pas d'erreur d'arrondi. */
function fixnowGains(prix, parSemaine, commission) {
  var dixiemes = prix * parSemaine * 43, brut = Math.round(dixiemes / 10), due = Math.round(dixiemes * commission / 1000);
  return { brut: brut, net: brut - due, commission: due };
}
function fixnowDH(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0"); }
