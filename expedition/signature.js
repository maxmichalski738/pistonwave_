// Recognisable details for each model, added on top of the body in 3D. No badges or logos.
// Every part is positioned by firing a ray at the finished body, so it sits on the panel of that car.
import * as THREE from '/vendor/three.module.js';
import { RULES } from './features.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .35, metalness: .2, side: THREE.DoubleSide, ...o });
const M = {
  black: () => std(0x0b0c0f, { roughness: .6 }), chrome: () => std(0xe9edf3, { metalness: 1, roughness: .14 }),
  white: () => std(0xf3f3ee), red: () => std(0xd30f18, { emissive: 0x70040a }), amber: () => std(0xffa012, { emissive: 0x552800 }),
  lens: () => std(0xeef5ff, { emissive: 0x8fa8d8, roughness: .08, metalness: .5 }), gold: () => std(0xc99a2e, { metalness: .8, roughness: .3 }),
  blue: () => std(0x1747c9), yellow: () => std(0xf4c400), wood: () => std(0x8a5327, { roughness: .7 }), silver: () => std(0xaeb4bd, { metalness: .85, roughness: .3 })
};

export function match(car) {
  const name = `${car.make}|${car.model}`;
  for (const [make, re, list] of RULES) if (make === car.make && re.test(car.model) && (!list.from || car.year >= list.from) && (!list.to || car.year <= list.to)) return list.f;
  return null;
}

function kit(model) {
  const { chassis, mats, spec } = model;
  chassis.updateMatrixWorld(true);
  const solid = []; chassis.traverse(o => { if (o.isMesh) solid.push(o); });
  const bb = new THREE.Box3(); solid.forEach(o => bb.expandByObject(o));
  const front = bb.max.z, rear = bb.min.z, L = front - rear, half = spec.wid / 2, H = spec.h, ground = spec.g;
  const ray = new THREE.Raycaster(), v = (x, y, z) => new THREE.Vector3(x, y, z);
  const hit = (from, dir) => { ray.set(from, dir); return ray.intersectObjects(solid, false)[0]?.point; };
  const Z = u => front - u * L;                               // u: 0 nose, 1 tail
  const topY = (x, z) => hit(v(x, 6, z), v(0, -1, 0))?.y;
  const sideX = (s, y, z) => hit(v(s * 4, y, z), v(-s, 0, 0))?.x;
  const faceZ = (end, x, y) => hit(v(x, y, end * 9), v(0, 0, -end))?.z;
  // a point on the body: top (a = across -1..1), side, or an end
  const onTop = (u, a, lift = .014) => { const x = a * half, z = Z(u), y = topY(x, z); return v(x, (y ?? H * .7) + lift, z); };
  const onSide = (s, u, y, lift = .016) => { const z = Z(u), x = sideX(s, y * H, z); return v(x === undefined ? s * half : x + s * lift, y * H, z); };
  const onEnd = (end, a, y, lift = .018) => { const x = a * half, z = faceZ(end, x, y * H); return v(x, y * H, z === undefined ? (end > 0 ? front : rear) : z + end * lift); };
  const add = o => { o.castShadow = true; chassis.add(o); return o; };
  const mat = n => n === 'paint' ? mats.paint : n === 'glass' ? mats.glass : M[n]();
  const box = (w, h, d, m, p, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(m)); o.position.copy(p); o.rotation.set(rx, ry, rz); return add(o); };
  const rod = (a, b, r, m) => { const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat(m)); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize()); return add(o); };
  const line = (pts, r, m) => { const g = mat(m); for (let i = 1; i < pts.length; i++) { const o = rod(pts[i - 1], pts[i], r, m); o.material = g; const j = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), g); j.position.copy(pts[i]); add(j); } };
  const dome = (p, rx, ry, rz, m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat(m)); o.scale.set(rx, ry, rz); o.position.copy(p); return add(o); };
  // a flat filled shape standing on the front or back of the car; pts are [across(metres), up(metres)]
  const plate = (end, cx, cy, pts, m, lift = .012, depth = .02) => {
    let z = null; for (const [px, py] of [[0, 0], ...pts]) { const q = faceZ(end, cx + px * .9, cy + py * .9); if (q !== undefined) z = z === null ? q : end > 0 ? Math.max(z, q) : Math.min(z, q); }
    z ??= end > 0 ? front : rear;
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), mat(m));
    o.position.set(cx, cy, end > 0 ? z + lift - depth : z - lift); return add(o);
  };
  const surfaceStrip = (u0, u1, a, width, m, n = 40) => {       // a painted stripe over bonnet, roof and boot
    const pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; for (const e of [-1, 1]) { const p = onTop(u, a + e * width / 2, .012); pos.push(p.x, p.y, p.z); } if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return add(new THREE.Mesh(g, mat(m)));
  };
  const sideBand = (u0, u1, y0, y1, m, n = 34) => { for (const s of [-1, 1]) {
    const pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n; for (const y of [y0, y1]) { const p = onSide(s, u, y, .012); pos.push(p.x, p.y, p.z); } if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); add(new THREE.Mesh(g, mat(m)));
  } };
  // how high the nose, tail and waistline of this body really are
  const noseY = (topY(0, Z(.07)) ?? H * .5) / H, tailY = (topY(0, Z(.95)) ?? H * .6) / H, g = ground / H;
  return { mats, spec, front, rear, L, half, H, ground, g, Z, v, onTop, onSide, onEnd, topY, sideX, faceZ, add, mat, box, rod, line, dome, plate, surfaceStrip, sideBand, noseY, tailY };
}

// shapes (metres)
const ring = (rx, ry, n = 24) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * rx, Math.sin(i / n * Math.PI * 2) * ry]);
const rect = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
const rr = (w, h, r) => { const p = []; for (const [cx, cy, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]]) for (let i = 0; i <= 4; i++) { const t = (a + i / 4) * Math.PI / 2; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return p; };

