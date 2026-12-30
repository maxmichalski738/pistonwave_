// Everything on the table that isn't one of the player's cars: die-cast traffic, model buildings,
// painted figures, animals, trees and the bits of a real hobby table around the edge.
import * as THREE from '/vendor/three.module.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cache = new Map();
// glossy enamel, the way a toy is painted
export function enamel(colour, o = {}) {
  const key = colour + JSON.stringify(o);
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color: colour, roughness: .34, metalness: .08, ...o }));
  return cache.get(key);
}
export const matte = colour => enamel(colour, { roughness: .92, metalness: 0, flatShading: true });
export function put(parent, geo, mat, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
// a box with rounded corners and edges, like cast metal
export function cast(w, h, d, r = .12) {
  r = Math.min(r, w / 2 - .01, h / 2 - .01);
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.01, d - r), bevelEnabled: true, bevelSize: r * .45, bevelThickness: r * .5, bevelSegments: 2, curveSegments: 5 });
  g.center(); return g;
}
const cyl = (r, h, n = 16) => new THREE.CylinderGeometry(r, r, h, n);
function wheel(g, r, w, x, y, z) {
  const t = new THREE.Group(); t.position.set(x, y, z); g.add(t);
  put(t, cyl(r, w, 20).rotateZ(Math.PI / 2), enamel(0x151515, { roughness: .8 }));
  put(t, cyl(r * .55, w + .04, 14).rotateZ(Math.PI / 2), enamel(0xcfd4da, { metalness: .9, roughness: .25 }));
  put(t, cyl(r * .16, w + .09, 8).rotateZ(Math.PI / 2), enamel(0x50555c));
  return t;
}
const glass = () => enamel(0x16222e, { roughness: .08, metalness: .4 });
const lampF = () => enamel(0xfff6d0, { emissive: 0x6a5a20 }), lampR = () => enamel(0xd4121a, { emissive: 0x50040a });

