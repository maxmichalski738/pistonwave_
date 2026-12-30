// The route itself: height along each road, the bumps in it, the road surfaces and the river.
import * as THREE from '/vendor/three.module.js';
import { roadMaps } from './realism.js';
import { weathered, grain } from './mini.js';
import { gravelMaps } from './craft.js';

export const TOWN_END = .2;
export const TARMAC = { ridge: .2, lake: .52 };
let flatLand = false;
export const halfWidth = (route, u) => u < TOWN_END ? 3.1 : u < TOWN_END + .03 ? 3.1 - (u - TOWN_END) / .03 * .8 : 2.3;
let wet = false, heightAt = null;
let side = -1, soil = {}, crossing = { ridge: .484, lake: .556 };
// each day's setting says which side of the road to use, what the earth is like and where the water is
export function setGround(o) { heightAt = o.heightAt || null; side = o.drive === 'right' ? 1 : -1; soil = { dirt: o.dirt, clay: o.clay, verge: { mountain: '0.55,0.57,0.62', salt: '0.66,0.62,0.52', city: '0.16,0.16,0.17', airfield: '0.14,0.13,0.11', volcano: '0.04,0.03,0.028', coast: '0.34,0.25,0.12' }[o.id] }; if (o.crossing) crossing = o.crossing; flatLand = !!o.flat; wet = o.weather === 'rain'; Object.assign(TARMAC, o.allTarmac ? { ridge: 2, lake: 2 } : { ridge: .2, lake: .52 }); }
export const laneOffset = u => { const t = Math.max(0, Math.min(1, (u - TOWN_END + .012) / .06)); return side * 1.45 * (1 - t * t * t * (t * (t * 6 - 15) + 10)); };   // eases out of the lane: no corner in the path
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// Rolling ground, two wheel ruts, and a few large stones. Everything is long and gentle enough to read
// as a car riding its suspension, never as a buzz.
export function makeBumps(route, length, rnd) {
  const stones = [];
  for (let s = length * (TARMAC[route] + .015), side = 1; s < length * .985; s += 5.5 + rnd() * 5) {
    const u = s / length; if (Math.abs(u - crossing[route]) < .035) continue;
    const rough = route === 'ridge' && u < .45 || u > .6;
    stones.push({ s, lat: side * (.55 + rnd() * .2), h: rough ? .17 + rnd() * .09 : .09 + rnd() * .06, r: 1.0 + rnd() * .35 }); side = -side;
  }
  const bump = (u, lat) => {
    const s = u * length, loose = sm(TARMAC[route], TARMAC[route] + .02, u);
    if (!loose) return 0;
    let y = .045 * Math.sin(s * .9) + .03 * Math.sin(s * .47 + lat * 1.3);
    y -= .085 * Math.exp(-((Math.abs(lat) - .68) ** 2) / .05);
    for (const k of stones) { if (Math.abs(k.s - s) > k.r) continue; const d = Math.hypot(k.s - s, (lat - k.lat) * 1.35) / k.r; if (d < 1) y += k.h * Math.cos(d * Math.PI / 2) ** 2; }
    return y * loose;
  };
  return { bump, stones };
}

