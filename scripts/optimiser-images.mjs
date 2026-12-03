// Optimisation des images (Sprint perf) : `npm run images`.
// - Portraits des guides : public/guides/*.png → public/opt/guides/<id>-128.webp et -256.webp
// - Œuvres : public/oeuvres/*.jpg|jpeg → public/opt/oeuvres/<nom>-480.webp et -960.webp
// - Image de partage : public/og.png (1200 × 630), dessinée en SVG
// WebP qualité 75. Les originaux sont gardés. Idempotent : un fichier à jour n'est pas refait.
// Les fichiers de public/opt/ sont COMMITÉS (l'hébergeur ne lance pas ce script).
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const RACINE = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(RACINE, "public");
const QUALITE = 75;

const aJour = async (source, cible) => {
  try {
    const [s, c] = await Promise.all([stat(source), stat(cible)]);
    return c.mtimeMs >= s.mtimeMs;
  } catch {
    return false;
  }
};

let faits = 0;
let ignores = 0;
/** Manifeste : pour chaque image source, la largeur RÉELLE de chaque variante (srcset exact) */
const manifeste = {};

async function variante(source, dossier, nom, largeur) {
  const cible = path.join(PUBLIC, "opt", dossier, `${nom}-${largeur}.webp`);
  const relatif = path.relative(PUBLIC, source);
  const cle = "/" + relatif.split(path.sep).join("/");
  const noter = async () => {
    const { width } = await sharp(cible).metadata();
    manifeste[cle] = { ...manifeste[cle], [largeur]: width };
  };
  if (await aJour(source, cible)) {
    ignores++;
    await noter();
    return;
  }
  await mkdir(path.dirname(cible), { recursive: true });
  await sharp(source)
    .resize({ width: largeur, height: largeur, fit: "inside", withoutEnlargement: true })
    .webp({ quality: QUALITE })
    .toFile(cible);
  const { size } = await stat(cible);
  console.log(`  ${path.relative(RACINE, cible)}  ${(size / 1024).toFixed(1)} Ko`);
  faits++;
  await noter();
}

async function dossier(sousDossier, extensions, largeurs, dossierOpt) {
  const rep = path.join(PUBLIC, sousDossier);
  for (const fichier of await readdir(rep)) {
    const ext = path.extname(fichier).toLowerCase();
    if (!extensions.includes(ext)) continue;
    const nom = path.basename(fichier, path.extname(fichier));
    for (const largeur of largeurs) await variante(path.join(rep, fichier), dossierOpt, nom, largeur);
  }
}

// Image de partage (Open Graph / Twitter), aux couleurs des tokens (styles/tokens.css)
const OG_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f4b9a0"/><stop offset="1" stop-color="#f8e3c8"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#ciel)"/>
  <circle cx="960" cy="170" r="90" fill="#ffd27a" opacity="0.45"/>
  <circle cx="960" cy="170" r="60" fill="#fbf4e8"/>
  <path d="M0 440 C240 400 480 450 760 420 C1000 395 1100 430 1200 415 V630 H0 Z" fill="#e7c89a"/>
  <path d="M0 520 C300 490 640 540 960 505 C1080 492 1160 505 1200 500 V630 H0 Z" fill="#d7a15a" opacity="0.6"/>
  <path d="M760 470 L820 360 Q930 300 1040 360 L1100 470 Z" fill="#6b3d22"/>
  <path d="M905 470 L915 400 L945 400 L955 470 Z" fill="#ffd27a"/>
  <text x="80" y="250" font-family="Georgia, serif" font-weight="700" font-size="104" fill="#3f2416">Khaïma 2046</text>
  <text x="84" y="320" font-family="Arial, sans-serif" font-size="40" fill="#4a2d22">Le musée du futur, ouvert à toutes et tous</text>
  <text x="84" y="375" font-family="Arial, sans-serif" font-size="30" fill="#6b4a30">De 2006 à 2046 · La Nuit de l'Info 2026</text>
</svg>`;

async function imagePartage() {
  const cible = path.join(PUBLIC, "og.png");
  try {
    await stat(cible);
    ignores++;
    return;
  } catch {
    // à créer
  }
  await writeFile(cible, await sharp(Buffer.from(OG_SVG)).png({ compressionLevel: 9 }).toBuffer());
  console.log(`  public/og.png`);
  faits++;
}

console.log("Optimisation des images…");
await dossier("guides", [".png"], [128, 256], "guides");
await dossier("oeuvres", [".jpg", ".jpeg"], [480, 960], "oeuvres");
await imagePartage();
// Lu par src/lib/images.ts (format JSON déjà conforme à Prettier : objets dépliés, 2 espaces)
const cles = Object.keys(manifeste).sort();
const ordonne = Object.fromEntries(cles.map((k) => [k, manifeste[k]]));
const manifesteJson = `${JSON.stringify(ordonne, null, 2)}\n`;
await writeFile(path.join(RACINE, "src/data/images-optimisees.json"), manifesteJson);
console.log(`Terminé : ${faits} fichier(s) créé(s), ${ignores} déjà à jour.`);
