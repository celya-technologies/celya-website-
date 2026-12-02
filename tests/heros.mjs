#!/usr/bin/env node
/* Héros vidéo des accueils (retour de Bora du 15/11/2026).
 *
 *  1. Premier écran : H1, phrase et deux boutons entièrement visibles à
 *     1440×900, 390×844 et 360×640, bandeau cookies affiché ou non ; aucun
 *     bouton recouvert (bandeau, nav, étiquette, barre mobile).
 *  2. Contraste : titre, phrase et bouton secondaire mesurés sur le pixel le
 *     plus clair de la vidéo SOUS chaque bloc (texte masqué, dix instants de la
 *     boucle), à 1440×900, 1280×800, 390×844 et 360×640. Seuil 4,5.
 *  3. Hors écran : video.paused et aucune animation CSS qui tourne hors écran.
 *  4. Poids du premier écran sur téléphone (390×844) : sous 1,2 Mo.
 *
 *  Pages d'atterrissage (lot conversion du 16/11/2026) : mêmes contrôles, plus
 *  les libellés du formulaire translucide dans la mesure de contraste, à 1440,
 *  768, 390 et 360 px ; un bouton visible au-dessus de 860 px (le formulaire
 *  est à côté), deux en dessous ; le bouton du formulaire compte parmi ceux
 *  que rien ne doit recouvrir ; rien ne dépasse (scrollWidth == innerWidth) ;
 *  aucun effet au défilement (l'exception du 15/11 reste aux accueils).
 *
 *  Lot du 23/11/2026 : sur les pages d'atterrissage, la pastille de l'appel
 *  remplace la phrase (dans le premier écran, contraste mesuré sur son propre
 *  fond, plein) ; le formulaire est dans la section .lpf, posée dans la
 *  colonne droite du héros au-dessus de 860 px : ses libellés se mesurent
 *  toujours sur la vidéo à 1440 px.
 *
 *  Accueils, lot du 28/11/2026 (décisions 3 et 4 de Bora, CLAUDE.md) : le héros
 *  devient la photo dans un cadre (téléphone) ou la vidéo fondue dans le fond
 *  peint (ordinateur), avec la carte « L'appel / Le résumé ». Contrôles :
 *   a. premier écran : H1, phrase et deux boutons dans l'écran, rien ne les
 *      recouvre (bandeau cookies, en-tête, barre mobile, barre d'accès
 *      rapide) ; la carte commence dans le premier écran à 1440 × 900 et
 *      390 × 844 ; rien ne dépasse ;
 *   b. téléphone : la photo, aucune vidéo chargée ; ordinateur : la vidéo,
 *      la photo jamais téléchargée ;
 *   c. contraste ≥ 4,5 de chaque texte du héros, carte comprise, sur le pixel
 *      le plus clair ET le plus sombre sous ses lignes de texte (texte rendu
 *      transparent, son halo gardé), à 1440, 1280, 390 et 360 px, sur dix
 *      instants de la vidéo ;
 *   d. hors écran : vidéo en pause, aucune animation à horloge qui tourne ;
 *   e. la transition au défilement : CSS seul (animation-timeline), aucun
 *      style posé par le script ; ordinateur : la vidéo recule et s'efface, le
 *      texte et la carte montent et s'effacent, les badges apparaissent ;
 *      téléphone : le cadre s'éloigne ; rien sous prefers-reduced-motion ;
 *   f. poids du premier écran sur téléphone sous 1,2 Mo.
 *
 *   node tests/heros.mjs [pages…]   (défaut : les trois accueils et les quatre pages d'atterrissage) */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.vtt': 'text/vtt' };
/* serveur avec requêtes Range (la vidéo se lit par morceaux, comme sur Vercel) */
const serve = () => new Promise((res) => {
  const srv = http.createServer((req, rsp) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { rsp.writeHead(404); return rsp.end(); }
    const size = fs.statSync(f).size, type = TYPES[path.extname(f)] || 'application/octet-stream';
    const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (m) {
      const a = m[1] ? +m[1] : 0, b = m[2] ? Math.min(+m[2], size - 1) : size - 1;
      rsp.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 });
      return fs.createReadStream(f, { start: a, end: b }).pipe(rsp);
    }
    rsp.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes' });
    fs.createReadStream(f).pipe(rsp);
  }).listen(0, '127.0.0.1', () => res(srv));
});

