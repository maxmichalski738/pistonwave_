// PISTONWAVE car models. One builder used by both the race and the car pictures.
// Closed cars are built from their blueprint (body.js); open-wheelers are built here.
// No badges or logos: shapes only.
import * as THREE from '/vendor/three.module.js';
import { BLUEPRINTS } from './blueprints.js';
import { buildBody } from './body.js';
import { buildEstate, estateRow } from './estate.js';
import { bake } from './toys.js';
import { dress, match } from './signature.js';
import { cheapFace } from './cheapfaces.js';
import { drawFace, faceMaterial } from './photofaces.js';

export const NATION = { IT: 0xc4101f, GB: 0x0f6b3c, DE: 0xc3c9d3, FR: 0x1556d6, JP: 0xeef0f4, US: 0x1d2c86, SE: 0xe0a800, XX: 0x0c97a8 };
export const nationColour = c => NATION[c.country === 'UK' ? 'GB' : c.country] ?? NATION.XX;

// ---------- blueprints ----------
const TABLE = new Map();
for (const [make, block] of Object.entries(BLUEPRINTS)) for (const row of block.trim().split('\n')) {
  const [model, spec] = row.split('|'); TABLE.set(`${make}|${model}`, spec);
}
const GROUND = { wedge: .1, wedgeR: .12, midS: .11, proto: .09, midC: .13, cayman: .13, p911: .13, longGT: .13, cpeF: .14, cpeH: .15, cpeN: .15, muscle: .16, rdC: .15, rdM: .14, rdW: .12, suvB: .34, suvR: .28, suvM: .23, suvC: .22, pick: .32, van: .2, mini: .15, beetle: .19, cv2: .28 };

export function specFor(car) {
  const name = `${car.make} ${car.model}`, row = TABLE.get(`${car.make}|${car.model}`);
  const type = /Caterham|Lotus Seven|Westfield/.test(name) ? 'seven' : /Ariel Atom/.test(name) ? 'atom' : /BAC Mono|Radical/.test(name) ? 'mono'
    : /Morgan (Three|Super 3)/.test(name) ? 'trike' : /^Morgan/.test(name) ? 'morgan' : /Robin/.test(name) ? 'robin' : 'closed';
  const fallback = { hatch: 'hatM 410 178 146 260 g HX 7 1', saloon: 'sedM 470 184 144 280 g HX 6 2', coupe: 'cpeF 445 185 130 265 g Q 6 2', estate: 'estM 470 182 147 280 g HX 7 2 RL', roadster: 'rdM 410 176 122 240 g W 6 2', supercar: 'midS 455 195 118 265 g Q 6 4 si engine', '4x4': 'suvM 460 190 170 275 g HX 7 2 K' };
  const parts = (row || fallback[car.body] || fallback.coupe).split(' ');
  const [p, L, W, H, wb, lamp, grille, tail, pipes, ...flags] = parts;
  const has = f => flags.includes(f), pick = list => list.find(has);
  const len = L / 100, h = H / 100, year = car.year;
  const off = /^suv|pick|van/.test(p);
  let r = len < 3.45 ? .27 : off ? (year > 2005 ? .4 : .37) : /wedge|midS|proto|midC/.test(p) ? .34 : year < 1975 ? .31 : year < 1995 ? .315 : year < 2011 ? .33 : .35;
  if (p === 'mini') r = .26;
  if (p === 'cv2') r = .31;
  const vent = pick(['vs', 'vt', 'vl', 'vn', 'v3', 'vf', 'vp']), sides = pick(['si', 'sb', 'st', 'sg', 'sc', 'sd', 'sn']), wing = pick(['wl', 'wd', 'wg', 'wb', 'wo', 'wh', 'wf', 'w5']);
  const WING = { wl: 'lip', wd: 'duck', wg: 'gt', wb: 'big', wo: 'loop', wh: 'whale', wf: 'f40', w5: 'f50' };
  const doors4 = /^(sed|hat|est|suv)/.test(p) && !has('D2');
  const electric = /electric|\bev\b|kwh|motor/i.test(car.engine || '');
  return {
    name, type, p, len, wid: W / 100, h, wb: wb / 100, r, g: GROUND[p] ?? .17, lamp, grille, tail,
    pipes: electric ? 0 : pipes === 'c' ? 'c' : +pipes,
    vent, side: sides, wing: WING[wing], roofWing: has('wr'), fin: has('fin'), doors: doors4 ? 4 : 2,
    flare: has('A'), clad: has('K') && off ? 'trim' : has('A') ? 'paint' : null, stripes: has('S'), contrast: has('C'), spare: has('Z'), rails: has('RL'),
    chrome: has('G') || year < 1975, bumper: has('G') ? 'chrome' : has('B') ? 'black' : null, rub: has('rub'), blind: has('BL'), noScreen: has('NS'),
    pickup: p === 'pick', flat: p === 'suvB' || p === 'pick', sharp: has('sharp'), sporty: ['wg', 'wd', 'wb', 'si', 'w5', 'wf'].some(has) || /midS|wedge|proto/.test(p),
    engine: has('engine') ? [Math.min(.7, p === 'midC' ? .72 : .62), .9] : null,
    waist: has('si') || has('sb') || has('sc'), fat: /midS|proto|wedge|p911/.test(p),
    rim: year < 1975 ? 'steel' : year < 1993 ? 'five' : year < 2011 ? 'five' : 'multi'
  };
}

