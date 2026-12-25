// sets/lembah.js: the valley of shots 3-7. A river runs along Z toward the camera; LEFT bank = village (bamboo houses, palms), RIGHT bank = dike and dry cracked rice fields;
// upstream the river passes between two steep hard-rock hills ("bukit padas"). The big one stands on the right bank, between the upper river and the fields.
// Metres, Y up, water level y = 0, fields at y = 2.4. build(ctx) -> { objs, H(x, z), rx(z) river centre, update(t) water flow, route: { show(k, t) } water-route line of shot 6, state }.
// Everything seeded; the water is a pure function of t.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import * as LIB from '../materials/lib.js';
import * as KP from './kampung_bukit.js';
const { rng, fbm, sst, pn, bake, G } = M, PI = Math.PI, TAU = PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const col = h => new THREE.Color(h), h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

L.STATES.lembah = { ...L.STATES.bukit, post: { ...L.STATES.bukit.post, cs: 0 }, shadow: { half: 62, cx: 4, cz: -34, dist: 150, near: 10, far: 300, bias: -.00025, normalBias: .04 }, label: 'valley morning: same sun as the village path of shot 1' };

export const HW = 4.6, FIELD = 2.4, rx = z => -3.4 + 2.4 * Math.sin(z * .05 + .7);
const BIG = { x: 18.5, z: -64, s: 1.12, sy: 1.28 }, LOW = { x: -27, z: -92, s: 1.0, sy: 1.1 }, SRC = { x: -4.5, z: -92, y: 2.2 };   // the two rock hills; SRC = foot of the hill as rockHill() builds it
const saw = (v, p) => Math.abs(v - p * Math.round(v / p));
function ground(x, z) {   // -> [height, zone]: 0 river bed, 1 bank, 2 grass, 3 dry field, 4 field bund, 5 dike path
  const d = x - rx(z), n = fbm(x * .8 + 40, z * .8 + 90, 3) - .5, m = fbm(x * .07 + 3, z * .07 + 8, 3) - .5, a = Math.abs(d);
  if (a < HW - .7) return [-1.1, 0]; const r = sst(HW - .7, d > 0 ? HW + 3.4 : HW + 4.2, a), low = lerp(-1.1, d > 0 ? FIELD + .35 : 1.5, r);
  if (d < 0) return [low + n * .22 * r + (a > HW + 5 ? m * 2.2 * sst(HW + 5, HW + 16, a) : 0), a < HW + .9 ? 1 : 2];
  if (a < HW + 3.4) return [low + n * .16 * r, a < HW + .9 ? 1 : 2]; if (a < HW + 5.2) return [FIELD + .35 + n * .05, 5];
  const inF = sst(-41, -38, z) * (1 - sst(40, 46, x)); if (inF < .5) return [FIELD + .2 + n * .2 + (z < -40 ? sst(-40, -60, z) * 1.0 : 0) + m * 1.2 * (1 - inF), 2];
  const b = Math.min(saw(z + 2 + .5 * Math.sin(x * .3), 9.5), saw(a - HW - 5.4, 12.5)); return b < .55 ? [FIELD + .34 * (1 - sst(.2, .55, b)) + n * .06, 4] : [FIELD + n * .03, 3]; }
export const H = (x, z) => ground(x, z)[0];

// cracked clay: irregular plates with dark gaps (seamless cell pattern), n plates per tile
const crackTex = () => M.memo('lembah_retak', () => { const N = 9, c = (i, j) => { const a = ((i % N) + N) % N, b = ((j % N) + N) % N; return [i + .12 + .76 * h1(a * 3.1 + b * 17.7), j + .12 + .76 * h1(a * 11.3 + b * 5.9), h1(a * 7.7 + b * 2.3)]; };
  return bake(768, (u, v) => { const wx = (pn(u, v, 9, 4) - .5) * .5, wy = (pn(u, v, 9, 14) - .5) * .5, x = u * N + wx, y = v * N + wy, X = Math.floor(x), Y = Math.floor(y); let d1 = 9, d2 = 9, p1 = null, p2 = null;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const p = c(X + i, Y + j), d = Math.hypot(p[0] - x, p[1] - y); if (d < d1) { d2 = d1; p2 = p1; d1 = d; p1 = p; } else if (d < d2) { d2 = d; p2 = p; } }
    const e = (d2 * d2 - d1 * d1) / (2 * Math.hypot(p1[0] - p2[0], p1[1] - p2[1])), w = .05 + .035 * pn(u, v, 5, 7), k = sst(w * .55, w * 1.5, e), g = .90 + .16 * (p1[2] - .5) + .10 * (pn(u, v, 40, 3) - .5), l = lerp(.27, g, k);
    return [l, l * lerp(.86, .99, k), l * lerp(.74, .97, k), k * .8 + .2 * sst(0, .3, e)]; }, { strength: 5 }); });

