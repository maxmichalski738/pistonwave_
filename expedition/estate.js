// Die-cast estates. Each body is "cast" from its own measurements: a smooth lower shell with real
// wheel arches, a glasshouse with separate pillars and an interior behind it, then shut lines, lamps,
// grille, bumpers and wheels sitting flush on the surface. Proportions are from memory, not blueprints.
import * as THREE from '/vendor/three.module.js';
import { ESTATES } from './estates-data.js';
import { FACES as ESTATE_FACES, drawFace, faceMaterial } from './photofaces.js';
import { CASTS, CAST_FACES } from './casts.js';

// two different cars can share a name (the Mondeo ST200 saloon and estate), so go by body type first
const key = car => `${car.make}|${car.model}`;
const cast = car => car.body !== 'estate' && CASTS[key(car)];
export const estateRow = car => cast(car) || ESTATES[key(car)] || CASTS[key(car)];
const { lerp, clamp } = THREE.MathUtils;
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

//            corner  top edge  nose rake  tail rake  tumblehome  windscreen  tailgate  roof crown
const STYLE = {
  box:    { rc: .08, sr: .05, rn: .03, rt: .02, tumble: .085, a: .60, d: .16, crown: .025, bumper: 'black' },
  wedge:  { rc: .17, sr: .08, rn: .09, rt: .04, tumble: .13, a: .80, d: .34, crown: .045, bumper: 'black' },
  round:  { rc: .30, sr: .13, rn: .10, rt: .07, tumble: .15, a: .86, d: .42, crown: .065, bumper: 'paint' },
  modern: { rc: .38, sr: .16, rn: .12, rt: .07, tumble: .17, a: .98, d: .48, crown: .075, bumper: 'paint' },
  mpv:    { rc: .36, sr: .15, rn: .12, rt: .05, tumble: .12, a: 1.05, d: .28, crown: .08, bumper: 'paint' },
  van:    { rc: .20, sr: .10, rn: .08, rt: .02, tumble: .05, a: .62, d: .08, crown: .06, bumper: 'black' }
};

const plates = new Map();
function plate(bg) {
  if (!plates.has(bg)) { const c = document.createElement('canvas'); c.width = 256; c.height = 60; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 256, 60); g.strokeStyle = '#141414'; g.lineWidth = 4; g.strokeRect(3, 3, 250, 54); g.fillStyle = '#141414'; g.font = '700 42px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PW26 NIL', 128, 33, 230); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; plates.set(bg, t); }
  return plates.get(bg);
}
function materials(colour) {
  const m = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
  return {
    paint: new THREE.MeshPhysicalMaterial({ color: colour, metalness: .42, roughness: .34, clearcoat: 1, clearcoatRoughness: .06, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x9fc0d4, metalness: .1, roughness: .02, clearcoat: 1, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.2 }),
    trim: m({ color: 0x17181a, roughness: .62, side: THREE.DoubleSide }),
    inside: m({ color: 0x4a4038, roughness: .85, side: THREE.DoubleSide }),
    chrome: m({ color: 0xe9edf2, metalness: 1, roughness: .12 }),
    disc: m({ color: 0x8b9096, metalness: .8, roughness: .4 }),
    tyre: m({ color: 0x141416, roughness: .86 }),
    head: m({ color: 0xeef4ff, metalness: .35, roughness: .05, emissive: 0x6c747e }),
    tail: m({ color: 0xc3121b, metalness: .25, roughness: .1, emissive: 0x3a0306 }),
    amber: m({ color: 0xf08a10, metalness: .2, roughness: .12, emissive: 0x3a1c00 }),
    plateF: m({ color: 0xffffff, roughness: .35, map: plate('#f6f6f0') }),
    plateR: m({ color: 0xffffff, roughness: .35, map: plate('#f5c518') })
  };
}

// a smooth patch of surface from f(u, v), u and v running 0..1
function patch(f, nu, nv, mat) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...f(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
const line = (pts, r, mat, closed = false) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed, 'centripetal'), Math.max(8, pts.length * 3), r, 6, closed), mat);
const boxAt = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };

export function wheel(mats, r, w, style) {
  const pivot = new THREE.Group(), spin = new THREE.Group(); pivot.add(spin);
  const profile = [[r * .66, -w / 2], [r * .9, -w / 2], [r * .975, -w * .42], [r, -w * .28], [r, -w * .1], [r * .955, -w * .08], [r, -w * .05], [r, w * .05], [r * .955, w * .08], [r, w * .1], [r, w * .28], [r * .975, w * .42], [r * .9, w / 2], [r * .66, w / 2]].map(([a, b]) => new THREE.Vector2(a, b));
  spin.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 36).rotateZ(Math.PI / 2), mats.tyre));
  const face = new THREE.Group(); spin.add(face);
  const cyl = (rad, len, mat, x, n = 28) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, n).rotateZ(Math.PI / 2), mat); m.position.x = x; face.add(m); return m; };
  for (const s of [-1, 1]) {
    const x = s * w * .44;
    cyl(r * .66, .02, mats.trim, x - s * .05);                                    // shadow behind the spokes
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * .64, r * .045, 8, 32).rotateY(Math.PI / 2), mats.chrome); ring.position.x = x; face.add(ring);
    const spokes = style === 'multi' ? 10 : style === 'mesh' ? 16 : style === 'five' ? 5 : style === 'six' ? 6 : 0;
    for (let i = 0; i < spokes; i++) {
      const a = i / spokes * Math.PI * 2, sp = boxAt(.035, r * .58, r * (spokes > 8 ? .08 : .17), mats.chrome, x - s * .012, Math.cos(a) * r * .32, Math.sin(a) * r * .32);
      sp.rotation.x = a + (style === 'mesh' ? (i % 2 ? .45 : -.45) : 0); face.add(sp);
    }
    if (style === 'hub' || style === 'slots') {
      cyl(r * (style === 'hub' ? .4 : .6), .03, mats.chrome, x - s * .01);
      for (let i = 0; i < (style === 'hub' ? 8 : 12); i++) { const a = i / (style === 'hub' ? 8 : 12) * Math.PI * 2, d = style === 'hub' ? .52 : .47; const h = cyl(r * .06, .045, mats.trim, x - s * .004, 10); h.position.y = Math.cos(a) * r * d; h.position.z = Math.sin(a) * r * d; }
    }
    cyl(r * .17, .06, mats.chrome, x); cyl(r * .07, .075, mats.trim, x);
  }
  return { pivot, spin, r };
}

