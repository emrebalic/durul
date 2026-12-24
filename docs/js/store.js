// Bütün veriler yalnızca bu telefonda, localStorage içinde durur.
import { gunu, dk, kaydir, simdi, uid, simdiDk, clamp } from './util.js';

const ANAHTAR = 'durul.v1';
const bos = () => ({
  v: 1,
  kuruldu: null,
  ayar: {
    ad: '',
    uyku: { yat: '00:30', kalk: '08:30', hedefYat: '23:30', hedefKalk: '07:30', basla: gunu() },
    ekranHedef: 240,
    kalori: null,
    odak: { is: 25, mola: 5, uzun: 15 },
    adGizli: true,
    yedek: null
  },
  aliskanlik: [
    { id: 'ders', ad: 'Ders çalışmak', tur: 'kazan', bag: 'ders' },
    { id: 'kitap', ad: 'Kitap okumak', tur: 'kazan', bag: 'kitap' },
    { id: 'ogren', ad: 'Yeni bir şey öğrenmek', tur: 'kazan', bag: 'ogren' }
  ],
  sinav: [],
  yemek: [],
  gunler: {},
  yatis: null,
  sayac: null,
  dizi: null
});

function birlestir(veri) {
  const t = bos();
  return {
    ...t, ...veri,
    ayar: { ...t.ayar, ...veri.ayar, uyku: { ...t.ayar.uyku, ...veri.ayar?.uyku }, odak: { ...t.ayar.odak, ...veri.ayar?.odak } }
  };
}

export let bozukVeri = false;
function yukle() {
  let ham = null;
  try {
    ham = localStorage.getItem(ANAHTAR);
    return ham ? birlestir(JSON.parse(ham)) : bos();
  } catch {
    // Okunamayan veriyi silmek yerine kenara koy
    if (ham) { bozukVeri = true; try { localStorage.setItem(ANAHTAR + '.bozuk', ham); } catch {} }
    return bos();
  }
}

export const d = yukle();
let hataDinle = () => {};
export const kayitHatasi = f => { hataDinle = f; };
export function kaydet() {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); }
  catch { hataDinle(); }
}
export const gun = (k = gunu()) => (d.gunler[k] ??= {});
export const bak = k => d.gunler[k] || {};

export const gecerliYedek = v => !!v && typeof v === 'object' && v.v === 1 && !!v.ayar && Array.isArray(v.aliskanlik) && !!v.gunler && typeof v.gunler === 'object';
export function degistir(veri) {
  const y = birlestir(veri);
  for (const k of Object.keys(d)) delete d[k];
  Object.assign(d, y);
  kaydet();
}
export const sifirla = () => degistir(bos());

// --- Uyku ---
const yatDk = s => { const m = dk(s); return m >= 15 * 60 ? m - 1440 : m; }; // 23:30 -> -30
export function uykuDk(u) {
  if (!u?.yat || !u?.kalk) return null;
  const yat = yatDk(u.yat); let kalk = dk(u.kalk);
  if (kalk <= yat) kalk += 1440;
  return { yat, kalk, sure: kalk - yat };
}
// Hedefe basamak basamak iner: yatış 15, kalkış 30 dakikalık adımlarla.
export function uykuPlani() {
  const a = d.ayar.uyku;
  const b = { yat: yatDk(a.yat), kalk: dk(a.kalk) }, h = { yat: yatDk(a.hedefYat), kalk: dk(a.hedefKalk) };
  const toplam = Math.max(1, Math.ceil(Math.abs(b.yat - h.yat) / 15), Math.ceil(Math.abs(b.kalk - h.kalk) / 30));
  const yer = n => { const o = clamp(n / toplam, 0, 1); const y5 = x => Math.round(x / 5) * 5; return { yat: y5(b.yat + (h.yat - b.yat) * o), kalk: y5(b.kalk + (h.kalk - b.kalk) * o) }; };
  let n = 1; const gecmis = {};
  for (const k of Object.keys(d.gunler).filter(k => k > a.basla).sort()) {
    const u = uykuDk(d.gunler[k].uyku); if (!u) continue;
    const t = yer(n); gecmis[k] = { ...t, tuttu: u.yat <= t.yat + 30 && u.kalk <= t.kalk + 30 };
    if (gecmis[k].tuttu) n++;
  }
  return { basamak: Math.min(n, toplam), toplam, bitti: n > toplam, bu: yer(n), gecmis };
}
export const yatisHedefi = () => uykuPlani().bu.yat + 1440;           // simdiDk() ekseninde
export const aksamBasi = () => yatisHedefi() - 60;
export const vakit = () => { const s = simdiDk(); return s >= yatisHedefi() ? 'gece' : s >= Math.min(aksamBasi(), 21 * 60) ? 'aksam' : 'gunduz'; };

// --- Alışkanlık ---
export const kazan = () => d.aliskanlik.filter(a => a.tur === 'kazan' && !a.arsiv);
export const birak = () => d.aliskanlik.filter(a => a.tur === 'birak' && !a.arsiv);
export const durum = (id, k) => bak(k).al?.[id];
export function isaretle(id, deger, k = gunu()) {
  const g = gun(k); g.al ??= {};
  if (deger === undefined) delete g.al[id]; else g.al[id] = deger;
}
export const bagliIsaretle = (bag, k) => d.aliskanlik.filter(a => a.bag === bag && !a.arsiv).forEach(a => isaretle(a.id, true, k));
export const gosterAd = a => a.tur === 'birak' && d.ayar.adGizli ? [...a.ad][0] + '•••' : a.ad;

// --- Günün toplamı ---
export const odakDk = k => (bak(k).odak || []).reduce((t, o) => t + o.dk, 0);
export const kaloriTop = k => (bak(k).ogun || []).reduce((t, o) => t + (o.kcal || 0), 0);
export function adimlar(k = gunu()) {
  const g = bak(k), isler = g.isler || [];
  const l = [!!g.uyku?.kalk, ...(isler.length ? isler.map(i => !!i.bitti) : [false]), ...kazan().map(a => g.al?.[a.id] === true), !!g.ogun?.length, !!g.kapandi];
  const biten = l.filter(Boolean).length;
  return { biten, toplam: l.length, oran: biten / l.length, kalan: l.length - biten };
}

export function odakYaz(o, k) { const g = gun(k); (g.odak ??= []).push({ id: uid(), ...o }); if (o.dk >= 5) bagliIsaretle(o.tur, k); }
export const yarin = () => kaydir(gunu(), 1);
export const an = () => simdi().getTime();
