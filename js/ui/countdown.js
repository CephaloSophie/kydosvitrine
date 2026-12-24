/* Compte à rebours j : h : m : s, chiffres qui basculent comme des cartes.
 * `destroy` arrête la minuterie quand on quitte la page ou change de langue. */
import { h, reducedMotion } from '../dom.js';

const UNITS = ['days', 'hours', 'minutes', 'seconds'];

function split(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
    .map((n) => String(n).padStart(2, '0'));
}

/** `units` : { days, hours, minutes, seconds }. `onDone` est appelé à l'échéance.
 *  Renvoie null si la date est absente ou illisible. */
export function createCountdown(releaseDate, units, onDone = () => {}) {
  const target = Date.parse(releaseDate || '');
  if (!units || Number.isNaN(target)) return null;

  const groups = split(target - Date.now()).map((value, i) => {
    const digits = Array.from(value, (d) => h('span', { class: 'countdown__digit' }, h('b', null, d)));
    return {
      value, digits,
      el: h('span', { class: `countdown__unit countdown__unit--${UNITS[i]}` },
        h('span', { class: 'countdown__digits' }, digits), h('small', null, units[UNITS[i]]))
    };
  });
  // La date est écrite à côté : inutile de faire lire chaque seconde.
  const root = h('div', { class: 'countdown', 'aria-hidden': 'true' },
    groups.map((g, i) => [i > 0 && h('i', { class: 'countdown__sep' }, ':'), g.el]));

  function flip(cell, digit) {
    cell.querySelectorAll('.is-out').forEach((n) => n.remove());
    const old = cell.firstElementChild;
    const next = h('b', null, digit);
    if (reducedMotion()) { old.replaceWith(next); return; }
    old.className = 'is-out';
    old.addEventListener('animationend', () => old.remove(), { once: true });
    next.className = 'is-in';
    cell.append(next);
  }

  let timer = 0;
  function tick() {
    const left = target - Date.now();
    split(left).forEach((value, i) => {
      const g = groups[i];
      if (value === g.value) return;
      Array.from(value).forEach((d, k) => { if (d !== g.value[k]) flip(g.digits[k], d); });
      g.value = value;
    });
    if (left <= 0) { root.classList.add('is-done'); onDone(); return; }
    // Recalé sur l'horloge : aucune dérive, même après une mise en veille.
    timer = setTimeout(tick, (left % 1000) + 5);
  }
  tick();

  root.destroy = () => clearTimeout(timer);
  return root;
}
