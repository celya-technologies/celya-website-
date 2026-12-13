#!/usr/bin/env node
/* Test : le bloc « Écoutez-la » de l'accueil français (13/12/2026, décision de
 * Bora ; maquette docs/maquettes-13-12/, données data/ecoute.json).
 *
 *   place       le bloc est sur index.html, une fois, après le groupe du héros
 *               (héros, barre d'accès rapide, badges) et avant la scène ; nulle
 *               part ailleurs ; nl/index.html et en/index.html identiques à
 *               l'octet à origin/main ;
 *   donnees     chaque mp3 existe et dure `duree` à 0,3 s près ; les instants
 *               des mots sont croissants ; les prises de parole tiennent dans
 *               l'appel ; chaque moment clé tombe dans l'appel ; le fichier
 *               d'instants de chaque appel est celui du générateur ;
 *   transcr     la transcription .sr de chaque appel contient toutes ses
 *               phrases, et son message final ;
 *   textes      dans le bloc : aucun tiret long, ni « Exemple », ni « vrai
 *               appel », « appel réel », « enregistrement », « client de Celya » ;
 *   images      aucune image du bloc ailleurs sur la page : chaque photo du
 *               bloc vit dans assets/ecoute/ (photos propres au bloc) et aucune
 *               autre image de la page n'a le même nom. Échoue tant que les
 *               photos provisoires (assets/metiers/, déjà sur l'accueil) sont
 *               en place : c'est voulu, la PR reste en brouillon jusque-là ;
 *   chargement  au chargement : aucune requête vers un mp3 ni vers les
 *               instants ; une seule des quatre photos choisie (les trois
 *               autres ne sont pas rendues), même bloc à l'écran ;
 *   bouton      « Écouter l'appel » → « Pause » → « Reprendre » → « Réécouter »
 *               (le message final du métier s'affiche à la fin) ;
 *   metier      changer de métier arrête le son et change la photo, le lieu
 *               et la frise ; le panneau revient au repos ;
 *   point       un point de la frise lance l'appel à son instant, et son
 *               libellé s'affiche à droite du bouton ;
 *   hauteur     la carte garde la même hauteur du repos à la fin, phrase par
 *               phrase, pour les quatre appels, à 360 et 1440 px ;
 *   cadre       rien ne dépasse à 360, 390, 768, 1280 et 1440 px ; les quatre
 *               métiers sur une ligne, entrées de 44 px de haut au moins ;
 *   tailles     aucune phrase sous 14 px dans le bloc (repos, phrase, fin) ;
 *   reduit      mouvement réduit : le C immobile, la phrase entière d'un coup ;
 *   clavier     le choix du métier, le bouton et les trois points se pilotent,
 *               dans cet ordre ; les flèches changent de métier ;
 *   erreur      le son ne se charge pas : le bouton revient à « Écouter
 *               l'appel » et la ligne d'erreur s'affiche ;
 *   mesure      avec l'accord : ecoute_play au premier lancement, ecoute_fin
 *               à la fin, avec metier, page, lang ; sans accord : rien ;
 *   sansjs      sans JavaScript : pas de bouton, un lecteur <audio> du métier
 *               choisi, preload="none", aucune requête.
 *
 *   node tests/ecoute.mjs [--captures <dossier>]
 *   node tests/ecoute.mjs --mutants   casse une copie du dépôt, une fois par
 *            vérification, et exige qu'elle crie (--un <id> : ceux d'une seule) */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }

const IDS = ['garage', 'kine', 'salon', 'plombier'];
const WIDTHS = [360, 390, 768, 1280, 1440];
const BTN = ["Écouter l'appel", 'Pause', 'Reprendre', 'Réécouter'];
const isLocal = (u) => { try { const h = new URL(u).hostname; return h === '127.0.0.1' || h === 'localhost'; } catch { return false; } };
const noTags = (s) => { let o; do { o = s; s = s.replace(/<[^<>]*>/g, ''); } while (s !== o); return s.replace(/[<>]/g, ''); };
const dec = (s) => noTags(s).replace(/&nbsp;|[\u00a0\u202f]/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const args = process.argv.slice(2);
const CAPT = args.includes('--captures') ? path.resolve(args[args.indexOf('--captures') + 1]) : null;

/* durée d'un mp3, en parcourant ses trames (aucune dépendance) */
function mp3Duration(file) {
  const b = fs.readFileSync(file);
  let i = 0;
  if (b.slice(0, 3).toString() === 'ID3') i = 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | (b[9] & 127));
  const BR = { 1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] };
  const SR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  let samples = 0, rate = 0;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff || (b[i + 1] & 0xe0) !== 0xe0) { i++; continue; }
    const ver = (b[i + 1] >> 3) & 3, layer = (b[i + 1] >> 1) & 3, bri = b[i + 2] >> 4, sri = (b[i + 2] >> 2) & 3, pad = (b[i + 2] >> 1) & 1;
    if (ver === 1 || layer !== 1 || bri === 0 || bri === 15 || sri === 3) { i++; continue; }
    const sr = SR[ver][sri], br = BR[ver === 3 ? 1 : 2][bri] * 1000, spf = ver === 3 ? 1152 : 576;
    samples += spf; rate = sr; i += Math.floor((spf / 8) * br / sr) + pad;
  }
  return rate ? samples / rate : 0;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.json': 'application/json' };
/* serveur local : seulement les fichiers listés au départ (la requête choisit
 * une entrée, elle ne fabrique jamais un chemin) ; il sert les plages
 * d'octets, comme Vercel, sans quoi un mp3 ne se positionne pas */
