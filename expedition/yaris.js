// A die-cast casting of the 2007-11 three-door Toyota Yaris. One smooth skin lofted from measured
// side, plan and section lines; glass, lamps, trim and shut lines are cut to match. No badges.
import * as THREE from '/vendor/three.module.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function spline(pts) {                                   // monotone cubic through [x, y], x rising
  const n = pts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return v => {
    if (v <= pts[0][0]) return pts[0][1];
    if (v >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (v > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (v - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return pts[i][1] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + pts[i + 1][1] * (-2 * t3 + 3 * t2) + m[i + 1] * h * (t3 - t2);
  };
}

const L = 3.75, FRONT = L / 2, REAR = -L / 2, AXF = 1.13, AXR = -1.33, R = .31, ARCH = .375;
const beltY = spline([[REAR, 1.02], [-1.78, 1.10], [-1.45, 1.13], [-.6, 1.06], [.3, 1.01], [1.02, .985], [1.35, .915], [1.62, .82], [1.8, .71], [FRONT, .58]]);
const roofY = spline([[REAR, 1.02], [-1.80, 1.12], [-1.68, 1.36], [-1.45, 1.47], [-.9, 1.54], [-.35, 1.545], [.02, 1.515], [.35, 1.42], [.7, 1.23], [1.06, .97], [FRONT, .5]]);
const halfW = spline([[REAR, .66], [-1.82, .75], [-1.68, .805], [-1.3, .848], [-.5, .84], [.6, .842], [1.15, .845], [1.5, .815], [1.72, .745], [1.83, .66], [FRONT, .56]]);
const sillY = spline([[REAR, .42], [-1.75, .32], [-1.3, .25], [1.2, .23], [1.72, .24], [FRONT, .31]]);

function section(z) {                                    // half section, bottom centre to top centre
  const w = halfW(z), belt = beltY(z), roof = Math.max(roofY(z), belt), c = smooth(.02, .22, roof - belt);
  let yb = sillY(z);
  for (const a of [AXF, AXR]) { const d = Math.abs(z - a); if (d < ARCH) yb = Math.max(yb, R + Math.sqrt(ARCH * ARCH - d * d)); }
  const up = y => Math.max(y, yb);
  const flare = 1 + .022 * Math.max(...[AXF, AXR].map(a => Math.exp(-(((Math.abs(z - a) - ARCH) / .13) ** 2))));
  const tum = 1 - .25 * clamp((roof - belt) / .5, 0, 1);
  const p = [[0, yb], [w * .7, yb], [w * .93, up(yb + .012)], [w * .975 * flare, up(yb + .1)], [w * flare, up(.64)], [w * .99, up(belt - .12)], [w * .955, up(belt - .012)]];
  const cab = [[w * .905, belt + .028], [w * mix(.89, tum, .6), mix(belt, roof, .62)], [w * tum * .93, roof - .04], [w * .42, roof + .012], [0, roof + .022]];
  const lid = [[w * .885, belt + .018], [w * .7, belt + .026], [w * .5, belt + .045], [w * .26, belt + .052], [0, belt + .058]];
  for (let i = 0; i < 5; i++) p.push([mix(lid[i][0], cab[i][0], c), up(mix(lid[i][1], cab[i][1], c))]);
  return p;
}
const SUB = 9;
function ring(z) {                                       // catmull-rom through the section, mirrored into a full loop
  const p = section(z), half = [];
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < SUB; k++) {
    const t = k / SUB, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - 3 * c[j] + d[j] - a[j]) * t * t * t);
    half.push([Math.max(0, h(0)), h(1)]);
  }
  half.push(p[p.length - 1].slice());
  return half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
}

