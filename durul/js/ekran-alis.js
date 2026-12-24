// Alışkanlık ve Odak
import { $, esc, ikon, gunu, hafta, kisaGun, gunAdi, sonGunler, sure, sayac, uid, simdi, saatYaz, kaydir, gunFarki, tarih, AY } from './util.js';
import { d, gun, bak, kaydet, kazan, birak, isaretle, durum, gosterAd, odakDk, odakYaz, an } from './store.js';
import { eylem, ekran, ciz, yaprak, yaprakKapat, bildir, can, sesHazirla, uyanik, durumlar } from './ui.js';
import { gol, cubuk } from './grafik.js';
import { birakSatiri } from './ekran-gun.js';

let secili = null;
const tuttuMu = (a, k) => durum(a.id, k) === true;
ekran.aliskanlik = {
  html() {
    const b = gunu(), hf = hafta(b), kz = kazan(), br = birak(), hepsi = [...kz, ...br];
    const sec = hf.includes(secili) ? secili : b, yap = hepsi.filter(a => tuttuMu(a, sec));
    const say = (a, n) => sonGunler(n).filter(k => tuttuMu(a, k)).length;
    const iz = a => `<div class="gunluk-iz">${hf.map(k => { const s = durum(a.id, k), gl = k > b; return `<button ${gl ? 'disabled' : ''} class="${s === true ? 'oldu' : s ? 'olmadi' : ''} ${k === b ? 'bugun' : ''}" data-act="alisGun" data-id="${a.id}" data-gun="${k}" aria-label="${esc(gosterAd(a))}, ${gunAdi(k)}: ${s === true ? 'oldu' : s ? 'olmadı' : 'boş'}"><i></i>${kisaGun(k)}</button>`; }).join('')}</div>`;
    const satir = a => `<div class="alis"><div class="alis-bas"><div><h3>${esc(gosterAd(a))}</h3><p class="kucuk">Son 30 günde ${say(a, 30)} gün</p></div><button class="metin-dugme" data-act="alisDuzenle" data-id="${a.id}" aria-label="${esc(gosterAd(a))} alışkanlığını düzenle">Düzenle</button></div>${iz(a)}</div>`;
    return `<header class="bas"><h1>Bu haftanın suyu</h1><p>Her gün bir damla, her alışkanlık bir halka. Yaptıkça halka koyulaşır.</p></header>
      <section class="bolum" style="padding-top:8px">${hepsi.length ? gol(hf, hepsi.map(a => ({ yap: k => tuttuMu(a, k) })), sec) : ''}
        <p class="okuma" aria-live="polite">${gunAdi(sec)}: ${yap.length ? yap.map(a => esc(gosterAd(a))).join(', ') : 'henüz halka yok'}.</p></section>
      <section class="bolum" style="padding-top:18px"><div class="bolum-bas"><h2>Kazandıklarım</h2><button class="metin-dugme" data-act="alisEkle" data-tur="kazan">Ekle</button></div>${kz.map(satir).join('') || '<p class="kucuk">Kazanmak istediğin bir alışkanlık ekle.</p>'}</section>
      <section class="bolum"><div class="bolum-bas"><h2>Uzak durduklarım</h2><button class="ikon-dugme" data-act="adGizle" aria-pressed="${d.ayar.adGizli}" aria-label="Adları gizle">${d.ayar.adGizli ? ikon.gozKapali : ikon.goz}</button></div>
        <p class="kucuk">Dolu halka uzak durduğun gün, kesik halka olmadığı gün. Bir kötü gün sayacı sıfırlamaz.</p>${br.map(satir).join('')}<button class="metin-dugme" data-act="alisEkle" data-tur="birak">Yeni ekle</button></section>
      <section class="simdi"><h2>Canın mı çekiyor?</h2><p>İstek bir dalgadır. Üç dakika birlikte bekleyelim, sonra kendin karar ver.</p><button class="dugme" data-act="dalga">Dalga geçsin</button></section>`;
  }
};
eylem.golGun = el => { secili = el.dataset.gun; ciz(); };
eylem.alisGun = el => {
  const { id, gun: k } = el.dataset, a = d.aliskanlik.find(x => x.id === id), s = durum(id, k);
  isaretle(id, a.tur === 'birak' ? (s === true ? 'olmadi' : s ? undefined : true) : s === true ? undefined : true, k); secili = k; kaydet(); ciz();
};
eylem.adGizle = () => { d.ayar.adGizli = !d.ayar.adGizli; kaydet(); ciz(); };
const alisForm = (a, tur) => `<form data-form="alisYaz" data-id="${a?.id || ''}" data-tur="${tur}"><div class="alan"><label for="aa">${tur === 'birak' ? 'Neden uzak durmak istiyorsun?' : 'Ne kazanmak istiyorsun?'}</label><input id="aa" name="ad" required maxlength="60" autocomplete="off" value="${esc(a?.ad)}" placeholder="${tur === 'birak' ? 'Yalnızca bu telefonda kalır' : 'Örneğin yürüyüş'}"></div>
  <div class="dugmeler">${a ? `<button type="button" class="dugme hafif" data-act="alisKaldir" data-id="${a.id}">Kaldır</button>` : ''}<button class="dugme">Kaydet</button></div></form>`;