// ---------- geometry helpers ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const box = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
const ball = (rx, ry, rz, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat); m.scale.set(rx, ry, rz); m.position.set(x, y, z); return m; };
const disc = (r, depth, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 20).rotateX(Math.PI / 2), mat); m.position.set(x, y, z); return m; };
function rod(a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
  m.position.copy(A).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
function lerpTable(table, x, col) {           // table runs from front (+) to back (-)
  if (x >= table[0][0]) return table[0][col];
  for (let i = 1; i < table.length; i++) if (x >= table[i][0]) {
    const [a, b] = [table[i - 1], table[i]];
    return b[col] + (a[col] - b[col]) * (x - b[0]) / (a[0] - b[0]);
  }
  return table[table.length - 1][col];
}
// join cross-sections into a smooth skin; each section is half the car, mirrored
function loft(sections, pick) {
  const rings = sections.map(({ z, pts }) => pts.concat(pts.slice(1, -1).reverse().map(([x, y]) => [-x, y])).map(([x, y]) => [x, y, z]));
  const M = rings[0].length, pos = [], idx = [[], []];
  rings.forEach(r => r.forEach(p => pos.push(...p)));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M;
    idx[pick ? pick(i, j < M / 2 ? j : M - 1 - j) : 0].push(a, b, c, b, d, c);
  }
  for (const [ring, flip] of [[0, true], [rings.length - 1, false]]) {
    const centre = pos.length / 3, mid = rings[ring].reduce((s, p) => [s[0] + p[0] / M, s[1] + p[1] / M, s[2] + p[2] / M], [0, 0, 0]);
    pos.push(...mid);
    for (let j = 0; j < M; j++) { const a = ring * M + j, b = ring * M + (j + 1) % M; idx[0].push(...(flip ? [centre, b, a] : [centre, a, b])); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx[0].concat(idx[1]));
  g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1);
  g.computeVertexNormals();
  return g;
}
// a sheet following a surface: f(u, v) returns [x, y, z]
function sheet(f, mat, nu = 8, nv = 12) {
  const pos = [], at = (i, j) => f(i / nu, j / nv);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++)
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) pos.push(...at(i + a, j + b));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
// an arch of bodywork over a wheel
function wingArc(r, width, mat, x, y, z, from = -.2, to = Math.PI + .2) {
  return sheet((u, v) => { const a = from + (to - from) * v, rr = r * (1 + .025 * Math.sin(u * Math.PI)); return [x + (u - .5) * width, y + Math.sin(a) * rr, z + Math.cos(a) * rr]; }, mat, 6, 24);
}