function skin() {
  const zs = [];
  for (let z = REAR; z < FRONT; z += [AXF, AXR].some(a => Math.abs(Math.abs(z - a) - ARCH) < .06) ? .004 : .016) zs.push(z);
  zs.push(FRONT);
  const rings = [];
  const cap = (z, dir, depth) => { const r = ring(z), cy = r.reduce((s, q) => s + q[1], 0) / r.length, out = [];
    for (let k = 1; k <= 12; k++) { const t = k / 12, s = Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.6))); out.push(r.map(([x, y]) => [x * s, cy + (y - cy) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 3.2))), z + dir * depth * (1 - Math.pow(1 - t, 2))])); }
    return out; };
  cap(REAR, -1, .055).reverse().forEach(r => rings.push(r));
  for (const z of zs) rings.push(ring(z).map(([x, y]) => [x, y, z]));
  cap(FRONT, 1, .085).forEach(r => rings.push(r));
  const M = rings[0].length, pos = [], idx = [];
  for (const r of rings) for (const q of r) pos.push(q[0], q[1], q[2]);
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ---------- the four drawings: side (z,y), top (x,z), front (x,y), rear (x,y) ----------
const VIEWS = {
  side:  { q: [0, 0], u: [-2, 2], v: [0, 1.75] },
  top:   { q: [1, 0], u: [-.95, .95], v: [-2, 2] },
  front: { q: [0, 1], u: [-.95, .95], v: [0, 1.75] },
  rear:  { q: [1, 1], u: [-.95, .95], v: [0, 1.75] }
};
const both = poly => [poly, poly.map(([x, y]) => [-x, y])];
const GLASS = {
  side: [[[.86, 1.07], [.52, 1.27], [.24, 1.40], [-.12, 1.445], [-.50, 1.45], [-.50, 1.115]], [[-.66, 1.125], [-.66, 1.45], [-1.04, 1.43], [-1.34, 1.36], [-1.20, 1.165]]],
  top: [[[-.70, .94], [-.42, 1.025], [0, 1.055], [.42, 1.025], [.70, .94], [.565, .18], [.32, .215], [0, .23], [-.32, .215], [-.565, .18]]],
  front: [], rear: [[[-.55, 1.16], [.55, 1.16], [.50, 1.38], [.42, 1.42], [-.42, 1.42], [-.50, 1.38]]]
};
const HEAD = [[.34, .70], [.45, .775], [.62, .815], [.76, .835], [.755, .755], [.66, .675], [.48, .655], [.36, .665]];
const TAIL = [[.565, .94], [.72, .93], [.705, 1.12], [.665, 1.36], [.585, 1.39], [.56, 1.16]];
const LAMPS = {
  head: { front: both(HEAD), side: [[[1.50, .84], [1.80, .735], [1.80, .665], [1.66, .675]]] },
  tail: { rear: both(TAIL), side: [[[-1.62, .95], [-1.83, .95], [-1.82, 1.20], [-1.72, 1.36], [-1.64, 1.36], [-1.67, 1.15]]] }
};

