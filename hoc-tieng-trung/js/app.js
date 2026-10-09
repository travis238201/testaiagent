/* Điều hướng (hash router), giao diện sáng/tối, phím tắt, offline. */
(function () {
  'use strict';
  const H = window.H;
  H.applyTheme = () => {
    const t = H.state().settings.theme;
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
  };
  const parse = () => {
    const raw = location.hash.replace(/^#\/?/, '') || 'today';
    const [path, qs] = raw.split('?');
    const q = {}; (qs || '').split('&').forEach((kv) => { if (!kv) return; const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    return { parts: path.split('/'), q };
  };
  const route = () => {
    H.stopSpeak(); H.onKey = null;
    const { parts, q } = parse();
    const st = H.state();
    let name = parts[0];
    if (!st.profile && name !== 'start') { location.replace('#/start'); return; }
    const fn = H.routes[name];
    if (!fn) { location.replace('#/today'); return; }
    try { fn(q, ...parts.slice(1)); }
    catch (e) { console.error(e); H.$('#app').innerHTML = '<main><div class="banner bad"><b>Có lỗi khi mở trang.</b>' + H.esc(e.message) + '</div><a class="btn" href="#/today">Về Hôm nay</a></main>'; }
  };
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', (e) => { if (H.onKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) H.onKey(e); });
  H.applyTheme();
  route();
  // Ngày mới bắt đầu khi app vẫn mở: vẽ lại trang Hôm nay
  let lastDay = H.dayKey();
  setInterval(() => { if (H.dayKey() !== lastDay) { lastDay = H.dayKey(); if (/^#\/?(today)?$/.test(location.hash || '')) route(); } }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && /^#\/today/.test(location.hash)) route(); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
