// props/kerbau.js: water buffalo as a flat ink-outlined puppet card (same drawing language as cast/figure.js: side-on body, frontal face, thick outline), with a halter ring for a rope.
// build(ctx) -> { mesh, ring(): Vector3 (world point of the halter ring), draw({ pos: [x, y, z] ground point under the body, nod, tail: metres the tail swings in toward the rump, and either step: gait phase 0-1 + reach, or walk: { cyc, at(cyc) -> { pos, cam: [x, y, z] } } for hooves planted on fixed ground points }), hooves(): world hoof points + lift }. Metres; faces +X (image right).
import * as THREE from 'three';
const OUT = '#1d1722', C = { c: '#77707f', d: '#5a5364', dd: '#443e4e', l: '#978f9c', muz: '#3b3541', horn: '#4b434c', hornL: '#a3968f', pink: '#c9a3a0', hoof: '#2b2630' }, TAU = Math.PI * 2, LW = .046;
const X0 = -1.45, X1 = 1.5, Y0 = -.12, Y1 = 2.08, HX = .5, HY = 1.13;
function smooth(c, P) { const n = P.length, m = i => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; c.beginPath(); c.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(...P[i], ...m(i)); c.closePath(); }
const ink = (c, fill, lw = LW) => { c.lineWidth = lw; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); c.fillStyle = fill; c.fill(); };

function leg(c, x, top, sw, lift, col, hind) {   // sw = swing (m at the hoof)
  const k = hind ? -.05 : .03, kx = x + sw * .45 + k, y = lift, fx = x + sw;
  const P = [[x - .17, top], [x + .17, top], [kx + .105, .42 + lift * .5], [fx + .085, .17 + y], [fx + .115, .02 + y], [fx - .1, .02 + y], [fx - .075, .17 + y], [kx - .095, .42 + lift * .5]];
  c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); ink(c, col);
  c.beginPath(); c.moveTo(fx - .085, .13 + y); c.lineTo(fx + .092, .13 + y); c.lineTo(fx + .115, .02 + y); c.lineTo(fx - .1, .02 + y); c.closePath(); c.fillStyle = C.hoof; c.fill();
  c.beginPath(); c.moveTo(fx + .02, .11 + y); c.lineTo(fx + .025, .02 + y); c.lineWidth = .012; c.strokeStyle = C.l; c.stroke();
}
// gait: each hoof stands for half the cycle and moves back under the body exactly as fast as the body moves on (no sliding), then swings forward lifted.
// reach = half of the ground covered during one stance. The four phases keep the leg pose of the approved still at step .12.
const PH = { farHind: .559, farFront: .049, nearHind: .099, nearFront: .488 };
const gait = (step, reach, k) => { const f = (((step + PH[k]) % 1) + 1) % 1, v = f * 2; return f < .5 ? [-reach * Math.cos(Math.PI * v), .07 * Math.sin(Math.PI * v)] : [reach * (3 - 2 * v), 0]; };
// planted gait: during a stance the hoof stays on ONE world ground point (where it stands at mid-stance); it is drawn where the camera sees that point on the card, so nothing slides on screen
// while the body, the card angle and the camera move. In the air it goes from the last lift-off pose to the next touchdown pose.
function plants(walk) {
  const { cyc, at } = walk, basis = c => { const { pos, cam } = at(c), a = Math.atan2(cam[0] - pos[0], cam[2] - pos[2]); return { pos, cam, x: Math.cos(a), z: -Math.sin(a) }; };
  const see = (g, b) => { const nx = -b.z, nz = b.x, dc = (b.cam[0] - b.pos[0]) * nx + (b.cam[2] - b.pos[2]) * nz, dg = (g[0] - b.pos[0]) * nx + (g[2] - b.pos[2]) * nz, u = dc / (dc - dg), q = i => b.cam[i] + (g[i] - b.cam[i]) * u; return [(q(0) - b.pos[0]) * b.x + (q(2) - b.pos[2]) * b.z, q(1) - b.pos[1]]; };
  const out = {}; for (const k in HOOF) { const c = cyc + PH[k], n = Math.floor(c), f = c - n, ground = m => { const b = basis(m + .75 - PH[k]); return [b.pos[0] + b.x * HOOF[k], b.pos[1], b.pos[2] + b.z * HOOF[k]]; };
    if (f >= .5) { const [x, y] = see(ground(n), basis(cyc)); out[k] = [x - HOOF[k], y, 0]; }
    else { const v = f * 2, w = (1 - Math.cos(Math.PI * v)) / 2, a = see(ground(n - 1), basis(n - PH[k])), b = see(ground(n), basis(n + .5 - PH[k])); out[k] = [a[0] + (b[0] - a[0]) * w - HOOF[k], a[1] + (b[1] - a[1]) * w + .07 * Math.sin(Math.PI * v), 1]; } }
  return out; }