function surface(kind, rnd) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  const base = { tarmac: '#4a4a4e', dirt: soil.dirt || '#75503a', clay: soil.clay || '#83321a' }[kind];
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  const speck = (n, cols, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const r = a + rnd() * (b - a); g.beginPath(); g.ellipse(rnd() * 256, rnd() * 512, r, r * (.5 + rnd() * .7), rnd() * 3, 0, 7); g.fill(); } };
  if (kind === 'tarmac') {
    speck(5000, ['rgba(255,255,255,.09)', 'rgba(0,0,0,.18)'], .5, 2);
    for (const x of [70, 186]) { const gr = g.createLinearGradient(x - 30, 0, x + 30, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 30, 0, 60, 512); }
    g.fillStyle = '#e9e2c4'; for (let y = 0; y < 512; y += 128) g.fillRect(124, y, 8, 70); g.fillRect(18, 0, 5, 512); g.fillRect(233, 0, 5, 512);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { let x = rnd() * 256, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x += rnd() * 24 - 12, y += rnd() * 16); g.stroke(); }
    if (!window.__toy) speck(9, ['rgba(30,28,28,.55)'], 6, 16);
  } else if (window.__toy) {                        // modelling soil: fine grit and tiny stones, two pressed wheel tracks
    speck(150, ['rgba(255,225,180,.055)', 'rgba(55,22,8,.07)'], 12, 38);
    for (const x of [78, 178]) { const gr = g.createLinearGradient(x - 28, 0, x + 28, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(60,24,8,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 28, 0, 56, 512);
      g.strokeStyle = 'rgba(40,15,5,.2)'; g.lineWidth = 2.4; for (let y = 0; y < 512; y += 8) { g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x, y + 4); g.lineTo(x + 11, y); g.stroke(); } }
    speck(9000, ['rgba(255,232,196,.2)', 'rgba(45,22,10,.3)', 'rgba(170,135,105,.3)'], .4, 1.5);
    speck(520, ['#a98e70', '#7f654d', '#bfa888', '#62493a'], .9, 2.4);
  } else {
    speck(260, ['rgba(255,220,170,.10)', 'rgba(60,25,10,.13)'], 8, 30);
    for (const x of [78, 178]) { const gr = g.createLinearGradient(x - 26, 0, x + 26, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, kind === 'clay' ? 'rgba(55,12,0,.55)' : 'rgba(70,35,10,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 26, 0, 52, 512);
      g.strokeStyle = 'rgba(40,15,5,.22)'; g.lineWidth = 3; for (let y = 0; y < 512; y += 11) { g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x, y + 6); g.lineTo(x + 12, y); g.stroke(); } }
    speck(1800, ['rgba(255,235,200,.16)', 'rgba(50,25,12,.28)', 'rgba(150,120,95,.35)'], .6, 3);
    speck(40, ['#80664f', '#957a5e', '#6d5440'], 2, 4.5);
    if (kind === 'clay' && !window.__toy) for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(70,30,14,.85)'; const x = 60 + rnd() * 140, y = rnd() * 512; g.beginPath(); g.ellipse(x, y, 10 + rnd() * 16, 16 + rnd() * 26, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,200,170,.35)'; g.lineWidth = 2; g.stroke(); }
    speck(window.__toy ? 25 : 90, ['rgba(90,120,40,.55)'], 2, 5);
  }
  // ragged edges so the road sinks into the verge instead of looking like tape
  g.globalCompositeOperation = 'destination-out';
  for (let y = 0; y < 512; y += 3) for (const x of [0, 256]) { g.beginPath(); g.arc(x, y, (kind === 'tarmac' ? 3 : 7) + rnd() * (kind === 'tarmac' ? 6 : 16), 0, 7); g.fill(); }
  const maps = roadMaps(c, kind, wet && !window.__toy, rnd);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return { map: t, ...maps };
}