// where the nose and tail features go, as fractions of height
const gy = k => k.g + (k.noseY - k.g) * .56;        // grille centre
const ly = k => k.g + (k.noseY - k.g) * .76;        // lamp line
const ty = k => k.g + (k.tailY - k.g) * .68;        // tail lamp line
function grille(k, pts, bars = 0, dir = 'v', edge = 'chrome', w = .5, h = .2, cx = 0, cyf = gy(k)) {
  const cy = cyf * k.H;
  k.plate(1, cx, cy, pts.map(([x, y]) => [x * 1.14, y * 1.2]), edge, .012);
  k.plate(1, cx, cy, pts, 'black', .022);
  for (let i = 0; i < bars; i++) {
    const t = (i + .5) / bars - .5;
    if (dir === 'v') k.plate(1, cx + t * w * .9, cy, rect(.022, h * .82), 'chrome', .032);
    else k.plate(1, cx, cy + t * h * .9, rect(w * .84, .02), 'chrome', .032);
  }
}
const lamps = (k, list, m = 'lens', end = 1) => { for (const [a, y, rx, ry] of list) for (const s of [-1, 1]) { const cx = s * a * k.half; k.plate(end, cx, y * k.H, ring(rx * 1.22, ry * 1.22), 'chrome', .016); k.plate(end, cx, y * k.H, ring(rx, ry), m, .03); } };
const sweep = (k, pts, r, m, end = 1) => { for (const s of [-1, 1]) k.line(pts.map(([a, y]) => k.onEnd(end, s * a, y, .03)), r, m); };

