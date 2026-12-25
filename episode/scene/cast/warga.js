// cast/warga.js: villagers of the Abdul Rozak episode, defs for the rig in cast/figure.js. Same body as cast/petani.js, plain shirts, own headwear: 'caping' (woven cone hat), 'ikat' (head cloth), 'rambut' (bare hair), 'sanggul' (hair bun, woman).
import { HERO } from './costumes.js';
const OUT = '#1d1722', TAU = Math.PI * 2, HAIR = '#26202a', LWH = Hd => 2.2 * Hd.wOut / Hd.R;
const shirt = (c, d, sarong) => B => { B.band(0, 1, c); B.band(0, .3, sarong); B.hline(.3, .012, OUT); for (const p of [-2.1, -1.2, -.3, .6, 1.5, 2.4]) B.vline(p, .03, .27, .012, d); B.poly([[-.17, 1], [.17, 1], [0, .72]], '#fcfbf7', d, .012); B.vline(0, .34, .72, .010, d); };
const hair = c => { c.beginPath(); c.moveTo(-.93, .3); c.quadraticCurveTo(-.86, 1.1, 0, 1.12); c.quadraticCurveTo(.86, 1.1, .93, .3); c.quadraticCurveTo(0, .78, -.93, .3); c.closePath(); };
const TOP = {
  rambut: Hd => Hd.frame(c => { hair(c); c.lineJoin = 'round'; c.lineWidth = LWH(Hd) * .75; c.strokeStyle = OUT; c.stroke(); c.fillStyle = HAIR; c.fill(); }),
  sanggul: Hd => Hd.frame(c => { c.lineWidth = LWH(Hd) * .75; c.strokeStyle = OUT; c.beginPath(); c.arc(-.2, 1.2, .34, 0, TAU); c.stroke(); c.fillStyle = HAIR; c.fill(); hair(c); c.stroke(); c.fill(); }),
  ikat: Hd => Hd.frame(c => { c.lineJoin = 'round'; c.lineWidth = LWH(Hd) * .75; c.strokeStyle = OUT; hair(c); c.stroke(); c.fillStyle = HAIR; c.fill(); c.beginPath(); c.moveTo(-.97, .22); c.quadraticCurveTo(0, .56, .97, .22); c.lineTo(.86, .64); c.quadraticCurveTo(0, .9, -.86, .64); c.closePath(); c.stroke(); c.fillStyle = '#7a3b46'; c.fill(); }),
  caping: Hd => Hd.frame(c => { c.lineJoin = 'round'; c.lineWidth = LWH(Hd) * .8; c.strokeStyle = OUT; c.beginPath(); c.moveTo(-1.62, .34); c.quadraticCurveTo(-.5, .95, 0, 1.52); c.quadraticCurveTo(.5, .95, 1.62, .34); c.quadraticCurveTo(0, .72, -1.62, .34); c.closePath(); c.stroke(); c.fillStyle = '#d9b366'; c.fill(); }),
};
const make = (name, top, c, d, sarong, G = {}, bodyW = 1.24) => ({ name, base: c, hairCol: HAIR, brow: HAIR, browMin: 1, faceY: -.16, mouthY: -.5, capShade: .35, G: { ...HERO.G, TL: .58, th: .35, sh: .35, ...G }, bodyW, top: .86, flare: 1.08,
  hair(Hd) { Hd.side(-1, -.12, .5, .15, HAIR); Hd.side(1, -.12, .5, .15, HAIR); }, hairTop: TOP[top], costume: shirt(c, d, sarong), glove: { col: '#fcfbf7', cuff: c, flare: .12 }, boot: { col: '#8a5a34', sole: '#3a2418', lace: null }, EX: {} });
export const WARGA = [make('warga_caping', 'caping', '#c08a4a', '#7d5426', '#6b4a7a'), make('warga_rambut', 'rambut', '#5b8f6a', '#35604a', '#7a4a34', { TL: .62, th: .37, sh: .37 }, 1.1), make('warga_sanggul', 'sanggul', '#b9566a', '#7a3044', '#4a3a78', { TL: .54, th: .31, sh: .31 }, 1.2), make('warga_ikat', 'ikat', '#8a86a8', '#565272', '#8a5a34', { TL: .6 }, 1.45)];
