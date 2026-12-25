// shots/s01.js: shot 1 (hook, 0.00-3.93 s): the farmer leads his buffalo away along the paddy path, the hard-rock hill stands behind them. Unchanged since the accepted animatic v7.
import * as THREE from 'three';
import * as L from '../core/layout.js';
import { spline, seg, ss, place, focusTrack, focus } from '../core/cam.js';
import * as R6 from '../cast/figure.js';
import { PETANI } from '../cast/petani.js';
import * as KB from '../props/kerbau.js';
import * as SET from '../sets/kampung_bukit.js';

const DUR = 118 / 30;   // length of shot 1

export async function build(ctx) {
  // no moving cloud shadows (cs): their noise depends on the processor, so the hill came out ~25 % darker on GitHub Actions than in the approved still
  L.STATES.bukit.post.cs = 0; const W = await SET.build(ctx); W.state();
  const man = R6.make(ctx, PETANI), kb = await KB.build(ctx);
  const E = (t, s, o = {}) => R6.expr({ ...PETANI.EX.berat, ...o, blink: R6.blink(t, s) });
  // the pair walks slowly toward the camera; the still sits on 'kerbaunya'
  const V = .36, KX = .34, KZ = .65, CYC = 1.1, t0 = L.T(3), yaw = 1.12, go = t => (t - t0) * V, path = s => [.80 + Math.cos(yaw) * (s - 5.1), 0, Math.sin(yaw) * (s - 5.1)];
  // footfalls of the farmer: [foot, touchdown s, lift-off s, distance along the path m, side offset m (+ = his left), sole height m, extra rise on the toes m (both keep the boot out of the uneven earth)]. The two plants around 1.20 s are those of the approved still; every other plant
  // lands well past the standing foot as the camera sees it (with the even track of R6.walk every second step only drew level, which looked like walking on the spot).
  const FALLS = [['R', -2, -.86, 4.19, -.05], ['L', -1.09, .31, 4.59, -.18, .022, .03], ['R', .132, 1.41, 5.069, -.095], ['L', 1.163, 2.60, 5.439, .095, 0, .022], ['R', 2.382, 3.82, 5.95, .12, .012, .032], ['L', 3.604, 5, 6.40, .13, .022, .03], ['R', 4.83, 6, 6.76, 0]];
  const GAIT = 2.44, phase = t => 7 + (t - 1.163) / GAIT, ST = V * GAIT, SH = phase(1.2) * ST - (5.1 + go(1.2)), Lx = Math.sin(yaw), Lz = -Math.cos(yaw);
  // swing of a foot that lifts off at the given second: [from, to (part of the swing in which the boot travels), rise m, shape of the rise]; the boot passes well above the standing boot, so the two never cover each other on screen
  const SWING = { .31: [.11, .82, .2, .8], 1.41: [.06, .72, .235, .835], 2.6: [.11, .8, .224, .88] };
  const footAt = (k, t) => { const F = FALLS.filter(f => f[0] === k), i = F.findLastIndex(f => f[1] <= t), sg = k === 'L' ? 1 : -1, at = (s, l, h) => { const q = path(s); return new THREE.Vector3(q[0] + Lx * l, h, q[2] + Lz * l); }, [, t0, t1, s, l, h = 0, up = 0] = F[i], toe = ss(seg(t, t1 - .41, t1)), fy = yaw - sg * .12;
    if (t <= t1) return { p: at(s, l, h), yaw: fy, lift: up * toe, pitch: -.25 * (1 - ss(seg(t, t0, t0 + .206))) + .5 * toe };
    const n = F[i + 1], w = seg(t, t1, n[1]), [w0, w1, H, q] = SWING[t1] || [.14, .86, .235, 1.25], e = ss(seg(w, w0, w1)); return { p: at(s + (n[3] - s) * e, l + (n[4] - l) * e + sg * .06 * Math.sin(Math.PI * w), h + ((n[5] || 0) - h) * e), yaw: fy, lift: up * (1 - e) + H * Math.sin(Math.PI * w ** q) ** 1.2, pitch: .5 - .75 * w }; };
  // the weight moves over the standing foot
  const sway = spline([[-.3, 0], [.75, -.035], [1.25, 0], [1.9, .035], [3.0, .042], [4.2, .02]].map(k => [...k, 0, 0, 0, 0, 0, 0]), true);
  // the pelvis turns with the step (the chest follows a little) and sinks a little: on screen the thighs then cross under the hem of the tunic (0 at 1.20 s)
  const pelv = spline([[-.4, .6], [.13, 1], [.75, .1], [1.2, 0], [1.75, .1], [2.42, 1], [3.1, .1], [3.6, 0], [4.2, .1]].map(k => [...k, 0, 0, 0, 0, 0, 0]), true);
  // where the knees point (0 = forward, + = to his left = right on screen). In every swing the knee leads across the standing leg and the shin follows at an angle, so the two leg lines cross briefly and never run on top of each other.
  // Around 0.13 and 2.4 s the left knee points at the camera: the legs open right under the tunic. .22 / -.22 = pose of the approved still at 1.20 s
  const lead = (a, b, v) => [.18, .36, .54, .72, .88].map((w, i) => [a + (b - a) * w, v[i]]), knee = k => spline(k.map(q => [...q, 0, 0, 0, 0, 0, 0]), true);
  const knL = knee([[0, -.48], [.31, -.48], ...lead(.31, 1.163, [-.8, -.1, .88, 1.56, .69]), [1.163, .22], [1.6, .22], [2.25, -.48], [2.6, -.48], ...lead(2.6, 3.604, [-.78, .04, .6, .2, 0]), [3.604, .22], [4, .22]]);
  const knR = knee([[0, -.22], [1.41, -.22], ...lead(1.41, 2.382, [-.8, -.11, .82, 1.35, .39]), [2.382, -.22], [4, -.22]]);
  // the camera pushes in on the pair all the way and arcs to the right around them (the hill slides behind them); the pair grows, stays whole and above the caption band; at 1.20 s it equals the approved still
  const cam = spline([[0, -.42, .70, 8.38, -.13, .52, 0, 40], [1.2, 0, .642, 8.02, .02, .486, 0, 40], [2.5, .70, .62, 7.83, .15, .468, 0, 40], [DUR, 1.20, .60, 7.80, .325, .45, 0, 40]], true), camAt = t => cam(t);
  const kbAt = g => [-.70 + g * KX, 0, -1.55 + g * KZ], kbWalk = c => { const g = (c - .12) * CYC; return { pos: kbAt(g), cam: camAt(t0 + g / V) }; };
  // the tail swishes in toward the rump (0 at 1.20 s = pose of the approved still)
  const tail = spline([[0, .05], [.6, .06], [1.2, 0], [1.9, .08], [2.8, .08], [DUR, .12]].map(k => [...k, 0, 0, 0, 0, 0, 0]), true);
  // rope: tan tube with an inverted ink hull, sagging between the ring and the fist
  const rm = new THREE.MeshStandardMaterial({ color: '#e0b060', roughness: .8 }), om = new THREE.MeshBasicMaterial({ color: '#0a0709', side: THREE.BackSide }), rope = new THREE.Mesh(new THREE.BufferGeometry(), rm), hull = new THREE.Mesh(new THREE.BufferGeometry(), om); rope.castShadow = true; rope.frustumCulled = hull.frustumCulled = false; ctx.scene.add(rope, hull);
  const setRope = (a, b) => { const len = a.distanceTo(b), sag = .05 + .16 * len, at = u => { const q = a.clone().lerp(b, u); q.y -= sag * 4 * u * (1 - u); return q; }; const d = b.clone().sub(a).normalize(), tail = b.clone().addScaledVector(d, .07); const c = new THREE.CatmullRomCurve3([a, at(.2), at(.4), at(.6), at(.8), b, tail, tail.clone().add(new THREE.Vector3(.02, -.12, .02)), tail.clone().add(new THREE.Vector3(.0, -.22, .02))]);
    rope.geometry.dispose(); hull.geometry.dispose(); rope.geometry = new THREE.TubeGeometry(c, 60, .011, 8); hull.geometry = new THREE.TubeGeometry(c, 60, .020, 8); };
  const FT = focusTrack([[0, [.6, 1.1, -.4], { look: 'full' }]]);
  let feet = null, S1 = null;
  return { man, kb,
    dur: DUR, camAt,
    update(ts, tc) {
      place(ctx, camAt(ts)); const s = 5.1 + go(tc), cyc = go(tc) / CYC + .12;
      kb.draw({ pos: kbAt(go(tc)), walk: { cyc, at: kbWalk }, tail: tail(tc)[0], nod: .012 * Math.sin(tc * 3) });
      const ring = kb.ring(), S = R6.walk(man.G, q => path(q - SH), s + SH, { stride: ST, amp: .8, lean: .05 }); S.feet = { L: footAt('L', tc), R: footAt('R', tc) }; S.hipOff = [0, sway(tc)[0]];
      const op = pelv(tc)[0]; S.yaw -= .5 * op; S.twist += .5 * op; S.bob -= .018 * op;
      const pole = (y, k) => new THREE.Vector3(Math.cos(y) + Math.sin(y) * k, .08, Math.sin(y) - Math.cos(y) * k); S.feet.L.pole = pole(yaw, knL(tc)[0]); S.feet.R.pole = pole(S.yaw, knR(tc)[0]);
      const hand = new THREE.Vector3(S.pos.x - .36, .93, S.pos.z + .02), bar = { a: ring.clone(), b: hand.clone().add(hand.clone().sub(ring).normalize().multiplyScalar(.2)) };
      S.hands.R = { p: hand, kind: 'grip', bar, pole: new THREE.Vector3(-.5, -.6, .3) };
      S.hands.L = { a: [.295 + .06 * (1 - Math.cos(6.283 * (phase(tc) - phase(1.2)))), .34, -.86], kind: 'open' };
      feet = S.pos; S1 = S; man.draw({ ...S, E: E(tc, 3, { lookX: -.1 }), lookAt: [-.4, 1.15, 7.4] }, { t: tc }); setRope(ring, man.palm('R'));
      focus(ctx, FT, tc, camAt(tc));
    },
    subjects(t) { this.update(t, t); const f = k => (S1.feet && S1.feet[k] && !S1.feet[k].lift ? S1.feet[k].p || null : null); return [{ name: 'petani', head: man.J.Hc, feet, key: true, face: man.J.F, plant: { L: f('L'), R: f('R') } }]; },
    contacts(t) { this.update(t, t); const h = man.palm('R'), S = S1.hands.R.bar, d = S.b.clone().sub(S.a).normalize(), q = S.a.clone().addScaledVector(d, h.clone().sub(S.a).dot(d)); return [{ name: 'tangan kanan ↔ tali', a: h, b: q, max: .01 }]; },
    cuts: [], noDof: [], mbMin: () => 4,
  };
}
