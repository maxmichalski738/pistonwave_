// A note straight back to the developer. Hidden until the Web3Forms access key is pasted here.
const KEY = '';
if (KEY) {
  const css = document.createElement('style');
  css.textContent = `#fbBtn{position:fixed;right:12px;bottom:var(--fb-bottom,14px);z-index:60;width:46px;height:46px;border-radius:8px;border:2px solid #00f0ff;background:#12021f;color:#00f0ff;font-size:20px;cursor:pointer}
  body.has-bar #fbBtn{bottom:122px;z-index:91}
  body.in-drive #fbBtn{bottom:auto;top:24px;width:38px;height:38px}
  #fbTip{position:fixed;right:12px;bottom:calc(var(--fb-bottom,14px) + 58px);z-index:91;display:flex;align-items:center;gap:6px;max-width:250px;padding:8px 6px 8px 12px;border-radius:10px;background:#ffe600;color:#07000f;font:700 16px/1.25 Rajdhani,system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.5)}
  #fbTip::after{content:'';position:absolute;right:15px;bottom:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#ffe600}
  #fbTip button{background:none;border:0;color:#07000f;font-size:22px;line-height:1;min-width:32px;min-height:32px;cursor:pointer}
  #fbTip span{cursor:pointer}
  body.has-bar #fbTip{bottom:180px} body.in-drive #fbTip{display:none}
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
  let tip = null;
  const dropTip = () => { tip?.remove(); try { localStorage.setItem('pw_fb_tip', 'closed'); } catch {} };
  let tipClosed = false; try { tipClosed = localStorage.getItem('pw_fb_tip') === 'closed'; } catch {}
  if (!tipClosed) {
    tip = Object.assign(document.createElement('div'), { id: 'fbTip' });
    tip.innerHTML = '<span>Tell me what you think of the game</span><button type="button" aria-label="Close this message">×</button>';
    document.body.append(tip);
    tip.querySelector('button').onclick = dropTip;
  }
  const form = box.querySelector('form'), msg = box.querySelector('[data-msg]');
  const open = () => { if (box.open) return; dropTip(); msg.textContent = ''; box.showModal(); };
  if (tip) tip.querySelector('span').onclick = open;
  btn.onclick = open;
  box.querySelector('[data-close]').onclick = () => box.close();
  form.onsubmit = async e => {
    e.preventDefault();
    const data = new FormData(form);
    if (data.get('botcheck')) return;
    msg.textContent = 'Sending your note…';
    data.append('access_key', KEY); data.append('subject', 'Pistonwave feedback'); data.append('page', location.pathname);
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      if (!res.ok) throw new Error(res.status);
      form.reset(); msg.textContent = 'Thank you, your note has arrived.';
    } catch { msg.textContent = 'That did not send, so please try again in a moment.'; }
  };
  // asked once, after the first whole playthrough
  window.pwAskFeedback = () => { try { if (localStorage.getItem('pw_asked_feedback')) return; localStorage.setItem('pw_asked_feedback', '1'); } catch {} setTimeout(open, 600); };
}