export function buildEstate(car, colour) {
  const [styleName, dims, shape, face, rear, wheels_, extras = '', look = ''] = estateRow(car);
  const fx = cast(car) ? CAST_FACES[key(car)] : ESTATE_FACES[key(car)] || CAST_FACES[key(car)];
  const st = { ...STYLE[styleName], ...(fx && fx.style) }, mats = materials(colour);
  if (fx) st.rc *= .76;
  const [L, W, H, wb, fo] = dims;                       // metres: length, width, height, wheelbase, front overhang
  const [hn, hc, cowl, aRake, dRake0] = shape, dRake = fx && fx.drake !== undefined ? fx.drake : dRake0;           // nose height, waist height, cowl distance from nose, rakes
  const has = f => extras.split(' ').includes(f);
  const num = (k, d) => { const t = extras.split(' ').find(x => x.startsWith(k + ':')); return t ? +t.slice(k.length + 1) : d; };
  const boot = num('boot', 0);                        // saloons and coupes: how far the lid runs behind the rear glass
  const half = W / 2, zN = L / 2, zT = -L / 2, r = dims[5] || .31;
  const fz = zN - fo, rz = fz - wb, g = has('lift') ? .29 : styleName === 'van' ? .3 : .2, ra = r * 1.17;
  const sr = st.sr, rc = st.rc;
  const tailTop = hc + .03;
  const root = new THREE.Group(), chassis = new THREE.Group(), body = new THREE.Group(), wheels = [];
  const add = (...m) => body.add(...m);

  // ---- the shell ----
  const zCowl = zN - cowl, zA = zCowl - (aRake ?? st.a), zTb = zT + .045 + boot, zD = zTb + (dRake ?? st.d);
  const deck = z => z > zCowl ? lerp(hn, hc, Math.pow(clamp((zN - z) / cowl, 0, 1), .62)) : lerp(hc, tailTop, clamp((zCowl - z) / (zCowl - zT), 0, 1));
  const endD = z => Math.min(zN - z, z - zT);
  const inset = (d, rad) => d >= rad ? 0 : rad - Math.sqrt(Math.max(0, rad * rad - (rad - d) * (rad - d)));
  const halfAt = z => half - inset(endD(z), rc) - .015 * Math.pow(Math.abs(z / zN), 3);
  const topAt = z => deck(z) - inset(endD(z), fx ? .045 : sr) * .9;   // blunt ends leave room for full-height lamps
  const trike = has('trike');
  const archAt = z => { for (const c of trike ? [rz] : [fz, rz]) { const d = z - c; if (Math.abs(d) < ra) return r + Math.sqrt(ra * ra - d * d) * 1.0; } return g; };
  const botAt = z => Math.max(archAt(z), g + inset(endD(z), .09), trike ? g + (r * 1.45 - g) * sm(fz - .55, fz - .2, z) : 0);   // a three-wheeler's nose rides high over its one wheel
  // the ends lean in towards the top and tuck under at the bottom
  const warp = (z, y) => { const up = clamp((y - .55) / .5, 0, 1), dn = clamp((.45 - y) / .3, 0, 1); return z - st.rn * (up * up + dn * dn * .7) * sm(zN - .7, zN, z) + st.rt * (up * up + dn * dn * .8) * (1 - sm(zT, zT + .6, z)); };
  const sideX = (z, y) => {                            // how far out the bodywork is at this height
    const top = topAt(z), ys = top - sr, w = halfAt(z);
    let x = w - .07 * Math.pow(clamp((g + .34 - y) / .34, 0, 1), 2) - .012 * clamp((y - (ys - .14)) / .14, 0, 1);
    if (!has('smooth') && y > ys - .2 && y < ys - .12) x += .008 * Math.sin((y - ys + .2) / .08 * Math.PI);   // shoulder crease
    if (y > ys) x -= sr - Math.sqrt(Math.max(0, sr * sr - (y - ys) * (y - ys)));
    for (const c of [fz, rz]) { const d = Math.hypot(z - c, Math.max(0, y - r)); x += (has('flare') ? .055 : .018) * Math.exp(-((d - ra - .05) ** 2) / .008); }
    return x;
  };
  // stations: close together at the ends and around the arches
  const zs = new Set();
  for (let i = 0; i <= 90; i++) zs.add(+(zT + L * i / 90).toFixed(4));
  for (const e of [zT, zN]) for (let i = 0; i <= 14; i++) zs.add(+(e - Math.sign(e) * Math.max(rc, sr) * (1 - Math.cos(i / 14 * Math.PI / 2))).toFixed(4));
  for (const c of [fz, rz]) for (let i = 0; i <= 24; i++) zs.add(+(c - ra * Math.cos(i / 24 * Math.PI)).toFixed(4));
  zs.add(+zCowl.toFixed(4));
  const Z = [...zs].sort((a, b) => a - b), at = u => { const k = u * (Z.length - 1), i = Math.min(Z.length - 2, Math.floor(k)); return lerp(Z[i], Z[i + 1], k - i); };
  const n = Z.length - 1;
  const sideTop = z => topAt(z) - .001;
  for (const s of [-1, 1]) {
    // flank from the sill (or arch) up over the rounded shoulder
    add(patch((u, v) => { const z = at(u), y0 = botAt(z), y1 = sideTop(z), y = lerp(y0, y1, v < .7 ? v / .7 * .8 : .8 + (v - .7) / .3 * .2); return [s * sideX(z, y), y, warp(z, y)]; }, n, 20, mats.paint));
    // inside of the wheel arch, so you never see through the car
    add(patch((u, v) => { const z = at(u), y = botAt(z), x = lerp(sideX(z, y), has('trike') && Math.abs(z - fz) < ra + .05 ? .015 : half - .34, v); return [s * Math.max(0, x), y, warp(z, y)]; }, n, 1, mats.trim));
    add(patch((u, v) => { const z = at(u), y = lerp(g + .02, botAt(z), v); return [s * Math.max(0, Math.min(has('trike') && Math.abs(z - fz) < ra + .05 ? .015 : half - .34, sideX(z, y) - .02)), y, warp(z, y)]; }, n, 1, mats.trim));
  }
  add(patch((u, v) => { const z = at(u); return [lerp(-1, 1, v) * Math.min(half - .34, halfAt(z) - .06), g + .02, warp(z, g)]; }, n, 2, mats.trim));
  // bonnet, scuttle and boot lip; inside the cabin the top is open with a ledge round it
  const edgeX = z => Math.max(.01, sideX(z, sideTop(z)));
  const deckY = (z, t) => topAt(z) + (z > zCowl ? .045 : .012) * (1 - t * t) + (has('powerbulge') && z > zCowl ? .03 * Math.exp(-((t / .33) ** 2)) * sm(zN, zN - .25, z) : 0);
  add(patch((u, v) => { const z = lerp(zCowl - .02, zN, u), t = lerp(-1, 1, v), y = deckY(z, t); return [t * edgeX(z), y, warp(z, y)]; }, 36, 24, mats.paint));
  for (const s of [-1, 1]) add(patch((u, v) => { const z = lerp(zT, zCowl, u), x = edgeX(z), y = topAt(z); return [s * lerp(x, Math.max(.05, x - .085), v), y + .004 * v, warp(z, y)]; }, 46, 1, mats.paint));
  if (!has('bed')) add(patch((u, v) => { const t = lerp(-1, 1, u), z = lerp(zT, zTb + .08, v), y = topAt(z) + .006; return [t * edgeX(z), y, warp(z, y)]; }, 10, 3, mats.paint));

  // nose and tail faces
  const endPoint = (dir, t, y, push = 0) => {          // dir +1 nose, -1 tail; t -1..1 across
    const zEnd = dir > 0 ? zN : zT, x = t * sideX(zEnd - dir * .0001, y);
    return [x, y, warp(zEnd, y) + dir * push];
  };
  for (const dir of [1, -1]) add(patch((u, v) => { const zEnd = dir > 0 ? zN : zT; const y = lerp(botAt(zEnd), sideTop(zEnd), v); return endPoint(dir, lerp(-1, 1, u), y); }, 24, 16, mats.paint));
  // any point on the front or back, by real sideways distance, following the rounded corner
  const onEnd = (dir, x, y, push = .008) => {
    const ax = Math.abs(x), flat = half - rc;
    let back = 0; if (ax > flat) back = rc - Math.sqrt(Math.max(0, rc * rc - (Math.min(ax, half - .002) - flat) ** 2));
    const zEnd = dir > 0 ? zN - back : zT + back;
    const nx = ax > flat ? (ax - flat) / rc : 0, nz = Math.sqrt(Math.max(0, 1 - nx * nx));
    const yy = Math.min(y, topAt(zEnd));
    return [x + Math.sign(x) * push * nx, yy, warp(zEnd, yy) + dir * push * Math.max(.3, nz)];
  };
  const decal = (dir, x0, x1, y0, y1, mat, push = .012, round = 0, skew = 0) => add(patch((u, v) => {
    const x = lerp(x0, x1, u), mid = (y0 + y1) / 2 + skew * (u - .5), hh = (y1 - y0) / 2 * (round ? lerp(1, Math.sqrt(Math.max(.04, 1 - (2 * u - 1) ** 2)), round) : 1);
    return onEnd(dir, x, mid + (v * 2 - 1) * hh, push);
  }, 16, 6, mat));
  const outline = (dir, x0, x1, y0, y1, mat, rad = .012, push = .016) => {
    const p = []; for (let i = 0; i <= 8; i++) p.push(onEnd(dir, lerp(x0, x1, i / 8), y1, push)); for (let i = 1; i < 4; i++) p.push(onEnd(dir, x1, lerp(y1, y0, i / 4), push)); for (let i = 0; i <= 8; i++) p.push(onEnd(dir, lerp(x1, x0, i / 8), y0, push)); for (let i = 1; i < 4; i++) p.push(onEnd(dir, x0, lerp(y0, y1, i / 4), push));
    add(line(p, rad, mat, true));
  };

  // ---- the glasshouse ----
  const roofF = H - st.crown - (has('rails') ? .07 : .02), roofR = roofF - (has('dome') ? .07 : has('wedgeroof') ? .09 : styleName === 'box' ? .01 : .045);
  const arch = num('arch', 0);                        // domed roofs (Beetle and friends)
  const roofAt = z => (arch ? H - st.crown - .02 - arch * (((zA - z) / (zA - zD) - .42) / .58) ** 2 : lerp(roofF, roofR, clamp((zA - z) / (zA - zD), 0, 1))) + (has('step') && z < zA - 1.0 ? .09 * sm(zA - 1.0, zA - 1.3, z) : 0);
  const beltY = z => topAt(z) + .012;
  const baseX = z => edgeX(z) - ((fx && fx.inset) || .025), topX = z => baseX(z) - st.tumble;
  const wallX = (z, v) => lerp(baseX(z), topX(z), Math.pow(v, 1.12)) + .03 * Math.sin(v * Math.PI) * (styleName === 'box' ? .2 : 1);
  // a line across the side window from the waist (zb) to the roof (zr)
  const S = (s, p, v, out = 0) => { const z = lerp(p[0], p[1], v), y = lerp(beltY(p[0]), roofAt(p[1]), v); return [s * (wallX(z, v) + out), y, z]; };
  const zB = zCowl - num('door', 1.12);
  const zC = has('twodoor') ? zB : Math.max(zB - .98, zTb + (has('thickd') ? .46 : has('thind') ? .15 : .27) + .2);
  const lean = (zA - zCowl), leanD = (zD - zTb);
  const cols = [['frame', [zCowl, zA], [zCowl - .11, zA - .075]], ['glass', [zCowl - .11, zA - .075], [zB + .04, zB - .02]], ['pillar', [zB + .04, zB - .02], [zB - .05, zB - .09]]];
  const dBelt = zTb + (has('thickd') ? .46 : has('thind') ? .15 : .27), dRoof = dBelt + leanD * .92 + (has('kick') ? .16 : 0);
  if (has('twodoor')) cols.push(['glass', [zB - .05, zB - .09], [dBelt, dRoof]]);
  else cols.push(['glass', [zB - .05, zB - .09], [zC + .04, zC]], ['pillar', [zC + .04, zC], [zC - .05, zC - .08]], ['glass', [zC - .05, zC - .08], [dBelt, dRoof]]);
  cols.push(['rear', [dBelt, dRoof], [zTb, zD]]);
  const paneAt = (s, p, q, u, v, out = 0) => { const a = S(s, p, v, out), b = S(s, q, v, out), c = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    if (arch) c[1] += v * (roofAt(lerp(p[1], q[1], u)) - lerp(roofAt(p[1]), roofAt(q[1]), u)); return c; };
  const V0 = .075, V1 = has('van') ? .9 : .875;
  const open = has('open');
  for (const s of [-1, 1]) for (const [kind, p, q] of open ? cols.slice(0, 1) : cols) {
    const strip = (v0, v1, mat, out = 0) => add(patch((u, v) => { return paneAt(s, p, q, u, lerp(v0, v1, v), out); }, 10, 8, mat));
    const panel = has('van') && kind === 'glass' && p[0] < zB ? 'frame' : kind;
    strip(0, V0, mats.paint); strip(V1, 1, mats.paint);
    strip(V0, V1, panel === 'glass' ? mats.glass : panel === 'pillar' ? mats.trim : mats.paint);
    if (panel === 'glass') {
      const surround = has('chrome') || has('chromewin') ? mats.chrome : mats.trim, o = .008;
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push(S(s, p, lerp(V0, V1, i / 6), o));
      for (let i = 1; i < 6; i++) pts.push(paneAt(s, p, q, i / 6, V1, o));
      for (let i = 6; i >= 0; i--) pts.push(S(s, q, lerp(V0, V1, i / 6), o));
      for (let i = 5; i > 0; i--) { const a = S(s, p, V0, o), b = S(s, q, V0, o); pts.push([lerp(a[0], b[0], i / 6), lerp(a[1], b[1], i / 6), lerp(a[2], b[2], i / 6)]); }
      add(line(pts, has('chrome') ? .017 : .013, surround, true));
    }
  }
  // windscreen and tailgate glass
  const across = (zb, zr, bow, t, v) => { const z = lerp(zb, zr, v) + bow * (1 - t * t), y = lerp(beltY(zb) + (zb > 0 ? .012 : 0) * (1 - t * t), roofAt(zr) + st.crown * (1 - t * t), v); return [t * wallX(lerp(zb, zr, v), v), y, z]; };
  const screen = (zb, zr, bow, v0, v1, edge) => {
    const rows = [[0, v0, mats.paint], [v0, v1, mats.glass], [v1, 1, mats.paint]];
    for (const [a, b, m] of rows) add(patch((u, v) => across(zb, zr, bow, lerp(-1, 1, u), lerp(a, b, v)), 18, 6, m));
    for (const s of [-1, 1]) add(patch((u, v) => across(zb, zr, bow, s * lerp(edge, 1, u), lerp(v0, v1, v)), 2, 8, mats.paint));
    const pts = []; for (let i = 0; i <= 8; i++) pts.push(across(zb, zr, bow, lerp(-edge, edge, i / 8), v0)); for (let i = 1; i < 6; i++) pts.push(across(zb, zr, bow, edge, lerp(v0, v1, i / 6))); for (let i = 0; i <= 8; i++) pts.push(across(zb, zr, bow, lerp(edge, -edge, i / 8), v1)); for (let i = 1; i < 6; i++) pts.push(across(zb, zr, bow, -edge, lerp(v1, v0, i / 6)));
    add(line(pts.map(([x, y, z]) => [x, y + .006, z + Math.sign(zb) * .006]), has('chrome') ? .018 : .014, has('chrome') ? mats.chrome : mats.trim, true));
  };
  screen(zCowl, zA, .09, .055, .9, .91);
  if (!open) screen(zTb, zD, (has('flatback') || fx && fx.flat) ? -.02 : -.07, .2, .86, .87);
  // roof, with drip rails
  if (!open) add(patch((u, v) => { const z = lerp(zD, zA, u), t = lerp(-1, 1, v), bow = z > (zA + zD) / 2 ? .09 * sm(zA - .5, zA, z) : -.07 * (1 - sm(zD, zD + .5, z)); return [t * topX(z), roofAt(z) + st.crown * (1 - t * t), z + bow * (1 - t * t)]; }, 28, 18, has('whiteroof') ? new THREE.MeshPhysicalMaterial({ color: 0xf2f1ec, roughness: .25, clearcoat: 1, side: THREE.DoubleSide }) : mats.paint));
  if (!open && (styleName === 'box' || has('gutter'))) for (const s of [-1, 1]) add(line([0, .2, .5, .8, 1].map(k => { const z = lerp(zA, zD, k); return [s * (topX(z) + .014), roofAt(z), z]; }), .014, has('chrome') || has('chromewin') ? mats.chrome : mats.trim));
  if (has('step')) add(patch((u, v) => { const t = lerp(-1, 1, u), z = zA - 1.15; return [t * topX(z) * .96, roofF + v * .09 * (1 - t * t * .3), z]; }, 10, 2, mats.glass));

  // ---- inside, visible through the windows ----
  const floor = hc - .4, cabinW = half - .2;
  add(boxAt(cabinW * 2, .04, zCowl - zTb - .1, mats.inside, 0, floor, (zCowl + zTb) / 2));
  add(boxAt(cabinW * 1.9, .16, .3, mats.trim, 0, hc - .08, zCowl - .2));
  const steer = new THREE.Mesh(new THREE.TorusGeometry(.17, .024, 8, 24), mats.trim); steer.position.set(.36, hc + .03, zCowl - .42); steer.rotation.x = -.45; add(steer);
  const tall = Math.min(1, (roofR - floor - .1) / .86);   // low roofs get lower seats
  const seat = (x, z, wide) => { add(boxAt(wide, .13, .46, mats.inside, x, floor + .14, z)); const back = boxAt(wide, .52 * tall, .13, mats.inside, x, floor + .17 + .26 * tall, z - .26); back.rotation.x = -.16; add(back); add(boxAt(Math.min(.24, wide), .16, .09, mats.inside, x, floor + .2 + .56 * tall, z - .32)); };
  if (has('van')) { seat(.4, zB + .25, .5); seat(-.4, zB + .25, .5); add(boxAt(cabinW * 2, 1.0, .05, mats.trim, 0, floor + .5, zB - .15)); }
  else { const sx = Math.min(.37, half * .45), sw = Math.min(.48, half * .56); seat(sx, zB + .28, sw); seat(-sx, zB + .28, sw); seat(0, zC + .25, Math.min(cabinW * 1.7, half * 1.45)); }

  if (has('bed')) { const bw = half - .09, len = zTb - zT - .14, mid = (zTb + zT) / 2;
    add(boxAt(bw * 2, .04, len, mats.trim, 0, hc - .42, mid));
    for (const s of [-1, 1]) add(boxAt(.05, .44, len, mats.paint, s * bw, hc - .2, mid));
    add(boxAt(bw * 2, .44, .05, mats.paint, 0, hc - .2, zT + .08)); add(boxAt(bw * 2, .5, .05, mats.paint, 0, hc - .17, zTb - .04)); }
  if (has('tonneau')) for (const s of [-1, 1]) { const z = zB - .12, y = hc + .03; add(line([[s * .16, y, z], [s * .18, y + .22, z - .03], [s * .52, y + .22, z - .03], [s * .54, y, z]], .028, mats.chrome)); }

  // ---- shut lines, handles, mouldings ----
  const onSide = (s, z, y, out = .004) => [s * (sideX(z, y) + out), y, warp(z, y)];
  const cut = (s, z, y0, y1, bend = 0) => add(line([0, .25, .5, .75, 1].map(k => { const y = lerp(y0, y1, k); return onSide(s, z + bend * (1 - k) * (1 - k), y); }), .0055, mats.trim));
  const doorF = Math.min(zCowl - .02, fz - ra - .09), doorB = zB, doorC = Math.max(zC, rz + ra + .08);
  for (const s of [-1, 1]) {
    const yw = z => topAt(z) - sr - .005;
    cut(s, doorF, g + .1, yw(doorF)); cut(s, doorB, g + .08, yw(doorB));
    if (!has('twodoor')) cut(s, zC + .02, g + .08 + (zC < rz + ra ? r : 0), yw(zC), has('van') ? 0 : -.14);
    add(line([doorF, (doorF + doorB) / 2, doorB, (doorB + doorC) / 2, doorC + .03].map(z => onSide(s, z, g + .1)), .0055, mats.trim));
    for (const z of has('twodoor') ? [doorB + .16] : [doorB + .14, zC + .18]) { const [x, y, zz] = onSide(s, z, yw(z) - .09, .014); add(boxAt(.028, .036, .15, styleName === 'box' || has('chrome') || has('chromewin') ? mats.chrome : has('blackhandles') ? mats.trim : mats.paint, x, y, zz)); }
    // bonnet shut line and the filler cap
    add(line([zN - .09, zN - .35, (zN + zCowl) / 2, zCowl + .03].map(z => [s * (edgeX(z) * .9), deckY(z, .9) + .004, warp(z, deckY(z, .9))]), .007, mats.trim));
    if (s < 0) { const c = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.push(onSide(s, rz - ra * .7 + Math.cos(a) * .075, r + ra + .1 + Math.sin(a) * .075)); } add(line(c, .006, mats.trim, true)); }
    // mouldings, cladding, sills
    const run = (y, z0, z1, rad, mat, k = 24) => add(line(Array.from({ length: k + 1 }, (_, i) => { const z = lerp(z0, z1, i / k); return onSide(s, z, y, rad * .35); }), rad, mat));
    const between = (y, rad, mat) => { const dz = Math.sqrt(Math.max(0, ra * ra - (y - r) ** 2)) + .03; run(y, rz + dz, fz - dz, rad, mat); run(y, fz + dz, zN - rc * .7, rad, mat, 6); run(y, zT + rc * .7, rz - dz, rad, mat, 6); };
    if (has('rub')) between(g + .34, fx ? .015 : .028, mats.trim);
    if (has('highrub')) between(g + .5, fx ? .012 : .024, mats.trim);
    if (has('chromeline')) between(g + .46, .012, mats.chrome);
    if (has('sideskirt')) add(patch((u, v) => { const z = lerp(rz + ra + .02, fz - ra - .02, u), y = g - .04 + v * .14; return onSide(s, z, Math.max(g + .005, y), .03 * (1 - v * .5)).map((c, i) => i === 1 ? y : c); }, 20, 3, mats.paint));
    if (has('clad')) {
      const m = fx && fx.two ? new THREE.MeshStandardMaterial({ color: fx.two, metalness: .6, roughness: .4, side: THREE.DoubleSide }) : has('silverclad') ? mats.disc : mats.trim;
      add(patch((u, v) => { const z = at(u), y0 = botAt(z), y = lerp(y0, Math.max(y0 + .09, g + .27), v); return onSide(s, z, y, .012); }, n, 4, m));
    }
    for (const c of trike ? [rz] : [fz, rz]) add(line(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * Math.PI, z = c + Math.cos(a) * (ra + .012), y = r + Math.sin(a) * (ra + .012); return onSide(s, z, Math.max(g, y), .004); }), has('clad') || has('flare') && has('trimarch') ? .045 : has('chrome') ? .016 : .014, has('clad') || has('trimarch') ? mats.trim : has('chrome') ? mats.chrome : mats.paint));
    // door mirror
    const mz = zCowl - .12, mx = edgeX(mz) + .11;
    add(boxAt(.14, .035, .05, mats.trim, s * (mx - .08), hc + .05, mz));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), has('blackmirrors') || styleName === 'box' ? mats.trim : mats.paint); cap.position.set(s * mx, hc + .1, mz - .01); cap.scale.set(.085, styleName === 'box' ? .085 : .07, .06); add(cap);
    add(boxAt(.12, .09, .008, mats.chrome, s * mx, hc + .1, mz - .068));
    // roof rails
    if (has('rails')) {
      const zs0 = zA - .28, zs1 = zD + .14, pt = z => [s * (topX(z) - .06), roofAt(z) + st.crown * .5 + .07, z];
      add(line([zs0, lerp(zs0, zs1, .33), lerp(zs0, zs1, .66), zs1].map(pt), .022, has('silverrails') ? mats.chrome : mats.trim));
      for (const z of [zs0 + .04, (zs0 + zs1) / 2, zs1 - .04]) { const [x, y] = pt(z); add(boxAt(.05, .075, .11, mats.trim, x, y - .045, z)); }
    }
    // headlight wipers, wheel-arch mud flaps
    if (has('flaps')) for (const c of [fz, rz]) add(boxAt(.26, .2, .025, mats.trim, s * (half - .16), g + .02, c - ra - .03));
  }
  for (const [a, b] of [[-.45, -.02], [.06, .5]]) add(line([across(zCowl, zA, .09, a, .07), across(zCowl, zA, .09, (a + b) / 2, .1), across(zCowl, zA, .09, b, .13)].map(([x, y, z]) => [x, y + .012, z + .014]), .008, mats.trim));
  add(line([across(zTb, zD, -.07, 0, .21), across(zTb, zD, -.07, .2, .28), across(zTb, zD, -.07, .42, .34)].map(([x, y, z]) => [x, y + .008, z - .016]), .008, mats.trim));

  // ---- the face, from photographs ----
  const photo = (dir, spec, base) => {
    const zEnd = dir > 0 ? zN : zT, yTop = topAt(zEnd - dir * .0001) - .004, art = drawFace(dir > 0 ? 'front' : 'rear', spec, half, base, yTop);
    const bp = bumperKind === 'black' ? .065 : bumperKind === 'chrome' ? .08 : .037, bTop = (dir > 0 ? .455 : .58) + .012;
    const lift = y => y < bTop ? bp + .008 : .014;
    const nu = 72, nv = 56, m = patch((u, v) => { const y = lerp(art.yBot, art.yTop, v), p = onEnd(dir, lerp(-half + .003, half - .003, u), Math.max(y, botAt(zEnd - dir * .0001)), lift(y)); return p; }, nu, nv, faceMaterial(art.canvas));
    const uv = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) uv.push(i / nu, j / nv);
    m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); add(m);
    for (const r of art.rims) {
      const pts = [];
      for (let i = 0; i < r.pts.length; i++) { const a = r.pts[i], b = r.pts[(i + 1) % r.pts.length], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05)); for (let j = 0; j < k; j++) { const x = lerp(a[0], b[0], j / k), y = lerp(a[1], b[1], j / k); pts.push(onEnd(dir, x, y, lift(y) + .004)); } }
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), true, 'centripetal', .2), pts.length * 2, r.th, 5, true);
      add(new THREE.Mesh(g, r.kind === 'chrome' ? mats.chrome : mats.trim));
    }
  };
  const bumperKind = has('chrome') ? 'chrome' : has('blackbumper') ? 'black' : has('paintbumper') ? 'paint' : st.bumper;
  if (fx) photo(1, fx.front, Math.max(topAt(zN - .0001) + .025, .68));
  const circle = (dir, x, y, rad, mat, push) => (mat === mats.head && circle(dir, x, y, rad + .02, mats.trim, push - .006), add(patch((u, v) => { const a = u * Math.PI * 2; return onEnd(dir, x + Math.cos(a) * rad * v, y + Math.sin(a) * rad * v, push); }, 20, 2, mat)));
  const ring = (dir, x, y, rx, ry, mat, th = .012, push = .022) => add(line(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return onEnd(dir, x + Math.cos(a) * rx, y + Math.sin(a) * ry, push); }), th, mat, true));
  if (!fx) {
  const [lamp, grille, hy] = face, top = hn - .06, lampH = hy || .16;
  const ly1 = top, ly0 = top - lampH, lx = half - .09;
  const pair = f => { f(1); f(-1); };
  pair(s => {
    const span = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    const unit = (a, b, y0, y1, mat, round, skew = 0, push = .014) => { const [x0, x1] = span(a, b); if (mat === mats.head) decal(1, x0 - .014, x1 + .014, y0 - .014, y1 + .014, mats.trim, push - .005, round, skew * s); decal(1, x0, x1, y0, y1, mat, push, round, skew * s); };
    if (lamp === 'square') { unit(lx - .34, lx - .08, ly0, ly1, mats.head); unit(lx - .075, lx + .02, ly0, ly1, mats.amber); const [a, b] = span(lx - .345, lx + .025); outline(1, a, b, ly0 - .006, ly1 + .006, mats.chrome, .011); }
    else if (lamp === 'wide') { unit(lx - .46, lx - .12, ly0, ly1, mats.head); unit(lx - .115, lx + .02, ly0, ly1, mats.amber); const [a, b] = span(lx - .465, lx + .025); outline(1, a, b, ly0 - .006, ly1 + .006, mats.trim, .012); }
    else if (lamp === 'slim') { unit(lx - .46, lx + .03, ly0 + .03, ly1, mats.head, .25, .03); unit(lx - .03, lx + .03, ly0 + .03, ly1, mats.amber, 0, 0, .017); }
    else if (lamp === 'swept') { unit(lx - .42, lx + .05, ly0, ly1 + .02, mats.trim, .55, .1, .01); unit(lx - .38, lx + .01, ly0 + .02, ly1, mats.head, .6, .09); circle(1, s * (lx - .22), (ly0 + ly1) / 2, lampH * .28, mats.chrome, .022); ring(1, s * (lx - .22), (ly0 + ly1) / 2, lampH * .3, lampH * .3, mats.disc, .008, .026); unit(lx - .07, lx + .02, ly0 + .06, ly1 - .02, mats.amber, .6, .02, .02); }
    else if (lamp === 'twin') { unit(lx - .5, lx + .04, ly0 - .01, ly1 + .01, mats.trim, .2, .015, .01); for (const x of [lx - .09, lx - .34]) { circle(1, s * x, (ly0 + ly1) / 2, lampH * .46, mats.head, .02); ring(1, s * x, (ly0 + ly1) / 2, lampH * .46, lampH * .46, mats.chrome, .011, .024); } }
    else if (lamp === 'fourround') { for (const [x, rr] of [[lx - .08, .5], [lx - .31, .4]]) { circle(1, s * x, (ly0 + ly1) / 2, lampH * rr, mats.head, .018); ring(1, s * x, (ly0 + ly1) / 2, lampH * rr + .012, lampH * rr + .012, mats.chrome, .014); } }
    else if (lamp === 'ovals') { for (const [x, rx, ry] of [[lx - .09, .11, lampH * .55], [lx - .32, .09, lampH * .46]]) { add(patch((u, v) => { const a = u * Math.PI * 2; return onEnd(1, s * x + Math.cos(a) * rx * v, (ly0 + ly1) / 2 + Math.sin(a) * ry * v, .018); }, 20, 2, mats.head)); ring(1, s * x, (ly0 + ly1) / 2, rx, ry, mats.chrome, .012); } }
    else if (lamp === 'triple') { unit(lx - .5, lx + .04, ly0 + .02, ly1 - .01, mats.trim, .3, .05, .01); [lx - .06, lx - .2, lx - .34].forEach((x, i) => { circle(1, s * x, (ly0 + ly1) / 2 + .02 - i * .012, lampH * .3, mats.head, .02); ring(1, s * x, (ly0 + ly1) / 2 + .02 - i * .012, lampH * .31, lampH * .31, mats.chrome, .009); }); }
    else if (lamp === 'bug') { add(patch((u, v) => { const a = u * Math.PI * 2; return onEnd(1, s * (lx - .2) + Math.cos(a) * .21 * v, (ly0 + ly1) / 2 + Math.sin(a) * lampH * .62 * v, .017); }, 24, 3, mats.head)); ring(1, s * (lx - .2), (ly0 + ly1) / 2, .215, lampH * .63, mats.chrome, .013); circle(1, s * (lx - .24), (ly0 + ly1) / 2, lampH * .28, mats.chrome, .022); }
    else if (lamp === 'tall') { unit(lx - .3, lx + .02, ly0 - .04, ly1 + .03, mats.head, .7, .14); circle(1, s * (lx - .15), (ly0 + ly1) / 2, .055, mats.chrome, .022); }
  });

  const gx = lamp === 'square' ? lx - .38 : lamp === 'wide' || lamp === 'slim' || lamp === 'twin' || lamp === 'triple' ? lx - .53 : lx - .47;
  const gy0 = ly0 - .005, gy1 = ly1 + .005, gm = (gy0 + gy1) / 2;
  const slats = (x, y0, y1, n_, mat, push = .022) => { for (let i = 1; i <= n_; i++) { const y = lerp(y0, y1, i / (n_ + 1)); add(line([-x, -x / 2, 0, x / 2, x].map(q => onEnd(1, q, y, push)), .009, mat)); } };
  const badge = (y, rad, mat = mats.chrome) => { circle(1, 0, y, rad, mat, .03); ring(1, 0, y, rad, rad, mats.disc, .008, .033); };
  if (grille === 'volvo') { decal(1, -gx, gx, gy0, gy1, mats.trim, .012); slats(gx, gy0, gy1, 5, mats.disc); outline(1, -gx, gx, gy0, gy1, mats.chrome, .016, .024); add(line([onEnd(1, -gx, gy0, .03), onEnd(1, 0, gm, .03), onEnd(1, gx, gy1, .03)], .014, mats.chrome)); badge(gm, .048); }
  else if (grille === 'merc') { decal(1, -gx * .8, gx * .8, gy0, gy1 + .02, mats.trim, .012); slats(gx * .8, gy0, gy1 + .02, 4, mats.chrome); outline(1, -gx * .8, gx * .8, gy0, gy1 + .02, mats.chrome, .018, .024); add(line([onEnd(1, 0, gy0, .03), onEnd(1, 0, gy1, .03)], .014, mats.chrome)); ring(1, 0, hn + .02, .045, .045, mats.chrome, .009, .03); }
  else if (grille === 'kidney') { for (const s of [-1, 1]) { const x0 = s < 0 ? -.29 : .012, x1 = x0 + .278; decal(1, x0, x1, gy0 + .012, gy1 - .006, mats.trim, .016, .45); for (let i = 1; i < 7; i++) { const x = lerp(x0, x1, i / 7); add(line([onEnd(1, x, gy0 + .035, .025), onEnd(1, x, gy1 - .03, .025)], .0055, mats.disc)); } ring(1, (x0 + x1) / 2, gm, .14, (gy1 - gy0) / 2 - .008, mats.chrome, .016, .028); } badge(hn - .005, .032); }
  else if (grille === 'audi') { decal(1, -gx, gx, gy0, gy1, mats.trim, .012); slats(gx, gy0, gy1, 3, mats.disc); outline(1, -gx, gx, gy0, gy1, mats.chrome, .012, .022); for (let i = 0; i < 4; i++) ring(1, -.11 + i * .073, gm, .048, .048, mats.chrome, .0095, .034); }
  else if (grille === 'vw') { decal(1, -gx, gx, gy0 + .02, gy1 - .02, mats.trim, .012); slats(gx, gy0 + .02, gy1 - .02, 2, mats.chrome); badge(gm, .07, mats.trim); ring(1, 0, gm, .07, .07, mats.chrome, .012, .036); add(line([onEnd(1, -.036, gm + .035, .04), onEnd(1, -.018, gm - .03, .04), onEnd(1, 0, gm + .012, .04), onEnd(1, .018, gm - .03, .04), onEnd(1, .036, gm + .035, .04)], .007, mats.chrome)); }
  else if (grille === 'skoda') { decal(1, -gx * .82, gx * .82, gy0, gy1, mats.trim, .012, .35); for (let i = 1; i < 12; i++) { const x = lerp(-gx * .76, gx * .76, i / 12); add(line([onEnd(1, x, gy0 + .02, .024), onEnd(1, x, gy1 - .03, .024)], .007, mats.disc)); } add(line(Array.from({ length: 9 }, (_, i) => onEnd(1, lerp(-gx * .82, gx * .82, i / 8), gy1 + .02 - Math.abs(i - 4) * .006, .026)), .02, mats.chrome)); badge(hn + .015, .038); }
  else if (grille === 'shield') { const p = [[-.19, gy1], [.19, gy1], [.12, gm - .04], [0, gy0 - .17], [-.12, gm - .04]].map(([x, y]) => onEnd(1, x, y, .026)); add(patch((u, v) => { const y = lerp(gy0 - .17, gy1, v), w = y > gm - .04 ? lerp(.12, .19, (y - gm + .04) / (gy1 - gm + .04)) : lerp(0, .12, (y - gy0 + .17) / (gm - .04 - gy0 + .17)); return onEnd(1, lerp(-w, w, u), y, .016); }, 8, 14, mats.trim)); add(line(p, .019, mats.chrome, true)); for (let i = 1; i < 5; i++) { const y = lerp(gy0 - .1, gy1, i / 5); add(line([onEnd(1, -.1, y, .024), onEnd(1, .1, y, .024)], .006, mats.chrome)); } for (const s of [-1, 1]) decal(1, s > 0 ? .26 : -.66, s > 0 ? .66 : -.26, .3, .42, mats.trim, .014, .5); }
  else if (grille === 'ford') { decal(1, -gx, gx, gy0 + .02, gy1 - .03, mats.trim, .012, .4); for (let i = -4; i <= 4; i++) add(line([onEnd(1, i * gx / 5 - .04, gy0 + .04, .022), onEnd(1, i * gx / 5 + .04, gy1 - .05, .022)], .005, mats.disc)); add(patch((u, v) => { const a = u * Math.PI * 2; return onEnd(1, Math.cos(a) * .09 * v, gm + Math.sin(a) * .045 * v, .032); }, 20, 2, mats.chrome)); ring(1, 0, gm, .092, .047, mats.disc, .009, .034); }
  else if (grille === 'sierra') { decal(1, -gx, gx, gy0 + .03, gy1 - .02, mats.paint, .014); for (let i = 0; i < 2; i++) add(line([onEnd(1, -gx, gy0 - .005 + i * .025, .02), onEnd(1, gx, gy0 - .005 + i * .025, .02)], .007, mats.trim)); add(patch((u, v) => { const a = u * Math.PI * 2; return onEnd(1, Math.cos(a) * .075 * v, gm + Math.sin(a) * .038 * v, .03); }, 20, 2, mats.chrome)); }
  else if (grille === 'mouth') { const w = y => lerp(gx * .5, gx * .85, sm(gy0, gy1, y)); add(patch((u, v) => { const y = lerp(gy0 - .03, gy1, v); return onEnd(1, lerp(-w(y), w(y), u), y, .014); }, 12, 6, mats.trim)); slats(gx * .55, gy0 - .03, gy1, 3, mats.disc); add(line([onEnd(1, -gx * .85, gy1, .03), onEnd(1, -gx * .4, gm, .03), onEnd(1, 0, gm, .03), onEnd(1, gx * .4, gm, .03), onEnd(1, gx * .85, gy1, .03)], .014, mats.chrome)); badge(gm, .055); }
  else if (grille === 'chevron') { decal(1, -gx, gx, gy0 + .045, gy1 - .045, mats.trim, .012); for (const dy of [-.035, .025]) add(line([[-gx, dy], [-.13, dy], [0, dy + .055], [.13, dy], [gx, dy]].map(([x, y]) => onEnd(1, x, gm + y, .028)), .0125, mats.chrome)); }
  else if (grille === 'renault') { for (const s of [-1, 1]) { const a = s < 0 ? -gx : .085, b = s < 0 ? -.085 : gx; decal(1, a, b, gm - .04, gm + .03, mats.trim, .014, .3); } add(line([[0, .085], [.05, 0], [0, -.085], [-.05, 0]].map(([x, y]) => onEnd(1, x, gm + y, .03)), .013, mats.chrome, true)); }
  else if (grille === 'jag') { decal(1, -gx * .85, gx * .85, gy0 - .02, gy1, mats.trim, .012, .5); for (let i = -5; i <= 5; i++) add(line([onEnd(1, i * gx * .14, gy0 + .01, .022), onEnd(1, i * gx * .14, gy1 - .03, .022)], .006, mats.chrome)); ring(1, 0, gm - .01, gx * .85, (gy1 - gy0) / 2 + .008, mats.chrome, .018, .026); badge(gm, .038, mats.tail); }
  else if (grille === 'rover') { decal(1, -gx * .72, gx * .72, gy0, gy1, mats.trim, .012, .55); slats(gx * .66, gy0 + .01, gy1 - .01, 4, mats.chrome); ring(1, 0, gm, gx * .72, (gy1 - gy0) / 2 + .006, mats.chrome, .019, .026); badge(gy1 + .02, .038, mats.tail); }
  else if (grille === 'lada') { decal(1, -gx, gx, gy0, gy1, mats.chrome, .012); for (let i = 1; i < 14; i++) { const x = lerp(-gx, gx, i / 14); add(line([onEnd(1, x, gy0 + .012, .022), onEnd(1, x, gy1 - .012, .022)], .006, mats.trim)); } badge(gm, .042, mats.tail); }
  else if (grille === 'star') { decal(1, -gx, gx, gy0 + .01, gy1 + .01, mats.trim, .012, .25); slats(gx, gy0 + .01, gy1 + .01, 3, mats.trim); ring(1, 0, gm, .07, .07, mats.chrome, .011, .034); for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i / 3 * Math.PI * 2; add(line([onEnd(1, 0, gm, .036), onEnd(1, Math.cos(a) * .065, gm + Math.sin(a) * .065, .036)], .009, mats.chrome)); } }

  }

  // ---- bumpers, intakes, plates ----
  const bumper = bumperKind;
  for (const dir of [1, -1]) {
    const y0 = dir > 0 ? (fx ? .3 : .34) : .4, y1 = dir > 0 ? (fx ? .455 : .5) : .58;
    const wrap = (yy0, yy1, mat, push, reach = .3) => {      // a band that runs from arch to arch round the end
      const a = dir > 0 ? fz + ra + .04 : rz - ra - .04, corner = dir > 0 ? zN - rc : zT + rc;
      const ys = v => lerp(yy0, yy1, v), p = v => push * (v <= .02 || v >= .98 ? .1 : 1);
      add(patch((u, v) => onEnd(dir, lerp(-(half - .004), half - .004, u), ys(v), p(v)), 48, 8, mat));
      for (const s of [-1, 1]) if (dir > 0 ? a < corner : a > corner) add(patch((u, v) => { const z = lerp(corner, a, u), y = ys(v); return [s * (sideX(z, y) + p(v)), y, warp(z, y)]; }, 8, 8, mat));
    };
    if (bumper === 'black') { wrap(y0, y1, mats.trim, .065); if (has('bumperstrip')) add(line([-.8, -.4, 0, .4, .8].map(k => onEnd(dir, k * half, (y0 + y1) / 2 + .03, .07)), .012, mats.chrome)); }
    else if (bumper === 'chrome') { wrap(y0 + .02, y1 - .03, mats.chrome, .08); for (const s of [-1, 1]) { const [x, y, z] = onEnd(dir, s * half * .55, (y0 + y1) / 2 + .02, .1); add(boxAt(.07, .19, .06, mats.chrome, x, y, z)); } }
    else { wrap(y0 - .03, y1 + .01, mats.paint, .022); add(line(Array.from({ length: 13 }, (_, i) => onEnd(dir, lerp(-half + .01, half - .01, i / 12), y1 + .02, .012)), .007, mats.trim)); add(line(Array.from({ length: 9 }, (_, i) => onEnd(dir, lerp(-half * .75, half * .75, i / 8), y0 + .07, .035)), .022, mats.trim)); }
  }
  if (!fx && bumper !== 'chrome') { decal(1, -.44, .44, .25, .33, mats.trim, .03, .3); if (has('fogs')) for (const s of [-1, 1]) { circle(1, s * (half - .3), .31, .055, mats.head, .045); ring(1, s * (half - .3), .31, .06, .06, mats.trim, .012, .048); } }
  const plateY = has('highplate') ? tailTop - .2 : .62;
  for (const [dir, y, push, mat] of [[1, fx ? .385 : .435, .098, mats.plateF], [-1, plateY + .06, .03, mats.plateR]]) {
    const [, yy, z] = onEnd(dir, 0, y, push), px = dir > 0 && fx && fx.front.plateLeft ? .42 : 0, plate = new THREE.Mesh(new THREE.PlaneGeometry(.54, .125), mat);
    plate.position.set(px, yy, z + (px ? -.02 : 0)); if (dir < 0) plate.rotation.y = Math.PI; chassis.add(plate);
  }
  if (has('scoop')) { const z = zCowl + (zN - zCowl) * .42, y = deckY(z, 0); const sc = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), mats.paint); sc.position.set(0, y - .01, z); sc.scale.set(.34, .11, .3); add(sc); const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), mats.trim); mouth.position.set(0, y + .03, z + .24); mouth.scale.set(.22, .045, .06); add(mouth); }
  if (has('vents')) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = zCowl + .25 + i * .07; add(boxAt(.2, .012, .025, mats.trim, s * .34, deckY(z, .4) + .006, z)); }
  if (has('spoiler') && (boot || has('open'))) { const z = zT + .14, y = topAt(z), w = half * .72;
    add(boxAt(w * 2, .035, .18, mats.paint, 0, y + .09, z)); for (const s of [-1, 1]) add(boxAt(.05, .1, .1, mats.paint, s * w * .7, y + .045, z + .01)); }
  else if (has('spoiler')) add(patch((u, v) => { const t = lerp(-1, 1, u), z = zD + .05 - v * .3; return [t * topX(zD) * .95, roofR + st.crown * (1 - t * t) + .03 + v * .01, z - .07 * (1 - t * t)]; }, 16, 3, mats.paint));
  if (has('barn')) add(line([[0, .55, zT - .004], [0, hc + .2, warp(zT, hc) - .02], across(zTb, zD, -.07, 0, .86)], .011, mats.trim));

  // ---- the back ----
  const tail = rear[0];
  const bot = .66, rx = half - .03;
  if (fx) {
    photo(-1, fx.rear, hc);
    const pl = fx.rear.pl;
    if (pl) for (const s of [-1, 1]) {
      const at2 = (u, v) => {
        const vv = lerp(0, pl.to, v), t = sm(0, 1, v);
        let k0 = lerp(pl.w[0], pl.top[0], pl.kink ? sm(.12, .42, v) : t), k1 = lerp(pl.w[1], pl.top[1], t);
        if (pl.bulge) k0 -= .16 * Math.sin(Math.PI * clamp(v * 1.5, 0, 1));
        const a = S(s, [dBelt, dRoof], vv, .016), b = S(s, [zTb, zD], vv, .016), k = lerp(k0, k1, u);
        return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k) - .016 * u];
      };
      add(patch(at2, 6, 20, mats.tail));
      const edge = []; for (let i = 0; i <= 10; i++) edge.push(at2(0, i / 10)); for (let i = 10; i >= 0; i--) edge.push(at2(1, i / 10));
      add(line(edge, .009, mats.trim, true));
      for (const v of [.04, .34]) add(line([at2(.05, v), at2(.5, v), at2(.95, v)], .006, mats.trim));
    }
  } else for (const s of [-1, 1]) {
    const span = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    const unit = (a, b, y0, y1, mat, round = 0, skew = 0, push = .016) => { const [x0, x1] = span(a, b); decal(-1, x0, x1, y0, y1, mat, push, round, skew * s); };
    const pillarLamp = (v0, v1) => { add(patch((u, v) => { const vv = lerp(v0, v1, v), a = S(s, [dBelt, dRoof], vv, .014), b = S(s, [zTb, zD], vv, .014), k = lerp(.42, .99, u); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k) - .012 * u]; }, 4, 10, mats.tail)); };
    if (tail === 'pillar') { pillarLamp(0, .86); unit(rx - .2, rx, hc - .2, hc + .02, mats.tail); unit(rx - .18, rx - .02, hc - .29, hc - .21, mats.amber); }
    else if (tail === 'vert') { unit(rx - .19, rx, bot, hc + .02, mats.tail); unit(rx - .185, rx - .005, bot + .11, bot + .17, mats.amber, 0, 0, .02); unit(rx - .185, rx - .005, bot, bot + .09, mats.head, 0, 0, .02); const [a, b] = span(rx - .195, rx); outline(-1, a, b, bot - .005, hc + .025, has('chrome') || has('chromewin') ? mats.chrome : mats.trim, .011, .02); }
    else if (tail === 'ribbed') { unit(rx - .52, rx, bot, bot + .2, mats.tail); unit(rx - .17, rx, bot + .1, bot + .2, mats.amber, 0, 0, .02); for (let i = 1; i < 5; i++) { const y = bot + i * .04; add(line([onEnd(-1, s * (rx - .51), y, .024), onEnd(-1, s * (rx - .25), y, .024), onEnd(-1, s * (rx - .01), y, .024)], .006, mats.trim)); } }
    else if (tail === 'wrap') { unit(rx - .42, rx + .03, hc - .22, hc, mats.tail, .25, .05); unit(rx - .38, rx - .22, hc - .17, hc - .09, mats.head, 0, 0, .022); add(patch((u, v) => { const z = lerp(zT + rc, zT + rc + .12, u), y = lerp(hc - .22, hc - .02, v); return [s * (sideX(z, y) + .012), y, warp(z, y)]; }, 4, 5, mats.tail)); }
    else if (tail === 'wide') { unit(rx - .46, rx, bot + .02, bot + .26, mats.tail, .15); unit(rx - .44, rx - .24, bot + .06, bot + .12, mats.head, 0, 0, .022); unit(rx - .22, rx - .06, bot + .06, bot + .12, mats.amber, 0, 0, .022); }
    else if (tail === 'round') { for (const [x, y] of [[rx - .14, hc - .13], [rx - .14, hc - .32]]) { circle(-1, s * x, y, .09, mats.tail, .02); ring(-1, s * x, y, .095, .095, mats.chrome, .011, .025); } }
    else if (tail === 'clear') { unit(rx - .34, rx + .02, hc - .26, hc + .02, mats.trim, .2, .06, .012); for (const [x, y] of [[rx - .08, hc - .07], [rx - .22, hc - .15]]) { circle(-1, s * x, y, .068, mats.tail, .022); ring(-1, s * x, y, .072, .072, mats.chrome, .009, .027); } }
    else if (tail === 'block') { unit(rx - .3, rx, bot, bot + .26, mats.tail); unit(rx - .29, rx - .01, bot + .17, bot + .25, mats.amber, 0, 0, .022); unit(rx - .29, rx - .15, bot + .02, bot + .09, mats.head, 0, 0, .022); }
    if (has('pillarhigh')) pillarLamp(.1, .9);
  }
  if (!fx && has('tailband')) { decal(-1, -(rx - .2), rx - .2, hc - .2, hc - .07, mats.tail, .014); add(line([-1, -.5, 0, .5, 1].map(k => onEnd(-1, k * (rx - .22), hc - .135, .024)), .006, mats.trim)); }
  if (!fx && has('tailchrome')) add(line([-1, -.5, 0, .5, 1].map(k => onEnd(-1, k * (rx - .2), hc - .1, .022)), .022, mats.chrome));
  if (!fx) add(line(Array.from({ length: 9 }, (_, i) => onEnd(-1, lerp(-half + .19, half - .19, i / 8), .56, .008)), .007, mats.trim));
  const pipes = has('quad') ? [-.55, -.43, .43, .55] : has('twinpipe') ? [-.5, .5] : [-.45];
  for (const x of pipes) { const [, , z] = onEnd(-1, x, .3, 0); const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .2, 14, 1, true).rotateX(Math.PI / 2), mats.chrome); pipe.position.set(x, .25, z - .02); add(pipe); const hole = new THREE.Mesh(new THREE.CircleGeometry(.038, 14), mats.trim); hole.position.set(x, .25, z - .1); hole.rotation.y = Math.PI; add(hole); }
  const [ax, ay] = [-half * .35, zTb]; if (!has('open')) add(line([[ax, roofR + st.crown, zD + .35], [ax, roofR + st.crown + .22, zD + .2]], .007, mats.trim));

  if (has('fenders')) for (const s of [-1, 1]) for (const [c, fwd] of [[fz, 1], [rz, 0]]) add(patch((u, v) => { const a = u * Math.PI, lift = fwd ? 1 : .94; return [s * (half - .14 + .29 * v), r + Math.sin(a) * (ra + .07 - .045 * v * v) * lift, c + Math.cos(a) * (ra + (fwd ? .14 : .08))]; }, 20, 5, num('fenders', 0) ? mats.trim : mats.paint));
  if (has('pods')) for (const s of [-1, 1]) { const y = hn + .12, z = zN - .34, x = s * (half - .1); const bowl = new THREE.Mesh(new THREE.SphereGeometry(.11, 18, 12), mats.chrome); bowl.position.set(x, y, z); bowl.scale.z = .8; add(bowl); const lens = new THREE.Mesh(new THREE.CircleGeometry(.085, 20), mats.head); lens.position.set(x, y, z + .092); add(lens); add(boxAt(.04, .2, .04, mats.trim, x, y - .13, z - .02)); }
  if (has('eyes')) for (const s of [-1, 1]) { const z = zCowl + .05, y = deck(z) + .045; const pod = new THREE.Mesh(new THREE.SphereGeometry(.1, 18, 12), mats.head); pod.position.set(s * (half - .28), y, z); pod.scale.set(1.25, .65, .7); add(pod); add(line([[0, y - .035, z + .09], [s * (half - .5), y - .035, z + .085], [s * (half - .1), y - .045, z]], .016, mats.trim)); }
  if (has('spare')) { const y = hc - .14, z = zT - .12; const tyre = new THREE.Mesh(new THREE.TorusGeometry(r * .68, r * .3, 12, 26), mats.trim); tyre.position.set(0, y, z); add(tyre); const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * .5, r * .5, .12, 20).rotateX(Math.PI / 2), mats.disc); hub.position.set(0, y, z); add(hub); }
  chassis.add(body);
  for (const s of [1, -1]) for (const [z, front] of [[fz, true], [rz, false]]) {
    if ((front && has('trike') || !front && has('rtrike')) && s < 0) continue;
    const w = wheel(mats, r, .22, wheels_); w.pivot.position.set(front && has('trike') || !front && has('rtrike') ? 0 : s * (half - .15), r, z); w.front = front; root.add(w.pivot); wheels.push(w);
  }
  root.add(chassis);
  const spec = { type: 'estate', len: L, wid: W, h: H, wb, r, hood: { y: (hn + hc) / 2 + .03, z0: zCowl + .05, z1: zN - .12 } };
  return { root, chassis, wheels, mats, spec, body, features: look.split('; ').filter(Boolean) };
}