// ---------- die-cast traffic ----------
export function minibus(colour = 0xf4f1e6, band = 0x1656c4) {          // the Kampala matatu
  const g = new THREE.Group(), paint = enamel(colour), w = 1.45;
  put(g, cast(w, .7, 2.9, .18), paint, 0, .72, 0);
  put(g, cast(w * .96, .62, 2.35, .26), paint, 0, 1.32, -.22);
  put(g, new THREE.BoxGeometry(w * .985, .34, 1.86), glass(), 0, 1.36, -.32);
  for (let i = 0; i < 4; i++) put(g, new THREE.BoxGeometry(w, .36, .07), paint, 0, 1.36, -1.22 + i * .6);
  put(g, new THREE.BoxGeometry(w * .82, .4, .07), glass(), 0, 1.3, 1.0).rotation.x = -.32;
  put(g, new THREE.BoxGeometry(w * .82, .34, .05), glass(), 0, 1.36, -1.44);
  for (let i = 0; i < 9; i++) put(g, new THREE.BoxGeometry(.05, .12, .24), enamel(i % 2 ? band : 0xffffff), w / 2 + .012, .86, -1.12 + i * .28), put(g, new THREE.BoxGeometry(.05, .12, .24), enamel(i % 2 ? band : 0xffffff), -w / 2 - .012, .86, -1.12 + i * .28);
  put(g, cast(w * 1.02, .16, .14, .05), enamel(0x222222), 0, .45, 1.48); put(g, cast(w * 1.02, .16, .14, .05), enamel(0x222222), 0, .45, -1.48);
  for (const s of [-1, 1]) { put(g, cyl(.11, .06).rotateX(Math.PI / 2), lampF(), s * .48, .76, 1.47); put(g, new THREE.BoxGeometry(.14, .2, .05), lampR(), s * .58, .8, -1.47); put(g, new THREE.BoxGeometry(.09, .16, .08), enamel(0x222222), s * .82, 1.18, .95); }
  put(g, new THREE.BoxGeometry(.6, .18, .04), enamel(0x222222), 0, .68, 1.47);
  for (const [dx, c, h] of [[-.3, 0xc8552b, .28], [.28, 0x2c7a52, .2], [0, 0xd9b13b, .24]]) put(g, cast(.45, h, .5, .08), enamel(c), dx, 1.68 + h / 2, -.45 + dx);
  for (const s of [-1, 1]) for (const z of [-.92, .95]) wheel(g, .33, .24, s * .68, .33, z);
  return g;
}
export function bus(colour = 0xd8342a, trim = 0xf6e7b4) {
  const g = new THREE.Group(), paint = enamel(colour);
  put(g, cast(1.7, 1.45, 4.6, .22), paint, 0, 1.25, 0);
  put(g, new THREE.BoxGeometry(1.73, .46, 3.9), glass(), 0, 1.55, -.1);
  for (let i = 0; i < 8; i++) put(g, new THREE.BoxGeometry(1.75, .48, .09), paint, 0, 1.55, -2.0 + i * .55);
  put(g, new THREE.BoxGeometry(1.75, .13, 4.5), enamel(trim), 0, 1.16, 0);
  put(g, new THREE.BoxGeometry(1.45, .62, .05), glass(), 0, 1.5, 2.31);
  put(g, new THREE.BoxGeometry(1.1, .2, .05), enamel(0x111111), 0, 2.0, 2.31);
  for (const s of [-1, 1]) { put(g, cyl(.13, .08).rotateX(Math.PI / 2), lampF(), s * .55, .84, 2.31); put(g, new THREE.BoxGeometry(.16, .26, .06), lampR(), s * .66, .92, -2.31); }
  for (let i = 0; i < 6; i++) put(g, cast(.55, .3 + (i % 3) * .08, .55, .08), enamel([0x2e6ea6, 0xc98a2b, 0x5d7f3c][i % 3]), (i % 2 ? .35 : -.35), 2.16, -1.4 + Math.floor(i / 2) * .9);
  for (const s of [-1, 1]) for (const z of [-1.45, 1.5]) wheel(g, .42, .3, s * .8, .42, z);
  return g;
}
export function truck(colour = 0x1d6b4f, load = true) {
  const g = new THREE.Group(), paint = enamel(colour);
  put(g, cast(1.6, 1.15, 1.25, .28), paint, 0, 1.15, 1.55);
  put(g, new THREE.BoxGeometry(1.62, .42, .7), glass(), 0, 1.38, 1.7);
  put(g, new THREE.BoxGeometry(1.35, .44, .05), glass(), 0, 1.38, 2.2);
  put(g, new THREE.BoxGeometry(1.2, .3, .06), enamel(0xd8dde3, { metalness: .9 }), 0, .86, 2.19);
  put(g, cast(1.75, .2, 3.1, .06), enamel(0x7a4a26), 0, .75, -.7);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) put(g, new THREE.BoxGeometry(.08, .55, .12), enamel(0x8d5a30), s * .83, 1.1, -2.15 + i * .48);
  for (let i = 0; load && i < 12; i++) put(g, new THREE.SphereGeometry(.34, 10, 8), matte([0x4f7f2c, 0x88a83a, 0xc9a13a][i % 3]), ((i % 3) - 1) * .48, 1.15 + (i > 8 ? .42 : 0), -1.9 + Math.floor(i / 3) * .6);
  for (const s of [-1, 1]) for (const z of [-1.7, -.8, 1.55]) wheel(g, .42, .3, s * .8, .42, z);
  return g;
}
export function person(shirt = 0xe0512d, trousers = 0x2b3a66) {       // a peg-shaped painted figure
  const g = new THREE.Group(), skin = enamel([0x6b4128, 0x8a5a36, 0xa8714a][Math.abs(shirt) % 3]);
  for (const s of [-1, 1]) put(g, cyl(.09, .55, 8), enamel(trousers), s * .11, .28, 0);
  put(g, new THREE.CylinderGeometry(.18, .26, .62, 10), enamel(shirt), 0, .85, 0);
  put(g, new THREE.SphereGeometry(.21, 14, 12), skin, 0, 1.36, 0);
  put(g, new THREE.SphereGeometry(.22, 12, 8, 0, Math.PI * 2, 0, 1.3), enamel(0x1b1210), 0, 1.38, 0);
  const arm = new THREE.Group(); arm.position.set(.25, 1.08, 0); g.add(arm); put(arm, cyl(.065, .52, 8), enamel(shirt), 0, -.24, 0);
  const other = new THREE.Group(); other.position.set(-.25, 1.08, 0); g.add(other); put(other, cyl(.065, .52, 8), enamel(shirt), 0, -.24, 0);
  g.userData.arm = arm; return g;
}
export function boda(shirt = 0xf2b311) {
  const g = new THREE.Group();
  for (const z of [-.55, .55]) wheel(g, .28, .12, 0, .28, z);
  put(g, cast(.24, .26, .85, .08), enamel(0xc81d25), 0, .55, 0); put(g, cyl(.035, .6, 8).rotateZ(Math.PI / 2), enamel(0x222222), 0, .95, .48);
  put(g, cyl(.035, .55, 8), enamel(0x999999, { metalness: .8 }), 0, .66, .52).rotation.x = -.35;
  const p = person(shirt); p.scale.setScalar(.82); p.position.set(0, .2, -.05); g.add(p);
  put(g, new THREE.SphereGeometry(.2, 12, 10), enamel(0xd8262c), 0, 1.36, -.05);
  return g;
}