eylem.alisEkle = el => yaprak(el.dataset.tur === 'birak' ? 'Uzak durmak istediğin' : 'Yeni alışkanlık', alisForm(null, el.dataset.tur));
eylem.alisDuzenle = el => { const a = d.aliskanlik.find(x => x.id === el.dataset.id); yaprak('Alışkanlığı düzenle', alisForm(a, a.tur)); };
eylem.alisYaz = (f, v) => {
  const ad = v.ad.trim(); if (!ad) return;
  const a = d.aliskanlik.find(x => x.id === f.dataset.id);
  if (a) a.ad = ad; else d.aliskanlik.push({ id: uid(), ad, tur: f.dataset.tur });
  kaydet(); yaprakKapat(); ciz();
};
eylem.alisKaldir = el => { if (!confirm('Bu alışkanlık listeden kalksın mı? Geçmiş kayıtları yedekte kalır.')) return; d.aliskanlik.find(x => x.id === el.dataset.id).arsiv = true; kaydet(); yaprakKapat(); ciz(); };

// --- Odak ---
export const TUR = { ders: 'Ders', kitap: 'Kitap', ogren: 'Öğrenme', diger: 'Diğer' };
const secim = { tur: 'ders', mod: 'pomo', konu: '' };
const MOD = () => ({ pomo: [`Pomodoro ${d.ayar.odak.is}/${d.ayar.odak.mola}`, d.ayar.odak.is], uzun: ['Uzun 50/10', 50], bes: ['Sadece 5 dk', 5], serbest: ['Serbest sayaç', 0] });
const gecen = s => (s.dur || an()) - s.bas - s.ara;

