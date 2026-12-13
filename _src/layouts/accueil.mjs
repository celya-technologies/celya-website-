/* Gabarit « accueil » : les trois accueils (FR, NL, EN).
 *
 * Lot du 28/11/2026 (prototype validé par Bora, docs/maquettes-28-11/) : le
 * héros devient le cadre de la photo (téléphone) ou la vidéo fondue dans le
 * fond peint (ordinateur), avec la carte « L'appel / Le résumé » ; les
 * téléphones deviennent des iPhone, l'écran WhatsApp en a l'interface ; plus
 * de mention « Exemple » ; « Vos clients confirment » et « En congé ? » ne
 * font plus qu'une section à deux onglets ; les métiers deviennent une bande de
 * photos qui défile. Les URL, title, description, H1, la liste et l'ordre des
 * H2, la FAQ, canonical, hreflang et le @graph ne bougent pas
 * (tests/seo-avant-apres.mjs, tests/accueil-28-11.mjs). */
import { one, all } from '../lib/core.mjs';
import { shell } from '../components/shell.mjs';
import { prices, faq, splitH2, picture, capture, scene, sceneText } from '../components/blocks.mjs';
import { heroHome, iphone, faitIndex, waTabs, confirmPane, ordersPane, metBand, ecoute } from '../components/accueil.mjs';
import { ico, cVoice } from '../components/icons.mjs';

const sec = (page, role) => all(page, 'section').find((s) => s.attrs.role === role);
const kick = (b) => (b.attrs.kick ? `<p class="label">${b.attrs.kick}</p>` : '');
const sid = (b) => (b.attrs.sid ? ` id="${b.attrs.sid}"` : '');
const dot = (k) => `<span class="dot dot-${k}" aria-hidden="true"></span>`;

