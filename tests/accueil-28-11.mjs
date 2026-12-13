#!/usr/bin/env node
/* Test — les trois accueils du 28/11/2026 (prototype validé par Bora,
 * docs/maquettes-28-11/ ; décisions dans CLAUDE.md, lot « accueil du
 * 28 novembre 2026 »). FR, NL, EN.
 *
 *   carte    la carte du héros : trois temps, les textes de data/i18n.json
 *            (home.nh_temps, home.nh_res) dans chaque langue, une boucle de
 *            18 s (6 s par temps), et la carte garde sa hauteur d'un temps à
 *            l'autre (elle ne saute jamais) ;
 *   reduit   en mouvement réduit, seul le troisième temps est visible, fixe ;
 *   metiers  onze cartes, dans l'ordre de Bora, chacune avec son nom, sa
 *            phrase et ses trois capacités (data/metiers.json
 *            <métier>.accueil) ; aucune photo deux fois sur la page ; un lien
 *            pour chaque métier qui a sa page dans la langue, aucun sinon ;
 *   onglets  WhatsApp : les deux onglets ont la même boîte (largeur et
 *            hauteur du panneau et de l'iPhone identiques avant et après le
 *            changement d'onglet), à 1440 et 390 px ;
 *   quick    téléphone : la barre d'accès rapide paraît une fois le héros
 *            passé, chaque lien mène à une section qui existe, un toucher y
 *            mène et l'entrée se surligne ; absente sur ordinateur ;
 *   bande    téléphone : les étapes de la scène sont en ligne, la bande et la
 *            barre de cinq segments sont en phase avec l'écran du téléphone
 *            (même boucle de 15 s, même instant ; à 4 s, une carte a glissé) ;
 *   cadre    rien ne dépasse : scrollWidth == innerWidth, et tout bloc qui
 *            sortirait de l'écran est coupé par un parent qui, lui, y tient ; à
 *            360, 390, 768, 1100, 1280, 1440 et 1920 px, trois langues ;
 *   titres   le H1 et la liste des H2 sont ceux d'origin/main, dans l'ordre.
 *
 *   node tests/accueil-28-11.mjs
 *   node tests/accueil-28-11.mjs --mutants   casse une copie du dépôt, une fois
 *            par vérification, et exige qu'elle crie (--un <id> : ceux d'une seule) */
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

const PAGES = { fr: 'index.html', nl: 'nl/index.html', en: 'en/index.html' };
const ORDRE = ['cabinets', 'restaurants', 'independants', 'garages', 'veterinaires', 'plombiers', 'fiduciaires', 'chauffagistes', 'syndics', 'electriciens', 'serruriers'];
const WIDTHS = [360, 390, 768, 1100, 1280, 1440, 1920];
const isLocal = (u) => { try { const h = new URL(u).hostname; return h === '127.0.0.1' || h === 'localhost'; } catch { return false; } };
/* balises retirées jusqu'au point fixe (une seule passe laisserait « <<b>b> » se recomposer :
 * CodeQL, « Incomplete multi-character sanitization ») ; texte comparé, jamais réinjecté */
