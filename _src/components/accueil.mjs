/* Les composants de l'accueil du 28/11/2026 (prototype validé par Bora, kit
 * docs/maquettes-28-11/). Appelés par le gabarit des trois accueils seulement :
 * aucune autre page ne change. Textes dans data/i18n.json (home.nh_*,
 * home.quick, home.wa_tabs, home.orders_tags, home.fait_ex) et
 * data/metiers.json (<métier>.accueil). Images dans assets/accueil/.
 *
 * Décisions de Bora du 28/11/2026 (CLAUDE.md) : les téléphones sont des iPhone
 * réalistes, l'écran WhatsApp en a l'interface (mode sombre) ; plus de mention
 * « Exemple » ; le héros porte la carte « L'appel / Le résumé ». */
import { ico, cVoice } from './icons.mjs';
import { esc } from '../lib/core.mjs';
import { badges, splitH2, heroFile } from './blocks.mjs';
import { iphone, waPhone, orbe, confirmPhone, ordersPhone } from './iphone.mjs';

/* l'iPhone et WhatsApp dans l'iPhone vivent dans ./iphone.mjs depuis le
 * 02/12/2026 : un seul cadre de téléphone pour tout le site. Réexportés ici
 * pour le gabarit des accueils. */
export { iphone, waPhone };


/* ---------- 1. le héros ----------
 * La vidéo ne porte que sa qualité (data-q, 720 ou 1080 : la -1080 si le
 * fichier existe, heroFile()) : celya.js compose l'adresse à partir d'une
 * liste fermée, sans jamais recopier une adresse lue dans la page (CodeQL).
 *
 * Téléphone (≤ 720 px) : la photo dans un cadre arrondi, le titre, la carte et
 * les boutons posés dessus ; pas de vidéo. Ordinateur : la vidéo à droite,
 * fondue à gauche et en bas, le fond peint derrière le texte, le titre
 * éparpillé. Les deux onglets de la carte sont des boutons radio : aucun JS.
 * L'appel joue une conversation en trois temps de 6 s (boucle de 18 s), les
 * trois temps empilés dans la même case de grille : la carte prend la hauteur
 * du plus long et ne saute jamais ; en mouvement réduit, le troisième seul. */
export function heroHome(c, h1, lead) {
  const { t, offre, root } = c;
  const h = t.home;
  /* « Elle répond à votre place. » : passe à la ligne au milieu, sur ordinateur
   * (le <br> est masqué ailleurs ; le texte du H1 ne change pas) */
  const title = h1.replace(/<em>([\s\S]*?)<\/em>/, (m, x) => {
    const w = x.trim().split(/\s+/), k = Math.floor(w.length / 2);
    return `<em>${w.slice(0, k).join(' ')}<br class="nh-br"> ${w.slice(k).join(' ')}</em>`;
  });
  const bub = ([who, text], i) => who === 'me'
    ? `<span class="nh-me nh-b nh-b${i + 1}">${text}</span>`
    : `<span class="nh-her nh-b nh-b${i + 1}">${orbe(c)}<span>${text}</span></span>`;
  const temps = h.nh_temps.map((tp, k) => `<div class="nh-sc nh-sc${k + 1}">${tp.map(bub).join('')}${k === 2 ? `<span class="nh-res nh-b nh-b3">${h.nh_res}</span>` : ''}</div>`).join('');
  const sum = h.nh_sum.map(([k, lab, who, lines]) => `<p class="nh-wa"><b class="${k}">${lab}</b> · ${who}${lines.map((l) => `<br>${l}`).join('')}</p>`).join('');
  return `<section class="nh nt-peint">
<div class="nh-frame">
<video class="nh-v" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" disablepictureinpicture data-q="${/-1080\.mp4$/.test(heroFile('ordinateur')) ? '1080' : '720'}"></video>
<picture class="nh-p"><source media="(min-width: 721px)" srcset="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><img src="${root}assets/accueil/appelant-720.webp" srcset="${root}assets/accueil/appelant-720.webp 720w, ${root}assets/accueil/appelant-1100.webp 1100w" sizes="100vw" width="720" height="960" alt="${h.hero_photo_alt}" fetchpriority="high"></picture>
<div class="nh-txt"><h1>${title}</h1>
<p class="nh-lead">${lead}</p>
<div class="cta-btns nh-cta" data-hero><a class="btn btn-ink" href="tel:${offre.telephone.e164}" data-call>${ico.phone}<span>${t.cta_call}<span class="nh-num"> · <span class="nw">${offre.telephone.affiche}</span></span></span></a><a class="btn btn-line" href="${c.L(t.demo_href)}" data-demo>${t.cta_demo}</a></div></div>
<div class="nh-side" data-anim-root="any">
<input type="radio" name="nhv" id="nh1" checked><input type="radio" name="nhv" id="nh2">
<div class="nh-seg"><label for="nh1">${h.nh_tabs[0]}</label><label for="nh2">${h.nh_tabs[1]}</label></div>
<div class="nh-card">
<div class="nh-p1"><p class="nh-who">${h.nh_who}</p><div class="nh-scs">${temps}</div></div>
<div class="nh-p2"><p class="nh-who">${h.nh_sum_who}</p>${sum}</div>
</div></div>
</div>
</section>
<nav class="nt-quick" aria-label="${h.quick_label}">${h.quick.map(([href, l]) => `<a href="${href}">${l}</a>`).join('')}</nav>
<section class="hv-next"><div class="w">${badges(c)}</div></section>`;
}