// ---------- buildings ----------
function roofGeo(w, h, d) {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
export function house(wall, roof, w, h, d, shop, style) {
  const g = new THREE.Group();
  put(g, cast(w, h, d, .08), enamel(wall, { roughness: .6 }), 0, h / 2, 0);
  if (style === 'flat') {                                  // desert towns: flat roofs with a low wall round them
    for (const s of [-1, 1]) { put(g, new THREE.BoxGeometry(.14, .3, d), enamel(wall, { roughness: .8 }), s * (w / 2 - .07), h + .12, 0); put(g, new THREE.BoxGeometry(w, .3, .14), enamel(wall, { roughness: .8 }), 0, h + .12, s * (d / 2 - .07)); }
    put(g, cast(w * .4, .4, d * .35, .05), enamel(roof), -w * .18, h + .2, -d * .2);
  } else put(g, roofGeo(w * 1.16, .75, d * 1.14), enamel(roof), 0, h, 0);
  if (style !== 'flat') for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { const rib = put(g, new THREE.BoxGeometry(Math.hypot(w * .58, .75), .04, .07), enamel(roof, { roughness: .2, metalness: .4 }), s * w * .29, h + .39, i * d * .16); rib.rotation.z = -s * Math.atan2(.75, w * .58); }
  if (window.__toy) {
    const trim = matte(0xcdc3ae), stone = matte(0x6f665a), tin = enamel(roof, { roughness: .55, metalness: .25 });
    put(g, new THREE.BoxGeometry(w + .14, .22, d + .14), stone, 0, .11, 0);
    if (style !== 'flat') {
      const run = Math.hypot(w * .58, .75), tilt = Math.atan2(.75, w * .58);
      for (const s of [-1, 1]) {
        for (let z = -d * .56; z <= d * .56; z += .17) put(g, cyl(.035, run, 6).rotateZ(Math.PI / 2), tin, s * w * .29, h + .405, z).rotation.z = -s * tilt;
        put(g, new THREE.BoxGeometry(.07, .12, d * 1.16), trim, s * w * .58, h - .02, 0);                      // gutter board
        put(g, cyl(.04, h, 6), stone, s * (w / 2 + .05), h / 2, d / 2 - .12);                                   // downpipe
      }
      put(g, cyl(.07, d * 1.16, 8).rotateX(Math.PI / 2), tin, 0, h + .78, 0);
    }
    for (let f = 0; f < Math.max(1, Math.floor(h / 1.25)); f++) for (let i = 0; i < 2; i++) for (const s of [-1, 1]) {
      const y = .75 + f * 1.15, z = -d / 4 + i * d / 2, x = s * (w / 2 + .09);
      put(g, new THREE.BoxGeometry(.04, .43, .03), trim, x, y, z); put(g, new THREE.BoxGeometry(.04, .03, .38), trim, x, y, z);     // glazing bars
      put(g, new THREE.BoxGeometry(.14, .06, .62), stone, x, y - .31, z);                                                          // sill
      put(g, new THREE.BoxGeometry(.11, .08, .6), trim, x, y + .31, z);                                                            // lintel
    }
    for (const s of [-1, 1]) put(g, new THREE.BoxGeometry(.07, 1.08, .1), trim, s * .35, .54, d / 2 + .05);
    put(g, new THREE.BoxGeometry(.8, .09, .12), trim, 0, 1.08, d / 2 + .05);
    put(g, new THREE.BoxGeometry(.9, .08, .3), stone, 0, .04, d / 2 + .2);
  }
  const floors = Math.max(1, Math.floor(h / 1.25));
  for (let f = 0; f < floors; f++) for (let i = 0; i < 2; i++) {
    const y = .75 + f * 1.15, z = -d / 4 + i * d / 2;
    for (const s of [-1, 1]) { put(g, new THREE.BoxGeometry(.04, .55, .5), enamel(0xfdfaf0), s * (w / 2 + .03), y, z); put(g, new THREE.BoxGeometry(.05, .43, .38), glass(), s * (w / 2 + .045), y, z); }
  }
  put(g, new THREE.BoxGeometry(.62, 1.0, .06), enamel(0x74401f), 0, .5, d / 2 + .03);
  if (shop) for (let i = 0; i < 6; i++) put(g, new THREE.BoxGeometry(w / 6, .07, .8), enamel(i % 2 ? 0xfdfaf0 : shop), -w / 2 + w / 12 + i * w / 6, 1.35, d / 2 + .38).rotation.x = .3;
  return g;
}
export function stall(colour) {
  const g = new THREE.Group();
  put(g, cast(1.3, .65, .8, .06), matte(0x9b6a3c), 0, .33, 0);
  put(g, cyl(.04, 1.8, 6), enamel(0x6b4a2f), 0, .9, 0);
  for (let i = 0; i < 8; i++) put(g, new THREE.ConeGeometry(1.05, .42, 2, 1, true, i / 8 * Math.PI * 2, Math.PI / 4), enamel(i % 2 ? colour : 0xfdfaf0, { side: THREE.DoubleSide }), 0, 1.9, 0);
  for (let i = 0; i < 12; i++) put(g, new THREE.SphereGeometry(.12, 8, 6), enamel([0xf28c18, 0xd93a2b, 0x74a32a, 0xf2d21b][i % 4]), -.48 + (i % 6) * .19, .74, i < 6 ? -.18 : .12);
  return g;
}

// ---------- nature ----------
export function elephant(k = 1) {
  const g = new THREE.Group(), skin = enamel(0x8b8c92, { roughness: .55 });
  put(g, new THREE.SphereGeometry(1, 18, 14), skin, 0, 1.6, 0).scale.set(.95, .9, 1.35);
  put(g, new THREE.SphereGeometry(.62, 16, 12), skin, 0, 2.05, 1.35);
  for (const s of [-1, 1]) { const e = put(g, new THREE.SphereGeometry(.62, 14, 10), skin, s * .72, 2.05, 1.1); e.scale.set(.16, 1, .85); e.rotation.y = s * .5; put(g, new THREE.ConeGeometry(.08, .75, 8), enamel(0xfaf3dd), s * .25, 1.55, 1.95).rotation.x = 2.2; for (const z of [-.75, .7]) put(g, cyl(.24, 1.1, 10), skin, s * .5, .55, z); put(g, new THREE.SphereGeometry(.06, 8, 6), enamel(0x111111), s * .3, 2.2, 1.88); }
  const trunk = new THREE.CatmullRomCurve3([V3(0, 2.0, 1.85), V3(0, 1.45, 2.25), V3(0, .8, 2.2), V3(0, .65, 2.5)]);
  put(g, new THREE.TubeGeometry(trunk, 16, .15, 8), skin);
  g.scale.setScalar(k); return g;
}
export function giraffe() {
  const g = new THREE.Group(), tan = enamel(0xe0a94a), spot = enamel(0x8a4f1f);
  put(g, cast(.8, .8, 1.6, .3), tan, 0, 2.2, 0);
  for (const s of [-1, 1]) for (const z of [-.55, .55]) put(g, cyl(.1, 1.9, 8), tan, s * .28, .95, z);
  const neck = put(g, new THREE.CylinderGeometry(.16, .28, 2.3, 10), tan, 0, 3.4, 1.05); neck.rotation.x = .45;
  put(g, cast(.36, .36, .75, .14), tan, 0, 4.5, 1.7);
  for (const s of [-1, 1]) put(g, cyl(.035, .3, 6), spot, s * .11, 4.8, 1.55);
  for (let i = 0; i < 14; i++) put(g, new THREE.SphereGeometry(.17, 8, 6), spot, (i % 2 ? 1 : -1) * .39, 2.0 + (i % 3) * .2, -.65 + (i % 7) * .2).scale.x = .25;
  return g;
}
export function hippo() {
  const g = new THREE.Group(), skin = enamel(0x9a7884);
  put(g, new THREE.SphereGeometry(.85, 16, 12), skin, 0, .1, -.3).scale.set(1, .7, 1.3);
  put(g, cast(.85, .55, .9, .25), skin, 0, .38, .9);
  for (const s of [-1, 1]) { put(g, new THREE.SphereGeometry(.13, 8, 6), skin, s * .3, .74, .65); put(g, new THREE.SphereGeometry(.07, 8, 6), enamel(0x111111), s * .23, .72, 1.02); put(g, new THREE.SphereGeometry(.08, 8, 6), enamel(0x5d3d48), s * .2, .66, 1.34); }
  return g;
}
export function croc() {
  const g = new THREE.Group(), skin = matte(0x4f7030);
  put(g, cast(.55, .3, 1.7, .14), skin, 0, 0, 0); put(g, cast(.38, .2, .9, .08), skin, 0, 0, 1.2);
  const tail = put(g, new THREE.ConeGeometry(.24, 1.6, 8), skin, 0, 0, -1.55); tail.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) put(g, new THREE.ConeGeometry(.09, .18, 4), skin, 0, .21, -1 + i * .23);
  for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(.09, 8, 6), enamel(0xf2d21b), s * .14, .2, .8);
  return g;
}
export function boat(colour = 0x2166b5) {
  const g = new THREE.Group();
  put(g, new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), enamel(colour, { side: THREE.DoubleSide }), 0, .35, 0).scale.set(.65, .5, 1.7);
  put(g, new THREE.TorusGeometry(1, .06, 8, 28).rotateX(Math.PI / 2), enamel(0xf4c400), 0, .36, 0).scale.set(.65, 1, 1.7);
  const p = person(0xf6f0dd); p.scale.setScalar(.75); p.position.set(0, -.1, -.6); g.add(p);
  put(g, cyl(.035, 2, 6), matte(0x7a5430), .35, .7, -.4).rotation.z = 1.0;
  return g;
}
export function palm() {
  const g = new THREE.Group(); let p = V3(0, 0, 0);
  for (let i = 0; i < 7; i++) { put(g, new THREE.CylinderGeometry(.14 - i * .008, .18 - i * .008, .55, 8), matte(i % 2 ? 0x8a6238 : 0x76532f), p.x, p.y + .27, 0); p = V3(p.x + i * .035, p.y + .52, 0); }
  for (let i = 0; i < 8; i++) { const leaf = new THREE.Group(); leaf.position.copy(p); leaf.rotation.y = i / 8 * Math.PI * 2; g.add(leaf); const m = put(leaf, new THREE.SphereGeometry(1, 10, 6), matte(0x2f8a3a), 0, -.08, .95); m.scale.set(.24, .05, 1.1); m.rotation.x = .32; }
  put(g, new THREE.SphereGeometry(.2, 8, 6), matte(0x6b4a1e), p.x, p.y - .15, .1);
  return g;
}