const HOOF = { farHind: -.44, farFront: .3, nearHind: -.72, nearFront: .1 };
function paint(c, o) {
  const g = o.step * TAU, s = a => Math.sin(g + a), G = k => o.feet[k].slice(0, 2), tl = o.tail;
  // tail
  c.beginPath(); c.moveTo(-.84, 1.18); c.bezierCurveTo(-1.08, 1.12, -1.02 + tl * .5, .8, -1.12 + tl + .03 * s(1), .58); c.lineWidth = .075; c.strokeStyle = OUT; c.lineCap = 'round'; c.stroke(); c.lineWidth = .03; c.strokeStyle = C.d; c.stroke();
  smooth(c, [[-1.13 + tl, .64], [-1.05 + tl, .5], [-1.12 + tl * 1.15, .34], [-1.2 + tl, .48]]); ink(c, C.dd, .03);
  leg(c, HOOF.farHind, .8, ...G('farHind'), C.d, 1); leg(c, HOOF.farFront, .8, ...G('farFront'), C.d, 0);       // far legs
  const body = [[-.86, 1.27], [-.5, 1.27], [-.12, 1.27], [.2, 1.44], [.46, 1.38], [.62, 1.05], [.52, .7], [.2, .5], [-.25, .43], [-.62, .54], [-.9, .74], [-.98, 1.05]];
  smooth(c, body); ink(c, C.c);
  c.save(); smooth(c, body); c.clip();
  c.fillStyle = C.d; c.beginPath(); c.ellipse(-.2, .44, 1.0, .2, 0, 0, TAU); c.fill();                                                       // flat belly shade
  c.fillStyle = C.l; c.beginPath(); c.ellipse(-.38, 1.3, .62, .075, 0, 0, TAU); c.fill();                                                    // light on the back
  c.strokeStyle = C.d; c.lineWidth = .018; for (const [x, y, h] of [[-.3, .82, .2], [-.18, .8, .22], [-.06, .8, .2]]) { c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + .06, y + h / 2, x + .01, y); c.stroke(); }   // ribs
  c.beginPath(); c.moveTo(-.66, 1.16); c.quadraticCurveTo(-.52, .96, -.6, .72); c.stroke(); c.beginPath(); c.moveTo(.1, 1.22); c.quadraticCurveTo(.26, .96, .14, .7); c.stroke(); c.restore();
  leg(c, HOOF.nearHind, .82, ...G('nearHind'), C.c, 1); leg(c, HOOF.nearFront, .78, ...G('nearFront'), C.c, 0);           // near legs
  c.save(); smooth(c, body); c.clip(); c.fillStyle = C.c; c.beginPath(); c.ellipse(-.72, .86, .24, .2, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(.1, .84, .22, .18, 0, 0, TAU); c.fill(); c.restore();
  // head (frontal)
  c.save(); c.translate(HX, HY + (o.nod || 0)); c.rotate(-.05);
  for (const sg of [-1, 1]) {   // ears, then the big crescent horns
    c.save(); c.scale(sg, 1); smooth(c, [[.16, .2], [.34, .2], [.5, .08], [.36, .02], [.17, .06]]); ink(c, C.d, .038); smooth(c, [[.24, .15], [.36, .14], [.43, .08], [.32, .07]]); c.fillStyle = C.pink; c.fill();
    c.beginPath(); c.moveTo(.09, .39); c.bezierCurveTo(.42, .46, .7, .5, .66, .88); c.bezierCurveTo(.86, .5, .62, .2, .12, .22); c.closePath(); ink(c, C.horn);
    c.beginPath(); c.moveTo(.2, .375); c.bezierCurveTo(.46, .42, .68, .52, .665, .76); c.lineWidth = .026; c.strokeStyle = C.hornL; c.stroke();
    for (const [a, b, d, e] of [[.3, .24, .29, .38], [.42, .28, .39, .42], [.53, .35, .48, .47]]) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.lineWidth = .014; c.strokeStyle = OUT; c.stroke(); } c.restore(); }
  const head = [[-.16, .4], [.16, .4], [.255, .2], [.2, -.04], [.215, -.24], [.12, -.36], [-.12, -.36], [-.215, -.24], [-.2, -.04], [-.255, .2]];
  smooth(c, head); ink(c, C.c); c.save(); smooth(c, head); c.clip(); c.fillStyle = C.muz; c.beginPath(); c.ellipse(0, -.3, .27, .15, 0, 0, TAU); c.fill(); c.fillStyle = C.l; c.beginPath(); c.ellipse(0, .06, .055, .2, 0, 0, TAU); c.fill(); c.restore();
  for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(sg * .075, -.27, .034, .023, sg * -.4, 0, TAU); c.fillStyle = OUT; c.fill();
    c.save(); c.translate(sg * .13, .1); c.beginPath(); c.ellipse(0, 0, .058, .05, 0, 0, TAU); ink(c, '#fcfbf7', .026); c.save(); c.beginPath(); c.ellipse(0, 0, .058, .05, 0, 0, TAU); c.clip(); c.beginPath(); c.arc(.012, -.014, .03, 0, TAU); c.fillStyle = OUT; c.fill(); c.fillStyle = C.d; c.fillRect(-.08, .008, .16, .07); c.restore();
    c.beginPath(); c.moveTo(-.066, .01); c.lineTo(.066, .01); c.lineWidth = .024; c.strokeStyle = OUT; c.stroke(); c.restore(); }
  c.beginPath(); c.moveTo(-.06, -.355); c.quadraticCurveTo(0, -.335, .06, -.355); c.lineWidth = .014; c.strokeStyle = C.l; c.stroke();
  smooth(c, [[-.1, .4], [-.06, .27], [-.01, .33], [.04, .24], [.1, .4], [0, .47]]); ink(c, C.dd, .026);
  // rope halter across the nose, ring on the image right
  c.beginPath(); c.moveTo(-.2, -.1); c.quadraticCurveTo(0, -.17, .2, -.1); c.lineCap = 'round'; c.lineWidth = .06; c.strokeStyle = OUT; c.stroke(); c.lineWidth = .032; c.strokeStyle = '#dcae5c'; c.stroke();
  c.beginPath(); c.arc(.2, -.11, .034, 0, TAU); c.lineWidth = .042; c.strokeStyle = OUT; c.stroke(); c.lineWidth = .02; c.strokeStyle = '#f0c877'; c.stroke();
  c.restore();
}
export async function build(ctx, { ppm = 620 } = {}) {
  const cv = document.createElement('canvas'), W = X1 - X0, H = Y1 - Y0; cv.width = Math.round(W * ppm); cv.height = Math.round(H * ppm); const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 8;
  const mat = ctx.puppetMaterial(tex); mat.uniforms.inv.value.set(1 / W, 1 / H); mat.uniforms.satK.value = 1.0;
  const geo = new THREE.PlaneGeometry(W, H); geo.translate((X0 + X1) / 2, (Y0 + Y1) / 2, 0); const mesh = new THREE.Mesh(geo, mat); mesh.name = 'kerbau'; mesh.frustumCulled = false; ctx.scene.add(mesh);
  // invisible bodies cast the shadow (as in figure.js)
  const pm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), prox = new THREE.Group(), sph = new THREE.SphereGeometry(1, 20, 12), cyl = new THREE.CylinderGeometry(1, .8, 1, 10); ctx.scene.add(prox);
  const P = (g, x, y, z, a, b, d) => { const m = new THREE.Mesh(g, pm); m.position.set(x, y, z); m.scale.set(a, b, d); m.castShadow = true; m.frustumCulled = false; prox.add(m); };
  P(sph, -.18, .92, 0, .8, .46, .38); P(sph, HX, HY - .02, .05, .23, .4, .24); for (const [x, z] of [[-.72, .18], [-.44, -.18], [.1, .18], [.3, -.18]]) P(cyl, x, .36, z, .1, .74, .1); for (const sg of [-1, 1]) P(sph, HX + sg * .42, HY + .38, .05, .32, .07, .06);
  const ringW = new THREE.Vector3(); let hoofW = {};
  return { mesh, ring: () => ringW.clone(), hooves: () => hoofW, draw({ pos, step = 0, nod = 0, reach = .11, tail = 0, walk = null }) {
    if (walk) step = ((walk.cyc % 1) + 1) % 1; const feet = walk ? plants(walk) : Object.fromEntries(Object.keys(HOOF).map(k => { const q = gait(step, reach, k); return [k, [...q, +(q[1] > 0)]]; }));
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(ppm, 0, 0, -ppm, -X0 * ppm, Y1 * ppm); paint(c, { step, nod, feet, tail }); tex.needsUpdate = true;
    mesh.position.set(...pos); prox.position.set(...pos); const cam = ctx.camera, dx = cam.position.x - pos[0], dz = cam.position.z - pos[2]; mesh.rotation.y = Math.atan2(dx, dz); mesh.updateMatrixWorld();
    const s = ctx.sunDir, r = new THREE.Vector3(1, 0, 0).applyQuaternion(mesh.quaternion); mat.uniforms.ldir.value.set(s.dot(r), s.y).normalize();
    ringW.set(HX + .19, HY - .12 + nod, .02).applyMatrix4(mesh.matrixWorld);
    hoofW = Object.fromEntries(Object.keys(HOOF).map(k => { const [x, y, up] = feet[k]; return [k, { p: new THREE.Vector3(HOOF[k] + x, y, 0).applyMatrix4(mesh.matrixWorld), lift: up }]; })); } };
}