function atlas() {
  const S = 2048, T = S / 2, col = document.createElement('canvas'), prop = document.createElement('canvas');
  col.width = col.height = prop.width = prop.height = S;
  const a = col.getContext('2d'), p = prop.getContext('2d');
  p.fillStyle = 'rgb(0,0,0)'; p.fillRect(0, 0, S, S);        // prop: r = shiny metal, g = matt, b = groove depth
  const view = name => {
    const V = VIEWS[name], sx = T / (V.u[1] - V.u[0]), sy = T / (V.v[1] - V.v[0]);
    const X = u => V.q[0] * T + (u - V.u[0]) * sx, Y = v => V.q[1] * T + T - (v - V.v[0]) * sy;
    const path = (g, pts, close = true) => { g.beginPath(); pts.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](X(u), Y(v))); if (close) g.closePath(); };
    return {
      fill(pts, colour, prop_ = 'rgb(0,0,0)') { path(a, pts); a.fillStyle = colour; a.fill(); path(p, pts); p.fillStyle = prop_; p.fill(); },
      edge(pts, colour, w, prop_ = 'rgb(0,200,0)', close = true) { for (const [g, style] of [[a, colour], [p, prop_]]) { path(g, pts, close); g.strokeStyle = style; g.lineWidth = w * sx; g.lineJoin = g.lineCap = 'round'; g.stroke(); } },
      gap(pts, close = false, w = .011) {                     // a moulded shut line: dark, recessed
        a.save(); path(a, pts, close); a.strokeStyle = 'rgba(12,4,4,.72)'; a.lineWidth = w * sx; a.lineJoin = 'round'; a.stroke(); a.restore();
        p.save(); p.globalCompositeOperation = 'lighter'; p.filter = 'blur(1.5px)'; path(p, pts, close); p.strokeStyle = 'rgb(0,0,255)'; p.lineWidth = w * sx * 1.5; p.stroke(); p.restore();
      },
      dot(u, v, ru, rv, colour, prop_ = 'rgb(0,0,0)') { for (const [g, style] of [[a, colour], [p, prop_]]) { g.beginPath(); g.ellipse(X(u), Y(v), ru * sx, rv * sy, 0, 0, 7); g.fillStyle = style; g.fill(); } },
      text(s, u, v, h, colour, flip) { a.save(); a.translate(X(u), Y(v)); if (flip) a.scale(-1, 1); a.fillStyle = colour; a.font = `700 ${h * sy}px "Barlow Condensed", Arial Narrow, sans-serif`; a.textAlign = 'center'; a.textBaseline = 'middle'; a.fillText(s, 0, 0); a.restore(); }
    };
  };
  const GLASSC = '#0c1216', TRIM = '#141416', MATT = 'rgb(0,210,0)', SHINE = 'rgb(255,0,0)';
  const s = view('side'), t = view('top'), f = view('front'), r = view('rear');
  for (const [name, list] of Object.entries(GLASS)) for (const g of list) { const v = view(name); v.fill(g, GLASSC); v.edge(g, TRIM, name === 'top' ? .045 : .034); }
  // flanks
  s.fill([[-.66, 1.11], [-.50, 1.11], [-.50, 1.455], [-.66, 1.455]], TRIM, 'rgb(0,60,0)');     // B pillar
  s.fill([[-.93, .2], [.73, .2], [.73, .3], [-.93, .3]], TRIM, MATT);                           // sill
  s.gap([[.96, 1.01], [.86, .80], [.76, .42], [.70, .34], [-.50, .34], [-.60, .42], [-.63, .75], [-.58, 1.09]]);   // door
  s.gap([[-.58, 1.09], [-.54, 1.46], [-.1, 1.465], [.2, 1.41], [.6, 1.25], [.96, 1.01]]);
  s.gap([[1.56, .31], [1.53, .52], [1.62, .66], [1.80, .665]]);                                  // front bumper
  s.gap([[-1.66, .34], [-1.66, .70], [-1.84, .72]]);                                              // rear bumper
  s.gap([[-1.38, 1.03], [-1.38, .90], [-1.56, .90], [-1.56, 1.03]], true, .008);                  // filler flap
  s.gap([[.97, 1.02], [1.3, .955], [1.62, .855]]);                                                // wing to bonnet
  s.edge([[-.95, .50], [.75, .50]], 'rgba(255,255,255,.10)', .016, 'rgb(0,0,0)', false);          // crease
  s.dot(1.0, .80, .035, .018, '#d9862b', 'rgb(120,0,0)');                                          // side repeater
  // bonnet
  t.gap([[-.70, 1.07], [-.66, 1.36], [-.55, 1.66], [-.36, 1.80], [.36, 1.80], [.55, 1.66], [.66, 1.36], [.70, 1.07]]);
  t.gap([[-.60, 1.07], [0, 1.095], [.60, 1.07]]);
  for (const k of [-1, 1]) t.edge([[k * .30, 1.18], [k * .25, 1.72]], 'rgba(255,255,255,.09)', .014, 'rgb(0,0,0)', false);
  t.gap([[-.56, -1.70], [.56, -1.70]]);
  // nose
  f.fill([[-.27, .715], [.27, .715], [.20, .615], [-.20, .615]], TRIM, MATT);
  for (const y of [.645, .68]) f.edge([[-.22, y], [.22, y]], '#3a3c40', .012, 'rgb(150,0,0)', false);
  f.edge([[-.27, .715], [.27, .715]], '#cfd3d8', .022, SHINE, false);
  f.fill([[-.50, .46], [.50, .46], [.40, .29], [-.40, .29]], TRIM, MATT);
  for (const y of [.34, .395]) f.edge([[-.42, y], [.42, y]], '#35373a', .014, MATT, false);
  for (const k of [-1, 1]) { f.fill([[k * .55, .43], [k * .72, .45], [k * .70, .33], [k * .58, .32]], TRIM, MATT); f.dot(k * .635, .385, .042, .04, '#aeb6bd', SHINE); f.dot(k * .635, .385, .018, .017, '#e9eef2'); }
  f.fill([[-.265, .575], [.265, .575], [.265, .465], [-.265, .465]], '#e9e9e2', 'rgb(0,40,0)'); f.text('PW09 YAR', 0, .52, .085, '#141414');
  f.gap([[-.62, .62], [-.30, .60], [.30, .60], [.62, .62]]);
  // tail
  r.fill([[-.27, .865], [.27, .865], [.27, .745], [-.27, .745]], '#e8b800', 'rgb(0,40,0)'); r.text('PW09 YAR', 0, .805, .09, '#141414', true);
  r.gap([[-.55, 1.45], [-.58, 1.1], [-.53, .62], [.53, .62], [.58, 1.1], [.55, 1.45]]);
  r.edge([[-.10, .93], [.10, .93]], '#26272a', .035, MATT, false);
  r.fill([[-.80, .50], [.80, .50], [.70, .27], [-.70, .27]], TRIM, MATT);
  for (const k of [-1, 1]) r.dot(k * .52, .41, .075, .028, '#7d0a10', 'rgb(90,0,0)');
  // lamps: silvered bowls with their inner parts, seen through the clear insert
  for (const [name, list] of Object.entries(LAMPS.head)) { const v = view(name); for (const g of list) { v.fill(g, '#c9ced4', SHINE); v.edge(g, '#101012', .02, MATT); }
    if (name === 'front') for (const k of [-1, 1]) { v.dot(k * .60, .745, .068, .062, '#1b1e22', 'rgb(160,0,0)'); v.dot(k * .60, .745, .045, .042, '#dfe8f2', SHINE); v.dot(k * .46, .71, .034, .032, '#f2f5f8', SHINE); v.dot(k * .72, .80, .026, .024, '#d98a2b', 'rgb(200,0,0)'); } }
  for (const [name, list] of Object.entries(LAMPS.tail)) { const v = view(name); for (const g of list) { v.fill(g, '#c4111c', 'rgb(120,0,0)'); v.edge(g, '#1a0406', .014, MATT); }
    if (name === 'rear') for (const k of [-1, 1]) { v.fill([[k * .575, 1.06], [k * .70, 1.06], [k * .695, 1.135], [k * .575, 1.135]], '#e9e4e0', SHINE); v.dot(k * .635, 1.24, .038, .045, '#b51822', 'rgb(210,0,0)'); v.dot(k * .642, 1.0, .042, .035, '#b51822', 'rgb(210,0,0)'); } }
  const tex = (c, srgb) => { const x = new THREE.CanvasTexture(c); x.anisotropy = 8; if (srgb) x.colorSpace = THREE.SRGBColorSpace; return x; };
  return { colour: tex(col, true), prop: tex(prop, false) };
}