/* décodeur PNG minimal (8 bits, RGB/RGBA, non entrelacé : ce que rend Chromium) */
function png(buf) {
  let o = 8, w, h, ct, idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o), type = buf.toString('ascii', o + 4, o + 8), data = buf.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; }
    if (type === 'IDAT') idat.push(data);
    o += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
      let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[y * stride + x] = v & 255;
    }
  }
  return { w, h, bpp, px: out };
}
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const hex = (h) => { const n = parseInt(h.replace('#', ''), 16); return lum(n >> 16, (n >> 8) & 255, n & 255); };

const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log(`  ${c ? '✓' : '✗'} ${m}`); };

async function page(browser, base, rel, { w, h, banner }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  if (!banner) await ctx.addInitScript(() => { try { localStorage.setItem('celya-consent', 'denied'); } catch (e) {} });
  const p = await ctx.newPage();
  await p.goto(base + rel, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  return { ctx, p };
}

/* ---------- accueils (lot du 28/11/2026) ---------- */
async function home(rel) {
  /* a. premier écran */
  for (const [w, h] of [[1440, 900], [1280, 800], [390, 844], [360, 640]]) {
    for (const banner of [false, true]) {
      const { ctx, p } = await page(browser, base, rel, { w, h, banner });
      const r = await p.evaluate(() => {
        const vh = innerHeight, vw = innerWidth, q = (s) => document.querySelector(s);
        const box = (el) => el && el.getBoundingClientRect();
        const inside = (b) => b && b.top >= 0 && b.bottom <= vh && b.left >= 0 && b.right <= vw && b.width > 0;
        const hits = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const btns = [...document.querySelectorAll('.nh-cta .btn')].map(box);
        const covers = [q('.cbanner'), q('.hdr-in'), q('.mbar'), q('.nt-quick')].filter((x) => x && getComputedStyle(x).visibility !== 'hidden' && getComputedStyle(x).display !== 'none').map(box);
        return { h1: inside(box(q('.nh h1'))), lead: inside(box(q('.nh-lead'))), btns: btns.length === 2 && btns.every(inside), covered: btns.some((b) => covers.some((c) => hits(b, c))), card: box(q('.nh-card')).top < vh, sw: document.documentElement.scrollWidth, vw };
      });
      const tag = `${w}×${h}${banner ? ' bandeau cookies' : ''}`;
      ok(r.h1 && r.lead && r.btns, `${tag} : H1, phrase et deux boutons dans le premier écran`);
      ok(!r.covered, `${tag} : aucun bouton du héros recouvert`);
      if ((w === 1440 || w === 390) && !banner) ok(r.card, `${tag} : la carte « L'appel / Le résumé » commence dans le premier écran`);
      ok(r.sw === r.vw, `${tag} : rien ne dépasse (scrollWidth ${r.sw} = ${r.vw})`);
      await ctx.close();
    }
  }
  /* b. la photo sur téléphone, la vidéo sur ordinateur */
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, p } = await page(browser, base, rel, { w, h, banner: false });
    const r = await p.evaluate(() => { const v = document.querySelector('.nh-v'), img = document.querySelector('.nh-p img'); return { vsrc: v.currentSrc || v.getAttribute('src') || '', vshown: getComputedStyle(v).display !== 'none', img: img.currentSrc, ishown: getComputedStyle(document.querySelector('.nh-p')).display !== 'none' }; });
    if (w < 721) ok(!r.vsrc && !r.vshown && r.ishown && /appelant-\d+\.webp$/.test(r.img), `${w}×${h} : la photo, aucune vidéo chargée`);
    else ok(/hero-ordinateur-\d+\.mp4$/.test(r.vsrc) && r.vshown && !r.ishown && /^data:/.test(r.img), `${w}×${h} : la vidéo, la photo jamais téléchargée`);
    await ctx.close();
  }
  /* c. contraste : texte rendu transparent, pire des pixels dessous (le plus clair et le plus sombre) */
  for (const [w, h] of [[1440, 900], [1280, 800], [390, 844], [360, 640]]) {
    const { ctx, p } = await page(browser, base, rel, { w, h, banner: false });
    /* la carte au troisième temps de l'appel (le plus chargé), arrêtée */
    await p.evaluate(() => document.querySelector('.nh-side').getAnimations({ subtree: true }).filter((a) => a.timeline instanceof DocumentTimeline).forEach((a) => { a.pause(); a.currentTime = 15000; }));
    const sels = ['.nh h1', '.nh h1 em', '.nh-lead', '.nh-cta .btn-ink', '.nh-cta .btn-line', '.nh-seg label', '.nh-p1 .nh-who', '.nh-sc3 .nh-me', '.nh-sc3 .nh-her span', '.nh-res'];
    const targets = await p.evaluate((sels) => {
      const out = [];
      for (const sel of sels) for (const el of document.querySelectorAll(sel)) {
        if (!el.getClientRects().length || getComputedStyle(el).display === 'none') continue;
        /* sous les lignes de texte elles-mêmes (Range) : ni les coins arrondis ni la bordure d'un bouton */
        const rg = document.createRange(); rg.selectNodeContents(el);
        for (const b of rg.getClientRects()) if (b.width > 2) out.push({ sel, color: getComputedStyle(el).color, x: Math.max(0, b.left), y: Math.max(0, b.top + scrollY), w: b.width, h: b.height });
      }
      return out;
    }, sels);
    /* le texte transparent ; son halo (text-shadow), qui fait partie du fond dessiné sous lui, reste */
    await p.addStyleTag({ content: `*{transition:none!important}${sels.join(',')}{color:transparent!important}.nh-cta svg,.hdr{visibility:hidden!important}` }); /* sans transition : un onglet (couleur en 0,15 s) serait encore à moitié visible */
    const clipH = await p.evaluate(() => Math.ceil(document.querySelector('.nh-frame').getBoundingClientRect().bottom + scrollY));
    const worst = Object.fromEntries(targets.map((t) => [t.sel, Infinity]));
    const video = w > 720;
    const dur = video ? await p.evaluate(() => document.querySelector('.nh-v').duration || 9) : 0;
    for (let i = 0; i < (video ? 10 : 1); i++) {
      if (video) await p.evaluate(async (t) => { const v = document.querySelector('.nh-v'); v.pause(); v.currentTime = t; await new Promise((r) => { v.onseeked = r; setTimeout(r, 1500); }); }, (dur * i) / 10);
      const img = png(await p.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: w, height: clipH } }));
      for (const t of targets) {
        const [r, g, b] = t.color.match(/\d+/g).map(Number);
        const fg = lum(r, g, b);
        let maxL = 0, minL = 1;
        for (let y = Math.round(t.y); y < Math.min(img.h, Math.round(t.y + t.h)); y += 2) {
          for (let x = Math.round(t.x); x < Math.min(img.w, Math.round(t.x + t.w)); x += 2) {
            const o = (y * img.w + x) * img.bpp, L = lum(img.px[o], img.px[o + 1], img.px[o + 2]);
            if (L > maxL) maxL = L; if (L < minL) minL = L;
          }
        }
        worst[t.sel] = Math.min(worst[t.sel], ratio(fg, maxL), ratio(fg, minL));
      }
    }
    for (const [sel, v] of Object.entries(worst)) ok(v >= 4.5, `${w}×${h} : contraste ${sel} ≥ 4,5 (${v.toFixed(2)})`);
    await ctx.close();
  }
  /* d. hors écran : vidéo en pause, aucune animation à horloge qui tourne */
  {
    const { ctx, p } = await page(browser, base, rel, { w: 1440, h: 900, banner: false });
    await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: 'instant' }));
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const off = document.getAnimations().filter((a) => {
        if (a.playState !== 'running' || !(a.timeline instanceof DocumentTimeline) || !(a.effect && a.effect.target)) return false;
        const b = a.effect.target.getBoundingClientRect();
        return (b.width || b.height) && (b.bottom < 0 || b.top > innerHeight);
      }).length;
      return { paused: document.querySelector('.nh-v').paused, off };
    });
    ok(r.paused, 'hors écran : la vidéo est en pause (video.paused)');
    ok(r.off === 0, `hors écran : aucune animation à horloge qui tourne (${r.off})`);
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.waitForTimeout(600);
    ok(await p.evaluate(() => !document.querySelector('.nh-v').paused), 'retour en haut : la vidéo reprend');
    await ctx.close();
  }
  /* e. la transition au défilement (décision 4) */
  for (const reduce of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    await ctx.addInitScript(() => { try { localStorage.setItem('celya-consent', 'denied'); } catch (e) {} });
    const p = await ctx.newPage();
    await p.goto(base + rel, { waitUntil: 'load' });
    const at = (y) => p.evaluate(async (y) => {
      scrollTo(0, y); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const cs = (s) => getComputedStyle(document.querySelector(s));
      const sc = (s) => { const m = new DOMMatrix(cs(s).transform); return Math.hypot(m.a, m.b); };
      return { v: +cs('.nh-v').opacity, vs: sc('.nh-v'), t: +cs('.nh-txt').opacity, c: +cs('.nh-side').opacity, b: +cs('.hv-next .w').opacity, ty: new DOMMatrix(cs('.nh-txt').transform).f, cy: new DOMMatrix(cs('.nh-side').transform).f, inline: ['.nh-v', '.nh-txt', '.nh-side', '.nh-frame'].some((s) => document.querySelector(s).getAttribute('style')) };
    }, y);
    const a0 = await at(0), a1 = await at(450), a2 = await at(900);
    if (!reduce) {
      ok(a0.v === 1 && a0.t === 1 && a0.c === 1 && a0.b < 0.05, `transition, haut de page : tout est là, les badges pas encore (badges ${a0.b.toFixed(2)})`);
      ok(a1.t === 0 && a1.c === 0 && a1.ty <= -89 && a1.cy <= -159 && a1.b === 1 && a1.v < 0.5 && a1.vs < 1, `transition, 450 px : le texte (${a1.ty.toFixed(0)} px) et la carte (${a1.cy.toFixed(0)} px) montés et effacés, la vidéo recule (×${a1.vs.toFixed(2)}, opacité ${a1.v.toFixed(2)}), les badges arrivés`);
      ok(a2.v === 0 && Math.abs(a2.vs - 0.8) < 0.01, `transition, 900 px : la vidéo a reculé à ×0,8 et s'est effacée (×${a2.vs.toFixed(2)})`);
    } else ok([a0, a1, a2].every((x) => x.v === 1 && x.t === 1 && x.c === 1 && x.b === 1 && x.vs === 1), 'mouvement réduit : aucune transition, tout reste en place');
    ok(![a0, a1, a2].some((x) => x.inline), 'transition : CSS seul, aucun style posé par le script');
    await ctx.close();
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage();
    await p.goto(base + rel, { waitUntil: 'load' });
    const r = await p.evaluate(async () => {
      const f = document.querySelector('.nh-frame'), y = f.getBoundingClientRect().bottom + scrollY - innerHeight * 0.4;
      scrollTo(0, y); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const m = new DOMMatrix(getComputedStyle(f).transform);
      return { names: f.getAnimations().map((a) => a.animationName), s: Math.hypot(m.a, m.b), o: +getComputedStyle(f).opacity };
    });
    ok(r.names.includes('nh-sortie') && r.s < 1 && r.o < 1, `téléphone : le cadre s'éloigne en défilant (×${r.s.toFixed(2)}, opacité ${r.o.toFixed(2)})`);
    await ctx.close();
  }
  /* f. poids du premier écran sur téléphone */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('celya-consent', 'denied'); } catch (e) {} });
    const p = await ctx.newPage();
    let bytes = 0;
    p.on('response', async (r) => { try { const b = await r.body(); bytes += b.length; } catch (e) {} });
    await p.goto(base + rel, { waitUntil: 'load' });
    await p.waitForTimeout(3000);
    ok(bytes < 1.2 * 1024 * 1024, `poids du premier écran à 390×844 : ${(bytes / 1024).toFixed(0)} Ko (< 1 229 Ko)`);
    await ctx.close();
  }
}

