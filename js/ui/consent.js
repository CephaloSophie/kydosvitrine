/* Mesure d'audience : RIEN n'est chargé avant l'accord du visiteur.
 * - aucun choix (ou choix de plus de 6 mois) : une question, accepter et
 *   refuser à égalité ; la page reste utilisable sans répondre ;
 * - le choix se change par le lien « Mesure d'audience » du pied de page ;
 * - changer d'avis efface l'identifiant gardé dans le navigateur. */
import { h, store } from '../dom.js';
import { T } from '../i18n.js';
import { hrefFor } from '../router.js';

const KEY = 'kydos.audience';
const VALID_MS = 182 * 86400000; // 6 mois, puis la question est reposée

const conf = () => (window.KYDOS_CONFIG || {}).analytics || {};
export const audienceConfigured = () => Boolean(conf().key && conf().scriptUrl);

/** 'yes', 'no' ou null (jamais répondu, ou réponse trop ancienne). */
export function readChoice(raw, now) {
  try {
    const c = JSON.parse(raw);
    if ((c.choice !== 'yes' && c.choice !== 'no') || !(now - c.at >= 0 && now - c.at < VALID_MS)) return null;
    return c.choice;
  } catch { return null; }
}
const choice = () => readChoice(store.get(KEY), Date.now());

let loaded = false;
function loadAnalytics() {
  if (loaded) return;
  loaded = true;
  const { key, collectUrl, scriptUrl } = conf();
  window.mantis = window.mantis || function () { (window.mantis.q = window.mantis.q || []).push(arguments); };
  window.mantis('init', { key, collectUrl });
  document.head.append(h('script', { src: scriptUrl, async: true }));
}

/** Efface tout ce que l'outil a gardé dans ce navigateur. */
function forgetVisitor() {
  for (const area of ['localStorage', 'sessionStorage']) {
    try {
      const s = window[area];
      Object.keys(s).filter((k) => k.startsWith('mantis_')).forEach((k) => s.removeItem(k));
    } catch { /* stockage bloqué : rien n'a pu être gardé */ }
  }
}

let panel = null;
function close() {
  if (panel) panel.remove();
  panel = null;
  document.documentElement.classList.remove('has-consent');
}

function decide(value) {
  store.set(KEY, JSON.stringify({ choice: value, at: Date.now() }));
  close();
  if (value === 'yes') { loadAnalytics(); return; }
  forgetVisitor();
  // L'outil déjà chargé ne s'arrête qu'avec la page.
  if (loaded) window.location.reload();
}

/** Affiche la question (pied de page, ou première visite). */
export function openAudienceChoice({ focus = true } = {}) {
  close();
  const t = T().consent;
  const current = choice();
  panel = h('section', { class: 'consent', role: 'region', 'aria-label': t.title, tabindex: '-1' },
    h('p', { class: 'consent__title' }, t.title),
    h('p', { class: 'consent__text' }, t.text, ' ', h('a', { href: `${hrefFor('confidentialite')}#traceurs` }, t.more)),
    current ? h('p', { class: 'consent__now' }, current === 'yes' ? t.nowYes : t.nowNo) : null,
    h('div', { class: 'consent__actions' },
      h('button', { type: 'button', class: 'btn btn--outline btn--sm', 'data-consent': 'no', onclick: () => decide('no') }, t.refuse),
      h('button', { type: 'button', class: 'btn btn--outline btn--sm', 'data-consent': 'yes', onclick: () => decide('yes') }, t.accept)));
  document.documentElement.classList.add('has-consent');
  document.body.append(panel);
  if (focus) panel.focus({ preventScroll: true });
}

/** Au démarrage du site : applique le choix, ou pose la question. */
export function startAudience() {
  if (!audienceConfigured()) return;
  const c = choice();
  if (c === 'yes') loadAnalytics();
  else if (c === null) { forgetVisitor(); openAudienceChoice({ focus: false }); }
}

/** Changement de langue : la question ouverte se réécrit. */
export function refreshAudienceChoice() { if (panel) openAudienceChoice({ focus: false }); }
