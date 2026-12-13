/* Bloc « Écoutez-la » de l'accueil français (13/12/2026, décision de Bora).
 *
 * data/ecoute.json porte les quatre appels. Le générateur en tire deux choses :
 *  - le HTML du bloc (ecoute() dans _src/components/accueil.mjs) ;
 *  - un fichier d'instants par appel, assets/ecoute/<id>.json, que celya.js ne
 *    charge qu'au premier clic, à côté de assets/ecoute/<id>.mp3.
 *
 * Les identifiants forment une liste fermée : celya.js compose l'adresse du
 * mp3 et des instants à partir d'elle, jamais d'un texte lu dans la page. */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './core.mjs';

export const IDS = ['garage', 'kine', 'salon', 'plombier'];

/** Contrôles de cohérence : le générateur refuse des données fausses plutôt
 *  que de publier un appel dont les mots ne tombent pas sur le son. */
export function checkEcoute(E) {
  const err = [];
  const A = E.appels || [];
  if (JSON.stringify(A.map((a) => a.id)) !== JSON.stringify(IDS)) err.push(`identifiants ${A.map((a) => a.id).join(', ')} (attendus, dans l'ordre : ${IDS.join(', ')})`);
  for (const a of A) {
    const p = `appel « ${a.id} »`;
    for (const k of ['nom', 'lieu', 'appelant', 'photo']) if (!a[k]) err.push(`${p} : ${k} manquant`);
    if (!(a.duree > 0)) err.push(`${p} : durée`);
    if (!fs.existsSync(path.join(ROOT, `assets/ecoute/${a.id}.mp3`))) err.push(`${p} : assets/ecoute/${a.id}.mp3 introuvable`);
    if (!/^(?:100|[1-9]?\d)% (?:100|[1-9]?\d)%$/.test(a.cadrage || '')) err.push(`${p} : cadrage « ${a.cadrage} » (attendu : deux positions de 0% à 100%, « 83% 62% »)`);
    for (const x of ['-800.webp', '-1600.webp', '-800.avif', '-1600.avif']) if (!fs.existsSync(path.join(ROOT, a.photo + x))) err.push(`${p} : ${a.photo}${x} introuvable`);
    let last = -1;
    for (const [r, t, ws] of a.phrases) {
      if (!['j', 'c'].includes(r)) err.push(`${p} : rôle « ${r} »`);
      if (!ws.length || ws[0][1] !== t) err.push(`${p} : la phrase de ${t} s ne commence pas à son premier mot`);
      for (const [w, tw] of ws) { if (!(tw >= last) || tw > a.duree) err.push(`${p} : « ${w} » à ${tw} s (instants croissants, dans l'appel)`); last = tw; }
    }
    let end = 0;
    for (const [r, t0, t1] of a.segments) {
      if (!['j', 'c'].includes(r) || !(t0 >= end) || !(t1 > t0) || t1 > a.duree) err.push(`${p} : prise de parole ${t0}–${t1} s`);
      end = t1;
    }
    if ((a.chapitres || []).length !== 3) err.push(`${p} : ${(a.chapitres || []).length} moments clés (3 attendus)`);
    for (const ch of a.chapitres || []) if (!(ch.t > 0 && ch.t < a.duree) || !ch.libelle) err.push(`${p} : moment clé « ${ch.libelle} » à ${ch.t} s`);
    for (const k of ['libelle', 'titre', 'detail']) if (!(a.fin || {})[k]) err.push(`${p} : fin.${k} manquant`);
    if (!/^[0-9]+$/.test(a.enveloppe) || Math.abs(a.enveloppe.length / E.images_par_seconde - a.duree) > 0.5) err.push(`${p} : enveloppe (${a.enveloppe.length} images pour ${a.duree} s)`);
  }
  if (err.length) throw new Error('data/ecoute.json :\n  ' + err.join('\n  '));
}

/** Le fichier d'instants d'un appel : ce que celya.js lit au premier clic. */
export function instants(E, a) {
  return JSON.stringify({ duree: a.duree, ips: E.images_par_seconde, env: a.enveloppe, segs: a.segments, phrases: a.phrases }) + '\n';
}

/** Les fichiers à écrire : { chemin relatif : contenu } */
export function ecouteFiles(E) {
  checkEcoute(E);
  return Object.fromEntries(E.appels.map((a) => [`assets/ecoute/${a.id}.json`, instants(E, a)]));
}
