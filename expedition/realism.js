// What turns the toy table into somewhere you could believe in: a real sky that lights everything,
// noise and bumps in the ground, wet roads that shine, shade where things touch, a proper mirror in the
// water, stuff flying off all four wheels and shafts of light in the air.
import * as THREE from '/vendor/three.module.js';

// ---------- sky ----------
const LOOK = {                       // zenith, horizon, sun colour, cloud cover, grade: tint, lift, saturation
  jungle:   [0x3f79b8, 0xbfd3cf, 0xffe3b0, .55, [1.02, 1.01, .96], [0, .004, .008], 1.12],
  mountain: [0x2f66b4, 0xc6d8ee, 0xfff0d8, .38, [.97, 1.0, 1.06], [.004, .008, .02], 1.02],
  salt:     [0x4b86c4, 0xf0d9bc, 0xffd9a0, .14, [1.06, 1.0, .93], [.012, .006, 0], 1.04],
  city:     [0x6e8298, 0xb9c2c9, 0xffe9c8, .8, [.97, 1.0, 1.03], [.004, .008, .012], .98],
  airfield: [0x4f7db0, 0xc4d2da, 0xffe9c8, .66, [1.0, 1.0, 1.0], [0, .002, .006], 1.04],
  coast:    [0x2f78c2, 0xc9e2ec, 0xfff0cc, .42, [1.0, 1.01, 1.03], [0, .006, .012], 1.12],
  volcano:  [0x4a4458, 0xb8a096, 0xffc08a, .72, [1.03, .99, .95], [.008, .004, .004], 1.04]
};
export const look = theme => LOOK[theme.id] || LOOK.jungle;

const SKY_FRAG = `uniform vec3 top, low, sunC; uniform float cover, night, time; varying vec3 vD;
  float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n(p); p=p*2.03+vec2(7.1,3.3); a*=0.5; } return v; }
  void main(){
    vec3 d = normalize(vD); float up = max(d.y, 0.0);
    vec3 c = mix(low, top, pow(up, 0.55));
    vec3 s = normalize(vec3(-0.5, 0.7, 0.35));
    float sd = max(dot(d, s), 0.0);
    c += sunC * (pow(sd, 700.0)*6.0 + pow(sd, 12.0)*0.35);
    vec2 p = d.xz / (up + 0.18) * 1.6 + vec2(time*0.006, 0.0);
    float cl = smoothstep(1.0 - cover*0.85, 1.0 - cover*0.85 + 0.35, fbm(p)) * smoothstep(0.0, 0.12, up);
    vec3 cc = mix(low*1.12 + 0.1, vec3(1.0), 0.45) * (0.82 + 0.3*fbm(p*2.6+4.0));
    c = mix(c, cc, cl*0.88);
    c = mix(c, vec3(0.012, 0.018, 0.05) + vec3(0.7)*step(0.9965, h(floor(d.xz/(up+0.3)*260.0)))*up, night);
    gl_FragColor = vec4(c, 1.0);
  }`;

export function makeSky(renderer, theme) {
  const [top, low, sunC, cover] = look(theme);
  const uniforms = { top: { value: new THREE.Color(top) }, low: { value: new THREE.Color(low) }, sunC: { value: new THREE.Color(sunC) }, cover: { value: cover }, night: { value: 0 }, time: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: SKY_FRAG });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), mat); dome.renderOrder = -10; dome.frustumCulled = false;
  // the same sky, plus a little warm ground, is what every shiny surface reflects
  const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), mat));
  const floor = new THREE.Mesh(new THREE.CircleGeometry(49, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(theme.land[1]).multiplyScalar(.6) })); floor.position.y = -3; env.add(floor);
  for (const [x, y, z, k] of [[-30, 36, 22, 3.2], [35, 12, -20, 1.2]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(sunC).multiplyScalar(k) })); p.position.set(x, y, z); p.lookAt(0, 0, 0); env.add(p); }
  const pm = new THREE.PMREMGenerator(renderer), texture = pm.fromScene(env, .02).texture; pm.dispose();
  return { dome, uniforms, env: texture, horizon: new THREE.Color(low) };
}