/* ---------- 4. « Ce que Janet fait pour vous » : l'index (ordinateur) ----------
 * À gauche les huit intitulés, à droite la description et un petit échange.
 * Des radios, sans JS ; celya.js coche au survol (un seul écouteur). Sous
 * 960 px, la grille des huit cartes reste (en carrousel sous 720 px). */
export function faitIndex(c) {
  const h = c.t.home;
  const radios = h.grid.map((_, k) => `<input type="radio" name="ntf" id="ntf${k}"${k ? '' : ' checked'}>`).join('');
  const labels = h.grid.map(([, tt], k) => `<label for="ntf${k}" class="nt-fl">${tt}</label>`).join('');
  const panes = h.grid.map(([, , p], k) => {
    const [when, q, a, tag, kind] = h.fait_ex[k];
    return `<div class="nt-fp"><p class="nt-fd">${p}</p><div class="nt-fx"><small>${when}</small><span class="nh-me">« ${q} »</span><span class="nh-her">${orbe(c)}<span>${a}</span></span><em class="nt-ft ${kind}">${tag}</em></div></div>`;
  }).join('');
  return `<div class="nt-fait">${radios}<div class="nt-fls">${labels}</div><div class="nt-fps">${panes}</div></div>`;
}

/* ---------- 7. WhatsApp : une section, deux onglets ----------
 * confirm et orders : { label, h2, body, phone, after } ; les deux H2 restent
 * dans le DOM, dans leur ordre ; les deux panneaux ont la même forme (le texte
 * à gauche, l'iPhone à droite), empilés dans la même case de grille. */
export function waTabs(c, A, B) {
  const tabs = c.t.home.wa_tabs;
  const pane = (p, cls) => `<div class="${cls}"><div class="split split-r">
<div class="split-t">
<p class="label label-ic"><img src="${c.root}assets/brand/whatsapp.svg" width="22" height="22" alt="">${p.label}</p>
<h2>${p.h2}</h2>
${p.body}
</div>
<div class="cf-phone">${p.phone}${p.after || ''}</div>
</div></div>`;
  return `<section class="sec bg-cream nt-wa" id="whatsapp"><div class="w">
<input type="radio" name="ntwa" id="ntwa1" checked><input type="radio" name="ntwa" id="ntwa2">
<div class="nt-seg"><label for="ntwa1">${tabs[0]}</label><label for="ntwa2">${tabs[1]}</label></div>
<div class="nt-panes">${pane(A, 'nt-pa')}${pane(B, 'nt-pb')}</div>
</div></section>`;
}

/* ---------- 8. les métiers : une bande de photos qui défile ----------
 * Onze cartes, une photo chacune (jamais deux fois), dans l'ordre de Bora ;
 * le nom, la phrase du client, trois capacités. Aller-retour en CSS (alternate),
 * en pause au survol, au focus et hors écran ; en mouvement réduit, une bande
 * à faire défiler au doigt. Un métier sans page dans la langue (anglais) garde
 * sa carte, sans lien. */
export const ORDRE = ['cabinets', 'restaurants', 'independants', 'garages', 'veterinaires', 'plombiers', 'fiduciaires', 'chauffagistes', 'syndics', 'electriciens', 'serruriers'];