const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['index.html', 'nl/index.html', 'en/index.html', 'lp/garages.html', 'lp/ne-plus-rater-d-appels.html', 'nl/lp/garages.html', 'nl/lp/geen-oproepen-meer-missen.html'];
const srv = await serve();
const base = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch();

for (const rel of pages) {
  console.log(`\n${rel}`);
  const LP = /(^|\/)lp\//.test(rel);
  if (!LP) { await home(rel); continue; }
  /* 1. premier écran */
  for (const [w, h] of LP ? [[1440, 900], [1280, 800], [768, 1024], [390, 844], [360, 640]] : [[1440, 900], [390, 844], [360, 640]]) {
    for (const banner of [false, true]) {
      const { ctx, p } = await page(browser, base, rel, { w, h, banner });
      const r = await p.evaluate((LP) => {
        const vh = innerHeight, vw = innerWidth;
        const q = (s) => document.querySelector(s);
        const box = (el) => el && el.getBoundingClientRect();
        const shown = (el) => getComputedStyle(el).display !== 'none';
        const inside = (b) => b && b.top >= 0 && b.bottom <= vh && b.left >= 0 && b.right <= vw && b.width > 0;
        const hits = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const btns = [...document.querySelectorAll('.hv .cta-btns .btn')].filter(shown).map(box);
        /* tous les boutons du héros dans l'écran (formulaire compris) : rien ne les recouvre */
        const all = [...document.querySelectorAll('.hv .btn, .lpf .btn')].filter(shown).map(box).filter((b) => b.top < vh && b.bottom > 0);
        const covers = [q('.cbanner'), q('.hdr-in'), q('.hv-tag'), q('.mbar')].filter((x) => x && getComputedStyle(x).visibility !== 'hidden').map(box);
        const want = LP && vw > 860 ? 1 : 2;
        return {
          h1: inside(box(q('.hv h1'))), lead: inside(box(q(LP ? '.hv .lc' : '.hv .lead'))), btns: btns.length === want && btns.every(inside), n: btns.length, want,
          covered: all.some((b) => covers.some((c) => hits(b, c))),
          sw: document.documentElement.scrollWidth, vw,
        };
      }, LP);
      ok(r.h1 && r.lead && r.btns, `${w}×${h}${banner ? ' bandeau cookies' : ''} : H1, ${LP ? 'pastille de l\'appel' : 'phrase'} et ${r.want} bouton(s) dans le premier écran (${r.n})`);
      ok(!r.covered, `${w}×${h}${banner ? ' bandeau cookies' : ''} : aucun bouton du héros recouvert`);
      if (LP) ok(r.sw === r.vw, `${w}×${h}${banner ? ' bandeau cookies' : ''} : rien ne dépasse (scrollWidth ${r.sw} = ${r.vw})`);
      await ctx.close();
    }
  }
  /* 2. contraste sur le pixel le plus clair de la vidéo (pages d'atterrissage :
   *    sous le voile et sous le formulaire translucide, libellés compris) */
  for (const [w, h] of LP ? [[1440, 900], [768, 1024], [390, 844], [360, 640]] : [[1440, 900], [1280, 800], [390, 844], [360, 640]]) {
    const { ctx, p } = await page(browser, base, rel, { w, h, banner: false });
    const { targets, clipH } = await p.evaluate((LP) => {
      const box = (el, sel) => { const b = el.getBoundingClientRect(); return { sel, color: getComputedStyle(el).color, x: Math.max(0, b.left), y: Math.max(0, b.top + scrollY), w: b.width, h: b.height }; };
      const shown = (el) => el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none';
      const sels = ['.hv h1', '.hv h1 em', '.hv .lead', '.hv .cta-btns .btn-line', '.hv .lp-ok']; /* .lp-ok : la réassurance des pages d'atterrissage (02/12/2026) */
      if (LP && innerWidth > 860) sels.push('.lpf .form-t', '.lpf .form-sub', '.lpf .f-field label', '.lpf .f-more summary', '.lpf .f-accord', '.lpf .f-small');
      const out = [];
      for (const sel of sels) for (const el of document.querySelectorAll(sel)) if (shown(el)) out.push(box(el, sel));
      const hv = document.querySelector('.hv').getBoundingClientRect();
      return { targets: out, clipH: Math.ceil(hv.bottom + scrollY) };
    }, LP);
    /* texte masqué, nav et étiquette aussi : on ne mesure que la vidéo voilée
     * (et, sur les pages d'atterrissage, le fond translucide du formulaire) */
    /* la pastille de l'appel (fond plein) : son texte se mesure sur son propre fond */
    if (LP) {
      const pill = await p.evaluate(() => { const bg = getComputedStyle(document.querySelector('.lc')).backgroundColor; return { bg, fg: [...document.querySelectorAll('.lc-st b, .lc-st span, .lc-st i')].map((e) => getComputedStyle(e).color) }; });
      const rgb = (c) => c.match(/\d+/g).map(Number), Lb = lum(...rgb(pill.bg));
      const worstPill = Math.min(...pill.fg.map((c) => ratio(lum(...rgb(c)), Lb)));
      ok(rgb(pill.bg).length === 3 && worstPill >= 4.5, `${w}×${h} : contraste de la pastille sur son fond plein ≥ 4,5 (${worstPill.toFixed(2)})`);
    }
    await p.addStyleTag({ content: '.hv-txt,.lpv-t,.hdr,.hv-tag{visibility:hidden!important}.hv .btn-line{visibility:hidden!important}.lpf .form *{visibility:hidden!important}' });
    const worst = Object.fromEntries(targets.map((t) => [t.sel, Infinity]));
    /* pages garages (02/12/2026) : une photo, pas de vidéo : une seule mesure, une fois l'image chargée */
    const hasV = await p.evaluate(() => !!document.querySelector('.hv video'));
    if (!hasV) await p.evaluate(async () => { const i = document.querySelector('.hv-pic img'); if (i && !i.complete) await new Promise((r) => { i.onload = r; setTimeout(r, 3000); }); });
    const dur = hasV ? await p.evaluate(() => document.querySelector('.hv video').duration || 9) : 0;
    for (let i = 0; i < (hasV ? 10 : 1); i++) {
      if (hasV) await p.evaluate(async (t) => { const v = document.querySelector('.hv video'); v.pause(); v.currentTime = t; await new Promise((r) => { v.onseeked = r; setTimeout(r, 1500); }); }, (dur * i) / 10);
      const img = png(await p.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: w, height: clipH } }));
      for (const t of targets) {
        const [r, g, b] = t.color.match(/\d+/g).map(Number);
        const fg = lum(r, g, b);
        let maxL = 0;
        for (let y = Math.round(t.y); y < Math.min(img.h, Math.round(t.y + t.h)); y += 2) {
          for (let x = Math.round(t.x); x < Math.min(img.w, Math.round(t.x + t.w)); x += 2) {
            const o = (y * img.w + x) * img.bpp;
            const L = lum(img.px[o], img.px[o + 1], img.px[o + 2]);
            if (L > maxL) maxL = L;
          }
        }
        worst[t.sel] = Math.min(worst[t.sel], ratio(fg, maxL));
      }
    }
    for (const [sel, v] of Object.entries(worst)) ok(v >= 4.5, `${w}×${h} : contraste ${sel} ≥ 4,5 sur le pixel le plus clair (${v.toFixed(2)})`);
    await ctx.close();
  }
  /* 3. hors écran : vidéo en pause, aucune animation qui tourne hors écran */
  {
    const { ctx, p } = await page(browser, base, rel, { w: 1440, h: 900, banner: false });
    await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: 'instant' }));
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const v = document.querySelector('.hv video');
      const off = document.getAnimations().filter((a) => {
        if (a.playState !== 'running' || !(a.effect && a.effect.target)) return false;
        const b = a.effect.target.getBoundingClientRect();
        return (b.width || b.height) && (b.bottom < 0 || b.top > innerHeight);
      }).length;
      return { video: !!v, paused: v ? v.paused : true, off, pic: !!document.querySelector('.hv-pic img') };
    });
    if (r.video) ok(r.paused, 'hors écran : la vidéo est en pause (video.paused)');
    else ok(r.pic && /garages/.test(rel), 'photo du métier, aucune vidéo à mettre en pause (pages garages, 02/12/2026)');
    ok(r.off === 0, `hors écran : aucune animation CSS qui tourne (${r.off})`);
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.waitForTimeout(600);
    if (r.video) ok(await p.evaluate(() => !document.querySelector('.hv video').paused), 'retour en haut : la vidéo reprend');
    if (LP) {
      await p.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
      await p.waitForTimeout(300);
      const st = await p.evaluate(() => { const m = document.querySelector('.hv-media'); return m.style.transform + m.style.opacity; });
      ok(st === '', 'défilement : aucun effet sur la vidéo (exception du 15/11 réservée aux accueils)');
    }
    await ctx.close();
  }
  /* 4. poids du premier écran sur téléphone */
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('celya-consent', 'denied'); } catch (e) {} });
    const p = await ctx.newPage();
    let bytes = 0;
    p.on('response', async (r) => { try { const b = await r.body(); bytes += b.length; } catch (e) {} });
    const vids = [];
    p.on('request', (q) => { if (/\.mp4(\?|$)/.test(q.url())) vids.push(q.url()); });
    await p.goto(base + rel, { waitUntil: 'load' });
    await p.waitForTimeout(3000);
    if (/(^|\/)lp\/garages\.html$/.test(rel)) ok(!vids.length, `pages garages : aucune vidéo chargée (${vids.length})`);
    ok(bytes < 1.2 * 1024 * 1024, `poids du premier écran à 390×844 : ${(bytes / 1024).toFixed(0)} Ko (< 1 229 Ko)`);
    await ctx.close();
  }
}
await browser.close();
srv.close();
console.log(fails.length ? `\n${fails.length} échec(s).` : '\nHéros : tout passe.');
process.exit(fails.length ? 1 : 0);
