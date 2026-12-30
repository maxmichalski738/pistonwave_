// A die-cast casting of the 2009 (second generation, facelift) three-door Toyota Yaris.
// The body, lamps, glass, grille and interior are real geometry in yaris-xp90.glb, traced from photographs
// of the car by model/build.py. Wheels, materials and number plates are made here.
import * as THREE from '/vendor/three.module.js';

// ---------- the casting file (binary glTF: one mesh per material) ----------
async function loadGlb(url) {
  const buf = await (await fetch(url)).arrayBuffer(), dv = new DataView(buf), jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen))), bin = 20 + jsonLen + 8;
  const read = i => { const a = json.accessors[i], v = json.bufferViews[a.bufferView], T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType];
    return new T(buf.slice(bin + v.byteOffset, bin + v.byteOffset + a.count * (a.type === 'VEC3' ? 3 : 1) * T.BYTES_PER_ELEMENT)); };
  const out = {};
  for (const n of json.nodes) { const p = json.meshes[n.mesh].primitives[0], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(read(p.attributes.POSITION), 3)); g.setAttribute('normal', new THREE.BufferAttribute(read(p.attributes.NORMAL), 3));
    g.setIndex(new THREE.BufferAttribute(read(p.indices), 1)); g.computeBoundingBox(); g.userData.shared = true; out[n.name] = g; }
  return out;
}
// fetched only for the miniature test, so ordinary visitors never download it
const PARTS = window.__toy || /[?&]toy=1/.test(location.search) ? await loadGlb(new URL('./yaris-xp90.glb', import.meta.url)) : null;
const AXF = 1.1325, AXR = -1.3275, R = .301, TRACK = .735;

// enamel paint: a lacquer coat over a faintly pearly base, with a little road dust low down
function enamel(colour, dusty = true) {
  const m = new THREE.MeshPhysicalMaterial({ color: colour, metalness: .38, roughness: .27, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .95 });
  if (!dusty) return m;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vAt;
float yh(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9898,78.233,37.719)))*43758.5453); }
float yn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(yh(i),yh(i+vec3(1,0,0)),f.x), mix(yh(i+vec3(0,1,0)),yh(i+vec3(1,1,0)),f.x), f.y), mix(mix(yh(i+vec3(0,0,1)),yh(i+vec3(1,0,1)),f.x), mix(yh(i+vec3(0,1,1)),yh(i+vec3(1,1,1)),f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float spray = yn(vAt*7.0)*0.6 + yn(vAt*23.0)*0.4;
float dust = smoothstep(0.62, 0.24, vAt.y + (spray-0.5)*0.3) * (0.5 + 0.5*yn(vAt*61.0));
dust = clamp(dust, 0.0, 0.34);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25,0.16,0.085), dust);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor + (yn(vAt*90.0)-0.5)*0.07, 0.75, dust);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= (1.0-dust);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= (1.0 - dust);');
  };
  m.customProgramCacheKey = () => 'pw-enamel';
  return m;
}

function materials(colour) {
  const std = o => new THREE.MeshStandardMaterial(o), phys = o => new THREE.MeshPhysicalMaterial(o);
  const clear = o => phys({ transparent: true, depthWrite: false, clearcoat: 1, clearcoatRoughness: .02, ior: 1.5, ...o });
  return {
    paint: enamel(colour), solid: enamel(colour, false),
    glass: clear({ color: 0x1a2c33, roughness: .02, opacity: .42, envMapIntensity: 1.25 }),
    lens: clear({ color: 0xffffff, roughness: .02, opacity: .17, envMapIntensity: 1.8 }),
    tail: clear({ color: 0xd4000f, roughness: .05, opacity: .82, envMapIntensity: 1.4, emissive: 0x8a0008, emissiveIntensity: .35 }),
    tailclear: phys({ color: 0xd9d2cc, metalness: .45, roughness: .14, clearcoat: 1 }),
    trim: std({ color: 0x0d0d0f, roughness: .48 }), grille: std({ color: 0x050506, roughness: .75 }), grillebar: std({ color: 0x25262a, roughness: .32, metalness: .4 }),
    under: std({ color: 0x0b0b0c, roughness: .85 }), chrome: std({ color: 0xdfe3e8, metalness: 1, roughness: .13, envMapIntensity: 1.3 }),
    gap: std({ color: 0x14080a, roughness: .6 }), lensdome: std({ color: 0x9fb2c4, metalness: .9, roughness: .05, envMapIntensity: 1.6 }),
    amber: phys({ color: 0xe88a12, metalness: .35, roughness: .15, clearcoat: 1 }),
    platew: std({ color: 0xe4e5df, roughness: .35 }), platey: std({ color: 0xf0b800, roughness: .35 }),
    dash: std({ color: 0x1b1b1e, roughness: .55 }), seat: std({ color: 0x3a3d47, roughness: .95 }),
    rubber: std({ color: 0x151417, roughness: .82 }), rubberWall: std({ color: 0x1d1c20, roughness: .6 }),
    wheel: std({ color: 0xc3c6cb, metalness: .82, roughness: .27 }), shadow: std({ color: 0x060607, roughness: .9 })
  };
}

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

