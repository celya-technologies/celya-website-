#!/usr/bin/env node
/* Un seul cadre de téléphone pour tout le site (décision de Bora du 02/12/2026).
 *
 * L'iPhone de l'accueil (_src/components/iphone.mjs) sert partout : la scène
 * « Un appel, de bout en bout » (accueils, pages métiers, pages
 * d'atterrissage, articles, blog), la confirmation et les consignes par
 * WhatsApp (pages métiers, articles). Plus de cadre plat, plus de mention
 * « Exemple ».
 *
 *  1. aucune page servie ne contient un cadre plat (un élément de classe
 *     « phone » sans « iph ») ni l'étiquette « ex-tag » ; tout téléphone est
 *     un iPhone complet (cadre, écran, île, barre d'état) ;
 *  2. le cadre plat a quitté les sources et le CSS (.phone seul, .ph-scr,
 *     .ex-tag, .phone-shot, exTag, phone()) ;
 *  3. dans Chromium, à 360, 390, 768 et 1440 px, sur les pages métiers, les
 *     pages d'atterrissage, des articles et le blog (FR, NL, EN) : chaque
 *     iPhone tient dans la largeur de l'écran, rien ne dépasse de la page,
 *     aucune étape de la scène ne dépasse de l'écran du téléphone, aucun
 *     message WhatsApp n'est coupé ;
 *  4. --mutants : chaque vérification statique crie sur une copie cassée.
 *
 *   node tests/telephones.mjs [--mutants] */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); console.log(`  ${c ? '✓' : '✗'} ${m}`); };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* les pages servies (hors docs, sources, tests) */
const served = [];
(function walk(d) {
  for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
    const r = d ? `${d}/${e.name}` : e.name;
    if (e.isDirectory()) { if (!/^(\.|node_modules$|docs$|_src$|tests$|data$|assets$|api$)/.test(e.name)) walk(r); }
    else if (e.name.endsWith('.html') && !/^apercu/.test(e.name)) served.push(r);
  }
})('');

/* 1. ce qu'une page ne doit plus porter */
function flat(html) {
  const bad = [];
  for (const m of html.matchAll(/<(\w+)\b[^>]*\bclass="([^"]*)"/g)) {
    const cls = m[2].split(/\s+/);
    if (cls.includes('phone') && !cls.includes('iph')) bad.push(`cadre plat <${m[1]} class="${m[2]}">`);
    if (cls.includes('ex-tag')) bad.push('étiquette ex-tag');
    if (cls.includes('ph-scr')) bad.push('écran plat .ph-scr');
  }
  /* tout iPhone est complet : cadre, écran, île, barre d'état */
  for (const m of html.matchAll(/<div class="iph\b[^"]*"[^>]*>([\s\S]{0,400})/g)) {
    if (!/^<div class="iph-b"><div class="iph-s[^"]*"><span class="iph-isl"><\/span><span class="iph-sb">/.test(m[1])) bad.push('iPhone incomplet');
  }
  return bad;
}

