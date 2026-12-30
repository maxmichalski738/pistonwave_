// The big things that make each world itself, and the daft cargo on the roof.
import * as THREE from '/vendor/three.module.js';
import * as T from './toys.js';
const box = (w, h, d) => T.cast(w, h, d, Math.min(w, h, d) * .12), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
const paint = c => T.enamel(c), flat = c => T.matte(c);
const G = () => new THREE.Group();

function jet(colour = 0x8a96a4) {
  const g = G(), m = paint(colour);
  T.put(g, cyl(.45, .55, 5.4).rotateX(Math.PI / 2), m, 0, 1.2, 0); T.put(g, new THREE.ConeGeometry(.45, 1.8, 14).rotateX(Math.PI / 2), m, 0, 1.2, 3.6);
  T.put(g, new THREE.SphereGeometry(.38, 12, 8).scale(.9, .7, 1.9), paint(0x1a3346), 0, 1.6, 1.3);
  for (const s of [-1, 1]) { T.put(g, box(2.6, .1, 1.5), m, s * 1.5, 1.1, -.5, s * .45); T.put(g, box(1.1, .08, .7), m, s * .8, 1.2, -2.4, s * .3); T.put(g, box(.08, 1.2, .9), paint(0xd8342a), s * .45, 1.9, -2.3); T.put(g, cyl(.06, .06, .8, 6), flat(0x33363b), s * .7, .4, -.3); T.put(g, cyl(.2, .2, .16).rotateZ(Math.PI / 2), flat(0x151515), s * .7, .2, -.3); }
  return g;
}
function hangar() {
  const g = G();
  const roof = T.put(g, new THREE.CylinderGeometry(3, 3, 6, 24, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), T.enamel(0xaab0b6, { side: THREE.DoubleSide, metalness: .5 }), 0, 0, 0);
  roof.rotation.set(0, 0, 0);
  T.put(g, new THREE.CircleGeometry(3, 24, 0, Math.PI), flat(0x3a3f46), 0, 0, -2.9);
  for (let i = -2; i <= 2; i++) T.put(g, new THREE.TorusGeometry(3.02, .05, 6, 24, Math.PI), paint(0x6a7078), 0, 0, i * 1.45);
  return g;
}
function tower() {
  const g = G(); T.put(g, cyl(.8, 1.1, 6), flat(0xe8e4da), 0, 3, 0); T.put(g, cyl(1.5, 1.1, 1.2, 8), paint(0x1a3346), 0, 6.5, 0); T.put(g, cyl(1.7, 1.7, .25, 8), flat(0xd8342a), 0, 7.2, 0); T.put(g, cyl(.04, .04, 1.6, 6), flat(0x33363b), 0, 8.1, 0); return g;
}
function lighthouse() {
  const g = G(); for (let i = 0; i < 6; i++) T.put(g, cyl(1.5 - (i + 1) * .13, 1.5 - i * .13, 1.3), paint(i % 2 ? 0xd8342a : 0xf4f1e6), 0, .65 + i * 1.3, 0);
  T.put(g, cyl(.75, .75, .9, 10), new THREE.MeshBasicMaterial({ color: 0xfff0a0 }), 0, 8.3, 0); T.put(g, new THREE.ConeGeometry(1, .8, 10), paint(0x222831), 0, 9.15, 0); return g;
}
function monastery() {
  const g = G(), wall = flat(0xd8c9a8), roof = paint(0x8a3a28);
  T.put(g, box(5.5, 2.6, 3), wall, 0, 1.3, 0); T.put(g, new THREE.ConeGeometry(3.6, 1.5, 4).rotateY(Math.PI / 4).scale(1.15, 1, .65), roof, 0, 3.3, 0);
  T.put(g, box(1.6, 5, 1.6), wall, -3, 2.5, 0); T.put(g, new THREE.ConeGeometry(1.3, 2, 4).rotateY(Math.PI / 4), roof, -3, 6, 0);
  for (let i = -2; i <= 2; i++) T.put(g, box(.4, .8, .06), paint(0x23303c), i * 1, 1.5, 1.52); return g;
}
function crane(c = 0xf2b311) { const g = G(); T.put(g, box(.35, 9, .35), paint(c), 0, 4.5, 0); T.put(g, box(7, .25, .25), paint(c), 2.2, 9, 0); T.put(g, box(1, .7, .6), flat(0x55585d), -1.4, 8.8, 0); T.put(g, cyl(.02, .02, 3, 5), flat(0x222222), 4.8, 7.5, 0); return g; }
function tent(c) { const g = G(); T.put(g, new THREE.ConeGeometry(1.4, 1.4, 4).rotateY(Math.PI / 4), paint(c), 0, .7, 0); return g; }
function cone() { const g = G(); T.put(g, new THREE.ConeGeometry(.2, .55, 10), paint(0xf0620f), 0, .3, 0); T.put(g, box(.45, .05, .45), flat(0x1c1c1c), 0, .03, 0); return g; }
function tyres() { const g = G(); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) T.put(g, new THREE.TorusGeometry(.32, .15, 8, 14).rotateX(Math.PI / 2), flat(i % 2 ? 0x1c1c1c : 0xd8342a), i * .8, .15 + j * .29, 0); return g; }
function post(c) { const g = G(); T.put(g, cyl(.06, .06, 1.6, 6), flat(0x55585d), 0, .8, 0); T.put(g, box(.5, .35, .06), paint(c), .25, 1.45, 0); return g; }

