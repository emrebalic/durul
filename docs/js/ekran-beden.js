// Beslenme ve Ekran
import { $, esc, gunu, hafta, sonGunler, simdiDk, sure, uid, binlik, ort, gunAdi, kisaGun } from './util.js';
import { d, gun, bak, kaydet, kaloriTop, uykuPlani } from './store.js';
import { eylem, ekran, ciz, yaprak, yaprakKapat, bildir } from './ui.js';
import { cubuk, cizgi } from './grafik.js';
import { YIYECEK } from './yiyecek.js';

const OGUN = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
let ogunSec = null;
const varsayilan = () => { const s = simdiDk(), k = uykuPlani().bu.kalk; return s < k + 120 ? 'kahvalti' : s < 17 * 60 ? 'ogle' : s < 22 * 60 ? 'aksam' : 'ara'; };

// Abur cubur: günde tek soru. abur 'yok' ya da 'var', aburNe isteğe bağlı ayrıntı.
const ABUR = { tatli: 'Çikolata, tatlı', cips: 'Cips', hamur: 'Hamur işi', fast: 'Fast food', icecek: 'Şekerli içecek' };
export const aburYazi = g => g.abur === 'yok' ? 'abur cubur yok' : g.abur ? 'abur cubur var' : '';
export const aburSecimi = k => {
  const g = bak(k), b = (v, a) => `<button aria-pressed="${g.abur === v}" data-act="aburSec" data-gun="${k}" data-v="${v}">${a}</button>`;
  return `<div class="secim">${b('yok', 'Yemedim')}${b('var', 'Yedim')}</div>${g.abur === 'var' ? `<p class="etiket" id="et-ab" style="margin-top:16px">Ne vardı? (istersen)</p><div class="secim" role="group" aria-labelledby="et-ab">${Object.entries(ABUR).map(([n, a]) => `<button aria-pressed="${!!g.aburNe?.includes(n)}" data-act="aburNe" data-gun="${k}" data-v="${n}">${a}</button>`).join('')}</div>` : ''}`;
};
function aburYaz(k, v) { const g = gun(k); if (v) g.abur = v; else delete g.abur; if (v !== 'var') delete g.aburNe; kaydet(); ciz(); }
eylem.aburSec = el => {
  const { gun: k, v } = el.dataset, ayni = bak(k).abur === v; aburYaz(k, ayni ? null : v);
  if (!ayni) bildir(v === 'yok' ? 'Güzel. Bedenin bunu fark eder.' : 'Yazdığın için sağ ol. Bir atıştırma günü bozmaz.');
};
eylem.aburNe = el => { const g = gun(el.dataset.gun), l = g.aburNe || [], v = el.dataset.v; g.aburNe = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; kaydet(); ciz(); };
eylem.aburGun = el => { const k = el.dataset.gun, s = bak(k).abur; aburYaz(k, s === 'yok' ? 'var' : s ? null : 'yok'); };
function aburBolumu(b) {
  const s30 = sonGunler(30).map(k => bak(k).abur).filter(Boolean), yok = s30.filter(x => x === 'yok').length;
  return `<section class="bolum"><h2>Bugün abur cubur yedin mi?</h2><div>${aburSecimi(b)}</div>
    <div class="gunluk-iz" style="margin-top:18px">${hafta(b).map(k => { const s = bak(k).abur; return `<button ${k > b ? 'disabled' : ''} class="${s === 'yok' ? 'oldu' : s ? 'olmadi' : ''} ${k === b ? 'bugun' : ''}" data-act="aburGun" data-gun="${k}" aria-label="${gunAdi(k)}: ${s === 'yok' ? 'yemedin' : s ? 'yedin' : 'boş'}"><i></i>${kisaGun(k)}</button>`; }).join('')}</div>
    <p class="kucuk" style="margin-top:8px">${yok ? `Son 30 günde yazdığın ${s30.length} günün ${yok} tanesinde yemedin.` : s30.length ? `Son 30 günde ${s30.length} gün yazdın. Görmek de bir adım.` : 'Dolu halka yemediğin gün, kesik halka yediğin gün.'}</p></section>`;
}

