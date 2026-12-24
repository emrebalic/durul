// Tam ekran nefes: hem meditasyon hem "dalga geçsin" için
import { $, sayac, esc, sure } from './util.js';
import { d, gun, kaydet } from './store.js';
import { eylem, uyanik, can, sesHazirla, ciz, bildir, bildiriKurtar } from './ui.js';
import { DALGA } from './dusunceler.js';

let z = null;
const pencere = () => $('#nefes');
export function nefesAc({ dk, tur, soz }) {
  sesHazirla(); uyanik(true); bildiriKurtar();
  const p = pencere(), bas = Date.now(), son = bas + dk * 60e3;
  p.setAttribute('aria-label', tur === 'dalga' ? 'Dalga geçsin' : 'Meditasyon');
  p.innerHTML = `<p class="soz">${esc(soz)}</p><div class="halkalar"><i style="--b:.72"></i><i style="--b:.86"></i><i style="--b:1"></i><strong aria-live="off">Yerleş</strong></div>
    <p class="sayi buyuk" id="nefesSure">${sayac(dk * 60e3)}</p><button class="metin-dugme" data-act="nefesBitir" style="color:var(--murekkep);padding:0 24px;margin-top:8px">Burada bitir</button>`;
  p.showModal();
  clearInterval(z?.id);
  const h = $('.halkalar', p), y = $('strong', h), s = $('#nefesSure', p), sz = $('.soz', p);
  z = { bas, dk, tur };
  const adim = () => {
    const an = Date.now(), g = an - bas - 2500;
    s.textContent = sayac(Math.max(0, son - an) + 900);
    if (an >= son) return bitir(true);
    if (g < 0) return;
    const al = g % 10000 < 4000; // 4 al, 6 ver
    if (al !== h.classList.contains('al') || y.textContent === 'Yerleş') {
      h.querySelectorAll('i').forEach(i => { i.style.transitionDuration = al ? '4s' : '6s'; });
      h.classList.toggle('al', al); y.textContent = al ? 'Nefes al' : 'Nefes ver';
    }
    if (tur === 'dalga') { const t = DALGA[Math.min(DALGA.length - 1, Math.floor((an - bas) / (dk * 60e3) * DALGA.length))]; if (sz.textContent !== t) sz.textContent = t; }
  };
  z.id = setInterval(adim, 200);
}
function bitir(tamam) {
  if (!z) return;
  const { bas, dk, tur, id } = z; clearInterval(id); z = null; uyanik(!!d.sayac && !d.sayac.bitti && !d.sayac.dur);
  const gecen = Math.min(dk, Math.round((Date.now() - bas) / 60e3));
  if (pencere().open) pencere().close();
  if (tamam) can();
  if (tur === 'dalga') {
    if (tamam || gecen >= 1) { const g = gun(); g.dalga = (g.dalga || 0) + 1; bildir(tamam ? 'Dalga geçti. Kıyıdasın.' : 'Biraz da olsa bekledin. Bu da sayılır.'); }
  } else if (tamam || gecen >= 1) {
    const e = tamam ? dk : gecen, g = gun(); g.med = (g.med || 0) + e; bildir(`${sure(e)} meditasyon kaydedildi.`);
  }
  kaydet(); ciz();
}
eylem.nefesBitir = () => bitir(false);
export const nefesKur = () => pencere().addEventListener('close', () => { if (z) bitir(false); });
eylem.dalga = () => nefesAc({ dk: 3, tur: 'dalga', soz: DALGA[0] });
eylem.meditasyon = el => nefesAc({ dk: +el.dataset.dk, tur: 'med', soz: 'Bulanık suyu kim durultabilir? Bırak dursun.' });
