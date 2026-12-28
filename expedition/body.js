// PISTONWAVE bodywork. Each car is built from its blueprint (real length, width, height and wheelbase,
// a side-profile family, and its own front and rear designs). Lights, grilles, vents and door lines are
// painted straight onto the panels, so nothing floats or bulges. No badges or logos.
import * as THREE from '/vendor/three.module.js';
import { drawDecals } from './faces.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- side profiles ----------
// f runs from 0 (nose) to 1 (tail); heights are fractions of the car's height.
// top: the line of the bodywork below the windows. roof: [screen base, roof front, roof back, rear glass base].
// fo: share of the overhang at the front. c: how far the rear pillar reaches forward.
const P = {
  //      nose          bonnet front   screen base     rear glass base   tail            roof          fo   c    sharp
  sedA:  [[0, .50], [.025, .59], [.31, .655], [.80, .675], [1, .645], [.31, .44, .67, .80], .42, .22, 1],
  sedS:  [[0, .40], [.07, .55],  [.29, .66],  [.82, .70],  [1, .64],  [.29, .44, .65, .82], .46, .25, 0],
  sedM:  [[0, .44], [.05, .57],  [.30, .68],  [.86, .735], [1, .68],  [.30, .46, .65, .86], .45, .28, 0],
  sedF:  [[0, .38], [.07, .53],  [.29, .66],  [.93, .70],  [1, .66],  [.29, .45, .59, .92], .47, .30, 0],
  sedL:  [[0, .56], [.03, .625], [.33, .67],  [.84, .68],  [1, .60],  [.33, .45, .70, .84], .38, .25, 0],
  hatA:  [[0, .50], [.02, .58],  [.265, .63], [.99, .625], [1, .57],  [.265, .36, .935, .992], .52, .06, 1],
  hatS:  [[0, .40], [.07, .56],  [.25, .66],  [.965, .66], [1, .56],  [.24, .42, .82, .965], .56, .28, 0],
  hatM:  [[0, .42], [.06, .57],  [.27, .69],  [.955, .70], [1, .60],  [.27, .45, .80, .955], .56, .34, 0],
  hatT:  [[0, .40], [.07, .53],  [.21, .64],  [.985, .60], [1, .52],  [.20, .37, .87, .985], .58, .2, 0],
  estA:  [[0, .50], [.025, .59], [.30, .655], [.985, .66], [1, .60],  [.30, .43, .93, .985], .40, .15, 1],
  estM:  [[0, .42], [.06, .56],  [.29, .67],  [.975, .71], [1, .62],  [.29, .45, .86, .975], .44, .2, 0],
  cpeN:  [[0, .44], [.04, .56],  [.33, .66],  [.83, .70],  [1, .65],  [.33, .49, .64, .84], .43, .35, 0],
  cpeF:  [[0, .36], [.08, .53],  [.36, .68],  [.91, .72],  [1, .66],  [.35, .52, .61, .91], .46, .4, 0],
  cpeH:  [[0, .34], [.06, .50],  [.35, .65],  [.92, .66],  [1, .60],  [.34, .50, .66, .93], .48, .3, 1],
  longGT:[[0, .36], [.07, .53],  [.46, .66],  [.90, .68],  [1, .58],  [.46, .59, .68, .89], .42, .45, 0],
  muscle:[[0, .55], [.02, .62],  [.40, .69],  [.82, .715], [1, .66],  [.40, .52, .66, .82], .42, .4, 1],
  p911:  [[0, .34], [.09, .52],  [.30, .65],  [.90, .62],  [1, .48],  [.30, .44, .56, .90], .45, .35, 0],
  cayman:[[0, .34], [.08, .50],  [.30, .63],  [.90, .70],  [1, .56],  [.29, .44, .56, .87], .48, .35, 0],
  beetle:[[0, .30], [.14, .53],  [.29, .63],  [.90, .50],  [1, .36],  [.28, .40, .60, .93], .42, .3, 0],
  cv2:   [[0, .42], [.06, .56],  [.30, .63],  [.90, .56],  [1, .42],  [.29, .39, .68, .93], .44, .2, 0],
  wedge: [[0, .25], [.05, .37],  [.23, .57],  [.74, .80],  [1, .76],  [.22, .45, .57, .72], .55, .5, 1],
  wedgeR:[[0, .30], [.05, .45],  [.30, .62],  [.72, .68],  [1, .62],  [.30, .47, .60, .70], .50, .3, 1],
  midS:  [[0, .26], [.08, .47],  [.27, .60],  [.84, .73],  [1, .66],  [.26, .44, .55, .84], .54, .45, 0],
  midC:  [[0, .30], [.08, .49],  [.30, .63],  [.70, .68],  [1, .63],  [.29, .47, .58, .72], .50, .35, 0],
  proto: [[0, .22], [.10, .46],  [.27, .58],  [.86, .66],  [1, .50],  [.26, .44, .53, .80], .52, .5, 0],
  rdC:   [[0, .40], [.06, .59],  [.42, .68],  [.64, .69],  [1, .57],  [.42, .52, .53, .56], .44, .3, 0],
  rdM:   [[0, .38], [.07, .56],  [.40, .68],  [.70, .70],  [1, .62],  [.40, .52, .53, .56], .45, .3, 0],
  rdW:   [[0, .32], [.08, .48],  [.30, .64],  [.68, .70],  [1, .66],  [.30, .45, .46, .49], .52, .3, 0],
  suvB:  [[0, .50], [.015, .59], [.28, .63],  [.985, .62], [1, .56],  [.28, .33, .97, .99], .42, .12, 1],
  suvR:  [[0, .50], [.025, .60], [.30, .65],  [.98, .66],  [1, .55],  [.29, .40, .94, .985], .42, .18, 1],
  suvM:  [[0, .44], [.06, .60],  [.28, .665], [.96, .69],  [1, .56],  [.28, .45, .83, .965], .50, .3, 0],
  suvC:  [[0, .42], [.06, .58],  [.30, .665], [.93, .72],  [1, .60],  [.30, .47, .62, .92], .48, .4, 0],
  pick:  [[0, .48], [.02, .58],  [.28, .64],  [.62, .64],  [1, .60],  [.28, .38, .58, .61], .45, .15, 1],
  van:   [[0, .34], [.05, .44],  [.14, .54],  [.99, .56],  [1, .30],  [.13, .27, .975, .995], .52, .1, 1],
  mini:  [[0, .46], [.05, .61],  [.28, .665], [.93, .63],  [1, .52],  [.27, .36, .86, .95], .45, .15, 0]
};
const OPEN = new Set(['rdC', 'rdM', 'rdW']);

