/* Calcul des gains d'un prestataire, pour le simulateur de /prestataires/. Le reçu de l'accueil suit la même règle, en Liquid (index.html) :
   brut = prix x interventions par semaine x 4,3 semaines ; net = brut - commission (en %). Montants arrondis au dirham, net + commission = brut.
   Avec le crédit de bienvenue (en DH, facultatif) : il paie la commission du premier mois, dans sa limite. reste = commission encore due ;
   premier = brut - reste. Les produits restent en nombres entiers jusqu'à la division : pas d'erreur d'arrondi. */
function fixnowGains(prix, parSemaine, commission, credit) {
  var dixiemes = prix * parSemaine * 43, brut = Math.round(dixiemes / 10), due = Math.round(dixiemes * commission / 1000), net = brut - due;
  var reste = due - Math.min(due, credit || 0);
  return { brut: brut, net: net, commission: due, reste: reste, premier: brut - reste };
}
function fixnowDH(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0"); }
