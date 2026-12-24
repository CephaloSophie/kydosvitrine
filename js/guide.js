/* Pages de règles : seul script, il pose le compte à rebours Android.
 * Sans lui, la date reste écrite en toutes lettres dans la page. */
import { createCountdown } from './ui/countdown.js';

for (const el of document.querySelectorAll('[data-countdown]')) {
  const [days, hours, minutes, seconds] = el.dataset.units.split(' ');
  const clock = createCountdown(el.dataset.countdown, { days, hours, minutes, seconds }, () => {
    el.querySelector('.launch__title').textContent = el.dataset.done;
  });
  if (clock) el.append(clock);
}