export function dress({ theme, set, beside, rnd, curves }) {
  const at = (route, u, off, obj, turn = 0) => { const [x, z] = beside(route, u, off), t = curves[route].getTangentAt(u); return set(obj, x, z, Math.atan2(t.x, t.z) + turn); };
  const id = theme.id;
  if (id === 'airfield') {
    for (const [u, o] of [[.07, -9], [.16, -9], [.25, -9]]) at('ridge', u, o, hangar(), Math.PI / 2);
    at('ridge', .11, 10, tower()); for (const u of [.13, .2, .28]) at('ridge', u, 6, jet(), 0);
    for (const [u, o] of [[.1, 7.5], [.22, -7.5], [.46, 7.5], [.7, -7.5], [.9, 7.5]]) at('lake', u, o, jet(), rnd() * 2 - 1);
    for (const [u, o] of [[.16, 11], [.55, -11], [.8, 11]]) at('lake', u, o, hangar(), Math.PI / 2);
    for (const k of ['ridge', 'lake']) for (let u = .36; u < .96; u += .022) at(k, u, rnd() > .5 ? 3.4 : -3.4, cone());
    for (const u of [.42, .66, .8]) at('ridge', u, 4.6, tyres());
  }
  if (id === 'salt') {
    for (const k of ['ridge', 'lake']) for (let u = .06; u < .98; u += .035) at(k, u, u * 100 % 2 > 1 ? 3.6 : -3.6, post(k === 'ridge' ? 0xd8342a : 0x1656c4));
    for (let i = 0; i < 9; i++) at('ridge', .02 + i * .008, i % 2 ? 6 : -6.5, tent([0xd8342a, 0x1656c4, 0xf2b311, 0xf4f1e6][i % 4]));
    at('ridge', .965, 6, tower());
  }
  if (id === 'mountain') { at('ridge', .975, 8, monastery(), Math.PI / 2); for (let u = .2; u < .95; u += .03) at(u < .6 ? 'lake' : 'ridge', u, rnd() > .5 ? 3.5 : -3.5, post(0xd8342a)); }
  if (id === 'city') { for (const [u, o] of [[.3, 9], [.62, -10], [.9, 9]]) at('ridge', u, o, crane()); at('ridge', .97, -7, tower()); for (let u = .3; u < .6; u += .025) at('ridge', u, rnd() > .5 ? 3.3 : -3.3, cone()); }
  if (id === 'coast') { at('ridge', .965, 7, lighthouse()); for (let u = .34; u < .7; u += .022) for (const o of [-3.1, 3.1]) at('ridge', u, o, post(0xf2b311)); }
  if (id === 'volcano') { for (let u = .02; u < .09; u += .012) at('ridge', u, u * 1000 % 2 > 1 ? 6 : -6, tent(0xe8d8a8)); for (let u = .3; u < .95; u += .04) at('ridge', u, rnd() > .5 ? 3.6 : -3.6, post(0xf2b311)); }
}