function serve(root) {
  const files = new Map();
  for (const rel of fs.readdirSync(root, { recursive: true })) {
    const abs = path.join(root, rel);
    if (/(^|\/)(\.git|node_modules|docs)(\/|$)/.test(rel) || !fs.statSync(abs).isFile()) continue;
    files.set('/' + rel.split(path.sep).join('/'), abs);
  }
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = files.get(p);
      if (!f) { rsp.writeHead(404); return rsp.end(); }
      const size = fs.statSync(f).size, rg = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      const h = { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
      if (rg) {
        const a = +rg[1] || 0, z = rg[2] ? Math.min(+rg[2], size - 1) : size - 1;
        rsp.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${z}/${size}`, 'Content-Length': z - a + 1 });
        fs.createReadStream(f, { start: a, end: z }).pipe(rsp);
      } else { rsp.writeHead(200, { ...h, 'Content-Length': size }); fs.createReadStream(f).pipe(rsp); }
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

/* le bloc dans la page : de <section … id="ecouter"> à sa fermeture */
const blockOf = (html) => { const i = html.indexOf('<section class="sec-tight" id="ecouter">'); if (i < 0) return ''; const j = html.indexOf('</div></section>', i); return html.slice(i, j + 16); };

/* ---------- vérifications statiques ---------- */
async function staticChecks(root, F) {
  const E = JSON.parse(fs.readFileSync(path.join(root, 'data/ecoute.json'), 'utf8'));
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const B = blockOf(main);
  /* place */
  const n = (main.match(/id="ecouter"/g) || []).length;
  if (n !== 1) F.place.push(`index.html : ${n} bloc(s) « Écoutez-la » (1 attendu)`);
  if (!/<nav class="nt-quick"[\s\S]*?<\/nav>\s*<section class="hv-next">[\s\S]*?<\/section>\s*<section class="sec-tight" id="ecouter">[\s\S]*?<\/div><\/section>\s*<section class="sec scn-sec">/.test(main)) F.place.push('index.html : le bloc n\'est pas entre le groupe du héros (barre d\'accès rapide, badges) et la scène');
  const served = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '*.html'], { cwd: root === REPO ? REPO : REPO, encoding: 'utf8' }).split('\n').filter((f) => f && !/^(_src|docs|tests)\//.test(f) && f !== 'index.html');
  for (const f of served) {
    const p = path.join(root, f);
    if (fs.existsSync(p) && /id="ecouter"|class="ne"|assets\/ecoute\//.test(fs.readFileSync(p, 'utf8'))) F.place.push(`${f} : porte le bloc « Écoutez-la » (accueil français seulement)`);
  }
  for (const f of ['nl/index.html', 'en/index.html']) {
    let ref = null;
    try { ref = execFileSync('git', ['show', `origin/main:${f}`], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch { F.place.push(`${f} : origin/main introuvable`); continue; }
    if (fs.readFileSync(path.join(root, f), 'utf8') !== ref) F.place.push(`${f} : n'est plus identique à l'octet à origin/main`);
  }
  /* données */
  if (JSON.stringify(E.appels.map((a) => a.id)) !== JSON.stringify(IDS)) F.donnees.push(`identifiants ${E.appels.map((a) => a.id).join(', ')} (attendus : ${IDS.join(', ')})`);
  const { ecouteFiles } = await import(path.join(REPO, '_src/lib/ecoute.mjs'));
  let files = {};
  try { files = ecouteFiles(E); } catch (e) { F.donnees.push(e.message.replace(/\n\s*/g, ' · ')); }
  for (const a of E.appels) {
    const mp3 = path.join(root, `assets/ecoute/${a.id}.mp3`);
    if (!fs.existsSync(mp3)) { F.donnees.push(`assets/ecoute/${a.id}.mp3 introuvable`); continue; }
    const d = mp3Duration(mp3);
    if (Math.abs(d - a.duree) > 0.3) F.donnees.push(`${a.id} : le mp3 dure ${d.toFixed(2)} s, les données ${a.duree} s (écart toléré 0,3 s)`);
    let last = -1;
    for (const [, , ws] of a.phrases) for (const [w, t] of ws) { if (!(t >= last) || t > a.duree) F.donnees.push(`${a.id} : « ${w} » à ${t} s (instants croissants, dans l'appel)`); last = t; }
    for (const [, t0, t1] of a.segments) if (!(t0 >= 0 && t1 > t0 && t1 <= a.duree)) F.donnees.push(`${a.id} : prise de parole ${t0}–${t1} s hors de l'appel`);
    for (const c of a.chapitres) if (!(c.t > 0 && c.t < a.duree)) F.donnees.push(`${a.id} : moment clé « ${c.libelle} » à ${c.t} s hors de l'appel`);
    const out = path.join(root, `assets/ecoute/${a.id}.json`);
    const want = files[`assets/ecoute/${a.id}.json`];
    if (want && (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== want)) F.donnees.push(`assets/ecoute/${a.id}.json n'est pas celui du générateur (node _src/build.mjs)`);
  }
  /* transcription */
  const srs = [...B.matchAll(/<div class="sr ne-i ne-i(\d)">([\s\S]*?)<\/div>/g)];
  if (srs.length !== 4) F.transcr.push(`${srs.length} transcription(s) dans le bloc (4 attendues)`);
  srs.forEach((m) => {
    const a = E.appels[+m[1]], txt = dec(m[2]);
    if (!a) return;
    for (const [r, , ws] of a.phrases) {
      const ph = dec(ws.map(([w]) => w).join(' '));
      if (!txt.includes(ph)) F.transcr.push(`${a.id} : phrase absente de la transcription : « ${ph} »`);
    }
    if (!txt.includes(dec(`${a.fin.titre} ${a.fin.detail}`))) F.transcr.push(`${a.id} : message final absent de la transcription`);
    if (!/^Transcription/.test(txt) || !txt.includes('Janet : ') || !txt.includes(`${a.appelant} : `)) F.transcr.push(`${a.id} : la transcription ne dit pas qui parle (« Janet : … », « ${a.appelant} : … »)`);
  });
  /* textes */
  const vis = dec(B);
  if (/\u2014|&mdash;|&#8212;/.test(B)) F.textes.push('tiret long dans le bloc');
  for (const w of ['Exemple', 'exemple', 'vrai appel', 'appel réel', 'appels réels', 'enregistrement', 'enregistré', 'client de Celya', 'clients de Celya']) if (vis.includes(w)) F.textes.push(`« ${w} » dans le bloc`);
  /* images : celles du bloc ne paraissent nulle part ailleurs sur la page */
  const out = main.replace(B, '');
  const stem = (u) => u.replace(/^.*\//, '').replace(/-(800|1600)\.(avif|webp)$/, '').replace(/\.(avif|webp|jpg|png)$/, '');
  const others = new Set([...out.matchAll(/(?:src|srcset)="([^"]+)"/g)].flatMap((x) => x[1].split(',').map((s) => s.trim().split(/\s+/)[0])).filter((u) => /\.(avif|webp|jpg|png)$/.test(u)).map(stem));
  for (const a of E.appels) {
    if (!/^assets\/ecoute\//.test(a.photo)) F.images.push(`${a.id} : photo provisoire « ${a.photo} » (attendue dans assets/ecoute/, propre au bloc)`);
    if (others.has(stem(a.photo + '-800.webp'))) F.images.push(`${a.id} : « ${stem(a.photo + '-800.webp')} » paraît aussi ailleurs sur la page`);
  }
}

/* ---------- vérifications dans Chromium ---------- */
async function browserChecks(root, browser, F, only) {
  const srv = await serve(root);
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const want = (id) => !only || only.includes(id);
  const E = JSON.parse(fs.readFileSync(path.join(root, 'data/ecoute.json'), 'utf8'));
  const open = async ({ w = 1440, h = 900, reduce = false, consent = 'denied', js = true, abortMp3 = false } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? 'reduce' : 'no-preference', javaScriptEnabled: js });
    await ctx.addInitScript((c) => {
      try { localStorage.setItem('celya-consent', c); } catch (e) {}
      /* chaque Audio créé par la page est gardé, pour l'inspecter et l'avancer */
      const A = window.Audio;
      window.__aud = [];
      window.Audio = function (u) { const a = new A(u); window.__aud.push(a); return a; };
    }, consent);
    const reqs = [];
    await ctx.route('**/*', (r) => {
      const u = r.request().url();
      if (!isLocal(u)) return r.abort();
      if (abortMp3 && /\.mp3/.test(u)) return r.fulfill({ status: 404, body: '' });
      return r.continue();
    });
    const p = await ctx.newPage();
    p.on('request', (q) => reqs.push(q.url()));
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(base + 'index.html', { waitUntil: 'load' });
    if (js) await p.evaluate(() => document.fonts.ready);
    return { ctx, p, reqs, errs };
  };
  const frame = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))));
  const st = (p) => p.evaluate(() => {
    const c = document.querySelector('.ne'), b = [...document.querySelectorAll('.ne-go>.ne-b')].filter((x) => getComputedStyle(x).display !== 'none');
    const a = window.__aud[window.__aud.length - 1];
    return { st: c.getAttribute('data-st'), b: b.map((x) => x.textContent).join('|'), t: a ? a.currentTime : null, paused: a ? a.paused : null, n: window.__aud.length, h: Math.round(c.getBoundingClientRect().height), hz: Math.round(document.querySelector('.ne-z').getBoundingClientRect().height), chap: document.querySelector('.ne-chap').textContent, err: document.querySelector('.ne-err').textContent };
  });
  /* attend qu'un son joue (au-delà de t) */
  const playing = (p, t = 0) => p.waitForFunction((t) => { const a = window.__aud[window.__aud.length - 1]; return a && !a.paused && a.currentTime > t; }, t, { timeout: 10000 }).then(() => true, () => false);
  const seek = (p, t) => p.evaluate((t) => { window.__aud[window.__aud.length - 1].currentTime = t; }, t);
  const toBlock = (p) => p.evaluate(() => document.getElementById('ecouter').scrollIntoView({ block: 'center' }));
  const shot = async (p, name) => { if (CAPT) { fs.mkdirSync(CAPT, { recursive: true }); await p.locator('#ecouter .ne').screenshot({ path: path.join(CAPT, name + '.png') }); } };

  /* chargement */
  if (want('chargement')) {
    for (const w of [1440, 390]) {
      const { ctx, p, reqs } = await open({ w });
      const photos = () => p.evaluate(() => [...document.querySelectorAll('.ne-ph img')].map((i) => !!i.currentSrc));
      /* le son et les instants : rien avant un clic ; les photos : une seule, celle du métier choisi */
      const PIC = /\/assets\/ecoute\/[a-z]+-(?:800|1600)\.(?:avif|webp)$/;
      const media = () => reqs.filter((u) => /\.mp3|\/assets\/ecoute\//.test(u) && !PIC.test(u));
      const pics = () => reqs.filter((u) => PIC.test(u));
      const first = E.appels[0].photo.split('/').pop();
      const badPics = () => { const q = pics(); return q.length > 1 || q.some((u) => !u.includes('/' + first + '-')) ? q : []; };
      if (media().length) F.chargement.push(`@${w} : requête(s) au chargement : ${media().join(', ')}`);
      /* la photo du métier affiché est là quand on arrive sur le bloc, même par #ecouter */
      if (!pics().some((u) => u.includes('/' + first + '-')) || !(await p.evaluate(() => document.querySelector('.ne-ph img').complete)))
        F.chargement.push(`@${w} : la photo ${first} n'est pas chargée avec la page (la carte resterait vide en arrivant sur le bloc)`);
      /* Chromium charge tôt une image différée proche de l'écran, pas Safari sur iPhone : on lit l'attribut */
      const lz = await p.evaluate(() => [...document.querySelectorAll('.ne-ph img')].map((i) => i.loading));
      if (lz[0] === 'lazy' || lz.slice(1).some((x) => x !== 'lazy')) F.chargement.push(`@${w} : chargement des photos ${JSON.stringify(lz)} (la première sans « lazy », les trois autres en « lazy »)`);
      await toBlock(p); await p.waitForTimeout(600);
      const ph = await photos();
      if (ph.filter(Boolean).length !== 1 || !ph[0]) F.chargement.push(`@${w} : photos chargées ${JSON.stringify(ph)} (seule la première attendue)`);
      if (media().length) F.chargement.push(`@${w} : requête(s), bloc à l'écran, avant tout clic : ${media().join(', ')}`);
      if (badPics().length) F.chargement.push(`@${w} : photos demandées avant tout clic : ${badPics().join(', ')} (une seule attendue, ${first})`);
      if (w === 1440) await shot(p, 'ecoute-1440-repos');
      if (w === 390) await shot(p, 'ecoute-390-repos');
      await ctx.close();
    }
  }
  /* bouton : ses quatre textes */
  if (want('bouton') || want('mesure')) {
    for (const [consent, w] of [['granted', 1440], ['denied', 390]]) {
      const { ctx, p, errs } = await open({ w, consent });
      await toBlock(p);
      const seen = [(await st(p)).b];
      await p.click('.ne-go');
      if (!(await playing(p, 0.5))) F.bouton.push(`@${w} : le son ne démarre pas`);
      seen.push((await st(p)).b);
      await p.waitForTimeout(5000);
      if (w === 1440) await shot(p, 'ecoute-1440-lecture'); else await shot(p, 'ecoute-390-lecture');
      await p.click('.ne-go'); await frame(p);
      const s2 = await st(p); seen.push(s2.b);
      if (!s2.paused) F.bouton.push(`@${w} : « Pause » n'arrête pas le son`);
      await p.click('.ne-go'); await playing(p, s2.t);
      await seek(p, E.appels[0].duree - 0.6);
      await p.waitForFunction(() => document.querySelector('.ne').getAttribute('data-st') === 'fin', null, { timeout: 8000 }).catch(() => {});
      await frame(p);
      const s3 = await st(p); seen.push(s3.b);
      if (w === 1440) await shot(p, 'ecoute-1440-fin'); else await shot(p, 'ecoute-390-fin');
      if (JSON.stringify(seen) !== JSON.stringify(BTN)) F.bouton.push(`@${w} : textes du bouton ${JSON.stringify(seen)} (attendus ${JSON.stringify(BTN)})`);
      const finVis = await p.evaluate(() => [...document.querySelectorAll('.ne-fin')].filter((x) => getComputedStyle(x).visibility === 'visible').map((x) => x.querySelector('.ne-big').textContent));
      if (JSON.stringify(finVis) !== JSON.stringify([E.appels[0].fin.titre])) F.bouton.push(`@${w} : à la fin, message affiché ${JSON.stringify(finVis)}`);
      if (s3.chap) F.bouton.push(`@${w} : un moment clé reste affiché à la fin (« ${s3.chap} »)`);
      /* Réécouter : repart du début */
      await p.click('.ne-go');
      if (!(await playing(p, 0.1)) || (await st(p)).t > 5) F.bouton.push(`@${w} : « Réécouter » ne repart pas du début`);
      const dl = await p.evaluate(() => (window.dataLayer || []).filter((e) => /^ecoute_/.test(e.event)));
      if (consent === 'granted') {
        const play = dl.filter((e) => e.event === 'ecoute_play'), fin = dl.filter((e) => e.event === 'ecoute_fin');
        const okEv = (e) => e && e.metier === 'garage' && e.page === '/index.html' && e.lang === 'fr';
        if (play.length !== 1 || !okEv(play[0])) F.mesure.push(`avec l'accord : ecoute_play ${JSON.stringify(play)} (un seul, premier lancement, metier/page/lang)`);
        if (fin.length !== 1 || !okEv(fin[0])) F.mesure.push(`avec l'accord : ecoute_fin ${JSON.stringify(fin)} (un, à la fin)`);
      } else if (dl.length) F.mesure.push(`sans accord : ${dl.length} événement(s) poussé(s)`);
      if (errs.length) F.bouton.push(`@${w} : erreur JS ${errs.join(' · ')}`);
      await ctx.close();
    }
  }
  /* changer de métier */
  if (want('metier')) {
    const { ctx, p } = await open({ w: 1440 });
    await toBlock(p);
    await p.click('.ne-go'); await playing(p, 2.2);
    const before = await p.evaluate(() => ({ n: document.querySelectorAll('.ne-sg').length }));
    await p.click('label[for=ne1]'); await frame(p);
    const r = await p.evaluate(() => {
      const shown = (sel) => [...document.querySelectorAll(sel)].filter((x) => getComputedStyle(x).display !== 'none');
      const a = window.__aud[window.__aud.length - 1];
      return { paused: a.paused, st: document.querySelector('.ne').getAttribute('data-st'), photo: shown('.ne-ph picture').map((x) => x.querySelector('img').getAttribute('src')), lieu: shown('.ne-st1 .ne-k').map((x) => x.textContent), segs: shown('.ne-fr').map((x) => x.querySelectorAll('.ne-sg').length), say: document.querySelector('.ne-say').textContent, b: [...document.querySelectorAll('.ne-go>.ne-b')].filter((x) => getComputedStyle(x).display !== 'none').map((x) => x.textContent).join('') };
    });
    const k = E.appels[1];
    if (!r.paused) F.metier.push('changer de métier n\'arrête pas le son');
    if (r.st !== null || r.say || r.b !== BTN[0]) F.metier.push(`le panneau ne revient pas au repos (état ${r.st}, bouton « ${r.b} »)`);
    if (r.photo.length !== 1 || !r.photo[0].includes(k.photo.replace(/^assets\//, ''))) F.metier.push(`photo ${JSON.stringify(r.photo)} (attendue ${k.photo})`);
    if (JSON.stringify(r.lieu) !== JSON.stringify([k.lieu])) F.metier.push(`lieu ${JSON.stringify(r.lieu)} (attendu « ${k.lieu} »)`);
    if (JSON.stringify(r.segs) !== JSON.stringify([k.segments.length])) F.metier.push(`frise ${JSON.stringify(r.segs)} (attendue : ${k.segments.length} traits)`);
    await frame(p);
    if (await p.evaluate(() => window.__aud.some((a) => !a.paused))) F.metier.push('deux sons à la fois');
    await ctx.close();
  }
  /* un point de la frise */
  if (want('point')) {
    const { ctx, p } = await open({ w: 1440 });
    await toBlock(p);
    const ch = E.appels[0].chapitres[1];
    await p.click('.ne-fr.ne-i0 .ne-dot >> nth=1');
    const ok = await playing(p, 0.05);
    const s = await st(p);
    if (!ok || Math.abs(s.t - ch.t) > 1.5) F.point.push(`le 2e point lance l'appel à ${s.t != null ? s.t.toFixed(2) : '–'} s (attendu ${ch.t} s)`);
    await frame(p);
    if ((await st(p)).chap !== ch.libelle) F.point.push(`libellé à droite du bouton « ${(await st(p)).chap} » (attendu « ${ch.libelle} »)`);
    await ctx.close();
  }
  /* hauteur constante, phrase par phrase, quatre appels */
  if (want('hauteur')) {
    for (const w of [360, 1440]) {
      const { ctx, p } = await open({ w, h: 800 });
      await toBlock(p);
      for (let k = 0; k < 4; k++) {
        const a = E.appels[k];
        await p.click(`label[for=ne${k}]`); await frame(p);
        const r0 = await st(p), hs = [r0.h], hz = [r0.hz];
        await p.click('.ne-go'); await playing(p, 0.2);
        { const r = await st(p); hs.push(r.h); hz.push(r.hz); }
        for (const ph of a.phrases) { await seek(p, ph[1] + 0.05); await frame(p); const r = await st(p); hs.push(r.h); hz.push(r.hz); }
        await seek(p, a.duree - 0.4);
        await p.waitForFunction(() => document.querySelector('.ne').getAttribute('data-st') === 'fin', null, { timeout: 6000 }).catch(() => {});
        await frame(p);
        const end = await st(p); hs.push(end.h); hz.push(end.hz);
        if (end.st !== 'fin') F.hauteur.push(`@${w} ${a.id} : pas d'état final (${end.st})`);
        const u = [...new Set(hs)];
        if (u.length !== 1) F.hauteur.push(`@${w} ${a.id} : la carte change de hauteur (${u.join(', ')} px)`);
        const uz = [...new Set(hz)];
        if (uz.length !== 1) F.hauteur.push(`@${w} ${a.id} : la zone de texte change de hauteur (${uz.join(', ')} px)`);
        if (k === 0) var ref = hs[0];
        else if (hs[0] !== ref) F.hauteur.push(`@${w} ${a.id} : ${hs[0]} px au repos, ${ref} px pour le garage`);
        if (w === 360 && k === 3) await shot(p, 'ecoute-360-plombier-fin');
      }
      await ctx.close();
    }
  }
  /* cadre et tailles */
  if (want('cadre') || want('tailles')) {
    for (const w of WIDTHS) {
      const { ctx, p } = await open({ w, h: 860 });
      await toBlock(p);
      const measure = () => p.evaluate(() => {
        const card = document.querySelector('.ne'), cb = card.getBoundingClientRect(), bad = [], small = [];
        for (const el of card.querySelectorAll('*')) {
          if (el.closest('.sr,noscript')) continue;
          const cs = getComputedStyle(el), b = el.getBoundingClientRect();
          if (!b.width || cs.visibility === 'hidden' || el.closest('.ne-ph')) continue;
          if (b.left < cb.left - 1 || b.right > cb.right + 1) bad.push(`${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ')[0]} (${Math.round(b.left)} → ${Math.round(b.right)} ; carte ${Math.round(cb.left)} → ${Math.round(cb.right)})`);
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          if (own && cs.opacity !== '0' && parseFloat(cs.fontSize) < 14) small.push(`${el.tagName.toLowerCase()}.${el.className} ${cs.fontSize} « ${el.textContent.trim().slice(0, 30)} »`);
        }
        const labs = [...card.querySelectorAll('.ne-seg label')].map((l) => l.getBoundingClientRect());
        const ph = card.querySelector('.ne-ph').getBoundingClientRect(), mid = card.querySelector('.ne-mid').getBoundingClientRect();
        const geo = { cardH: Math.round(cb.height), phTop: Math.round(ph.top - cb.top), phH: Math.round(ph.height), midTop: Math.round(mid.top - cb.top) };
        return { geo, sw: document.documentElement.scrollWidth, vw: innerWidth, bad: [...new Set(bad)].slice(0, 5), small: [...new Set(small)], tops: [...new Set(labs.map((b) => Math.round(b.top)))], hmin: Math.min(...labs.map((b) => b.height)) };
      });
      const check = (r, when) => {
        if (want('cadre')) {
          if (r.sw !== r.vw) F.cadre.push(`@${w} ${when} : scrollWidth ${r.sw} ≠ ${r.vw}`);
          if (r.bad.length) F.cadre.push(`@${w} ${when} : hors de la carte : ${r.bad.join(', ')}`);
          if (r.tops.length !== 1) F.cadre.push(`@${w} : les quatre métiers sur ${r.tops.length} lignes`);
          if (r.hmin < 44) F.cadre.push(`@${w} : entrée du choix du métier de ${r.hmin} px de haut (44 au moins)`);
          /* sous 720 px : la photo en haut de la carte (250 px), le C et le texte dessous, sur le beige plein ;
             au-dessus : la photo sous toute la carte */
          const g = r.geo;
          if (r.vw <= 720) {
            if (g.phTop !== 0 || Math.abs(g.phH - 250) > 2) F.cadre.push(`@${w} ${when} : photo de ${g.phH} px à ${g.phTop} px du haut (250 px en haut de la carte attendus)`);
            if (g.midTop < g.phTop + g.phH - 1) F.cadre.push(`@${w} ${when} : le C commence à ${g.midTop} px, sur la photo (qui finit à ${g.phTop + g.phH} px)`);
          } else if (g.phTop !== 0 || Math.abs(g.phH - g.cardH) > 2) F.cadre.push(`@${w} ${when} : photo de ${g.phH} px pour une carte de ${g.cardH} px (toute la carte attendue)`);
        }
        if (want('tailles') && r.small.length) F.tailles.push(`@${w} ${when} : ${r.small.join(', ')}`);
      };
      check(await measure(), 'repos');
      /* pendant la plus longue phrase (plombier), puis à la fin */
      await p.click('label[for=ne3]'); await frame(p);
      await p.click('.ne-go'); await playing(p, 0.2);
      await seek(p, 17.75); await frame(p);
      check(await measure(), 'phrase');
      await seek(p, E.appels[3].duree - 0.4);
      await p.waitForFunction(() => document.querySelector('.ne').getAttribute('data-st') === 'fin', null, { timeout: 6000 }).catch(() => {});
      await frame(p);
      check(await measure(), 'fin');
      await ctx.close();
    }
  }
  /* mouvement réduit */
  if (want('reduit')) {
    const { ctx, p } = await open({ w: 390, reduce: true });
    await toBlock(p);
    await p.click('.ne-go'); await playing(p, 0.2);
    await seek(p, 7.4); await frame(p); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({
      bars: [...document.querySelectorAll('.ne-cv i')].map((i) => getComputedStyle(i).transform).filter((x) => x !== 'none'),
      words: [...document.querySelectorAll('.ne-say span')].map((s) => getComputedStyle(s).opacity),
      fill: [...document.querySelectorAll('.ne-fr.ne-i0 .ne-sg i')].map((i) => getComputedStyle(i).transform).filter((x) => x !== 'none' && x !== 'matrix(0, 0, 0, 1, 0, 0)').length,
    }));
    if (r.bars.length) F.reduit.push(`mouvement réduit : ${r.bars.length} barre(s) du C bougent`);
    if (!r.words.length || r.words.some((o) => o !== '1')) F.reduit.push(`mouvement réduit : phrase pas entière (${r.words.join(' ')})`);
    if (!r.fill) F.reduit.push('mouvement réduit : la frise n\'avance pas');
    await ctx.close();
  }
  /* clavier */
  if (want('clavier')) {
    const { ctx, p } = await open({ w: 1440 });
    await toBlock(p);
    await p.focus('a[href="#ecouter"], .hv-next a, .nt-quick a').catch(() => {});
    await p.evaluate(() => { const b = document.querySelector('.hv-next'); const t = document.createElement('button'); t.id = '__avant'; t.textContent = 'x'; b.appendChild(t); t.focus(); });
    const seq = [];
    for (let i = 0; i < 5; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => { const a = document.activeElement; return a.id || a.className.split(' ').pop() || a.tagName; })); }
    const wantSeq = ['ne0', 'ne-go', 'ne-dot', 'ne-dot', 'ne-dot'];
    if (JSON.stringify(seq) !== JSON.stringify(wantSeq)) F.clavier.push(`ordre au clavier ${JSON.stringify(seq)} (attendu ${JSON.stringify(wantSeq)})`);
    /* Entrée sur le bouton lance, flèche sur le choix du métier change de métier et arrête le son */
    await p.focus('.ne-go'); await p.keyboard.press('Enter');
    if (!(await playing(p, 0.2))) F.clavier.push('Entrée sur le bouton ne lance pas l\'appel');
    await p.focus('#ne0'); await p.keyboard.press('ArrowRight'); await frame(p);
    const r = await p.evaluate(() => ({ k: document.querySelector('input[name=ne]:checked').id, paused: window.__aud.every((a) => a.paused) }));
    if (r.k !== 'ne1' || !r.paused) F.clavier.push(`flèche droite : métier ${r.k}, son ${r.paused ? 'arrêté' : 'qui continue'}`);
    /* un point au clavier */
    await p.focus('.ne-fr.ne-i1 .ne-dot >> nth=0').catch(() => {});
    await p.evaluate(() => document.querySelectorAll('.ne-fr.ne-i1 .ne-dot')[0].focus());
    await p.keyboard.press('Enter');
    if (!(await playing(p, E.appels[1].chapitres[0].t - 0.5))) F.clavier.push('Entrée sur un point ne lance pas l\'appel à son instant');
    await ctx.close();
  }
  /* erreur */
  if (want('erreur')) {
    const { ctx, p } = await open({ w: 390, abortMp3: true });
    await toBlock(p);
    await p.click('.ne-go');
    await p.waitForFunction(() => document.querySelector('.ne-err').textContent, null, { timeout: 8000 }).catch(() => {});
    const s = await st(p);
    const vis = await p.evaluate(() => getComputedStyle(document.querySelector('.ne-err')).display !== 'none');
    if (s.err !== 'Le son ne se charge pas. Réessayez.' || !vis) F.erreur.push(`son introuvable : ligne d'erreur « ${s.err} »`);
    if (s.b !== BTN[0]) F.erreur.push(`son introuvable : bouton « ${s.b} » (attendu « ${BTN[0]} »)`);
    await ctx.close();
  }
  /* sans JavaScript */
  if (want('sansjs')) {
    const { ctx, p, reqs } = await open({ w: 390, js: false });
    await toBlock(p).catch(() => {});
    await p.locator('#ecouter').scrollIntoViewIfNeeded();
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({
      btn: getComputedStyle(document.querySelector('.ne-go')).display,
      aud: [...document.querySelectorAll('.ne-nojs')].filter((x) => getComputedStyle(x).display !== 'none').map((x) => { const a = x.querySelector('audio'); return [a.getAttribute('src'), a.getAttribute('preload'), a.hasAttribute('controls')]; }),
    }));
    if (r.btn !== 'none') F.sansjs.push('sans JS : le bouton est affiché');
    if (r.aud.length !== 1 || !/assets\/ecoute\/garage\.mp3$/.test(r.aud[0][0]) || r.aud[0][1] !== 'none' || !r.aud[0][2]) F.sansjs.push(`sans JS : lecteurs ${JSON.stringify(r.aud)} (un, garage, preload none, controls)`);
    if (reqs.some((u) => /\.mp3/.test(u))) F.sansjs.push('sans JS : un mp3 se charge sans clic');
    await ctx.close();
  }
  srv.close();
}

