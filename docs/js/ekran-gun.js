// Bugün, Akşam, Uyku
import { $, esc, ikon, tik, gunu, kaydir, simdi, simdiDk, saat, saatYaz, sure, uid, ort, sonGunler, gunAdi, binlik, dk, gunFarki } from './util.js';
import { d, gun, bak, kaydet, kazan, birak, isaretle, durum, gosterAd, adimlar, uykuPlani, uykuDk, yatisHedefi, aksamBasi, odakDk, kaloriTop, yarin, bagliIsaretle, bozukVeri } from './store.js';
import { eylem, ekran, ciz, yaprak, yaprakKapat, bildir } from './ui.js';
import { manzaraAc, manzaraKapat } from './manzara.js';
import { uykuSeridi } from './grafik.js';
import { bugunku, soru } from './dusunceler.js';
import { aburSecimi, aburYazi, ekranGir } from './ekran-beden.js';

const selam = () => {
  const s = simdiDk(), k = Math.max(300, uykuPlani().bu.kalk), ad = d.ayar.ad ? `, ${d.ayar.ad}` : '';
  const m = s >= yatisHedefi() ? 'Geç oldu' : s >= aksamBasi() ? 'Gece yaklaşıyor' : s >= 18 * 60 ? 'İyi akşamlar' : s < Math.max(k, 9 * 60) + 150 ? 'Günaydın' : 'İyi günler';
  return m + ad;
};
const suSozu = a => a.kalan === 0 ? 'Su durgun. Dibi görünüyor.' :
  (a.oran === 0 ? 'Su dalgalı. Küçük bir adım onu yatıştırır.' : a.oran < .34 ? 'Dalgalar yavaşlıyor.' : a.oran < .67 ? 'Su durulmaya başladı.' : 'Su neredeyse dümdüz.') + (a.oran ? ` ${a.kalan} adım kaldı.` : '');

// Yalnızca vakti gelince görünen sakin satır
function haber() {
  const g = bak(gunu()), s = simdiDk();
  const k = (yazi, dg, act, ek = '') => `<section class="bolum haber"><p>${yazi}</p><button class="dugme hafif" data-act="${act}" ${ek}>${dg}</button></section>`;
  if (d.yatis && s < 1440 && gunu(new Date(d.yatis)) !== gunu()) return k(`Gece ${saatYaz(new Date(d.yatis))} gibi yatmıştın.`, 'Uyandım', 'uyandim');
  if (s >= aksamBasi() && !g.kapandi) return k('Günü kapatma vakti yaklaşıyor.', 'Kapanış', 'git', 'data-to="aksam"');
  return '';
}

const isListesi = (k, bos) => {
  const l = bak(k).isler || [];
  return `<ul class="satirlar">${l.map(i => `<li><button class="isaretli" aria-pressed="${!!i.bitti}" data-act="isBitir" data-gun="${k}" data-id="${i.id}">${tik}<span>${esc(i.ad)}</span></button><button class="sil" data-act="isSil" data-gun="${k}" data-id="${i.id}" aria-label="${esc(i.ad)} işini sil">×</button></li>`).join('')}</ul>
    ${l.length ? '' : `<p class="kucuk">${bos}</p>`}
    <form class="ekle-satir" data-form="isEkle" data-gun="${k}"><input name="ad" id="is-${k}" aria-label="Yeni iş" placeholder="${l.length ? 'Bir tane daha' : 'İşi yaz'}" autocomplete="off" enterkeyhint="done" maxlength="140"><button class="dugme hafif">Ekle</button></form>`;
};