ekran.beslenme = {
  html() {
    const b = gunu(), g = bak(b), l = g.ogun || [], t = kaloriTop(b), h = d.ayar.kalori, bilinmeyen = l.filter(o => o.kcal == null).length;
    const yazan = Object.keys(d.gunler).some(k => d.gunler[k].ogun?.length);
    const kilo = Object.keys(d.gunler).sort().filter(k => d.gunler[k].kilo).map(k => [k, d.gunler[k].kilo]);
    const ogunler = Object.entries(OGUN).map(([k, ad]) => {
      const o = l.filter(x => x.ne === k);
      return o.length ? `<section class="bolum"><h2>${ad}</h2><ul class="satirlar">${o.map(x => `<li><span class="genis">${esc(x.ad)}</span><span class="deger">${x.kcal == null ? '' : binlik(x.kcal)}</span><button class="sil" data-act="ogunSil" data-id="${x.id}" aria-label="${esc(x.ad)} kaydını sil">×</button></li>`).join('')}</ul></section>` : '';
    }).join('');
    const damla = i => `<button aria-pressed="${i < (g.su || 0)}" data-act="su" data-n="${i + 1}" aria-label="${i + 1} bardak"><svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 2.500C8 9 4 13.500 4 19a8 8 0 0 0 16 0c0-5.500-4-10-8-16.500z"/></svg></button>`;
    return `<header class="bas"><h1>Beslenme</h1><p>${h ? 'Hedef bir çizgi, bir duvar değil.' : 'Günde tek soru yeter. İstersen yediklerini de yaz.'}</p></header>
      ${aburBolumu(b)}
      <section class="bolum"><h2>Yediklerin</h2>${l.length ? `<p class="buyuk">${binlik(t)} kcal</p>` : '<p class="kucuk">Yazmak zorunda değilsin. Yazarsan kalorisi de toplanır.</p>'}
        ${h ? `<div class="terazi" role="img" aria-label="Hedefin yüzde ${Math.round(t / h * 100)} kadarı"><i style="width:${Math.min(100, t / h * 100)}%"></i></div><p class="kucuk" style="margin-top:8px">${t <= h ? `${binlik(h)} hedefine ${binlik(h - t)} var.` : `${binlik(h)} hedefinin ${binlik(t - h)} üstünde. Yarın yeniden başlarsın.`}</p>` : ''}
        ${bilinmeyen ? `<p class="kucuk" style="margin-top:4px">${bilinmeyen} kaydın kalorisi yazılmadı.</p>` : ''}
        <div class="dugmeler"><button class="dugme" data-act="ogunEkle">Öğün ekle</button></div></section>
      ${ogunler}
      ${d.ayar.su ? `<section class="bolum"><div class="bolum-bas"><h2>Su</h2><span class="kucuk">${g.su || 0} bardak</span></div><div class="damlalar">${Array.from({ length: Math.max(8, (g.su || 0) + (g.su >= 8 ? 1 : 0)) }, (_, i) => damla(i)).join('')}</div></section>` : ''}
      ${yazan ? `<section class="bolum"><h2>Son yedi günün kalorisi</h2>${cubuk({ gunler: sonGunler(7), deger: k => kaloriTop(k) || null, yaz: v => binlik(v) + ' kcal', hedef: h, hedefYazi: h ? 'hedef' : '' })}</section>` : ''}
      <section class="bolum"><div class="bolum-bas"><h2>Kilo</h2><button class="metin-dugme" data-act="kiloEkle">Yaz</button></div>${kilo.length > 1 ? cizgi(kilo.slice(-16), 'kg') : ''}<p class="kucuk">${kilo.length === 1 ? `${kilo[0][1].toLocaleString('tr-TR')} kg, ${gunAdi(kilo[0][0])}. İkinci kayıttan sonra çizgi başlar.` : kilo.length ? 'Günlük iniş çıkış normaldir, çizginin yönüne bak.' : 'Haftada bir, aynı saatte tartılmak yeter.'}</p></section>
      <section class="bolum"><button class="metin-dugme" data-act="kaloriAyar">${h ? 'Kalori hedefini değiştir' : 'Kalori hedefi koy'}</button><p class="kucuk">Listedeki kaloriler yaklaşıktır.</p></section>`;
  }
};
const sade = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const yemekler = () => { const kendi = [...d.yemek].sort((a, b) => b.n - a.n), ad = new Set(kendi.map(y => y.ad)); return [...kendi.map(y => [y.ad, y.kcal]), ...YIYECEK.filter(y => !ad.has(y[0]))]; };
const liste = q => {
  const s = sade(q.trim());
  return yemekler().filter(y => !s || sade(y[0]).includes(s)).slice(0, s ? 30 : 14)
    .map(y => `<li><button class="satir-dugme" data-act="hazirEkle" data-ad="${esc(y[0])}" data-kcal="${y[1] ?? ''}"><span>${esc(y[0])}</span><span class="deger">${y[1] == null ? '' : binlik(y[1])}</span></button></li>`).join('')
    || '<li><span class="kucuk">Listede yok. Ekle düğmesiyle kendin yazabilirsin.</span></li>';
};
eylem.ogunEkle = () => {
  ogunSec = varsayilan();
  yaprak('Öğün ekle', `<div class="secim" role="group" aria-label="Öğün">${Object.entries(OGUN).map(([k, a]) => `<button aria-pressed="${k === ogunSec}" data-act="ogunSec" data-v="${k}">${a}</button>`).join('')}</div>
    <form data-form="ogunYaz" style="margin-top:16px"><div style="display:grid;grid-template-columns:1fr 104px;gap:10px"><div><label for="oa">Ne yedin?</label><input id="oa" name="ad" data-ara required maxlength="80" autocomplete="off" placeholder="Ara ya da yaz"></div><div><label for="ok">kcal</label><input id="ok" name="kcal" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="boş olur"></div></div><div class="dugmeler" style="margin-top:12px"><button class="dugme">Ekle</button></div></form>
    <h3 style="margin-top:22px">Hızlı ekle</h3><ul class="satirlar" id="yemekListe">${liste('')}</ul>`);
};
eylem._ara = q => { $('#yemekListe').innerHTML = liste(q); };
eylem.ogunSec = el => { ogunSec = el.dataset.v; el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el)); };
function ogunKaydet(ad, kcal) {
  (gun().ogun ??= []).push({ id: uid(), ne: ogunSec, ad, kcal });
  const y = d.yemek.find(x => x.ad === ad);
  if (y) { y.n++; if (kcal != null) y.kcal = kcal; } else d.yemek.push({ ad, kcal, n: 1 });
  kaydet(); ciz(); bildir(`${ad} eklendi.`);
}
eylem.hazirEkle = el => ogunKaydet(el.dataset.ad, el.dataset.kcal === '' ? null : +el.dataset.kcal);
eylem.ogunYaz = (f, v) => { const ad = v.ad.trim(); if (!ad) return; const n = parseInt(v.kcal, 10); ogunKaydet(ad, Number.isFinite(n) ? n : null); f.reset(); eylem._ara(''); };
eylem.ogunSil = el => { const g = gun(); g.ogun = g.ogun.filter(o => o.id !== el.dataset.id); kaydet(); ciz(); };
eylem.su = el => { const g = gun(), n = +el.dataset.n; g.su = g.su === n ? n - 1 : n; kaydet(); ciz(); };
eylem.kiloEkle = () => yaprak('Kilo', `<form data-form="kiloYaz"><div class="alan"><label for="kk">Bugünkü kilon (kg)</label><input id="kk" name="kilo" required inputmode="decimal" maxlength="6" autocomplete="off" value="${bak(gunu()).kilo?.toLocaleString('tr-TR') ?? ''}"></div><div class="dugmeler"><button class="dugme">Kaydet</button></div></form>`);
eylem.kiloYaz = (f, v) => { const n = parseFloat(v.kilo.replace(',', '.')); if (!(n > 25 && n < 350)) return bildir('Kiloyu 72,5 gibi yaz.'); gun().kilo = Math.round(n * 10) / 10; kaydet(); yaprakKapat(); ciz(); };
eylem.kaloriAyar = () => yaprak('Kalori hedefi', `<form data-form="kaloriYaz"><div class="alan"><label for="kh">Günlük hedef (kcal)</label><input id="kh" name="k" inputmode="numeric" maxlength="5" autocomplete="off" value="${d.ayar.kalori ?? ''}" placeholder="İstemiyorsan boş bırak"></div><p class="kucuk" style="margin-top:12px">Önce bir hafta yazıp ortalamanı gör. Ortalamanın biraz altı, sert bir diyetten daha uzun sürer. Emin değilsen bir diyetisyene danış.</p><div class="dugmeler"><button class="dugme">Kaydet</button></div></form>`);
eylem.kaloriYaz = (f, v) => {
  const n = parseInt(v.k.replace(/\D/g, ''), 10);
  if (v.k.trim() && !(n > 0)) return bildir('Hedefi yalnızca rakamla yaz.');
  if (n < 1200) return bildir('Bu hedef çok düşük. 1.200 altını ancak bir uzmanla konuşarak uygula.');
  d.ayar.kalori = v.k.trim() ? n : null; kaydet(); yaprakKapat(); ciz();
};