// ---------- materials and wheels ----------
function materials(colour) {
  const std = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
  return {
    paint: new THREE.MeshPhysicalMaterial({ color: colour, metalness: .5, roughness: .32, clearcoat: 1, clearcoatRoughness: .06, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1117, metalness: .15, roughness: .08, clearcoat: .6, envMapIntensity: .55, side: THREE.DoubleSide }),
    rubber: std({ color: 0x141414, roughness: .92 }), rim: std({ color: 0xc8ccd2, metalness: .95, roughness: .24 }),
    chrome: std({ color: 0xe8ecf2, metalness: 1, roughness: .12 }),
    disc: std({ color: 0x55585e, metalness: .8, roughness: .5 }), trim: std({ color: 0x0c0c0e, roughness: .55, metalness: .2 }),
    white: std({ color: 0xf1f1ee, roughness: .35, metalness: .2 }), plate: std({ color: 0xf2c200, roughness: .4 }),
    head: std({ color: 0xdbe6f5, emissive: 0xbfd4ff, emissiveIntensity: .35, metalness: .7, roughness: .08 }),
    tail: std({ color: 0x9d0814, emissive: 0xff1220, emissiveIntensity: .35, roughness: .2 })
  };
}
function makeWheel(r, mats, style, w = .27) {
  const spin = new THREE.Group();
  const profile = [[r * .66, -w / 2], [r * .9, -w / 2 - .012], [r * .98, -w * .4], [r, -w * .22], [r, w * .22], [r * .98, w * .4], [r * .9, w / 2 + .012], [r * .66, w / 2]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  spin.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 28).rotateZ(Math.PI / 2), mats.rubber));
  spin.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .66, r * .66, w * .9, 28, 1, true).rotateZ(Math.PI / 2), mats.rim));
  const n = style === 'multi' ? 10 : style === 'wire' ? 22 : 5, pairs = style === 'five' ? [-.11, .11] : [0];
  for (const side of [-1, 1]) {
    const face = new THREE.Group();
    face.add(new THREE.Mesh(new THREE.TorusGeometry(r * .63, .018, 8, 28).rotateY(Math.PI / 2), mats.rim));
    if (style === 'steel') {
      const cap = ball(.05, r * .42, r * .42, mats.chrome, 0, 0, 0); face.add(cap);
    } else {
      face.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .15, r * .17, .06, 14).rotateZ(Math.PI / 2), mats.rim));
      for (let i = 0; i < n; i++) for (const off of pairs) {
        const arm = new THREE.Group();
        arm.add(box(.035, r * .52, r * (style === 'wire' ? .025 : .085), mats.rim, 0, r * .38, 0));
        arm.rotation.x = i * Math.PI * 2 / n + off; face.add(arm);
      }
    }
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r * .5, r * .5, .02, 20).rotateZ(Math.PI / 2), mats.disc);
    d.position.x = -side * .07; face.add(d);
    face.position.x = side * w * .43;
    spin.add(face);
  }
  return spin;
}
function addWheel(root, wheels, mats, x, r, z, front, style, w) {
  const pivot = new THREE.Group(), spin = makeWheel(r, mats, style, w);
  pivot.add(spin); pivot.position.set(x, r, z);
  root.add(pivot); wheels.push({ pivot, spin, front, r });
}