let sahne;
ekran.bugun = {
  html() {
    const a = adimlar(), g = bak(gunu()), [soz, kim] = bugunku(), u = uykuDk(g.uyku), kt = kaloriTop(gunu());
    const yedekGun = d.ayar.yedek ? gunFarki(d.ayar.yedek, gunu()) : Object.keys(d.gunler).length;
    const iz = (ad, v, to) => `<li><button class="satir-dugme" data-act="git" data-to="${to}"><span>${ad}</span><span class="deger">${v}</span></button></li>`;
    return `<header class="manzara"><canvas aria-hidden="true"></canvas><button class="ikon-dugme" data-act="ayarlar" aria-label="Ayarlar">${ikon.ayar}</button>
      <div class="yazi"><h1>${esc(selam())}</h1><p>${suSozu(a)}</p></div></header>
      <figure class="dusunce"><blockquote>${soz}</blockquote><cite>${kim}</cite></figure>
      ${bozukVeri ? '<p class="bolum kucuk">Eski kayıtlar okunamadı ve kenara ayrıldı. Bir yedeğin varsa Ayarlar’dan geri yükle.</p>' : ''}
      ${haber()}
      <section class="bolum"><h2>Bugünün işleri</h2>${isListesi(gunu(), 'Yazmak istersen buraya. Boş da kalabilir.')}</section>
      <section class="bolum"><h2>Alışkanlıklar</h2><ul class="satirlar">${kazan().map(x => `<li><button class="isaretli" aria-pressed="${durum(x.id, gunu()) === true}" data-act="alisBugun" data-id="${x.id}">${tik}<span>${esc(x.ad)}</span></button></li>`).join('') || '<li><span class="kucuk">Alışkanlık sekmesinden ekleyebilirsin.</span></li>'}</ul></section>
      <section class="bolum"><h2>Günün izleri</h2><ul class="satirlar">
        ${iz('Uyku', u ? sure(u.sure) : 'yazılmadı', 'uyku')}${iz('Odak', odakDk(gunu()) ? sure(odakDk(gunu())) : 'henüz yok', 'odak')}
        ${iz('Yemek', [aburYazi(g), kt ? `${binlik(kt)} kcal` : g.ogun?.length ? `${g.ogun.length} kayıt` : ''].filter(Boolean).join(', ') || 'yazılmadı', 'beslenme')}${iz('Ekran', g.ekran != null ? sure(g.ekran) : 'akşam yazılacak', 'ekran')}</ul></section>
      ${yedekGun >= 14 ? `<section class="bolum"><h2>Yedek alma vakti</h2><p class="kucuk">Kayıtların yalnızca bu telefonda. Bir kopyasını Dosyalar’a koy.</p><div class="dugmeler"><button class="dugme hafif" data-act="yedekAl">Yedek al</button></div></section>` : ''}`;
  },
  kur(kok) { sahne = manzaraAc($('canvas', kok), adimlar().oran); },
  sok() { manzaraKapat(); },
  // Tuvali yeniden kurmadan tazele ki su sıçramasın
  tazele(kok) {
    const eski = $('.manzara canvas', kok), t = document.createElement('template'); t.innerHTML = this.html();
    $('.manzara canvas', t.content).replaceWith(eski); kok.replaceChildren(t.content); sahne?.oranla(adimlar().oran);
  }
};

eylem.isEkle = (f, v) => { const ad = v.ad.trim(); if (!ad) return; const g = gun(f.dataset.gun); (g.isler ??= []).push({ id: uid(), ad, bitti: false }); kaydet(); ciz(); $('#is-' + f.dataset.gun)?.focus({ preventScroll: true }); };
eylem.isBitir = el => { const i = gun(el.dataset.gun).isler.find(x => x.id === el.dataset.id); i.bitti = !i.bitti; kaydet(); ciz(); };
eylem.isSil = el => { const g = gun(el.dataset.gun); g.isler = g.isler.filter(x => x.id !== el.dataset.id); kaydet(); ciz(); };
eylem.alisBugun = el => { isaretle(el.dataset.id, durum(el.dataset.id, gunu()) === true ? undefined : true); kaydet(); ciz(); };

