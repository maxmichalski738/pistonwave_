// Scale-model scenery for the tabletop: wire-armature trees with flock foliage, ferns, leafy shrubs,
// plaster-cast rocks with moss, a painted sky backdrop and hills running off the edge of the board.
import * as THREE from '/vendor/three.module.js';

let seed = 4137; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), c = h * h * (3 - 2 * h), L = THREE.MathUtils.lerp;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), a), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), a), b), L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), a), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), a), b), c);
}
const fbm = (x, y, z, n = 4) => { let s = 0, a = .5; for (let o = 0; o < n; o++) { s += a * noise3(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= .5; } return s; };

function canvasTex(w, h, draw, { srgb = true, repeat = false } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- textures ----------
// a sprig of flock: hundreds of tiny leaves on a transparent card, several greens in one
function leafCard(size, leaf, count, spread) {
  return canvasTex(256, 256, g => {
    g.strokeStyle = '#4a3a26'; g.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd(); g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40, 128 + Math.cos(a + .4) * 88, 128 + Math.sin(a + .4) * 88); g.stroke(); }
    const clumps = Array.from({ length: 17 }, (_, i) => { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * spread; return i ? [128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 20 + rnd() * 22] : [128, 128, 46]; });
    for (let i = 0; i < count; i++) {
      const [cx, cy, r] = clumps[i % clumps.length], a = rnd() * 6.28, d = Math.pow(rnd(), .6) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
      const light = leaf[2] + (rnd() - .45) * 22 + (cy - y) * .22 + (i / count) * 9 - 6;
      g.fillStyle = `hsl(${leaf[0] + (rnd() - .5) * 18} ${leaf[1] + (rnd() - .5) * 14}% ${clamp(light, 10, 62)}%)`;
      g.beginPath(); g.ellipse(x, y, size * (.7 + rnd() * .8), size * (.4 + rnd() * .4), rnd() * 3.14, 0, 7); g.fill();
    }
  });
}
const barkTex = () => canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#8a745a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = rnd() > .5 ? `rgba(40,28,18,${.2 + rnd() * .45})` : `rgba(215,195,165,${.1 + rnd() * .25})`; g.fillRect(x, y, 1 + rnd() * 3, 6 + rnd() * 26); }
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(120,140,80,${.15 + rnd() * .25})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 6, 0, 7); g.fill(); }
}, { repeat: true });
const frondTex = () => canvasTex(128, 512, (g, w, h) => {
  g.strokeStyle = '#6d8a32'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 14); g.stroke();
  for (let i = 0; i < 26; i++) {
    const y = 488 - i * 18, len = 58 * Math.sin(Math.PI * clamp((i + 3) / 31, 0, 1)) + 4;
    for (const s of [-1, 1]) {
      g.fillStyle = `hsl(${88 + rnd() * 18} ${48 + rnd() * 12}% ${24 + i * .7 + rnd() * 10}%)`;
      g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * len * .55, y - 17, 64 + s * len, y - 20); g.quadraticCurveTo(64 + s * len * .5, y + 1, 64, y + 7); g.fill();
    }
  }
});

