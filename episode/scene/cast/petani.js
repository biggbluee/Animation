// cast/petani.js: the farmer of the Abdul Rozak episode, def for the rig in cast/figure.js.
// Own costume drawing; body proportions come from the engine at run time: indigo tunic, brown tied headband, cream towel over the RIGHT shoulder (phi < 0).
import { HERO } from './costumes.js';
const OUT = '#1d1722', TAU = Math.PI * 2, LWH = Hd => 2.2 * Hd.wOut / Hd.R;
const I = { c: '#3d4a9e', d: '#29326f', l: '#6472c4' }, K = { c: '#8f5a2c', d: '#5f3818', l: '#bb8148' }, T = { c: '#f6e9c8', d: '#cdb588', s: '#b8642f' }, HAIR = '#26202a';
const side = (Hd, sg) => Hd.fx * sg < -.75;

function tunic(B) {
  B.band(0, 1, I.c); B.band(0, .07, I.d); B.hline(.085, .007, I.l);
  for (const [p, a, b] of [[.62, .1, .34], [-.95, .1, .3], [1.5, .1, .4], [2.6, .1, .4], [-2.4, .1, .4]]) B.vline(p, a, b, .009, I.d);   // folds
  B.poly([[-.17, 1], [.17, 1], [0, .66]], '#fcfbf7', I.d, .012);                                                                        // open neck
  B.vline(0, .44, .66, .009, I.d); for (const v of [.48, .57]) B.spot(.05, v, c => { c.beginPath(); c.arc(0, 0, .012, 0, TAU); c.fillStyle = T.c; c.fill(); });
  B.poly([[.42, .2], [.78, .2], [.78, .36], [.42, .36]], '#5563b4', I.d, .008);                                                          // one sewn patch
  // towel on the right shoulder: front fall and back fall, thick outline like the body, striped end
  for (const [p0, p1, v0] of [[-1.72, -.86, .36], [Math.PI + .5, Math.PI + 1.36, .5]]) {
    B.poly([[p0, v0], [p1, v0], [p1 + .1, .84], [p1 + .22, 1], [p0 - .1, 1]], T.c, OUT, .026);
    B.panel(p0, p1, v0 + .05, v0 + .085, T.s, 6); B.panel(p0, p1, v0 + .11, v0 + .13, T.s, 6); B.vline((p0 + p1) / 2 + .06, v0 + .16, .9, .008, T.d); }
}
// folded brown head cloth: a band around the forehead with a small front fold, knot and two tails on the character's left
function ikat(Hd) {
  Hd.frame(c => { const q = Hd.fx * .1, lw = LWH(Hd) * .75; c.lineJoin = 'round'; c.strokeStyle = OUT; c.lineWidth = lw;
    c.beginPath(); c.moveTo(-.9, .44); c.quadraticCurveTo(-.72, 1.03, 0, 1.03); c.quadraticCurveTo(.72, 1.03, .9, .44); c.closePath(); c.stroke(); c.fillStyle = HAIR; c.fill(); c.beginPath(); c.arc(0, 0, .9, 1.75, 2.15); c.lineWidth = .05; c.strokeStyle = '#575064'; c.stroke(); c.lineWidth = lw; c.strokeStyle = OUT;
    if (!side(Hd, -1)) for (const p of [[[.9, .5], [1.42, .62], [1.36, .3]], [[.9, .46], [1.3, .12], [1.04, .02]]]) { c.beginPath(); c.moveTo(...p[0]); c.lineTo(...p[1]); c.lineTo(...p[2]); c.closePath(); c.stroke(); c.fillStyle = K.c; c.fill(); }
    c.beginPath(); c.moveTo(-.985 + q, .24); c.quadraticCurveTo(0, .56, .985 + q, .24); c.lineTo(.87 + q, .6); c.quadraticCurveTo(q, .86, -.87 + q, .6); c.closePath(); c.stroke(); c.fillStyle = K.c; c.fill();
    if (Hd.back < .5) { c.beginPath(); c.moveTo(-.2 + q * 2, .42); c.lineTo(q * 2, .9); c.lineTo(.24 + q * 2, .42); c.closePath(); c.fillStyle = K.l; c.fill(); c.lineWidth = lw * .45; c.stroke(); }
    c.beginPath(); c.moveTo(-.93 + q, .41); c.quadraticCurveTo(0, .76, .93 + q, .41); c.lineWidth = .035; c.strokeStyle = K.d; c.stroke();
    if (!side(Hd, -1)) { c.beginPath(); c.arc(.92 + q, .44, .12, 0, TAU); c.lineWidth = lw * .8; c.strokeStyle = OUT; c.stroke(); c.fillStyle = K.l; c.fill(); } });
}
export const PETANI = {
  name: 'petani', base: I.c, hairCol: HAIR, brow: HAIR, browMin: 1, faceY: -.16, mouthY: -.5, capShade: .35,
  G: { ...HERO.G, TL: .58, th: .35, sh: .35 }, bodyW: 1.26, top: .86, flare: 1.06,
  hair(Hd) { Hd.frame(c => { c.beginPath(); c.rect(-1.2, .5, 2.4, .8); c.fillStyle = HAIR; c.fill(); }); Hd.side(-1, -.12, .5, .15, HAIR); Hd.side(1, -.12, .5, .15, HAIR); },
  hairTop: ikat, costume: tunic,
  glove: { col: '#fcfbf7', cuff: I.c, flare: .12 }, boot: { col: '#8a5a34', sole: '#3a2418', lace: null },
  EX: { berat: { open: .52, browA: 1, browY: .06, browTilt: -.6, smile: -.45, mw: .13 } },
};
// left leg and left boot one tone apart from the right ones, so the two feet stay readable on a phone where they pass each other. The rig draws the farther leg first and reads legCol once per leg, before its boot; set n = 0 before every draw.
const LEFT = { leg: '#443a50', boot: { ...PETANI.boot, col: '#47291a', sole: '#22150f' } };
export function twoTone(ctx) {
  const T = { n: 0, man: null, k: 'L' }, f = ctx.camera.position.clone();
  T.def = { ...PETANI, get boot() { return T.k === 'L' ? LEFT.boot : PETANI.boot; },
    get legCol() { ctx.camera.getWorldDirection(f); const J = T.man.J, z = k => J['an' + k].dot(f) + J['kn' + k].dot(f), far = z('L') > z('R') ? 'L' : 'R'; T.k = T.n++ ? (far === 'L' ? 'R' : 'L') : far; return T.k === 'L' ? LEFT.leg : OUT; } };
  return T;
}
export const demo = async ctx => { const R6 = await import('./figure.js'), W = [PETANI, PETANI, PETANI, PETANI], F = W.map(d => R6.make(ctx, d));
  ctx.setState('studio', false, true); const g = new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(60, 60), new ctx.THREE.MeshStandardMaterial({ color: '#b9b2a6', roughness: .95 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; ctx.scene.add(g);
  return { dur: 1, update(t) { [1.57, 1.1, -1.4, 1.2].forEach((yaw, i) => F[i].draw({ ...R6.stand(F[i].G, [(i % 2) * 1.25 - .62, i < 2 ? 1.95 : 0, 0], yaw, t, { seed: i }), E: R6.expr({ ...PETANI.EX.berat }) }, { t })); ctx.setCam([0, 1.95, 7.6], [0, 1.95, 0], 31); ctx.setFocus(7, { max: 0 }); } }; };