// --- Akşam ---
ekran.aksam = {
  html() {
    const k = gunu(), g = bak(k), h = uykuPlani().bu, e = g.ekran, br = birak();
    const adim = (dolu, b, p, ic) => `<li class="adim"><span class="halka ${dolu ? 'dolu' : ''}">${dolu ? tik.match(/<svg.*<\/svg>/)[0] : ''}</span><h2>${b}${dolu ? '<span class="gorunmez"> (tamam)</span>' : ''}</h2><p class="kucuk">${p}</p>${ic}</li>`;
    return `<div class="inis"><header class="bas"><h1>Akşam kapanışı</h1><p>Yüzeyden derine, yavaş yavaş. Hepsini yapmak zorunda değilsin.</p></header>
      <ol class="adimlar">
      ${adim(e != null, 'Ekranı bırak', 'Ayarlar’da Ekran Süresi’ne bak, bugünkü toplamı yaz.', ekranGir(e))}
      ${adim(!!g.abur, 'Bugünkü yemek', 'Abur cubur yedin mi? Yediysen de sorun değil, sadece yaz.', aburSecimi(k))}
      ${br.length ? adim(br.every(a => durum(a.id, k) !== undefined), 'Uzak durdukların', 'Olmadıysa da yaz. Bir damla denizi bulandırmaz.', `<div>${br.map(a => birakSatiri(a, k)).join('')}</div>`) : ''}
      ${adim(!!g.ogrendim?.trim(), 'Bugün öğrendiğin', 'Bir cümle bile olur: bir kelime, bir fikir, kendinle ilgili bir şey.', `<textarea data-yaz="ogrendim" style="min-height:92px" aria-label="Bugün öğrendiğin" placeholder="Bugün öğrendim ki">${esc(g.ogrendim)}</textarea>`)}
      ${adim(!!g.gunluk?.trim(), 'Günlük', soru(), `<textarea data-yaz="gunluk" aria-label="Günlük" placeholder="İçinden geldiği gibi yaz">${esc(g.gunluk)}</textarea>`)}
      ${adim((bak(yarin()).isler || []).length > 0, 'Yarını suya bırak', 'Yarın için bir ya da iki iş yaz. Aklında tutmana gerek kalmasın.', isListesi(yarin(), ''))}
      ${adim(!!g.med, 'Meditasyon', g.med ? `Bugün ${sure(g.med)} oturdun.` : 'Dört saniye al, altı saniye ver. Telefon elinde kalmasın, kenara koy.', `<div class="secim">${[3, 5, 10, 15].map(m => `<button data-act="meditasyon" data-dk="${m}">${m} dk</button>`).join('')}</div>`)}
      ${adim(!!g.kapandi, 'Işığı kapat', `Bu geceki hedefin ${saat(h.yat)}. Yarın kalkış ${saat(h.kalk)}.`, `<button class="dugme tam" data-act="gunuKapat">${g.kapandi ? 'Şimdi yatıyorum' : 'Günü kapat, yatıyorum'}</button>${g.kapandi ? '' : '<button class="metin-dugme" data-act="gunuKapat" data-yatma="1" style="color:var(--murekkep)">Günü kapat ama henüz yatmıyorum</button>'}`)}
      </ol></div>`;
  }
};
export const birakSatiri = (a, k) => `<div class="alis"><div class="alis-bas"><h3>${esc(gosterAd(a))}</h3></div><div class="secim"><button aria-pressed="${durum(a.id, k) === true}" data-act="birakSec" data-id="${a.id}" data-v="1">Uzak durdum</button><button aria-pressed="${durum(a.id, k) === 'olmadi'}" data-act="birakSec" data-id="${a.id}" data-v="0">Bugün olmadı</button></div></div>`;
eylem.birakSec = el => {
  const y = el.dataset.v === '1' ? true : 'olmadi', ayni = durum(el.dataset.id, gunu()) === y;
  isaretle(el.dataset.id, ayni ? undefined : y); kaydet(); ciz();
  if (!ayni) bildir(y === true ? 'Güzel. Bir gün daha.' : 'Yazdığın için sağ ol. Yarın yeni bir su.');
};
eylem.ekranSure = v => {
  const g = gun(), sa = v.sa.replace(/\D/g, ''), m = v.dk.replace(/\D/g, '');
  if (sa === '' && m === '') delete g.ekran; else g.ekran = Math.min(24 * 60, (+sa || 0) * 60 + Math.min(59, +m || 0));
  kaydet();
};
eylem._yaz = (alan, m) => { const g = gun(); if (m.trim()) { g[alan] = m; if (alan === 'ogrendim') bagliIsaretle('ogren'); } else delete g[alan]; kaydet(); };
eylem.gunuKapat = el => { gun().kapandi = simdi().getTime(); kaydet(); if (el.dataset.yatma) { ciz(); bildir('Gün kapandı. Yatarken tek dokunuş yeter.'); } else eylem.yatiyorum(); };

