// shots/s02_07.js: shots 2-7 (3.93-27.60 s). Every shot = { a, b (first and last frame of the approved shot list), set, build(ctx, W, C) -> { camAt(u), update(u), ft, subjects? } }; u = seconds since the start of the shot.
// W = the built set, C = { man (farmer), warga() (villagers, made on first use) }. Cameras keep the subjects above the caption zone (62-76 % of the height).
import * as THREE from 'three';
import { spline, seg, ss, focusTrack } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import * as A from '../cast/acting.js';
import { PETANI } from '../cast/petani.js';
const E = (t, s, o = {}) => R6.expr({ ...PETANI.EX.berat, ...o, blink: R6.blink(t, s) }), UP = -Math.PI / 2;
const still = (W, x, z) => [x, W.H(x, z), z];
const planted = (W, S) => { for (const k of ['L', 'R']) S.feet[k].p.y = W.H(S.feet[k].p.x, S.feet[k].p.z); return S; };   // both boots on the uneven earth

export const SHOTS = [
  // 2 "Kebun kelapanya pun sudah lebih dulu dijual.": he walks away between his coconut palms, head down
  { n: 2, a: 118, b: 204, set: 'kebun', build(ctx, W, { man }) {
    const cam = spline([[0, .95, 1.55, 4.9, .15, .12, -6, 40], [2.87, .75, 1.6, 4.1, .15, .22, -6, 40]], true), path = s => [W.pathX(-s), W.H(W.pathX(-s), -s), -s];
    return { camAt: cam, ft: focusTrack([[0, [.3, 1.1, -2.6], { look: 'wide' }]]), update(u) { const S = planted(W, R6.walk(man.G, path, 1.9 + .62 * u, { stride: .92, amp: .8, lean: .12 })); S.head = { ...S.head, pitch: -.24, yaw: -.12 }; man.draw({ ...S, E: E(u, 3) }, { t: u }); return S; } }; } },

  // 3 "Semua itu demi air yang sebenarnya mengalir dekat kampungnya.": low over the river, the village on the bank
  { n: 3, a: 204, b: 325, set: 'lembah', build(ctx, W, { man }) {
    const cam = spline([[0, W.rx(9) - 2.0, 1.5, 9.8, W.rx(-26) - 3.0, 2.3, -26, 42], [4.03, W.rx(9) - 2.6, 1.9, 7.6, W.rx(-26) - 3.3, 2.5, -26, 42]], true), at = still(W, W.rx(-13) - 6.5, -13);
    return { camAt: cam, ft: focusTrack([[0, [W.rx(-7), .5, -7], { look: 'wide' }]]), update(u) { const S = planted(W, R6.stand(man.G, at, .15, u, { seed: 2 })); man.draw({ ...S, E: E(u, 4), lookAt: [W.rx(-6) + 1, .1, -3] }, { t: u }); return S; } }; } },

  // 4 "Airnya ada, tetapi sawah warga masih harus menunggu hujan.": river on the left, dry cracked fields on the right; on "tetapi" (frame 364) the camera slides over to the fields
  { n: 4, a: 325, b: 463, set: 'lembah', build(ctx, W, { man }) {
    const cam = spline([[0, 2.2, 7.4, 13, -1.2, 1.2, -18, 48], [1.3, 2.6, 7.3, 12.6, .2, 1.2, -18, 48, .8], [2.7, 5.6, 7.1, 11.6, 4.6, 1.5, -18, 48], [4.6, 6.0, 6.9, 10.8, 5.1, 1.6, -18, 48]], true), at = still(W, W.rx(-4) + 8.3, -4);
    return { camAt: cam, ft: focusTrack([[0, [W.rx(-6), 0, -6], { look: 'wide' }], [1.3, [8, 2.4, -6], { look: 'wide', pull: 1 }]]), update(u) { const S = planted(W, R6.stand(man.G, at, -.75, u, { seed: 5 })); man.draw({ ...A.over(S, A.hips({ k: 1 })), E: E(u, 5), lookAt: [16, 2.4, -13] }, { t: u }); return S; } }; } },

  // 5 "Di kampungnya di Tasikmalaya, aliran sungai melewati bukit padas yang curam.": up along the steep rock from the river
  { n: 5, a: 463, b: 608, set: 'lembah', build(ctx, W, { man }) {
    const cam = spline([[0, W.rx(-26) + .6, 1.5, -26, 2.6, 4.2, -64, 56], [1.97, W.rx(-26) + .9, 1.9, -27, 3.6, 5.9, -64, 56], [4.83, W.rx(-26) + 1.4, 2.5, -28.5, 4.2, 6.5, -64, 56]], true), at = still(W, W.rx(-44) + 6.8, -44);
    return { camAt: cam, ft: focusTrack([[0, [6, 6, -52], { look: 'wide' }]]), update(u) { const S = planted(W, R6.stand(man.G, at, -1.35, u, { seed: 6 })); man.draw({ ...S, E: E(u, 6), lookAt: [10, 22, -56] }, { t: u }); return S; } }; } },

  // 6 "Ia ingin memahat jalur agar sebagian airnya bisa dibawa ke persawahan.": the route line grows from the river, through the hill, into the fields; he points along it
  { n: 6, a: 608, b: 749, set: 'lembah', build(ctx, W, { man }) {
    const cam = spline([[0, 13.6, 8.2, 7.4, 8.6, -1.0, -40, 46], [4.7, 13.9, 8.8, 6.4, 8.8, -1.2, -40, 46]], true), at = still(W, 10.6, -14);
    return { camAt: cam, line: u => .02 + .98 * ss(seg(u, .35, 3.5)), ft: focusTrack([[0, [10.6, 3.5, -14], { look: 'wide' }]]), update(u) { const S = planted(W, R6.stand(man.G, at, -2.55, u, { seed: 7 })); man.draw({ ...A.over(S, A.point([0, 5.2, -17.5], { side: 'L', k: ss(seg(u, .2, .9)) })), E: E(u, 7) }, { t: u }); return S; } }; } },

  // 7 "Sebagian warga menertawakannya.": he stands in front, the laughing villagers are dark shapes against the sky
  { n: 7, a: 749, b: 828, set: 'lembah', build(ctx, W, { man, warga }) {
    const V = warga(), X = 13, Z = 0, cam = spline([[0, X + .2, 3.5, Z + 8.6, X + .05, 2.95, Z, 38], [2.63, X + .1, 3.5, Z + 8.0, X + .05, 2.98, Z, 38]], true);
    const POS = [[-1.38, -1.9, 1.15], [-.74, -2.9, 1.45], [.74, -2.8, 1.7], [1.42, -1.9, 2.0]];
    return { camAt: cam, ft: focusTrack([[0, [X, 3.6, Z], { look: 'full' }]]), update(u) {
      V.forEach((p, i) => { const [x, z, yaw] = POS[i], S = planted(W, R6.stand(p.G, still(W, X + x, Z + z), yaw, u, { seed: i + 11 })), t = u + i * .37, k = ss(seg(u, -.3 + i * .08, .15 + i * .08)), L = A.laugh(t, { belly: i % 3 !== 1, hz: 2.6 + .3 * i, k }), P = i === 1 ? { ...L, ...A.point([X - .1, 3.7, Z], { side: 'R', k }), E: L.E, head: L.head } : L; const T = A.over(S, P); T.bob = (T.bob || 0) + .018 * Math.abs(Math.sin(t * 8)) * k; p.draw(T, { t: u }); });
      const S = planted(W, R6.stand(man.G, still(W, X, Z), 1.42, u, { seed: 8 })); S.head = { ...S.head, pitch: -.16, yaw: .1 }; man.draw({ ...S, E: E(u, 8, { lookX: .15 }) }, { t: u }); return S; } }; } },
];
export const STATE = { kebun: 'kebun', lembah: 'lembah' };
