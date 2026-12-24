// Eylem kaydı, yaprak, bildiri, ses ve ekranı açık tutma
import { $, ikon, esc } from './util.js';
export const eylem = {};
export const ekran = {};
export const durumlar = { sekme: 'bugun' };
export const ciz = () => eylem._ciz?.();

const y = () => $('#yaprak');
export function yaprak(baslik, govde) {
  bildiriKurtar();
  const k = y();
  k.innerHTML = `<div class="yaprak-bas"><h2>${esc(baslik)}</h2><button class="ikon-dugme" data-act="kapat" aria-label="Kapat">${ikon.kapat}</button></div>${govde}`;
  k.setAttribute('aria-label', baslik);
  if (!k.open) k.showModal();
  k.scrollTop = 0;
}
export const yaprakKapat = () => y().open && y().close();
eylem.kapat = yaprakKapat;

let bz;
export function bildir(m) {
  const b = $('#bildiri');
  // Açık pencere varsa bildiri onun üstünde görünsün
  const ust = document.querySelector('dialog[open]') || document.body;
  if (b.parentNode !== ust) ust.append(b);
  b.textContent = m; void b.offsetWidth; b.classList.add('acik');
  clearTimeout(bz); bz = setTimeout(() => b.classList.remove('acik'), 3200);
}
// Pencere içeriği yenilenirken veya kapanırken bildiri kaybolmasın
export const bildiriKurtar = () => { const b = $('#bildiri'); if (b && b.parentNode !== document.body) document.body.append(b); };

let ses;
export function sesHazirla() { try { ses ??= new (window.AudioContext || window.webkitAudioContext)(); if (ses.state !== 'running') ses.resume(); } catch {} }
export function can() {
  if (!ses) return;
  const t = ses.currentTime;
  [[396, 0], [594, .05], [792, .5]].forEach(([f, g]) => {
    const o = ses.createOscillator(), k = ses.createGain();
    o.frequency.value = f; o.connect(k); k.connect(ses.destination);
    k.gain.setValueAtTime(0.0001, t + g); k.gain.exponentialRampToValueAtTime(.2, t + g + .03); k.gain.exponentialRampToValueAtTime(.0001, t + g + 3.2);
    o.start(t + g); o.stop(t + g + 3.3);
  });
}

let kilit, istek = false;
export async function uyanik(ac) {
  istek = ac;
  try {
    if (ac && !kilit && document.visibilityState === 'visible') { kilit = await navigator.wakeLock?.request('screen'); kilit?.addEventListener('release', () => { kilit = null; }); if (!istek) uyanik(false); }
    else if (!ac && kilit) { const k = kilit; kilit = null; await k.release(); }
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && istek) uyanik(true); });