const noTags = (s) => { let o; do { o = s; s = s.replace(/<[^<>]*>/g, ''); } while (s !== o); return s.replace(/[<>]/g, ''); };
const dec = (s) => noTags(s).replace(/&nbsp;| /g, ' ').replace(/&#39;|&rsquo;/g, '’').replace(/'/g, '’').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
/* le serveur local ne sert que les fichiers listés au départ : la requête choisit une
 * entrée de la liste, elle ne fabrique jamais un chemin (CodeQL, « Uncontrolled data
 * used in path expression ») */
function serve(root) {
  const files = new Map();
  for (const rel of fs.readdirSync(root, { recursive: true })) {
    const abs = path.join(root, rel);
    if (/(^|\/)(\.git|node_modules)(\/|$)/.test(rel) || !fs.statSync(abs).isFile()) continue;
    files.set('/' + rel.split(path.sep).join('/'), abs);
  }
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = files.get(p);
      if (!f) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}

/* ---------- vérifications statiques ---------- */
function staticChecks(root, F) {
  const i18n = JSON.parse(fs.readFileSync(path.join(root, 'data/i18n.json'), 'utf8'));
  const met = JSON.parse(fs.readFileSync(path.join(root, 'data/metiers.json'), 'utf8'));
  for (const [lang, rel] of Object.entries(PAGES)) {
    const html = fs.readFileSync(path.join(root, rel), 'utf8');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const h = i18n[lang].home;
    /* carte : les trois temps et leurs textes */
    const temps = [...main.matchAll(/<div class="nh-sc nh-sc(\d)">([\s\S]*?)<\/div>(?=<div class="nh-sc|<\/div>)/g)];
    if (temps.length !== 3) F.carte.push(`${rel} : ${temps.length} temps dans la carte (3 attendus)`);
    temps.forEach((m, k) => {
      const got = [...m[2].matchAll(/<span class="nh-me nh-b[^"]*">([\s\S]*?)<\/span>|<span class="nh-her nh-b[^"]*"><img[^>]*><span>([\s\S]*?)<\/span><\/span>/g)].map((x) => dec(x[1] || x[2]));
      const want = (h.nh_temps[k] || []).map(([, x]) => dec(x));
      if (JSON.stringify(got) !== JSON.stringify(want)) F.carte.push(`${rel} : temps ${k + 1} « ${got.join(' / ')} » au lieu de « ${want.join(' / ')} »`);
      if (k === 2 && !m[2].includes(`<span class="nh-res nh-b nh-b3">${h.nh_res}</span>`)) F.carte.push(`${rel} : l'étiquette du troisième temps manque`);
    });
    /* métiers : onze cartes, ordre, capacités, liens */
    const band = (/<nav class="nt-mq"[\s\S]*?<\/nav>/.exec(main) || [''])[0];
    const cards = [...band.matchAll(/<(a|div) class="nt-mc"(?: href="([^"]*)")?><img src="[^"]*\/([a-z]+)\.webp"[^>]*><span class="nt-mc-t"><b>([\s\S]*?)<\/b><span class="nt-mc-q">([\s\S]*?)<\/span><span class="nt-cap">([\s\S]*?)<\/span><\/span><\/\1>/g)];
    if (cards.length !== 11) F.metiers.push(`${rel} : ${cards.length} cartes métiers (11 attendues)`);
    if (/aria-hidden/.test(band)) F.metiers.push(`${rel} : une carte recopiée (aria-hidden) dans la bande`);
    cards.forEach((m, k) => {
      const id = m[3], M = met[id];
      if (id !== ORDRE[k]) F.metiers.push(`${rel} : carte ${k + 1} « ${id} » au lieu de « ${ORDRE[k]} »`);
      if (!M) return;
      const caps = [...m[6].matchAll(/<i>([\s\S]*?)<\/i>/g)].map((x) => dec(x[1]));
      const want = M.accueil[lang].capacites.map(dec);
      if (caps.length !== 3 || JSON.stringify(caps) !== JSON.stringify(want)) F.metiers.push(`${rel} : ${id}, capacités « ${caps.join(' · ')} » au lieu de « ${want.join(' · ')} »`);
      if (!dec(m[4]) || !dec(m[5])) F.metiers.push(`${rel} : ${id} sans nom ou sans phrase`);
      const page = M.pages[lang];
      if (page ? m[1] !== 'a' || m[2] !== page : m[1] !== 'div') F.metiers.push(`${rel} : ${id}, lien « ${m[2] || 'aucun'} » (attendu : ${page || 'aucun'})`);
    });
    /* aucune photo deux fois sur la page (les icônes de marque et l'avatar de Janet ne sont pas des photos) */
    /* une <img> par image (dans un <picture>, ses <source> sont la même image) */
    const srcs = [...main.matchAll(/<img[^>]* src="([^"]+)"/g)].map((x) => x[1]).filter((s) => !/assets\/brand\/|orbe-|^data:/.test(s));
    const dup = srcs.filter((s, i) => srcs.indexOf(s) !== i);
    if (dup.length) F.metiers.push(`${rel} : image en double : ${[...new Set(dup)].join(', ')}`);
    /* barre d'accès rapide : chaque lien mène à une section qui existe */
    const quick = (/<nav class="nt-quick"[^>]*>([\s\S]*?)<\/nav>/.exec(main) || [, ''])[1];
    const links = [...quick.matchAll(/href="#([^"]+)"/g)].map((x) => x[1]);
    if (links.length !== 5) F.quick.push(`${rel} : ${links.length} entrées dans la barre d'accès rapide (5 attendues)`);
    for (const id of links) if (!new RegExp(`<section[^>]* id="${id}"`).test(main)) F.quick.push(`${rel} : « #${id} » ne mène à aucune section`);
    /* titres : H1 et H2 d'origin/main */
    let before;
    try { before = execFileSync('git', ['show', `origin/main:${rel}`], { cwd: REPO, encoding: 'utf8' }); } catch { F.titres.push(`${rel} : origin/main introuvable`); continue; }
    const tit = (s) => { const m = s.slice(s.indexOf('<main'), s.indexOf('</main>')); return { h1: [...m.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((x) => dec(x[1].replace(/<br\b[^<>]*>/g, ' '))), h2: [...m.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((x) => dec(x[1])) }; };
    const a = tit(before), b = tit(html);
    /* changements de titres datés et voulus, lus dans tests/corrections-autorisees.json
     * (13/12/2026, décision de Bora : sur index.html, le H2 du bloc « Écoutez-la »
     * ajouté, et l'ancien H2 de l'appel final renommé) : origin/main, une fois ces
     * changements appliqués, doit rendre exactement la liste de la page ; une fois
     * la PR fusionnée, ils ne changent plus rien */
    const CA = JSON.parse(fs.readFileSync(path.join(REPO, 'tests/corrections-autorisees.json'), 'utf8')).pages[rel] || {};
    const ren = Object.fromEntries(Object.entries(CA.h2_modifies || {}).map(([o, x]) => [dec(o), dec(x)]));
    const add = (CA.h2_ajouts || []).map(dec);
    if ((add.length || Object.keys(ren).length) && !Object.values(ren).some((x) => a.h2.includes(x))) {
      a.h2 = a.h2.map((x) => ren[x] || x);
      b.h2 = b.h2.filter((x, i) => !(add.includes(x) && b.h2.indexOf(x) === i && !a.h2.includes(x)));
    }
    if (JSON.stringify(a.h1) !== JSON.stringify(b.h1)) F.titres.push(`${rel} : H1 ${JSON.stringify(b.h1)} au lieu de ${JSON.stringify(a.h1)}`);
    if (JSON.stringify(a.h2) !== JSON.stringify(b.h2)) F.titres.push(`${rel} : H2\n      main : ${a.h2.join(' / ')}\n      ici  : ${b.h2.join(' / ')}`);
  }
}

/* ---------- vérifications dans Chromium ---------- */
async function browserChecks(root, browser, F, only) {
  const srv = await serve(root);
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const want = (id) => !only || only.includes(id);
  const open = async (rel, { w, h = 900, reduce = false } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    await ctx.addInitScript(() => { try { localStorage.setItem('celya-consent', 'denied'); } catch (e) {} });
    await ctx.route('**/*', (r) => (isLocal(r.request().url()) ? r.continue() : r.abort()));
    const p = await ctx.newPage();
    await p.goto(base + rel, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    return { ctx, p };
  };
  for (const [lang, rel] of Object.entries(PAGES)) {
    /* carte : boucle de 18 s, hauteur stable d'un temps à l'autre */
    if (want('carte')) {
      const { ctx, p } = await open(rel, { w: 390, h: 844 });
      const r = await p.evaluate(async () => {
        const side = document.querySelector('.nh-side'), card = side.querySelector('.nh-card');
        const as = side.getAnimations({ subtree: true }).filter((a) => a.timeline instanceof DocumentTimeline);
        const timing = as.map((a) => [a.effect.getTiming().duration, a.effect.getTiming().delay]);
        const hs = [], vis = [];
        for (const t of [3000, 9000, 15000]) {
          as.forEach((a) => { a.pause(); a.currentTime = t; });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          hs.push(Math.round(card.getBoundingClientRect().height));
          vis.push([...side.querySelectorAll('.nh-sc')].map((sc) => [...sc.querySelectorAll('.nh-b')].some((b) => +getComputedStyle(b).opacity > 0.9)));
        }
        const tops = [...side.querySelectorAll('.nh-sc')].map((sc) => Math.round(sc.getBoundingClientRect().top));
        return { n: as.length, timing, hs, vis, tops };
      });
      if (!r.n || !r.timing.every(([d, dl]) => d === 18000 && [0, 6000, 12000].includes(dl))) F.carte.push(`${rel} : boucle de la carte ${JSON.stringify(r.timing.slice(0, 3))} (18 s, décalages 0, 6 et 12 s attendus)`);
      if (new Set(r.tops).size !== 1) F.carte.push(`${rel} : les trois temps ne sont pas empilés dans la même case (hauts ${r.tops.join(', ')})`);
      if (new Set(r.hs).size !== 1) F.carte.push(`${rel} : la carte saute d'un temps à l'autre (${r.hs.join(', ')} px)`);
      if (JSON.stringify(r.vis) !== JSON.stringify([[true, false, false], [false, true, false], [false, false, true]])) F.carte.push(`${rel} : à 3, 9 et 15 s, temps visibles ${JSON.stringify(r.vis)}`);
      await ctx.close();
    }
    /* mouvement réduit : le troisième temps seul */
    if (want('reduit')) {
      const { ctx, p } = await open(rel, { w: 390, h: 844, reduce: true });
      const r = await p.evaluate(() => {
        const sc = [...document.querySelectorAll('.nh-sc')];
        return { d: sc.map((x) => getComputedStyle(x).display), op: [...sc[2].querySelectorAll('.nh-b')].every((b) => getComputedStyle(b).opacity === '1'), n: document.querySelector('.nh-side').getAnimations({ subtree: true }).length };
      });
      if (r.d[0] !== 'none' || r.d[1] !== 'none' || r.d[2] === 'none' || !r.op || r.n) F.reduit.push(`${rel} : mouvement réduit, temps ${r.d.join(' / ')}, troisième ${r.op ? 'lisible' : 'effacé'}, ${r.n} animation(s)`);
      await ctx.close();
    }
    /* onglets WhatsApp : même boîte avant et après */
    if (want('onglets')) for (const w of [1440, 390]) {
      const { ctx, p } = await open(rel, { w, h: 900 });
      const box = () => p.evaluate(() => {
        const vis = [...document.querySelectorAll('.nt-pa,.nt-pb')].find((x) => getComputedStyle(x).visibility === 'visible');
        const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height), Math.round(b.top + scrollY), Math.round(b.left)]; };
        return { panes: r(document.querySelector('.nt-panes')), pane: r(vis), phone: r(vis.querySelector('.iph')), which: vis.className };
      });
      await p.evaluate(() => document.querySelector('#whatsapp').scrollIntoView());
      await p.waitForTimeout(300);
      const a = await box();
      await p.click('label[for=ntwa2]');
      await p.waitForTimeout(600);
      const b = await box();
      if (a.which === b.which) F.onglets.push(`${rel} @${w} : l'onglet « consignes » ne s'affiche pas`);
      for (const k of ['panes', 'pane', 'phone']) if (JSON.stringify(a[k].slice(0, 2)) !== JSON.stringify(b[k].slice(0, 2)) || (k !== 'phone' && a[k][2] !== b[k][2])) F.onglets.push(`${rel} @${w} : ${k} ${a[k].join('×')} → ${b[k].join('×')}`);
      await ctx.close();
    }
    /* barre d'accès rapide */
    if (want('quick')) {
      const { ctx, p } = await open(rel, { w: 390, h: 844 });
      const r0 = await p.evaluate(() => getComputedStyle(document.querySelector('.nt-quick')).visibility);
      await p.evaluate(() => scrollTo(0, document.querySelector('.nh').getBoundingClientRect().bottom + scrollY + 40));
      await p.waitForTimeout(500);
      const r1 = await p.evaluate(() => getComputedStyle(document.querySelector('.nt-quick')).visibility);
      if (r0 !== 'hidden' || r1 !== 'visible') F.quick.push(`${rel} : barre ${r0} en haut de page, ${r1} une fois le héros passé`);
      const ids = await p.evaluate(() => [...document.querySelectorAll('.nt-quick a')].map((a) => a.getAttribute('href')));
      for (const id of ids) {
        try { await p.click(`.nt-quick a[href="${id}"]`, { timeout: 3000 }); } catch { F.quick.push(`${rel} : « ${id} » ne se touche pas (barre invisible)`); break; }
        await p.waitForTimeout(900);
        const r = await p.evaluate((id) => { const s = document.querySelector(id); const a = document.querySelector(`.nt-quick a[href="${id}"]`); return { top: s ? Math.round(s.getBoundingClientRect().top) : null, cur: a.classList.contains('cur'), end: Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2 }; }, id);
        /* la section se pose sous l'en-tête et la barre (136 px), sauf en bas de page, où l'on ne peut pas descendre plus */
        if (r.top === null || r.top < 100 || (r.top > 170 && !r.end)) F.quick.push(`${rel} : « ${id} » mène à ${r.top === null ? 'rien' : `${r.top} px du haut`}`);
        if (!r.cur) F.quick.push(`${rel} : « ${id} » n'est pas surligné une fois sa section atteinte`);
      }
      await ctx.close();
      const d = await open(rel, { w: 1440 });
      if (await d.p.evaluate(() => getComputedStyle(document.querySelector('.nt-quick')).display) !== 'none') F.quick.push(`${rel} : barre d'accès rapide affichée sur ordinateur`);
      await d.ctx.close();
    }
    /* bande des étapes (téléphone) */
    if (want('bande')) {
      const { ctx, p } = await open(rel, { w: 390, h: 844 });
      await p.evaluate(() => document.querySelector('.scn .phone').scrollIntoView({ block: 'center' }));
      await p.waitForTimeout(700);
      const r = await p.evaluate(async () => {
        const root = document.querySelector('.scn[data-anim-root]'), ol = root.querySelector('.scn-steps');
        const as = root.getAnimations({ subtree: true }).filter((a) => a.timeline instanceof DocumentTimeline);
        const by = (n) => as.filter((a) => a.animationName === n);
        const band = by('nt-bande')[0], segs = ['nt-s0', 'nt-s1', 'nt-s2', 'nt-s3', 'nt-s4'].map((n) => by(n)[0]), screen = by('scn').filter((a) => a.effect.getTiming().delay === 0);
        const out = { row: getComputedStyle(ol).flexDirection, band: !!band, segs: segs.every(Boolean), screen: screen.length };
        if (!band || !segs.every(Boolean) || !screen.length) return out;
        out.dur = [band, ...segs, screen[0]].every((a) => a.effect.getTiming().duration === 15000);
        out.state = [band, ...segs].every((a) => a.playState === 'running');
        /* la phase de chaque boucle : son instant moins son décalage (l'écran 1 du téléphone n'en a pas) */
        const ph = (a) => a.currentTime - a.effect.getTiming().delay;
        out.spread = Math.max(...[band, ...segs, screen[0]].map(ph)) - Math.min(...[band, ...segs, screen[0]].map(ph));
        as.forEach((a) => { a.pause(); a.currentTime = 4000; });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const li = ol.querySelector('li');
        out.shift = new DOMMatrix(getComputedStyle(ol).transform).e;
        out.step = -(li.getBoundingClientRect().width + parseFloat(getComputedStyle(ol).columnGap || 10));
        out.liw = li.getBoundingClientRect().width / ol.getBoundingClientRect().width;
        out.fill = segs.map((a) => new DOMMatrix(getComputedStyle(a.effect.target, '::after').transform).a.toFixed(2));
        return out;
      });
      if (r.row !== 'row') F.bande.push(`${rel} : les étapes sont en ${r.row}, pas en ligne`);
      if (!r.band || !r.segs) F.bande.push(`${rel} : bande ${r.band ? 'animée' : 'immobile'}, barre de progression ${r.segs ? 'animée' : 'absente'}`);
      else {
        if (!r.dur || !r.state || r.spread > 50) F.bande.push(`${rel} : bande, barre et téléphone hors phase (boucle 15 s : ${r.dur}, en marche : ${r.state}, écart ${Math.round(r.spread)} ms)`);
        if (Math.abs(r.shift - r.step) > 2 || Math.abs(r.liw - 0.76) > 0.02) F.bande.push(`${rel} : à 4 s, la bande a glissé de ${Math.round(r.shift)} px (une carte : ${Math.round(r.step)} px ; carte à ${(r.liw * 100).toFixed(0)} %)`);
        if (r.fill.join() !== '1.00,0.33,0.00,0.00,0.00') F.bande.push(`${rel} : à 4 s, barre de progression ${r.fill.join(' · ')} (1 · 0,33 · 0 · 0 · 0 attendu)`);
      }
      await ctx.close();
    }
    /* rien ne dépasse */
    if (want('cadre')) for (const w of WIDTHS) {
      const { ctx, p } = await open(rel, { w, h: w < 721 ? 844 : 900 });
      await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 15)); } scrollTo(0, 0); });
      await p.waitForTimeout(200);
      const r = await p.evaluate(() => {
        const vw = innerWidth, bad = [];
        /* la partie visible : le rectangle coupé par chaque parent qui coupe (overflow autre que visible) */
        const visible = (el, b) => { let l = b.left, r = b.right; for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { if (getComputedStyle(a).overflowX !== 'visible') { const c = a.getBoundingClientRect(); l = Math.max(l, c.left); r = Math.min(r, c.right); } } return [l, r]; };
        for (const el of document.querySelectorAll('main *')) {
          const b = el.getBoundingClientRect();
          if (!b.width || (b.left >= -1 && b.right <= vw + 1)) continue;
          const [l, r] = visible(el, b);
          if (r > l && (l < -1 || r > vw + 1)) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).trim().split(/\s+/).join('.')} (${Math.round(b.left)} → ${Math.round(b.right)})`);
        }
        return { sw: document.documentElement.scrollWidth, vw, bad: [...new Set(bad)].slice(0, 5) };
      });
      if (r.sw !== r.vw) F.cadre.push(`${rel} @${w} : scrollWidth ${r.sw} ≠ ${r.vw}`);
      if (r.bad.length) F.cadre.push(`${rel} @${w} : hors du cadre : ${r.bad.join(', ')}`);
      await ctx.close();
    }
  }
  srv.close();
}

const IDS = ['carte', 'reduit', 'metiers', 'onglets', 'quick', 'bande', 'cadre', 'titres'];
async function run(root, { only = null } = {}) {
  const F = Object.fromEntries(IDS.map((k) => [k, []]));
  staticChecks(root, F);
  const browser = await chromium.launch();
  try { await browserChecks(root, browser, F, only); } finally { await browser.close(); }
  return F;
}

/* ---------- mutants : chaque vérification doit crier sur une copie cassée ---------- */
const MUTANTS = [
  ['carte', 'une réplique changée', (r) => edit(r, 'index.html', 'Mercredi à 9h', 'Mercredi à 10h')],
  ['carte', 'la carte saute (temps plus empilés)', (r) => edit(r, 'celya.css', '.nh-sc{grid-area:1/1;', '.nh-sc{')],
  ['carte', 'boucle ramenée à 12 s', (r) => edit(r, 'celya.css', '.nh-sc .nh-b{opacity:0;animation:18s', '.nh-sc .nh-b{opacity:0;animation:12s')],
  ['reduit', 'les trois temps en mouvement réduit', (r) => edit(r, 'celya.css', '@media (prefers-reduced-motion:reduce){.nh-sc1,.nh-sc2{display:none}}', '')],
  ['metiers', 'une photo deux fois', (r) => edit(r, 'nl/index.html', 'assets/accueil/metiers/syndics.webp', 'assets/accueil/metiers/garages.webp')],
  ['metiers', 'une capacité perdue', (r) => edit(r, 'en/index.html', /(<span class="nt-cap">)<i>[^<]*<\/i>/, '$1')],
  ['metiers', 'les cartes recopiées pour boucler', (r) => edit(r, 'index.html', /(<div class="nt-track">)([\s\S]*?)(<\/div><\/nav>)/, (m, a, b, c) => a + b + b.replace(/class="nt-mc"/g, 'class="nt-mc" aria-hidden="true"') + c)],
  ['metiers', 'garages en tête', (r) => edit(r, 'index.html', /(<div class="nt-track">)([\s\S]*?)(<a class="nt-mc" href="garages\.html">[\s\S]*?<\/a>)/, '$1$3$2')],
  ['onglets', 'les panneaux ne sont plus empilés', (r) => edit(r, 'celya.css', '.nt-pa,.nt-pb{grid-area:1/1;min-width:0}', '.nt-pa,.nt-pb{min-width:0}')],
  ['quick', 'un lien vers une section qui n\'existe pas', (r) => edit(r, 'index.html', '<a href="#prix">Prix</a>', '<a href="#tarifs">Prix</a>')],
  ['quick', 'la barre ne paraît plus', (r) => edit(r, 'celya.js', "q.classList.toggle('on',!es[0].isIntersecting)", "q.classList.toggle('on',false)")],
  ['bande', 'les étapes en colonne', (r) => edit(r, 'celya.css', '.p-home .scn-steps{flex-direction:row;', '.p-home .scn-steps{flex-direction:column;')],
  ['bande', 'la bande hors phase', (r) => edit(r, 'celya.css', 'animation:nt-bande 15s cubic-bezier(.7,0,.3,1) infinite both}', 'animation:nt-bande 15s cubic-bezier(.7,0,.3,1) 1s infinite both}')],
  ['cadre', 'les badges plus larges que l\'écran', (r) => edit(r, 'celya.css', '.hv-next .w{display:flex;justify-content:center}', '.hv-next .w{display:flex;justify-content:center;width:130vw}')],
  ['titres', 'un H2 réécrit', (r) => edit(r, 'nl/index.html', 'Hoe het <em>werkt</em>', 'Zo <em>werkt het</em>')],
  ['titres', 'les deux H2 de WhatsApp inversés', (r) => edit(r, 'index.html', /(<div class="nt-pa">[\s\S]*?)(<h2>[\s\S]*?<\/h2>)([\s\S]*?<div class="nt-pb">[\s\S]*?)(<h2>[\s\S]*?<\/h2>)/, '$1$4$3$2')],
];
function edit(root, rel, from, to) {
  const f = path.join(root, rel), s = fs.readFileSync(f, 'utf8');
  const n = s.replace(from, to);
  if (n === s) throw new Error(`mutant sans effet sur ${rel}`);
  fs.writeFileSync(f, n);
}
async function mutants(seul = null) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'accueil-28-11-'));
  const copy = () => {
    fs.rmSync(path.join(tmp, 'r'), { recursive: true, force: true });
    fs.cpSync(REPO, path.join(tmp, 'r'), { recursive: true, filter: (s) => !/\/(\.git|node_modules|docs|assets\/video)(\/|$)/.test(s.slice(REPO.length)) });
    return path.join(tmp, 'r');
  };
  let killed = 0;
  for (const [id, what, apply] of MUTANTS.filter(([id]) => !seul || id === seul)) {
    const r = copy();
    apply(r);
    const F = await run(r, { only: [id] });
    const hit = F[id].length > 0;
    killed += hit;
    console.log(`  ${hit ? '✓' : '✗'} ${id} crie : ${what}${hit ? '' : ' (NON DÉTECTÉ)'}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\n${killed}/${MUTANTS.filter(([id]) => !seul || id === seul).length} mutants détectés.`);
  const n = MUTANTS.filter(([id]) => !seul || id === seul).length;
  process.exit(killed === n ? 0 : 1);
}

if (process.argv.includes('--mutants')) await mutants(process.argv.includes('--un') ? process.argv[process.argv.indexOf('--un') + 1] : null);
else {
  console.log('Accueils du 28/11/2026 (FR, NL, EN)');
  const F = await run(REPO);
  for (const k of IDS) console.log(`  ${F[k].length ? '✗' : '✓'} ${k}${F[k].length ? '\n      ' + F[k].join('\n      ') : ''}`);
  const n = Object.values(F).reduce((a, v) => a + v.length, 0);
  console.log(n ? `\n${n} écart(s).` : '\nTout passe.');
  process.exit(n ? 1 : 0);
}