// --- Uyku ---
ekran.uyku = {
  html() {
    const p = uykuPlani(), k = gunu(), l = sonGunler(14).filter(x => uykuDk(bak(x).uyku)).map(x => [x, bak(x).uyku]);
    const s7 = sonGunler(7).map(x => uykuDk(bak(x).uyku)).filter(Boolean), yatiyor = !!d.yatis;
    const son = l.at(-1), sg = son && p.gecmis[son[0]];
    return `<header class="bas"><h1>Uyku</h1><p>${!p.kademe ? 'Her gün aynı saatte kalkmak, işin yarısı.' : p.bitti ? 'Hedefine vardın. Şimdi iş, burada kalmak.' : 'Hedefe birden atlamıyoruz. Tuttuğun her gece bir basamak iniyoruz.'}</p></header>
      <section class="bolum"><div class="bolum-bas"><h2>Bu gece</h2><button class="metin-dugme" data-act="uykuAyar">Hedefi değiştir</button></div><div class="saatler"><div><span>Yatış</span><strong>${saat(p.bu.yat)}</strong></div><div><span>Kalkış</span><strong>${saat(p.bu.kalk)}</strong></div></div>
        <p class="kucuk" style="margin-top:12px">${!p.kademe ? 'Hedefin bu saatler.' : p.bitti ? `Asıl hedefin ${d.ayar.uyku.hedefYat} ile ${d.ayar.uyku.hedefKalk}.` : `Basamak ${p.basamak} / ${p.toplam}. Varış ${d.ayar.uyku.hedefYat} yatış, ${d.ayar.uyku.hedefKalk} kalkış.`} ${sg ? (sg.tuttu ? 'Son gece tuttu.' : 'Son gece kaydı, hedef yerinde bekliyor.') : ''}</p>
        <div class="dugmeler">${yatiyor ? `<button class="dugme" data-act="uyandim">Uyandım</button><button class="dugme hafif" data-act="yatisIptal">Yatışı geri al</button>` : `<button class="dugme" data-act="yatiyorum">Şimdi yatıyorum</button><button class="dugme hafif" data-act="uykuDuzenle" data-gun="${k}">Elle yaz</button>`}</div>
        ${yatiyor ? `<p class="kucuk" style="margin-top:12px">Yatış ${saatYaz(new Date(d.yatis))} olarak yazıldı. İyi uykular.</p>` : ''}</section>
      <section class="bolum"><div class="bolum-bas"><h2>Son geceler</h2>${s7.length ? `<span class="kucuk">7 günde ortalama ${sure(ort(s7.map(x => x.sure)))}</span>` : ''}</div>
        ${l.length ? uykuSeridi(l, p.gecmis) + '<p class="kucuk" style="margin-top:10px">Koyu şerit uyuduğun aralık, kesik çizgili çerçeve o gecenin hedefi. Düzeltmek için geceye dokun.</p>' : '<p class="kucuk">İlk geceyi yazınca burada görünecek.</p>'}</section>
      <section class="bolum"><h2>İşe yarayanlar</h2><ul class="satirlar"><li><span class="genis">Önce kalkış saatini sabitle. Yatış saati birkaç gün içinde peşinden gelir.</span></li><li><span class="genis">Kalkınca yarım saat içinde gün ışığına çık.</span></li><li><span class="genis">Telefonu yatağın dışında şarj et. Alarmı da oradan çalsın.</span></li></ul></section>`;
  }
};
eylem.yatiyorum = () => { d.yatis = simdi().getTime(); kaydet(); ciz(); bildir('İyi geceler. Telefonu uzağa bırak.'); };
eylem.yatisIptal = () => { d.yatis = null; kaydet(); ciz(); };
eylem.uyandim = () => {
  const n = simdi(), y = new Date(d.yatis || n), sa = (n - y) / 36e5;
  if (!d.yatis || sa > 20 || sa < .5) { d.yatis = sa > 20 ? null : d.yatis; kaydet(); return eylem.uykuDuzenle({ dataset: { gun: gunu() } }); }
  gun().uyku = { ...gun().uyku, yat: saatYaz(y), kalk: saatYaz(n) }; d.yatis = null; kaydet(); ciz(); bildir('Günaydın. Uykun yazıldı.');
};
eylem.uykuDuzenle = el => {
  const k = el.dataset.gun, u = bak(k).uyku || {}, h = uykuPlani().bu;
  yaprak(k === gunu() ? 'Dün gece' : gunAdi(k), `<form data-form="uykuYaz" data-gun="${k}"><div class="ikili"><div class="alan"><label for="uy">Yattığın saat</label><input type="time" id="uy" name="yat" required value="${u.yat || saat(h.yat)}"></div><div class="alan"><label for="uk">Kalktığın saat</label><input type="time" id="uk" name="kalk" required value="${u.kalk || saat(h.kalk)}"></div></div>
    <label class="anahtar" style="margin-top:14px"><input type="checkbox" name="telsiz" ${u.telsiz ? 'checked' : ''}>Yatağa telefonsuz girdim</label>
    <div class="dugmeler">${u.kalk ? `<button type="button" class="dugme hafif" data-act="uykuSil" data-gun="${k}">Kaydı sil</button>` : ''}<button class="dugme">Kaydet</button></div></form>`);
};
eylem.uykuYaz = (f, v) => { gun(f.dataset.gun).uyku = { yat: v.yat, kalk: v.kalk, telsiz: !!v.telsiz }; if (f.dataset.gun === gunu()) d.yatis = null; kaydet(); yaprakKapat(); ciz(); bildir('Uyku kaydedildi.'); };
eylem.uykuSil = el => { delete gun(el.dataset.gun).uyku; kaydet(); yaprakKapat(); ciz(); };
eylem.uykuAyar = () => {
  const a = d.ayar.uyku, t = (n, e, z = '') => `<div class="alan"><label for="a-${n}">${e}</label><input type="time" id="a-${n}" name="${n}" ${z} value="${a[n] || ''}"></div>`;
  yaprak('Uyku hedefi', `<form data-form="uykuAyarYaz"><h3>Varmak istediğin</h3><div class="ikili" style="margin-top:8px">${t('hedefYat', 'Yatış', 'required')}${t('hedefKalk', 'Kalkış', 'required')}</div><h3 style="margin-top:20px">Şu anki düzenin (istersen)</h3><div class="ikili" style="margin-top:8px">${t('yat', 'Yatış')}${t('kalk', 'Kalkış')}</div><p class="kucuk" style="margin-top:14px">Şu anki düzenini de yazarsan hedefe birden değil, 15 dakikalık basamaklarla inersin. Kaydedince basamaklar bugünden başlar.</p><div class="dugmeler"><button class="dugme">Kaydet</button></div></form>`);
};
eylem.uykuAyarYaz = (f, v) => {
  const s = dk(v.hedefKalk) - dk(v.hedefYat), u = ((s % 1440) + 1440) % 1440;
  if (u < 6 * 60) return bildir('Hedef 6 saatten kısa. Biraz daha uyku bırak.');
  if (!v.yat !== !v.kalk) return bildir('Şu anki düzen için iki saati de yaz ya da ikisini de boş bırak.');
  Object.assign(d.ayar.uyku, { yat: v.yat || null, kalk: v.kalk || null, hedefYat: v.hedefYat, hedefKalk: v.hedefKalk, basla: gunu() }); kaydet(); yaprakKapat(); ciz(); bildir('Uyku hedefi kaydedildi.');
};
