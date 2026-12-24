// Zaman, biçim ve küçük yardımcılar
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = n => String(n).padStart(2, '0');
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Yalnızca bilgisayardaki denemede saati ileri geri almak için (?t=2026-12-24T21:00)
let kayma = 0;
export const yerel = ['localhost', '127.0.0.1'].includes(location.hostname);
if (yerel) {
  const t = new URLSearchParams(location.search).get('t');
  if (t) kayma = new Date(t).getTime() - Date.now();
}
export const simdi = () => new Date(Date.now() + kayma);

export const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const GUN_K = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
export const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Gün gece yarısında değil 05:00'te döner: geç yatan biri için gece hâlâ aynı gündür.
export const DONUM = 5;
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const gunu = (d = simdi()) => ymd(new Date(d.getTime() - DONUM * 3600e3));
export const tarih = k => { const [y, m, g] = k.split('-').map(Number); return new Date(y, m - 1, g, 12); };
export const kaydir = (k, n) => { const d = tarih(k); d.setDate(d.getDate() + n); return ymd(d); };
export const sonGunler = (n, son = gunu()) => Array.from({ length: n }, (_, i) => kaydir(son, i - n + 1));
export const haftaBasi = k => kaydir(k, -((tarih(k).getDay() + 6) % 7));
export const hafta = k => Array.from({ length: 7 }, (_, i) => kaydir(haftaBasi(k), i));
export const gunAdi = k => {
  const b = gunu();
  if (k === b) return 'Bugün';
  if (k === kaydir(b, -1)) return 'Dün';
  const d = tarih(k);
  return `${d.getDate()} ${AY[d.getMonth()]} ${GUN[d.getDay()]}`;
};
export const kisaGun = k => GUN_K[tarih(k).getDay()];
export const gunFarki = (a, b) => Math.round((tarih(b) - tarih(a)) / 864e5);

// Dakika hesabı. Gece 00-05 arası, önceki günün devamıdır (1440+).
export const dk = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
export const saat = m => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`; };
export const simdiDk = () => { const d = simdi(); const m = d.getHours() * 60 + d.getMinutes(); return m < DONUM * 60 ? m + 1440 : m; };
export const saatYaz = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const sure = m => {
  m = Math.round(m || 0);
  const h = Math.floor(m / 60), r = m % 60;
  return h && r ? `${h} sa ${r} dk` : h ? `${h} sa` : `${r} dk`;
};
export const sayac = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600); return (h ? h + ':' : '') + `${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
export const ort = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
export const binlik = n => Math.round(n).toLocaleString('tr-TR');

const S = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
export const ikon = {
  bugun: S('<path d="M7 15a5 5 0 0 1 10 0M2 15h20M6 19h12M12 4v2.5M4.6 8l1.7 1.6M19.4 8l-1.7 1.6"/>'),
  aksam: S('<path d="M15.5 3.5a6.3 6.3 0 1 0 5 8.6 5.2 5.2 0 0 1-5-8.6zM2.5 18.5c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0"/>'),
  uyku: S('<path d="M3 6v13M3 16h18v3M21 16v-2.500a3.500 3.500 0 0 0-3.500-3.500H10v6"/><circle cx="6.600" cy="12.200" r="1.800"/>'),
  aliskanlik: S('<circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="5.500"/><circle cx="12" cy="12" r="9"/>'),
  odak: S('<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.800M9.500 2.500h5"/>'),
  beslenme: S('<path d="M3 11.500h18a9 9 0 0 1-5.500 8.300h-7A9 9 0 0 1 3 11.500zM12 8.500c0-3 2-5 5-5 0 3-2 5-5 5z"/>'),
  ekran: S('<rect x="6.500" y="2.500" width="11" height="19" rx="2.800"/><path d="M10.800 18.500h2.400"/>'),
  defter: S('<path d="M12 6.500C10 5 7 4.500 3 4.800v13.400c4-.3 7 .2 9 1.800 2-1.600 5-2.100 9-1.800V4.800c-4-.3-7 .2-9 1.700zM12 6.500V20"/>'),
  rapor: S('<path d="M3 16c2.500 0 2.500-7 5-7s2.500 9 5 9 2.500-13 5-13c1.500 0 2 2 3 3"/>'),
  ayar: S('<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>'),
  goz: S('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'),
  gozKapali: S('<path d="M3 10c2 2.800 5 4.500 9 4.500s7-1.700 9-4.500M12 14.500V18M6.500 13.300 5 16M17.500 13.300 19 16"/>'),
  kapat: S('<path d="M6 6l12 12M18 6 6 18"/>')
};
export const tik = '<span class="halka"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></span>';