// ---------- ground ----------
const NOISE = `
float rh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float rn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(rh(i),rh(i+vec2(1,0)),f.x), mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x), f.y); }
float rfbm(vec2 p){ return rn(p)*0.5 + rn(p*2.7)*0.28 + rn(p*7.9)*0.15 + rn(p*23.0)*0.07; }`;
// procedural soil and grass: colour broken up at four scales, a surface that catches the light, and snow that glows
export function groundMaterial(mat, theme) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.snowy = { value: theme.snowline ? 1 : theme.id === 'salt' ? .45 : 0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float snowy;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float nz = rfbm(vWp.xz*0.9), fine = rn(vWp.xz*14.0);
        diffuseColor.rgb *= 0.72 + 0.46*nz + 0.16*(fine-0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.14,1.02,0.82), smoothstep(0.5,0.75,rn(vWp.xz*0.23+9.0)));
        float white = snowy * smoothstep(0.55, 0.8, min(vColor.r, vColor.b));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e = 0.07; vec2 p = vWp.xz; float a = rfbm(p*2.2), dx = rfbm((p+vec2(e,0.0))*2.2)-a, dz = rfbm((p+vec2(0.0,e))*2.2)-a;
          vec3 bend = (viewMatrix * vec4(-dx, 0.0, -dz, 0.0)).xyz; normal = normalize(normal + bend * mix(2.6, 0.8, white)); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(0.10,0.16,0.30) * white * (0.35 + 0.65*rn(vWp.xz*0.6));
        { vec3 v = normalize(cameraPosition - vWp); float s = rh(floor(vWp.xz*22.0));
          totalEmissiveRadiance += vec3(1.6) * white * step(0.985, s) * step(0.55, fract(s*91.0 + dot(v.xz, vec2(7.0,5.0)))); }`);
  };
  mat.bumpScale = 1.2;
  return mat;
}
// a road's normal map comes from its own picture; wet worlds get puddles that are glass-smooth
export function roadMaps(canvas, kind, wet, rnd) {
  const W = canvas.width, H = canvas.height, src = canvas.getContext('2d').getImageData(0, 0, W, H).data;
  const nc = document.createElement('canvas'), rc = document.createElement('canvas'); nc.width = rc.width = W; nc.height = rc.height = H;
  const nx = nc.getContext('2d'), rx = rc.getContext('2d'), img = nx.createImageData(W, H), lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = src[i * 4 + 3] < 200 ? -1 : (src[i * 4] * .3 + src[i * 4 + 1] * .6 + src[i * 4 + 2] * .1) / 255;
  for (let y = 0; y < H; y++) { let mid = lum[y * W + W / 2]; for (let x = 0; x < W; x++) if (lum[y * W + x] < 0) lum[y * W + x] = Math.max(0, mid); }   // the ragged edge is not a cliff
  const strength = kind === 'tarmac' ? 1.6 : 4.5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const at = (a, b) => lum[((b + H) % H) * W + Math.max(0, Math.min(W - 1, a))];
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), o = (y * W + x) * 4;
    img.data[o] = (-dx / l * .5 + .5) * 255; img.data[o + 1] = (dy / l * .5 + .5) * 255; img.data[o + 2] = (1 / l * .5 + .5) * 255; img.data[o + 3] = 255;
  }
  nx.putImageData(img, 0, 0);
  const base = kind === 'tarmac' ? (wet ? 120 : 215) : kind === 'clay' ? (wet ? 110 : 225) : 235;
  rx.fillStyle = `rgb(${base},${base},${base})`; rx.fillRect(0, 0, W, H);
  const g = canvas.getContext('2d'); g.globalCompositeOperation = 'source-over';
  if (wet) for (let i = 0; i < (kind === 'tarmac' ? 9 : 13); i++) {
    const x = (rnd() < .5 ? 76 : 180) + rnd() * 36 - 18, y = rnd() * H, a = 8 + rnd() * 18, b = 18 + rnd() * 44;
    for (const [ctx, style] of [[rx, '#050505'], [g, 'rgba(20,34,48,.8)'], [nx, 'rgb(128,128,255)']]) { ctx.fillStyle = style; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); }
  }
  const tex = c => { const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  return { normalMap: tex(nc), roughnessMap: tex(rc) };
}

// ---------- shade where things touch ----------
let blobT;
function blob() {
  if (blobT) return blobT;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 63);
  gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(.55, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return blobT = new THREE.CanvasTexture(c);
}
export function contact(w, d, opacity = .9) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blob(), transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.renderOrder = 1; return m;
}
export function contacts(objects, height) {          // one mesh of soft shade under every building and prop
  const pos = [], uv = [], idx = [], box = new THREE.Box3();
  for (const o of objects) {
    box.setFromObject(o); const x = (box.min.x + box.max.x) / 2, z = (box.min.z + box.max.z) / 2, rx = (box.max.x - box.min.x) * .85 + .25, rz = (box.max.z - box.min.z) * .85 + .25;
    if (rx > 7 || rz > 7) continue;
    const base = pos.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x + a * rx, height(x + a * rx, z + b * rz) + .04, z + b * rz); uv.push((a + 1) / 2, (b + 1) / 2); }
    idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: blob(), transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
}

// ---------- off every wheel ----------
export function spray(scene, max = 900) {
  const pos = new Float32Array(max * 3), col = new Float32Array(max * 3), dat = new Float32Array(max * 2), vel = new Float32Array(max * 3), age = new Float32Array(max).fill(9), life = new Float32Array(max), size = new Float32Array(max), grav = new Float32Array(max);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('col', new THREE.BufferAttribute(col, 3)); g.setAttribute('dat', new THREE.BufferAttribute(dat, 2));
  const mat = new THREE.ShaderMaterial({ uniforms: { px: { value: 600 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec3 col; attribute vec2 dat; uniform float px; varying vec3 vC; varying float vA; void main(){ vC = col; vA = dat.y; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = dat.x * px / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord-0.5)*2.0; float a = smoothstep(1.0, 0.25, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vC, a); }' });
  const points = new THREE.Points(g, mat); points.frustumCulled = false; scene.add(points);
  let next = 0; const c = new THREE.Color();
  return {
    mat,
    emit(p, v, colour, s, l, gravity = 0) { const i = next; next = (next + 1) % max; pos.set([p.x, p.y, p.z], i * 3); vel.set([v.x, v.y, v.z], i * 3); c.set(colour); col.set([c.r, c.g, c.b], i * 3); age[i] = 0; life[i] = l; size[i] = s; grav[i] = gravity; },
    step(dt) {
      for (let i = 0; i < max; i++) {
        if (age[i] >= life[i]) { dat[i * 2 + 1] = 0; continue; }
        age[i] += dt; const k = age[i] / life[i]; vel[i * 3 + 1] -= grav[i] * dt;
        for (let a = 0; a < 3; a++) pos[i * 3 + a] += vel[i * 3 + a] * dt;
        const solid = grav[i] > 4; dat[i * 2] = size[i] * (solid ? 1 : 1 + k * 3); dat[i * 2 + 1] = Math.max(0, 1 - k) * (solid ? .95 : .5);
      }
      for (const n of ['position', 'col', 'dat']) g.attributes[n].needsUpdate = true;
    }
  };
}

// ---------- you can see the air ----------
export function shafts(scene, theme) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  const across = g.createLinearGradient(0, 0, 64, 0); across.addColorStop(0, 'rgba(255,255,255,0)'); across.addColorStop(.5, 'rgba(255,255,255,1)'); across.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = across; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-in'; const down = g.createLinearGradient(0, 0, 0, 256); down.addColorStop(0, 'rgba(0,0,0,0)'); down.addColorStop(.35, 'rgba(0,0,0,1)'); down.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = down; g.fillRect(0, 0, 64, 256);
  const map = new THREE.CanvasTexture(c), group = new THREE.Group(), [, , sunC] = look(theme);
  const along = new THREE.Vector3(-.5, .7, .35).normalize();
  const beams = Array.from({ length: 14 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + (i % 4) * .8, 22), new THREE.MeshBasicMaterial({ map, color: sunC, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.userData = { dx: ((i * 7919) % 41) - 20, dz: ((i * 3571) % 43) - 21, k: .55 + (i % 5) * .12 }; group.add(m); return m;
  });
  scene.add(group);
  const x = new THREE.Vector3(), z = new THREE.Vector3(), basis = new THREE.Matrix4();
  return { group, update(p, camera, strength, time) {
    group.visible = strength > .02; if (!group.visible) return;
    for (const m of beams) {
      const d = m.userData, wx = Math.round((p.x - d.dx) / 42) * 42 + d.dx, wz = Math.round((p.z - d.dz) / 44) * 44 + d.dz;   // fixed in the world, not glued to the car
      m.position.set(wx, p.y, wz).addScaledVector(along, 8);
      z.copy(camera.position).sub(m.position); z.addScaledVector(along, -z.dot(along)).normalize(); x.crossVectors(along, z);
      basis.makeBasis(x, along, z); m.quaternion.setFromRotationMatrix(basis);
      const near = Math.min(1, m.position.distanceTo(camera.position) / 16);
      m.material.opacity = strength * d.k * near * (.11 + .03 * Math.sin(time * .7 + d.dx));
    }
  } };
}

// ---------- puddles and rivers that mirror ----------
export function mirror(renderer, scene, water, level, scale = .5) {
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }), cam = new THREE.PerspectiveCamera(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -level + .02), size = new THREE.Vector2();
  const dir = new THREE.Vector3(), up = new THREE.Vector3(), meshes = [];
  scene.traverse(o => { if (o.material === water) meshes.push(o); });
  water.uniforms.mirrorMap.value = target.texture;
  return { render(camera, on) {
    water.uniforms.mirrorOn.value = on ? 1 : 0; if (!on) return;
    renderer.getDrawingBufferSize(size); const w = Math.round(size.x * scale), h = Math.round(size.y * scale);
    if (target.width !== w || target.height !== h) target.setSize(w, h);
    camera.updateMatrixWorld(); camera.getWorldDirection(dir); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    cam.position.copy(camera.position); cam.position.y = 2 * level - cam.position.y;
    cam.up.set(up.x, -up.y, up.z); dir.y = -dir.y; cam.lookAt(dir.add(cam.position)); cam.updateMatrixWorld();
    cam.projectionMatrix.copy(camera.projectionMatrix);
    water.uniforms.mirrorMatrix.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const clip = renderer.clippingPlanes, shadows = renderer.shadowMap.autoUpdate;
    meshes.forEach(m => m.visible = false); renderer.clippingPlanes = [plane]; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(target); renderer.render(scene, cam); renderer.setRenderTarget(null);
    meshes.forEach(m => m.visible = true); renderer.clippingPlanes = clip; renderer.shadowMap.autoUpdate = shadows;
  } };
}
