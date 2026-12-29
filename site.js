// Small things every page needs: a notice when the signal drops, keyboard access, and the offline page.
(() => {
  const bar = document.createElement('div');
  bar.setAttribute('role', 'status');
  bar.textContent = 'No internet connection. Nothing will save until you are back online.';
  bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:10000;padding:10px 14px;text-align:center;font:600 15px system-ui,sans-serif;background:#ffe600;color:#07000f';
  const net = () => navigator.onLine ? bar.remove() : document.body.appendChild(bar);
  addEventListener('online', net); addEventListener('offline', net); net();

  // things you can tap but which are not real buttons or links
  const CLICKY = '.car-card, .nav-links a[data-tab], .logo[data-tab], .username-link';
  const reach = () => document.querySelectorAll(CLICKY).forEach(el => {
    if (el.hasAttribute('tabindex')) return;
    el.tabIndex = 0; el.setAttribute('role', 'button');
  });
  new MutationObserver(reach).observe(document.body, { childList: true, subtree: true }); reach();
  addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.(CLICKY)) { e.preventDefault(); e.target.click(); }
  });
  const style = document.createElement('style');
  style.textContent = ':focus-visible{outline:2px solid #00f0ff!important;outline-offset:2px}';
  document.head.appendChild(style);

  // the Expedition cannot run without 3D graphics, so say so instead of showing an empty table
  const intro = location.pathname.startsWith('/expedition') && document.getElementById('intro');
  if (intro && !document.createElement('canvas').getContext('webgl2')) {
    intro.textContent = 'This device or browser cannot show 3D graphics, so the Expedition will not run here. Try an up to date Chrome, Safari or Firefox. The daily challenge on the home page still works.';
    document.getElementById('start').hidden = true;
  }

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