// ---------- small geometry ----------
function curve(points, sharp) {                 // smooth (monotone) or straight line through points
  const n = points.length, x = points.map(p => p[0]), y = points.map(p => p[1]);
  const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / Math.max(1e-6, x[i + 1] - x[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return v => {
    if (v <= x[0]) return y[0];
    if (v >= x[n - 1]) return y[n - 1];
    let i = 0; while (v > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (v - x[i]) / h;
    if (sharp) return y[i] + (y[i + 1] - y[i]) * t;
    const t2 = t * t, t3 = t2 * t;
    return y[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + y[i + 1] * (-2 * t3 + 3 * t2) + m[i + 1] * h * (t3 - t2);
  };
}
// a grid of points rows[i][j]; group(i, j) picks the material of each square
function grid(rows, group, flip, groups = 4, shade) {
  const n = rows.length, m = rows[0].length, pos = [];
  for (const r of rows) for (const p of r) pos.push(p[0], p[1], p[2]);
  const idx = Array.from({ length: groups }, () => []);
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) {
    const a = i * m + j, b = a + 1, c = a + m, d = c + 1, g = idx[group ? group(i, j) : 0];
    if (flip) g.push(a, b, c, b, d, c); else g.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex([].concat(...idx));
  let at = 0;
  idx.forEach((list, k) => { if (list.length) geo.addGroup(at, list.length, k); at += list.length; });
  geo.computeVertexNormals();
  // light the panel as if the wheel arch had not been cut out of it, so there is no dark seam beside the wheel
  if (shade) geo.setAttribute('normal', grid(shade, null, flip).getAttribute('normal'));
  return geo;
}
const box = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
function rod(a, b, r, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), mat);
  m.position.copy(A).addScaledVector(d, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
// a rounded slab, for wings, mirrors and the like
function slab(w, t, d, mat, y, z, tilt = 0, x = 0) {
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2, 0); shape.quadraticCurveTo(-d / 2 + d * .1, t, 0, t * .9);
  shape.quadraticCurveTo(d * .35, t * .65, d / 2, t * .15); shape.lineTo(d / 2, 0); shape.lineTo(-d / 2, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false, curveSegments: 8 });
  geo.translate(0, -t / 2, -w / 2); geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.x = tilt;
  return m;
}

// ---------- painting the details onto the paintwork ----------
function paintDecals(material, atlas, frame, brake) {
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { uAtlas: { value: atlas }, uBox: { value: new THREE.Vector4(frame.half, frame.len, frame.low, frame.noseTop) }, uMore: { value: new THREE.Vector2(frame.tailTop, frame.height) }, uBrake: brake });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vFace;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vFace = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uAtlas; uniform vec4 uBox; uniform vec2 uMore; uniform float uBrake;
varying vec3 vAt; varying vec3 vFace;
vec4 decalAt(float u, float v, vec2 corner) {
  if (u < 0.0 || u > 1.0 || v < 0.0 || v > 1.0) return vec4(0.0);
  vec2 p = corner + vec2(clamp(u, 0.002, 0.998), clamp(1.0 - v, 0.002, 0.998)) * 0.5;
  return texture2D(uAtlas, vec2(p.x, 1.0 - p.y));
}
vec4 over(vec4 base, vec4 top) { return vec4(mix(base.rgb, top.rgb, top.a), max(base.a, top.a)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 n = normalize(vFace);
float half_ = uBox.x, len = uBox.y, low = uBox.z;
float f = 0.5 - vAt.z / len;
vec4 dec = vec4(0.0);
if (abs(n.x) > 0.42) dec = over(dec, decalAt(f, vAt.y / uMore.y, vec2(0.5, 0.5)));
if (n.y > 0.45) dec = over(dec, decalAt(vAt.x / half_ * 0.5 + 0.5, f, vec2(0.0, 0.5)));
if (n.z > 0.2 && f < 0.2) dec = over(dec, decalAt(vAt.x / half_ * 0.5 + 0.5, (vAt.y - low) / (uBox.w - low), vec2(0.0, 0.0)));
if (n.z < -0.2 && f > 0.8) dec = over(dec, decalAt(-vAt.x / half_ * 0.5 + 0.5, (vAt.y - low) / (uMore.x - low), vec2(0.5, 0.0)));
diffuseColor.rgb = mix(diffuseColor.rgb, dec.rgb, dec.a);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.28, dec.a);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.15, dec.a);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (dec.a > 0.5 && dec.r > 0.2 && dec.g < 0.06 && dec.b < 0.08) totalEmissiveRadiance += dec.rgb * uBrake;
if (dec.a > 0.5 && dec.b > 0.75 && dec.r > 0.6) totalEmissiveRadiance += dec.rgb * 0.16;`);
  };
  material.customProgramCacheKey = () => 'pw-decal';
}

// ---------- the car ----------
export function buildBody(s, mats, root, chassis, wheels, addWheel) {
  const def = P[s.p] || P.sedS;
  const [p0, p1, p2, p3, p4, roofF, fo, cReach, sharpP] = def;
  const L = s.len, H = s.h, half = s.wid / 2, front = L / 2, rear = -L / 2;
  const Z = f => front - f * L, F = z => (front - z) / L;
  const sharp = !!(sharpP || s.sharp);
  const open = OPEN.has(s.p) || s.open;
  const r = s.r, arch = r + .055;
  const over = Math.max(.5, L - s.wb);
  const axF = front - over * fo, axR = axF - s.wb, axles = [axF, axR];
  const ground = s.g;

  // height of the lower bodywork and its half width, anywhere along the car
  const [cowlF, rs, re, rbF] = roofF;
  const topPts = [[p0[0], Math.max(p0[1], .4)], p1, p2, [Math.max(p3[0], p2[0] + .1), p3[1]], p4].map(([f, y]) => [f, y * H]);
  const topLine = curve(topPts, sharp);
  const need = 2 * r + .05;                       // room over the tyre
  // the top of the sides: one clean line that clears both wheels, with no humps or dips along it
  const N = 240, ys = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N, t = topLine(f);
    ys.push(axles.some(a => Math.abs(Z(f) - a) < arch * .5) ? Math.max(t, need) : t);
  }
  const hull = [];
  for (let i = 0; i <= N; i++) {
    while (hull.length > 1) {
      const a = hull[hull.length - 2], c = hull[hull.length - 1];
      if ((c - a) * (ys[i] - ys[a]) - (ys[c] - ys[a]) * (i - a) >= 0) hull.pop(); else break;
    }
    hull.push(i);
  }
  let line = [], k_ = 0;
  for (let i = 0; i <= N; i++) {
    while (hull[k_ + 1] < i) k_++;
    const a = hull[k_], c = hull[k_ + 1] ?? a;
    line.push(c === a ? ys[a] : ys[a] + (ys[c] - ys[a]) * (i - a) / (c - a));
  }
  for (let pass = 0; pass < (sharp ? 4 : 30); pass++) line = line.map((v, i) => (line[Math.max(0, i - 1)] + 2 * v + line[Math.min(N, i + 1)]) / 4);
  const fender = f => { const x = clamp(f, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)); return mix(line[i], line[i + 1], x - i); };
  const drop = s.p === 'p911' || s.p === 'midS' || s.p === 'proto' ? .09 : .025;
  const bonnet = f => Math.max(topLine(f), fender(f) - drop);
  const corner = sharp ? .075 : .17;
  const round = x => Math.sqrt(1 - Math.pow(1 - clamp(x, 0, 1), 2));
  const robin = s.type === 'robin';
  const noseW = robin ? .34 : s.nw ?? (sharp ? .88 : s.p === 'beetle' || s.p === 'cv2' ? .5 : .78), tailW = s.tw ?? (sharp ? .93 : s.p === 'beetle' || s.p === 'cv2' ? .62 : .86);
  const widthAt = f => {
    let w = 1;
    if (f < corner) w = noseW + (1 - noseW) * round(f / corner);
    if (robin && f < .3) w = noseW + (1 - noseW) * smooth(0, .3, f);
    if (f > 1 - corner) w = Math.min(w, tailW + (1 - tailW) * round((1 - f) / corner));
    // coke-bottle waist on cars with engine intakes or wide hips
    if (s.waist) w *= 1 - .07 * Math.exp(-Math.pow((f - .55) / .13, 2));
    if (s.flare) w *= 1 + .05 * Math.max(...axles.map(a => Math.exp(-Math.pow(Math.abs(Z(f) - a) / (arch * 1.25), 4))));
    return half * w / (s.flare ? 1.05 : 1);
  };
  const sill = f => {
    const lift = sharp ? .05 : .11;
    return ground + lift * (1 - smooth(0, .11, f)) + (lift + .03) * smooth(.9, 1, f);
  };
  const bottom = f => {
    let y = sill(f);
    for (const a of axles) {
      if (robin && a === axF) continue;
      const d = Math.abs(Z(f) - a);
      if (d < arch) y = Math.max(y, r + Math.sqrt(arch * arch - d * d));
    }
    return y;
  };

  // stations along the car, closer together at the ends and arches
  const fs = new Set([0, 1, p1[0], p2[0], p3[0], cowlF, rs, re, rbF]);
  for (let i = 0; i <= 150; i++) fs.add(i / 150);
  for (let i = 1; i < 12; i++) { fs.add(i / 320); fs.add(1 - i / 320); }
  for (const a of axles) for (const k of [-1, 1]) for (const e of [0, .012]) fs.add(clamp(F(a + k * (arch - e)), 0, 1));
  const F_ = [...fs].filter(v => v >= 0 && v <= 1).sort((a, b) => a - b);

  const tumble = s.tumble ?? (sharp ? .82 : s.p === 'suvB' || s.p === 'suvR' || s.p === 'mini' ? .86 : s.p === 'midS' || s.p === 'proto' || s.p === 'wedge' ? .6 : .73);
  const crown = s.crown ?? (sharp ? .018 : s.p === 'beetle' || s.p === 'cv2' ? .09 : .042);

  // cross-section of the lower body: three strips each side, plus the top
  const lower = [], shoulder = [], deck = [], floor = [], whole = [];
  for (const f of F_) {
    const z = Z(f), w = widthAt(f), yf = fender(f), yc = bonnet(f), yb = Math.min(bottom(f), yf - .055);
    const ysh = Math.max(yf - (sharp ? .045 : .085), yb + .045);
    const ylow = Math.min(yb + .075, mix(yb, ysh, .45));
    const ymid = mix(ylow, ysh, .52);
    const bodyIn = sharp ? .985 : .975;
    const y0 = Math.min(sill(f), yf - .055), s0 = Math.max(yf - (sharp ? .045 : .085), y0 + .045), l0 = Math.min(y0 + .075, mix(y0, s0, .45));
    whole.push([[w * .94, y0, z], [w * .985, l0, z], [w, mix(l0, s0, .52), z], [w * bodyIn, s0, z]]);
    lower.push([[w * .94, yb, z], [w * .985, ylow, z], [w, ymid, z], [w * bodyIn, ysh, z]]);
    shoulder.push([[w * bodyIn, ysh, z], [w * (sharp ? .965 : .945), mix(ysh, yf, .62), z], [w * (sharp ? .915 : .87), yf, z]]);
    const e = sharp ? .915 : .87, top = [];
    for (let j = 0; j <= 16; j++) {
      const k = 1 - j / 8, a = Math.abs(k);           // k: +1 right edge, -1 left edge
      const y = a > .55 ? mix(yc + crown * .55, yf, smooth(.55, 1, a)) : yc + crown * (1 - Math.pow(a / .55, 2) * .45);
      top.push([w * e * k, y, z]);
    }
    deck.push(top);
    floor.push([[w * .94, yb, z], [w * .6, Math.min(sill(f), yb), z], [0, sill(f), z], [-w * .6, Math.min(sill(f), yb), z], [-w * .94, yb, z]]);
  }

  // cabin outline
  const beltAt = f => bonnet(f);
  const cRear = Math.max(rbF, re + .012);
  const roofY = H - crown * .4;
  let roofPts = [[cowlF, beltAt(cowlF)], [mix(cowlF, rs, .5), mix(beltAt(cowlF), roofY, .57)], [rs, roofY - .028], [mix(rs, re, .5), roofY], [re, roofY - .035], [cRear, beltAt(cRear) + .008]];
  if (s.p === 'beetle' || s.p === 'p911' || s.p === 'cv2') roofPts.splice(5, 0, [mix(re, cRear, .5), mix(beltAt(cRear), roofY, s.p === 'p911' ? .55 : .68)]);
  if (sharp) { roofPts = [[cowlF, beltAt(cowlF)], [rs, roofY - .015], [mix(rs, re, .5), roofY], [re, roofY - .02], [cRear, beltAt(cRear) + .008]]; }
  const roofLine = curve(roofPts, sharp);
  const span = cRear - cowlF;
  const cabFs = new Set([cowlF, rs, re, cRear]);
  for (let i = 0; i <= 120; i++) cabFs.add(cowlF + span * i / 120);
  const CF = [...cabFs].sort((a, b) => a - b);
  const hasB = !open && (re - rs > .1);
  const threeDoor = s.doors === 2 && s.p.startsWith('hat');          // one long door, then a short rear window
  const bPillar = s.bp ?? (s.doors2 ? mix(rs, re, .82) : mix(rs, re, threeDoor ? .64 : re - rs > .3 ? .38 : .5));
  const longCabin = re - rs > .33;
  const cEnd = mix(cRear, re, s.p.startsWith('hat') ? Math.min(.75, cReach + .2) : cReach);              // where the side windows stop
  const sideEnd = s.p === 'hatA' ? re - .035 : cEnd;                 // those old hatches had a fat rear pillar
  const cabin = { side: [[], []], roof: [] };
  for (const f of CF) {
    const z = Z(f), w = widthAt(f), belt = beltAt(f) - .012, roof = Math.max(roofLine(f), belt + .014);
    const base = w * (sharp ? .9 : .865);
    const rise = clamp((roof - belt) / Math.max(.1, H - belt), 0, 1);
    const top = base * (1 - (1 - tumble) * rise);
    const ya = Math.max(belt + .004, roof - .07), yw = Math.min(belt + .035, ya);
    for (const [k, side] of [[1, 0], [-1, 1]]) cabin.side[side].push([[k * base, belt - .02, z], [k * mix(base, top, .04), yw, z], [k * mix(base, top, .55), mix(yw, ya, .55), z], [k * top, ya, z], [k * top * .945, Math.max(ya, roof - .022), z]]);
    const across = [];
    for (let j = 0; j <= 14; j++) {
      const k = 1 - j / 7, a = Math.abs(k);
      across.push([top * .945 * k, Math.max(ya, roof - .022) + (1 - a * a) * .034, z]);
    }
    cabin.roof.push(across);
  }

  // decals
  const at = f => fender(f);
  const frame = { half, len: L, low: ground, noseTop: Math.max(at(.07), ground + .3), tailTop: Math.max(at(.985), ground + .4), height: H };
  const atlas = new THREE.CanvasTexture(drawDecals(s, frame, { F, axF, axR, arch, r, rs, re, cowlF, bPillar, cRear, fender, bonnet, open }));
  atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 8;
  mats.atlas = atlas; chassis.userData.frame = frame;
  const brake = { value: .5 };
  paintDecals(mats.paint, atlas, frame, brake);

  const list = [mats.paint, mats.glass, mats.trim, mats.white];
  const add = geo => { const m = new THREE.Mesh(geo, list); m.onBeforeRender = () => { brake.value = .25 + mats.tail.emissiveIntensity * .8; }; chassis.add(m); return m; };
  const mirror = rows => rows.map(row => row.map(([x, y, z]) => [-x, y, z]));
  add(grid(lower, null, false, 4, whole)); add(grid(mirror(lower), null, true, 4, mirror(whole)));
  add(grid(shoulder)); add(grid(mirror(shoulder), null, true));
  add(grid(deck));
  add(grid(floor, () => 2));
  // close the nose and tail with flat faces
  for (const [i, dir] of [[0, 1], [F_.length - 1, -1]]) {
    const ring = [...floor[i].slice().reverse(), ...lower[i].slice(1), ...shoulder[i].slice(1), ...deck[i].slice(1, -1), ...mirror([shoulder[i]])[0].slice().reverse(), ...mirror([lower[i]])[0].slice(1).reverse()];
    const pos = [], cy = ring.reduce((a, p) => a + p[1], 0) / ring.length, z = ring[0][2], bulge = sharp ? .012 : .045;
    const inner = ring.map(([x, y]) => [x * .72, cy + (y - cy) * .72, z + dir * bulge * .8]);
    const mid = [0, cy, z + dir * bulge];
    for (let j = 0; j < ring.length; j++) {
      const k = (j + 1) % ring.length;
      let tri = [[ring[j], ring[k], inner[j]], [ring[k], inner[k], inner[j]], [inner[j], inner[k], mid]];
      for (const t of tri) {
        const [a, b, c] = t, nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        pos.push(...(nz * dir >= 0 ? [...a, ...b, ...c] : [...a, ...c, ...b]));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const nrm = [];
    for (let j = 0; j < pos.length; j += 3) {
      const v = new THREE.Vector3(pos[j] / half * .35, (pos[j + 1] - cy) / H * .5, dir).normalize();
      nrm.push(v.x, v.y, v.z);
    }
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.addGroup(0, pos.length / 3, 0);
    add(g);
  }

  if (!open) {
    const inSide = f => f > cowlF + .025 && f < sideEnd;
    const sideGroup = (i, j) => {
      const f = (CF[i] + CF[i + 1]) / 2;
      if (j === 0 || j === 3) return 0;
      if (s.blind && f > rs + (re - rs) * .5) return 0;             // vans
      if (!inSide(f)) return 0;
      if (hasB && Math.abs(f - bPillar) < .012) return 2;
      if (longCabin && !s.blind && !s.p.startsWith('hat') && Math.abs(f - mix(bPillar, re, .66)) < .011) return 2;
      return 1;
    };
    add(grid(cabin.side[0], sideGroup));
    add(grid(cabin.side[1], sideGroup, true));
    add(grid(cabin.roof, (i, j) => {
      const f = (CF[i] + CF[i + 1]) / 2, edge = j === 0 || j === 13;
      const screen = f > cowlF + .008 && f < rs - .006, back = f > re + .012 && f < cRear - .008 && !s.blind && !s.noRearGlass;
      if ((screen || back) && !edge) return 1;
      return s.contrast && f > rs - .02 ? 3 : 0;
    }));
  } else {
    // windscreen and its frame, cockpit, seats
    const zb = Z(cowlF), zt = Z(rs), yb = beltAt(cowlF), yt = s.flat ? H : H - .02, w = widthAt(cowlF) * .8;
    const rows = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, row = [];
      for (let j = 0; j <= 16; j++) { const k = j / 8 - 1; row.push([k * w * (1 - .12 * t), yb + (yt - yb) * t - k * k * .012, zb + (s.flat ? -.05 : zt - zb) * t - k * k * .1]); }
      rows.push(row);
    }
    if (!s.noScreen) {
      add(grid(rows, () => 1));
      const top = rows[8];
      for (const x of [0, 16]) chassis.add(rod(rows[0][x], top[x], .028, mats.trim));
      for (let j = 0; j < 16; j += 2) chassis.add(rod(top[j], top[j + 2], .022, mats.trim));
    }
    const seatZ = Z(Math.min(rs + .09, .64)), yd = beltAt(F(seatZ));
    const tub = [];
    for (let i = 0; i <= 12; i++) {
      const f = mix(cowlF + .03, Math.min(rs + .17, .72), i / 12), z = Z(f), row = [];
      for (let j = 0; j <= 8; j++) { const k = j / 4 - 1; row.push([k * widthAt(f) * .7, beltAt(f) + crown * (1 - k * k * .5) + .008, z]); }
      tub.push(row);
    }
    add(grid(tub, () => 2));
    for (const x of [-.34, .34]) chassis.add(slab(.36, .34, .2, mats.trim, yd + .13, seatZ - .06, .15, x), box(.22, .13, .11, mats.trim, x, yd + .34, seatZ - .14));
    for (const x of [-.34, .34]) chassis.add(slab(.36, .12, .6, mats.paint, yd + .08, seatZ - .48, -.12, x));
  }

  // mirrors
  const mf = cowlF + .035, mz = Z(mf), mw = widthAt(mf);
  for (const x of [-1, 1]) {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), s.contrast ? mats.white : mats.paint);
    shell.scale.set(.1, .062, .075); shell.position.set(x * (mw + .075), beltAt(mf) + .095, mz);
    chassis.add(shell, rod([x * mw * .9, beltAt(mf) + .02, mz + .02], [x * (mw + .05), beltAt(mf) + .08, mz], .02, mats.trim));
  }
  // wheel wells
  for (const a of axles) {
    if (robin && a === axF) continue;
    const well = new THREE.Mesh(new THREE.CylinderGeometry(arch, arch, widthAt(F(a)) * 1.66, 28, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), mats.trim);
    well.position.set(0, r, a); chassis.add(well);
    if (s.clad) for (const x of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(arch + .025, .045, 8, 32, Math.PI).rotateY(Math.PI / 2), s.clad === 'paint' ? mats.paint : mats.trim);
      rim.position.set(x * (widthAt(F(a)) * .99), r, a); chassis.add(rim);
    }
  }

  // exhausts
  const pipe = (x, y, rad) => {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, .2, 18, 1, true).rotateX(Math.PI / 2), mats.chrome);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(rad * .9, 18).rotateY(Math.PI), mats.trim);
    tube.position.set(x, y, rear + .045); hole.position.set(x, y, rear - .048); chassis.add(tube, hole);
  };
  const py = ground + .2, wt = widthAt(1);
  if (s.pipes === 1) pipe(wt * .55, py, .048);
  if (s.pipes === 2) { pipe(wt * .58, py, .055); pipe(-wt * .58, py, .055); }
  if (s.pipes === 4) for (const x of [-1, 1]) { pipe(x * wt * .66, py, .048); pipe(x * wt * .48, py, .048); }
  if (s.pipes === 'c') for (const x of [-.11, .11]) pipe(x, ground + .34, .075);

  // spoilers and wings
  const deckY = f => bonnet(f) + crown;
  const w = s.wing;
  if (w === 'lip') chassis.add(slab(wt * 1.72, .05, .13, mats.paint, deckY(.975) + .012, Z(.975), .2));
  if (w === 'duck') chassis.add(slab(wt * 1.78, .085, .3, mats.paint, deckY(.95) + .025, Z(.95), .3));
  if (w === 'whale') { chassis.add(slab(wt * 1.55, .06, .48, mats.trim, deckY(.9) + .12, Z(.9), .12), slab(wt * 1.45, .1, .36, mats.paint, deckY(.9) + .05, Z(.9), .06)); }
  if (w === 'gt') {
    const y = deckY(.93) + .3, z = Z(.95);
    chassis.add(slab(half * 1.72, .05, .3, mats.trim, y, z, .14));
    for (const x of [-1, 1]) chassis.add(rod([x * half * .42, deckY(.92) - .06, Z(.91)], [x * half * .42, y, z], .028, mats.trim), box(.022, .15, .36, mats.trim, x * half * .865, y, z));
  }
  if (w === 'big') {
    const y = deckY(.945) + .19, z = Z(.95);
    chassis.add(slab(wt * 1.8, .055, .28, mats.paint, y, z, .14));
    for (const x of [-1, 1]) chassis.add(slab(.09, .23, .24, mats.paint, y - .11, z + .03, 0, x * wt * .7));
  }
  if (w === 'loop' || w === 'f40' || w === 'f50') {
    const y = deckY(.95) + (w === 'loop' ? .17 : .27), z = Z(.945);
    const rows = [];
    for (let i = 0; i <= 14; i++) {
      const k = i / 7 - 1, arc = w === 'f50' ? .07 * (1 - k * k) : .015 * (1 - k * k), x = k * wt * 1.0;
      rows.push([[x, y + arc - .035, z - .17 + k * k * .03], [x, y + arc + .02, z - .12 + k * k * .04], [x, y + arc - .01, z + .15 + k * k * .06], [x, y + arc - .035, z - .17 + k * k * .03]]);
    }
    add(grid(rows));
    for (const x of [-1, 1]) {
      const foot = deckY(.9) - .1, side = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        side.push([[x * wt * .995, mix(foot, y, t), Z(w === 'f50' ? .84 + .09 * t : .9 + .04 * t)], [x * wt * .995, mix(foot, y, t), Z(.99)]]);
      }
      add(grid(side)); add(grid(side.map(row => row.map(([px, py2, pz]) => [px - x * .05, py2, pz])), null, true));
    }
  }
  if (s.roofWing && !open) chassis.add(slab(widthAt(re) * 1.3, .035, .22, mats.paint, roofLine(re) + .026, Z(re + .014), .08));
  if (s.fin) chassis.add(slab(.04, .2, L * .22, mats.paint, roofLine(re) - .02, Z(re + .08), -.12));
  if (s.spare) {
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r * .93, r * .93, .2, 28).rotateX(Math.PI / 2), mats.rubber);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * .52, r * .52, .22, 20).rotateX(Math.PI / 2), mats.rim);
    tyre.position.set(0, fender(.99) - .14, rear - .1); hub.position.copy(tyre.position); chassis.add(tyre, hub);
  }
  if (s.rails && !open) for (const x of [-1, 1]) chassis.add(rod([x * half * .68 * tumble, H + .06, Z(rs + .04)], [x * half * .68 * tumble, H + .05, Z(re - .02)], .022, mats.trim));

  // wheels
  const tw = r > .38 ? .31 : L < 3.5 ? .2 : .27;
  if (robin) addWheel(root, wheels, mats, 0, r, axF, true, s.rim, .2);
  else for (const x of [-1, 1]) addWheel(root, wheels, mats, x * (widthAt(F(axF)) - tw / 2 - .01), r, axF, true, s.rim, tw);
  for (const x of [-1, 1]) addWheel(root, wheels, mats, x * (widthAt(F(axR)) - tw / 2 - .005), r, axR, false, s.rim, s.fat ? tw + .06 : tw);
}
