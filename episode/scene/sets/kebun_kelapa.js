// sets/kebun_kelapa.js: coconut grove of shot 2. A footpath runs along Z (away from the camera) between rows of tall palms; grass, ferns, fallen coconuts and fronds on the ground, the rock hill of shot 1 far behind.
// Metres, Y up. build(ctx) -> { H(x, z), pathX(z), state }. Seeded, no Math.random.
import * as THREE from 'three';
import * as M from '../kit/mat.js';
import * as L from '../core/layout.js';
import * as LIB from '../materials/lib.js';
import * as KP from './kampung_bukit.js';
const { rng, fbm, sst } = M, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), col = h => new THREE.Color(h);
L.STATES.kebun = { ...L.STATES.bukit, sun: new THREE.Vector3(-.80, .52, .12).normalize(), post: { ...L.STATES.bukit.post, cs: 0 }, shadow: { half: 40, cx: 0, cz: -24, dist: 130, near: 10, far: 260, bias: -.00025, normalBias: .035 }, label: 'coconut grove, morning: sun from the left, long trunk shadows across the path' };
export const pathX = z => .25 + .9 * Math.sin(z * .09 + .3);
export const H = (x, z) => { const p = Math.abs(x - pathX(z)), n = fbm(x * .8 + 12, z * .8 + 31, 3) - .5; return n * .07 + .16 * sst(.8, 1.6, p) + (fbm(x * .12 + 3, z * .12 + 9, 2) - .5) * .9 * sst(2, 9, p); };

export async function build(ctx) {
  const root = new THREE.Group(); root.name = 'kebun_kelapa'; ctx.scene.add(root); ctx.setRange(.1, 4000); const R = rng(19), nx = 150, nz = 300, P = [], C = [], U = [], I = [], c1 = col('#d0a273'), c2 = col('#ae8056'), g1 = col('#93bf58'), g2 = col('#5f973d');
  for (let j = 0; j <= nz; j++) { const z = 9 - 150 * (Math.exp(3.8 * j / nz) - 1) / (Math.exp(3.8) - 1); for (let i = 0; i <= nx; i++) { const x = pathX(z) * sst(-90, -50, z) + 70 * Math.sinh(4.6 * (i / nx * 2 - 1)) / Math.sinh(4.6), p = Math.abs(x - pathX(z)), n = fbm(x * 1.7 + 7, z * 1.7 + 70, 3), m = fbm(x * .35 + 7, z * .35 + 20, 2); P.push(x, H(x, z), z); U.push(x, z); const c = c1.clone().lerp(c2, clamp(n * 1.4 - .3)).lerp(g1.clone().lerp(g2, clamp(n * .9 + m * .5 - .2)), sst(.75, 1.15, p + (n - .5) * .5)); C.push(c.r * 1.18, c.g * 1.18, c.b * 1.18); } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const gm = LIB.dry_ground({ col: '#ffffff', tile: 2.2 }).clone(); gm.vertexColors = true; const gr = new THREE.Mesh(g, gm); gr.receiveShadow = true; gr.frustumCulled = false; root.add(gr);

  // palms in rows, slightly irregular; the first pair frames the picture
  const PM = [KP.palm(3, 9.2), KP.palm(8, 7.6), KP.palm(21, 10.6), KP.palm(33, 8.4)], bark = KP.leafMat({ roughness: .75 }), L4 = [[], [], [], []]; let k = 0;
  for (let r = 0; r < 11; r++) for (const s of [-3, -2, -1, 1, 2, 3]) { const z = -1.5 - r * 6.4 - (Math.abs(s) % 2) * 2.2 + (R() - .5) * 1.4, x = pathX(z) + Math.sign(s) * (2.7 + (Math.abs(s) - 1) * 5.4) + (R() - .5) * .9; if (r === 0 && Math.abs(s) > 1) { k++; continue; } L4[(k * 7 + r) % 4].push([x, H(x, z) - .08, z, .86 + R() * .22, R() * TAU]); k++; }
  L4.forEach((l, i) => KP.scatter(root, PM[i], bark, l));
  // grass, ferns, fallen coconuts, dry fronds
  const gs = [], tl = []; for (let i = 0; i < 13000; i++) { const z = 7 - 50 * Math.pow(R(), 1.6), x = pathX(z) + (R() * 2 - 1) * (3.2 + (8 - z) * .28), p = Math.abs(x - pathX(z)); if (p < .85 || (p < 1.15 && R() < .5)) continue; (R() < .94 || p < 1.6 ? gs : tl).push([x, H(x, z) - .02, z, .7 + R() * .8, R() * TAU]); }
  KP.scatter(root, KP.blades(10, .24, .011, .85, .10, 6, '#5a8f38', '#b4d663'), KP.leafMat(), gs); KP.scatter(root, KP.blades(12, .62, .034, 1.0, .10, 17, '#4a8a35', '#a4cd58'), KP.leafMat(), tl);
  const nut = new THREE.SphereGeometry(.15, 12, 9), nuts = []; for (let i = 0; i < 26; i++) { const z = 3 - i * 1.25, s = R() < .5 ? -1 : 1, x = pathX(z) + s * (1.0 + R() * 1.7); nuts.push([x, H(x, z) + .10, z, .8 + R() * .35, R() * TAU, R() * TAU]); } KP.scatter(root, KP.only(KP.paint(nut.clone(), '#a8743a')), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), nuts.filter((_, i) => i % 3)); KP.scatter(root, KP.only(KP.paint(nut, '#8fae3c')), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), nuts.filter((_, i) => !(i % 3)));
  const st = new THREE.DodecahedronGeometry(.05, 1), peb = []; for (let i = 0; i < 240; i++) { const z = 6 - 30 * Math.pow(R(), 1.4), x = pathX(z) + (R() * 2 - 1) * 1.0; peb.push([x, H(x, z) + .005, z, .35 + R() * R() * 1.4, R() * TAU, R(), 0, .6]); } KP.scatter(root, KP.only(KP.paint(st, '#b79c80')), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), peb);

  const hill = new THREE.Group(); hill.position.set(3, -3, -45); root.add(hill); KP.rockHill(hill); KP.mountains(root);
  const F = await import('./town_foliage.js'), sh = []; for (let i = 0; i < 34; i++) { const x = -34 + i * 2.05, z = -82 - 6 * M.hash2(i, 4); sh.push({ x, z, y: H(x, z) - .3, r: 1.6 + 1.6 * M.hash2(i, 9), seed: i + 1 }); } await F.build(ctx, { shrubs: sh, parent: root });
  const sky = await (await import('../world/sky_simple.js')).build(ctx, { state: 'spring' }); sky.dome.onBeforeRender = (r, s, cam) => { sky.dome.position.setFromMatrixPosition(cam.matrixWorld); sky.dome.updateMatrixWorld(); sky.dome.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, sky.dome.matrixWorld); };
  ctx.setState('kebun', false, true); sky.set('spring'); sky.U.uCover.value = .5; sky.U.uSeed.value = 11.9; sky.U.uZen.value.set(.08, .26, .86); sky.U.uMid.value.set(.20, .48, 1.10); sky.bake('kebun');
  return { root, H, pathX, state: 'kebun' };
}
