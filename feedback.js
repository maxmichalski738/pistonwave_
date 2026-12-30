// A note straight back to the developer. Paste the Web3Forms access key here to switch it on for real.
const KEY = '';
const test = !/(^|\.)pistonwave\.com$/.test(location.hostname);
if (KEY || test) {
  const css = document.createElement('style');
  css.textContent = `#fbBtn{position:fixed;right:12px;bottom:var(--fb-bottom,14px);z-index:60;width:46px;height:46px;border-radius:8px;border:2px solid #00f0ff;background:#12021f;color:#00f0ff;font-size:20px;cursor:pointer}
  body.has-bar #fbBtn{bottom:122px}
  body.in-drive #fbBtn{bottom:auto;top:24px;width:38px;height:38px}
  #fbBox{margin:auto;width:min(420px,calc(100% - 28px));border:2px solid #00f0ff;border-radius:10px;background:#12021f;color:#f4f4ff;padding:18px;font:500 17px/1.45 Rajdhani,system-ui,sans-serif}
  #fbBox::backdrop{background:rgba(0,0,0,.7)}
  #fbBox h2{font:700 24px/1.2 Rajdhani,system-ui,sans-serif;margin:0 0 6px;color:#ffe600}
  #fbBox textarea{width:100%;min-height:110px;margin:10px 0;padding:10px;border-radius:6px;border:1px solid #00f0ff;background:#07000f;color:#fff;font:500 17px Rajdhani,system-ui,sans-serif}
  #fbBox button{font:700 17px Rajdhani,system-ui,sans-serif;padding:10px 16px;border-radius:6px;border:2px solid #00f0ff;background:transparent;color:#00f0ff;cursor:pointer;margin-right:8px}
  #fbBox button[type=submit]{background:#00f0ff;color:#07000f}`;
  document.head.append(css);
  const btn = Object.assign(document.createElement('button'), { id: 'fbBtn', type: 'button', textContent: '✎', title: 'Send feedback' });
  btn.setAttribute('aria-label', 'Send feedback');
  const box = document.createElement('dialog');
  box.id = 'fbBox';
  box.innerHTML = `<form><h2>I'm a brand new solo developer and I'd love to hear from you.</h2>
    <p>Did anything go wrong? What would make this better? Your note comes straight to me.</p>
    <textarea name="message" maxlength="2000" required aria-label="Your feedback"></textarea>
    <input type="checkbox" name="botcheck" tabindex="-1" style="display:none" aria-hidden="true">
    <button type="submit">Send it</button><button type="button" data-close>Not now</button><p data-msg role="status"></p></form>`;
  document.body.append(btn, box);
  if (location.pathname.startsWith('/expedition')) document.body.classList.add('in-drive');
  const form = box.querySelector('form'), msg = box.querySelector('[data-msg]');
  const open = () => { msg.textContent = ''; box.showModal(); };
  btn.onclick = open;
  box.querySelector('[data-close]').onclick = () => box.close();
  form.onsubmit = async e => {
    e.preventDefault();
    const data = new FormData(form);
    if (data.get('botcheck')) return;
    if (!KEY) { msg.textContent = 'This is the test version, so your note was not sent.'; return; }
    msg.textContent = 'Sending your note…';
    data.append('access_key', KEY); data.append('subject', 'Pistonwave feedback'); data.append('page', location.pathname);
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      if (!res.ok) throw new Error(res.status);
      form.reset(); msg.textContent = 'Thank you, your note has arrived.';
    } catch { msg.textContent = 'That did not send, so please try again in a moment.'; }
  };
  // asked once, after the first finished round
  window.pwAskFeedback = () => { try { if (localStorage.getItem('pw_asked_feedback')) return; localStorage.setItem('pw_asked_feedback', '1'); } catch {} setTimeout(open, 600); };
}