// ---------- the hobby table around the model ----------
export function tableProps(scene, y) {
  const at = (g, x, z, r = 0) => { g.position.set(x, y, z); g.rotation.y = r; scene.add(g); return g; };
  for (const [i, c] of [0xd8342a, 0x1656c4, 0xf4c400, 0x2c8a4a, 0xf4f1e6].entries()) {       // paint pots
    const g = new THREE.Group(); put(g, cyl(2.6, 4, 24), enamel(0xdfe6ea, { transparent: true, opacity: .75, roughness: .05 }), 0, 2, 0); put(g, cyl(2.3, 3, 24), enamel(c), 0, 1.7, 0); put(g, cyl(2.75, 1.1, 24), enamel(i % 2 ? 0x222222 : c), 0, 4.55, 0);
    at(g, -52 + i * 6.6 + (i % 2), 55 + (i % 2) * 3);
  }
  const brush = new THREE.Group(); put(brush, cyl(.6, 18, 12).rotateZ(Math.PI / 2), enamel(0xc43b2c), 0, .6, 0); put(brush, cyl(.75, 3, 12).rotateZ(Math.PI / 2), enamel(0xcfd4da, { metalness: .9 }), 10.4, .75, 0); put(brush, new THREE.ConeGeometry(.75, 4.5, 12).rotateZ(-Math.PI / 2), matte(0x3b2a1a), 14, .75, 0); at(brush, -12, 58, .14);
  const mug = new THREE.Group(); put(mug, new THREE.CylinderGeometry(5.2, 4.8, 11, 30, 1, true), enamel(0x1656c4, { side: THREE.DoubleSide }), 0, 5.5, 0); put(mug, new THREE.CircleGeometry(5, 30).rotateX(-Math.PI / 2), enamel(0x4a2a14, { roughness: .2 }), 0, 9, 0); put(mug, new THREE.TorusGeometry(3, .8, 12, 24), enamel(0x1656c4), 6.4, 5.8, 0); at(mug, 82, 34, .4);
  const tube = new THREE.Group(); put(tube, cyl(2, 11, 18).rotateZ(Math.PI / 2), enamel(0xf4c400), 0, 2, 0); put(tube, cyl(.8, 3, 12).rotateZ(Math.PI / 2), enamel(0xd8342a), 7, 2, 0); at(tube, 24, 57, -.3);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 96; const g2 = c.getContext('2d'); g2.fillStyle = '#d9dee2'; g2.fillRect(0, 0, 1024, 96); g2.fillStyle = '#1a1a1a'; g2.font = '22px sans-serif'; for (let i = 0; i <= 150; i++) { g2.fillRect(12 + i * 6.6, 0, 2, i % 10 ? (i % 5 ? 16 : 26) : 40); if (i % 10 === 0) g2.fillText(i / 10, 8 + i * 6.6, 66); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const ruler = new THREE.Group(); put(ruler, new THREE.BoxGeometry(56, .35, 5.2), enamel(0xcfd4da, { metalness: .6 }), 0, .2, 0); put(ruler, new THREE.PlaneGeometry(56, 5.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .4 }), 0, .4, 0); at(ruler, 45, 57, -.03);
}
// squash a finished group into one mesh per material, so a phone only draws a handful of things
export function bake(group) {
  group.updateMatrixWorld(true);
  const by = new Map();
  group.traverse(o => { if (!o.isMesh) return; const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); (by.get(o.material) || by.set(o.material, []).get(o.material)).push(g); });
  const out = new THREE.Group();
  for (const [mat, list] of by) {
    const n = list.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let i = 0;
    for (const g of list) { pos.set(g.attributes.position.array, i * 3); nor.set(g.attributes.normal.array, i * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, i * 2); i += g.attributes.position.count; g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; out.add(m);
  }
  return out;
}
