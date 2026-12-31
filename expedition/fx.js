// Breakdowns you can see: bonnets fly up, wheels come off, water sprays, the driver gets out.
import * as THREE from '/vendor/three.module.js';
import * as T from './toys.js';

function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) { const x = 64 + Math.cos(i * 2.4) * 22 * (i % 3) / 2, y = 64 + Math.sin(i * 2.4) * 22 * (i % 3) / 2, gr = g.createRadialGradient(x, y, 2, x, y, 34); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function word(text, fill) {                         // a sound-effect sticker, like on a toy box
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.translate(256, 128); g.rotate(-.1); g.beginPath();
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, r = i % 2 ? 1 : .76; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 246 * r, Math.sin(a) * 118 * r); }
  g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 9; g.strokeStyle = '#111'; g.stroke();
  g.font = 'italic 900 82px "Barlow Condensed", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeText(text, 0, 4, 370); g.fillStyle = '#fff'; g.fillText(text, 0, 4, 370);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
}

export function effects(scene, water = -.2) {
  const tex = puffTexture(), bits = [], marks = [], chunk = new THREE.IcosahedronGeometry(1, 0);
  let jobs = [];
  const rand = Math.random;
  function puff(p, color, n, { up = 2, out = 1, size = .5, life = 1, grow = 1, gravity = 0, solid = false, glow = false } = {}) {
    for (let i = 0; i < n; i++) {
      const m = solid ? new THREE.Mesh(chunk, new THREE.MeshStandardMaterial({ color, roughness: .5, transparent: true, emissive: glow ? color : 0 })) : new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending, rotation: rand() * 6 }));
      m.position.copy(p).add(new THREE.Vector3((rand() - .5) * .5, rand() * .3, (rand() - .5) * .5)); const s = size * (.6 + rand() * .8); m.scale.setScalar(s);
      scene.add(m); bits.push({ m, s, life: life * (.7 + rand() * .6), age: 0, grow, gravity, v: new THREE.Vector3((rand() - .5) * out * 2, up * (.5 + rand()), (rand() - .5) * out * 2) });
    }
  }
  const at = (it, x, y, z) => it.holder.localToWorld(new THREE.Vector3(x, y, z));
  function mark(it, w = .28, l = .9, colour = 0x231a14) {                 // tyre and skid marks left on the table
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: .45, depthWrite: false }));
      m.position.copy(at(it, s * .75, .05, -1.2)); m.rotation.y = it.holder.rotation.y; scene.add(m); marks.push(m);
      if (marks.length > 260) { const old = marks.shift(); scene.remove(old); old.geometry.dispose(); old.material.dispose(); }
    }
  }
  // splats of mud stay on the paint for the rest of the trip
  function muddy(it, n, colour = 0x8a4a24) {
    const { model } = it, box = new THREE.Box3().setFromObject(model.chassis), ray = new THREE.Raycaster();
    const solid = []; model.chassis.traverse(o => { if (o.isMesh && !o.userData.mud) solid.push(o); });
    const centre = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    for (let i = 0; i < n; i++) {
      const target = new THREE.Vector3(centre.x + (rand() - .5) * size.x, box.min.y + rand() * rand() * size.y * .8 + .1, centre.z + (rand() - .5) * size.z);
      const from = new THREE.Vector3(centre.x + (rand() - .5) * size.x * 3, target.y + rand(), centre.z + (rand() - .5) * size.z * 1.6);
      ray.set(from, target.sub(from).normalize()); const h = ray.intersectObjects(solid, false)[0]; if (!h) continue;
      const m = new THREE.Mesh(chunk, T.matte(colour)); m.userData.mud = true;
      model.chassis.add(m); m.position.copy(model.chassis.worldToLocal(h.point.clone())); const s = .04 + rand() * .09; m.scale.set(s, s * .6, s); m.lookAt(from);
    }
  }
  function sticker(it, text, fill) {
    const s = word(text, fill); scene.add(s); let t = 0;
    jobs.push({ it: null, run(dt) { t += dt; const k = Math.min(1, t * 6), pop = k < 1 ? k * 1.25 : 1 + .25 * Math.max(0, 1 - (t - .17) * 6); s.scale.set(3.1 * pop, 1.55 * pop, 1); s.position.copy(it.holder.position).add(new THREE.Vector3(0, 5 + t * .35, 0)); s.material.opacity = Math.max(0, Math.min(1, (2.4 - t) * 2)); return t < 2.4; }, end() { scene.remove(s); s.material.map.dispose(); s.material.dispose(); } });
  }
  function driver(it, colour = 0xf2b311) {           // gets out, scratches his head, puts out a triangle
    const p = T.person(colour); scene.add(p); const tri = new THREE.Group(); let t = 0;
    for (const [x, y, r] of [[0, .08, 0], [-.19, .4, 1.047], [.19, .4, -1.047]]) T.put(tri, new THREE.BoxGeometry(.78, .09, .06), T.enamel(0xe0141c, { emissive: 0x60050a }), x, y, 0).rotation.z = r;
    scene.add(tri); const back = at(it, -.2, 0, -5); tri.position.copy(back); tri.rotation.y = it.holder.rotation.y;
    jobs.push({ it, run(dt) { t += dt; const k = Math.min(1, t * 1.3); p.position.copy(at(it, 1.0 + k * .9, 0, .3 + k * 1.6)); p.rotation.y = it.holder.rotation.y - 2.2; p.userData.arm.rotation.z = k >= 1 ? 2.5 + Math.sin(t * 9) * .22 : 0; return true; }, end() { scene.remove(p, tri); } });
  }
  function bonnet(it) {
    const { model } = it, s = model.spec, h = s.hood || { y: s.h * .56, z0: s.len * .17, z1: s.len * .44 }, y = h.y, len = Math.max(.6, h.z1 - h.z0), mid = (h.z0 + h.z1) / 2;
    const hinge = new THREE.Group(); hinge.position.set(0, y + .05, h.z0); model.chassis.add(hinge);
    const lid = new THREE.Mesh(T.cast(s.wid * .74, .045, len, .02), model.mats.paint); lid.position.set(0, .02, len / 2); hinge.add(lid);
    const bay = new THREE.Mesh(new THREE.BoxGeometry(s.wid * .62, .07, len * .85), model.mats.trim); bay.position.set(0, y + .02, mid); model.chassis.add(bay);
    const block = new THREE.Mesh(new THREE.BoxGeometry(s.wid * .3, .14, len * .4), model.mats.disc); block.position.set(0, y + .09, mid); model.chassis.add(block);
    let t = 0; jobs.push({ it, run(dt) { t += dt; hinge.rotation.x = -Math.min(1.05, t * 3.2) + (t > .35 && t < 1 ? Math.sin(t * 28) * .06 * (1 - t) : 0); return true; }, end() { model.chassis.remove(hinge, bay, block); } });
  }
  function smoke(it, colour, z, fire) {
    let acc = 0; jobs.push({ it, run(dt) { acc += dt; if (acc > .09) { acc = 0; const p = at(it, (rand() - .5) * .5, it.model.spec.h * .7, z); puff(p, colour, 1, { up: 2.4, out: .35, size: .36, life: 1.9, grow: 1.3 }); if (fire) puff(p, rand() > .5 ? 0xff7a12 : 0xffc21a, 2, { up: 1.6, out: .25, size: .5, life: .4, grow: -.4, glow: true }); } return true; }, end() {} });
  }
  function wheelOff(it) {
    const w = it.model.wheels.find(q => q.front && q.pivot.position.x > 0) || it.model.wheels[0];
    const loose = w.pivot.clone(true); scene.add(loose); const home = w.pivot; home.visible = false;
    const start = at(it, home.position.x, home.position.y, home.position.z), dir = at(it, 4.2, 0, 3).sub(at(it, 0, 0, 0)).normalize(); let t = 0;
    jobs.push({ it, run(dt) {
      t += dt; const d = 6.5 * (1 - Math.exp(-t * .9)), flop = Math.max(0, Math.min(1, (t - 2.1) * 2));
      loose.position.copy(start).addScaledVector(dir, d); loose.position.y = start.y + Math.abs(Math.sin(t * 6)) * 1.1 * Math.exp(-t * 1.8) - flop * w.r * .6;
      loose.rotation.set(0, Math.atan2(dir.x, dir.z) + Math.sin(t * 7) * .25 * Math.min(1, t), flop * 1.5); loose.children[0].rotation.x = d / w.r;
      it.sag = Math.min(1, t * 5);
      if (t < .8 && rand() < .8) puff(at(it, home.position.x, .1, home.position.z), 0xffb327, 3, { up: 2.5, out: 3, size: .09, life: .5, gravity: 14, solid: true, glow: true });
      return true; }, end() { scene.remove(loose); home.visible = true; it.sag = 0; } });
  }
  function splash(it, big) {                                // a crown of drops; the river shader draws the foam
    const p = it.holder.position.clone(); p.y = water + .08;
    for (let i = 0; i < (big ? 150 : 80); i++) {
      const a = rand() * Math.PI * 2, r = .9 + rand() * .8, out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const v = out.clone().multiplyScalar(.6 + rand() * (big ? 3 : 2)); v.y = 1.5 + rand() * (big ? 6 : 4);
      throwDrop(p.clone().addScaledVector(out, r), v, .02 + rand() * .04);
    }
    puff(p, 0xeaf7fb, 3, { up: .6, out: 2.4, size: .35, life: .5, grow: .7 });
  }
  function eyes(it) {                                 // something watching from the bushes
    const g = new THREE.Group(); for (const [x, z] of [[-5.5, 4], [6, 6], [-4, -3]]) for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe8ff5a })); e.position.copy(at(it, x + s * .28, 1.1, z)); g.add(e); }
    scene.add(g); let t = 0; jobs.push({ it, run(dt) { t += dt; g.visible = t > .8 && (t % 2.3) > .16; return true; }, end() { scene.remove(g); } });
  }
  function hazards(it) {
    const s = it.model.spec, lamps = [];
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffa012 })); m.position.set(x * s.wid * .47, s.h * .45, z * s.len * .46); it.model.chassis.add(m); lamps.push(m); }
    let t = 0; jobs.push({ it, run(dt) { t += dt; lamps.forEach(l => l.visible = t % .8 < .42); return true; }, end() { it.model.chassis.remove(...lamps); } });
  }

  // water thrown off the wheels as long bright drops, and a bow wave at the nose
  const dropGeo = new THREE.SphereGeometry(1, 6, 4), dropMat = new THREE.MeshStandardMaterial({ color: 0xdff4fb, roughness: .05, metalness: .2, transparent: true, opacity: .85, emissive: 0x20333c });
  const spray = [], up = new THREE.Vector3(0, 1, 0);
  function throwDrop(p, v, s) {
    if (spray.length > 420) return;
    const m = new THREE.Mesh(dropGeo, dropMat); m.position.copy(p); scene.add(m); spray.push({ m, v, s });
  }
  function wade(it, speed, dt, entering) {
    const h = it.holder.rotation.y, fwd = new THREE.Vector3(Math.sin(h), 0, Math.cos(h)), side = new THREE.Vector3(fwd.z, 0, -fwd.x), p = it.holder.position;
    const n = entering ? 70 : Math.floor(speed * 260 * dt + rand());
    for (let i = 0; i < n; i++) {
      const s = rand() > .5 ? 1 : -1, z = entering ? 1.9 : rand() < .7 ? 1.45 + rand() * .5 : -1.2 + rand() * .4;
      const at_ = p.clone().addScaledVector(fwd, z).addScaledVector(side, s * .85); at_.y = water + .04;
      const v = side.clone().multiplyScalar(s * (1.2 + rand() * 2.6)).addScaledVector(fwd, (rand() - .1) * 2.2 * (speed + .3)); v.y = 1.6 + rand() * (entering ? 5 : 3.4) * (speed + .35);
      throwDrop(at_, v, .022 + rand() * .045);
    }
    if (speed > .1 && rand() < dt * 26) { const at_ = p.clone().addScaledVector(fwd, 2.1); at_.y = water + .1; puff(at_, 0xf2fcff, 1, { up: .5, out: 1.1, size: .55, life: .5, grow: 1.4 }); }
  }
  function stepSpray(dt) {
    for (let i = spray.length - 1; i >= 0; i--) {
      const d = spray[i]; d.v.y -= 13 * dt; d.m.position.addScaledVector(d.v, dt);
      const len = d.v.length(); d.m.quaternion.setFromUnitVectors(up, d.v.clone().normalize()); d.m.scale.set(d.s, d.s * (1 + len * .5), d.s);
      if (d.m.position.y < water - .05) { scene.remove(d.m); spray.splice(i, 1); }
    }
  }
  return {
    puff, mark, muddy, splash, wade,
    // something goes wrong on the move: show it, and let the car carry on
    passing(it, kind, { bad }) {
      const fume = (colour, seconds) => { let t = 0, acc = 0; jobs.push({ it, run(dt) { t += dt; acc += dt; if (acc > .08) { acc = 0; puff(at(it, 0, it.model.spec.h * .7, it.model.spec.len * .3), colour, 1, { up: 2.2, out: .4, size: .4, life: 1.3, grow: 1.3 }); } return t < seconds; }, end() {} }); };
      if (kind === 'overheat') { sticker(it, 'PSSSHT!', '#1656c4'); fume(bad ? 0x4a4644 : 0xffffff, 2.6); }
      if (kind === 'wheel') { sticker(it, 'BANG!', '#d8262c'); it.hop = 1; puff(it.holder.position, 0xc08a5e, 16, { up: 1.5, out: 3, size: 1, life: 1.2 }); }
      if (kind === 'stuck') { sticker(it, 'SPLOOSH!', '#1697c9'); splash(it, true); if (bad) fume(0xffffff, 2); }
      if (kind === 'splash') { sticker(it, 'SPLASH!', '#1697c9'); splash(it, false); }
      if (kind === 'slide') { sticker(it, 'SKRRRT!', '#f08a12'); it.whirl = 1; muddy(it, 90); }
      if (kind === 'mud') { sticker(it, 'SQUELCH!', '#8a4a24'); muddy(it, 60); puff(it.holder.position, 0x8a3f1e, 30, { up: 4, out: 2.5, size: .14, life: 1, gravity: 13, solid: true }); }
      if (kind === 'scrape') { sticker(it, 'CRUNCH!', '#6b4a2f'); puff(it.holder.position, 0xffb327, 34, { up: 2, out: 3.5, size: .08, life: .7, gravity: 14, solid: true, glow: true }); it.hop = 1; }
      if (kind === 'dark') { sticker(it, bad ? 'CLONK!' : 'CLINK.', '#5b2d8c'); if (bad) fume(0x8b8785, 2); }
      if (kind === 'go') puff(it.holder.position, 0xb98d5e, 8, { up: 1, out: 2, size: .9, life: 1 });
    },
    breakdown(it, kind, { saved, bad }) {
      const s = it.model.spec;
      if (kind === 'overheat') { sticker(it, 'PSSSHT!', '#1656c4'); bonnet(it); smoke(it, bad ? 0x4a4644 : 0xffffff, s.len * .32, bad); driver(it); hazards(it); }
      if (kind === 'wheel') { sticker(it, 'BANG!', '#d8262c'); wheelOff(it); driver(it); hazards(it); puff(it.holder.position, 0xc08a5e, 16, { up: 1.5, out: 3, size: 1, life: 1.2 }); }
      if (kind === 'stuck') { sticker(it, 'SPLOOSH!', '#1697c9'); splash(it, true); driver(it); hazards(it); it.sink = .3; it.bob = true; if (bad) smoke(it, 0xffffff, s.len * .32); }
      if (kind === 'splash') { sticker(it, 'SPLASH!', '#1697c9'); splash(it, false); }
      if (kind === 'slide') { sticker(it, 'SKRRRT!', '#f08a12'); it.whirl = 1; muddy(it, 90); }
      if (kind === 'mud') { sticker(it, 'SQUELCH!', '#8a4a24'); muddy(it, 60); puff(it.holder.position, 0x8a3f1e, 30, { up: 4, out: 2.5, size: .14, life: 1, gravity: 13, solid: true }); }
      if (kind === 'scrape') { sticker(it, 'CRUNCH!', '#6b4a2f'); puff(it.holder.position, 0xffb327, 34, { up: 2, out: 3.5, size: .08, life: .7, gravity: 14, solid: true, glow: true }); it.hop = 1; }
      if (kind === 'dark') { sticker(it, saved ? 'CLINK.' : 'CLONK!', '#5b2d8c'); eyes(it); hazards(it); driver(it); if (bad) smoke(it, 0x8b8785, s.len * .32); }
      if (kind === 'go') puff(it.holder.position, 0xb98d5e, 8, { up: 1, out: 2, size: .9, life: 1 });
    },
    // the car is mended (or given up on) and moves again
    recover(it) { jobs = jobs.filter(j => { if (j.it !== it) return true; j.end(); return false; }); it.sink = 0; it.bob = false; it.sag = 0; it.whirl = 0; },
    reset() { for (const d of spray.splice(0)) scene.remove(d.m); jobs.forEach(j => j.end()); jobs = []; for (const m of marks.splice(0)) scene.remove(m); for (const b of bits.splice(0)) scene.remove(b.m); },
    step(dt) {
      stepSpray(dt);
      jobs = jobs.filter(j => { if (j.run(dt)) return true; j.end(); return false; });
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.age += dt; b.v.y -= b.gravity * dt; b.m.position.addScaledVector(b.v, dt); b.m.scale.setScalar(Math.max(.01, b.s * (1 + b.grow * b.age))); b.m.material.opacity = Math.max(0, 1 - b.age / b.life); if (b.age > b.life) { scene.remove(b.m); b.m.material.dispose(); bits.splice(i, 1); } }
    }
  };
}
