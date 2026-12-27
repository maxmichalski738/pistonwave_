// Draws each car card's picture from its own 3D model, only when the card is on screen.
// Until then (or if 3D is unavailable) the simple picture from car-art.js stays in place.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { makeCar, disposeCar } from './cars3d.js';

const W = 480, H = 240;

// a small photo studio, so the paint has something to reflect
function studio(renderer) {
  const room = new THREE.Scene();
  room.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0x3a3450, side: THREE.BackSide })));
  const panel = (w, h, x, y, z, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  panel(12, 8, 0, 5.8, 0, 3.2); panel(8, 2.5, -9, 2, 3, 2.2); panel(8, 2.5, 9, 2.5, -2, 1.6); panel(6, 2, 0, 1.5, 9.5, 1.3);
  return new THREE.PMREMGenerator(renderer).fromScene(room, .02).texture;
}

export function createPainter(turn = .74, lift = .27) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  for (const [c, i, x, y, z] of [[0xffffff, 1.5, -4, 7, 6], [0xff2bd6, 2.0, 6, 2, -5], [0x00f0ff, 1.3, -7, 2, -3]]) {
    const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l);
  }
  const cam = new THREE.PerspectiveCamera(22, W / H, .1, 100);
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'), grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  grad.addColorStop(0, 'rgba(0,0,0,.85)'); grad.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3, 5.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .01; scene.add(shadow);
  const dir = new THREE.Vector3(-Math.sin(turn), lift, Math.cos(turn)).normalize();

  return function paint(car) {
    const m = makeCar(car); scene.add(m.root);
    const box = new THREE.Box3().setFromObject(m.root), c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    const dist = Math.max(7.4, size.z * 1.72, size.y * 5);
    cam.position.copy(c).addScaledVector(dir, dist); cam.lookAt(c.x, c.y - .04, c.z);
    shadow.scale.set(size.x / 2.2, size.z / 4.6, 1);
    renderer.render(scene, cam);
    const url = renderer.domElement.toDataURL('image/webp', .85);
    scene.remove(m.root); disposeCar(m);
    return url;
  };
}

export function hydrate(findCar) {
  let paint = null, failed = false, busy = false;
  const cache = new Map(), queue = [];
  function work() {
    const end = performance.now() + 24;
    while (queue.length && performance.now() < end) {
      const img = queue.shift();
      if (!img.isConnected) continue;
      const id = +img.dataset.car;
      try {
        if (!cache.has(id)) { paint = paint || createPainter(); cache.set(id, paint(findCar(id))); }
        img.src = cache.get(id); img.dataset.done = '1';
      } catch (e) { console.warn('car picture', e); failed = true; queue.length = 0; }
    }
    busy = queue.length > 0;
    if (busy) setTimeout(work, 16);
  }
  const seen = new IntersectionObserver(list => {
    for (const e of list) if (e.isIntersecting && !failed) { seen.unobserve(e.target); queue.push(e.target); }
    if (queue.length && !busy) { busy = true; setTimeout(work, 0); }
  }, { rootMargin: '300px' });
  const watch = () => document.querySelectorAll('img[data-car]:not([data-watched])').forEach(img => {
    img.dataset.watched = '1';
    const id = +img.dataset.car;
    if (cache.has(id)) { img.src = cache.get(id); img.dataset.done = '1'; } else seen.observe(img);
  });
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
  watch();
}