export default function accueil(c) {
  const { page, t, data, root, lang } = c;
  const h = t.home;
  const G = data.metiers.garages[lang];

  const steps = sec(page, 'steps'), roles = sec(page, 'roles'),
    fiche = sec(page, 'fiche'), agendaS = sec(page, 'agenda'), met = sec(page, 'metiers'), arts = sec(page, 'articles');
  const S = (b) => splitH2(b.html);

  /* « Ce que Janet fait pour vous », sur le fond peint. Sous 720 px, repliée en
   * <details> (le texte reste dans le HTML) et, ouverte, en carrousel au doigt ;
   * au-dessus de 960 px, l'index (faitIndex) remplace la grille. */
  const grid = `<section class="sec nt-peint" id="pour-vous"><div class="w-wide">
<details class="fold-m" open><summary class="fold-s"><h2>${t.cards_h2}</h2><span class="card-plus" aria-hidden="true"></span></summary>
<p class="lead fold-lead">${h.cards_p}</p>
<ul class="grid8" role="list">${h.grid.map(([k, tt, p]) => `<li><h3>${tt}</h3><p>${p}</p></li>`).join('')}</ul>
${faitIndex(c)}
</details>
</div></section>`;

  /* le même appel, deux fins */
  const ends = `<section class="sec-panel"><div class="panel bg-ink ends"><div class="w-wide">
<div class="ends-h"><h2>${h.ends_h2}</h2><p>${h.ends_p}</p></div>
<div class="ends-g">
<div class="end-a"><p class="label">${h.ends_a_k}</p><p class="end-t">${h.ends_a_t}</p><p class="end-q">${h.ends_a_q}</p><p class="end-f">${h.ends_a_f}</p></div>
<div class="end-b">${picture(c, 'flou-atelier', '', { sizes: '(max-width: 860px) 100vw, 800px' })}<div class="end-b-in"><p class="label">${h.ends_b_k}</p><p class="end-t">${h.ends_b_t}</p><span class="live-pill">${cVoice('cv-xs')}<span><i></i>${h.ends_live}</span></span></div></div>
</div>
</div></div></section>`;

  /* Comment ça marche : téléphone, un fil qui se remplit ; ordinateur, quatre
   * grandes lignes éditoriales, sans cartes (nt-lignes) */
  const stepsHTML = `<section class="sec"${sid(steps)}><div class="w-wide">
<div class="steps-h">${kick(steps)}${S(steps).h2}</div>
${S(steps).body.replace('<ol class="steps"', '<ol class="steps nt-lignes"')}
</div></section>`;

  /* Vos mains sont prises (NL/EN : une citation tient lieu de titre, sans H2) */
  const rolesLead = (/<p class="roles-lead">[\s\S]*?<\/p>/.exec(S(roles).body) || [''])[0];
  const rolesBody = S(roles).body.replace(rolesLead, '');
  const rolesHTML = `<section class="sec bg-cream"><div class="w-wide split-roles">
<div class="hands">${picture(c, 'flou-salon', '', { sizes: '(max-width: 860px) 100vw, 420px' })}
<div class="wa-card hands-wa"><img src="${root}assets/brand/whatsapp.svg" width="36" height="36" alt=""><div class="wa-txt"><span class="wa-top"><b>${t.wa_from}</b><span>11:20</span></span><b class="wa-t">${dot('rdv')}${t.case_rdv}</b><span class="wa-s">Mme Lambert · samedi 14h</span></div></div>
<span class="live-pill hands-live">${cVoice('cv-xs')}<span><i></i>${h.ends_live}</span></span></div>
<div class="roles-t">${kick(roles)}${S(roles).h2}${rolesLead}<details class="fold-m roles-fold" open><summary class="fold-s"><span>${[...rolesBody.matchAll(/<p class="label">([^<]*)<\/p>/g)].map((m) => m[1]).join(' · ')}</span><span class="card-plus" aria-hidden="true"></span></summary><div class="roles">${rolesBody}</div></details></div>
</div></section>`;

  /* branchée sur vos outils : les textes et les badges ; plus de téléphone ni
   * de petit agenda (lot du 28/11/2026) */
  const tools = `<section class="sec"><div class="w-wide">
<div class="center-h"><p class="label">${h.tools_label}</p><h2>${h.tools_h2}</h2><p class="lead">${h.tools_p}</p></div>
<div class="tools">
<div class="tool"><p class="label"><img src="${root}assets/brand/whatsapp.svg" width="30" height="30" alt="">WhatsApp</p><h3>${h.tools_wa_t}</h3><p>${h.tools_wa_p}</p>
<p class="tool-n">${ico.seal('#0866FF')}<span><b>${t.badge_meta_t}</b>${h.tools_wa_n}</span></p></div>
<div class="tool tool-g"><p class="label"><img src="${root}assets/brand/gcal-64.webp" width="30" height="30" alt="">Google Agenda</p><h3>${h.tools_g_t}</h3><p>${h.tools_g_p}</p>
<p class="tool-n">${ico.seal('#1A73E8')}<span><b>${t.badge_google_t}</b>${h.tools_g_n}</span></p></div>
</div>
</div></section>`;

  /* la fiche d'appel, et le post-it qu'elle remplace */
  const ficheHTML = `<section class="sec bg-cream"${sid(fiche)}><div class="w-wide split-fiche">
<div class="fiche-t">${kick(fiche)}${S(fiche).h2}<img class="nt-postit" src="${root}assets/accueil/postit-560.webp" width="560" height="560" alt="" loading="lazy" decoding="async">${S(fiche).body}</div>
<div class="fiche-m" aria-hidden="true"><p class="fm-bar"><span>app.celya.be</span></p>
<div class="fm-in"><div class="fm-list"><p class="label">${h.fiche_title}</p>${h.fiche_rows.map(([n, m, u], i) => `<span class="fm-row${i === 0 ? ' on' : ''}"><b>${n}</b><span>${m}</span><em class="${u === 'Urgente' || u === 'Dringend' || u === 'Urgent' ? 'u' : ''}">${u}</em></span>`).join('')}</div>
<dl class="fm-det">${h.fiche_detail.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div>
</div></section>`;

  /* pas un agenda : la semaine (sans mention « Exemple » sur les accueils) */
  const W = h.week;
  const cells = W.heures.map((hr, r) => `<span class="wk-h">${hr}</span>` + W.jours.map((_, d) => {
    const b = W.blocs.find(([dd, rr]) => dd === d && rr === r);
    return `<span class="wk-c">${b ? `<span class="wk-b${b[3] ? ' wk-j' : ''}">${b[2]}${b[3] ? `<small>${b[3]}</small>` : ''}</span>` : ''}</span>`;
  }).join('')).join('');
  const agendaHTML = `<section class="sec"${sid(agendaS)}><div class="w">
<div class="two">${S(agendaS).h2}<div class="lead">${S(agendaS).body}</div></div>
${capture(c, 'agenda') || `<div class="week" aria-hidden="true"><p class="wk-top"><b>${W.titre}</b><span>${W.sous}</span></p><div class="wk-g"><span></span>${W.jours.map((j, i) => `<span class="wk-d${i === 3 ? ' on' : ''}">${j}</span>`).join('')}${cells}</div></div>`}
</div></section>`;

  /* les métiers : une bande de photos qui défile */
  const metHTML = metBand(c, met, `${kick(met)}${S(met).h2}${t.metiers_all ? `<a class="btn btn-line btn-sm" href="${c.L(t.metiers_all[0])}">${h.metiers_all}</a>` : ''}`);

  /* articles */
  const artHTML = `<section class="sec bg-cream"${sid(arts)}><div class="w-wide">${kick(arts)}${S(arts).h2}<div class="posts">${S(arts).body.replace(/<p class="backrow">[\s\S]*$/, '')}</div>${(/<p class="backrow">[\s\S]*$/.exec(S(arts).body) || [''])[0]}</div></section>`;

  /* l'appel final, sur le fond peint (FR : « Le plus simple ? Appelez-la. »
   * depuis le 13/12/2026, le titre « Écoutez-la » est passé au bloc d'écoute) */
  const ctaB = all(page, 'cta')[0];
  const cS = S(ctaB);
  const cta = `<section class="sec-panel"><div class="panel cta-final cta-peint">
<div class="cta-in"><span class="live-pill live-pill-d">${cVoice('cv-xs')}<span><i></i>${h.ends_live}</span></span>${cS.h2.replace('<h2', '<h2 class="h-xl"')}
<p class="cta-p">${h.big_label}</p>
<a class="big-tel" href="tel:${c.offre.telephone.e164}" data-call>${c.offre.telephone.affiche}</a>
<div class="cta-p">${cS.body}</div>
<div class="cta-pair"><div class="cta-btns"><a class="btn btn-orange" href="tel:${c.offre.telephone.e164}" data-call>${ico.phone}<span>${t.cta_call}</span></a><a class="btn btn-line" href="${c.L(t.demo_href)}" data-demo>${t.cta_demo}</a></div><p class="cta-sub">${t.cta_call_sub}</p>${lang === 'fr' ? `<p class="cta-sub"><a href="#ecouter">${h.ecoute_rappel}</a></p>` : ''}</div>
</div></div></section>`;

  /* « Écoutez-la » (13/12/2026) : accueil français seulement, juste après le
   * groupe du héros et avant « Un appel, de bout en bout » ; un lien
   * « Écouter un appel » y ramène depuis l'appel final */
  const main = `${heroHome(c, one(page, 'h1').trim(), one(page, 'lede').trim())}
${lang === 'fr' ? ecoute(c) + '\n' : ''}${scene(c, sceneText(c, null), { frame: (screen) => iphone(screen, { cls: 'phone scn-ph' }) })}
${grid}
${ends}
${stepsHTML}
${rolesHTML}
${tools}
${ficheHTML}
${agendaHTML}
${waTabs(c, confirmPane(c, G.confirmation), ordersPane(c))}
${all(page, 'pull').map((p) => `<section class="sec sec-tight"><div class="w"><blockquote class="pull pull-c"><p>${p.html}</p></blockquote></div></section>`).join('')}
${metHTML}
${prices(c, { id: 'prix', cls: 'nt-peint', swipe: true, chips: true })}
${artHTML}
${faq(c, all(page, 'faq')[0])}
${cta}`;

  return shell(c, { headHTML: one(page, 'head'), main, bodyClass: 'p-home' });
}
