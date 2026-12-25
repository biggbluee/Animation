// sets/kampung_bukit.js: tropical West Java village below a hill of hard layered rock ("bukit padas"): raised earth path between flooded rice fields, green terraces, coconut palms,
// banana plants, a bamboo house, the rock hill with jungle at its foot, hazy blue mountains and a cumulus sky. Real metres, Y up; the path runs along Z, the hill stands at z = -92.
// build(ctx) -> { pathX(z), H(x, z) ground height, state() (light 'bukit' = copy of 'hill' with a lower side sun) }. Everything seeded, no Math.random. View cone: camera near (0, 1, 7.5) looking to -Z.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import * as LIB from '../materials/lib.js';
const { G, rng, fbm, sst } = M, PI = Math.PI, TAU = PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const D3 = (x, y, z) => new THREE.Vector3(x, y, z).normalize(), col = h => new THREE.Color(h), h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
L.STATES.bukit = { ...L.STATES.hill, sun: D3(-.80, .47, .40), col: [1, .93, .79], I: 8.2, env: .72, post: { ...L.POST_HILL, sat: 1.2, contrast: .9, expo: .96, vig: .18 }, shadow: { half: 58, cx: 0, cz: -46, dist: 140, near: 10, far: 280, bias: -.00025, normalBias: .04 }, label: 'village morning: low warm sun from the left, slightly behind the camera' };

export const pathX = z => .3 + 1.6 * Math.sin(z * .125);
const HILL = { x: -4.5, z: -92, y: 5.2 }, TZ = -42, STEP = 5.6, RISE = 1.05, wob = x => 2.1 * Math.sin(x * .13) + 1.2 * Math.sin(x * .31 + 1);
const saw = (v, p) => Math.abs(v - p * Math.round(v / p));
function ground(x, z) {   // -> [height, zone, id]: 0 path, 1 grass bund / verge, 2 paddy bed, 3 terrace tread, 4 terrace riser
  const p = Math.abs(x - pathX(z)), n = fbm(x * .9 + 40, z * .9 + 90, 3) - .5, far = TZ - z + wob(x);
  if (far > 0) { const k = Math.min(5, Math.floor(far / STEP)), f = far / STEP - Math.floor(far / STEP), hi = k < 5 ? k * RISE : 5 * RISE + (far - 5 * STEP) * .05; const lip = k < 5 ? .22 * (1 - sst(.05, .12, f)) : 0;
    return [.1 + hi + lip + n * .05, f < .13 && k < 5 ? 4 : 3, k * 7 + Math.floor((x + 80 + k * 5) / 13)]; }
  const w = 1.32 + .12 * n; if (p < w) return [.0 + n * .05 - .03 * Math.exp(-((p - .55) ** 2) / .03), 0, 0];
  if (p < 2.15) return [.07 * sst(w, w + .2, p) + n * .08 - .42 * sst(1.8, 2.15, p), 1, 0];
  const b = Math.min(saw(z + 3 + .5 * Math.sin(x * .4), 9), saw(x + 1.5, 13)); return b < .5 ? [lerp(-.05, -.42, sst(.22, .5, b)) + n * .06, 1, 0] : [-.42, 2, Math.floor((z + 7.5) / 9)]; }
export const H = (x, z) => ground(x, z)[0];