// which drawing a point on the skin belongs to; the shader below uses the same rule
const viewOf = (p, n) => n.z > .5 && p.z > 1.3 ? 'front' : n.z < -.5 && p.z < -1.3 ? 'rear' : Math.abs(n.x) > .55 ? 'side' : 'top';
const uvIn = (view, p) => view === 'side' ? [p.z, p.y] : view === 'top' ? [p.x, p.z] : [p.x, p.y];
function inside([x, y], poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; }

// triangles of the skin that fall inside a set of outlines
function cut(geo, polys) {
  const P = geo.attributes.position, N = geo.attributes.normal, idx = geo.index.array, hit = [], rest = [];
  const p = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < idx.length; i += 3) {
    p.set(0, 0, 0); n.set(0, 0, 0);
    for (let k = 0; k < 3; k++) { p.add(v.fromBufferAttribute(P, idx[i + k])); n.add(v.fromBufferAttribute(N, idx[i + k])); }
    p.divideScalar(3); n.normalize();
    const view = viewOf(p, n), on = (polys[view] || []).some(poly => inside(uvIn(view, p), poly));
    (on ? hit : rest).push(idx[i], idx[i + 1], idx[i + 2]);
  }
  return [rest, hit];
}
function lifted(geo, tris, d) {
  const g = new THREE.BufferGeometry(), P = geo.attributes.position, N = geo.attributes.normal, pos = [], nor = [];
  for (const i of tris) { pos.push(P.getX(i) + N.getX(i) * d, P.getY(i) + N.getY(i) * d, P.getZ(i) + N.getZ(i) * d); nor.push(N.getX(i), N.getY(i), N.getZ(i)); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

function paintMaterial(maps, colour) {
  const m = new THREE.MeshPhysicalMaterial({ color: colour, metalness: .3, roughness: .34, clearcoat: 1, clearcoatRoughness: .07, specularIntensity: 1, envMapIntensity: 1.0 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uCol = { value: maps.colour }; sh.uniforms.uProp = { value: maps.prop };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vOn = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uCol, uProp; varying vec3 vAt; varying vec3 vOn;
float yh(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9898,78.233,37.719)))*43758.5453); }
float yn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(yh(i),yh(i+vec3(1,0,0)),f.x), mix(yh(i+vec3(0,1,0)),yh(i+vec3(1,1,0)),f.x), f.y), mix(mix(yh(i+vec3(0,0,1)),yh(i+vec3(1,0,1)),f.x), mix(yh(i+vec3(0,1,1)),yh(i+vec3(1,1,1)),f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 on = normalize(vOn);
vec2 auv;
if (on.z > 0.5 && vAt.z > 1.3) auv = vec2((vAt.x+0.95)/1.9*0.5, vAt.y/1.75*0.5);
else if (on.z < -0.5 && vAt.z < -1.3) auv = vec2(0.5+(vAt.x+0.95)/1.9*0.5, vAt.y/1.75*0.5);
else if (abs(on.x) > 0.55) auv = vec2((vAt.z+2.0)/4.0*0.5, 0.5+vAt.y/1.75*0.5);
else auv = vec2(0.5+(vAt.x+0.95)/1.9*0.5, 0.5+(vAt.z+2.0)/4.0*0.5);
vec4 dec = texture2D(uCol, auv); vec3 pr = texture2D(uProp, auv).rgb;
diffuseColor.rgb = mix(diffuseColor.rgb, dec.rgb, dec.a);
float spray = yn(vAt*7.0)*0.6 + yn(vAt*23.0)*0.4;
float dust = smoothstep(0.72, 0.28, vAt.y + (spray-0.5)*0.34) * (0.55 + 0.45*yn(vAt*61.0));
dust += smoothstep(-1.55, -1.95, vAt.z) * smoothstep(1.3, 0.5, vAt.y) * spray * 0.4;
dust = clamp(dust, 0.0, 0.75);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.23,0.14,0.075), dust);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor + (yn(vAt*40.0)-0.5)*0.08, 0.12, pr.r*dec.a); roughnessFactor = mix(roughnessFactor, 0.72, max(pr.g*dec.a, dust));')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(mix(metalnessFactor, 0.0, dec.a), 0.95, pr.r*dec.a) * (1.0-dust);')
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float h = -pr.b*0.012 + (yn(vAt*55.0)-0.5)*0.0006;
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
  vec3 grad = sign(det) * (dFdx(h)*r1 + dFdy(h)*r2); normal = normalize(abs(det)*normal - grad); }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= (1.0 - max(pr.g*dec.a, dust));');
  };
  m.customProgramCacheKey = () => 'pw-yaris';
  return m;
}

