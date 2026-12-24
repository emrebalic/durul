import { $, ikon, gunu, yerel } from './util.js';
import { d, kaydet, kayitHatasi, vakit } from './store.js';
import { eylem, ekran, durumlar, bildir, bildiriKurtar, uyanik, sesHazirla } from './ui.js';
import './ekran-gun.js';
import { sayacTik, miniYazi } from './ekran-alis.js';
import './ekran-beden.js';
import { karsila } from './ekran-defter.js';
import { nefesKur } from './nefes.js';
import { gokRengi } from './manzara.js';

const SEKME = [['bugun', 'Bugün'], ['aksam', 'Akşam'], ['uyku', 'Uyku'], ['aliskanlik', 'Alışkanlık'], ['odak', 'Odak'], ['beslenme', 'Beslenme'], ['ekran', 'Ekran'], ['defter', 'Defter'], ['rapor', 'Rapor']];
const kok = $('#ekran');
let acik = null, sonGun = gunu();

function hava() {
  document.documentElement.dataset.vakit = vakit();
  const sis = getComputedStyle(document.documentElement).getPropertyValue('--sis').trim();
  $('meta[name="theme-color"]').content = durumlar.sekme === 'bugun' ? gokRengi() : sis;
}
function mini() {
  const m = $('#mini'), y = miniYazi();
  m.hidden = !y || durumlar.sekme === 'odak';
  if (y && m.textContent !== y) m.textContent = y;
}
// Yeniden çizimde klavye odağını bulabilmek için öğenin adresi
function adres(ak) {
  if (!ak || !kok.contains(ak)) return null;
  if (ak.id) return '#' + CSS.escape(ak.id);
  if (!ak.dataset.act) return null;
  return `[data-act="${ak.dataset.act}"]` + ['id', 'gun', 'v', 'alan', 'n', 'dk'].filter(k => ak.dataset[k]).map(k => `[data-${k}="${CSS.escape(ak.dataset[k])}"]`).join('');
}
function ciz() {
  const s = durumlar.sekme, e = ekran[s], y = scrollY, iz = adres(document.activeElement);
  hava();
  if (acik === s && e.tazele) e.tazele(kok);
  else { ekran[acik]?.sok?.(); kok.innerHTML = e.html(); e.kur?.(kok); }
  if (acik === s) { scrollTo(0, y); if (iz) kok.querySelector(iz)?.focus({ preventScroll: true }); }
  acik = s; mini();
}
eylem._ciz = ciz;
eylem.git = el => {
  const to = el.dataset.to;
  if (!ekran[to]) return;
  durumlar.sekme = to; ciz(); scrollTo(0, 0);
  const n = $('#sekmeler'), sade = matchMedia('(prefers-reduced-motion: reduce)').matches;
  n.querySelectorAll('button').forEach(b => {
    if (b.dataset.to !== to) return b.removeAttribute('aria-current');
    b.setAttribute('aria-current', 'page');
    n.scrollTo({ left: b.offsetLeft - n.clientWidth / 2 + b.offsetWidth / 2, behavior: sade ? 'auto' : 'smooth' });
  });
  document.title = `${SEKME.find(x => x[0] === to)[1]} | Durul`;
};
eylem.oku = el => {
  document.getElementById(el.dataset.hedef).textContent = el.dataset.yazi;
  el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el));
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  if (el.dataset.act.startsWith('odak')) sesHazirla();
  eylem[el.dataset.act]?.(el);
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-act]')) { e.preventDefault(); eylem[e.target.dataset.act](e.target); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.dataset.form) eylem[f.dataset.form]?.(f, Object.fromEntries(new FormData(f))); else document.activeElement?.blur();
});
document.addEventListener('input', e => {
  const t = e.target, c = t.closest('[data-canli]');
  if (c) eylem[c.dataset.canli](Object.fromEntries(new FormData(c)));
  else if (t.dataset.yaz) eylem._yaz(t.dataset.yaz, t.value);
  else if ('konu' in t.dataset) eylem._konu(t.value);
  else if ('ara' in t.dataset) eylem._ara(t.value);
  else if ('defterara' in t.dataset) eylem._defterAra(t.value);
});
document.addEventListener('change', e => {
  if (e.target.id === 'yedekDosya' && e.target.files[0]) { eylem._yedekOku(e.target.files[0]); e.target.value = ''; }
});
// Akşam ve Ekran sekmelerinde yazı bitince işaretler ve grafik güncellensin
const canliSekme = () => ['aksam', 'ekran'].includes(durumlar.sekme);
// Boş yere dokununca odak ana bölümün kendisine geçer; bu, yazmanın bittiği anlamına gelir.
const icerde = x => x !== kok && kok.contains(x);
document.addEventListener('focusout', e => {
  if (!canliSekme() || icerde(e.relatedTarget) || !(e.target.dataset?.yaz || e.target.closest?.('[data-canli]'))) return;
  setTimeout(() => { if (canliSekme() && !icerde(document.activeElement)) ciz(); }, 60);
});
for (const id of ['#yaprak', '#nefes']) $(id).addEventListener('close', bildiriKurtar);
$('#yaprak').addEventListener('close', () => { if (!d.kuruldu) { d.kuruldu = gunu(); kaydet(); } });
$('#yaprak').addEventListener('click', e => { if (e.target === e.currentTarget && e.clientY < e.currentTarget.getBoundingClientRect().top) e.currentTarget.close(); });

const yaziyor = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
setInterval(() => {
  if (sayacTik()) { if (durumlar.sekme === 'odak') ciz(); else { mini(); bildir('Süre doldu.'); } }
  else if (d.sayac && !d.sayac.bitti) { if (durumlar.sekme === 'odak') ekran.odak.tik(); else mini(); }
}, 500);
function tazele() {
  if (document.visibilityState !== 'visible' || yaziyor()) return;
  if (gunu() !== sonGun) { sonGun = gunu(); eylem.git({ dataset: { to: 'bugun' } }); } else { sayacTik(); ciz(); }
}
document.addEventListener('visibilitychange', tazele);
setInterval(() => { if (durumlar.sekme === 'bugun' || gunu() !== sonGun) tazele(); }, 60e3);

kayitHatasi(() => bildir('Kayıt yazılamadı. Telefonda yer açıp yeniden dene.'));
$('#sekmeler').innerHTML = SEKME.map(([k, a]) => `<button data-act="git" data-to="${k}">${ikon[k]}<span>${a}</span></button>`).join('');
nefesKur(); sayacTik();
eylem.git({ dataset: { to: d.sayac ? 'odak' : 'bugun' } });
if (d.sayac && !d.sayac.dur && !d.sayac.bitti) uyanik(true);
if (!d.kuruldu) karsila();
navigator.storage?.persist?.();

// Çevrimdışı çalışma. Bilgisayardaki denemede yalnızca ?sw=1 ile açılır.
if ('serviceWorker' in navigator && (!yerel || new URLSearchParams(location.search).has('sw'))) {
  const vardi = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi) bildir('Uygulama güncellendi. Yenisi bir sonraki açılışta gelir.'); });
}
