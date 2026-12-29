// Every car has a picture drawn in advance from the same 3D model the Expedition uses
// (expedition/thumbs/<id>.webp). Only a car without one is drawn here.
export function hydrate(findCar) {
  let paint = null, failed = false, busy = false;
  const queue = [];
  async function work() {
    const img = queue.shift();
    if (img?.isConnected && !failed) {
      try { paint = paint || (await import('/expedition/carpics.js')).createPainter(); img.src = paint(findCar(+img.dataset.car)); }
      catch (e) { console.warn('car picture', e); failed = true; }
    }
    busy = queue.length > 0;
    if (busy) setTimeout(work, 50);
  }
  const watch = () => document.querySelectorAll('img[data-car]:not([data-watched])').forEach(img => {
    img.dataset.watched = '1'; img.loading = 'lazy'; img.decoding = 'async';
    img.addEventListener('error', () => { queue.push(img); if (!busy) { busy = true; setTimeout(work, 0); } }, { once: true });
    img.src = `/expedition/thumbs/${+img.dataset.car}.webp`;
  });
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
  watch();
}
