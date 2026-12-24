import { esc, kisaGun, gunAdi, tarih, gunu, GUN, saat, sure, clamp } from './util.js';
import { uykuDk } from './store.js';

// Çubuk grafik. Dokunulan günün değeri üstteki satıra yazılır.
let no = 0;
export function cubuk({ gunler, deger, yaz, hedef, hedefYazi, mini = false, bosYazi = 'Kayıt yok' }) {
  const v = gunler.map(deger), dolu = v.filter(x => x != null);
  const tepe = Math.max(1, ...dolu, hedef || 0) * (hedef ? 1.12 : 1.04);
  const sec = v.reduce((s, x, i) => x != null ? i : s, -1), id = 'g' + (++no);
  const okuma = i => i < 0 ? 'Henüz kayıt yok.' : `${gunAdi(gunler[i])}: ${v[i] == null ? bosYazi : yaz(v[i])}`;
  const seyrek = gunler.length > 7;
  return `<div class="grafik${mini ? ' mini-g' : ''}"><div class="grafik-ust"><p class="kucuk" id="${id}" aria-live="polite">${esc(okuma(sec))}</p>${hedef && hedefYazi ? `<span class="kucuk hedef-ad">${esc(hedefYazi)}</span>` : ''}</div>
    <div class="cubuklar">${gunler.map((k, i) => `<button data-act="oku" data-hedef="${id}" data-yazi="${esc(okuma(i))}" aria-pressed="${i === sec}" aria-label="${esc(okuma(i))}"><i style="height:${v[i] ? Math.max(2, v[i] / tepe * 100) : 0}%"></i></button>`).join('')}
    ${hedef ? `<div class="hedef" style="bottom:${hedef / tepe * 100}%"></div>` : ''}</div>
    <div class="etiketler" aria-hidden="true">${gunler.map(k => `<span>${seyrek ? tarih(k).getDate() : kisaGun(k)}</span>`).join('')}</div></div>`;
}

// Her satır bir gece: yatıştan kalkışa. Kesik çerçeve o gecenin hedefi.
export function uykuSeridi(kayitlar, gecmis) {
  const l = kayitlar.map(([k, u]) => [k, uykuDk(u)]);
  const alt = Math.min(-60, ...l.map(x => x[1].yat)), ust = Math.max(600, ...l.map(x => x[1].kalk));
  const a = Math.floor(alt / 60) * 60, z = Math.ceil(ust / 60) * 60, y = m => clamp((m - a) / (z - a) * 100, 0, 100);
  const adim = z - a > 780 ? 240 : 180, cent = []; for (let m = Math.ceil(a / adim) * adim; m <= z; m += adim) cent.push(m);
  return `<div class="uyku-g"><div class="eksen" aria-hidden="true"><span></span><div>${cent.map(m => `<span style="left:${y(m)}%">${saat(m).slice(0, 2)}</span>`).join('')}</div><span></span></div>
    ${l.map(([k, u]) => { const h = gecmis[k]; return `<button class="gece" data-act="uykuDuzenle" data-gun="${k}" aria-label="${esc(gunAdi(k))}: ${saat(u.yat)} yatış, ${saat(u.kalk)} kalkış, ${sure(u.sure)}. Düzenle">
      <span>${kisaGun(k)} ${tarih(k).getDate()}</span><div class="yol"><i style="left:${y(u.yat)}%;width:${y(u.kalk) - y(u.yat)}%"></i>${h ? `<b style="left:${y(h.yat)}%;width:${y(h.kalk) - y(h.yat)}%"></b>` : ''}</div><span class="sayi">${Math.floor(u.sure / 60)}:${String(u.sure % 60).padStart(2, '0')}</span></button>`; }).join('')}</div>`;
}