export function blades(n, h, w, bend, spread, seed, c0, c1) {   // one tuft: n tapered curved blades (4 triangles each) with vertex colours and soft up normals
  const R = rng(seed), P = [], N = [], C = [], a = col(c0), b = col(c1), V = (p, k) => { P.push(...p); N.push(0, .92, .4); const c = a.clone().lerp(b, k); C.push(c.r, c.g, c.b); };
  for (let i = 0; i < n; i++) { const an = R() * TAU, r = spread * Math.sqrt(R()), hh = h * (.6 + .5 * R()), be = bend * (.5 + R()) * hh, ca = Math.cos(an), sa = Math.sin(an), x0 = ca * r, z0 = sa * r, ta = R() * PI, tx = Math.cos(ta) * w, tz = Math.sin(ta) * w;
    const at = (u, s) => [x0 + ca * be * u * u + tx * s * (1 - u * .8), hh * u * (1 - .18 * u * bend), z0 + sa * be * u * u + tz * s * (1 - u * .8)];
    for (const [u0, u1] of [[0, .5], [.5, 1]]) { V(at(u0, -1), u0); V(at(u0, 1), u0); V(at(u1, 1), u1); V(at(u0, -1), u0); V(at(u1, 1), u1); V(at(u1, -1), u1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; }
export const leafMat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .62, metalness: 0, envMapIntensity: .7, ...o });
export function scatter(parent, geo, mat, list, cast = true) { const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(); list.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.rotation.set(q[5] || 0, q[4] || 0, q[6] || 0); o.scale.setScalar(q[3] || 1); if (q[7]) o.scale.y *= q[7]; o.updateMatrix(); m.setMatrixAt(i, o.matrix); const v = .86 + .28 * h1(i * 3.1 + list.length); m.setColorAt(i, new THREE.Color(v, v, v * .95)); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; }
export const paint = (g, hex) => { const c = col(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
export const only = g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(k)) q.deleteAttribute(k); return q; };

function strip(P, N, C, pts, cA, cB) {   // leaf blade as a V-shaped strip along pts [{ p, s (side vector), w, n }]
  for (let i = 0; i < pts.length - 1; i++) for (const sg of [-1, 1]) { const A = pts[i], B = pts[i + 1], e = q => q.p.clone().addScaledVector(q.s, sg * q.w).addScaledVector(q.n, -q.w * .35), v = [A.p, e(A), e(B), A.p, e(B), B.p];
    v.forEach((q, j) => { P.push(q.x, q.y, q.z); const nn = A.n.clone().addScaledVector(A.s, sg * .35).normalize(); N.push(nn.x, nn.y, nn.z); const c = [0, 3, 5].includes(j) ? cB : cA; C.push(c.r, c.g, c.b); }); } }
export function palm(seed, h) {   // coconut palm: ringed leaning trunk, 15 arched fronds of separate leaflets, coconuts
  const R = rng(seed), P = [], N = [], C = [], lean = .9 + R() * .9, la = R() * TAU, at = u => new THREE.Vector3(Math.cos(la) * lean * u * u, h * u, Math.sin(la) * lean * u * u), top = at(1), parts = [];
  const c = new THREE.CatmullRomCurve3([0, .33, .66, 1].map(at)), tr = new THREE.TubeGeometry(c, 40, .15, 9), p = tr.attributes.position, cc = new Float32Array(p.count * 3), a = col('#a5896a'), b = col('#6d5641');
  for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 10), q = c.getPointAt(ring / 40), k = (ring % 2 ? 1 : .86) * (1.25 - .45 * ring / 40) * (ring < 3 ? 1.3 - ring * .1 : 1); p.setXYZ(i, q.x + (p.getX(i) - q.x) * k, p.getY(i), q.z + (p.getZ(i) - q.z) * k); const m = ring % 2 ? a : b; cc.set([m.r, m.g, m.b], i * 3); } tr.setAttribute('color', new THREE.BufferAttribute(cc, 3)); parts.push(only(tr));
  for (let i = 0; i < 9; i++) { const s = new THREE.SphereGeometry(.15, 10, 8), q = i * 2.4; s.translate(top.x + Math.cos(q) * .27, top.y - .22 - (i % 3) * .13, top.z + Math.sin(q) * .27); parts.push(only(paint(s, i % 3 ? '#8fae3c' : '#c9973d'))); }
  const dark = col('#2f7a2c'), lite = col('#9ccb43');
  for (let i = 0; i < 17; i++) { const an = i * 2.39996 + R() * .3, up = .95 - 1.15 * (i / 17) + R() * .15, len = 2.9 + R() * .7, dir = new THREE.Vector3(Math.cos(an), 0, Math.sin(an)), sd = new THREE.Vector3(-dir.z, 0, dir.x);
    const fr = u => top.clone().addScaledVector(dir, len * u * (1 - .1 * u)).add(new THREE.Vector3(0, len * (up * u - (.75 + up * .5) * u * u), 0));
    for (let j = 0; j < 22; j++) { const u = .1 + .9 * j / 21, q = fr(u), ll = .85 * Math.sin(PI * clamp(.12 + u * .84)) + .1, tn = fr(Math.min(1, u + .02)).sub(fr(u - .02)).normalize();
      for (const sg of [-1, 1]) { const d = sd.clone().multiplyScalar(sg).addScaledVector(tn, .75).add(new THREE.Vector3(0, -.34 - .3 * u, 0)).normalize(), e = q.clone().addScaledVector(d, ll), w = tn.clone().multiplyScalar(.062), mid = q.clone().lerp(e, .55).add(new THREE.Vector3(0, .05, 0)), cA = dark.clone().lerp(lite, .25 + .5 * R());
        for (const t of [[q.clone().sub(w), q.clone().add(w), mid.clone().add(w)], [q.clone().sub(w), mid.clone().add(w), mid.clone().sub(w)], [mid.clone().sub(w), mid.clone().add(w), e]]) t.forEach(v => { P.push(v.x, v.y, v.z); N.push(dir.x * .25, .92, dir.z * .25); C.push(cA.r, cA.g, cA.b); }); } }
    const rb = only(paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, .25, .5, .75, 1].map(fr)), 8, .03, 4), '#a8b85a')); parts.push(rb); }
  const lv = new THREE.BufferGeometry(); lv.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lv.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); lv.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); parts.push(lv); return G.merge(parts); }