// ---------- Seven, Morgan and three-wheelers: separate wings, wheels out in the open ----------
function sevenCar(s, mats, root, chassis, wheels, car) {
  const morgan = s.type === 'morgan', trike = s.type === 'trike';
  const r = .3, L = morgan ? 3.9 : 3.3, front = L / 2, rear = -L / 2, fz = front - .42, rz = rear + .46;
  const tx = morgan ? .74 : trike ? .72 : .72;
  const table = [[front - .22, .66, .24], [front - .5, .72, .28], [.3, .82, .42], [-.45, .84, morgan ? .6 : .55], [rz, .8, trike ? .36 : morgan ? .56 : .56], [rear, .66, trike ? .16 : .48]];
  const sections = [];
  for (let i = 0; i <= 60; i++) {
    const z = table[0][0] - (table[0][0] - rear) * i / 60, top = lerpTable(table, z, 1), w = lerpTable(table, z, 2);
    sections.push({ z, pts: [[0, .18], [w * .8, .18], [w, .28], [w, .45], [w, .6], [w * .96, top - .05], [w * .84, top], [w * .45, top + .035], [0, top + .05]] });
  }
  chassis.add(new THREE.Mesh(loft(sections), [mats.paint, mats.paint]));
  // nose grille
  const nz = table[0][0];
  chassis.add(ball(.19, morgan ? .24 : .15, .03, mats.chrome, 0, .45, nz), ball(.165, morgan ? .215 : .125, .035, mats.trim, 0, .45, nz + .006));
  for (let i = -3; i <= 3; i++) chassis.add(box(.012, morgan ? .36 : .2, .02, mats.chrome, i * .042, .45, nz + .036));
  if (trike) { chassis.add(box(.42, .3, .34, mats.disc, 0, .42, nz + .08)); for (const x of [-1, 1]) chassis.add(rod([x * .12, .42, nz + .12], [x * .34, .66, nz + .12], .085, mats.chrome)); }
  // cockpit, screen, seats, roll bar
  chassis.add(box(morgan ? .96 : .86, .04, .82, mats.trim, 0, .895, -.62));
  for (const x of [-.24, .24]) chassis.add(box(.28, .26, .12, mats.trim, x, .98, -.98));
  const wy = .83, w = morgan ? .5 : .44;
  if (!trike) {
    chassis.add(sheet((u, v) => [(u - .5) * 2 * w, wy + v * .26, -.12 - v * .09], mats.glass, 2, 2));
    for (const x of [-1, 1]) chassis.add(rod([x * w, wy, -.12], [x * w, wy + .26, -.21], .022, mats.chrome));
    chassis.add(rod([-w, wy + .26, -.21], [w, wy + .26, -.21], .018, mats.chrome));
  }
  if (!morgan) {
    for (const x of trike ? [-.24, .24] : [-.4, .4]) chassis.add(rod([x, .8, -1.1], [x, 1.26, -1.12], .03, trike ? mats.chrome : mats.trim));
    if (!trike) chassis.add(rod([-.4, 1.26, -1.12], [.4, 1.26, -1.12], .03, mats.trim));
  }
  chassis.add(rod([.02, .9, -.55], [.26, 1.0, -.38], .02, mats.trim));
  const wheelTorus = new THREE.Mesh(new THREE.TorusGeometry(.14, .022, 8, 20), mats.trim); wheelTorus.position.set(.26, 1.0, -.36); wheelTorus.rotation.x = -.4; chassis.add(wheelTorus);
  // side exhaust
  if (!morgan && !trike) { chassis.add(rod([.47, .36, .7], [.62, .3, .35], .045, mats.chrome), rod([.62, .3, .35], [.66, .3, -1.0], .07, mats.chrome), rod([.66, .3, -.1], [.66, .3, -.95], .082, mats.disc)); }
  for (const x of [-1, 1]) {
    // headlights out on their own
    chassis.add(rod([x * .26, .6, fz + .08], [x * .42, .72, fz + .14], .022, mats.trim));
    chassis.add(ball(.11, .11, .13, mats.chrome, x * .45, .75, fz + .14), disc(.092, .03, mats.head, x * .45, .75, fz + .27));
    chassis.add(disc(.04, .06, mats.tail, x * .5, .62, rear - .01));
    if (morgan) {   // long flowing wings and running boards
      chassis.add(wingArc(r + .07, .32, mats.paint, x * (tx + .01), r, fz, .1, 2.75));
      chassis.add(sheet((u, v) => [x * (.45 + u * .42), .3 - Math.sin(v * Math.PI) * .03, fz - .34 + (rz + .42 - fz + .34) * v], mats.paint, 4, 8));
      chassis.add(wingArc(r + .07, .34, mats.paint, x * (tx + .01), r, rz, .35, 3.05));
    } else if (!trike) {
      chassis.add(wingArc(r + .07, .29, mats.paint, x * tx, r, fz, .55, 2.6), rod([x * (tx - .12), r + .1, fz], [x * (tx - .1), r * 2 + .06, fz], .02, mats.trim));
      chassis.add(wingArc(r + .055, .34, mats.paint, x * (tx - .02), r, rz, -.05, Math.PI + .05));
    }
    chassis.add(rod([x * .26, .34, fz + .06], [x * tx, r, fz], .022, mats.trim), rod([x * .3, .5, fz - .1], [x * tx, r + .05, fz], .022, mats.trim), rod([x * .26, .3, fz - .28], [x * tx, r, fz], .022, mats.trim));
    addWheel(root, wheels, mats, x * tx, r, fz, true, morgan || trike ? 'wire' : 'multi', trike ? .16 : .24);
  }
  if (trike) addWheel(root, wheels, mats, 0, r, rz, false, 'wire', .22);
  else for (const x of [-1, 1]) addWheel(root, wheels, mats, x * tx, r, rz, false, morgan ? 'wire' : 'multi', .28);
  chassis.add(box(.46, .1, .02, mats.plate, 0, .42, rear - .02));
}