/** block : section « metiers » de la page source (H2 + liens) */
export function metBand(c, block, head) {
  const { data, lang, root } = c;
  const { body } = splitH2(block.html);
  const links = {};
  for (const m of body.matchAll(/<a href="([^"]*)"><b>([\s\S]*?)<\/b><span>([\s\S]*?)<\/span><\/a>/g)) links[m[1]] = [m[2], m[3]];
  const cards = ORDRE.map((id) => {
    const M = data.metiers[id], A = M.accueil[lang], href = M.pages[lang];
    const [nom, phrase] = (href && links[href]) || [A.nom, A.phrase];
    if (!nom) throw new Error(`accueil ${lang} : la carte « ${id} » n'a ni lien dans la page ni nom dans data/metiers.json`);
    const inner = `<img src="${root}assets/accueil/metiers/${id}.webp" width="361" height="506" alt="" loading="lazy" decoding="async"><span class="nt-mc-t"><b>${nom}</b><span class="nt-mc-q">${phrase}</span><span class="nt-cap">${A.capacites.map((x) => `<i>${x}</i>`).join('')}</span></span>`;
    return href && links[href] ? `<a class="nt-mc" href="${href}">${inner}</a>` : `<div class="nt-mc">${inner}</div>`;
  });
  const used = Object.keys(links).filter((h) => !ORDRE.some((id) => data.metiers[id].pages[lang] === h));
  if (used.length) throw new Error(`accueil ${lang} : lien(s) métier sans carte : ${used.join(', ')}`);
  return `<section class="sec" id="metier"><div class="w-wide"><div class="met-h nt-met-h">${head}</div>
<nav class="nt-mq" aria-label="${c.t.nav[1].label}"><div class="nt-track">${cards.join('')}</div></nav>
</div></section>`;
}

/* les données qui montrent la confirmation et les consignes dans l'iPhone */
export function confirmPane(c, k) {
  const { t, root } = c;
  return {
    label: t.confirm_label, h2: t.confirm_h2,
    body: `<p class="lead">${t.confirm_p}</p>
<div class="cf-rows">${t.confirm_rows.map(([b, p]) => `<div class="cf-row"><span class="cf-b">${b}</span><p>${p}</p></div>`).join('')}</div>
<p class="note">${t.confirm_note}</p>`,
    phone: confirmPhone(c, k),
    after: `<span class="cf-chip" aria-hidden="true"><img src="${root}assets/brand/gcal-64.webp" width="24" height="24" alt=""><span><b>${k.chip}</b><small><span class="dot dot-ok" aria-hidden="true"></span>${t.confirm_chip}</small></span></span>`,
  };
}
export function ordersPane(c) {
  const { t } = c;
  return {
    label: t.orders_label, h2: t.orders_h2,
    body: `<p class="lead">${t.orders_p}</p>
<div class="cf-rows">${t.orders_ex.map((x, i) => `<div class="cf-row"><span class="cf-b">${t.home.orders_tags[i]}</span><p>${x}</p></div>`).join('')}</div>
<p class="sr">${t.orders_chat.map(([, x]) => x).join(' ')}</p>`,
    phone: ordersPhone(c),
  };
}



/* ---------- 3 bis. « Écoutez-la » : écouter un appel (13/12/2026) ----------
 * Accueil français seulement (décision de Bora, maquette du 13/12/2026,
 * docs/maquettes-13-12/). Quatre appels d'exemple (data/ecoute.json), sans
 * mention « Exemple ». Tout est écrit ici, dans le HTML : les quatre photos,
 * lieux, frises, moments clés, messages finaux et transcriptions. celya.js ne
 * construit que les mots de la phrase en cours.
 *
 *  - le choix du métier : des radios et des label (sélecteur du héros, .nh-seg),
 *    le changement de panneau en CSS seul ; un panneau inactif est en
 *    display:none (sa photo ne se charge pas, ses points ne prennent pas le
 *    focus) ;
 *  - la zone de texte empile ses états dans la même case de grille (repos,
 *    sonnerie, phrase, les quatre messages finaux, et deux gabarits invisibles :
 *    la plus longue phrase de Janet et la plus longue de la personne qui
 *    appelle) : elle prend la hauteur du plus haut, et la carte ne change jamais
 *    de hauteur pendant l'appel ;
 *  - le bouton est caché sans JS ; à sa place, un lecteur <audio> par métier
 *    dans un <noscript> (rien ne se charge avant un clic) ;
 *  - les instants des mots sont dans assets/ecoute/<id>.json, chargés au clic. */
