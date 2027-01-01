/* Contrôle des pages anglaises et arabes. node _outils/langues/verifier.cjs [dossier du site construit, _site par défaut]
   1. textes : mêmes clés, mêmes [valeurs] et mêmes balises qu'en français ; 2. textes du JavaScript ; 3. mots des fichiers communs de _data/ ;
   4. mots français oubliés dans les pages construites ; 5. feuilles de style arabes à jour. */
const fs = require("fs"), path = require("path"), yaml = require("js-yaml"), { execFileSync } = require("child_process");
const R = path.join(__dirname, "../../"), SITE = path.resolve(process.argv[2] || R + "_site"), lire = (f) => fs.readFileSync(f, "utf8"), charger = (f) => yaml.load(lire(R + "_data/" + f));
let erreurs = 0; const dire = (t) => { erreurs++; console.log("- " + t); };
const marques = (t) => [...new Set(String(t).match(/\[[a-z_0-9]+\]/g) || [])].sort().join(), balises = (t) => (String(t).replace(/<(bdi|small|span|b|br)\b[^>]*>|<\/(bdi|small|span|b)>/g, "").match(/<\/?[a-z]+/g) || []).sort().join();

for (const l of ["en", "ar"]) {
  for (const f of fs.readdirSync(R + "_data/textes/fr")) {
    const fr = charger("textes/fr/" + f), t = fs.existsSync(R + `_data/textes/${l}/${f}`) ? charger(`textes/${l}/${f}`) || {} : {};
    for (const k in fr) {
      if (t[k] === undefined || t[k] === "") { dire(`${l}/${f} : ${k} n'est pas traduit`); continue; }
      if (marques(JSON.stringify(fr[k])) !== marques(JSON.stringify(t[k]))) dire(`${l}/${f} : ${k}, valeurs entre crochets différentes`);
      if (balises(JSON.stringify(fr[k])) !== balises(JSON.stringify(t[k]))) dire(`${l}/${f} : ${k}, balises différentes`);
    }
    for (const k in t) if (!(k in fr)) dire(`${l}/${f} : ${k} n'existe plus en français`);
  }
  const js = charger(`textes/${l}/js.yml`), lex = charger(`textes/${l}/lexique.yml`);
  for (const f of fs.readdirSync(R + "assets/js")) for (const m of lire(R + "assets/js/" + f).matchAll(/fixnowT\(((?:[^()"]|"(?:[^"\\]|\\.)*")*)\)/g))
    for (const s of m[1].match(/"(?:[^"\\]|\\.)*"/g) || []) { const c = JSON.parse(s); if (c.trim() && /[a-zà-ÿ]/i.test(c) && !m[1].includes("+") && js[c] === undefined) dire(`${l}/js.yml : « ${c} » (${f}) n'est pas traduit`); }
  const feuilles = (v, cle) => Array.isArray(v) ? v.forEach((x) => feuilles(x, cle)) : v && typeof v === "object" ? Object.entries(v).forEach(([k, x]) => feuilles(x, k)) :
    typeof v === "string" && /[a-zà-ÿ]{2}/i.test(v) && !/^(url|icone|ecran|img|image|id|cote|classe|cle|visage|photo|fond|numero|choisi|mail|police|apple|android|play|lien|href|domaine|email|reseaux?|site|code|geste|action|recu|date|couleur|media|type|dessin|mois|atout)$/.test(cle) && !/^(https?:|\/|#|[A-Z]{2}-\d)/.test(v) && lex[v] === undefined && dire(`${l}/lexique.yml : « ${v} » (${cle}) n'est pas traduit`);
  for (const f of ["chiffres.yml", "menu.yml", "zone.yml", "securite.yml"]) feuilles(charger(f));
}

/* Mots français dans les pages construites */
const sansCode = (h) => h.replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/g, " ").replace(/<!--[\s\S]*?-->/g, " ");
const decoder = (t) => t.replace(/&nbsp;/g, " ").replace(/&rlm;/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const PERMIS = /Meta( Platforms)?|Google( Fonts)?(?! Play)|\bSDK\b|\bIP\b|CNDP|FixNow( [Aa]pp)?|fixnow[\w.\/@-]*|equipe\.fixnow@gmail\.com|App Store|Google Play|Gmail|iOS|Android|iPhone|Instagram|Facebook|LinkedIn|OpenStreetMap|Mapbox|WhatsApp|GPS|QR|CIL|CFC|Casanearshore|FN-[\w…-]+|Français|English|\bFR\b|\bEN\b|PDF|SMS|\bcm\b|\bkm\b|\bm²|\bA\b|LED|IKEA|CTM|ONEE|Lydec|SRM|https?:\S+/g;
const FRANCAIS = /(^|[\s'’(«])(le|les|des|une|du|vous|votre|vos|nous|avec|pour|dans|sur|est|sont|et|ou|au|aux|par|qui|que|ne|pas|sans|chez|votre|prestataires?|artisan|demande|offre|devis|télécharger|réserver|plombier|électricien|serrurier|ménage)(?=[\s.,;:!?'’)»]|$)|[éèêëàâçùûîïô]/i;
const pages = []; const parcourir = (d) => { if (fs.existsSync(d)) for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? parcourir(d + "/" + e.name) : e.name.endsWith(".html") && pages.push(d + "/" + e.name); };
parcourir(SITE + "/en"); parcourir(SITE + "/ar");
for (const f of pages) {
  const brut = lire(f), h = sansCode(brut), ar = f.startsWith(SITE + "/ar"), nom = f.slice(SITE.length), textes = new Set();
  for (const m of h.matchAll(/>([^<]+)</g)) textes.add(decoder(m[1]));
  for (const m of h.matchAll(/\s(alt|title|aria-label|placeholder|content|data-[\w-]+|value)="([^"]*)"/g)) textes.add(decoder(m[2]));
  for (const m of brut.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { const v = (o) => Array.isArray(o) ? o.forEach(v) : o && typeof o === "object" ? Object.entries(o).forEach(([k, x]) => k !== "sameAs" && k !== "@type" && k !== "@context" && k !== "@id" && v(x)) : typeof o === "string" && !/^https?:/.test(o) && textes.add(decoder(o)); try { v(JSON.parse(m[1])); } catch (e) { dire(nom + " : JSON-LD illisible, " + e.message); } }
  for (const t of textes) {
    const reste = t.replace(PERMIS, " ");
    if (/^[\w./:#?=&%-]*$/.test(t) && !/^[a-zà-ÿ]{4,}$/i.test(t)) continue;
    if (ar ? /[a-zà-ÿ]{2}/i.test(reste) && !/^(width|summary|website|app-id|telephone|index|device|LifestyleApplication|noindex|[a-z_-]+)/.test(t) : FRANCAIS.test(reste)) dire(`${nom} : « ${t.slice(0, 120)} »`);
  }
}
try { execFileSync(process.execPath, [__dirname + "/miroir.cjs", "--controle"], { stdio: "inherit" }); } catch (e) { erreurs++; }
console.log(erreurs ? erreurs + " point(s) à revoir." : `Rien à signaler (${pages.length} pages).`); process.exit(erreurs ? 1 : 0);