// ---------- tube-framed and single-seat cars ----------
function skeletonCar(s, mats, root, chassis, wheels) {
  const atom = s.type === 'atom', r = .3, fz = 1.25, rz = -1.15, tx = .82;
  if (atom) {
    for (const x of [-1, 1]) {
      const rail = [[x * .16, .42, 1.75], [x * .5, .62, .8], [x * .55, 1.12, -.55], [x * .5, .95, -1.05], [x * .45, .55, -1.55]];
      for (let i = 1; i < rail.length; i++) chassis.add(rod(rail[i - 1], rail[i], .048, mats.paint));
      const low = [[x * .16, .24, 1.75], [x * .55, .24, .8], [x * .62, .24, -.8], [x * .45, .3, -1.55]];
      for (let i = 1; i < low.length; i++) chassis.add(rod(low[i - 1], low[i], .048, mats.paint));
      for (const [a, b] of [[0, 0], [1, 1], [2, 2], [4, 3]]) chassis.add(rod(rail[a], low[b], .036, mats.paint));
      chassis.add(rod(rail[1], low[2], .03, mats.paint));
    }
    chassis.add(rod([-.55, 1.12, -.55], [.55, 1.12, -.55], .045, mats.paint));
    chassis.add(box(.44, .16, .9, mats.paint, 0, .42, 1.3), box(.9, .06, 1.7, mats.trim, 0, .22, 0), box(.7, .42, .55, mats.disc, 0, .55, -1.05), box(.34, .2, .36, mats.paint, 0, .98, -1.0));
  } else {
    const table = [[1.95, .34, .12], [1.2, .52, .28], [.35, .7, .42], [-.6, .82, .56], [-1.2, .8, .46], [-1.75, .55, .28]];
    const sections = [];
    for (let i = 0; i <= 50; i++) { const z = 1.95 - 3.7 * i / 50, top = lerpTable(table, z, 1), w = lerpTable(table, z, 2); sections.push({ z, pts: [[0, .14], [w * .8, .14], [w, .2], [w, .3], [w, .4], [w * .95, top - .08], [w * .7, top], [w * .35, top + .03], [0, top + .04]] }); }
    chassis.add(new THREE.Mesh(loft(sections), [mats.paint, mats.paint]));
    chassis.add(box(.48, .05, .72, mats.trim, 0, .815, -.25), box(1.7, .05, .34, mats.paint, 0, .18, 1.86), box(1.5, .05, .28, mats.trim, 0, .96, -1.78));
    for (const x of [-1, 1]) chassis.add(box(.04, .2, .38, mats.paint, x * .85, .22, 1.86), rod([x * .25, .5, -1.65], [x * .25, .96, -1.78], .025, mats.trim), box(.36, .28, 1.2, mats.paint, x * .5, .34, -.35), ball(.05, .025, .09, mats.head, x * .2, .5, 1.45));
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(.22, .04, 8, 20, Math.PI), mats.trim); hoop.position.set(0, .86, -.7); chassis.add(hoop);
  }
  chassis.add(box(.24, .5, .14, mats.trim, atom ? -.22 : 0, .72, -.55));
  if (atom) chassis.add(box(.24, .5, .14, mats.trim, .22, .72, -.55));
  for (const x of [-1, 1]) {
    if (atom) chassis.add(ball(.09, .07, .09, mats.head, x * .36, .66, 1.15), disc(.05, .05, mats.tail, x * .4, .62, -1.6));
    else chassis.add(disc(.05, .05, mats.tail, x * .14, .5, -1.76));
    for (const [z, y] of [[fz, .34], [rz, .45]]) chassis.add(rod([x * .2, y, z + .2], [x * tx, r, z], .022, mats.trim), rod([x * .2, y, z - .2], [x * tx, r, z], .022, mats.trim), rod([x * .2, y + .16, z], [x * tx, r + .08, z], .022, mats.trim));
    chassis.add(wingArc(r + .04, .2, atom ? mats.trim : mats.paint, x * tx, r, fz, .9, 2.3), wingArc(r + .045, .26, atom ? mats.trim : mats.paint, x * tx, r, rz, .8, 2.4));
    addWheel(root, wheels, mats, x * tx, r, fz, true, 'multi', .24);
    addWheel(root, wheels, mats, x * tx, r, rz, false, 'multi', .3);
  }
}