export function banana(seed) { const R = rng(seed), P = [], N = [], C = [], tr = new THREE.CylinderGeometry(.09, .14, 1.5, 9); tr.translate(0, .75, 0);
  for (let i = 0; i < 9; i++) { const an = i * 2.39996, len = 1.7 + R() * .5, up = 1.05 - .09 * i, dir = new THREE.Vector3(Math.cos(an), 0, Math.sin(an)), s = new THREE.Vector3(-dir.z, 0, dir.x), pts = [];
    for (let j = 0; j <= 9; j++) { const u = j / 9; pts.push({ p: new THREE.Vector3(0, 1.4, 0).addScaledVector(dir, len * u * .85).add(new THREE.Vector3(0, len * (up * u - (.55 + .5 * up) * u * u), 0)), s, w: .27 * Math.pow(Math.sin(PI * clamp(.06 + u * .94)), .6), n: new THREE.Vector3(0, 1, 0).addScaledVector(dir, .3).normalize() }); }
    strip(P, N, C, pts, col('#4f9a34').lerp(col('#8cc63f'), R() * .6), col('#c8dd72')); }
  const lv = new THREE.BufferGeometry(); lv.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lv.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); lv.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return G.merge([only(paint(tr, '#a9b86a')), lv]); }

export function rockHill(parent) {   // stack of irregular fractured slabs, each with a dark recess below and grass on the ledge
  const R = rng(77), NA = 260, side = [], grass = [], U = [], top = []; let y = HILL.y - 3, r = 16.5;
  const layers = [[6.2, 16.8], [1.5, 16.0], [5.6, 15.0], [1.2, 13.9], [5.2, 12.4], [1.5, 10.9], [3.4, 9.2], [1.3, 6.6]];
  const P = [], C = [], uv = [], gP = [], gC = [], cA = col('#e0bd8c'), cB = col('#b8926a'), cC = col('#f4dbb0'), g1 = col('#6aa836'), g2 = col('#3f7f2c');
  const tilt = x => .10 * (x - HILL.x) + .5 * Math.sin(x * .45);   // dipping strata
  layers.forEach(([h, rr], k) => { const ox = HILL.x + (R() - .5) * 1.6 + k * .62, oz = HILL.z - k * .1, seed = k * 17.3;
    const rad = a => { const b1 = Math.floor(a / TAU * 19 + h1(k) * 9), b2 = Math.floor(a / TAU * 47 + h1(k + 5) * 9); return rr * (1 + .30 * (fbm(Math.cos(a) * 1.7 + seed, Math.sin(a) * 1.7 + 9, 3) - .5) * 2) + 1.7 * (h1(b1 + seed) - .5) + .7 * (h1(b2 + seed * 2) - .5); };
    const prof = [[0, .93], [.09, .985], [.3, 1], [.62, .985], [.88, .99], [1, .945]], base = a => { const t = h1(Math.floor(a / TAU * 19 + h1(k) * 9) + seed * 3); return cA.clone().lerp(t > .5 ? cC : cB, .75 * Math.abs(t - .5) * 2).multiplyScalar(k % 2 ? .92 : 1.04); };
    const pt = (a, q) => [ox + Math.cos(a) * rad(a) * q[1], y + h * q[0] + tilt(ox + Math.cos(a) * rad(a)), oz + Math.sin(a) * rad(a) * q[1] * .8];
    for (let i = 0; i < NA; i++) { const a0 = i / NA * TAU, a1 = (i + 1) / NA * TAU, c = base((a0 + a1) / 2);
      for (let j = 0; j < prof.length - 1; j++) { const A = pt(a0, prof[j]), B = pt(a1, prof[j]), E = pt(a1, prof[j + 1]), F = pt(a0, prof[j + 1]); for (const q of [A, E, B, A, F, E]) { P.push(...q); const sh = j === 0 ? .62 : 1; C.push(c.r * sh, c.g * sh, c.b * sh); } for (const [a, q] of [[a0, A], [a1, E], [a1, B], [a0, A], [a0, F], [a1, E]]) uv.push(a * rr, q[1]); }
      // ledge: grass lip with a ragged edge
      const e = a => .955 + .035 * Math.sin(a * 23 + seed) + .02 * Math.sin(a * 61 + seed * 2), A = pt(a0, [1.03, e(a0)]), B = pt(a1, [1.03, e(a1)]), O = [ox, y + h * 1.03 + .15 + tilt(ox), oz], A2 = [A[0], A[1] - h * .1 - .5 * (.5 + .5 * Math.sin(a0 * 37 + seed) * Math.sin(a0 * 83)), A[2]], B2 = [B[0], B[1] - h * .1 - .5 * (.5 + .5 * Math.sin(a1 * 37 + seed) * Math.sin(a1 * 83)), B[2]], g = g1.clone().lerp(g2, h1(Math.floor(i / 5) + seed));
      for (const q of [A, O, B, A2, A, B, A2, B, B2]) { gP.push(...q); gC.push(g.r, g.g, g.b); } }
    top.push({ x: ox, y: y + h, z: oz, rad, tilt }); y += h * .985; });
  const mk = (p, c, u, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (u) g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const rm = LIB.desert_rock({ col: '#fbf0e0', tileU: 9, tileV: 5 }).clone(); rm.vertexColors = true; rm.normalScale?.set(1.3, 1.3); mk(P, C, uv, rm); mk(gP, gC, null, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide, envMapIntensity: .6 }));
  return top; }
