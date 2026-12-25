// film.js: Abdul Rozak. Plays the shots of the approved shot list one after the other (hard cuts); shot 1 lives in shots/s01.js, shots 2-7 in shots/s02_07.js, the places in sets/.
// update(ts, tc) shows only the objects of the active shot and switches the light state at a cut, so every frame depends on its time alone.
// ?shots=4 or ?shots=2,7 builds only these shots (faster stills); without it everything is built.
import { place, focus } from './core/cam.js';
import * as R6 from './cast/figure.js';
import { PETANI } from './cast/petani.js';
import { WARGA } from './cast/warga.js';
import * as S01 from './shots/s01.js';
import { SHOTS } from './shots/s02_07.js';
const FPS = 30, SETS = { kebun: './sets/kebun_kelapa.js', lembah: './sets/lembah.js' };

export async function build(ctx) {
  const only = (ctx.Q.get('shots') || '').split(',').filter(Boolean).map(Number), want = n => !only.length || only.includes(n), list = [], sets = {}, owner = new Map(); let warga = null;
  const own = async (key, fn) => { const had = new Set(ctx.scene.children), r = await fn(); ctx.scene.children.forEach(o => { if (!had.has(o)) owner.set(o, key); }); return r; };
  const sh = SHOTS.filter(s => want(s.n));
  for (const k of new Set(sh.map(s => s.set))) sets[k] = await own('set:' + k, async () => (await import(SETS[k])).build(ctx));
  const man = sh.length ? await own('man', () => R6.make(ctx, PETANI)) : null, getW = () => warga || (warga = WARGA.map(d => { const p = R6.make(ctx, d); p.mesh.material.uniforms.tint.value.setRGB(.085, .07, .16); return p; }));
  for (const s of sh) list.push({ ...s, t0: s.a / FPS, t1: s.b / FPS, api: await own('shot:' + s.n, () => s.build(ctx, sets[s.set], { man, warga: getW })) });
  if (want(1)) list.unshift({ n: 1, a: 0, b: 118, t0: 0, t1: 118 / FPS, set: 'bukit', first: true, api: await own('shot:1', () => S01.build(ctx)) });
  const at = t => list.find(s => t < s.t1 - 1e-6 && t >= s.t0 - 1e-6) || (t < list[0].t0 ? list[0] : list.findLast(s => t >= s.t0)), loc = (s, t) => Math.min(s.t1 - s.t0, Math.max(0, t - s.t0));
  let now = null, last = null;
  const show = s => { if (now === s) return; now = s; const on = s.first ? ['shot:1'] : ['set:' + s.set, 'man', 'shot:' + s.n]; owner.forEach((k, o) => { o.visible = on.includes(k); }); ctx.setState(s.set, false, true); };
  return { dur: 828 / FPS,
    camAt: t => { const s = at(t); return s.api.camAt(loc(s, t)); },
    update(ts, tc) { const s = at(tc), u = loc(s, tc), us = loc(s, ts); show(s); if (s.first) { s.api.update(us, u); return; }
      const W = sets[s.set]; place(ctx, s.api.camAt(us)); W.update?.(ts); W.route?.show(s.api.line ? s.api.line(u) : 0, ts); last = s.api.update(u); focus(ctx, s.api.ft, u, s.api.camAt(u)); },
    subjects(t) { const s = at(t), u = loc(s, t); this.update(t, t); if (s.first) return s.api.subjects(u); return [{ name: 'petani shot ' + s.n, head: man.J.Hc, feet: last.pos, key: true, face: man.J.F, plant: s.n === 2 ? {} : { L: last.feet.L.p, R: last.feet.R.p } }]; },
    contacts(t) { const s = at(t); this.update(t, t); return s.first ? s.api.contacts(loc(s, t)) : []; },
    cuts: SHOTS.map(s => ({ t: s.a / FPS, why: 'shot ' + s.n + ' of the approved shot list' })), noDof: [], mbMin: t => at(t).first ? 4 : 1 };
}