function river(parent) {   // ribbon that follows the river: u across, v along; bright streaks and foam run with the current
  const t1 = M.memo('lembah_air', () => bake(512, (u, v) => { const f = (k, q, s) => pn((u * k) % 1, v, q, s), a = pn(u, v, 5, 3), st = Math.abs(f(4, 5, 11) - .5) * 2, s2 = Math.abs(f(6, 4, 27) - .5) * 2, line = (1 - sst(.03, .10, st)) * sst(.42, .60, a) + (1 - sst(.02, .08, s2)) * sst(.55, .7, pn(u, v, 4, 31)), k = clamp(line), b = .74 + .2 * a;
    return [lerp(b, 1, k), lerp(b, 1, k), lerp(b, 1, k), .4 * a + .35 * f(4, 6, 19) + .25 * k]; }, { strength: 2.6 }));
  const maps = ['map', 'normalMap'].map(k => { const q = t1[k].clone(); q.needsUpdate = true; return q; }), NX = 26, NZ = 300, P = [], C = [], U = [], I = [], deep = col('#1f8fa0'), mid = col('#4fc0b8'), foam = col('#f4fffb'); let s = 0;
  for (let j = 0; j <= NZ; j++) { const z = 26 - 190 * Math.pow(j / NZ, 1.35), z0 = 26 - 190 * Math.pow(Math.max(0, j - 1) / NZ, 1.35); s += Math.hypot(z - z0, rx(z) - rx(z0));
    for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, e = Math.abs(u), W = u < 0 ? HW + 1.9 : HW + 1.15, x = rx(z) + u * W, c = deep.clone().lerp(mid, sst(.25, .85, e + .25 * (fbm(x * .3, z * .12 + 5, 2) - .5))).lerp(foam, .8 * sst(.80, .90, e + .12 * (fbm(x * 2 + 7, z * 1.1, 3) - .5))); P.push(x, .02 * Math.sin(z * .9 + u * 3), z); C.push(c.r, c.g, c.b); U.push(u * .75, s / 13); } }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: maps[0], normalMap: maps[1], normalScale: new THREE.Vector2(.55, .55), roughness: .16, metalness: 0, envMapIntensity: .85 })); m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return t => maps.forEach(q => q.offset.set(0, (t * .115) % 1)); }

// water route of shot 6: from the upper river, through the rock (dashes), out at the foot of the hill and along the dike into the fields
function route(parent) {
  const y = (x, z, o = .28) => [x, H(x, z) + o, z], inlet = [rx(-58) + 3.4, .35, -58], A = [inlet, [4, 1.6, -59], [10, 2.8, -58], [15, 3.4, -53], [17.8, 3.6, -45]], B = [[17.8, 3.6, -45], y(17.6, -41.5), y(16.4, -36), y(15.9, -28), y(15.5, -21), y(15.2, -15.5)], br = [[y(16.1, -30.4), y(22, -30.6), y(29, -30.3)], [y(15.5, -21), y(21, -21.2), y(27, -20.8)], [y(15.7, -25), y(10, -25.3), y(6.4, -25)]];
  const g = new THREE.Group(); parent.add(g); const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(.10, 1.05, 1.9) }), core = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.6, 2.9) }), ink = new THREE.MeshBasicMaterial({ color: '#0c1830', side: THREE.BackSide }), parts = [];
  const over = m => { const q = m.clone(); q.depthTest = false; q.depthWrite = false; return q; }, litO = over(lit), inkO = over(ink), coreO = over(core), cv = p => new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)));
  const tube = (c, u0, u1, r, a, b, x, k0, k1) => { const pts = Array.from({ length: 9 }, (_, i) => c.getPointAt(lerp(u0, u1, i / 8))), q = new THREE.CatmullRomCurve3(pts); [[r * 1.55, b, 5], [r, a, 6], [r * .42, x, 7]].forEach(([w, m, o]) => { const e = new THREE.Mesh(new THREE.TubeGeometry(q, 12, w, 8), m); e.renderOrder = o; e.frustumCulled = false; if (o === 7) e.position.y = r * .75; g.add(e); parts.push([e, k0, k1]); }); };
  const cA = cv(A), cB = cv(B), nA = 11; for (let i = 0; i < nA; i++) tube(cA, i / nA, (i + .62) / nA, .34, litO, inkO, coreO, .55 * i / nA, .55 * (i + 1) / nA);
  for (let i = 0; i < 12; i++) tube(cB, i / 12, (i + 1) / 12, .27, lit, ink, core, .55 + .3 * i / 12, .55 + .3 * (i + 1) / 12); br.forEach((b, n) => { const c = cv(b); for (let i = 0; i < 5; i++) tube(c, i / 5, (i + 1) / 5, .19, lit, ink, core, .78 + .2 * i / 5 + n * .004, .8 + .2 * (i + 1) / 5); });
  // ring at the inlet
  const ring = [[1.5, .24, litO, 6], [1.5, .40, inkO, 5]].map(([R, r, m, o]) => { const e = new THREE.Mesh(new THREE.TorusGeometry(R, r, 10, 36), m); e.rotation.x = -PI / 2; e.position.set(...inlet); e.renderOrder = o; g.add(e); return e; });
  return { g, pts: { inlet, out: B[0] }, show(k, t = 0) { g.visible = k > 0; if (k <= 0) return; parts.forEach(([e, a]) => { e.visible = k >= a; }); const s = 1 + .12 * Math.sin(t * 5); ring.forEach(e => e.scale.setScalar(s)); } }; }