// steel wheel under the car's ten-slot wheel cover, on a 185/60 R15 tyre
function wheel(mats) {
  const spin = new THREE.Group(), W = .185, v2 = a => a.map(([x, y]) => new THREE.Vector2(x, y));
  const tyre = new THREE.LatheGeometry(v2([[.196, -.072], [.215, -.09], [.245, -.096], [.272, -.093], [.291, -.082], [.299, -.066], [.301, -.045], [.301, -.022], [.293, -.02], [.293, -.012], [.301, -.01], [.301, .01], [.293, .012], [.293, .02], [.301, .022], [.301, .045], [.299, .066], [.291, .082], [.272, .093], [.245, .096], [.215, .09], [.196, .072]]), 160);
  const P = tyre.attributes.position;
  for (let i = 0; i < P.count; i++) {                    // cross cuts in the shoulder tread
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), rad = Math.hypot(x, z), a = Math.atan2(z, x);
    if (rad > .289 && Math.abs(y) > .026) { const k = (((a + Math.abs(y) * 2.6) / (Math.PI * 2) * 52) % 1 + 1) % 1; if (k < .28) { const f = (rad - .008) / rad; P.setX(i, x * f); P.setZ(i, z * f); } }
  }
  tyre.computeVertexNormals(); tyre.rotateZ(Math.PI / 2);
  spin.add(new THREE.Mesh(tyre, mats.rubber));
  for (const side of [-1, 1]) {
    const face = new THREE.Group(); face.position.x = side * (W / 2 - .006); face.rotation.y = side * Math.PI / 2;
    for (const [r, t] of [[.226, .0035], [.262, .0025]]) { const rib = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 80), mats.rubberWall); rib.position.z = .002; face.add(rib); }
    const lip = new THREE.Mesh(new THREE.TorusGeometry(.19, .009, 12, 72), mats.wheel); lip.position.z = .002; face.add(lip);
    const back = new THREE.Mesh(new THREE.CircleGeometry(.186, 48), mats.shadow); back.position.z = -.03; face.add(back);
    const s = new THREE.Shape(); s.absarc(0, 0, .185, 0, Math.PI * 2);
    for (let i = 0; i < 10; i++) {                        // the ten slots, wider at the rim
      const a = i / 10 * Math.PI * 2, h = new THREE.Path(), at = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r];
      h.moveTo(...at(.083, -.13)); h.lineTo(...at(.150, -.19)); h.quadraticCurveTo(...at(.172, 0), ...at(.150, .19)); h.lineTo(...at(.083, .13)); h.quadraticCurveTo(...at(.070, 0), ...at(.083, -.13)); s.holes.push(h);
    }
    const cover = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .01, bevelEnabled: true, bevelThickness: .006, bevelSize: .004, bevelSegments: 3, curveSegments: 24 }), mats.wheel); cover.position.z = -.01; face.add(cover);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(.052, 28, 14), mats.wheel); hub.scale.z = .38; hub.position.z = .006; face.add(hub);
    const cap = new THREE.Mesh(new THREE.TorusGeometry(.022, .0035, 8, 28), mats.chrome); cap.position.z = .026; face.add(cap);
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .028, 8), mats.trim); valve.position.set(0, -.168, .008); face.add(valve);
    spin.add(face);
  }
  return spin;
}

function plateText(bg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#121214'; g.font = '700 100px "Barlow Condensed", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PW09 YAR', 256, 68, 470);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const CLEAR = new Set(['glass', 'lens', 'tail']);
export function buildYaris(colour = 0x92050d) {
  const root = new THREE.Group(), chassis = new THREE.Group(), wheels = [], mats = materials(colour);
  const add = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; chassis.add(m); return m; };
  for (const [name, geo] of Object.entries(PARTS)) { const m = add(new THREE.Mesh(geo, mats[name] || mats.trim), !CLEAR.has(name)); m.name = name; if (CLEAR.has(name)) m.renderOrder = name === 'glass' ? 2 : 1; }
  for (const [name, bg, dir] of [['platew', '#e4e5df', 1], ['platey', '#f0b800', -1]]) {
    const b = PARTS[name].boundingBox, p = add(new THREE.Mesh(new THREE.PlaneGeometry((b.max.x - b.min.x) * .94, (b.max.y - b.min.y) * .9), new THREE.MeshStandardMaterial({ map: plateText(bg), roughness: .35 })), false);
    p.position.set(0, (b.min.y + b.max.y) / 2, dir > 0 ? b.max.z + .0015 : b.min.z - .0015); if (dir < 0) p.rotation.y = Math.PI;
  }
  root.add(chassis);
  for (const x of [-TRACK, TRACK]) for (const [z, front] of [[AXF, true], [AXR, false]]) {
    const pivot = new THREE.Group(), spin = wheel(mats);
    spin.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    pivot.add(spin); pivot.position.set(x, R, z); root.add(pivot); wheels.push({ pivot, spin, front, r: R });
  }
  return { rigid: true, root, chassis, wheels, mats, spec: { len: 3.785, wid: 1.695, h: 1.53, r: R, wb: 2.46, type: 'closed' } };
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
  // the rack is clamped to the roof: four legs, rubber feet and a clamp bolt each
  const bolt = std({ color: 0xb8bcc2, metalness: .9, roughness: .3 });
  for (const x of [-.55, .55]) for (const z of [-.56, .42]) {
    g.add(tube([[x, .08, z], [x * 1.03, -.02, z], [x * 1.02, -.085, z]], .02, metal, 8), pebble(.085, .026, .13, .011, dark, x * 1.02, -.092, z));
    const n = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .02, 8), bolt); n.position.set(x * 1.02, -.07, z + .04); g.add(n);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