export const PARTS = {
  // ---- grilles
  kidney: ['twin kidney grille', k => { for (const s of [-1, 1]) grille(k, rr(.26, .17, .06), 5, 'v', 'chrome', .26, .17, s * .15); }],
  kidneytall: ['tall upright twin grille', k => { for (const s of [-1, 1]) grille(k, rr(.24, .4, .08), 5, 'v', 'chrome', .24, .4, s * .14, gy(k) - .02); }],
  kidneywide: ['wide low twin grille', k => { for (const s of [-1, 1]) grille(k, [[-.2, -.06], [.2, -.08], [.22, .07], [-.2, .09]], 0, 'v', 'black', .4, .16, s * .23); }],
  scudetto: ['triangular shield grille', k => { grille(k, [[-.2, .12], [.2, .12], [.14, -.02], [0, -.2], [-.14, -.02]], 4, 'h', 'chrome', .26, .22); for (const s of [-1, 1]) grille(k, [[-.2, -.04], [.18, -.05], [.2, .04], [-.18, .05]], 3, 'h', 'black', .36, .08, s * k.half * .55, gy(k) - .1); }],
  singleframe: ['deep hexagon grille', k => grille(k, [[-.34, .13], [.34, .13], [.42, .02], [.29, -.17], [-.29, -.17], [-.42, .02]], 5, 'h', 'chrome', .7, .28)],
  shield: ['wing-shaped grille', k => grille(k, [[-.34, .11], [.34, .11], [.3, -.02], [.14, -.13], [-.14, -.13], [-.3, -.02]], 5, 'h', 'chrome', .5, .22)],
  horseshoe: ['horseshoe grille', k => grille(k, [[-.14, -.2], [.14, -.2], [.18, .02], [.13, .17], [0, .22], [-.13, .17], [-.18, .02]], 5, 'v', 'chrome', .26, .34)],
  pantheon: ['upright temple grille and mascot', k => { grille(k, rect(.66, .34), 11, 'v', 'chrome', .66, .34, 0, gy(k) + .04); k.plate(1, 0, (gy(k) + .04) * k.H + .2, [[-.4, -.03], [.4, -.03], [.34, .03], [-.34, .03]], 'chrome', .04); const p = k.onTop(.035, 0, .1); k.rod(p.clone().setY(p.y - .1), p, .016, 'chrome'); k.dome(p, .03, .045, .03, 'chrome'); }],
  oval: ['oval mouth grille', k => grille(k, ring(.27, .13), 4, 'h', 'chrome', .46, .22)],
  ovalbig: ['gaping oval mouth', k => grille(k, ring(.4, .19), 0, 'h', 'chrome', .7, .3, 0, gy(k) - .03)],
  star: ['round star-style grille', k => { const y = gy(k) * k.H; grille(k, [[-.44, .1], [.44, .1], [.34, -.12], [-.34, -.12]], 2, 'h', 'chrome', .8, .2); k.plate(1, 0, y, ring(.1, .1), 'chrome', .045); k.plate(1, 0, y, ring(.075, .075), 'black', .055); for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 3; k.plate(1, Math.cos(a) * .036, y + Math.sin(a) * .036, [[-.009, -.04], [.009, -.04], [.003, .04], [-.003, .04]].map(([x, yy]) => [x * Math.cos(a - Math.PI / 2) - yy * Math.sin(a - Math.PI / 2), x * Math.sin(a - Math.PI / 2) + yy * Math.cos(a - Math.PI / 2)]), 'chrome', .066); } }],
  uprightbars: ['tall chrome radiator grille', k => grille(k, rr(.46, .3, .04), 9, 'v', 'chrome', .46, .3, 0, gy(k) + .03)],
  eggcrate: ['wide egg-crate grille', k => grille(k, [[-.46, .08], [.46, .08], [.4, -.09], [-.4, -.09]], 9, 'v', 'chrome', .84, .16)],
  slots7: ['seven upright slots', k => { for (let i = -3; i <= 3; i++) { k.plate(1, i * .1, gy(k) * k.H, rr(.07, .26, .03), 'chrome', .014); k.plate(1, i * .1, gy(k) * k.H, rr(.042, .22, .02), 'black', .026); } }],
  threebar: ['three-bar chrome grille', k => grille(k, [[-.42, .09], [.42, .09], [.38, -.09], [-.38, -.09]], 3, 'h', 'chrome', .84, .2)],
  crosshair: ['crosshair grille', k => { const y = gy(k) * k.H; grille(k, [[-.5, .11], [.5, .11], [.46, -.1], [-.46, -.1]], 0, 'h', 'black', 1, .2); k.plate(1, 0, y, rect(1.0, .035), 'chrome', .04); k.plate(1, 0, y, rect(.04, .24), 'chrome', .044); }],
  splitnose: ['split twin nostrils', k => { for (const s of [-1, 1]) grille(k, [[-.18, .06], [.18, .08], [.16, -.07], [-.14, -.06]].map(([x, y]) => [x * s, y]).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])), 3, 'h', 'chrome', .34, .13, s * .26); k.plate(1, 0, gy(k) * k.H, [[-.02, -.14], [.02, -.14], [.05, .14], [-.05, .14]], 'paint', .05); }],
  spindle: ['hourglass spindle grille', k => grille(k, [[-.3, .17], [.3, .17], [.13, .02], [.36, -.2], [-.36, -.2], [-.13, .02]], 5, 'h', 'chrome', .4, .34, 0, gy(k) - .02)],
  tiger: ['pinched tiger-nose grille', k => grille(k, [[-.42, .08], [-.06, .05], [0, .07], [.06, .05], [.42, .08], [.34, -.07], [.07, -.08], [0, -.04], [-.07, -.08], [-.34, -.07]], 7, 'v', 'chrome', .7, .13)],
  hexmouth: ['huge black hexagon mouth', k => grille(k, [[-.36, .1], [.36, .1], [.5, -.06], [.34, -.2], [-.34, -.2], [-.5, -.06]], 0, 'h', 'black', .9, .3, 0, gy(k) - .06)],
  widemouth: ['full-width smiling intake', k => grille(k, [[-.64, .06], [-.3, -.01], [.3, -.01], [.64, .06], [.46, -.15], [-.46, -.15]], 0, 'h', 'black', 1.2, .2, 0, gy(k) - .07)],
  slimbar: ['thin chrome letterbox grille', k => grille(k, rect(.8, .07), 1, 'h', 'chrome', .8, .07)],
  noGrille: ['smooth grille-free nose', k => { k.plate(1, 0, gy(k) * k.H, [[-.46, .06], [.46, .06], [.4, .09], [-.4, .09]], 'paint', .03); k.plate(1, 0, (k.g + .07) * k.H, rr(.7, .1, .04), 'black', .03); }],
  trident: ['oval slatted grille with prong', k => { grille(k, ring(.3, .15), 9, 'v', 'chrome', .52, .26); const y = gy(k) * k.H; for (const x of [-.04, 0, .04]) k.plate(1, x, y + .02, rect(.012, .09), 'chrome', .05); k.plate(1, 0, y - .025, rect(.1, .014), 'chrome', .052); }],
  // ---- headlamps
  round2: ['big round headlamps', k => lamps(k, [[.68, ly(k), .15, .15]])],
  round4: ['four round headlamps', k => lamps(k, [[.78, ly(k), .09, .09], [.5, ly(k), .09, .09]])],
  round4big: ['big-and-small round lamps', k => lamps(k, [[.74, ly(k), .12, .12], [.43, ly(k) - .02, .07, .07]])],
  bugeye: ['lamps perched on the bonnet', k => { for (const s of [-1, 1]) { const p = k.onTop(.08, s * .55, .07); k.dome(p, .14, .13, .17, 'paint'); k.dome(p.clone().add(k.v(0, .005, .13)), .1, .1, .05, 'lens'); } }],
  popups: ['pop-up headlamps, raised', k => { for (const s of [-1, 1]) { const p = k.onTop(.11, s * .56, .07); k.box(.34, .13, .2, 'paint', p, -.05); k.box(.27, .085, .02, 'lens', p.clone().add(k.v(0, 0, .105))); } }],
  square4: ['four square headlamps', k => { for (const a of [.76, .5]) for (const s of [-1, 1]) { k.plate(1, s * a * k.half, ly(k) * k.H, rect(.21, .14), 'chrome', .016); k.plate(1, s * a * k.half, ly(k) * k.H, rect(.17, .105), 'lens', .03); } }],
  squarebig: ['big square headlamps', k => { for (const s of [-1, 1]) { k.plate(1, s * .68 * k.half, ly(k) * k.H, rect(.36, .17), 'chrome', .016); k.plate(1, s * .68 * k.half, ly(k) * k.H, rect(.31, .13), 'lens', .03); k.plate(1, s * .9 * k.half, ly(k) * k.H, rect(.1, .13), 'amber', .036); } }],
  slimeyes: ['slim blade headlamps', k => sweep(k, [[.4, ly(k)], [.62, ly(k) + .025], [.86, ly(k) + .06]], .032, 'lens')],
  hammer: ['sideways-T daylight lamps', k => { sweep(k, [[.46, ly(k)], [.9, ly(k)]], .024, 'lens'); sweep(k, [[.68, ly(k) - .055], [.68, ly(k) + .055]], .022, 'lens'); }],
  claws: ['three claw-mark daylights', k => { for (const d of [0, .1, .2]) sweep(k, [[.56 + d, ly(k) - .05], [.62 + d, ly(k) + .07]], .019, 'lens'); }],
  halo: ['four ringed headlamps', k => { for (const a of [.76, .5]) for (const s of [-1, 1]) { k.plate(1, s * a * k.half, ly(k) * k.H, ring(.11, .1), 'lens', .02); k.plate(1, s * a * k.half, ly(k) * k.H, ring(.078, .07), 'black', .034); k.plate(1, s * a * k.half, ly(k) * k.H, ring(.034, .034), 'lens', .048); } }],
  eyebrow: ['swept-back eyebrow lamps', k => sweep(k, [[.45, ly(k) - .02], [.66, ly(k) + .06], [.92, ly(k) + .09], [.9, ly(k) + .02]], .024, 'lens')],
  quadpods: ['stacked four-pod lamps', k => { for (const s of [-1, 1]) for (const [dx, dy] of [[-.07, .045], [.07, .045], [-.07, -.045], [.07, -.045]]) { k.plate(1, s * .68 * k.half + dx, ly(k) * k.H + dy, rr(.11, .065, .02), 'lens', .034); } }],
  matrixlow: ['split high and low lamps', k => { sweep(k, [[.5, ly(k) + .06], [.9, ly(k) + .07]], .018, 'lens'); for (const s of [-1, 1]) k.plate(1, s * .7 * k.half, (ly(k) - .1) * k.H, rr(.2, .12, .04), 'black', .03), k.plate(1, s * .7 * k.half, (ly(k) - .1) * k.H, ring(.05, .045), 'lens', .044); }],
  spots: ['row of rally spotlamps', k => { for (const x of [-.45, -.15, .15, .45]) { k.plate(1, x, (gy(k) - .01) * k.H, ring(.13, .13), 'black', .09, .09); k.plate(1, x, (gy(k) - .01) * k.H, ring(.108, .108), x * x > .1 ? 'lens' : 'yellow', .105); } }],
  fogpair: ['two extra driving lamps', k => lamps(k, [[.34, gy(k) - .04, .1, .1]], 'yellow')],
  // ---- tail lamps
  ringtail: ['four round tail lamps', k => { for (const a of [.76, .46]) for (const s of [-1, 1]) { const y = ty(k) * k.H; k.plate(-1, s * a * k.half, y, ring(.12, .12), 'red', .02); k.plate(-1, s * a * k.half, y, ring(.075, .075), 'black', .032); k.plate(-1, s * a * k.half, y, ring(.045, .045), 'red', .044); } }],
  round2tail: ['single big round tail lamps', k => lamps(k, [[.72, ty(k), .15, .15]], 'red', -1)],
  tailbar: ['full-width tail light bar', k => sweep(k, [[0, ty(k)], [.45, ty(k)], [.9, ty(k)]], .034, 'red', -1)],
  tailpanel: ['ribbed red panel across the tail', k => { const y = ty(k) * k.H; k.plate(-1, 0, y, rect(k.half * 1.72, .2), 'red', .02); for (const d of [-.055, 0, .055]) k.plate(-1, 0, y + d, rect(k.half * 1.72, .014), 'black', .034); }],
  clawtail: ['three upright tail bars each side', k => { for (const a of [.56, .7, .84]) for (const s of [-1, 1]) k.plate(-1, s * a * k.half, ty(k) * k.H, rect(.075, .26), 'red', .03); }],
  towers: ['tall pillar tail lamps', k => sweep(k, [[.86, ty(k) - .12], [.86, ty(k)], [.82, Math.min(.9, ty(k) + .22)]], .05, 'red', -1)],
  ltail: ['L-shaped tail lamps', k => sweep(k, [[.42, ty(k) - .03], [.88, ty(k) - .03], [.9, ty(k) + .11]], .034, 'red', -1)],
  ctail: ['hooked C-shaped tail lamps', k => sweep(k, [[.55, ty(k) + .07], [.9, ty(k) + .07], [.9, ty(k) - .09], [.62, ty(k) - .09]], .028, 'red', -1)],
  ytail: ['Y-shaped tail lamps', k => { sweep(k, [[.9, ty(k) + .08], [.66, ty(k)], [.4, ty(k)]], .024, 'red', -1); sweep(k, [[.66, ty(k)], [.9, ty(k) - .09]], .024, 'red', -1); }],
  slats3: ['triple-slat red tail lamps', k => { for (const d of [-.07, 0, .07]) sweep(k, [[.42, ty(k) + d], [.9, ty(k) + d]], .022, 'red', -1); }],
  blocktail: ['big two-colour square tail lamps', k => { for (const s of [-1, 1]) { const x = s * .68 * k.half, y = ty(k) * k.H; k.plate(-1, x, y, rect(.38, .2), 'red', .02); k.plate(-1, x - s * .1, y, rect(.12, .18), 'amber', .034); k.plate(-1, x + s * .12, y - .05, rect(.1, .07), 'white', .036); } }],
  // ---- bonnet and roof
  scoop: ['tall bonnet air scoop', k => { const p = k.onTop(.17, 0, .065); k.box(.56, .12, .42, 'paint', p, .03); k.box(.46, .075, .03, 'black', p.clone().add(k.v(0, 0, .215))); }],
  powerdome: ['raised bonnet hump', k => { const p = k.onTop(.2, 0, -.01); k.dome(p, .26, .085, k.L * .14, 'paint'); }],
  twinbulge: ['two bonnet ridges', k => { for (const a of [-.34, .34]) k.line([.08, .14, .2, .26].map(u => k.onTop(u, a, .012)), .045, 'paint'); }],
  shaker: ['black engine poking through the bonnet', k => { const p = k.onTop(.2, 0, .08); k.box(.42, .15, .5, 'black', p); k.box(.3, .06, .2, 'chrome', p.clone().add(k.v(0, .09, -.05))); }],
  louvres: ['slatted bonnet vents', k => { for (const a of [-.42, .42]) for (let i = 0; i < 5; i++) { const p = k.onTop(.14 + i * .025, a, .018); k.box(.28, .018, .035, 'black', p); } }],
  nostrils: ['twin bonnet nostrils', k => { for (const a of [-.3, .3]) k.surfaceStrip(.12, .24, a, .16, 'black', 8); }],
  naca: ['pointed duct in the bonnet', k => { for (const a of [-.4, .4]) { const p = [k.onTop(.12, a, .02), k.onTop(.22, a + .09, .02), k.onTop(.22, a - .09, .02)]; k.line([p[0], p[1], p[2], p[0]], .016, 'black'); } }],
  doublebubble: ['double-bubble roof', k => { for (const a of [-.3, .3]) k.line([.45, .5, .55, .6].map(u => k.onTop(u, a, -.015)), .075, 'paint'); }],
  snorkelroof: ['roof air intake', k => { const p = k.onTop(.55, 0, .1); k.box(.3, .15, .5, 'paint', p); k.box(.24, .09, .03, 'black', p.clone().add(k.v(0, 0, .265))); }],
  louvrerear: ['louvred engine cover', k => { for (let i = 0; i < 7; i++) { const u = .66 + i * .034, p = k.onTop(u, 0, .05); k.box(k.half * 1.05, .025, .07, 'black', p, .12); } }],
  buttress: ['flying buttresses', k => { for (const a of [-.66, .66]) { const top = k.onTop(.56, a * .8, .02), end = k.onTop(.86, a, .03); k.line([top, top.clone().lerp(end, .5).add(k.v(0, .04, 0)), end], .06, 'paint'); } }],
  targa: ['silver hoop behind the seats', k => { const y = Math.max(k.topY(0, k.Z(.56)) ?? k.H, k.H * .9); const pts = [-.86, -.6, 0, .6, .86].map((a, i) => k.v(a * k.half, i === 0 || i === 4 ? y - .34 : y + .015, k.Z(.6))); k.line(pts, .075, 'silver'); }],
  blackroof: ['black contrast roof', k => { for (const a of [-.4, -.2, 0, .2, .4]) k.surfaceStrip(.45, .66, a, .21, 'black', 14); }],
  whiteroof: ['white contrast roof', k => { for (const a of [-.4, -.2, 0, .2, .4]) k.surfaceStrip(.44, .74, a, .21, 'white', 18); }],
  glassroof: ['panoramic glass roof', k => { for (const a of [-.25, 0, .25]) k.surfaceStrip(.44, .68, a, .26, 'glass', 14); }],
  roofbox: ['roof rack loaded with kit', k => { const y = (k.topY(0, k.Z(.6)) ?? k.H) + .09, z = k.Z(.6); for (const s of [-1, 1]) k.rod(k.v(s * .52 * k.half, y, z + .62), k.v(s * .52 * k.half, y, z - .62), .022, 'black'); for (const d of [-.6, -.2, .2, .6]) k.rod(k.v(-.52 * k.half, y, z + d), k.v(.52 * k.half, y, z + d), .018, 'black'); k.box(.42, .2, .5, 'wood', k.v(-.22, y + .12, z + .18)); k.box(.36, .16, .4, 'blue', k.v(.24, y + .1, z - .2)); }],
  rooflights: ['bar of roof lamps', k => { const z = k.Z(.46), y = (k.topY(0, k.Z(.5)) ?? k.H) + .1; k.rod(k.v(-.6 * k.half, y, z), k.v(.6 * k.half, y, z), .025, 'black'); for (const x of [-.45, -.15, .15, .45]) { k.box(.2, .13, .09, 'black', k.v(x * k.half * 1.2, y + .06, z)); k.box(.15, .09, .02, 'lens', k.v(x * k.half * 1.2, y + .06, z + .055)); } }],
  // ---- sides
  strakes: ['long side slats', k => { for (const y of [.34, .42, .5, .58]) for (const s of [-1, 1]) k.line([.42, .5, .58, .66].map(u => k.onSide(s, u, y)), .022, 'black'); }],
  sidescoop: ['deep air intake behind the door', k => { for (const s of [-1, 1]) { const p = [k.onSide(s, .56, .5), k.onSide(s, .68, .6), k.onSide(s, .68, .3)]; const g = new THREE.BufferGeometry().setFromPoints(p.map(q => q.clone().add(k.v(s * .012, 0, 0)))); g.computeVertexNormals(); k.add(new THREE.Mesh(g, k.mat('black'))); k.line([...p, p[0]], .022, 'paint'); } }],
  sideblade: ['contrast blade on the flank', k => { for (const s of [-1, 1]) k.line([[.57, .74], [.62, .6], [.63, .46], [.59, .32], [.52, .27]].map(([u, y]) => k.onSide(s, u, y, .03)), .065, 'silver'); }],
  cove: ['painted side scallop', k => { for (const s of [-1, 1]) { const pts = [[.32, .5], [.5, .55], [.68, .52], [.62, .34], [.42, .34], [.32, .5]].map(([u, y]) => k.onSide(s, u, y, .02)); k.line(pts, .02, 'silver'); k.line([k.onSide(s, .36, .44, .012), k.onSide(s, .65, .44, .012)], .03, 'silver'); } }],
  cline: ['huge C-shaped sweep on the flank', k => { for (const s of [-1, 1]) k.line([[.46, .7], [.58, .72], [.68, .62], [.69, .44], [.62, .3], [.46, .26]].map(([u, y]) => k.onSide(s, u, y, .035)), .045, 'chrome'); }],
  gills: ['three slashes in the front wing', k => { for (const s of [-1, 1]) for (const d of [0, .03, .06]) k.line([k.onSide(s, .27 + d, .5), k.onSide(s, .25 + d, .34)], .017, 'black'); }],
  wingvent: ['chrome vent behind the front wheel', k => { for (const s of [-1, 1]) { k.line([k.onSide(s, .29, .46), k.onSide(s, .36, .46)], .035, 'chrome'); k.line([k.onSide(s, .29, .4), k.onSide(s, .35, .4)], .018, 'black'); } }],
  stripes2: ['twin racing stripes', k => { for (const a of [-.16, .16]) k.surfaceStrip(.015, .985, a, .17, 'white', 90); }],
  stripes2blk: ['twin black stripes', k => { for (const a of [-.16, .16]) k.surfaceStrip(.015, .985, a, .17, 'black', 90); }],
  stripe1: ['single centre stripe', k => k.surfaceStrip(.015, .985, 0, .22, 'white', 90)],
  offstripe: ['offset stripe down one side', k => { k.surfaceStrip(.015, .985, -.5, .12, 'white', 90); k.surfaceStrip(.015, .985, -.34, .04, 'white', 90); }],
  blackbonnet: ['matt black bonnet', k => { for (const a of [-.42, -.21, 0, .21, .42]) k.surfaceStrip(.05, .3, a, .22, 'black', 16); }],
  sidestripe: ['stripe along the sills', k => k.sideBand(.22, .8, .25, .31, 'white')],
  sidestripeblk: ['black stripe along the flank', k => k.sideBand(.2, .82, .27, .35, 'black')],
  rally: ['two-tone rally flashes', k => { k.sideBand(.16, .9, .4, .46, 'blue'); k.sideBand(.16, .9, .34, .39, 'red'); k.surfaceStrip(.015, .3, -.3, .08, 'blue', 24); k.surfaceStrip(.015, .3, -.2, .08, 'red', 24); }],
  gulf: ['wide stripe and door roundel', k => { k.surfaceStrip(.015, .985, 0, .34, 'yellow', 90); for (const s of [-1, 1]) { const p = k.onSide(s, .48, .45, .03); const c = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .012, 24).rotateZ(Math.PI / 2), k.mat('white')); c.position.copy(p); k.add(c); } }],
  chromestrip: ['chrome waistline strip', k => { for (const s of [-1, 1]) k.line([.08, .2, .35, .5, .65, .8, .92].map(u => k.onSide(s, u, .44, .022)), .022, 'chrome'); }],
  rubstrip: ['thick black side mouldings', k => { for (const s of [-1, 1]) k.line([.12, .25, .4, .55, .7, .88].map(u => k.onSide(s, u, .38, .022)), .04, 'black'); }],
  lowerclad: ['grey lower body cladding', k => k.sideBand(.2, .82, k.g + .02, k.g + .16, 'black')],
  woodie: ['wood-panelled doors', k => { k.sideBand(.3, .84, .34, .52, 'wood'); for (const s of [-1, 1]) for (const y of [.34, .52]) k.line([.3, .48, .66, .84].map(u => k.onSide(s, u, y, .022)), .018, 'chrome'); }],
  scissor: ['slanted scissor-door shut line', k => { for (const s of [-1, 1]) k.line([k.onSide(s, .34, .62), k.onSide(s, .4, .3), k.onSide(s, .62, .34)], .014, 'black'); }],
  sidepipes: ['chrome side exhausts', k => { for (const s of [-1, 1]) { const a = k.onSide(s, .3, k.g + .09, .07), b = k.onSide(s, .7, k.g + .09, .07); k.rod(a, b, .065, 'chrome'); k.rod(b, b.clone().add(k.v(0, 0, -.09)), .05, 'black'); } }],
  steps: ['side running boards', k => { for (const s of [-1, 1]) k.box(.2, .045, k.L * .42, 'silver', k.v(s * (k.half + .03), k.ground + .02, k.Z(.5))); }],
  mudflaps: ['red rally mud flaps', k => { for (const s of [-1, 1]) for (const u of [.27, .87]) k.box(.24, .26, .025, 'red', k.v(s * (k.half - .15), k.ground + .06, k.Z(u))); }],
  // ---- tail, bumpers, wings
  ducktail: ['ducktail spoiler', k => { const p = k.onTop(.955, 0, .05); k.box(k.half * 1.56, .07, .22, 'paint', p, .42); }],
  lip: ['black boot-lid lip', k => { const p = k.onTop(.975, 0, .035); k.box(k.half * 1.5, .045, .13, 'black', p, .3); }],
  bigwing: ['tall rear wing on stilts', k => { const p = k.onTop(.93, 0, .3); k.box(k.half * 1.9, .045, .26, 'paint', p, .12); for (const s of [-1, 1]) { k.rod(k.onTop(.92, s * .48, 0), k.v(s * .48 * k.half, p.y, p.z), .032, 'black'); k.box(.03, .16, .32, 'black', k.v(s * k.half * .95, p.y, p.z)); } }],
  hoopwing: ['hoop-shaped rear wing', k => { const p = k.onTop(.94, 0, .24); const pts = [-.9, -.86, -.6, 0, .6, .86, .9].map((a, i) => k.v(a * k.half, i === 0 || i === 6 ? p.y - .28 : i === 1 || i === 5 ? p.y - .05 : p.y + .02, p.z)); k.line(pts, .06, 'paint'); }],
  whaletail: ['flat whale-tail spoiler', k => { const p = k.onTop(.9, 0, .09); k.box(k.half * 1.5, .06, .5, 'paint', p, .1); k.box(k.half * 1.58, .075, .12, 'black', p.clone().add(k.v(0, .01, -.27)), .1); }],
  roofspoiler: ['roof-edge spoiler', k => { const p = k.onTop(k.spec.p.startsWith('est') || k.spec.p.startsWith('suv') ? .86 : .76, 0, .045); k.box(k.half * 1.16, .04, .28, 'black', p, .06); }],
  splitter: ['front splitter blade', k => { k.box(k.half * 1.75, .035, .34, 'black', k.v(0, k.ground + .03, k.front - .14)); }],
  canards: ['little wings on the front corners', k => { for (const s of [-1, 1]) for (const y of [.28, .4]) k.box(.28, .025, .16, 'black', k.onEnd(1, s * .88, y, .02), -.25, s * .5); }],
  diffuser: ['finned rear diffuser', k => { for (const x of [-.45, -.15, .15, .45]) k.box(.025, .19, .34, 'black', k.v(x, k.ground + .08, k.rear + .08)); k.box(1.15, .025, .34, 'black', k.v(0, k.ground + .03, k.rear + .08)); }],
  pipescentre: ['twin centre exhausts', k => { for (const x of [-.1, .1]) pipe(k, x, k.ground + .24, .085); }],
  pipestrio: ['triple centre exhausts', k => { for (const x of [-.13, 0, .13]) pipe(k, x, k.ground + .27, .062); }],
  pipesquad: ['four tailpipes', k => { for (const s of [-1, 1]) for (const d of [.5, .7]) pipe(k, s * d * k.half, k.ground + .19, .068); }],
  pipesovals: ['big oval tailpipes', k => { for (const s of [-1, 1]) pipe(k, s * .62 * k.half, k.ground + .2, .09, 1.6); }],
  pipeshigh: ['exhausts high in the tail', k => { for (const x of [-.14, .14]) pipe(k, x, ty(k) * k.H - .02, .09); }],
  chromebumpers: ['chrome bumpers', k => { for (const end of [1, -1]) { const y = k.g + .14; k.line([-.94, -.6, -.2, .2, .6, .94].map(a => k.onEnd(end, a, y, .05)), .05, 'chrome'); } }],
  fatbumpers: ['fat black bumpers', k => { for (const end of [1, -1]) { const y = k.g + .14; k.line([-.94, -.6, -.2, .2, .6, .94].map(a => k.onEnd(end, a, y, .045)), .085, 'black'); } }],
  bullbar: ['tubular bull bar', k => { const z = k.front + .12, y = k.g * k.H + .1; for (const x of [-.45, .45]) k.rod(k.v(x, y, z), k.v(x, y + .55, z), .038, 'silver'); for (const d of [.08, .4]) k.rod(k.v(-.7, y + d, z), k.v(.7, y + d, z), .038, 'silver'); }],
  snorkel: ['raised snorkel intake', k => { const s = 1, a = k.onSide(s, .26, .62, .06), b = k.onSide(s, .4, .68, .06); const top = b.clone().setY((k.topY(0, k.Z(.5)) ?? k.H) + .04); k.line([a, b, top], .055, 'black'); k.box(.13, .12, .16, 'black', top); }],
  sparedoor: ['spare wheel on the back door', k => { const y = ty(k) * k.H - .12, z = (k.faceZ(-1, 0, y) ?? k.rear) - .13; for (const [r, d, m] of [[.34, .2, 'black'], [.18, .23, 'silver']]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 26).rotateX(Math.PI / 2), k.mat(m)); o.position.set(.05, y, z); k.add(o); } }],
  sparebonnet: ['spare wheel on the bonnet', k => { const p = k.onTop(.17, 0, .08); for (const [r, h, m] of [[.34, .16, 'black'], [.17, .18, 'silver']]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 26), k.mat(m)); o.position.copy(p); k.add(o); } }],
  fins: ['towering tail fins', k => { for (const s of [-1, 1]) { const a = k.onTop(.74, s * .86, 0), b = k.onTop(.985, s * .86, 0); k.line([a, b.clone().add(k.v(0, .24, 0)), b], .045, 'paint'); k.dome(b.clone().add(k.v(0, .13, 0)), .035, .06, .035, 'red'); } }],
  tonneau: ['twin humps behind the seats', k => { for (const a of [-.34, .34]) k.dome(k.onTop(.68, a, 0), .2, .15, .42, 'paint'); }],
  rollhoops: ['twin roll hoops', k => { for (const a of [-.36, .36]) { const y = (k.topY(a * k.half, k.Z(.66)) ?? k.H * .7); const p = (dx, dy) => k.v(a * k.half + dx, y + dy, k.Z(.64)); k.line([p(-.14, 0), p(-.12, .24), p(0, .3), p(.12, .24), p(.14, 0)], .032, 'chrome'); } }],
  stakebed: ['open load bed with a roll bar', k => { for (const s of [-1, 1]) k.line([.66, .78, .9, .98].map(u => k.onTop(u, s * .82, .06)), .045, 'black'); const y = (k.topY(0, k.Z(.56)) ?? k.H) + .05; k.line([k.v(-.8 * k.half, y - .45, k.Z(.64)), k.v(-.72 * k.half, y, k.Z(.62)), k.v(.72 * k.half, y, k.Z(.62)), k.v(.8 * k.half, y - .45, k.Z(.64))], .05, 'chrome'); k.box(.45, .26, .5, 'wood', k.onTop(.82, -.2, .14)); }],
  // ---- wheels
  wires: ['wire wheels', k => wheels(k, 'wire')], steels: ['steel wheels with chrome caps', k => wheels(k, 'cap')],
  gold: ['gold wheels', k => wheels(k, 'gold')], whitewheels: ['white wheels', k => wheels(k, 'white')], turbofan: ['flat aero disc wheels', k => wheels(k, 'fan')],
  dial: ['round-hole dial wheels', k => wheels(k, 'dial')], mesh: ['cross-spoke mesh wheels', k => wheels(k, 'mesh')], blackwheels: ['black wheels', k => wheels(k, 'black')],
  deepdish: ['deep-dish polished rims', k => wheels(k, 'dish')], rostyle: ['pressed four-spoke wheels', k => wheels(k, 'four')],
  redcal: ['red brake calipers', k => calipers(k, 'red')], yellowcal: ['yellow brake calipers', k => calipers(k, 'yellow')], knobbly: ['chunky off-road tyres', k => { for (const w of k.model.wheels) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, o = new THREE.Mesh(new THREE.BoxGeometry(.3, .07, .09), k.mat('black')); o.position.set(0, Math.cos(a) * w.r, Math.sin(a) * w.r); o.rotation.x = a; w.spin.add(o); } }],
  // ---- paint
  two_tone_silver: ['silver lower half', k => k.sideBand(.2, .82, k.g + .03, .42, 'silver')],
  rusty: ['patchwork of odd panels', k => { k.sideBand(.34, .5, .26, .52, 'silver'); k.surfaceStrip(.06, .28, .3, .3, 'amber', 14); }]
};