// ---------- geometry ----------
class Build {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.i = []; }
  vert(p, n, u, v, c) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.uv.push(u, v); this.c.push(c, c, c); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function limb(B, pts, r0, r1, sides = 7) {                // a tapering, slightly crooked branch
  const curve = new THREE.CatmullRomCurve3(pts), steps = Math.max(4, pts.length * 3), frames = curve.computeFrenetFrames(steps, false), rows = [];
  for (let s = 0; s <= steps; s++) {
    const t = s / steps, p = curve.getPointAt(t), r = THREE.MathUtils.lerp(r0, r1, t), row = [];
    for (let k = 0; k <= sides; k++) { const a = k / sides * 6.283, n = frames.normals[s].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[s], Math.sin(a)); const knot = 1 + Math.sin(a * 3 + t * 11) * .12; row.push(B.vert(p.clone().addScaledVector(n, r * knot), n, k / sides, t * curve.getLength() * .7, .9)); }
    rows.push(row);
  }
  for (let s = 0; s < steps; s++) for (let k = 0; k < sides; k++) { B.tri(rows[s][k], rows[s][k + 1], rows[s + 1][k + 1]); B.tri(rows[s][k], rows[s + 1][k + 1], rows[s + 1][k]); }
}
// one card of foliage, its normal borrowed from the crown so the whole tree shades as a soft mass
function card(B, centre, size, normal, tone) {
  const a = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), b = a.clone().cross(V(rnd() - .5, rnd() - .5, rnd() - .5)).normalize(), h = size / 2;
  const ids = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => B.vert(centre.clone().addScaledVector(a, x * h).addScaledVector(b, y * h), normal, (x + 1) / 2, (y + 1) / 2, tone));
  B.tri(ids[0], ids[1], ids[2]); B.tri(ids[0], ids[2], ids[3]);
}
function foliage(B, centre, radius, cards, size, crownMid) {
  for (let i = 0; i < cards; i++) {
    const d = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(), p = centre.clone().addScaledVector(d, radius * Math.pow(rnd(), .45)); p.y = centre.y + (p.y - centre.y) * .7;
    const n = p.clone().sub(crownMid).normalize(); n.y = n.y * .6 + .45; n.normalize();
    card(B, p, size * (.7 + rnd() * .6), n, clamp(.82 + (p.y - crownMid.y) * .22 + (rnd() - .5) * .3, .55, 1.2));
  }
}
// a tree: trunk that leans and splits, boughs that fork, flock gathered in uneven pads at the tips
function tree(kind, density) {
  const wood = new Build(), leaves = new Build();
  const H = kind === 'tall' ? 4.4 : kind === 'spread' ? 3.3 : 3.6, lean = V((rnd() - .5) * .5, 0, (rnd() - .5) * .5);
  const trunkTop = V(lean.x, H * (kind === 'spread' ? .42 : .55), lean.z);
  limb(wood, [V(0, -.1, 0), V(lean.x * .2 + (rnd() - .5) * .18, H * .2, lean.z * .2 + (rnd() - .5) * .18), trunkTop], .17, .09, 9);
  for (let r = 0; r < 4; r++) { const a = r / 4 * 6.283 + rnd(); limb(wood, [V(0, .22, 0), V(Math.cos(a) * .2, .05, Math.sin(a) * .2), V(Math.cos(a) * .36, -.08, Math.sin(a) * .36)], .09, .015, 5); }
  const mid = V(lean.x, H * (kind === 'tall' ? .8 : .78), lean.z), pads = [];
  const boughs = kind === 'tall' ? 6 : 5;
  for (let i = 0; i < boughs; i++) {
    const a = i / boughs * 6.283 + rnd() * .9, up = kind === 'spread' ? .55 + rnd() * .4 : .7 + rnd() * .9, out = (kind === 'spread' ? 1.5 : kind === 'tall' ? .75 : 1.1) * (.7 + rnd() * .5);
    const from = V(0, 0, 0).lerp(trunkTop, .7 + rnd() * .3); from.x = trunkTop.x * (from.y / trunkTop.y); from.z = trunkTop.z * (from.y / trunkTop.y);
    const end = from.clone().add(V(Math.cos(a) * out, up * (kind === 'tall' ? 1.5 : 1), Math.sin(a) * out)), elbow = from.clone().lerp(end, .5).add(V((rnd() - .5) * .25, -.12, (rnd() - .5) * .25));
    limb(wood, [from, elbow, end], .07, .022, 6); pads.push([end, .48 + rnd() * .28]);
    const side = elbow.clone().add(V(Math.cos(a + 1.4) * .5, .25 + rnd() * .35, Math.sin(a + 1.4) * .5)); limb(wood, [elbow, elbow.clone().lerp(side, .5).add(V(0, -.05, 0)), side], .032, .012, 5); pads.push([side, .3 + rnd() * .2]);
  }
  const top = trunkTop.clone().add(V((rnd() - .5) * .4, H * .4, (rnd() - .5) * .4)); limb(wood, [trunkTop, trunkTop.clone().lerp(top, .5).add(V(.1, 0, -.08)), top], .06, .02, 6); pads.push([top, .55 + rnd() * .2]);
  for (const [p, r] of pads) foliage(leaves, p, r, Math.round(r * r * 135 * density), .34, mid);
  return { wood: wood.geometry(), leaves: leaves.geometry() };
}
function shrub(density) {
  const leaves = new Build(), mid = V(0, .15, 0);
  for (let i = 0; i < 5; i++) { const a = rnd() * 6.283, d = i ? .25 + rnd() * .35 : 0; foliage(leaves, V(Math.cos(a) * d, .26 + rnd() * .22 - d * .2, Math.sin(a) * d), .28 + rnd() * .16, Math.round(26 * density), .26, mid); }
  return leaves.geometry();
}
function fern() {
  const B = new Build();
  for (let f = 0; f < 11; f++) {
    const a = f / 11 * 6.283 + rnd() * .5, len = .75 + rnd() * .55, lift = .55 + rnd() * .7, dir = V(Math.cos(a), 0, Math.sin(a)), side = V(-dir.z, 0, dir.x), rows = [];
    for (let s = 0; s <= 8; s++) {
      const t = s / 8, p = dir.clone().multiplyScalar(len * t); p.y = lift * t * 1.5 - t * t * (lift * 1.1 + .1) + .02;
      const w = .17 * (1 - t * .2), tone = .7 + t * .45, n = V(-dir.x * .2, 1, -dir.z * .2).normalize();
      rows.push([B.vert(p.clone().addScaledVector(side, -w).add(V(0, -.035, 0)), n, 0, t, tone), B.vert(p, n, .5, t, tone), B.vert(p.clone().addScaledVector(side, w).add(V(0, -.035, 0)), n, 1, t, tone)]);
    }
    for (let s = 0; s < 8; s++) for (let k = 0; k < 2; k++) { B.tri(rows[s][k], rows[s][k + 1], rows[s + 1][k + 1]); B.tri(rows[s][k], rows[s + 1][k + 1], rows[s + 1][k]); }
  }
  return B.geometry();
}
// a plaster rock casting: smooth overall, with broad broken planes, ledges and pits
function rock(detail) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  const P = g.attributes.position, seen = new Map(), verts = [], idx = [];
  for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(4) + P.getY(i).toFixed(4) + P.getZ(i).toFixed(4); if (!seen.has(k)) { seen.set(k, verts.length); verts.push(V(P.getX(i), P.getY(i), P.getZ(i)).normalize()); } idx.push(seen.get(k)); }
  const planes = Array.from({ length: 9 }, () => [V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(), .6 + rnd() * .3]), off = rnd() * 40;
  const pos = [], col = [];
  for (const v of verts) {
    let r = 1; for (const [d, cut] of planes) { const t = v.dot(d); if (t > cut) r = Math.min(r, cut / t + (t - cut) * .12); }
    const big = fbm(v.x * 1.7 + off, v.y * 1.7, v.z * 1.7), fine = fbm(v.x * 6 + off, v.y * 11, v.z * 6), ridge = 1 - Math.abs(noise3(v.x * 3.5 + off, v.y * 3.5, v.z * 3.5) * 2 - 1);
    r *= .72 + big * .55 + fine * .16 - ridge * ridge * .08;
    pos.push(v.x * r, v.y * r, v.z * r); const s = clamp(.55 + fine * .9 - ridge * ridge * .3 + v.y * .1, .4, 1.15); col.push(s, s * .98, s * .94);
  }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function mossyRock() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, envMapIntensity: .6 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRw; varying vec3 vRn;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 rw = vec4(transformed, 1.0); vec3 rn = objectNormal;
      #ifdef USE_INSTANCING
        rw = instanceMatrix * rw; rn = mat3(instanceMatrix) * rn;
      #endif
      vRw = (modelMatrix * rw).xyz; vRn = normalize(mat3(modelMatrix) * rn);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRw; varying vec3 vRn;
      float rh(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
      float rn3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mix(rh(i),rh(i+vec3(1,0,0)),f.x), mix(rh(i+vec3(0,1,0)),rh(i+vec3(1,1,0)),f.x), f.y), mix(mix(rh(i+vec3(0,0,1)),rh(i+vec3(1,0,1)),f.x), mix(rh(i+vec3(0,1,1)),rh(i+vec3(1,1,1)),f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float g1 = rn3(vRw*9.0), g2 = rn3(vRw*31.0);
        diffuseColor.rgb *= 0.72 + 0.4*g1 + 0.22*g2;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.22,1.02,0.78), smoothstep(0.55, 0.75, rn3(vRw*2.3+5.0)));
        float moss = smoothstep(0.45, 0.85, vRn.y + (rn3(vRw*3.1)-0.5)*1.1 + (g2-0.5)*0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.045,0.085,0.008), vec3(0.19,0.23,0.035), g2), moss*0.92);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float h = (rn3(vRw*14.0)*0.6 + rn3(vRw*37.0)*0.4)*0.035;
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
          vec3 gr = sign(det) * (dFdx(h)*r1 + dFdy(h)*r2); normal = normalize(abs(det)*normal - gr); }`);
  };
  m.customProgramCacheKey = () => 'pw-rock';
  return m;
}

// ---------- the flora kit, built once per world ----------
export function floraKit(phone) {
  const density = phone ? .8 : 1.6;
  const bark = new THREE.MeshStandardMaterial({ map: barkTex(), vertexColors: true, roughness: .95, envMapIntensity: .4 });
  const leafMat = tex => { const m = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, roughness: .82, envMapIntensity: .5 });
    m.onBeforeCompile = sh => {                       // flock is translucent: keep the far side of each card lit, and let the sun glow through
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.16;');
    };
    m.customProgramCacheKey = () => 'pw-flock';
    return m; };
  const greens = [[92, 46, 31], [78, 52, 34], [108, 36, 26], [66, 55, 36]];
  const cards = greens.map(g => leafMat(leafCard(6.2, g, 620, 92)));
  const kinds = [['round', 0], ['round', 1], ['spread', 3], ['spread', 0], ['tall', 2], ['tall', 1]];
  const trees = kinds.map(([k, g]) => ({ ...tree(k, density), mat: cards[g] }));
  const shrubs = [0, 1, 3].map(g => ({ geo: shrub(density), mat: leafMat(cards[g].map) }));
  const fernMat = leafMat(frondTex()), ferns = [fern(), fern()];
  return { bark, trees, shrubs, ferns, fernMat, rocks: [rock(5), rock(5), rock(5)], pebbles: [rock(2), rock(2)], rockMat: mossyRock(), cards };
}

// ---------- backdrop ----------
export function skyBackdrop() {
  const tex = canvasTex(1024, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * .56);
    sky.addColorStop(0, '#3f7fcf'); sky.addColorStop(.55, '#86b6e8'); sky.addColorStop(.85, '#c9e0f4'); sky.addColorStop(1, '#eef3ee');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const puff = document.createElement('canvas'); puff.width = puff.height = 64;      // one soft dab, stamped many times
    { const p = puff.getContext('2d'), gr = p.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); p.fillStyle = gr; p.fillRect(0, 0, 64, 64); }
    for (let c = 0; c < 40; c++) {                        // soft heaped cloud
      const cx = rnd() * w, cy = h * (.16 + rnd() * .3), s = 13 + rnd() * 45 * (1 - (cy / h - .16) * 1.6);
      for (let i = 0; i < 55; i++) { const x = cx + (rnd() - .5) * s * 4.2, y = cy + (rnd() - .75) * s * .9, r = s * (.16 + rnd() * .42); g.globalAlpha = .2 + rnd() * .14;
        g.drawImage(puff, x - r, y - r, r * 2, r * 2); if (x < s * 3) g.drawImage(puff, x + w - r, y - r, r * 2, r * 2); else if (x > w - s * 3) g.drawImage(puff, x - w - r, y - r, r * 2, r * 2); }
    }
    g.globalAlpha = 1;
    // three ranges of hills, each greener, darker and sharper than the one behind; drawn small, then enlarged, so they sit out of focus
    for (const [base, amp, col, k, bumps] of [[.505, 23, [146, 172, 188], 4, 5], [.53, 17, [110, 142, 128], 3, 9], [.555, 13, [82, 116, 70], 2, 15]]) {
      const small = document.createElement('canvas'); small.width = w / k; small.height = h / k; const t = small.getContext('2d'); t.scale(1 / k, 1 / k);
      const off = rnd() * 100, y = x => h * base - (fbm(Math.cos(x / w * 6.283) * bumps / 3 + off, Math.sin(x / w * 6.283) * bumps / 3, off) - .42) * amp * 4;
      t.fillStyle = `rgb(${col})`; t.beginPath(); t.moveTo(0, h); for (let x = 0; x <= w; x += 4) t.lineTo(x, y(x % w)); t.lineTo(w, h); t.fill();
      for (let i = 0; i < 1100; i++) { const x = rnd() * w, yy = y(x) + rnd() * rnd() * 30; const m = .82 + rnd() * .34; t.fillStyle = `rgb(${col.map(v => v * m | 0)})`; t.beginPath(); t.ellipse(x, yy, 2 + rnd() * 3, 2 + rnd() * 4, 0, 0, 7); t.fill(); }
      g.drawImage(small, 0, 0, w, h);
    }
    const floor = g.createLinearGradient(0, h * .57, 0, h); floor.addColorStop(0, '#547040'); floor.addColorStop(1, '#3b4a2a'); g.fillStyle = floor; g.fillRect(0, h * .58, w, h * .42);
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(420, 64, 40), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
  mesh.material.color.setScalar(1.12); mesh.renderOrder = -10; return mesh;
}

// the land carries on past the edge of the board and rises into wooded hills
export function farLand({ x0, x1, z0, z1, height, colourAt, kit }) {
  const group = new THREE.Group(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  const N = 240, rings = [0, 3, 7, 12, 19, 28, 40, 55, 74, 96, 122, 150];
  const pos = [], col = [], idx = [], C = new THREE.Color(), edgeAt = t => {          // t in 0..1 round the rectangle
    const L = 4 * (hx + hz); let d = t * L;
    if (d < 2 * hx) return [-hx + d, -hz]; d -= 2 * hx; if (d < 2 * hz) return [hx, -hz + d]; d -= 2 * hz; if (d < 2 * hx) return [hx - d, hz]; d -= 2 * hx; return [-hx, hz - d];
  };
  const hill = (x, z, out) => (fbm(x * .022 + 9, 1.7, z * .022, 4) - .36) * 34 * smooth(6, 60, out) + smooth(50, 150, out) * 9;
  const at = (i, out) => { const [ex, ez] = edgeAt(i / N), len = Math.hypot(ex, ez), x = cx + ex + ex / len * out, z = cz + ez + ez / len * out, k = smooth(0, 14, out);
    const edgeY = height(cx + ex, cz + ez); return [x, edgeY * (1 - k) + hill(x, z, out) * k - (out ? .02 : 0), z]; };
  for (const out of rings) for (let i = 0; i <= N; i++) {
    const [x, y, z] = at(i % N, out), [ex, ez] = edgeAt((i % N) / N); pos.push(x, y, z);
    C.copy(colourAt(cx + ex, cz + ez)); const n = fbm(x * .06, 3, z * .06); C.offsetHSL((n - .5) * .06, 0, (n - .5) * .2); col.push(C.r, C.g, C.b);
  }
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  const land = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, envMapIntensity: .5 })); land.receiveShadow = false; group.add(land);
  // distant woods: whole trees close to the board, lighter canopies further off
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0), spots = [];
  for (let i = 0; i < 1500; i++) {
    const out = 2 + Math.pow(rnd(), 1.4) * 120, [x, y, z] = at(rnd() * N, out); if (fbm(x * .045, 8, z * .045) < .44) continue;
    spots.push([x, y, z, .7 + rnd() * .9, out]);
  }
  const far = shrub(.5);
  kit.trees.slice(0, 4).forEach((t, k) => {
    const near = spots.filter((s, i) => i % 4 === k && s[4] < 22), rest = spots.filter((s, i) => i % 4 === k && s[4] >= 22);
    for (const [list, geo, mat, scale, lift] of [[near, t.wood, kit.bark, 1, 0], [near, t.leaves, t.mat, 1, 0], [rest, far, t.mat, 3.1, -.4]]) {
      if (!list.length) continue; const inst = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach(([x, y, z, s], i) => inst.setMatrixAt(i, m.compose(V(x, y + lift, z), q.setFromAxisAngle(up, x * 7 + z), V(s * scale, s * scale * (scale > 1 ? 1.15 : 1), s * scale))));
      inst.computeBoundingSphere(); group.add(inst);
    }
  });
  return group;
}