// ---------- the model road: gravel or painted tarmac that melts into the landscape ----------
function toyRoadMaterial(look, rnd) {
  const kind = look === 'plain' ? 'tarmac' : look;
  const base = { tarmac: '#585a5c', dirt: soil.dirt || '#8a6a4c', clay: soil.clay || '#9a5230' }[kind];
  const maps = kind === 'tarmac' ? gravelMaps('#56585b', { stones: 2600, big: 2.2, contrast: .35 }) : gravelMaps(base, { stones: kind === 'clay' ? 4600 : 6800, big: 6, contrast: .7 });
  if (kind === 'tarmac') { const g = maps.colour.getContext('2d'), w = maps.colour.width, h = maps.colour.height;
    g.fillStyle = 'rgba(70,72,76,.72)'; g.fillRect(0, 0, w, h);                      // grey paint brushed over the grit
    if (look !== 'plain') { g.fillStyle = '#e8e2cc'; for (let y = 0; y < h; y += h / 4) g.fillRect(w / 2 - 7, y, 14, h / 4 * .55); g.fillRect(34, 0, 9, h); g.fillRect(w - 43, 0, 9, h);
    for (let i = 0; i < 4200; i++) { g.fillStyle = `rgba(70,72,76,${.3 + rnd() * .6})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 1 + rnd() * 2.5); } }   // wear on the lines
  } else { const g = maps.colour.getContext('2d'), w = maps.colour.width, h = maps.colour.height;
    for (const x of [w * .3, w * .7]) { const gr = g.createLinearGradient(x - 55, 0, x + 55, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(62,36,18,.36)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 55, 0, 110, h);
      g.strokeStyle = 'rgba(45,24,12,.3)'; g.lineWidth = 5; for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(x - 22, y); g.lineTo(x, y + 8); g.lineTo(x + 22, y); g.stroke(); } } }
  maps.map.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ map: maps.map, normalMap: maps.normalMap, normalScale: new THREE.Vector2(.9, .9), roughness: .93, envMapIntensity: .55, polygonOffset: true, polygonOffsetFactor: kind === 'tarmac' ? -3 : -2 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 edge; varying vec3 vEdge; varying vec3 vRw;').replace('#include <project_vertex>', '#include <project_vertex>\nvEdge = edge; vRw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vEdge; varying vec3 vRw;
      float eh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float en(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(eh(i),eh(i+vec2(1,0)),f.x), mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        // edge.x: metres inside (+) or outside (-) the road proper; edge.y: fade at the ends of a stretch
        float ragged = (en(vRw.xz*2.3)-0.5)*0.55 + (en(vRw.xz*8.0)-0.5)*0.3 + (en(vRw.xz*24.0)-0.5)*0.16;
        float cover = vEdge.x + ragged * ${kind === 'tarmac' ? '0.45' : '1.1'};
        if (vEdge.y + (en(vRw.xz*3.0)-0.5)*0.55 + (en(vRw.xz*13.0)-0.5)*0.3 + (vEdge.y < 0.999 ? (en(vRw.xz*34.0)-0.5)*0.5 : 0.0) < 0.5) discard;
        // past the road itself it turns into the shoulder: loose silt that thins out into the verge
        float shoulder = smoothstep(0.06, -0.06, cover);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${soil.verge || '0.19,0.115,0.058'}) * (0.55 + en(vRw.xz*11.0)*0.6 + en(vRw.xz*47.0)*0.45), shoulder);
        if (-vEdge.x + ragged*1.3 > 0.95) discard;
        ${kind === 'tarmac' ? 'if (vEdge.z > 0.5 && shoulder >= 0.5) discard; if (vEdge.z > 0.5) diffuseColor.rgb = texture2D(map, vec2(0.37, vMapUv.y)).rgb;' : ''}
        float big = en(vRw.xz*0.45); diffuseColor.rgb *= 0.82 + 0.36*big;`);
  };
  if (look === 'plain') m.polygonOffsetFactor = -2.5;
  m.customProgramCacheKey = () => 'pw-toyroad-' + kind;
  return m;
}
function toyRoad(scene, route, curve, yAt, bump, keep, rnd, beside, cross) {
  const length = curve.getLength(), steps = Math.ceil(length / .2), mats = {}, shared = u => beside && beside(curve.getPointAt(u)), kindAt = u => u < TARMAC[route] ? (route === 'lake' && shared(u) ? 'plain' : 'tarmac') : u > .6 && u < .8 ? 'clay' : 'dirt';
  const AT = [-1.5, -1.0, -.55, -.2, 0], inner = [-.8, -.6, -.45, -.3, -.18, -.08, 0, .08, .18, .3, .45, .6, .8];
  const drawn = Array.from({ length: steps + 1 }, (_, i) => keep(curve.getPointAt(i / steps)));
  const stretch = (kind, i0, i1, fadeIn, fadeOut) => {
    if (i1 - i0 < 2) return;
    const pos = [], uv = [], edge = [], idx = []; let n = 0;
    for (let i = i0; i <= i1; i++) {
      const u = i / steps, p = curve.getPointAt(u), t = curve.getTangentAt(u), half = halfWidth(route, u) + .15, s = u * length;
      const across = [...AT.map(o => -half + o), ...inner.map(a => a * half), ...AT.slice().reverse().map(o => half - o)];
      const run = kind === 'clay' ? 30 : 12, fade = Math.min(fadeIn ? (i - i0) / run : 1, fadeOut ? (i1 - i) / run : 1, 1);
      for (const lat of across) {
        const x = p.x - t.z * lat, z = p.z + t.x * lat, inside = half - Math.abs(lat), road = yAt(route, u) + bump(u, clamp(lat, -half, half)) + .02 + (kind === 'tarmac' ? .008 : kind === 'clay' ? .005 : kind === 'plain' ? .002 : 0);
        const out = clamp(-inside / 1.4, 0, 1), y = inside >= 0 ? road : road + (heightAt(x, z) + .015 - road) * (out * out * (3 - 2 * out));
        pos.push(x, y, z); uv.push(clamp(lat / (half * 2) + .5, .002, .998), s / 9); edge.push(inside, fade, kind === 'tarmac' && cross && cross(x, z) ? 1 : 0);
      }
      const w = across.length; if (i > i0) { const b = (n - 1) * w; for (let k = 0; k < w - 1; k++) idx.push(b + k, b + k + 1, b + w + k, b + k + 1, b + w + k + 1, b + w + k); }
      n++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mats[kind] || (mats[kind] = toyRoadMaterial(kind, rnd))); m.receiveShadow = true; m.renderOrder = kind === 'tarmac' || kind === 'plain' ? 1 : 0; scene.add(m);
  };
  // each stretch of one surface runs a little way under the next, and breaks up raggedly where they meet
  let i = 0;
  while (i <= steps) {
    if (!drawn[i]) { i++; continue; }
    const kind = kindAt(i / steps); let j = i; while (j < steps && drawn[j + 1] && kindAt((j + 1) / steps) === kind) j++;
    const before = i > 0 && drawn[i - 1], after = j < steps && drawn[j + 1], lap = 12;
    if (kind === 'tarmac' || kind === 'plain') stretch(kind, i, Math.min(steps, j + lap), !before && i > 0, j < steps);
    else if (kind === 'clay') stretch(kind, Math.max(0, i - 16), Math.min(steps, j + 16), true, true);        // scattered over the dirt, so there is no hard join
    else stretch(kind, Math.max(0, i - (before ? 2 : lap)), Math.min(steps, j + (after ? 2 : lap)), !before, !after);
    i = j + 1;
  }
}

// build the road as a strip that follows every bump the wheels follow
export function roadMesh(scene, route, curve, yAt, bump, keep, rnd, beside, cross) {
  if (window.__toy) return toyRoad(scene, route, curve, yAt, bump, keep, rnd, beside, cross);
  const length = curve.getLength(), steps = Math.ceil(length / .22), across = [-1, -.82, -.62, -.42, -.3, -.2, -.1, 0, .1, .2, .3, .42, .62, .82, 1];
  const soilTex = window.__toy ? grain(256, 1600, 3.2) : {}, mats = {}, bankMat = weathered(new THREE.MeshStandardMaterial({ color: 0x866240, ...soilTex, roughness: 1, side: THREE.DoubleSide, envMapIntensity: .5 }), [1.2, 1.05, .85]);
  const matFor = kind => { if (mats[kind]) return mats[kind]; const m = new THREE.MeshStandardMaterial({ ...surface(kind, rnd), roughness: 1, envMapIntensity: window.__toy ? .7 : 1.25, alphaTest: .5, polygonOffset: true, polygonOffsetFactor: -2 });
    if (window.__toy) { m.bumpMap = null; m.color.setScalar(kind === 'tarmac' ? .82 : .8); if (kind === 'clay') m.color.setRGB(.78, .95, 1.05); weathered(m, [1.14, 1.04, .9]); }
    return mats[kind] = m; };
  const kindAt = u => u < TARMAC[route] ? 'tarmac' : u > .6 && u < .8 ? 'clay' : 'dirt';
  let cur = null;
  const flush = () => {
    if (!cur || cur.rows < 2) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(cur.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(cur.uv, 2)); g.setIndex(cur.idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, matFor(cur.kind)); m.receiveShadow = true; scene.add(m);
    if (window.__toy) {                 // banked soil under both edges, so the road never floats over a ford or a dip
      const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(cur.skirt, 3)); const id = [];
      for (let r = 0; r < cur.rows - 1; r++) for (let e = 0; e < 2; e++) { const a = r * 4 + e * 2, b = a + 4; id.push(a, b, a + 1, a + 1, b, b + 1); }
      s.setAttribute('uv', new THREE.Float32BufferAttribute(cur.skirtUv, 2)); s.setIndex(id); s.computeVertexNormals(); const bank = new THREE.Mesh(s, bankMat); bank.receiveShadow = true; scene.add(bank);
    }
  };
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, kind = kindAt(u), p = curve.getPointAt(u), t = curve.getTangentAt(u), draw = keep(p);
    if (!draw) { flush(); cur = null; continue; }
    const addRow = c => {
      const half = halfWidth(route, u) + .25;
      for (const a of across) { const lat = a * half, x = p.x - t.z * lat, z = p.z + t.x * lat; c.pos.push(x, yAt(route, u) + bump(u, lat) + .02 - (Math.abs(a) === 1 ? .12 : 0), z); c.uv.push((a + 1) / 2, u * length / 9); }
      for (const e of [-1, 1]) { const top = yAt(route, u) + bump(u, e * half * .93) - .02; c.skirt.push(p.x - t.z * e * half * .93, top, p.z + t.x * e * half * .93);
        const ox = p.x - t.z * e * (half + .5), oz = p.z + t.x * e * (half + .5); c.skirt.push(ox, clamp(heightAt(ox, oz) - .06, top - 1.5, top - .04), oz); }
      for (let k = 0; k < 4; k++) c.skirtUv.push(k % 2 ? .9 : 0, u * length / 1.6);
      if (c.rows) { const n = across.length, b = (c.rows - 1) * n; for (let k = 0; k < n - 1; k++) c.idx.push(b + k, b + k + 1, b + n + k, b + k + 1, b + n + k + 1, b + n + k); }
      c.rows++;
    };
    if (!cur || cur.kind !== kind) { if (cur) addRow(cur); flush(); cur = { kind, pos: [], uv: [], idx: [], skirt: [], skirtUv: [], rows: 0 }; }
    addRow(cur);
  }
  flush();
}

