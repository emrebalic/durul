// Beslenme ve Ekran
import { $, esc, gunu, sonGunler, simdiDk, sure, saat, uid, binlik, ort, gunAdi, saatYaz } from './util.js';
import { d, gun, bak, kaydet, kaloriTop, uykuPlani, yatisHedefi, an } from './store.js';
import { eylem, ekran, ciz, yaprak, yaprakKapat, bildir } from './ui.js';
import { cubuk, cizgi } from './grafik.js';
import { YIYECEK } from './yiyecek.js';

const OGUN = { kahvalti: 'Kahvaltı', ogle: 'Öğle', aksam: 'Akşam', ara: 'Ara öğün' };
let ogunSec = null;
const varsayilan = () => { const s = simdiDk(), k = uykuPlani().bu.kalk; return s < k + 120 ? 'kahvalti' : s < 17 * 60 ? 'ogle' : s < 22 * 60 ? 'aksam' : 'ara'; };

ekran.beslenme = {
  html() {
    const b = gunu(), g = bak(b), l = g.ogun || [], t = kaloriTop(b), h = d.ayar.kalori, bilinmeyen = l.filter(o => o.kcal == null).length;
    const yazan = Object.keys(d.gunler).filter(k => d.gunler[k].ogun?.length).length;
    const kilo = Object.keys(d.gunler).sort().filter(k => d.gunler[k].kilo).map(k => [k, d.gunler[k].kilo]);
    const ogunler = Object.entries(OGUN).map(([k, ad]) => {
      const o = l.filter(x => x.ne === k);
      return o.length ? `<section class="bolum"><h2>${ad}</h2><ul class="satirlar">${o.map(x => `<li><span class="genis">${esc(x.ad)}</span><span class="deger">${x.kcal == null ? '' : binlik(x.kcal)}</span><button class="sil" data-act="ogunSil" data-id="${x.id}" aria-label="${esc(x.ad)} kaydını sil">×</button></li>`).join('')}</ul></section>` : '';
    }).join('');
    const damla = i => `<button aria-pressed="${i < (g.su || 0)}" data-act="su" data-n="${i + 1}" aria-label="${i + 1} bardak"><svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 2.500C8 9 4 13.500 4 19a8 8 0 0 0 16 0c0-5.500-4-10-8-16.500z"/></svg></button>`;
    return `<header class="bas"><h1>Beslenme</h1><p>${h ? 'Hedef bir çizgi, bir duvar değil.' : yazan < 7 ? 'İlk hafta hedef yok. Yalnızca ne yediğini yaz, gerisi sonra.' : 'Bir haftadır yazıyorsun. İstersen artık bir hedef koyabilirsin.'}</p></header>
      <section class="bolum"><p class="buyuk">${binlik(t)} kcal</p>
        ${h ? `<div class="terazi" role="img" aria-label="Hedefin yüzde ${Math.round(t / h * 100)} kadarı"><i style="width:${Math.min(100, t / h * 100)}%"></i></div><p class="kucuk" style="margin-top:8px">${t <= h ? `${binlik(h)} hedefine ${binlik(h - t)} var.` : `${binlik(h)} hedefinin ${binlik(t - h)} üstünde. Yarın yeniden başlarsın.`}</p>` : ''}
        ${bilinmeyen ? `<p class="kucuk" style="margin-top:4px">${bilinmeyen} kaydın kalorisi yazılmadı.</p>` : ''}
        <div class="dugmeler"><button class="dugme" data-act="ogunEkle">Öğün ekle</button></div></section>
      ${ogunler}
      <section class="bolum"><div class="bolum-bas"><h2>Su</h2><span class="kucuk">${g.su || 0} bardak</span></div><div class="damlalar">${Array.from({ length: Math.max(8, (g.su || 0) + (g.su >= 8 ? 1 : 0)) }, (_, i) => damla(i)).join('')}</div></section>
      <section class="bolum"><h2>Son yedi gün</h2>${cubuk({ gunler: sonGunler(7), deger: k => kaloriTop(k) || null, yaz: v => binlik(v) + ' kcal', hedef: h, hedefYazi: h ? 'hedef' : '' })}</section>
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

// --- Ekran ve dizi ---
const ds = { soz: 2, dk: 45 };
const bitisi = (n, m) => simdiDk() + n * m;
ekran.ekran = {
  html() {
    const b = gunu(), e = bak(b).ekran, h = d.ayar.ekranHedef, l7 = sonGunler(7).map(k => bak(k).ekran).filter(x => x != null), z = d.dizi;
    const gecmis = sonGunler(14).flatMap(k => (bak(k).dizi || []).map(x => [k, x])).reverse().slice(0, 6);
    return `<header class="bas"><h1>Ekran</h1><p>${e == null ? 'Bugünün toplamını akşam kapanışında yazacaksın.' : e <= h ? `Bugün ${sure(e)}. Hedefinin içindesin.` : `Bugün ${sure(e)}. Yazman bile farkında olmaktır.`}</p></header>
      <section class="bolum"><h2>Dizi seansı</h2>${z ? diziAcik(z) : diziKur()}</section>
      <section class="simdi"><h2>Elin telefona mı gidiyor?</h2><p>Kaydırmaya başlamadan önce üç dakika bekle. İstek yükselir, kırılır, geçer.</p><button class="dugme" data-act="dalga">Dalga geçsin</button></section>
      <section class="bolum"><div class="bolum-bas"><h2>Son on dört gün</h2><button class="metin-dugme" data-act="ekranYaz">Bugünü yaz</button></div>${l7.length ? `<p class="kucuk">7 günde ortalama ${sure(ort(l7))}</p>` : ''}${cubuk({ gunler: sonGunler(14), deger: k => bak(k).ekran ?? null, yaz: sure, hedef: h, hedefYazi: `hedef ${sure(h)}` })}<button class="metin-dugme" data-act="ekranHedef">Hedefi değiştir</button></section>
      ${gecmis.length ? `<section class="bolum"><h2>Son seanslar</h2><ul class="satirlar">${gecmis.map(([k, x]) => `<li><span class="genis">${gunAdi(k)}</span><span class="deger">${x.izlenen} bölüm, sözün ${x.soz}</span></li>`).join('')}</ul></section>` : ''}`;
  }
};
function diziKur() {
  const s = bitisi(ds.soz, ds.dk), y = yatisHedefi(), gec = s > y - 60;
  const kac = (alan, l) => l.map(n => `<button aria-pressed="${ds[alan] === n}" data-act="diziSec" data-alan="${alan}" data-v="${n}">${n}</button>`).join('');
  return `<p class="kucuk">Başlamadan karar ver, bölüm bitince karar vermek zor.</p>
    <p class="etiket" id="et-b" style="margin-top:16px">Kaç bölüm?</p><div class="secim" role="group" aria-labelledby="et-b">${kac('soz', [1, 2, 3, 4])}</div>
    <p class="etiket" id="et-d" style="margin-top:16px">Bir bölüm kaç dakika?</p><div class="secim" role="group" aria-labelledby="et-d">${kac('dk', [25, 45, 60, 120])}</div>
    <p style="margin-top:16px">${saat(s)} gibi biter. ${gec ? `Yatış hedefin ${saat(y)}, araya kapanış sığmıyor.` : `Yatış hedefin ${saat(y)}, vaktin var.`}</p>
    <div class="dugmeler"><button class="dugme" data-act="diziBasla">${ds.soz} bölüm, sonra kapatıyorum</button></div>`;
}
function diziAcik(z) {
  const bitti = z.izlenen >= z.soz;
  return `<p class="buyuk">${z.izlenen} / ${z.soz} bölüm</p><p class="kucuk" style="margin-top:6px">${bitti ? 'Kendine verdiğin söz bu kadardı. İstersen burada kapat.' : `${saatYaz(new Date(z.bas))} gibi başladın. Her bölümün sonunda buraya dön.`}</p>
    <div class="dugmeler">${bitti ? '<button class="dugme" data-act="diziBitir">Kapattım</button><button class="dugme hafif" data-act="diziUzat">Bir bölüm daha</button>' : '<button class="dugme hafif" data-act="diziBitir">Erken kapattım</button><button class="dugme" data-act="diziBolum">Bir bölüm bitti</button>'}</div>`;
}
eylem.diziSec = el => { ds[el.dataset.alan] = +el.dataset.v; ciz(); };
eylem.diziBasla = () => { d.dizi = { soz: ds.soz, ilk: ds.soz, dk: ds.dk, izlenen: 0, bas: an() }; kaydet(); ciz(); bildir('İyi seyirler. Bölüm bitince görüşürüz.'); };
eylem.diziBolum = () => { d.dizi.izlenen++; kaydet(); ciz(); };
eylem.diziBitir = () => {
  const z = d.dizi, g = gun(gunu(new Date(z.bas)));
  (g.dizi ??= []).push({ soz: z.ilk, izlenen: z.izlenen, dk: z.dk }); d.dizi = null; kaydet(); ciz();
  bildir(z.izlenen <= z.ilk ? 'Sözünü tuttun. Güzel.' : 'Kapattın ya, önemli olan bu.');
};
eylem.diziUzat = () => {
  yaprak('Bir nefeslik ara', `<p>Bir bölüm daha izlersen ${saat(bitisi(1, d.dizi.dk))} olur. Yatış hedefin ${saat(yatisHedefi())}.</p><p class="kucuk" style="margin-top:10px">Bunu gerçekten istiyor musun, yoksa sadece sıradaki bölüm mü başladı?</p><div class="dugmeler"><button class="dugme" data-act="diziBitirYaprak">Kapatıyorum</button><button class="dugme hafif sayi" data-act="diziUzatOnay" id="uzat" disabled>Bekle (15)</button></div>`);
  let n = 15;
  const t = setInterval(() => {
    const u = $('#uzat'); if (!u) return clearInterval(t);
    if (--n > 0) u.textContent = `Bekle (${n})`; else { u.disabled = false; u.textContent = 'Bilerek devam'; clearInterval(t); }
  }, 1000);
};
eylem.diziBitirYaprak = () => { yaprakKapat(); eylem.diziBitir(); };
eylem.diziUzatOnay = () => { d.dizi.soz++; kaydet(); yaprakKapat(); ciz(); };
const ikiSayi = (v, f, ek) => `<form data-form="${f}"><div class="ikili"><div class="alan"><label for="sa1">Saat</label><input id="sa1" name="sa" inputmode="numeric" maxlength="2" value="${v == null ? '' : Math.floor(v / 60)}" placeholder="0"></div><div class="alan"><label for="dk1">Dakika</label><input id="dk1" name="dk" inputmode="numeric" maxlength="2" value="${v == null ? '' : v % 60}" placeholder="0"></div></div><p class="kucuk" style="margin-top:12px">${ek}</p><div class="dugmeler"><button class="dugme">Kaydet</button></div></form>`;
eylem.ekranYaz = () => yaprak('Bugünkü ekran süren', ikiSayi(bak(gunu()).ekran, 'ekranKaydet', 'iPhone’da Ayarlar, Ekran Süresi yolundan bakabilirsin.'));
eylem.ekranKaydet = (f, v) => { eylem.ekranSure(v); yaprakKapat(); ciz(); };
eylem.ekranHedef = () => yaprak('Günlük ekran hedefi', ikiSayi(d.ayar.ekranHedef, 'ekranHedefYaz', 'Şu anki ortalamandan yarım saat az, iyi bir ilk hedeftir.'));
eylem.ekranHedefYaz = (f, v) => { const m = (parseInt(v.sa, 10) || 0) * 60 + (parseInt(v.dk, 10) || 0); if (m < 15 || m > 1440) return bildir('15 dakika ile 24 saat arasında bir süre yaz.'); d.ayar.ekranHedef = m; kaydet(); yaprakKapat(); ciz(); };
