/* 手機版補充檢查：被切掉的字、對比、同類按鈕的樣式。check_ui.js 已檢查的不重複 */
(() => {
  const $$ = s => [...document.querySelectorAll(s)], cs = getComputedStyle;
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].join('.') : '');
  const shown = e => {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight) return false;
    const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
    const top = document.elementFromPoint(x, y);
    return !!top && (top === e || e.contains(top)) && cs(e).visibility !== 'hidden';
  };
  const text = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('');
  const rgb = c => { const m = c.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  const lum = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  /* 底色有圖、漸層或半透明時量不準，略過 */
  const ground = e => { for (let p = e; p; p = p.parentElement) { const s = cs(p), b = rgb(s.backgroundColor); if (s.backgroundImage !== 'none' || s.opacity !== '1' || !b) return null; if (b[3] === 1) return b; if (b[3] > 0) return null; } return [255, 255, 255, 1]; };
  const cut = [], low = [], buttons = {};
  for (const e of $$('body *').filter(e => text(e) && !e.closest('svg,[aria-hidden=true]') && shown(e))) {
    const s = cs(e), t = text(e).slice(0, 10);
    if (!['TEXTAREA', 'SELECT'].includes(e.tagName)) {
      const x = e.scrollWidth > e.clientWidth + 1 && ['hidden', 'clip'].includes(s.overflowX) && s.textOverflow !== 'ellipsis';
      const y = e.scrollHeight > e.clientHeight + 3 && ['hidden', 'clip'].includes(s.overflowY) && s.webkitLineClamp === 'none';
      if (x || y) cut.push(name(e) + '「' + t + '」');
    }
    const g = ground(e), c = rgb(s.color), big = parseFloat(s.fontSize) >= 24 || parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700;
    if (g && c && c[3] === 1 && !e.closest(':disabled')) {
      const [a, b] = [lum(g), lum(c)].sort((m, n) => n - m), r = (a + .05) / (b + .05);
      if (r < (big ? 3 : 4.5)) low.push(name(e) + '「' + t + '」' + r.toFixed(2));
    }
  }
  for (const e of $$('button.btn').filter(shown)) {
    const k = [...e.classList].filter(c => !['sel', 'on'].includes(c)).sort().join('.'), s = cs(e);
    (buttons[k] = buttons[k] || []).push([s.borderTopLeftRadius, s.fontSize, s.fontWeight].join(' '));
  }
  return { cut: [...new Set(cut)], low: [...new Set(low)], buttons };
})()
