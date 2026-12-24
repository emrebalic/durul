// Yedek dosyasını sıkı denetler: yalnızca uygulamanın kendi yazdığı alanlar, beklenen türde ve aralıkta geçer.
// Tanınmayan her şey atılır ve sayılır. Dosyadaki nesneler olduğu gibi kullanılmaz, hepsi baştan kurulur.
import { ymd, tarih } from './util.js';

export const EN_BUYUK = 10e6; // bayt; telefondaki kayıt alanı bundan küçük
const nesne = x => !!x && typeof x === 'object' && !Array.isArray(x);
const YOK = Symbol();

// Her denetleyici ya temiz değeri ya da YOK döndürür
const kosul = f => x => f(x) ? x : YOK;
const tam = (a, b) => kosul(x => Number.isInteger(x) && x >= a && x <= b);
const sayi = (a, b) => kosul(x => Number.isFinite(x) && x >= a && x <= b);
const biri = (...l) => kosul(x => l.includes(x));
const evet = biri(true, false);
const yazi = (en, bos = false) => kosul(x => typeof x === 'string' && x.length <= en && (bos || !!x.trim()));
const kimlik = kosul(x => typeof x === 'string' && /^[a-z0-9]{1,24}$/.test(x) && !(x in {}));
const saat = kosul(x => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x));
const gunAnahtari = kosul(x => typeof x === 'string' && /^20\d\d-\d\d-\d\d$/.test(x) && ymd(tarih(x)) === x);
const an = tam(946684800000, 4102444800000); // 2000 ile 2100 arası
const bosya = f => x => x === null ? null : f(x);

export function yedekCoz(metin) {
  let v, atilan = 0;
  try { v = JSON.parse(metin); } catch { return null; }
  if (!nesne(v) || v.v !== 1 || !nesne(v.ayar) || !Array.isArray(v.aliskanlik) || !nesne(v.gunler)) return null;

  // sart: bunlardan biri eksik ya da bozuksa kayıt bütünüyle atılır
  const kur = (alan, sart = []) => x => {
    if (!nesne(x)) return YOK;
    const y = {};
    for (const [k, deger] of Object.entries(x)) {
      const t = Object.hasOwn(alan, k) ? alan[k](deger) : YOK;
      if (t === YOK) atilan++; else y[k] = t;
    }
    return sart.every(k => Object.hasOwn(y, k)) ? y : YOK;
  };
  const liste = f => x => {
    if (!Array.isArray(x)) return YOK;
    return x.map(f).filter(t => t !== YOK || (atilan++, false));
  };
  const harita = (anahtar, f) => x => {
    if (!nesne(x)) return YOK;
    const y = {};
    for (const [k, deger] of Object.entries(x)) {
      const t = anahtar(k) === YOK ? YOK : f(deger);
      if (t === YOK) atilan++; else y[k] = t;
    }
    return y;
  };

  const kcal = bosya(tam(-9999, 99999)), konu = yazi(60, true), TUR = biri('ders', 'kitap', 'ogren', 'diger');
  const gun = kur({
    uyku: kur({ yat: saat, kalk: saat, telsiz: evet }, ['yat', 'kalk']),
    isler: liste(kur({ id: kimlik, ad: yazi(140), bitti: evet }, ['id', 'ad'])),
    odak: liste(kur({ id: kimlik, tur: TUR, konu, dk: tam(1, 1e5), saat }, ['id', 'tur', 'dk'])),
    ogun: liste(kur({ id: kimlik, ne: biri('kahvalti', 'ogle', 'aksam', 'ara'), ad: yazi(80), kcal }, ['id', 'ne', 'ad'])),
    // Eski sürümün dizi seansları: artık gösterilmez ama eski yedekler uyarısız açılsın
    dizi: liste(kur({ soz: tam(0, 999), izlenen: tam(0, 999), dk: tam(1, 600) }, ['soz', 'izlenen'])),
    al: harita(kimlik, biri(true, 'olmadi')),
    abur: biri('yok', 'var'), aburNe: liste(biri('tatli', 'cips', 'hamur', 'fast', 'icecek')),
    ekran: tam(0, 1440), su: tam(0, 100), med: tam(0, 1e4), dalga: tam(0, 1e4), kilo: sayi(25, 350), kapandi: an,
    ogrendim: yazi(5e5), gunluk: yazi(5e5)
  });
  const veri = kur({
    v: biri(1),
    kuruldu: bosya(gunAnahtari),
    ayar: kur({
      ad: yazi(30, true),
      uyku: kur({ yat: bosya(saat), kalk: bosya(saat), hedefYat: saat, hedefKalk: saat, basla: gunAnahtari }),
      ekranHedef: tam(15, 1440), kalori: bosya(tam(1200, 99999)),
      odak: kur({ is: tam(5, 180), mola: tam(1, 60), uzun: tam(1, 60) }),
      adGizli: evet, su: evet, yedek: bosya(gunAnahtari)
    }),
    aliskanlik: liste(kur({ id: kimlik, ad: yazi(60), tur: biri('kazan', 'birak'), bag: TUR, arsiv: evet }, ['id', 'ad', 'tur'])),
    sinav: liste(kur({ id: kimlik, ad: yazi(60), tarih: gunAnahtari }, ['id', 'ad', 'tarih'])),
    yemek: liste(kur({ ad: yazi(80), kcal, n: tam(1, 1e6) }, ['ad', 'n'])),
    gunler: harita(gunAnahtari, gun),
    yatis: bosya(an),
    sayac: bosya(kur({
      bas: an, ara: tam(0, 1e12), dur: bosya(an), bitti: evet, tur_no: tam(1, 1e5), tur: TUR, konu,
      mod: biri('pomo', 'uzun', 'bes', 'serbest'), faz: biri('is', 'mola'), sure: tam(0, 180 * 60e3)
    }, ['bas', 'ara', 'dur', 'bitti', 'tur_no', 'tur', 'mod', 'faz', 'sure'])),
    dizi: bosya(kur({ soz: tam(0, 999), ilk: tam(0, 999), dk: tam(1, 600), izlenen: tam(0, 999), bas: an }, ['soz', 'ilk', 'dk', 'izlenen', 'bas']))
  })(v);
  return { veri, atilan };
}
