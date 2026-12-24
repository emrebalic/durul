// Defter, Rapor, Ayarlar, ilk açılış
import { $, esc, gunu, hafta, haftaBasi, kaydir, gunAdi, kisaGun, tarih, AY, sure, saat, ort, binlik, ymd, simdi } from './util.js';
import { d, bak, kaydet, uykuDk, odakDk, kaloriTop, kazan, birak, durum, degistir, sifirla } from './store.js';
import { yedekCoz, EN_BUYUK } from './yedek.js';
import { eylem, ekran, ciz, yaprak, yaprakKapat, bildir } from './ui.js';
import { cubuk, kucukDamla } from './grafik.js';

let suz = 'hepsi', ara = '';
const kayitlar = () => {
  const q = ara.trim().toLocaleLowerCase('tr'), uy = m => m && (!q || m.toLocaleLowerCase('tr').includes(q));
  return Object.keys(d.gunler).sort().reverse()
    .map(k => { const g = d.gunler[k]; return [k, suz !== 'gunluk' && uy(g.ogrendim) ? g.ogrendim : '', suz !== 'ogrendim' && uy(g.gunluk) ? g.gunluk : '']; })
    .filter(x => x[1] || x[2])
    .map(([k, o, g]) => `<article class="kayit"><h2>${gunAdi(k)}</h2>${o ? `<h3>Öğrendiğim</h3><p>${esc(o)}</p>` : ''}${g ? `<h3>Günlük</h3><p>${esc(g)}</p>` : ''}</article>`).join('')
    || `<p class="kucuk" style="padding-top:20px">${q ? 'Bu kelimeyle bir kayıt yok.' : 'Yazdıkların gün gün burada birikecek.'}</p>`;
};
ekran.defter = {
  html() {
    const g = bak(gunu());
    return `<header class="bas"><h1>Defter</h1><p>Yazdıkların yalnızca bu telefonda.</p></header>
      <section class="bolum"><div class="alan"><label for="df-o">Bugün öğrendiğim</label><textarea id="df-o" data-yaz="ogrendim" style="min-height:88px" placeholder="Bugün öğrendim ki">${esc(g.ogrendim)}</textarea></div><div class="alan"><label for="df-g">Günlük</label><textarea id="df-g" data-yaz="gunluk" placeholder="İçinden geldiği gibi yaz">${esc(g.gunluk)}</textarea></div></section>
      <section class="bolum"><h2>Sayfalar</h2><input type="search" data-defterara aria-label="Defterde ara" placeholder="Defterde ara" value="${esc(ara)}" autocomplete="off">
      <div class="secim" style="margin-top:12px">${[['hepsi', 'Hepsi'], ['ogrendim', 'Öğrendiklerim'], ['gunluk', 'Günlük']].map(([k, a]) => `<button aria-pressed="${suz === k}" data-act="defterSuz" data-v="${k}">${a}</button>`).join('')}</div><div id="kayitlar">${kayitlar()}</div></section>`;
  }
};
eylem.defterSuz = el => { suz = el.dataset.v; ciz(); };
eylem._defterAra = v => { ara = v; $('#kayitlar').innerHTML = kayitlar(); };