function pipe(k, x, y, r, stretch = 1) {
  const z = (k.faceZ(-1, x, y) ?? k.rear + .05) - .02;
  const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .16, 18, 1, true).rotateX(Math.PI / 2), k.mat('chrome')); t.position.set(x, y, z - .03); t.scale.x = stretch; k.add(t);
  const h = new THREE.Mesh(new THREE.CircleGeometry(r * .82, 18).rotateY(Math.PI), k.mat('black')); h.position.set(x, y, z - .105); h.scale.x = stretch; k.add(h);
}
function wheels(k, style) {
  for (const w of k.model.wheels) for (const s of [-1, 1]) {
    const g = new THREE.Group(), r = w.r * .66;
    const tyre = w.spin.children[0].geometry; tyre.computeBoundingBox();
    g.position.x = s * (tyre.boundingBox.max.x - .005);
    const disc = (rad, m, dx = 0, h = .02) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, h, 28).rotateZ(Math.PI / 2), k.mat(m)); o.position.x = s * dx; g.add(o); };
    const spoke = (n, wid, m, twist = 0, len = .92) => { for (let i = 0; i < n; i++) { const a = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(.028, r * len, r * wid), k.mat(m)); b.position.set(s * .022, r * len / 2, 0); b.rotation.x = twist; a.add(b); a.rotation.x = i / n * Math.PI * 2; g.add(a); } };
    const rimRing = (m, tube = .025) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r * .93, tube, 8, 30).rotateY(Math.PI / 2), k.mat(m)); o.position.x = s * .02; g.add(o); };
    if (style === 'wire') { disc(r, 'black'); spoke(18, .035, 'chrome', .22); spoke(18, .035, 'chrome', -.22); disc(r * .14, 'chrome', .05, .06); rimRing('chrome'); }
    if (style === 'cap') { disc(r, 'silver'); disc(r * .52, 'chrome', .025, .05); }
    if (style === 'gold') { disc(r, 'black'); spoke(6, .13, 'gold'); disc(r * .22, 'gold', .04, .04); rimRing('gold', .034); }
    if (style === 'white') { disc(r, 'black'); spoke(5, .2, 'white'); disc(r * .24, 'white', .035, .04); rimRing('white', .038); }
    if (style === 'fan') { disc(r, 'white'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, o = new THREE.Mesh(new THREE.BoxGeometry(.012, r * .3, r * .07), k.mat('black')); o.position.set(s * .016, Math.cos(a) * r * .66, Math.sin(a) * r * .66); o.rotation.x = a + .5; g.add(o); } disc(r * .18, 'black', .03, .03); }
    if (style === 'dial') { disc(r, 'silver'); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, o = new THREE.Mesh(new THREE.CylinderGeometry(r * .21, r * .21, .012, 18).rotateZ(Math.PI / 2), k.mat('black')); o.position.set(s * .016, Math.cos(a) * r * .58, Math.sin(a) * r * .58); g.add(o); } }
    if (style === 'mesh') { disc(r, 'black'); spoke(10, .055, 'silver', .42); spoke(10, .055, 'silver', -.42); disc(r * .2, 'silver', .045, .04); rimRing('silver', .045); }
    if (style === 'black') { disc(r, 'black'); spoke(5, .17, 'black'); rimRing('black', .045); disc(r * .14, 'silver', .05, .02); }
    if (style === 'dish') { disc(r, 'chrome'); disc(r * .62, 'black', .006); spoke(5, .16, 'chrome', 0, .6); rimRing('chrome', .055); }
    if (style === 'four') { disc(r, 'silver'); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .78, o = new THREE.Mesh(new THREE.BoxGeometry(.012, r * .34, r * .34), k.mat('black')); o.position.set(s * .016, Math.cos(a) * r * .55, Math.sin(a) * r * .55); o.rotation.x = a; g.add(o); } disc(r * .26, 'chrome', .03, .03); }
    w.spin.add(g);
  }
}
function calipers(k, colour) {
  for (const w of k.model.wheels) for (const s of [-1, 1]) {
    const tyre = w.spin.children[0].geometry; tyre.computeBoundingBox();
    const o = new THREE.Mesh(new THREE.TorusGeometry(w.r * .5, .045, 8, 14, 1.3).rotateY(Math.PI / 2), k.mat(colour));
    o.position.x = s * (tyre.boundingBox.max.x + .035); o.rotation.x = .9; w.pivot.add(o);
  }
}

export function dress(model, car) {
  // a car with its own drawn face keeps only the add-ons that don't repeat its lamps or grille
  const painted = /^(kidney|kidneytall|kidneywide|scudetto|singleframe|shield|horseshoe|pantheon|oval|ovalbig|star|uprightbars|eggcrate|threebar|crosshair|splitnose|spindle|tiger|hexmouth|widemouth|slimbar|noGrille|trident|round2|round4|round4big|square4|squarebig|slimeyes|hammer|claws|halo|eyebrow|quadpods|matrixlow|fogpair|bugeye|ringtail|round2tail|tailbar|towers|ltail|ctail|ytail|slats3|blocktail|\w*tail\w*)$/;
  let list = match(car); if (!list) return [];
  if (model.spec.photoFace) list = list.filter(c => !painted.test(c) || /^(whaletail|ducktail)$/.test(c) || (c === 'bugeye' && /2CV|Midget/.test(car.model)));
  const k = kit(model); k.model = model;
  for (const code of list) PARTS[code][1](k);
  model.chassis.traverse(o => { o.castShadow = true; });
  return list.map(c => PARTS[c][0]);
}
