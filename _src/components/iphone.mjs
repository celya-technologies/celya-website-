/* L'iPhone : le seul cadre de téléphone du site (décision de Bora du
 * 02/12/2026). Né avec l'accueil du 28/11/2026 (_src/components/accueil.mjs),
 * il sert désormais partout : la scène « Un appel, de bout en bout » (accueils,
 * pages métiers, pages d'atterrissage, articles), la confirmation et les
 * consignes par WhatsApp (pages métiers, articles), les vraies captures.
 * Plus de cadre plat (.phone), plus de mention « Exemple ». */

/* ---------- l'iPhone ----------
 * Un cadre réaliste (tranche métal, écran noir, Dynamic Island, barre d'état).
 * Décoratif : aria-hidden, les textes se lisent à côté. */
const STATUS = `<span class="iph-sb"><b>9:41</b><span><svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg><svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="16" height="8" rx="2"/><rect x="22.5" y="4" width="1.8" height="4" rx="1" opacity=".4"/></svg></span></span>`;

/** cls : classes du cadre (la scène lui ajoute « phone scn-ph ») ; scr : classes de l'écran ;
 *  label : un vrai contenu à lire (une capture) : role="img" et son nom, au lieu d'aria-hidden */
export function iphone(inner, { cls = '', scr = '', label = '' } = {}) {
  return `<div class="iph${cls ? ' ' + cls : ''}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><div class="iph-b"><div class="iph-s${scr ? ' ' + scr : ''}"><span class="iph-isl"></span>${STATUS}${inner}</div></div></div>`;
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

/* ---------- la confirmation et les consignes, dans l'iPhone ----------
 * Écrites une fois : les accueils (onglets WhatsApp), les pages métiers et
 * les articles (blocks.mjs, confirm() et orders()) montrent le même écran. */
export const orbe = (c) => `<img src="${c.root}assets/accueil/orbe-96.webp" width="96" height="96" alt="">`;

/** k : la confirmation d'un métier (data/metiers.json <métier>.<langue>.confirmation) */
export function confirmPhone(c, k) {
  const { t } = c;
  return waPhone(c, { name: k.entreprise, avatar: `<span>${k.initiales}</span>`, msgs: [
    { text: `${k.message}<br><b>${k.quand}</b><br>${k.quoi}<br>${k.ou}`, time: '14:06', btns: t.confirm_btns },
    { text: t.confirm_btns[0], time: '14:07', out: true },
    { text: k.reponse, time: '14:07' },
  ] });
}

export function ordersPhone(c) {
  const { t } = c;
  return waPhone(c, { name: t.orders_head, avatar: orbe(c), msgs: t.orders_chat.map(([w, x, h]) => ({ text: x, time: h, out: w === 'me' })) });
}