// --- Rapor ---
let geri = 0, tablo = false;
// Günleri ikiye bölüp ortalamaları karşılaştırır. Az kayıtla ya da küçük farkla konuşmaz.
function baglar() {
  const k = Object.keys(d.gunler).sort(), l = [];
  const kiyas = (a, b, f, cumle) => {
    if (a.length < 7) return;
    const x = ort(a.map(f)), y = ort(b.map(f));
    if (Math.abs(x - y) >= Math.max(10, .12 * Math.max(Math.abs(x), Math.abs(y)))) l.push(cumle(x, y));
  };
  const uy = k.filter(x => x < gunu()).map(x => [x, uykuDk(d.gunler[x].uyku)]).filter(x => x[1]).sort((a, b) => a[1].yat - b[1].yat);
  let y = Math.floor(uy.length / 2);
  if (y) {
    const er = uy.slice(0, y), ge = uy.slice(-y), o = g => saat(Math.round(ort(g.map(x => x[1].yat)) / 5) * 5);
    kiyas(er.map(x => x[0]), ge.map(x => x[0]), odakDk, (a, b) => `Geç yattığın gecelerin (ortalama ${o(ge)}) ertesi günü ortalama ${sure(b)} odaklandın. Erken yattıklarında (ortalama ${o(er)}) bu ${sure(a)} oldu.`);
  }
  const yat = x => uykuDk(bak(kaydir(x, 1)).uyku)?.yat;
  const ek = k.filter(x => d.gunler[x].ekran != null && yat(x) != null).sort((a, b) => d.gunler[a].ekran - d.gunler[b].ekran);
  y = Math.floor(ek.length / 2);
  if (y) kiyas(ek.slice(0, y), ek.slice(-y), yat, (a, b) => `Ekrana çok baktığın günlerde ortalama ${saat(b)}, az baktığın günlerde ${saat(a)} gibi yattın.`);
  return l;
}
ekran.rapor = {
  html() {
    const b = gunu(), hf = hafta(kaydir(b, geri * 7)), on = hafta(kaydir(hf[0], -7)), t0 = tarih(hf[0]), t1 = tarih(hf[6]);
    const ad = geri === 0 ? 'Bu hafta' : geri === -1 ? 'Geçen hafta' : `${t0.getDate()} ${AY[t0.getMonth()]} haftası`;
    const hepsi = [...kazan(), ...birak()], al = k => hepsi.filter(a => durum(a.id, k) === true).length;
    const ST = [
      ['Uyku', k => uykuDk(bak(k).uyku)?.sure ?? null, sure],
      ['Ekran', k => bak(k).ekran ?? null, sure, d.ayar.ekranHedef],
      ['Odak', k => odakDk(k) || null, sure],
      ['Halka', k => al(k) || null, v => `${v.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} halka`],
      ['Kalori', k => kaloriTop(k) || null, v => binlik(v) + ' kcal', d.ayar.kalori],
      ['Meditasyon', k => bak(k).med || null, sure]
    ];
    const or = (f, g) => { const v = g.map(f).filter(x => x != null); return v.length ? ort(v) : null; };
    const u1 = or(ST[0][1], hf), u0 = or(ST[0][1], on), e1 = or(ST[1][1], hf), e0 = or(ST[1][1], on);
    const o1 = hf.reduce((t, k) => t + odakDk(k), 0), dl = hf.reduce((t, k) => t + (bak(k).dalga || 0), 0), ozet = [];
    if (o1) ozet.push(`Toplam ${sure(o1)} odaklandın.`);
    if (e1 != null && e0 != null && Math.abs(e1 - e0) >= 5) ozet.push(`Ekran süren önceki haftaya göre günde ${sure(Math.abs(e1 - e0))} ${e1 < e0 ? 'azaldı' : 'arttı'}.`);
    if (u1 != null && u0 != null && Math.abs(u1 - u0) >= 10) ozet.push(`Uykun gecede ${sure(Math.abs(u1 - u0))} ${u1 < u0 ? 'kısaldı' : 'uzadı'}.`);
    if (dl) ozet.push(`${dl} dalganın geçmesini bekledin.`);
    const bs = haftaBasi(kaydir(b, -28)), g35 = Array.from({ length: 35 }, (_, i) => kaydir(bs, i)), bg = baglar();
    const kat = ([n, f, y, h]) => {
      const o = or(f, hf);
      return o == null ? `<div class="kat"><h3>${n}</h3><p class="kucuk">Bu hafta kayıt yok.</p></div>`
        : `<div class="kat"><div class="bolum-bas"><h3>${n}</h3><span class="kucuk">ortalama ${y(o)}</span></div>${cubuk({ gunler: hf, deger: f, yaz: y, hedef: h, hedefYazi: h ? 'hedef' : '', mini: true })}</div>`;
    };
    const hucre = (v, i) => v == null ? '' : i < 3 ? `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, '0')}` : binlik(v);
    const tabloHtml = () => `<div style="overflow-x:auto"><table><thead><tr><th scope="col">Gün</th>${ST.slice(0, 5).map(s => `<th scope="col">${s[0]}</th>`).join('')}</tr></thead><tbody>${hf.map(k => `<tr><th scope="row">${kisaGun(k)}</th>${ST.slice(0, 5).map((s, i) => `<td>${hucre(s[1](k), i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="kucuk" style="margin-top:8px">Süreler saat:dakika.</p>`;
    return `<header class="bas"><h1>${ad}</h1><p>${t0.getDate()} ${AY[t0.getMonth()]} ile ${t1.getDate()} ${AY[t1.getMonth()]} arası</p><div class="dugmeler" style="margin-top:12px"><button class="dugme hafif" data-act="raporGit" data-n="-1">Önceki</button><button class="dugme hafif" data-act="raporGit" data-n="1" ${geri === 0 ? 'disabled' : ''}>Sonraki</button></div></header>
      <section class="bolum"><p style="font:400 20px/1.5 var(--serif)">${ozet.join(' ') || 'Bu hafta için henüz yeterli kayıt yok. Birkaç gün yazınca burada bir özet göreceksin.'}</p></section>
      <section class="bolum"><div class="bolum-bas"><h2>Gün gün</h2><button class="metin-dugme" data-act="raporTablo">${tablo ? 'Grafik olarak gör' : 'Tablo olarak gör'}</button></div>${tablo ? tabloHtml() : ST.map(kat).join('')}</section>
      <section class="bolum"><h2>Beş haftanın halkaları</h2><p class="kucuk">Halkalar, o gün tuttuğun alışkanlıkların payı. Ortası sarıysa hepsi.</p><div class="bes-hafta">${['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map(x => `<span>${x}</span>`).join('')}${g35.map(k => `<div>${kucukDamla(hepsi.length ? al(k) / hepsi.length : 0, `${gunAdi(k)}, ${al(k)} / ${hepsi.length}`, k > b)}</div>`).join('')}</div></section>
      <section class="bolum"><h2>Neyin neye dokunduğu</h2>${bg.length ? `<ul class="satirlar">${bg.map(x => `<li><span class="genis">${x}</span></li>`).join('')}</ul><p class="kucuk">Bunlar birlikte görülenler. Biri ötekinin sebebi olmayabilir.</p>` : '<p class="kucuk">İki hafta kadar kayıt birikince uyku, ekran ve odak arasındaki bağları burada göreceksin.</p>'}</section>`;
  }
};
eylem.raporGit = el => { geri = Math.min(0, geri + +el.dataset.n); ciz(); };
eylem.raporTablo = () => { tablo = !tablo; ciz(); };

// --- Ayarlar ve yedek ---
eylem.ayarlar = () => yaprak('Ayarlar', `<form data-form="ayarYaz"><div class="alan"><label for="ad">Sana nasıl sesleneyim?</label><input id="ad" name="ad" maxlength="30" autocomplete="off" value="${esc(d.ayar.ad)}" placeholder="Boş kalabilir"></div>
    <div class="ikili" style="margin-top:16px"><div class="alan"><label for="pi">Pomodoro (dk)</label><input id="pi" name="is" inputmode="numeric" maxlength="3" value="${d.ayar.odak.is}"></div><div class="alan"><label for="pm">Mola (dk)</label><input id="pm" name="mola" inputmode="numeric" maxlength="2" value="${d.ayar.odak.mola}"></div></div><div class="dugmeler"><button class="dugme">Kaydet</button></div></form>
  <section class="bolum"><h2>Hedefler</h2><ul class="satirlar"><li><button class="satir-dugme" data-act="uykuAyar"><span>Uyku saatleri</span><span class="deger">${d.ayar.uyku.hedefYat} / ${d.ayar.uyku.hedefKalk}</span></button></li><li><button class="satir-dugme" data-act="ekranHedef"><span>Ekran süresi</span><span class="deger">${sure(d.ayar.ekranHedef)}</span></button></li><li><button class="satir-dugme" data-act="kaloriAyar"><span>Kalori</span><span class="deger">${d.ayar.kalori ? binlik(d.ayar.kalori) : 'yok'}</span></button></li></ul></section>
  <section class="bolum"><h2>Yedek</h2><p class="kucuk">Bütün kayıtların yalnızca bu telefonda. Uygulamayı ana ekrandan silersen kayıtlar da gider. ${d.ayar.yedek ? `Son yedek: ${gunAdi(d.ayar.yedek)}.` : 'Henüz yedek almadın.'} Yedek dosyası şifresizdir, günlüğünü de içerir.</p><div class="dugmeler"><button class="dugme hafif" data-act="yedekAl">Yedek al</button><button class="dugme hafif" data-act="yedekSec">Geri yükle</button></div><input type="file" id="yedekDosya" accept="application/json,.json" hidden></section>
  <section class="bolum"><button class="metin-dugme" data-act="hepsiniSil">Bütün kayıtları sil</button></section>`);
eylem.ayarYaz = (f, v) => {
  const i = parseInt(v.is, 10), m = parseInt(v.mola, 10);
  if (!(i >= 5 && i <= 180 && m >= 1 && m <= 60)) return bildir('Pomodoro 5 ile 180, mola 1 ile 60 dakika arasında olmalı.');
  d.ayar.ad = v.ad.trim(); d.ayar.odak.is = i; d.ayar.odak.mola = m; kaydet(); yaprakKapat(); ciz(); bildir('Ayarlar kaydedildi.');
};
eylem.yedekAl = async () => {
  const ad = `durul-yedek-${ymd(simdi())}.json`, dosya = new File([JSON.stringify(d)], ad, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [dosya] }) && matchMedia('(pointer: coarse)').matches) await navigator.share({ files: [dosya] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(dosya); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch (e) { if (e.name !== 'AbortError') bildir('Yedek alınamadı. Bir daha dene.'); return; }
  d.ayar.yedek = gunu(); kaydet(); yaprakKapat(); ciz(); bildir('Yedek hazırlandı.');
};
eylem.yedekSec = () => $('#yedekDosya').click();
eylem._yedekOku = async dosya => {
  let y = null; try { if (dosya.size <= EN_BUYUK) y = yedekCoz(await dosya.text()); } catch {}
  if (!y) return bildir('Bu dosya bir Durul yedeği değil.');
  const { veri, atilan } = y;
  if (!confirm(`Yedekte ${Object.keys(veri.gunler).length} gün var.${atilan ? ` ${atilan} bilgi tanınmadı, alınmayacak. Dosyayı sen almadıysan vazgeç.` : ''} Telefondaki kayıtların yerine geçsin mi?`)) return;
  degistir(veri); yaprakKapat(); ciz(); bildir('Yedek geri yüklendi.');
};
eylem.hepsiniSil = () => { if (!confirm('Bütün kayıtlar silinecek ve geri getirilemez. Emin misin?')) return; sifirla(); yaprakKapat(); eylem.git({ dataset: { to: 'bugun' } }); karsila(); };

export function karsila() {
  const t = (n, e) => `<div class="alan"><label for="k-${n}">${e}</label><input type="time" id="k-${n}" name="${n}" required></div>`;
  yaprak('Hoş geldin', `<p>Burası senin suyun. Günü tamamladıkça durulur. Başlamak için birkaç bilgi yeter, hepsini sonra değiştirebilirsin.</p>
    <form data-form="karsilaYaz" style="margin-top:18px"><div class="alan"><label for="k-ad">Sana nasıl sesleneyim?</label><input id="k-ad" name="ad" maxlength="30" autocomplete="off" placeholder="Boş kalabilir"></div>
    <h3 style="margin-top:20px">Şu an genelde</h3><div class="ikili" style="margin-top:8px">${t('yat', 'Yatış')}${t('kalk', 'Kalkış')}</div><h3 style="margin-top:20px">Varmak istediğin</h3><div class="ikili" style="margin-top:8px">${t('hedefYat', 'Yatış')}${t('hedefKalk', 'Kalkış')}</div><div class="dugmeler"><button class="dugme">Başla</button></div></form>`);
}
eylem.karsilaYaz = (f, v) => { d.ayar.ad = v.ad.trim(); eylem.uykuAyarYaz(f, v); if (!$('#yaprak').open) { d.kuruldu = gunu(); kaydet(); } };
