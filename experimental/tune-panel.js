// Live tuning panel for Experimental sketches. Press P to show or hide it.
// Usage: tunePanel(PARAMS, { key: [min, max, step], ... }, onChange)
// "Copy" puts the current values on the clipboard, ready to paste back as the new PARAMS defaults.
function tunePanel(params, specs, onChange) {
  const box = document.createElement('div');
  box.id = 'tune-panel';
  box.hidden = true;
  box.style.cssText = 'position:fixed;right:12px;top:44px;z-index:9;width:250px;max-height:80vh;overflow:auto;padding:10px;background:rgba(17,18,24,.92);border:1px solid #5a5866;font:12px/1.3 "Space Grotesk",Arial,sans-serif;color:#c9c3b7';
  for (const [key, [min, max, step]] of Object.entries(specs)) {
    const row = document.createElement('label');
    row.style.cssText = 'display:grid;grid-template-columns:1fr 42px;gap:2px 6px;margin-bottom:6px';
    const out = document.createElement('span');
    out.style.textAlign = 'right';
    const input = Object.assign(document.createElement('input'), { type: 'range', min, max, step, value: params[key] });
    input.style.cssText = 'grid-column:1/3;width:100%';
    const show = () => { out.textContent = params[key]; };
    input.oninput = () => { params[key] = Number(input.value); show(); onChange && onChange(key); };
    show();
    row.append(Object.assign(document.createElement('span'), { textContent: key }), out, input);
    box.append(row);
  }
  const copy = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Copy values' });
  copy.style.cssText = 'margin-top:4px;background:none;border:1px solid #ff9e78;color:#ff9e78;padding:4px 8px;cursor:pointer';
  copy.onclick = () => navigator.clipboard.writeText('const PARAMS = ' + JSON.stringify(params, null, 2) + ';').then(() => { copy.textContent = 'Copied'; setTimeout(() => (copy.textContent = 'Copy values'), 1200); });
  box.append(copy);
  document.body.append(box);
  // Keep the sketch from reacting to the pointer while it is on the panel.
  box.addEventListener('pointerdown', (e) => e.stopPropagation());
  window.addEventListener('keydown', (e) => { if (e.key === 'p' || e.key === 'P') box.hidden = !box.hidden; });
  return { over: () => !box.hidden && box.matches(':hover') };
}