ekran.odak = {
  html() {
    const s = d.sayac, b = gunu(), l = bak(b).odak || [], m = MOD();
    const kap = s ? sayacHtml(s) : `<div class="kap" style="--dolu:.08"><div class="seviye"></div><div class="icerik"><div class="sure">${m[secim.mod][1] ? sayac(m[secim.mod][1] * 60e3) : '00:00'}</div><span>${m[secim.mod][1] ? 'Su dolunca biter' : 'Sen durdurana kadar'}</span></div></div>
      <div class="bolum" style="padding-inline:0"><p class="etiket" id="et-tur">Ne yapacaksın?</p><div class="secim" role="group" aria-labelledby="et-tur">${Object.entries(TUR).map(([k, a]) => `<button aria-pressed="${secim.tur === k}" data-act="odakSec" data-alan="tur" data-v="${k}">${a}</button>`).join('')}</div>
      <div class="alan" style="margin-top:18px"><label for="konu">Konu (istersen)</label><input id="konu" data-konu maxlength="60" autocomplete="off" value="${esc(secim.konu)}" placeholder="Hangi ders, hangi kitap"></div>
      <p class="etiket" id="et-mod" style="margin-top:18px">Nasıl?</p><div class="secim" role="group" aria-labelledby="et-mod">${Object.entries(m).map(([k, [a]]) => `<button aria-pressed="${secim.mod === k}" data-act="odakSec" data-alan="mod" data-v="${k}">${a}</button>`).join('')}</div>
      <div class="dugmeler"><button class="dugme" data-act="odakBaslat">Başlat</button></div></div>`;
    const sn = d.sinav.filter(x => x.tarih >= b).sort((x, y) => x.tarih < y.tarih ? -1 : 1);
    return `<header class="bas"><h1>Odak</h1><p>${odakDk(b) ? `Bugün ${sure(odakDk(b))} derindeydin.` : 'Başlamak en zor kısmı. Beş dakika da olur.'}</p></header>
      <section class="bolum" style="padding-top:0">${kap}</section>
      <section class="bolum"><div class="bolum-bas"><h2>Sınavlar</h2><button class="metin-dugme" data-act="sinavEkle">Ekle</button></div><ul class="satirlar">${sn.map(x => { const n = gunFarki(b, x.tarih), t = tarih(x.tarih); return `<li><span class="genis">${esc(x.ad)}<br><span class="kucuk">${t.getDate()} ${AY[t.getMonth()]}</span></span><span class="deger">${n ? n + ' gün' : 'bugün'}</span><button class="sil" data-act="sinavSil" data-id="${x.id}" aria-label="${esc(x.ad)} sınavını sil">×</button></li>`; }).join('')}</ul>${sn.length ? '' : '<p class="kucuk">Tarihlerini yaz, kaç gün kaldığını buradan gör.</p>'}</section>
      <section class="bolum"><h2>Son yedi gün</h2>${cubuk({ gunler: sonGunler(7), deger: k => odakDk(k) || null, yaz: sure })}</section>
      ${l.length ? `<section class="bolum"><h2>Bugünkü seanslar</h2><ul class="satirlar">${l.map(o => `<li><span class="genis">${esc(o.konu || TUR[o.tur])}${o.konu ? `<br><span class="kucuk">${TUR[o.tur]}</span>` : ''}</span><span class="deger">${sure(o.dk)}</span><button class="sil" data-act="odakSil" data-id="${o.id}" aria-label="Seansı sil">×</button></li>`).join('')}</ul></section>` : ''}`;
  },
  tik() {
    const s = d.sayac; if (!s) return; const e = $('.kap .sure'); if (!e) return;
    e.textContent = goster(s); $('.kap').style.setProperty('--dolu', doluluk(s));
  }
};
const goster = s => sayac(s.sure ? Math.ceil(Math.max(0, s.sure - gecen(s)) / 1000) * 1000 : gecen(s));
const doluluk = s => s.bitti ? 1 : s.sure ? Math.min(1, gecen(s) / s.sure) : Math.min(.96, gecen(s) / (60 * 60e3));
export const miniYazi = () => d.sayac && (d.sayac.bitti ? 'Süre doldu' : `${d.sayac.faz === 'mola' ? 'Mola' : TUR[d.sayac.tur]} ${goster(d.sayac)}`);
function sayacHtml(s) {
  const ad = s.faz === 'mola' ? 'Mola. Gözünü ekrandan kaldır.' : esc(s.konu || TUR[s.tur]);
  if (s.bitti) {
    const mola = s.faz === 'mola';
    return `<div class="kap" style="--dolu:1"><div class="seviye"></div><div class="icerik"><h2>${mola ? 'Mola bitti' : 'Kap doldu'}</h2><span>${mola ? 'Hazırsan devam' : sure(s.sure / 60e3) + ' yazıldı'}</span></div></div>
      <div class="dugmeler"><button class="dugme hafif" data-act="odakKapat">Bu kadar</button>${mola || s.mod === 'bes' ? `<button class="dugme" data-act="odakDevam">${mola ? 'Yeni tura başla' : `${d.ayar.odak.is} dakika devam`}</button>` : `<button class="dugme" data-act="odakMola">Mola ver</button>`}</div>`;
  }
  return `<div class="kap" style="--dolu:${doluluk(s)}"><div class="seviye"></div><div class="icerik"><div class="sure" role="timer">${goster(s)}</div><span>${ad}</span></div></div>
    <p class="kucuk" style="text-align:center;margin-top:16px">${s.dur ? 'Duraklatıldı.' : 'Ekran açık kalır. Kilitlersen süre işler ama zil çalmaz.'}</p>
    <div class="dugmeler"><button class="dugme hafif" data-act="odakDur">${s.dur ? 'Sürdür' : 'Duraklat'}</button><button class="dugme" data-act="odakBitir">${s.faz === 'mola' ? 'Molayı bitir' : 'Bitir ve yaz'}</button></div>`;
}
eylem.odakSec = el => { secim[el.dataset.alan] = el.dataset.v; ciz(); };
eylem._konu = v => { secim.konu = v; };
function basla(s) { d.sayac = { bas: an(), ara: 0, dur: null, bitti: false, tur_no: 1, ...s }; kaydet(); sesHazirla(); uyanik(true); durumlar.sekme === 'odak' ? ciz() : eylem.git({ dataset: { to: 'odak' } }); }
eylem.odakBaslat = el => {
  if (d.sayac) return eylem.git({ dataset: { to: 'odak' } });
  const mod = el.dataset.mod || secim.mod; basla({ tur: secim.tur, konu: secim.konu.trim(), mod, faz: 'is', sure: MOD()[mod][1] * 60e3 }); scrollTo(0, 0);
};
eylem.odakDur = () => { const s = d.sayac; if (s.dur) { s.ara += an() - s.dur; s.dur = null; } else s.dur = an(); uyanik(!s.dur); kaydet(); ciz(); };
const yazSeans = (s, dakika) => { const t = new Date(s.bas); odakYaz({ tur: s.tur, konu: s.konu, dk: dakika, saat: saatYaz(t) }, gunu(t)); };
eylem.odakBitir = () => {
  const s = d.sayac, m = Math.floor(gecen(s) / 60e3);
  if (s.faz === 'is') { if (m >= 1) { yazSeans(s, m); bildir(`${sure(m)} yazıldı. Yarım kalan da sayılır.`); } else bildir('Bir dakikadan kısa olduğu için yazılmadı.'); }
  eylem.odakKapat();
};
eylem.odakKapat = () => { d.sayac = null; uyanik(false); kaydet(); ciz(); };
eylem.odakMola = () => { const s = d.sayac, uz = s.mod === 'pomo' && s.tur_no % 4 === 0; basla({ ...s, bas: an(), ara: 0, dur: null, bitti: false, faz: 'mola', sure: (s.mod === 'uzun' ? 10 : uz ? d.ayar.odak.uzun : d.ayar.odak.mola) * 60e3 }); };
eylem.odakDevam = () => { const s = d.sayac, mod = s.mod === 'bes' ? 'pomo' : s.mod; basla({ ...s, mod, bas: an(), ara: 0, dur: null, bitti: false, faz: 'is', tur_no: s.tur_no + (s.faz === 'mola' ? 1 : 0), sure: MOD()[mod][1] * 60e3 }); };
eylem.odakSil = el => { const g = gun(); g.odak = g.odak.filter(o => o.id !== el.dataset.id); kaydet(); ciz(); };
// Saniyede bir: süre dolduysa seansı yaz
export function sayacTik() {
  const s = d.sayac; if (!s || s.bitti || s.dur) return false;
  if (s.sure && gecen(s) >= s.sure) {
    const gec = gecen(s) - s.sure > 5000;
    s.bitti = true; if (s.faz === 'is') yazSeans(s, Math.round(s.sure / 60e3));
    kaydet(); uyanik(false); if (!gec) can(); return true;
  }
  return false;
}
eylem.sinavEkle = () => yaprak('Sınav ekle', `<form data-form="sinavYaz"><div class="alan"><label for="sa">Sınavın adı</label><input id="sa" name="ad" required maxlength="60" autocomplete="off"></div><div class="alan"><label for="st">Tarihi</label><input id="st" type="date" name="tarih" required min="${gunu()}" value="${kaydir(gunu(), 7)}"></div><div class="dugmeler"><button class="dugme">Kaydet</button></div></form>`);
eylem.sinavYaz = (f, v) => { if (!v.ad.trim()) return; d.sinav.push({ id: uid(), ad: v.ad.trim(), tarih: v.tarih }); kaydet(); yaprakKapat(); ciz(); };
eylem.sinavSil = el => { d.sinav = d.sinav.filter(x => x.id !== el.dataset.id); kaydet(); ciz(); };
