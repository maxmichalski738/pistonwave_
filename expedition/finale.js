// The end of the drive: an arch across the road, people waiting, and whatever the brief sent you to find.
import * as THREE from '/vendor/three.module.js';
import * as T from './toys.js';

const box = (w, h, d) => T.cast(w, h, d, Math.min(w, h, d) * .1), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n);
const P = c => T.enamel(c), M = c => T.matte(c), G = () => new THREE.Group();
const put = T.put;

function banner(text, w, h, bg = '#ffd21a', fg = '#141414') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = fg; g.lineWidth = 16; g.strokeRect(14, 14, c.width - 28, c.height - 28);
  g.fillStyle = fg; g.font = `italic 900 ${Math.round(c.height * .66)}px "Barlow Condensed", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, c.height * .54, c.width - 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })), b = m.clone(); b.rotation.y = Math.PI; b.position.z = -.02;
  const out = G(); out.add(m, b); return out;
}
const sign = (g, text, y, z, w = 4) => { const s = banner(text, w, w / 4.6); s.position.set(0, y, z); g.add(s); };
const person = (g, x, z, shirt, ry = 0, k = 1) => { const p = T.person(shirt); p.position.set(x, 0, z); p.rotation.y = ry; p.scale.setScalar(k); g.add(p); return p; };

// Every set faces -z, which is the way the car arrives.
function house(g, { name, wall = 0xf2e6c8, roof = 0x9a3f22, w = 5, h = 2.8, tower, cross, clock, dome, door = 0x3a2a1c }) {
  put(g, box(w, h, 3), M(wall), 0, h / 2, 1);
  if (dome) put(g, new THREE.SphereGeometry(1.7, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), P(0xcfd4da), 0, h, 1), put(g, box(.3, 1.5, 1.2), M(0x23262b), 0, h + 1.2, .2).rotation.x = -.6;
  else put(g, new THREE.ConeGeometry(w * .72, 1.5, 4).rotateY(Math.PI / 4).scale(1, 1, .62), P(roof), 0, h + .75, 1);
  put(g, box(1, 1.5, .1), M(door), 0, .75, -.52);
  for (const s of [-1, 1]) put(g, box(.8, .7, .08), P(0x23303c), s * w * .3, h * .55, -.52);
  if (tower) { put(g, box(1.4, h + 2.2, 1.4), M(wall), -w / 2 - .5, (h + 2.2) / 2, 1); put(g, new THREE.ConeGeometry(1.15, 1.7, 4).rotateY(Math.PI / 4), P(roof), -w / 2 - .5, h + 3, 1); }
  if (cross) { const x = tower ? -w / 2 - .5 : 0, y = tower ? h + 4.3 : h + 1.9; put(g, box(.14, .9, .14), P(0xf2b311), x, y, 1); put(g, box(.55, .14, .14), P(0xf2b311), x, y + .12, 1); }
  if (clock) { put(g, cyl(.55, .55, .12, 24).rotateX(Math.PI / 2), P(0xfdfaf0), 0, h - .25, -.55); put(g, box(.06, .42, .04), M(0x111111), 0, h - .07, -.63); put(g, box(.3, .06, .04), M(0x111111), .12, h - .25, -.63); }
  sign(g, name, h - (clock ? 1.05 : .35), -.62, Math.min(w, 4));
}
function marquee(g, name) {
  for (const x of [-2.6, 2.6]) for (const z of [0, 2.4]) put(g, cyl(.07, .07, 2.6, 8), P(0xfdfaf0), x, 1.3, z);
  put(g, new THREE.ConeGeometry(4, 1.6, 4).rotateY(Math.PI / 4).scale(1, 1, .5), P(0xfdfaf0), 0, 3.4, 1.2);
  put(g, box(3.6, .12, 1), M(0xfdfaf0), 0, .9, 1.2); for (const x of [-1.6, 1.6]) put(g, box(.1, .9, .8), M(0x8a5a2e), x, .45, 1.2);
  for (let i = -3; i <= 3; i++) put(g, new THREE.SphereGeometry(.16, 10, 8), P([0xd8342a, 0xf2b311, 0xe86a9a][Math.abs(i) % 3]), i * .5, 1.1, 1.2);
  sign(g, name, 2.45, -.05, 3.6);
}
function podium(g, name) {
  for (const [x, h, c] of [[-1.5, .8, 0xcfd4da], [0, 1.2, 0xf2b311], [1.5, .55, 0xb06a3a]]) put(g, box(1.45, h, 1.4), P(c), x, h / 2, .6);
  const p = person(g, 0, .6, 0xf4f1e6, Math.PI); p.position.y = 1.2;
  put(g, cyl(.28, .14, .42), P(0xf2b311), .42, 2.2, .4);
  for (const x of [-3, 3]) { put(g, cyl(.06, .06, 3.6, 8), M(0x6b4a2f), x, 1.8, .6); const f = G(); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) put(f, new THREE.BoxGeometry(.32, .3, .05), M((i + j) % 2 ? 0x141414 : 0xfdfaf0), i * .32 * -Math.sign(x), j * .3, 0); f.position.set(x - Math.sign(x) * .2, 2.8, .6); g.add(f); }
  sign(g, name, 3.7, .6, 4.2);
}
function signpost(g, name) {
  for (const x of [-1.9, 1.9]) put(g, cyl(.14, .14, 3.2, 10), M(0x6b4a2f), x, 1.6, .5);
  sign(g, name, 2.7, .35, 4.6);
  put(g, cyl(.05, .05, 4.4, 8), M(0x55585d), 3.2, 2.2, .8); put(g, box(1.4, .85, .05), P(0xd8262c), 3.95, 4, .8);
}
function stage(g, name) {
  put(g, box(6, .6, 2.6), M(0x3a2a55), 0, .3, 1); put(g, box(1.8, .05, 3.4), P(0xc8102e), 0, .03, -1.9);
  put(g, box(6, 3.6, .2), P(0x8a1430), 0, 2.4, 2.3);
  for (const x of [-2.4, 2.4]) { put(g, cyl(.06, .06, 1.6, 8), M(0x222222), x, 1.4, .1); put(g, cyl(.22, .34, .45, 12).rotateX(-.9), new THREE.MeshBasicMaterial({ color: 0xfff0a0 }), x, 2.3, .1); }
  sign(g, name, 3.6, 2.1, 4.6);
}
function campfire(g, name) {
  for (let i = 0; i < 8; i++) put(g, new THREE.DodecahedronGeometry(.28, 0), M(0x4a4040), Math.cos(i * .785) * .9, .18, Math.sin(i * .785) * .9);
  for (let i = 0; i < 5; i++) put(g, new THREE.ConeGeometry(.3, .9 + (i % 3) * .35, 7), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffc21a : 0xff5a12 }), Math.cos(i * 1.26) * .3, .6, Math.sin(i * 1.26) * .3);
  for (const s of [-1, 1]) { person(g, s * 2, 0, s > 0 ? 0x1656c4 : 0xd8342a, -s * Math.PI / 2); put(g, cyl(.03, .03, 1.7, 6).rotateZ(Math.PI / 2), M(0x8a5a2e), s * 1.1, .95, 0); put(g, box(.26, .26, .26), M(0xfdfaf0), s * .28, .95, 0); }
  signpost(g.add(G()).children.at(-1), name); g.children.at(-1).position.z = 2.2;
}
function tree(g, name, christmas) {
  put(g, cyl(.3, .45, 1.8, 10), M(0x6a4426), 0, .9, 1);
  if (christmas) { for (let i = 0; i < 4; i++) put(g, new THREE.ConeGeometry(2.2 - i * .42, 1.7, 14), M(0x1f5a2e), 0, 2.2 + i * .95, 1); for (let i = 0; i < 40; i++) { const k = i / 40, a = i * 2.4, r = 2.05 * (1 - k) + .25; put(g, new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshBasicMaterial({ color: [0xff3b30, 0xffd21a, 0x3ad1ff, 0xffffff][i % 4] }), Math.cos(a) * r, 1.6 + k * 3.9, 1 + Math.sin(a) * r); } put(g, new THREE.OctahedronGeometry(.42), new THREE.MeshBasicMaterial({ color: 0xffe14a }), 0, 6.1, 1); }
  else for (const [x, y, z, r] of [[0, 3, 1, 1.5], [1.1, 2.6, 1.2, 1], [-1.1, 2.8, .8, 1.1], [0, 4, 1, 1]]) put(g, new THREE.IcosahedronGeometry(r, 1), M(0x3f7a30), x, y, z);
  const s = G(); g.add(s); sign(s, name, 1.1, -1.2, 2.8);
}
function beast(g, name, animal) {
  if (animal === 'hippo') { put(g, new THREE.CircleGeometry(2.6, 28).rotateX(-Math.PI / 2), P(0x2f7f8f), 0, .06, .8); const h = T.hippo(); h.position.set(0, .2, .8); h.rotation.y = Math.PI; h.scale.setScalar(1.3); g.add(h); const s = G(); s.position.x = 2.5; g.add(s); sign(s, name, 1.6, -1.4, 2.6); return; }
  const v = G(); v.position.set(-1.6, 0, .9); g.add(v); house(v, { name, wall: 0xfdfaf0, roof: 0x1d6b4f, w: 3.4, h: 2.4 });
  const f = T.giraffe(); f.position.set(1.5, 0, -.8); f.rotation.y = Math.PI - .4; g.add(f);
  person(g, .1, -1.2, 0xfdfaf0, Math.PI);
}
function plane(g, name, colour) {
  const j = G(); j.position.set(0, 0, 1.4); j.rotation.y = Math.PI / 2; g.add(j);
  put(j, cyl(.45, .55, 4.6).rotateX(Math.PI / 2), P(colour), 0, 1.3, 0); put(j, new THREE.ConeGeometry(.45, 1.5, 14).rotateX(Math.PI / 2), P(colour), 0, 1.3, 3);
  put(j, new THREE.SphereGeometry(.36, 12, 8).scale(.9, .7, 1.8), P(0x1a3346), 0, 1.7, 1);
  for (const s of [-1, 1]) { put(j, box(2.6, .1, 1.3), P(colour), s * 1.5, 1.2, -.4).rotation.y = s * .4; put(j, box(.08, 1.1, .8), P(0xd8342a), s * .4, 2, -1.9); put(j, cyl(.2, .2, .16).rotateZ(Math.PI / 2), M(0x151515), s * .7, .2, -.2); put(j, cyl(.06, .06, .9, 6), M(0x33363b), s * .7, .6, -.2); }
  person(g, -2.4, -.8, 0x4a5a2a, Math.PI);
  const s = G(); s.position.set(2.2, 0, -.4); g.add(s); put(s, cyl(.07, .07, 2, 8), M(0x55585d), 0, 1, .1); sign(s, name, 2.2, 0, 2.8);
}
function water(g, name, kind) {
  if (kind === 'falls') { for (let i = 0; i < 16; i++) put(g, new THREE.DodecahedronGeometry(.9, 0), M(i % 2 ? 0x6f665c : 0x84786a), (i % 4 - 1.5) * 1.3, Math.floor(i / 4) * .85 + .3, 2 + (i % 3) * .2); put(g, box(1.6, 3.6, .2), P(0x8fd6ea), 0, 1.8, 1); }
  put(g, new THREE.CircleGeometry(2.3, 28).rotateX(-Math.PI / 2), P(0x2f8fb0), 0, .07, .2);
  if (kind === 'source') for (let i = 0; i < 11; i++) put(g, new THREE.DodecahedronGeometry(.4, 0), M(0x776c60), Math.cos(i * .57) * 2.3, .2, .2 + Math.sin(i * .57) * 2.3);
  person(g, -2.7, -.6, 0xc9a13a, Math.PI * .75); person(g, 2.7, -.6, 0xf4f1e6, -Math.PI * .75);
  const s = G(); g.add(s); sign(s, name, kind === 'falls' ? 4.6 : 2.6, 2, 4);
}
function boatEnd(g, name, colour) {
  for (let i = 0; i < 8; i++) put(g, box(2.2, .14, .45), M(0x8a5a30), 0, .25, -1 + i * .48);
  put(g, new THREE.CircleGeometry(2.6, 28).rotateX(-Math.PI / 2), P(0x2f7f9f), 2.3, .05, .9);
  const b = T.boat(colour); b.position.set(2.3, .2, .6); b.scale.setScalar(1.5); g.add(b);
  const s = G(); g.add(s); for (const x of [-1.6, 1.6]) put(s, cyl(.09, .09, 2.8, 8), M(0x6b4a2f), x, 1.4, 2.8); sign(s, name, 2.6, 2.7, 3.8);
}
function beach(g, name) {
  put(g, new THREE.CircleGeometry(3.6, 30).rotateX(-Math.PI / 2), M(0xf0d99a), 0, .05, .8);
  put(g, cyl(.05, .05, 2.4, 8), M(0xfdfaf0), -1.2, 1.2, 1); put(g, new THREE.ConeGeometry(1.6, .7, 10, 1, true), T.enamel(0xd8342a, { side: THREE.DoubleSide }), -1.2, 2.6, 1);
  for (const x of [.6, 2]) { put(g, box(.8, .08, 1.5), P(x > 1 ? 0x1656c4 : 0xf2b311), x, .45, .9).rotation.x = -.35; }
  const s = G(); g.add(s); for (const x of [-1.6, 1.6]) put(s, cyl(.08, .08, 3, 8), M(0x6b4a2f), x, 1.5, 3); sign(s, name, 3, 2.9, 3.6);
}
function farm(g, name) {
  house(g, { name, wall: 0xa8322a, roof: 0x3f454e, w: 4.6, h: 2.6, door: 0xfdfaf0 });
  for (const [x, z] of [[-2.6, -1.3], [2.3, -1.6], [3.1, -.4]]) { put(g, new THREE.SphereGeometry(.45, 12, 10).scale(1, .85, 1.25), M(0xf4f1e6), x, .6, z); put(g, new THREE.SphereGeometry(.2, 10, 8), M(0x222222), x, .85, z - .55); for (const a of [-.2, .2]) put(g, cyl(.05, .05, .4, 6), M(0x222222), x + a, .2, z); }
}
function thing(g, name, kind) {
  if (kind === 'machine') { put(g, box(1.7, 3, 1.1), P(0xd8262c), 0, 1.5, .8); put(g, box(1.1, 1.8, .08), P(0x16222e), -.18, 1.85, .22); for (let i = 0; i < 12; i++) put(g, box(.2, .3, .08), P([0xf2b311, 0x3ad1ff, 0x74a32a][i % 3]), -.55 + (i % 4) * .25, 2.5 - Math.floor(i / 4) * .55, .17); put(g, box(1.3, .25, .1), M(0x111111), 0, .5, .22); const goat = G(); goat.position.set(2.1, 0, .3); g.add(goat); put(goat, box(.5, .5, 1), M(0xe8e4da), 0, .9, 0); put(goat, box(.3, .35, .4), M(0xe8e4da), 0, 1.35, -.6); for (const x of [-.18, .18]) for (const z of [-.35, .35]) put(goat, cyl(.05, .05, .7, 6), M(0x6a5248), x, .35, z); for (const x of [-.09, .09]) put(goat, new THREE.ConeGeometry(.05, .35, 6), M(0x6a5248), x, 1.65, -.55); }
  if (kind === 'balloon') { put(g, new THREE.SphereGeometry(1.8, 24, 18).scale(1, 1.15, 1), P(0xf4f1e6), 0, 5.4, 1); put(g, cyl(.02, .02, 3.4, 5), M(0x222222), 0, 2.1, 1); put(g, box(.9, .6, .6), P(0xd8342a), 0, .5, 1); person(g, -1.6, 0, 0x6a4a9a, Math.PI * .8); }
  if (kind === 'tub') { put(g, cyl(1.7, 1.7, 1, 24), M(0x8a5a2e), 0, .5, .8); put(g, new THREE.CircleGeometry(1.55, 24).rotateX(-Math.PI / 2), P(0x7fd6e6), 0, 1.02, .8); for (let i = 0; i < 4; i++) put(g, new THREE.SphereGeometry(.24, 10, 8), M(0xe0a878), Math.cos(i * 1.6) * .9, 1.2, .8 + Math.sin(i * 1.6) * .9); for (let i = 0; i < 6; i++) put(g, new THREE.IcosahedronGeometry(.25 + i * .06, 1), M(0xf6f3ec), (i % 3 - 1) * .5, 1.8 + i * .45, .8); }
  if (kind === 'walker') { put(g, new THREE.DodecahedronGeometry(1.2, 0), M(0x84786a), .6, .7, 1.4); const p = person(g, -.3, .2, 0x2c8a4a, Math.PI, 1.3); p.userData.arm.rotation.z = 2.4; put(g, cyl(.22, .18, .34), P(0xfdfaf0), .35, 1.5, .1); }
  if (kind === 'fare') { const p = person(g, 0, .4, 0x2a3a4a, Math.PI, 1.3); p.userData.arm.rotation.z = 2.6; put(g, box(.9, .7, .35), M(0x8a5a2e), .9, .35, .4); }
  const s = G(); s.position.x = kind === 'balloon' ? 2.2 : -2.8; g.add(s); put(s, cyl(.07, .07, 2.2, 8), M(0x55585d), 0, 1.1, .5); sign(s, name, 2.4, .4, 2.8);
}

const SETS = {
  'the source': (g, n) => water(g, n, 'source'), 'the waterfall': (g, n) => water(g, n, 'falls'),
  'the vet': (g, n) => beast(g, n, 'giraffe'), 'the hippo': (g, n) => beast(g, n, 'hippo'),
  'the summit': (g, n) => { put(g, new THREE.ConeGeometry(3, 3.2, 7), M(0x84786a), 0, 1.6, 1.4); put(g, new THREE.ConeGeometry(1.1, 1.15, 7), M(0xf4f7fa), 0, 2.65, 1.4); put(g, cyl(.06, .06, 2, 6), M(0x222222), 0, 4, 1.4); put(g, box(1.3, .8, .05), P(0xd8342a), .65, 4.6, 1.4); sign(g, n, 1.1, -2, 3.2); }, 'the rim': campfire, 'the crater': campfire, 'the top': campfire,
  'the measured mile': (g, n) => podium(g, n), 'the flag': podium, 'the finish': podium, 'the finish board': podium, 'the last marker': podium,
  'the ceremony': podium, 'take-off speed': (g, n) => plane(g, n, 0xf4f1e6), 'the far end': (g, n) => plane(g, n, 0x8a96a4), 'the gate': (g, n) => plane(g, n, 0xf4f1e6), 'the hangar': (g, n) => plane(g, n, 0x8a96a4), 'the far fence': (g, n) => plane(g, n, 0xf2b311),
  'the village': (g, n) => { for (const [x, z, c] of [[-3.4, 1, 0xf2dfb2], [3.4, 1.4, 0x8fcac4]]) { const h = G(); h.position.set(x, 0, z); g.add(h); house(h, { name: 'SHOP', wall: c, w: 2.6, h: 2 }); } signpost(g.add(G()).children.at(-1), n); g.children.at(-1).position.z = 2.6; },
  'the monastery': (g, n) => house(g, { name: n, wall: 0xd8c9a8, roof: 0x8a3a28, tower: 1, cross: 1 }),
  'the chapel': (g, n) => house(g, { name: n, wall: 0xfdfaf0, roof: 0x3f454e, tower: 1, cross: 1 }),
  'the church': (g, n) => house(g, { name: n, wall: 0xb8b4aa, roof: 0x3f454e, tower: 1, cross: 1 }),
  'the town hall': (g, n) => house(g, { name: n, wall: 0xd8cdb6, roof: 0x555c66, w: 6, h: 3.4, clock: 1 }),
  'the hotel': (g, n) => house(g, { name: n, wall: 0xf2e6c8, roof: 0x7a3428, w: 5.6, h: 3.6 }),
  'the guest house': (g, n) => house(g, { name: n, wall: 0xe58571, roof: 0x3f454e }),
  'the flat': (g, n) => house(g, { name: n, wall: 0xaaa59a, roof: 0x3f454e, w: 4, h: 5 }),
  'the museum': (g, n) => house(g, { name: n, wall: 0xe8e4da, roof: 0x7d8890, w: 6, h: 3 }),
  'the observatory': (g, n) => house(g, { name: n, wall: 0xf4f1e6, w: 4.4, h: 2.6, dome: 1 }),
  'the refuge': (g, n) => house(g, { name: n, wall: 0x9a6a44, roof: 0xf4f7fa }),
  'the freezer': (g, n) => house(g, { name: n, wall: 0xcfe6f2, roof: 0x2f6f9a, w: 4.4 }),
  'the aquarium': (g, n) => house(g, { name: n, wall: 0x52a8c0, roof: 0x14507a, w: 6, h: 3.2 }),
  'the reception': marquee, 'the banquet': marquee,
  'the premiere': stage, 'the show': stage, 'the arena': stage, 'the grandstand': stage, 'the last landmark': (g, n) => house(g, { name: n, wall: 0xd8cdb6, roof: 0x2f7d8a, w: 3.4, h: 4.4, clock: 1 }),
  'the square': (g, n) => tree(g, n, true), 'the tree': (g, n) => tree(g, n), 'the only tree': (g, n) => tree(g, n),
  'the lighthouse': (g, n) => { for (let i = 0; i < 6; i++) put(g, cyl(1.5 - (i + 1) * .13, 1.5 - i * .13, 1.1), P(i % 2 ? 0xd8342a : 0xf4f1e6), 0, .55 + i * 1.1, 1.4); put(g, cyl(.75, .75, .8, 10), new THREE.MeshBasicMaterial({ color: 0xfff0a0 }), 0, 7, 1.4); put(g, new THREE.ConeGeometry(1, .8, 10), P(0x222831), 0, 7.8, 1.4); person(g, 1.8, -.6, 0x1a3346, Math.PI); sign(g, n, 1.8, -.2, 3.2); },
  'the island': (g, n) => boatEnd(g, n, 0x2166b5), 'the far shore': (g, n) => boatEnd(g, n, 0xf2b311), 'the far bank': (g, n) => boatEnd(g, n, 0x2c8a4a), 'the yacht club': (g, n) => boatEnd(g, n, 0xd8342a),
  'the beach': beach, 'the farm': farm,
  'the machine': (g, n) => thing(g, n, 'machine'), 'the balloon': (g, n) => thing(g, n, 'balloon'), 'the springs': (g, n) => thing(g, n, 'tub'), 'the walker': (g, n) => thing(g, n, 'walker'), 'your customer': (g, n) => thing(g, n, 'fare')
};
function station(g, n, theme) {
  if (theme.id === 'coast') return boatEnd(g, 'LIFEBOAT STATION', 0xf2791a);
  const t = G(); t.position.set(0, 0, 2); g.add(t);
  put(t, box(7, .12, .14), M(0x55585d), 0, .1, -.6); put(t, box(7, .12, .14), M(0x55585d), 0, .1, .6);
  put(t, box(3, 1.7, 1.5), P(0x1d6b4f), 1.4, 1.35, 0); put(t, box(2.6, 1.8, 1.6), P(0xd8342a), -1.6, 1.4, 0); put(t, cyl(.3, .4, .9), P(0x222222), 2.3, 2.6, 0);
  for (const x of [-2.4, -1, .6, 2.2]) put(t, cyl(.4, .4, 1.7).rotateX(Math.PI / 2), M(0x151515), x, .5, 0);
  for (let i = 0; i < 3; i++) put(t, box(.55, .6, .05), P(0xfff0a0), -2.3 + i * .7, 1.75, -.83);
  for (const x of [-3.6, 3.6]) put(g, cyl(.09, .09, 3.6, 8), M(0x222222), x, 1.8, .4); sign(g, n, 3.6, .3, 5);
}
function generic(g, n) { signpost(g, n); person(g, -1, -.3, 0xd8342a, Math.PI); person(g, 1, -.3, 0x1656c4, Math.PI); }

// curve and heights give the end of the road; the set stands just past it on its own little base
export function finale(scene, theme, goal, curve, endY) {
  const end = curve.getPointAt(1).setY(endY), t = curve.getTangentAt(1).setY(0).normalize(), side = new THREE.Vector3(t.z, 0, -t.x);
  const spot = end.clone().addScaledVector(t, 8); spot.y = endY;
  const facing = Math.atan2(t.x, t.z), name = (goal || 'the finish').toUpperCase();
  const root = G(); root.userData.set = true; scene.add(root);
  // base board, so nothing floats on a slope
  const base = new THREE.Mesh(cyl(5.6, 6.2, 8, 36), M(theme.verge[0])); base.position.set(spot.x, endY - 4.04, spot.z); base.receiveShadow = true; root.add(base);
  const set = G(); (goal === 'the station' || goal === 'the end of the line' ? station : SETS[goal] || generic)(set, name, theme); set.position.copy(spot); set.rotation.y = facing; set.scale.setScalar(.82); set.traverse(o => { if (o.isMesh) o.castShadow = true; }); root.add(set);
  // the gantry and its chequered line: the car pulls up just short of it, the set waits beyond
  const arch = G();
  for (const x of [-3.9, 3.9]) { put(arch, cyl(.2, .24, 8.4, 12), P(0xd8262c), x, 3.4, 0); put(arch, new THREE.SphereGeometry(.34, 12, 10), P(0xf2b311), x, 7.8, 0); }
  const top = banner('FINISH', 8, 1.25, '#d8262c', '#ffffff'); top.position.y = 7; arch.add(top);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) put(arch, new THREE.BoxGeometry(.45, .04, .45), M((i + j) % 2 ? 0x141414 : 0xfdfaf0), -2.925 + i * .45, .16, -.225 + j * .45).castShadow = false;
  arch.position.copy(end).addScaledVector(t, 2.4); arch.position.y = endY; arch.rotation.y = facing; root.add(arch);
  const lamp = new THREE.PointLight(0xffe6b0, 0, 26, 1.6); lamp.position.copy(end).addScaledVector(t, 2); lamp.position.y = endY + 6; scene.add(lamp);
  // the people who turned up
  const crowd = [];
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1, back = -2.4 + Math.floor(i / 2) * .85, p = T.person([0xe0512d, 0x1656c4, 0xf2b311, 0x2c8a4a, 0xf4f1e6, 0x9b2f8a][i % 6]);
    p.position.copy(end).addScaledVector(t, back).addScaledVector(side, s * (3.9 + (i % 3) * .4)); p.position.y = endY; p.rotation.y = Math.atan2(-side.x * s, -side.z * s); root.add(p); crowd.push(p);
  }
  // confetti
  const N = 260, confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .26), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N), bits = [], C = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < N; i++) confetti.setColorAt(i, C.set([0xd8262c, 0xffd21a, 0x1656c4, 0x2c8a4a, 0xffffff, 0xe86a9a][i % 6]));
  confetti.visible = false; confetti.frustumCulled = false; root.add(confetti);
  let on = 0, load = null;
  return {
    spot, end, side, tangent: t,
    get on() { return on > 0; },
    start(cargo) {
      on = .001; bits.length = 0; lamp.intensity = 24;
      for (let i = 0; i < N; i++) { const s = i % 2 ? 1 : -1; const p = end.clone().addScaledVector(side, s * 3.4).addScaledVector(t, -1 + Math.random() * 2); p.y = endY + .5; bits.push({ p, v: new THREE.Vector3(-side.x * s * Math.random() * 4 + (Math.random() - .5) * 3, 6 + Math.random() * 7, -side.z * s * Math.random() * 4 + (Math.random() - .5) * 3), spin: Math.random() * 9 }); }
      confetti.visible = true;
      if (cargo) { scene.attach(cargo); load = { o: cargo, from: cargo.position.clone(), to: end.clone().addScaledVector(t, 3.2).addScaledVector(side, -3).setY(endY) }; }
    },
    reset() { on = 0; lamp.intensity = 0; confetti.visible = false; if (load) { scene.remove(load.o); load = null; } for (const p of crowd) { p.position.y = endY; p.userData.arm.rotation.z = 0; } },
    step(dt) {
      if (!on) return; on += dt;
      bits.forEach((b, i) => { b.v.y -= 9 * dt; b.v.multiplyScalar(1 - dt * 1.3); b.v.y = Math.max(b.v.y, -1.6); if (b.p.y > endY + .08) b.p.addScaledVector(b.v, dt); e.set(on * b.spin, on * b.spin * .7, b.spin); confetti.setMatrixAt(i, m.compose(b.p, q.setFromEuler(e), one)); });
      confetti.instanceMatrix.needsUpdate = true;
      crowd.forEach((p, i) => { p.position.y = endY + Math.abs(Math.sin(on * 7 + i)) * .35; p.userData.arm.rotation.z = 2.5 + Math.sin(on * 11 + i) * .35; });
      if (load) { const k = Math.min(1, Math.max(0, (on - 1.3) / 1.1)); load.o.position.lerpVectors(load.from, load.to, k); load.o.position.y += Math.sin(k * Math.PI) * 3; }
    }
  };
}