// ---------- water ----------
export function waterMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: { value: 0 }, dim: { value: 1 }, deep: { value: new THREE.Color(0x1d5f6e) }, shallow: { value: new THREE.Color(0x63a7a0) }, sky: { value: new THREE.Color(0xd8ecf6) }, mirrorMap: { value: null }, mirrorMatrix: { value: new THREE.Matrix4() }, mirrorOn: { value: 0 }, boats: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) } },
    vertexShader: `uniform float time; varying vec2 vUv; varying vec3 vW;
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0);
        w.y += sin(w.x*1.7 + time*1.9)*0.018 + sin(w.z*2.3 - time*2.6)*0.022;
        vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float time, dim; uniform vec3 deep, shallow, sky; uniform vec4 boats[4]; uniform sampler2D mirrorMap; uniform mat4 mirrorMatrix; uniform float mirrorOn; varying vec2 vUv; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float waves(vec2 p){ return n(p*0.9 + vec2(0.0, -time*1.1))*0.6 + n(p*2.3 + vec2(time*0.4, -time*1.9))*0.3 + n(p*5.1 - vec2(time*0.9, time*2.2))*0.1; }
      void main(){
        vec2 p = vW.xz; float e = 0.12;
        float a = waves(p), dx = waves(p+vec2(e,0.0)) - a, dz = waves(p+vec2(0.0,e)) - a;
        vec3 nr = normalize(vec3(-dx*1.6, 1.0*e*4.0, -dz*1.6));
        vec3 view = normalize(cameraPosition - vW);
        float fres = pow(1.0 - clamp(dot(nr, view), 0.0, 1.0), 3.0);
        float edge = vUv.y;                                  // 0 middle, 1 bank
        vec3 col = mix(deep, shallow, smoothstep(0.2, 1.0, edge));
        col = mix(col, sky, clamp(fres*0.75, 0.0, 0.8));
        if (mirrorOn > 0.5) {                                // the car, the banks and the sky, upside down and rippled
          vec4 mp = mirrorMatrix * vec4(vW, 1.0); vec2 muv = mp.xy / mp.w + nr.xz * 0.055;
          col = mix(col, texture2D(mirrorMap, muv).rgb, clamp(0.38 + fres*0.6, 0.0, 0.85));
        }
        vec3 sun = normalize(vec3(-0.5, 0.75, 0.35));
        col += vec3(1.0, 0.96, 0.85) * pow(max(dot(reflect(-sun, nr), view), 0.0), 140.0) * 0.8;
        float foam = smoothstep(0.68, 0.84, waves(p*2.0)) * smoothstep(0.75, 0.98, edge) * 0.7;
        foam += smoothstep(0.74, 0.82, n(vec2(p.x*2.2, p.y*0.55 - time*1.4))) * 0.14;
        for (int i = 0; i < 4; i++) {                        // foam round and behind whatever is in the water
          vec4 b = boats[i]; if (b.w <= 0.0) continue;
          vec2 q = p - b.xy, f = vec2(sin(b.z), cos(b.z)); float along = dot(q, f), side = dot(q, vec2(-f.y, f.x));
          float ring = length(vec2(side/1.15, along/2.45));
          foam += b.w * 0.7 * smoothstep(0.24, 0.0, abs(ring - 1.05 - 0.07*sin(time*6.0 + along*4.0))) * (0.5 + 0.8*n(p*5.0 - time*3.0));
          float back = -along - 1.6;
          if (back > 0.0 && back < 7.0) foam += b.w * (1.0 - back/7.0) * (smoothstep(0.34, 0.0, abs(abs(side) - 0.8 - back*0.42)) + 0.45*smoothstep(1.0, 0.0, abs(side))) * (0.4 + n(p*4.0 + time*2.0));
        }
        col = mix(col, vec3(0.94, 0.98, 0.97), clamp(foam, 0.0, 0.92));
        gl_FragColor = vec4(col * dim, clamp(0.7 + fres*0.25 + foam, 0.0, 0.96) * (1.0 - smoothstep(0.96, 1.0, edge)));
      }`
  });
}
// a strip of water down the river, uv.y = 0 in the middle and 1 at the banks
export function riverMesh(riverX, z0, z1, half, y, mat) {
  const nz = 320, nx = 12, pos = [], uv = [], idx = [];
  for (let j = 0; j <= nz; j++) { const z = z0 + (z1 - z0) * j / nz; for (let i = 0; i <= nx; i++) { const a = i / nx * 2 - 1; pos.push(riverX(z) + a * half, y, z); uv.push(j / nz, Math.abs(a)); } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
export function lakeMesh(mat) {
  const g = new THREE.RingGeometry(.01, 12, 72, 10).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0, Math.hypot(p.getX(i), p.getZ(i)) / 12);
  return new THREE.Mesh(g, mat);
}