// ---------- small moulded parts ----------
export function pebble(w, h, d, r, mat, x = 0, y = 0, z = 0) {          // a box with rounded edges
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
  s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.quadraticCurveTo(a + r, -b - r, a + r, -b); s.lineTo(a + r, b); s.quadraticCurveTo(a + r, b + r, a, b + r);
  s.lineTo(-a, b + r); s.quadraticCurveTo(-a - r, b + r, -a - r, b); s.lineTo(-a - r, -b); s.quadraticCurveTo(-a - r, -b - r, -a, -b - r);
  const bevel = Math.min(r, d / 3);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - bevel * 2), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .7, bevelOffset: -bevel * .7, bevelSegments: 4, curveSegments: 6 });
  g.translate(0, 0, -(d - bevel * 2) / 2); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); return m;
}
const tube = (pts, r, mat, seg = 24) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8), mat);

function wheel(mats) {
  const spin = new THREE.Group(), W = .21;
  const prof = [[.19, -.085], [.225, -.104], [.265, -.112], [.292, -.098], [.305, -.078], [.31, -.05], [.31, .05], [.305, .078], [.292, .098], [.265, .112], [.225, .104], [.19, .085]].map(([x, y]) => new THREE.Vector2(x, y));
  const tyre = new THREE.LatheGeometry(prof, 144), P = tyre.attributes.position;
  for (let i = 0; i < P.count; i++) {                    // tread blocks and two drainage grooves
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), rad = Math.hypot(x, z), a = Math.atan2(z, x);
    if (rad > .29 && Math.abs(y) < .1) { const k = ((Math.floor((a + y * 2.2 * Math.sign(y)) / (Math.PI * 2) * 48) % 2) + 2) % 2; const cutk = k ? .012 : 0; const f = (rad - cutk) / rad; P.setX(i, x * f); P.setZ(i, z * f); }
  }
  tyre.computeVertexNormals(); tyre.rotateZ(Math.PI / 2);
  spin.add(new THREE.Mesh(tyre, mats.rubber));
  for (const side of [-1, 1]) {
    const face = new THREE.Group(); face.position.x = side * (W / 2 - .012); face.rotation.y = side * Math.PI / 2;
    face.add(new THREE.Mesh(new THREE.TorusGeometry(.245, .004, 6, 72), mats.rubber));             // sidewall rib
    face.children[0].position.z = .008;
    face.add(new THREE.Mesh(new THREE.TorusGeometry(.197, .011, 10, 56), mats.wheel));             // rim lip
    const back = new THREE.Mesh(new THREE.CircleGeometry(.19, 40), mats.shadow); back.position.z = -.03; face.add(back);
    // the pressed plastic wheel trim: a dish with eight windows
    const s = new THREE.Shape(); s.absarc(0, 0, .19, 0, Math.PI * 2);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, h = new THREE.Path(), w = .27; h.absarc(0, 0, .16, a - w, a + w, false); h.absarc(0, 0, .085, a + w * .65, a - w * .65, true); h.closePath(); s.holes.push(h); }
    const trim = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .014, bevelEnabled: true, bevelThickness: .007, bevelSize: .005, bevelSegments: 3, curveSegments: 20 }), mats.wheel); trim.position.z = -.012; face.add(trim);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(.052, 24, 12), mats.wheel); hub.scale.z = .45; hub.position.z = .01; face.add(hub);
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .03, 6), mats.trim); valve.position.set(.17, .02, .012); valve.rotation.z = Math.PI / 2; face.add(valve);
    spin.add(face);
  }
  return spin;
}