// --- Ekran ---
export const ekranGir = e => `<form class="ikili" data-canli="ekranSure"><div class="alan"><label for="es">Saat</label><input id="es" name="sa" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" value="${e != null ? Math.floor(e / 60) : ''}" placeholder="0"></div><div class="alan"><label for="ed">Dakika</label><input id="ed" name="dk" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" value="${e != null ? e % 60 : ''}" placeholder="0"></div></form>`;
ekran.ekran = {
  html() {
    const b = gunu(), e = bak(b).ekran, h = d.ayar.ekranHedef, l7 = sonGunler(7).map(k => bak(k).ekran).filter(x => x != null);
    return `<header class="bas"><h1>Ekran</h1><p>${e == null ? 'Gün sonunda tek bir sayı yaz, yeter.' : e <= h ? `Bugün ${sure(e)}. Hedefinin içindesin.` : `Bugün ${sure(e)}. Yazman bile farkında olmaktır.`}</p></header>
      <section class="bolum"><h2>Bugünkü ekran süren</h2>${ekranGir(e)}<p class="kucuk" style="margin-top:10px">iPhone’da Ayarlar, Ekran Süresi yolundan bakabilirsin. Yazdığın an kaydedilir.</p></section>
      <section class="simdi"><h2>Elin telefona mı gidiyor?</h2><p>Kaydırmaya başlamadan önce üç dakika bekle. İstek yükselir, kırılır, geçer.</p><button class="dugme" data-act="dalga">Dalga geçsin</button></section>
      <section class="bolum"><h2>Son on dört gün</h2>${l7.length ? `<p class="kucuk">7 günde ortalama ${sure(ort(l7))}</p>` : ''}${cubuk({ gunler: sonGunler(14), deger: k => bak(k).ekran ?? null, yaz: sure, hedef: h, hedefYazi: `hedef ${sure(h)}` })}<button class="metin-dugme" data-act="ekranHedef">Hedefi değiştir</button></section>`;
  }
};
const ikiSayi = (v, f, ek) => `<form data-form="${f}"><div class="ikili"><div class="alan"><label for="sa1">Saat</label><input id="sa1" name="sa" inputmode="numeric" maxlength="2" value="${v == null ? '' : Math.floor(v / 60)}" placeholder="0"></div><div class="alan"><label for="dk1">Dakika</label><input id="dk1" name="dk" inputmode="numeric" maxlength="2" value="${v == null ? '' : v % 60}" placeholder="0"></div></div><p class="kucuk" style="margin-top:12px">${ek}</p><div class="dugmeler"><button class="dugme">Kaydet</button></div></form>`;
eylem.ekranHedef = () => yaprak('Günlük ekran hedefi', ikiSayi(d.ayar.ekranHedef, 'ekranHedefYaz', 'Şu anki ortalamandan yarım saat az, iyi bir ilk hedeftir.'));
eylem.ekranHedefYaz = (f, v) => { const m = (parseInt(v.sa, 10) || 0) * 60 + (parseInt(v.dk, 10) || 0); if (m < 15 || m > 1440) return bildir('15 dakika ile 24 saat arasında bir süre yaz.'); d.ayar.ekranHedef = m; kaydet(); yaprakKapat(); ciz(); };
