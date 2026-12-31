#!/usr/bin/env node
/* « Supprimer mon compte » (29/12/2026, décision de Bora, corr. 10) : la page FR, la page EN et l'écran de
 * l'application disent LES MÊMES MOTS sur les 30 jours, les 7 ans et les sauvegardes. Les phrases de référence
 * vivent dans l'application (celya-sales-agent, lib/suppression-du-compte.ts, PHRASES_DU_DELAI) ; elles sont
 * recopiées ici à l'identique, et une phrase qui change là change ici dans la même semaine. L'apostrophe
 * typographique du site vaut l'apostrophe droite de l'application.
 * Vérifie aussi que la politique de confidentialité mène aux deux pages.
 *
 *   node tests/suppression-compte.mjs */
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const lire = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/[’‘]/g, "'");
const PHRASES = {
  fr: [
    "Votre compte et vos données seront supprimés sous 30 jours.",
    "Les factures sont gardées 7 ans, à partir du 1er janvier qui suit leur date, comme la loi l'exige.",
    "Les copies de sauvegarde s'effacent seules sous 7 jours.",
    "Vous voulez seulement arrêter votre abonnement ? Écrivez-nous à sales@celya.be : il s'arrêtera le mois suivant.",
  ],
  en: [
    "Your account and your data will be deleted within 30 days.",
    "Invoices are kept for 7 years from the 1 January following their date, as the law requires.",
    "Backup copies erase themselves within 7 days.",
    "Do you only want to stop your subscription? Write to us at sales@celya.be: it will stop the following month.",
  ],
};
const texte = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
let fautes = 0;
const verifier = (ok, msg) => { if (!ok) { fautes++; console.error('ÉCHEC', msg); } };
for (const [lang, page, privacy, lien] of [['fr', 'supprimer-mon-compte.html', 'privacy.html', 'href="supprimer-mon-compte.html"'], ['en', 'en/delete-account.html', 'en/privacy.html', 'href="delete-account.html"']]) {
  for (const p of [page, `_src/pages/${page}`]) {
    if (!fs.existsSync(path.join(ROOT, p))) { verifier(false, `${p} manque`); continue; }
    const t = texte(lire(p));
    for (const phrase of PHRASES[lang]) verifier(t.includes(phrase), `${p} : « ${phrase} »`);
    verifier(!/10 ans|10 years|aucune copie|no copy survives/i.test(t), `${p} : ni 10 ans, ni « aucune copie »`);
  }
  verifier(lire(privacy).includes(lien), `${privacy} ne mène pas à ${page}`);
}
if (fautes) { console.error(`${fautes} échec(s)`); process.exit(1); }
console.log('suppression du compte : les mêmes mots sur les deux pages, et la confidentialité y mène');