// Haftanın gölü: her gün bir damla, her alışkanlık bir halka. Yapılan koyulaşır.
export function gol(gunler, al, secili) {
  const n = Math.max(1, al.length), en = 390, ic = 17, dis = 62, ara = (dis - ic) / n, bugun = gunu();
  const xs = i => 52 + i * 47.7, ys = i => i % 2 ? 128 : 74;
  const damla = gunler.map((k, i) => {
    const x = xs(i), y = ys(i), gel = k > bugun, yap = al.filter(a => a.yap(k)), tam = al.length && yap.length === al.length;
    const ad = `${GUN[tarih(k).getDay()]}, ${yap.length} / ${al.length}`;
    return `<g class="gun" ${gel ? '' : `role="button" tabindex="0" data-act="golGun" data-gun="${k}" aria-pressed="${k === secili}"`} aria-label="${ad}">
      ${al.map((a, j) => { const r = ic + ara * (j + 1), o = a.yap(k); return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${o ? '#235C82' : '#6C9FBE'}" stroke-width="${o ? 3 : 1}" opacity="${o ? .9 : gel ? .22 : .5}"/>`; }).join('')}
      <circle class="odak-halka" cx="${x}" cy="${y}" r="${ic}" fill="${tam ? '#F2C88F' : k === secili ? '#15324A' : 'var(--sis)'}" stroke="${k === bugun ? '#15324A' : 'none'}" stroke-width="1.5"/>
      <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="${tam ? '#2B2413' : k === secili ? '#EAF2F7' : 'var(--murekkep)'}" opacity="${gel ? .6 : 1}">${kisaGun(k)}</text>
      <circle cx="${x}" cy="${y}" r="24" fill="transparent"/></g>`;
  });
  return `<div class="gol"><svg viewBox="0 0 ${en} 202" role="group" aria-label="Haftanın alışkanlık halkaları">${damla.join('')}</svg></div>`;
}

// Beş haftalık küçük damlalar
export function kucukDamla(oran, yazi, gelecek) {
  const n = 4, d = Math.round(oran * n);
  return `<svg viewBox="0 0 48 48" role="img" aria-label="${esc(yazi)}">${Array.from({ length: n }, (_, i) => `<circle cx="24" cy="24" r="${6 + i * 5}" fill="none" stroke="${i < d ? '#235C82' : '#6C9FBE'}" stroke-width="${i < d ? 2.6 : .8}" opacity="${gelecek ? .2 : i < d ? .9 : .5}"/>`).join('')}${oran >= 1 ? '<circle cx="24" cy="24" r="4" fill="#F2C88F"/>' : ''}</svg>`;
}

export function cizgi(noktalar, birim) {
  if (noktalar.length < 2) return '';
  const W = 346, H = 130, v = noktalar.map(p => p[1]), lo = Math.min(...v) - .5, hi = Math.max(...v) + .5;
  const t0 = tarih(noktalar[0][0]), t1 = tarih(noktalar.at(-1)[0]);
  const x = k => 8 + (tarih(k) - t0) / Math.max(1, t1 - t0) * (W - 16), y = n => 26 + (hi - n) / (hi - lo) * (H - 44);
  const p = noktalar.map(([k, n]) => `${x(k).toFixed(1)},${y(n).toFixed(1)}`), yz = n => n.toLocaleString('tr-TR') + ' ' + birim;
  const uc = (i, a) => `<text x="${x(noktalar[i][0])}" y="${y(noktalar[i][1]) - 10}" text-anchor="${a}" font-size="14" fill="var(--murekkep)">${yz(noktalar[i][1])}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${yz(v[0])} ile başladı, son kayıt ${yz(v.at(-1))}"><polyline points="${p.join(' ')}" fill="none" stroke="#235C82" stroke-width="2" stroke-linejoin="round"/>
    ${p.map(q => { const [a, b] = q.split(','); return `<circle cx="${a}" cy="${b}" r="4" fill="#235C82" stroke="var(--sis)" stroke-width="2"/>`; }).join('')}${uc(0, 'start')}${uc(noktalar.length - 1, 'end')}</svg>`;
}