// wrap a drawn front or back onto the end of the body by feeling for its surface
function paintFace(model, face, end) {
  const { chassis, mats, spec } = model, dir = end === 'front' ? 1 : -1, half = spec.wid / 2;
  chassis.updateMatrixWorld(true);
  const solid = []; chassis.traverse(o => { if (o.isMesh && !o.userData.face) solid.push(o); });
  const bb = new THREE.Box3(); solid.forEach(o => bb.expandByObject(o));
  const zEnd = dir > 0 ? bb.max.z : bb.min.z, base = dir > 0 ? chassis.userData.frame.noseTop : chassis.userData.frame.tailTop;
  const art = drawFace(end, face[end], half, base, base + .07), nu = 56, nv = 36, pos = [], uv = [], ok = [], idx = [];
  const ray = new THREE.Raycaster(), from = new THREE.Vector3(), to = new THREE.Vector3(0, 0, -dir);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, x = (-half + .004 + u * (half * 2 - .008)) * dir, y = art.yBot + v * (art.yTop - art.yBot);
    ray.set(from.set(x, y, zEnd + dir * 2), to);
    const h = ray.intersectObjects(solid, false)[0], good = !!h && Math.abs(h.point.z - zEnd) < .6;
    ok.push(good); pos.push(x, y, good ? h.point.z + dir * .012 : zEnd); uv.push(u, v);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, q = [a, a + 1, a + nu + 2, a + nu + 1];
    if (q.every(k => ok[k]) && Math.max(...q.map(k => pos[k * 3 + 2])) - Math.min(...q.map(k => pos[k * 3 + 2])) < .2) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, faceMaterial(art.canvas)); m.userData.face = true; chassis.add(m);
}

export function makeCar(car, colour = nationColour(car)) {
  if (estateRow(car)) {                                     // the expedition estates have their own castings
    const m = buildEstate(car, colour);
    const casing = bake(m.body); m.chassis.remove(m.body); m.body.traverse(o => o.geometry?.dispose()); m.chassis.add(casing); delete m.body;
    m.root.traverse(o => { o.castShadow = o.material !== m.mats.glass; });
    return m;
  }
  const s = specFor(car);
  const root = new THREE.Group(), chassis = new THREE.Group(), wheels = [], mats = materials(colour);
  const face = s.type === 'closed' || s.type === 'robin' ? cheapFace(car, s.wid / 2) : null; s.photoFace = !!face;
  const own = match(car) || [], has = (...n) => n.some(x => own.includes(x));   // our parts replace the generic ones
  if (has('bigwing', 'hoopwing', 'whaletail', 'ducktail', 'lip')) { s.wing = undefined; s.fin = false; }
  if (has('sparedoor')) s.spare = false;
  if (s.type === 'seven' || s.type === 'morgan' || s.type === 'trike') sevenCar(s, mats, root, chassis, wheels, car);
  else if (s.type === 'atom' || s.type === 'mono') skeletonCar(s, mats, root, chassis, wheels);
  else buildBody(s, mats, root, chassis, wheels, addWheel);
  root.add(chassis);
  root.traverse(o => { o.castShadow = true; });
  const model = { root, chassis, wheels, mats, spec: s };
  if (face) { paintFace(model, face, 'front'); paintFace(model, face, 'rear'); }
  if (s.type === 'closed' || s.type === 'robin') model.features = dress(model, car);
  return model;
}

export function disposeCar(model) {
  model.root.traverse(o => o.geometry?.dispose());
  Object.values(model.mats).forEach(m => m.dispose());   // includes the painted-on details
}
