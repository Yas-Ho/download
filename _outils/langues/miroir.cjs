/* Feuilles de style des pages arabes : assets/css/*.css retournées de droite à gauche dans assets/css/rtl/.
   À relancer après chaque changement de assets/css/ (node _outils/langues/miroir.cjs), sinon les pages arabes gardent l'ancien design.
   Option --controle : n'écrit rien, signale les feuilles qui ne sont plus à jour.
   Règles propres à l'arabe : _outils/langues/arabe/<feuille>.css, ajoutées à la fin. */
const fs = require("fs"), path = require("path"), rtlcss = require("rtlcss"), postcss = require("postcss");
const CSS = path.join(__dirname, "../../assets/css/"), SORTIE = CSS + "rtl/", ARABE = path.join(__dirname, "arabe/");

/* Ne se retournent pas : porte et sonnette (un objet), téléphone, cartes géographiques et leurs repères, lueur placée par le JavaScript, gestes des icônes de métiers */
const TEL_QUEL = [
  /\.lueur-(rond|plan|halo)\b/, /\.(porte|battant|judas|paupiere|plaque|poignee|sonnette|serrure|gond)[\w-]*/, /\.tel-boutons/, /\.fil(?![\w-])/, /\.decoupe/,
  /\.(lieu|lieu-\w+|repere|bulle|points|maroc|pin|e-moi|e-maison|e-plan|e-trajet|appli-plan|appli-maison|appli-visage)(?![\w-])/, /\.m-[\w-]+/
];
const ANIMATIONS = /^(i-|vibre|presse|chute|bulle$)/;
const garder = (regle) => regle.selectors && regle.selectors.every((s) => TEL_QUEL.some((r) => r.test(s)));

/* rtlcss retourne aussi ce qui suit le pointeur (--tx, --ty) : la souris, elle, ne change pas de côté. On ne retourne que la position de repos. */
const pointeur = (v) => v.replace(/calc\(-1\*\((.*?var\(--t[xy]\).*?)\)\)(?=[,) ]|$)/g, (_, x) => {
  const m = /^(-?[\d.]+deg) \+ (.*)$/.exec(x);
  return m ? "calc(" + (m[1][0] === "-" ? m[1].slice(1) : "-" + m[1]) + " + " + m[2] + ")" : "calc(" + x + ")";
});

/* Interligne : les lettres arabes montent et descendent plus que les lettres latines */
const interligne = (v) => { const n = parseFloat(v); return n >= 1 && n < 1.6 ? String(Math.round((1.25 + (n - 1) * .6) * 100) / 100) : v; };

function miroir(nom) {
  const source = fs.readFileSync(CSS + nom, "utf8").replace(/\r\n/g, "\n");
  const racine = postcss.parse(rtlcss.process(source)), original = postcss.parse(source), paires = [];
  original.walkDecls((d) => paires.push([d]));
  let i = 0;
  racine.walkDecls((d) => { paires[i++].push(d); });
  if (i !== paires.length) throw new Error(nom + " : rtlcss a changé le nombre de déclarations");
  for (const [avant, apres] of paires) {
    const regle = avant.parent, image = regle.parent && regle.parent.type === "atrule" && /keyframes$/.test(regle.parent.name) ? regle.parent.params : "";
    if (image ? ANIMATIONS.test(image) : garder(regle)) { apres.prop = avant.prop; apres.value = avant.value; }
    else if (/var\(--t[xy]\)/.test(avant.value)) apres.value = pointeur(apres.value);
    if (apres.prop === "letter-spacing") { apres.value = "0"; }
    if (apres.prop === "line-height" && /^[\d.]+$/.test(apres.value)) apres.value = interligne(apres.value);
    if (apres.prop === "font") apres.value = apres.value.replace(/\/(1(?:\.\d+)?)(?= )/, (_, v) => "/" + interligne(v));
  }
  racine.walkComments((c) => c.remove());
  const plus = fs.existsSync(ARABE + nom) ? fs.readFileSync(ARABE + nom, "utf8").replace(/\r\n/g, "\n") : "";
  return "/* Fait par _outils/langues/miroir.cjs à partir de assets/css/" + nom + " : ne pas modifier à la main. */\n" + racine.toString().replace(/\n\s*\n/g, "\n").trim() + "\n" + plus;
}

const controle = process.argv.includes("--controle");
let vieux = 0;
fs.mkdirSync(SORTIE, { recursive: true });
for (const nom of fs.readdirSync(CSS).filter((f) => f.endsWith(".css"))) {
  const texte = miroir(nom), actuel = fs.existsSync(SORTIE + nom) ? fs.readFileSync(SORTIE + nom, "utf8").replace(/\r\n/g, "\n") : "";
  if (texte === actuel) continue;
  if (controle) { vieux++; console.log("à refaire : assets/css/rtl/" + nom); } else { fs.writeFileSync(SORTIE + nom, texte); console.log("écrit : assets/css/rtl/" + nom); }
}
if (vieux) process.exit(1);