export function mountains(parent) { const R = [[-330, 95, '#5f8f86', 3.1, 120], [-620, 210, '#5a84a6', 8.4, 230], [-1100, 400, '#6f97c4', 14.2, 420]];
  for (const [z0, h, c, s, w] of R) { const nx = 150, nz = 26, g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5, x = (u - .5) * w * 7, rg = 1 - Math.abs(2 * fbm(u * 5 + s, v * 1.6 + s, 4) - 1), pk = fbm(u * 4 + s * 2, 3.3, 3); p.setXYZ(i, x, -6 + h * Math.sin(PI * Math.min(1, v * 1.0) * .5) * (.25 + 1.05 * pk * rg), z0 + w * .5 - v * w); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 1, envMapIntensity: .8, side: THREE.DoubleSide })); parent.add(m); } }
export function house(parent, x, y, z, ry, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g); const post = M.timber('#7a5638'), wall = LIB.burlap ? M.matte('#d9b77c') : null, trim = M.matte('#8a5a34'), dark = M.matte('#3a2a26'), roof = LIB.pantiles({ col: '#b4553a' });
  for (const a of [-2.3, 0, 2.3]) for (const b of [-1.7, 1.7]) g.add(G.mesh(new THREE.BoxGeometry(.18, .7, .18), post, a, .35, b));
  g.add(G.mesh(new THREE.BoxGeometry(5.4, .16, 4.2), post, 0, .75, .2)); g.add(G.mesh(new THREE.BoxGeometry(4.8, 2.3, 3.4), wall, 0, 1.95, -.1));
  for (let i = -5; i <= 5; i++) g.add(G.mesh(new THREE.BoxGeometry(.05, 2.3, .04), trim, i * .46, 1.95, 1.61)); for (const h of [.95, 1.95, 3.0]) g.add(G.mesh(new THREE.BoxGeometry(4.85, .08, .05), trim, 0, h, 1.62));
  g.add(G.mesh(new THREE.BoxGeometry(.95, 1.8, .06), dark, -.6, 1.72, 1.64)); g.add(G.mesh(new THREE.BoxGeometry(1.0, .8, .06), dark, 1.35, 2.1, 1.64));
  for (const sg of [-1, 1]) { const q = new THREE.BoxGeometry(6.2, .14, 3.2); G.boxUV(q); const m = G.mesh(q, roof, 0, 3.95, sg * 1.3); m.rotation.x = sg * .62; g.add(m); } const ga = new THREE.CylinderGeometry(.01, 2.05, 1.45, 3, 1); ga.scale(1, 1, 1);
  g.add(G.mesh(new THREE.BoxGeometry(4.7, 1.0, 1.7), wall, 0, 3.5, -.1)); g.add(G.mesh(new THREE.BoxGeometry(6.3, .16, .3), post, 0, 4.88, 0)); return g; }

