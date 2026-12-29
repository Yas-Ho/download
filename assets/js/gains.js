/* Calcul des gains d'un prestataire, commun à l'accueil et à /prestataires/ :
   brut = prix x interventions par semaine x 4,3 semaines ; net = brut - commission (en %). Montants arrondis au dirham, net + commission = brut. */
function fixnowGains(prix, parSemaine, commission) {
  var brut = prix * parSemaine * 4.3, exacte = brut * commission / 100, net = Math.round(brut - exacte);
  return { brut: Math.round(brut), net: net, commission: Math.round(brut) - net, exacte: exacte };
}
function fixnowDH(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0"); }