let maps_;
export function buildYaris(colour = 0x96101a) {
  const maps = maps_ || (maps_ = atlas());
  const root = new THREE.Group(), chassis = new THREE.Group(), wheels = [];
  const std = o => new THREE.MeshStandardMaterial(o);
  const mats = {
    paint: paintMaterial(maps, colour),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x16242a, metalness: 0, roughness: .03, transparent: true, opacity: .55, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: .8, ior: 1.5, depthWrite: false }),
    lens: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, transparent: true, opacity: .16, clearcoat: 1, envMapIntensity: 1.1, ior: 1.5, depthWrite: false }),
    tail: new THREE.MeshPhysicalMaterial({ color: 0xe0101c, roughness: .06, transparent: true, opacity: .5, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false, emissive: 0xff1220, emissiveIntensity: .3 }),
    trim: std({ color: 0x101012, roughness: .62 }), rubber: std({ color: 0x17161a, roughness: .88 }),
    wheel: std({ color: 0xb9bcc0, metalness: .75, roughness: .34 }), shadow: std({ color: 0x070708, roughness: .9 }),
    chrome: std({ color: 0xd8dce2, metalness: 1, roughness: .18 }), seat: std({ color: 0x2a2c33, roughness: .95 })
  };
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; chassis.add(m); return m; };

  const geo = skin();
  const [opaque, windows] = cut(geo, GLASS);
  const body = geo.clone(); body.setIndex(opaque); add(new THREE.Mesh(body, mats.paint));
  add(new THREE.Mesh(lifted(geo, windows, .001), mats.glass), false);
  add(new THREE.Mesh(lifted(geo, cut(geo, LAMPS.head)[1], .012), mats.lens), false);
  add(new THREE.Mesh(lifted(geo, cut(geo, LAMPS.tail)[1], .012), mats.tail), false);

  // inside the windows
  add(pebble(1.42, .08, 2.0, .03, mats.shadow, 0, .62, -.35), false);
  add(pebble(1.36, .13, .28, .05, mats.trim, 0, .96, .80), false);
  for (const x of [-.36, .36]) { const b = add(pebble(.46, .56, .14, .09, mats.seat, x, .96, -.30), false); b.rotation.x = -.16; add(pebble(.24, .15, .1, .05, mats.seat, x, 1.31, -.37), false); }
  add(pebble(1.2, .4, .16, .08, mats.seat, 0, .92, -1.12), false);
  const sw = new THREE.Mesh(new THREE.TorusGeometry(.17, .022, 10, 32), mats.trim); sw.position.set(.36, 1.04, .46); sw.rotation.x = -.45; add(sw, false);

  // wheel wells, so nothing shows through the arches
  for (const z of [AXF, AXR]) add(pebble(1.3, .5, .76, .1, mats.shadow, 0, .46, z), false);
  add(pebble(1.34, .13, 2.0, .05, mats.shadow, 0, .25, -.1));
  // arch lips
  for (const x of [-1, 1]) for (const z of [AXF, AXR]) { const pts = [], w = halfW(z) * .992; for (let i = 0; i <= 20; i++) { const a = -.12 + (Math.PI + .24) * i / 20; pts.push([x * w, R + Math.sin(a) * (ARCH + .004), z + Math.cos(a) * (ARCH + .004)]); } add(tube(pts, .016, mats.trim, 48)); }
  // mirrors on stalks, handles, aerial, wipers, exhaust
  for (const x of [-1, 1]) {
    add(tube([[x * .80, 1.04, .80], [x * .90, 1.07, .76]], .028, mats.trim, 4));
    const cap = add(pebble(.21, .155, .15, .065, mats.paint.userData.solid || (mats.paint.userData.solid = new THREE.MeshPhysicalMaterial({ color: colour, metalness: .3, roughness: .34, clearcoat: 1, clearcoatRoughness: .07 })), x * .955, 1.095, .75));
    cap.rotation.y = x * .12;
    add(pebble(.17, .11, .012, .045, mats.chrome, x * .955, 1.095, .672), false);
    add(pebble(.03, .045, .17, .012, mats.trim, x * (halfW(-.38) + .002), .90, -.38), false);
  }
  add(tube([[0, 1.55, -1.02], [0, 1.70, -1.13], [0, 1.86, -1.27]], .008, mats.trim, 8));
  add(pebble(.09, .05, .14, .02, mats.trim, 0, 1.56, -1.0));
  add(pebble(.42, .035, .09, .015, mats.tail, 0, 1.462, -1.66), false);
  const screenY = z => roofY(z) + .033;
  add(tube([[-.05, screenY(1.0) - .005, 1.002], [-.28, screenY(.94), .94], [-.50, screenY(.91) - .025, .91]], .009, mats.trim, 12), false);
  add(tube([[.52, screenY(.995) - .028, .995], [.30, screenY(.95), .95], [.08, screenY(.915), .915]], .009, mats.trim, 12), false);
  add(tube([[.02, 1.175, REAR - .052], [.34, 1.23, REAR - .02]], .008, mats.trim, 4), false);
  const ex = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .2, 16, 1, true).rotateX(Math.PI / 2), mats.chrome); ex.position.set(-.45, .28, REAR + .02); add(ex);

  root.add(chassis);
  for (const x of [-.72, .72]) for (const [z, front] of [[AXF, true], [AXR, false]]) {
    const pivot = new THREE.Group(), spin = wheel(mats);
    spin.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    pivot.add(spin); pivot.position.set(x, R, z); root.add(pivot); wheels.push({ pivot, spin, front, r: R });
  }
  return { rigid: true, root, chassis, wheels, mats, spec: { len: L, wid: 1.695, h: 1.53, r: R, wb: 2.46, type: 'closed' } };
}