export async function build(ctx) {
  const root = new THREE.Group(); root.name = 'kampung_bukit'; ctx.scene.add(root); ctx.setRange(.1, 4000);
  // ground: one grid that follows the path, dense near the camera, vertex colours over a neutral earth texture
  const nx = 190, nz = 460, P = [], C = [], U = [], I = [], pal = { path: col('#d0a273'), path2: col('#ae8056'), g1: col('#8dba57'), g2: col('#659a40'), mud: col('#6a5a3c'), riser: col('#4f7f2e') }, T3 = ['#8fcb45', '#72b839', '#b4d455', '#5fa836', '#a3cf4b'].map(col);
  for (let j = 0; j <= nz; j++) { const z = 8.6 - 150 * (Math.exp(4.2 * j / nz) - 1) / (Math.exp(4.2) - 1), fx = pathX(z) * sst(-70, -40, z);
    for (let i = 0; i <= nx; i++) { const x = fx + 62 * Math.sinh(5 * (i / nx * 2 - 1)) / Math.sinh(5), [h, zone, id] = ground(x, z), n = fbm(x * 1.7 + 7, z * 1.7 + 70, 3), m = fbm(x * .35 + 7, z * .35 + 20, 2); P.push(x, h, z); U.push(x, z);
      const c = zone === 0 ? pal.path.clone().lerp(pal.path2, clamp(n * 1.5 - .35 + .35 * Math.exp(-((Math.abs(x - pathX(z)) - .55) ** 2) / .02))) : zone === 2 ? pal.mud.clone() : zone === 3 ? T3[((id % 5) + 5) % 5].clone().multiplyScalar(.86 + .28 * n) : zone === 4 ? pal.riser.clone().multiplyScalar(.7 + .5 * n) : pal.g1.clone().lerp(pal.g2, clamp(n * .9 + m * .5 - .2)); C.push(c.r * 1.18, c.g * 1.18, c.b * 1.18); } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gg.setIndex(I); gg.computeVertexNormals();
  const gm = LIB.dry_ground({ col: '#ffffff', tile: 2.2 }).clone(); gm.vertexColors = true; const gr = new THREE.Mesh(gg, gm); gr.receiveShadow = true; gr.castShadow = true; gr.frustumCulled = false; root.add(gr);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(120, 52), LIB.water_still(ctx, { col: '#5c8f98', tile: 3, opacity: .82 })); w.rotation.x = -PI / 2; w.position.set(0, -.34, -16.5); w.receiveShadow = true; root.add(w);

  // rice in rows, denser near; grass on bunds and the path edge
  const R = rng(31), hw = z => (8 - z) * .235 + 1.6, rice = [], grass = [], tall = [], rfar = [];
  for (let z = 5.5; z > -41; z -= .27 + Math.max(0, -z) * .004) { const W = hw(z); for (let x = Math.ceil(-W / .27) * .27; x < W; x += .27 + Math.max(0, -z) * .003) { const q = ground(x, z); if (q[1] === 2 && TZ - z + wob(x) < -.3) rice.push([x + (R() - .5) * .07, -.42, z + (R() - .5) * .07, .85 + R() * .35, R() * TAU]); } }
  for (let i = 0; i < 15000; i++) { const z = 7.2 - 49 * Math.pow(R(), 1.7), W = hw(z), x = (R() * 2 - 1) * W, q = ground(x, z), p = Math.abs(x - pathX(z)); if (q[1] !== 1 || (z > 2.6 && p < 2.4 && R() < .5) || (p < 1.5 && R() < .45)) continue; (R() < .93 || z > 1.5 ? grass : tall).push([x, q[0] - .01, z, (.7 + R() * .7) * (p < 1.55 ? .7 : 1), R() * TAU]); }
  for (let z = -43; z > -73; z -= .75) { const W = hw(z); for (let x = -W; x < W; x += .75) { const q = ground(x, z); if (q[1] === 3 && q[2] % 4 !== 1) rfar.push([x + R() * .3, q[0] - .05, z + R() * .3, 1.0 + R() * .5, R() * TAU]); } }
  scatter(root, blades(11, .62, .011, .55, .07, 5, '#5a953c', '#c4de70'), leafMat(), rice); scatter(root, blades(9, .17, .009, .9, .09, 6, '#5c8f38', '#b2d463'), leafMat(), grass); scatter(root, blades(13, .46, .012, .8, .1, 7, '#588a38', '#cadc78'), leafMat(), tall); scatter(root, blades(12, .8, .05, .7, .3, 8, '#70a846', '#c4de70'), leafMat(), rfar, false);
  // foreground: tall soft grass in the bottom left corner (the path fills the right one), pebbles on the path
  const fg = []; for (let i = 0; i < 46; i++) { const s = R() < .62 ? -1 : 1, z = 4.3 + R() * 1.1, D = 7.5 - z, x = s * (D * .2 * (.94 + R() * .4)), q = [x, H(x, z) - .03, z, .75 + R() * .55, R() * TAU]; if (s < 0) fg.push(q); } scatter(root, blades(12, .36, .010, .7, .07, 9, '#568636', '#bad266'), leafMat(), fg);
  // close the gap in the near-left grass where the paddy water showed as a small blue patch in the first frames
  const gap = []; for (let i = 0; i < 18; i++) { const x = -.78 - .36 * h1(i * 7.3 + 1), z = 4.25 + 1.15 * ((i + .5) / 18); gap.push([x, Math.max(H(x, z), -.36) - .03, z, .7 + .35 * h1(i * 3.7), h1(i * 5.9) * TAU]); } for (let i = 0; i < 9; i++) { const x = -.74 - .16 * h1(i * 4.1 + 2), z = 5.15 + .055 * i; gap.push([x, Math.max(H(x, z), -.36) - .03, z, .6 + .25 * h1(i * 2.3), h1(i * 6.7) * TAU]); } scatter(root, blades(16, .34, .012, .6, .07, 9, '#4d7c32', '#8fb850'), leafMat(), gap, false);
  const st = new THREE.DodecahedronGeometry(.05, 1), peb = []; for (let i = 0; i < 420; i++) { const z = 6.5 - 34 * Math.pow(R(), 1.5), e = R() < .7 ? (R() < .5 ? -1 : 1) * (.95 + R() * .4) : (R() * 2 - 1) * 1.1, x = pathX(z) + e; peb.push([x, H(x, z) + .004, z, .35 + R() * R() * 1.5, R() * TAU, R(), 0, .6]); } scatter(root, only(paint(st, '#b79c80')), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), peb);
  // hoof prints
  const hp = [], hg = new THREE.CircleGeometry(.075, 14); hg.rotateX(-PI / 2); for (let i = 0; i < 26; i++) { const z = -2 - i * .55, x = pathX(z) - .35 + (i % 2) * .5; hp.push([x, H(x, z) + .012, z, 1, R()]); } scatter(root, only(paint(hg, '#8a5a36')), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), hp, false);

  const top = rockHill(root); mountains(root);
  // palms and bananas (3 variants each kept light)
  const bark = leafMat({ roughness: .75 }), PM = [palm(3, 9.2), palm(8, 7.6), palm(21, 10.6)];
  const pl = [[[6.2, -27, 1.0], [-8.6, -40, .95], [10.6, -52, .9], [-14, -58, 1], [15, -74, 1]], [[8.2, -33, 1], [-10.8, -44, 1], [13, -60, 1], [4.8, -72, .9]], [[-6.4, -46, .9], [9.4, -43, .95], [17, -66, 1], [-19, -72, 1]]];
  pl.forEach((q, i) => scatter(root, PM[i], bark, q.map(([x, z, s], k) => [x, H(x, z) - .1, z, s, k * 2.1 + i])));
  const bn = [banana(4), banana(9)]; [[[4.6, -19.5, 1.05], [5.6, -21, 1.25], [-7.2, -34, 1.2], [8.0, -37.5, 1.3]], [[5.3, -18.6, .85], [-6.2, -35.5, 1.1], [-9.6, -36, 1.3], [6.8, -23, 1.2], [11, -46, 1.4]]].forEach((q, i) => scatter(root, bn[i], leafMat({ roughness: .5 }), q.map(([x, z, s], k) => [x, H(x, z) - .05, z, s * 1.15, k * 1.7 + i])));
  house(root, 6.9, H(6.9, -40), -40, -.35, 1.0); house(root, -9.2, H(-9.2, -50.5), -50.5, .4, 1.0);
  // bamboo fence along the right verge
  const bam = M.matte('#c9a14e', .6), bamD = M.matte('#9d7633', .7); for (let i = 0; i < 13; i++) { const z = -5.2 - i * 1.15, x = pathX(z) + 1.72, h = .82 + .1 * h1(i), a = G.mesh(new THREE.CylinderGeometry(.034, .038, h, 9), i % 2 ? bam : bamD, x, H(x, z) + h / 2 - .06, z); a.rotation.z = (h1(i + 3) - .5) * .12; root.add(a); if (i < 12) for (const y of [.36, .64]) { const z1 = z - 1.15, x1 = pathX(z1) + 1.72; root.add(G.mesh(G.tube([[x, H(x, z) + y, z + .1], [x1, H(x1, z1) + y + .02, z1 - .1]], .026, 7), bam)); } }
  // jungle at the foot and on the ledges of the hill (town_foliage crowns)
  const F = await import('./town_foliage.js'), sh = []; for (let i = 0; i < 64; i++) { const a = -.15 + PI * 1.3 * (i / 63) - .3, rr = 16.6 + (h1(i) * 3.4), x = HILL.x + Math.cos(a) * rr * 1.12, z = HILL.z + Math.sin(a) * rr * .92, s = 1.3 + 1.5 * h1(i + 9); sh.push({ x, z, r: s, y: H(x, z) - .2 + (h1(i + 4) > .6 ? .7 : 0), seed: i + 1 }); }
  top.forEach((t, k) => { for (let i = 0; i < 5; i++) { const a = .25 + 2.6 * h1(k * 9 + i), r = t.rad(a) * (.83 + .1 * h1(i + k)); sh.push({ x: t.x + Math.cos(a) * r, z: t.z + Math.sin(a) * r * .8, y: t.y - .15 + t.tilt(t.x + Math.cos(a) * r), r: .45 + .95 * h1(i * 3 + k), seed: 100 + k * 8 + i }); } });
  for (let i = 0; i < 5; i++) sh.push({ x: top[7].x - 4 + i * 2, z: top[7].z + 1.2, y: top[7].y - .3 + top[7].tilt(top[7].x - 4 + i * 2), r: 1.0 + .6 * h1(i + 55), seed: 300 + i });
  await F.build(ctx, { shrubs: sh, parent: root });

  const sky = await (await import('../world/sky_simple.js')).build(ctx, { state: 'spring' });
  sky.dome.onBeforeRender = (r, s, cam) => { sky.dome.position.setFromMatrixPosition(cam.matrixWorld); sky.dome.updateMatrixWorld(); sky.dome.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, sky.dome.matrixWorld); };
  const state = () => { ctx.setState('bukit', false, true); sky.set('spring'); sky.U.uCover.value = .5; sky.U.uSeed.value = 11.9; sky.U.uZen.value.set(.08, .26, .86); sky.U.uMid.value.set(.20, .48, 1.10); sky.bake('bukit'); ctx.setState('bukit', false, true); };
  return { root, sky, pathX, H, state };
}