// ---------- whatever today's brief straps to the roof ----------
export function cargo(kind) {
  const g = G(), wood = flat(0x8a5a2e), rack = () => { for (const z of [-.6, .6]) T.put(g, box(1.7, .07, .12), flat(0x33363b), 0, .04, z); };
  if (!kind) return null;
  if (kind !== 'floats') rack();
  if (kind === 'cheese') { T.put(g, cyl(.85, .85, .55, 28), paint(0xf2b311), 0, .38, 0); T.put(g, box(.2, .6, 1.9), flat(0x8a3a28), 0, .38, 0); }
  if (kind === 'piano') { T.put(g, box(1.25, .7, 1.8), T.enamel(0x141014, { roughness: .12 }), 0, .45, -.1); T.put(g, box(1.2, .1, .34), flat(0xf4f1e6), 0, .55, .95); for (let i = 0; i < 9; i++) T.put(g, box(.06, .12, .2), flat(0x111111), -.5 + i * .125, .58, .9); T.put(g, box(1.25, .05, 1.2), T.enamel(0x141014, { roughness: .12 }), .15, 1.05, -.4).rotation.z = .35; }
  if (kind === 'giraffe') { const f = T.giraffe(); f.scale.setScalar(.75); f.position.set(0, -1.15, -.3); g.add(f); }
  if (kind === 'cake') { let y = .1; for (const [r, h] of [[.72, .35], [.56, .33], [.42, .3], [.29, .28], [.17, .25]]) { T.put(g, cyl(r, r, h, 24), flat(0xfdf6e8), 0, y + h / 2, 0); T.put(g, new THREE.TorusGeometry(r, .035, 6, 24).rotateX(Math.PI / 2), paint(0xe86a9a), 0, y + h, 0); y += h; } T.put(g, new THREE.SphereGeometry(.09, 8, 6), paint(0xd8262c), 0, y + .1, 0); }
  if (kind === 'floats') { for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { T.put(g, cyl(.32, .32, 1.05, 16).rotateX(Math.PI / 2), paint(i ? 0x1656c4 : 0xd8342a), s * 1.05, -.85, i * 1.15); } T.put(g, cyl(.04, .04, 1.8, 6), wood, 0, .9, 0); T.put(g, new THREE.ConeGeometry(.9, 1.4, 3).scale(1, 1, .04), flat(0xf4f1e6), .35, 1.1, 0); }
  if (kind === 'fridge') { T.put(g, box(.9, 1.55, .85), paint(0xf2f4f5), 0, .85, 0); T.put(g, box(.05, .5, .06), flat(0x8a94a0), .3, 1.1, .45); T.put(g, box(.92, .03, .87), flat(0x8a94a0), 0, .65, 0); }
  if (kind === 'glider') { T.put(g, box(.3, .25, 2.6), paint(0xf4f1e6), 0, .35, -.2); T.put(g, box(4.6, .06, .6), paint(0xf4f1e6), 0, .5, .2); T.put(g, box(1.5, .05, .35), paint(0xd8342a), 0, .42, -1.45); T.put(g, box(.05, .6, .4), paint(0xd8342a), 0, .7, -1.45); }
  if (kind === 'patient') { T.put(g, box(.85, .22, 2.1), flat(0xf4f1e6), 0, .2, 0); T.put(g, box(.6, .3, 1.3), paint(0x2f6f9a), 0, .44, -.25); T.put(g, new THREE.SphereGeometry(.24, 14, 10), flat(0xe0a878), 0, .48, .72); }
  if (kind === 'flag') { T.put(g, cyl(.04, .04, 1.8, 6), wood, -.5, .9, -.5); T.put(g, box(.04, .55, .9), paint(0xd8262c), -.5, 1.5, -.02); T.put(g, box(.9, .35, .6), wood, .15, .25, .3); }
  if (kind === 'tree') { T.put(g, cyl(.12, .14, 2.9, 8).rotateX(Math.PI / 2), wood, 0, .4, -.2); for (let i = 0; i < 4; i++) T.put(g, new THREE.ConeGeometry(.75 - i * .14, .9, 10).rotateX(Math.PI / 2), flat(0x1f5a2e), 0, .5, -.7 + i * .6); }
  if (kind === 'bath') { T.put(g, box(1.0, .5, 1.8), T.enamel(0xf7f7f5, { roughness: .15 }), 0, .35, 0); T.put(g, box(.8, .06, 1.55), flat(0x52a8c0), 0, .62, 0); T.put(g, new THREE.SphereGeometry(.16, 10, 8), paint(0xf2d21b), .1, .76, .3); }
  if (kind === 'sofa') { const c = paint(0xb8392b); T.put(g, box(1.7, .35, .8), c, 0, .28, 0); T.put(g, box(1.7, .7, .22), c, 0, .65, -.35); for (const s of [-1, 1]) T.put(g, box(.24, .55, .8), c, s * .85, .42, 0); }
  if (kind === 'camera') { T.put(g, cyl(.04, .04, .7, 6), flat(0x222222), 0, .4, 0); T.put(g, box(.5, .45, .8), flat(0x23262b), 0, .9, 0); T.put(g, cyl(.18, .22, .35, 14).rotateX(Math.PI / 2), flat(0x111111), 0, .9, .55); T.put(g, cyl(.2, .2, .1, 14).rotateZ(Math.PI / 2), paint(0xd8342a), 0, 1.25, -.15); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