export function ecoute(c) {
  const { t, root, data } = c;
  const h = t.home, E = data.ecoute, A = E.appels;
  const ix = (k) => `ne-i ne-i${k}`;
  const radios = A.map((a, k) => `<input type="radio" name="ne" id="ne${k}"${k ? '' : ' checked'}>`).join('');
  const labels = A.map((a, k) => `<label for="ne${k}">${esc(a.nom)}</label>`).join('');
  const sizes = '(max-width: 720px) 100vw, 1000px';
  /* la photo du métier affiché se charge avec la page (elle est là quand on arrive sur le bloc) ;
     les trois autres, cachées, attendent le choix du métier */
  const pics = A.map((a, k) => {
    const r = root + a.photo;
    return `<picture class="${ix(k)}"><source type="image/avif" srcset="${r}-800.avif 800w, ${r}-1600.avif 1600w" sizes="${sizes}"><source type="image/webp" srcset="${r}-800.webp 800w, ${r}-1600.webp 1600w" sizes="${sizes}"><img src="${r}-800.webp" width="1600" height="900" style="--nx:${a.cadrage}" alt=""${k ? ' loading="lazy"' : ''} decoding="async"></picture>`;
  }).join('');
  const words = (ws) => ws.map(([w]) => w).join(' ');
  /* les deux gabarits : la plus longue phrase de chaque voix */
  const longest = (r) => A.flatMap((a) => a.phrases.filter((p) => p[0] === r).map((p) => [a, words(p[2])])).sort((x, y) => y[1].length - x[1].length)[0];
  const [aj, lj] = longest('j'), [ac, lc] = longest('c');
  /* découpée mot par mot comme la phrase en lecture : elle passe à la ligne au même endroit */
  const spans = (l) => l.split(' ').map((w) => `<span>${esc(w)}</span>`).join('');
  const fins = A.map((a, k) => `<div class="ne-st ne-fin ne-f${k}"><span class="ne-k">${esc(a.fin.libelle)}</span><p class="ne-big">${esc(a.fin.titre)}</p><p class="ne-d">${esc(a.fin.detail)}</p></div>`).join('');
  const zone = `<div class="ne-z">
<div class="ne-st ne-st0"><h2>${h.ecoute_h2}</h2></div>
<div class="ne-st ne-st1" aria-hidden="true">${A.map((a, k) => `<span class="ne-k ${ix(k)}">${esc(a.lieu)}</span>`).join('')}<p class="ne-big">${h.ecoute_ring}</p></div>
<div class="ne-st ne-st2" aria-hidden="true"><span class="ne-k ne-who"><span class="ne-wj">${h.ecoute_janet}</span>${A.map((a, k) => `<span class="ne-wc ${ix(k)}">${esc(a.appelant)}</span>`).join('')}</span><p class="ne-big ne-say"></p></div>
${fins}
<div class="ne-st ne-gh" aria-hidden="true"><span class="ne-k">${h.ecoute_janet}</span><p class="ne-big">${spans(lj)}</p></div>
<div class="ne-st ne-gh ne-ghc" aria-hidden="true"><span class="ne-k">${esc(ac.appelant)}</span><p class="ne-big">${spans(lc)}</p></div>
</div>`;
  const frises = A.map((a, k) => {
    const segs = a.segments.map(([r, t0, t1]) => `<span class="ne-sg ne-s${r}" style="flex-grow:${(t1 - t0).toFixed(2)}"><i></i></span>`).join('');
    const dots = a.chapitres.map((ch) => `<button class="ne-dot" type="button" style="left:${(ch.t / a.duree * 100).toFixed(2)}%" data-t="${ch.t}" aria-label="${esc(ch.libelle)}"><span></span></button>`).join('');
    return `<div class="ne-fr ${ix(k)}"><div class="ne-sgs" aria-hidden="true">${segs}</div>${dots}</div>`;
  }).join('');
  const nojs = A.map((a, k) => `<noscript><div class="ne-nojs ${ix(k)}"><audio controls preload="none" src="${root}assets/ecoute/${a.id}.mp3" aria-label="${esc(h.ecoute_btn[0])} : ${esc(a.nom)}"></audio></div></noscript>`).join('');
  /* la transcription, pour un lecteur d'écran : une ligne par prise de parole */
  const sr = A.map((a, k) => {
    const turns = [];
    for (const [r, , ws] of a.phrases) {
      const last = turns[turns.length - 1];
      if (last && last[0] === r) last[1].push(words(ws)); else turns.push([r, [words(ws)]]);
    }
    return `<div class="sr ${ix(k)}"><p>${h.ecoute_sr}. ${esc(a.lieu)}.</p>${turns.map(([r, ps]) => `<p>${r === 'j' ? h.ecoute_janet : esc(a.appelant)} : ${esc(ps.join(' '))}</p>`).join('')}<p>${esc(a.fin.libelle)} : ${esc(a.fin.titre)} ${esc(a.fin.detail)}</p></div>`;
  }).join('');
  const btn = `<button class="btn btn-ink ne-go" type="button" hidden><span class="ne-ipl">${ico.play}</span><span class="ne-ipa">${ico.pause}</span>${h.ecoute_btn.map((l, k) => `<span class="ne-b ne-b${k}">${l}</span>`).join('')}</button>`;
  return `<section class="sec-tight" id="ecouter"><div class="w">
<div class="ne">${radios}
<div class="ne-ph" aria-hidden="true">${pics}</div>
<div class="ne-seg">${labels}</div>
<div class="ne-mid">${cVoice('ne-cv', false)}
${zone}
</div>
<div class="ne-bot">
<div class="ne-row">${btn}${nojs}<span class="ne-chap" aria-hidden="true"></span></div>
${frises}
<p class="ne-err" role="status" data-msg="${esc(h.ecoute_err)}"></p>
</div>
${sr}
</div>
</div></section>`;
}
