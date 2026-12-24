// Bugün ekranındaki su. Gün tamamlandıkça dalgalar yatışır, güneşin yansıması bütünleşir.
import { simdiDk, clamp } from './util.js';
import { yatisHedefi, uykuPlani, vakit } from './store.js';

const RENK = {
  gunduz: { gok: ['#B9D2E2', '#E6EDF0'], su: '#8DB6CD', cizgi: '#4F86A8', isik: '#F6D3A0' },
  aksam: { gok: ['#A9C1D8', '#EBDCD0'], su: '#86A9C3', cizgi: '#4B7899', isik: '#F4C48C' },
  gece: { gok: ['#94AEC8', '#C9D7E2'], su: '#7C9DB8', cizgi: '#456D8C', isik: '#EEF3F6' }
};
export const gokRengi = () => RENK[vakit()].gok[0];

let kare = 0, durdur = null;
export function manzaraKapat() { cancelAnimationFrame(kare); durdur?.(); durdur = null; }

export function manzaraAc(tuval, oran) {
  manzaraKapat();
  const c = tuval.getContext('2d'), sade = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, son = 0, durgun = clamp(tuval._oran ?? oran, 0, 1);
  const boy = () => {
    const p = Math.min(devicePixelRatio || 1, 3);
    W = tuval.clientWidth; H = tuval.clientHeight;
    tuval.width = W * p; tuval.height = H * p; c.setTransform(p, 0, 0, p, 0, 0);
  };
  const ciz = t => {
    const v = vakit(), r = RENK[v], sis = getComputedStyle(document.documentElement).getPropertyValue('--sis').trim();
    const ufuk = H * .66, s = simdiDk(), kalk = Math.max(300, uykuPlani().bu.kalk), yat = yatisHedefi();
    // Güneş uyanıştan 21:00'e, ay oradan yatışa ve ötesine yürür
    const gunBit = 21 * 60, ay = s >= gunBit;
    const o = ay ? clamp((s - gunBit) / Math.max(120, yat + 60 - gunBit), 0, 1) : clamp((s - Math.min(kalk, 720) + 30) / (gunBit - Math.min(kalk, 720) + 60), 0, 1);
    const R = ay ? 19 : 25, x = W * (.16 + .68 * o), y = ufuk - R * .35 - Math.sin(Math.PI * (.08 + .84 * o)) * H * .17;

    let g = c.createLinearGradient(0, 0, 0, ufuk); g.addColorStop(0, r.gok[0]); g.addColorStop(1, r.gok[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, ufuk + 1);
    c.fillStyle = r.isik; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    if (ay) { c.fillStyle = g; c.beginPath(); c.arc(x + 9, y - 5, R * .86, 0, 7); c.fill(); }

    g = c.createLinearGradient(0, ufuk, 0, H); g.addColorStop(0, r.su); g.addColorStop(.5, r.su); g.addColorStop(1, sis);
    c.fillStyle = g; c.fillRect(0, ufuk, W, H - ufuk);

    const kaba = 1 - durgun, dalga = (px, d, hiz) => Math.sin(px * .021 / d + t * .0006 * hiz) * .6 + Math.sin(px * .047 / d - t * .00041 * hiz + d * 9) * .4;
    // Yansıma: her ince şerit dalga kadar kayar, su durulunca tek parça olur
    const yy = ufuk + (ufuk - y) * .5 + 6;
    c.fillStyle = r.isik; c.globalAlpha = .82;
    for (let i = -R; i < R; i += 2) {
      const sy = yy + i; if (sy < ufuk + 2) continue;
      const en = Math.sqrt(Math.max(0, R * R - i * i)), d = (sy - ufuk) / 60;
      const kay = (Math.sin(sy * .55 + t * .0021) + Math.sin(sy * .23 - t * .0013)) * (1 + 15 * kaba) * Math.min(1, .35 + d);
      if (kaba > .25 && Math.sin(sy * 1.7 + t * .0011) > 1.35 - kaba) continue;
      // Hilalin yansıması da hilal olsun (dikeyde aynalı)
      let sag = en;
      if (ay) { const q = (R * .86) ** 2 - (i - 5) ** 2; if (q > 0) sag = Math.min(en, 9 - Math.sqrt(q)); }
      if (sag > -en) c.fillRect(x + kay - en, sy, en + sag, 1.6 + .5 * durgun);
    }
    c.globalAlpha = 1;
    // Dalga çizgileri ufka doğru sıklaşır
    c.strokeStyle = r.cizgi; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const u = (i + 1) / 9, by = ufuk + Math.pow(u, 1.7) * (H - ufuk) * .86, gen = (0.35 + u * 8.5) * (kaba * .95 + .05);
      c.globalAlpha = (.5 - u * .36); c.lineWidth = .8 + u * .8; c.beginPath();
      for (let px = -6; px <= W + 6; px += 6) { const py = by + dalga(px + i * 137, .5 + u, 1 + u * .6) * gen; px < 0 ? c.moveTo(px, py) : c.lineTo(px, py); }
      c.stroke();
    }
    c.globalAlpha = .55; c.lineWidth = 1; c.beginPath(); c.moveTo(0, ufuk); c.lineTo(W, ufuk); c.stroke(); c.globalAlpha = 1;
  };
  const don = t => {
    if (!tuval.isConnected) return;
    if (t - son > 32) { durgun += (oran - durgun) * (1 - Math.exp(-Math.min(1000, t - son) / 900)); son = t; tuval._oran = durgun; ciz(t); }
    kare = requestAnimationFrame(don);
  };
  boy();
  const yeni = () => { boy(); ciz(son || 4000); };
  addEventListener('resize', yeni); durdur = () => removeEventListener('resize', yeni);
  if (sade) { durgun = oran; ciz(4000); } else { ciz(performance.now()); kare = requestAnimationFrame(don); }
  return { oranla(y) { oran = y; if (sade) { durgun = y; ciz(4000); } } };
}