// the fridge, strapped to a roof rack
export function fridgeLoad() {
  const g = new THREE.Group(), std = o => new THREE.MeshStandardMaterial(o);
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0xd9dbd3, roughness: .3, clearcoat: .7, clearcoatRoughness: .15 });
  const metal = std({ color: 0x55585e, metalness: .85, roughness: .4 }), dark = std({ color: 0x17181a, roughness: .7 }), strap = std({ color: 0xc8801a, roughness: .85 }), seam = std({ color: 0x6d706c, roughness: .6 });
  for (const x of [-.55, .55]) g.add(tube([[x, .02, -.75], [x, .08, -.6], [x, .08, .45], [x, .02, .6]], .022, metal));
  for (const z of [-.42, .28]) g.add(tube([[-.66, .02, z], [-.55, .1, z], [.55, .1, z], [.66, .02, z]], .024, metal));
  const fridge = new THREE.Group(); fridge.position.set(0, .13, -.08);
  fridge.add(pebble(.6, 1.08, .56, .075, enamel, 0, .54, 0));
  fridge.add(pebble(.58, .012, .565, .004, seam, 0, .74, 0));
  fridge.add(pebble(.03, .22, .045, .012, metal, .2, .93, .295)); fridge.add(pebble(.03, .34, .045, .012, metal, .2, .48, .295));
  for (let i = 0; i < 6; i++) fridge.add(pebble(.44, .014, .02, .005, dark, 0, .2 + i * .09, -.285));
  for (const y of [.36, .88]) fridge.add(pebble(.625, .045, .585, .012, strap, 0, y, 0));
  for (const x of [-1, 1]) fridge.add(tube([[x * .31, .88, 0], [x * .55, -.04, .34]], .012, strap, 2), tube([[x * .31, .88, 0], [x * .55, -.04, -.3]], .012, strap, 2));
  g.add(fridge);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