function statics(pages, css, src) {
  const out = [];
  const withPhone = pages.filter(([, h]) => /class="iph\b/.test(h));
  const bad = pages.map(([r, h]) => [r, flat(h)]).filter(([, b]) => b.length);
  out.push([!bad.length, `aucune des ${pages.length} pages ne porte un cadre plat (.phone sans .iph), un .ph-scr ni l'étiquette ex-tag${bad.length ? ' : ' + bad.slice(0, 4).map(([r, b]) => `${r} (${[...new Set(b)].join(', ')})`).join(' ; ') : ''}`]);
  out.push([withPhone.length > 250, `${withPhone.length} pages montrent un iPhone (scène, WhatsApp)`]);
  const c = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const sel = [...c.matchAll(/([^{}]+)\{[^{}]*\}/g)].map((m) => m[1]).join(',');
  const flatCss = sel.split(',').map((x) => x.trim()).filter((x) => /(^|[\s>+~])\.phone(?![\w-])/.test(x) && !/\.iph\.phone|\.iph\b/.test(x) || /\.ph-scr|\.ex-tag|\.phone-shot/.test(x));
  out.push([!flatCss.length, `celya.css : plus de règle pour le cadre plat (.phone seul, .ph-scr, .ex-tag, .phone-shot)${flatCss.length ? ' : ' + flatCss.slice(0, 4).join(' | ') : ''}`]);
  out.push([!/\bexTag\b|function phone\(|class=\\?"phone /.test(src), '_src/components : plus d\'exTag, de phone() ni de cadre plat écrit']);
  return out;
}

const pages = served.map((r) => [r, read(r)]);
const css = read('celya.css');
/* les sources, sans leurs commentaires (qui racontent l'ancien cadre) */
const src = ['blocks.mjs', 'accueil.mjs', 'iphone.mjs', 'shell.mjs', 'form.mjs'].map((f) => read(`_src/components/${f}`).replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
console.log('\nPages et sources');
for (const [c, m] of statics(pages, css, src)) ok(c, m);
ok(/export function iphone\(/.test(read('_src/components/iphone.mjs')) && !/function iphone\(|const STATUS/.test(read('_src/components/accueil.mjs')) && /from '\.\/iphone\.mjs'/.test(read('_src/components/blocks.mjs')) && /from '\.\/iphone\.mjs'/.test(read('_src/components/accueil.mjs')), 'iphone() écrit une fois (_src/components/iphone.mjs), importé par accueil.mjs et blocks.mjs');

if (process.argv.includes('--mutants')) {
  console.log('\nMutants : chaque vérification doit crier');
  const P = pages.filter(([r]) => r === 'garages.html' || r === 'lp/garages.html');
  const M = [
    ['un cadre plat dans une page', P.map(([r, h], i) => [r, i ? h : h.replace('class="iph phone scn-ph"', 'class="phone scn-ph"')]), css, src, 0],
    ['une étiquette ex-tag', P.map(([r, h], i) => [r, i ? h : h.replace('<div class="iph-b">', '<span class="ex-tag">Exemple</span><div class="iph-b">')]), css, src, 0],
    ['un écran plat .ph-scr', P.map(([r, h], i) => [r, i ? h : h.replace('</main>', '<div class="ph-scr"></div></main>')]), css, src, 0],
    ['un iPhone sans barre d\'état', P.map(([r, h], i) => [r, i ? h : h.replace(/<span class="iph-sb">/, '<span class="x">')]), css, src, 0],
    ['la règle .phone revenue', pages, css + '\n.phone{width:320px}', src, 2],
    ['.ex-tag revenu au CSS', pages, css + '\n.ex-tag{top:0}', src, 2],
    ['exTag revenu aux sources', pages, css, src + '\nexport const exTag = 1;', 3],
  ];
  for (const [name, pg, cs, sr, i] of M) ok(!statics(pg, cs, sr)[i][0], `mutant « ${name} » : détecté`);
}

/* 3. dans Chromium */
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const srv = await new Promise((res) => {
  const s = http.createServer((req, rsp) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
    rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(rsp);
  }).listen(0, '127.0.0.1', () => res(s));
});
const base = `http://127.0.0.1:${srv.address().port}/`;
const blog = served.filter((r) => r.startsWith('blog/') && r !== 'blog/index.html' && /class="iph\b/.test(read(r)));
const art = (re, lang) => served.find((r) => (lang === 'fr' ? !/^(nl|en)\//.test(r) : r.startsWith(lang + '/')) && re.test(read(r)) && /layout|art-main/.test(read(r)));
const CHECK = [
  'garages.html', 'cabinets.html', 'restaurants.html', 'nl/garages.html', 'nl/praktijken.html', 'en/garages.html', 'en/medical-practices.html',
  'lp/garages.html', 'lp/ne-plus-rater-d-appels.html', 'nl/lp/garages.html', 'nl/lp/geen-oproepen-meer-missen.html',
  'fonctionnalites.html', 'nl/werking.html',
  art(/scn-compact/, 'fr'), art(/scn-compact/, 'nl'), art(/scn-compact/, 'en'), blog[0],
  'index.html',
].filter(Boolean);
const browser = await chromium.launch();
console.log('\nChromium');
for (const rel of CHECK) {
  for (const [w, h] of [[360, 640], [390, 844], [768, 1024], [1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(() => { try { localStorage.setItem('celya-consent', 'denied'); } catch (e) {} });
    const p = await ctx.newPage();
    await p.goto(base + rel, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(async () => {
      const out = { n: 0, wide: [], st: [], wa: [], sw: document.documentElement.scrollWidth === innerWidth };
      for (const e of document.querySelectorAll('.iph')) {
        e.scrollIntoView({ block: 'center' });
        await new Promise((res) => setTimeout(res, 30));
        out.n++;
        const b = e.getBoundingClientRect();
        if (b.left < -0.5 || b.right > innerWidth + 0.5) out.wide.push(`${Math.round(b.left)}–${Math.round(b.right)}`);
        /* la scène : chaque étape tient dans l'écran (hauteur non transformée) */
        const body = e.querySelector('.scn-body');
        if (body && getComputedStyle(body).overflow === 'hidden') {
          for (const s of body.querySelectorAll('.scn-st')) if (s.offsetTop + s.scrollHeight > body.clientHeight + 1) out.st.push(s.offsetTop + s.scrollHeight - body.clientHeight);
        }
        /* WhatsApp : aucun message coupé en haut de l'écran */
        const wb = e.querySelector('.wa-body');
        if (wb) { const top = wb.getBoundingClientRect().top; for (const m of wb.children) if (m.getBoundingClientRect().top < top - 0.5) out.wa.push(m.textContent.slice(0, 30)); }
      }
      return out;
    });
    const tag = `${rel} @${w}`;
    ok(r.n > 0 && !r.wide.length && r.sw, `${tag} : ${r.n} iPhone, dans la largeur de l'écran, rien ne dépasse de la page${r.wide.length ? ' (' + r.wide.join(', ') + ')' : ''}`);
    ok(!r.st.length && !r.wa.length, `${tag} : les étapes de la scène et les messages WhatsApp tiennent dans l'écran du téléphone${r.st.length ? ' (étape +' + r.st.join(', +') + ' px)' : ''}${r.wa.length ? ' (coupés : ' + r.wa.join(' / ') + ')' : ''}`);
    await ctx.close();
  }
}
await browser.close();
srv.close();
console.log(fails.length ? `\n${fails.length} échec(s).` : '\nTéléphones : tout passe.');
process.exit(fails.length ? 1 : 0);
