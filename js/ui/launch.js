/* Panneau de lancement (héros et chapitre Capot) : où jouer dès maintenant,
 * et ce qui arrive. Un store avec `url` est disponible ; sans `url`, il est
 * à venir et `releaseDate` affiche le compte à rebours. */
import { h, icon } from '../dom.js';
import { T, site } from '../i18n.js';
import { createCountdown } from './countdown.js';

const logo = (platform) => h('span', { class: `launch__logo store__logo store__logo--${platform}`, 'aria-hidden': 'true' });

function heading(st, state, title, note) {
  return h('span', { class: 'launch__top' },
    logo(st.platform),
    h('span', { class: 'launch__txt' },
      h('span', { class: 'launch__state' }, h('i', { class: 'pulse-dot' }), state),
      h('b', { class: 'launch__title' }, title),
      note && h('small', { class: 'launch__note' }, note)));
}

function availableCard(st, L, wide) {
  const tx = L[st.platform];
  return h('a', { class: 'launch__card launch__card--now', href: st.url, target: '_blank', rel: 'noopener noreferrer' },
    heading(st, L.now, tx.title, tx.note),
    h('span', { class: 'launch__cta' }, tx.cta, icon('arrowR')),
    h('span', { class: 'sr-only' }, ` ${T().ui.external}`),
    // Sur ordinateur, on scanne le code pour installer directement sur le téléphone.
    wide && st.qr && h('span', { class: 'launch__qr', 'aria-hidden': 'true' },
      h('img', { src: st.qr, alt: '', width: 128, height: 128, loading: 'lazy' }), h('small', null, L.scan)));
}

function upcomingCard(st, L, destroyers) {
  const tx = L[st.platform];
  const top = heading(st, L.soon, tx.soonTitle);
  const clock = createCountdown(st.releaseDate, L.units, () => {
    top.querySelector('.launch__title').textContent = tx.done;
  });
  if (clock) destroyers.push(clock.destroy);
  return h('div', { class: 'launch__card launch__card--soon' }, top, clock);
}

/** `wide` : version large du chapitre Capot, avec le code à scanner. */
export function createLaunch({ wide = false } = {}) {
  const L = T().launch;
  const destroyers = [];
  const stores = [...site().stores].sort((a, b) => Boolean(b.url) - Boolean(a.url));
  const root = h('div', { class: ['launch', wide && 'launch--wide'] },
    stores.map((st) => (st.url ? availableCard(st, L, wide) : upcomingCard(st, L, destroyers))));
  root.destroy = () => destroyers.forEach((d) => d());
  return root;
}