const IDS_T = ['place', 'donnees', 'transcr', 'textes', 'images', 'chargement', 'bouton', 'metier', 'point', 'hauteur', 'cadre', 'tailles', 'reduit', 'clavier', 'erreur', 'mesure', 'sansjs'];
const STATIC = ['place', 'donnees', 'transcr', 'textes', 'images'];
async function run(root, { only = null } = {}) {
  const F = Object.fromEntries(IDS_T.map((k) => [k, []]));
  await staticChecks(root, F);
  if (only && only.every((k) => STATIC.includes(k))) return F;
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try { await browserChecks(root, browser, F, only); } finally { await browser.close(); }
  return F;
}

/* ---------- mutants : chaque vérification doit crier sur une copie cassée ---------- */
const MUTANTS = [
  ['place', 'le bloc après la scène', (r) => edit(r, 'index.html', /(<section class="sec-tight" id="ecouter">[\s\S]*?<\/div><\/section>\n)(<section class="sec scn-sec">[\s\S]*?<\/section>\n)/, '$2$1')],
  ['place', 'le bloc sur l\'accueil néerlandais', (r) => edit(r, 'nl/index.html', '<section class="sec scn-sec">', '<section class="sec-tight" id="ecouter"></section><section class="sec scn-sec">')],
  ['donnees', 'une durée fausse', (r) => edit(r, 'data/ecoute.json', '"duree": 54.33', '"duree": 50.33')],
  ['donnees', 'un mot hors d\'ordre', (r) => edit(r, 'data/ecoute.json', '"Martin,",\n       1.94', '"Martin,",\n       1.5')],
  ['donnees', 'un cadrage hors de 0 à 100 %', (r) => edit(r, 'data/ecoute.json', '"cadrage": "80% 60%"', '"cadrage": "120% 60%"')],
  ['donnees', 'un fichier d\'instants périmé', (r) => edit(r, 'assets/ecoute/kine.json', '"duree":37.72', '"duree":37.7')],
  ['transcr', 'une phrase perdue', (r) => edit(r, 'index.html', /(<div class="sr ne-i ne-i2">[\s\S]*?) Je vous écoute\./, '$1')],
  ['textes', 'une mention « Exemple »', (r) => edit(r, 'index.html', '>Garage Martin, mardi', '>Exemple : Garage Martin, mardi')],
  ['textes', 'un tiret long', (r) => edit(r, 'index.html', '<p class="ne-big">RDV pris. M.', '<p class="ne-big">RDV pris \u2014 M.')],
  ['chargement', 'le mp3 préchargé', (r) => edit(r, 'celya.js', 'go.hidden=false;', "go.hidden=false;new Audio('/assets/ecoute/garage.mp3');")],
  ['chargement', 'la photo du garage chargée en différé', (r) => edit(r, 'index.html', 'style="--nx:83% 62%" alt="" decoding="async"', 'style="--nx:83% 62%" alt="" loading="lazy" decoding="async"')],
  ['chargement', 'les quatre photos rendues', (r) => edit(r, 'celya.css', '#ne0:not(:checked)~* .ne-i0,#ne1:not(:checked)~* .ne-i1,#ne2:not(:checked)~* .ne-i2,#ne3:not(:checked)~* .ne-i3{display:none}', '.ne-sr0{display:none}')],
  ['bouton', '« Pause » jamais affiché', (r) => edit(r, 'celya.css', '.ne[data-b="1"] .ne-b1,', '')],
  ['bouton', '« Réécouter » jamais affiché', (r) => edit(r, 'celya.css', ',.ne[data-b="3"] .ne-b3', '')],
  ['bouton', 'la fin ne montre pas le message du patron', (r) => edit(r, 'celya.css', '.ne[data-st=fin]>#ne0:checked~.ne-mid .ne-f0,', '')],
  ['metier', 'le son continue après un changement de métier', (r) => { edit(r, 'celya.js', "if(t.closest('input[name=ne]')){if(idx()!==cur)reset();return;}", "if(t.closest('input[name=ne]'))return;"); edit(r, 'celya.js', 'if(idx()!==cur){reset();return;}', ''); }],
  ['point', 'un point au mauvais instant', (r) => edit(r, 'index.html', 'data-t="30.05"', 'data-t="20.05"')],
  ['hauteur', 'sans les gabarits de hauteur', (r) => edit(r, 'index.html', /<div class="ne-st ne-gh"[\s\S]*?<\/div>\n<div class="ne-st ne-gh ne-ghc"[\s\S]*?<\/div>\n/, '')],
  ['cadre', 'la photo sous le texte sur téléphone', (r) => edit(r, 'celya.css', '  .ne>.ne-ph{bottom:auto;height:250px}\n', '')],
  ['hauteur', 'le moment clé qui pousse la frise sur téléphone', (r) => edit(r, 'celya.css', '  .ne-chap{flex-basis:100%}\n', '')],
  ['cadre', 'le C posé sur la photo', (r) => edit(r, 'celya.css', '  .ne-mid{margin-top:160px}\n', '')],
  ['cadre', 'des entrées trop larges', (r) => edit(r, 'celya.css', '  .ne-seg label{padding:0 12px}', '  .ne-seg label{padding:0 30px}')],
  ['tailles', 'le lieu en 12 px', (r) => edit(r, 'celya.css', '.ne-k{font-size:15px;', '.ne-k{font-size:12px;')],
  ['reduit', 'le C bouge en mouvement réduit', (r) => edit(r, 'celya.js', 'if(!REDUCE&&e!==S.env){', 'if(e!==S.env){')],
  ['clavier', 'les points hors du clavier', (r) => edit(r, 'index.html', /<button class="ne-dot" type="button"/g, '<button class="ne-dot" type="button" tabindex="-1"')],
  ['erreur', 'pas de ligne d\'erreur', (r) => edit(r, 'celya.js', "err.textContent=err.getAttribute('data-msg');", '')],
  ['mesure', 'ecoute_fin jamais envoyé', (r) => edit(r, 'celya.js', "track({event:'ecoute_fin'", "({event:'ecoute_fin'")],
  ['sansjs', 'pas de lecteur sans JS', (r) => edit(r, 'index.html', /<noscript><div class="ne-nojs ne-i ne-i0">[\s\S]*?<\/noscript>/, '')],
];
function edit(root, rel, from, to) {
  const f = path.join(root, rel), s = fs.readFileSync(f, 'utf8');
  const n = s.replace(from, to);
  if (n === s) throw new Error(`mutant sans effet sur ${rel}`);
  fs.writeFileSync(f, n);
}
async function mutants(seul = null) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ecoute-'));
  const copy = () => {
    fs.rmSync(path.join(tmp, 'r'), { recursive: true, force: true });
    fs.cpSync(REPO, path.join(tmp, 'r'), { recursive: true, filter: (s) => !/\/(\.git|node_modules|docs|assets\/video)(\/|$)/.test(s.slice(REPO.length)) });
    return path.join(tmp, 'r');
  };
  const list = MUTANTS.filter(([id]) => !seul || id === seul);
  let killed = 0;
  for (const [id, what, apply] of list) {
    const r = copy();
    apply(r);
    const F = await run(r, { only: [id] });
    const hit = F[id].length > 0;
    killed += hit;
    console.log(`  ${hit ? '✓' : '✗'} ${id} crie : ${what}${hit ? '' : ' (NON DÉTECTÉ)'}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\n${killed}/${list.length} mutants détectés.`);
  process.exit(killed === list.length ? 0 : 1);
}

if (args.includes('--mutants')) await mutants(args.includes('--un') ? args[args.indexOf('--un') + 1] : null);
else {
  console.log('Bloc « Écoutez-la » (accueil français, 13/12/2026)');
  const F = await run(REPO);
  for (const k of IDS_T) console.log(`  ${F[k].length ? '✗' : '✓'} ${k}${F[k].length ? '\n      ' + F[k].join('\n      ') : ''}`);
  const n = Object.values(F).reduce((a, v) => a + v.length, 0);
  console.log(n ? `\n${n} écart(s).` : '\nTout passe.');
  process.exit(n ? 1 : 0);
}
