/* Les composants de l'accueil du 28/11/2026 (prototype validé par Bora, kit
 * docs/maquettes-28-11/). Appelés par le gabarit des trois accueils seulement :
 * aucune autre page ne change. Textes dans data/i18n.json (home.nh_*,
 * home.quick, home.wa_tabs, home.orders_tags, home.fait_ex) et
 * data/metiers.json (<métier>.accueil). Images dans assets/accueil/.
 *
 * Décisions de Bora du 28/11/2026 (CLAUDE.md) : les téléphones sont des iPhone
 * réalistes, l'écran WhatsApp en a l'interface (mode sombre) ; plus de mention
 * « Exemple » ; le héros porte la carte « L'appel / Le résumé ». */
import { ico } from './icons.mjs';
import { badges, splitH2, heroFile } from './blocks.mjs';

/* ---------- l'iPhone ----------
 * Un cadre réaliste (tranche métal, écran noir, Dynamic Island, barre d'état).
 * Décoratif : aria-hidden, les textes se lisent à côté. */
const STATUS = `<span class="iph-sb"><b>9:41</b><span><svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg><svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="16" height="8" rx="2"/><rect x="22.5" y="4" width="1.8" height="4" rx="1" opacity=".4"/></svg></span></span>`;

/** cls : classes du cadre (la scène lui ajoute « phone scn-ph ») ; scr : classes de l'écran */
export function iphone(inner, { cls = '', scr = '' } = {}) {
  return `<div class="iph${cls ? ' ' + cls : ''}" aria-hidden="true"><div class="iph-b"><div class="iph-s${scr ? ' ' + scr : ''}"><span class="iph-isl"></span>${STATUS}${inner}</div></div></div>`;
}

/* ---------- WhatsApp, dans l'iPhone (mode sombre) ---------- */
const BACK = '<svg width="12" height="20" viewBox="0 0 12 20"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const REPLY = '<svg width="16" height="14" viewBox="0 0 16 14"><path d="M6 1 1 6l5 5M1.5 6H10a5 5 0 0 1 5 5v2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TICKS = '<svg width="16" height="10" viewBox="0 0 16 10"><path d="M1 5.5 4 8.5 10 1.5M6.5 8.5 7 9l7-7.5" fill="none" stroke="#53bdeb" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLUS = '<svg width="18" height="18" viewBox="0 0 18 18"><path d="M9 2v14M2 9h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const MIC = '<svg width="12" height="16" viewBox="0 0 12 16"><rect x="3" y="1" width="6" height="9" rx="3" fill="#0b0b0b"/><path d="M1 7a5 5 0 0 0 10 0M6 12v3" stroke="#0b0b0b" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';

/** m : { text, time, out, btns } */
const waMsg = (m) => `<div class="wa-m${m.out ? ' wa-out' : ''}"><p>${m.text}<time>${m.time}${m.out ? TICKS : ''}</time></p>${m.btns && m.btns.length ? `<div class="wa-qr">${m.btns.map((b) => `<span>${REPLY}${b}</span>`).join('')}</div>` : ''}</div>`;

export function waPhone(c, { name, avatar, msgs }) {
  return iphone(`<div class="wa-hd">${BACK}<span class="wa-pill"><i class="wa-av">${avatar}</i><b>${name}</b></span></div>
<div class="wa-body"><span class="wa-chip">${c.t.today}</span>${msgs.map(waMsg).join('')}</div>
<div class="wa-in">${PLUS}<span class="wa-fld"></span><span class="wa-mic">${MIC}</span></div>`, { cls: 'iph-wa', scr: 'iph-dark' });
}

const orbe = (c) => `<img src="${c.root}assets/accueil/orbe-96.webp" width="96" height="96" alt="">`;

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
    phone: waPhone(c, { name: k.entreprise, avatar: `<span>${k.initiales}</span>`, msgs: [
      { text: `${k.message}<br><b>${k.quand}</b><br>${k.quoi}<br>${k.ou}`, time: '14:06', btns: t.confirm_btns },
      { text: t.confirm_btns[0], time: '14:07', out: true },
      { text: k.reponse, time: '14:07' },
    ] }),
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
    phone: waPhone(c, { name: t.orders_head, avatar: orbe(c), msgs: t.orders_chat.map(([w, x, h]) => ({ text: x, time: h, out: w === 'me' })) }),
  };
}