export async function build(ctx) {
  const root = new THREE.Group(); root.name = 'lembah'; ctx.scene.add(root); ctx.setRange(.1, 4000); const R = rng(53);
  // ground: one grid, dense around the river and the near fields; dry fields get the cracked clay material
  const nx = 250, nz = 430, P = [], C = [], U = [], I = [[], []], Z = [], pal = { bed: col('#6d7f63'), wet: col('#8a7a55'), g1: col('#8dba57'), g2: col('#5f973d'), dry: col('#d9b27c'), dry2: col('#c2935c'), bund: col('#b9a45a'), bund2: col('#9a8544'), path: col('#d0a273') };
  for (let j = 0; j <= nz; j++) { const z = 24 - 200 * (Math.exp(3.1 * j / nz) - 1) / (Math.exp(3.1) - 1);
    for (let i = 0; i <= nx; i++) { const x = 5 + 95 * Math.sinh(3.6 * (i / nx * 2 - 1)) / Math.sinh(3.6), [h, zone] = ground(x, z), n = fbm(x * 1.7 + 7, z * 1.7 + 70, 3), m = fbm(x * .3 + 7, z * .3 + 20, 2), green = pal.g1.clone().lerp(pal.g2, clamp(n * .9 + m * .5 - .2)); P.push(x, h, z); U.push(x, z); Z.push(zone);
      const c = zone === 0 ? pal.bed : zone === 1 ? pal.wet.clone().lerp(green, .35 * n) : zone === 3 ? pal.dry.clone().lerp(pal.dry2, clamp(m * 1.3 - .2)) : zone === 4 ? pal.bund.clone().lerp(pal.bund2, n) : zone === 5 ? pal.path.clone().lerp(green, sst(.45, .75, n) * .5) : x - rx(z) > 0 && z > -40 ? green.lerp(pal.bund, .08 + .3 * m) : green; if (zone === 2 || zone === 1) c.multiplyScalar(x - rx(z) > 0 ? .62 : .8); C.push(c.r * 1.18, c.g * 1.18, c.b * 1.18); } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I[[a, a + 1, b, b + 1].every(q => Z[q] === 3) ? 1 : 0].push(a, a + 1, b, a + 1, b + 1, b); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gg.setIndex(I[0].concat(I[1])); gg.addGroup(0, I[0].length, 0); gg.addGroup(I[0].length, I[1].length, 1); gg.computeVertexNormals();
  const gm = LIB.dry_ground({ col: '#ffffff', tile: 2.2 }).clone(); gm.vertexColors = true; const ct = crackTex(), tl = k => { const q = ct[k].clone(); q.needsUpdate = true; q.repeat.set(1 / 5.2, 1 / 5.2); return q; }, cm = new THREE.MeshStandardMaterial({ map: tl('map'), normalMap: tl('normalMap'), vertexColors: true, roughness: .95, envMapIntensity: .5 });
  const gr = new THREE.Mesh(gg, [gm, cm]); gr.receiveShadow = gr.castShadow = true; gr.frustumCulled = false; root.add(gr);
  const flow = river(root);

  // rocks in and along the river, with foam collars
  let rk = new THREE.IcosahedronGeometry(1, 5), q = rk.attributes.position; for (let i = 0; i < q.count; i++) { const k = .82 + .3 * fbm(q.getX(i) * 1.3 + 5, q.getY(i) * 1.3 + q.getZ(i) * 1.1 + 9, 2); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k * .72, q.getZ(i) * k); } rk.deleteAttribute('uv'); rk.deleteAttribute('normal'); rk = mergeVertices(rk, 1e-4); rk.computeVertexNormals();
  const rocks = [], collar = []; for (let i = 0; i < 95; i++) { const z = 14 - 100 * Math.pow(R(), 1.2), s = R() < .5 ? -1 : 1, e = R() < .18 ? .35 + .35 * R() : .92 + (s < 0 ? .42 : .26) * R(), x = rx(z) + s * HW * e, r = .22 + .75 * R() * R() + (e > .8 ? .12 : 0); rocks.push([x, Math.max(-.05, H(x, z)) + r * .12, z, r, R() * TAU]); if (H(x, z) < -.02) collar.push([x, .05, z + r * .15, r * 1.28, R() * TAU]); }
  KP.scatter(root, KP.only(KP.paint(rk, '#a99a86')), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .7 }), rocks); const cg = new THREE.CircleGeometry(1, 60); { const p = cg.attributes.position; for (let i = 1; i < p.count; i++) { const a = (i - 1) / 60 * TAU, k = 1 + .09 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 5 + 2) + .03 * Math.sin(a * 9); p.setXY(i, p.getX(i) * k, p.getY(i) * k * 1.12); } } cg.rotateX(-PI / 2); KP.scatter(root, KP.only(KP.paint(cg, '#eefaf6')), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), collar, false);

  // grass on the banks (green near the water, straw-coloured at the fields), dead rice stubble on the cracked clay
  const green = [], straw = [], tall = [], stub = []; for (let i = 0; i < 30000; i++) { const z = 13 - 60 * Math.pow(R(), 1.5), x = rx(z) + (R() < .5 ? -1 : 1) * (HW + .6 + (R() < .62 ? 3.6 : 16) * R()), [h, zone] = ground(x, z), d = x - rx(z); if (zone !== 2 && zone !== 4 && !(zone === 1 && R() < .4)) continue; if ((Math.abs(x - rx(-13) + 6.3) < 1.3 && z > -13.6 && z < -7) || (d > 6 && d < 9 && z < -29 && z > -46) || (d > 0 && z > -30 && fbm(x * .55 + 3, z * .4 + 60, 2) < .37)) continue; const it = [x, h - .02, z, (.8 + R() * .9) * (d > 0 ? .8 : 1), R() * TAU]; if (zone === 4 || (d > HW + 2.8 && R() < .45)) straw.push(it); else (R() < .86 ? green : tall).push(it); }
  for (let z = 10; z > -38; z -= .8 + Math.max(0, -z) * .012) for (let x = 5; x < 34; x += .8 + Math.max(0, -z) * .010) { const [h, zone] = ground(x, z); if (Math.abs(x - 13) < (z > 3 ? 1.1 : 2.6) && z > -1.6) continue; if (zone === 3 && h1(x * 3.3 + z * 7.1) < .7) stub.push([x + (R() - .5) * .25, h - .02, z + (R() - .5) * .25, (.7 + R() * .7), R() * TAU]); }
  KP.scatter(root, KP.blades(11, .30, .014, .8, .12, 6, '#5c8f38', '#b2d463'), KP.leafMat(), green); KP.scatter(root, KP.blades(10, .26, .013, .9, .12, 16, '#9c8740', '#e0cb80'), KP.leafMat(), straw); KP.scatter(root, KP.blades(13, .85, .016, .8, .14, 7, '#4f8a38', '#b8d468'), KP.leafMat(), tall); KP.scatter(root, KP.blades(8, .34, .012, 1.3, .06, 5, '#a88343', '#e6c981'), KP.leafMat(), stub);

  // the two rock hills with jungle on the ledges
  const F = await import('./town_foliage.js'); for (const [B, seed] of [[BIG, 1], [LOW, 50]]) { const g = new THREE.Group(); g.scale.set(B.s, B.s * B.sy, B.s); g.position.set(B.x - SRC.x * B.s, -.6 - SRC.y * B.s * B.sy, B.z - SRC.z * B.s); root.add(g); const top = KP.rockHill(g), sh = [], at = (x, y, z, r, sd) => sh.push({ x: x * B.s + g.position.x, y: y * B.s * B.sy + g.position.y, z: z * B.s + g.position.z, r, seed: sd });
    top.forEach((t, k) => { for (let i = 0; i < 6; i++) { const a = .1 + 3.3 * h1(k * 9 + i + seed), r = t.rad(a) * (.83 + .1 * h1(i + k + seed)), x = t.x + Math.cos(a) * r; at(x, t.y - .15 + t.tilt(x), t.z + Math.sin(a) * r * .8, .5 + 1.0 * h1(i * 3 + k + seed), 100 + k * 8 + i + seed); } }); for (let i = 0; i < 5; i++) at(top[7].x - 4 + i * 2, top[7].y - .3 + top[7].tilt(top[7].x - 4 + i * 2), top[7].z + 1.2, 1.1 + .7 * h1(i + 55), 300 + i + seed);
    for (let i = 0; i < 26; i++) { const a = -.2 + PI * 1.15 * (i / 25), rr = 17.8 * B.s + h1(i + seed) * 3, x = B.x + Math.cos(a) * rr, z = B.z + Math.sin(a) * rr * .92; if (Math.abs(x - rx(z)) < HW + (B === BIG ? 5 : 1.2) || (B === BIG && (Math.abs(x - 17.6) < 2.6 || x < 5.5) && z > -52)) continue; sh.push({ x, z, y: H(x, z) - .2, r: 1.2 + 1.3 * h1(i + 9 + seed), seed: i + 1 + seed }); } await F.build(ctx, { shrubs: sh, parent: root }); }
  KP.mountains(root);

  // village on the left bank, palms and bananas; a few palms behind the fields
  const put = (x, z, s, k) => [x, H(x, z) - .1, z, s, k]; const PM = [KP.palm(3, 9.2), KP.palm(8, 7.6), KP.palm(21, 10.6)], bark = KP.leafMat({ roughness: .75 });
  [[[-13.4, -16, 1, 0], [-20, -29, 1, 2], [-15.5, -47, 1, 4], [30, -44, .9, 1], [-24, -58, 1, 3]], [[-16.8, -20, 1, 1], [-12.6, -35, 1, 3], [-23, -45, 1, 5], [36, -40, 1, 2]], [[-19, -11, .9, 2], [-14.5, -27, .95, 4], [-19.5, -38, .95, 1], [-13.6, -58, .9, 0], [41, -46, 1, 5]]].forEach((l, i) => KP.scatter(root, PM[i], bark, l.map(a => put(...a))));
  [[[-11.6, -13.5, 1.2, 0], [-13.2, -24.5, 1.3, 2], [-17.5, -33, 1.4, 1], [-12.4, -43, 1.3, 4]], [[-12.8, -12.6, 1.0, 1], [-11.8, -31, 1.1, 3], [-14.4, -39, 1.2, 5]]].forEach((l, i) => KP.scatter(root, KP.banana(i ? 9 : 4), KP.leafMat({ roughness: .5 }), l.map(a => put(...a))));
  KP.house(root, -15.6, H(-15.6, -31) + .05, -31, .95, 1.0); KP.house(root, -17.2, H(-17.2, -42) + .05, -42, .8, 1.05); KP.house(root, -20.5, H(-20.5, -21.5) + .05, -21.5, 1.05, 1.0);

  const sky = await (await import('../world/sky_simple.js')).build(ctx, { state: 'spring' }); sky.dome.onBeforeRender = (r, s, cam) => { sky.dome.position.setFromMatrixPosition(cam.matrixWorld); sky.dome.updateMatrixWorld(); sky.dome.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, sky.dome.matrixWorld); };
  ctx.setState('lembah', false, true); sky.set('spring'); sky.U.uCover.value = .5; sky.U.uSeed.value = 11.9; sky.U.uZen.value.set(.08, .26, .86); sky.U.uMid.value.set(.20, .48, 1.10); sky.bake('lembah');
  return { root, H, rx, update: flow, route: route(root), state: 'lembah' };
}
