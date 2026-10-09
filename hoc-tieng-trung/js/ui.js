/* Thành phần giao diện dùng chung: icon, thanh tiêu đề, thẻ từ, nút nghe, ghi âm, bộ câu hỏi. */
(function () {
  'use strict';
  const H = window.H;
  const esc = H.esc;

  /* ---------- Icon (SVG nét) ---------- */
  const P = {
    today: '<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',
    plan: '<path d="M4 5h16M4 12h16M4 19h10"/><circle cx="18" cy="19" r="2"/>',
    lib: '<path d="M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h12"/><path d="M8 7h6"/>',
    pron: '<path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    prog: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    sound: '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    mic: '<path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    slow: '<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15 12h6"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/>',
  };
  H.icon = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';

  /* ---------- Khung trang ---------- */
  const TABS = [['today', 'Hôm nay', '#/today'], ['plan', 'Lộ trình', '#/plan'], ['lib', 'Thư viện', '#/lib'], ['pron', 'Phát âm', '#/pronun'], ['prog', 'Tiến độ', '#/progress']];
  H.page = (title, body, opts) => {
    opts = opts || {};
    const back = opts.back ? '<button class="back" data-back="' + esc(opts.back) + '" aria-label="Quay lại">‹</button>' : '';
    const right = opts.right || '';
    const tabs = opts.noTabs ? '' : '<nav class="tabs">' + TABS.map((t) => '<a href="' + t[2] + '" class="' + (opts.tab === t[0] ? 'on' : '') + '">' + H.icon(t[0]) + '<span>' + t[1] + '</span></a>').join('') + '</nav>';
    document.body.style.paddingBottom = opts.noTabs ? 'env(safe-area-inset-bottom)' : '';
    H.$('#app').innerHTML = '<header class="top">' + back + '<h1>' + title + '</h1>' + right + '</header><main id="main">' + body + '</main>' + tabs;
    window.scrollTo(0, 0);
    const b = H.$('[data-back]'); if (b) b.onclick = () => { H.stopSpeak(); location.hash = b.dataset.back; };
    return H.$('#main');
  };

  /* ---------- Nút nghe ---------- */
  H.sayBtn = (text, cls) => '<button class="icon-btn ' + (cls || '') + '" data-say="' + esc(text) + '" aria-label="Nghe">' + H.icon('sound') + '</button>';
  H.slowBtn = (text) => '<button class="icon-btn" data-say="' + esc(text) + '" data-rate="0.55" aria-label="Nghe chậm">' + H.icon('slow') + '</button>';
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-say]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (!H.pickVoice() && !H._warnedVoice) { H._warnedVoice = true; H.toast('Máy chưa có giọng đọc tiếng Trung. Xem hướng dẫn ở Tiến độ → Cài đặt giọng đọc.', 4500); }
    b.classList.add('on'); H.speak(b.dataset.say, { rate: b.dataset.rate ? +b.dataset.rate : undefined }).then(() => b.classList.remove('on'));
  });

  /* ---------- Thẻ từ đầy đủ ---------- */
  H.wordFull = (w, opts) => {
    opts = opts || {};
    return '<div class="fc">' +
      '<div class="hz ' + (w.h.length > 2 ? 'long' : '') + '">' + esc(w.h) + '</div>' +
      '<div class="py">' + H.pyHTML(w.p) + '</div>' +
      '<div class="hv">Hán Việt: ' + esc(w.hv || '—') + '</div>' +
      '<div class="vi">' + esc(w.vi) + '</div>' +
      '<div class="small muted">' + esc(w.pos || '') + (w.cl ? ' · lượng từ: <span class="zh">' + esc(w.cl) + '</span>' : '') + ' · HSK ' + w.lv + '</div>' +
      '<div class="row" style="margin-top:12px">' + H.sayBtn(w.h) + H.slowBtn(w.h) + (opts.write !== false ? '<button class="icon-btn" data-write="' + esc(w.h) + '" aria-label="Cách viết">' + H.icon('pen') + '</button>' : '') + '</div>' +
      '<div class="ex"><div class="spread"><div class="grow"><div class="ex-zh">' + esc(w.ex) + '</div><div class="ex-py">' + H.pyHTML(w.exp) + '</div><div class="ex-vi">' + esc(w.exv) + '</div></div>' + H.sayBtn(w.ex) + '</div></div>' +
      '</div>';
  };

  /* ---------- Cách viết (Hanzi Writer, tải khi cần) ---------- */
  let hwLoading = null;
  const loadHW = () => hwLoading || (hwLoading = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.5.0/dist/hanzi-writer.min.js';
    s.onload = res; s.onerror = () => { hwLoading = null; rej(new Error('Không tải được (cần mạng)')); };
    document.head.appendChild(s);
  }));
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-write]'); if (!b) return;
    const chars = Array.from(b.dataset.write).filter((c) => /[一-鿿]/.test(c));
    const box = document.createElement('div');
    box.className = 'card'; box.style.cssText = 'position:fixed;left:16px;right:16px;top:20%;z-index:60;max-width:420px;margin:0 auto';
    box.innerHTML = '<div class="spread"><b>Thứ tự nét</b><button class="btn sm" data-close>Đóng</button></div><div class="row center" style="justify-content:center;gap:4px" id="hwChars">' + chars.map((c, i) => '<button class="btn sm' + (i ? '' : ' primary') + '" data-ci="' + i + '"><span class="zh">' + c + '</span></button>').join('') + '</div><div id="hw"></div><div class="btn-row"><button class="btn sm" data-anim>Xem lại</button><button class="btn sm" data-quiz>Tự viết thử</button></div><p class="small muted" id="hwMsg"></p>';
    document.body.appendChild(box);
    box.querySelector('[data-close]').onclick = () => box.remove();
    try {
      await loadHW();
      let writer;
      const show = (c) => {
        H.$('#hw', box).innerHTML = '';
        writer = window.HanziWriter.create(H.$('#hw', box), c, { width: 220, height: 220, padding: 10, showOutline: true, strokeAnimationSpeed: 1, delayBetweenStrokes: 250, strokeColor: getComputedStyle(document.documentElement).getPropertyValue('--text').trim() || '#222', radicalColor: '#c4342b' });
        writer.animateCharacter();
      };
      show(chars[0]);
      box.querySelectorAll('[data-ci]').forEach((x) => x.onclick = () => { box.querySelectorAll('[data-ci]').forEach((y) => y.classList.remove('primary')); x.classList.add('primary'); show(chars[+x.dataset.ci]); });
      box.querySelector('[data-anim]').onclick = () => writer && writer.animateCharacter();
      box.querySelector('[data-quiz]').onclick = () => { if (!writer) return; H.$('#hwMsg', box).textContent = 'Dùng ngón tay viết từng nét vào khung.'; writer.quiz({ onComplete: (s) => { H.$('#hwMsg', box).textContent = 'Xong! Số lỗi: ' + s.totalMistakes; } }); };
    } catch (err) { H.$('#hw', box).innerHTML = '<p class="muted small">Không tải được dữ liệu nét chữ. Phần này cần kết nối mạng.</p>'; }
  });

  /* ---------- Ghi âm & tự so sánh ---------- */
  H.recordWidget = (model, onDone) => {
    const wrap = document.createElement('div');
    wrap.className = 'stack';
    const canRec = H.recOK(), canSR = H.srOK();
    wrap.innerHTML =
      '<div class="record">' +
      (canRec ? '<button class="btn" data-rec>' + H.icon('mic') + ' Ghi âm</button>' : '') +
      (canSR && model ? '<button class="btn" data-sr>' + H.icon('mic') + ' Máy chấm</button>' : '') +
      '<span data-status class="small muted"></span></div><div data-out></div>' +
      (!canRec && !canSR ? '<p class="small muted">Trình duyệt này không cho ghi âm. Hãy nói to theo câu mẫu rồi bấm “Tôi đã nói xong”.</p>' : '');
    const out = H.$('[data-out]', wrap), st = H.$('[data-status]', wrap);
    let rec = null;
    const rb = H.$('[data-rec]', wrap);
    if (rb) rb.onclick = async () => {
      if (!rec) {
        try { rec = H.recorder(); await rec.start(); rb.innerHTML = H.icon('stop') + ' Dừng'; st.innerHTML = '<span class="dot-rec"></span> Đang ghi…'; }
        catch (e) { rec = null; st.textContent = 'Không mở được micro: hãy cho phép quyền micro.'; }
      } else {
        const url = await rec.stop(); rec = null; rb.innerHTML = H.icon('mic') + ' Ghi lại'; st.textContent = '';
        out.innerHTML = '<div class="row wrap"><audio controls src="' + url + '" style="max-width:100%"></audio>' + (model ? H.sayBtn(model) : '') + '</div><p class="small muted">Nghe bản ghi của bạn rồi nghe câu mẫu. Chú ý thanh điệu từng chữ.</p>';
        onDone && onDone({ type: 'rec' });
      }
    };
    const sb = H.$('[data-sr]', wrap);
    if (sb) sb.onclick = async () => {
      st.innerHTML = '<span class="dot-rec"></span> Đang nghe… hãy nói'; sb.disabled = true;
      try {
        const alts = await H.listen();
        let best = alts[0], sc = 0; alts.forEach((a) => { const s = H.similarity(model, a); if (s > sc) { sc = s; best = a; } });
        const pct = Math.round(sc * 100);
        out.innerHTML = '<div class="feedback ' + (pct >= 80 ? 'ok' : 'no') + '">Máy nghe được: <b class="zh">' + esc(best) + '</b><br>Khớp ' + pct + '% với câu mẫu. ' + (pct >= 80 ? 'Tốt!' : 'Nói chậm, rõ thanh điệu và thử lại.') + '</div><p class="small muted">Máy chỉ kiểm tra bạn nói đúng chữ hay chưa, không chấm chính xác thanh điệu.</p>';
        st.textContent = ''; onDone && onDone({ type: 'sr', score: pct });
      } catch (e) { st.textContent = e.message; }
      sb.disabled = false;
    };
    return wrap;
  };

  /* ---------- Pinyin: đặt lại thanh (để tạo phương án nhiễu) ---------- */
  const MARKS = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
  const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, (m) => (m === '̈' ? m : '')).normalize('NFC');
  H.setTone = (syl, t) => {
    const b = plain(syl); const low = b.toLowerCase();
    if (t === 5) return b;
    let idx = low.search(/[ae]/);
    if (idx < 0) idx = low.indexOf('ou');
    if (idx < 0) { for (let i = low.length - 1; i >= 0; i--) if ('iouü'.includes(low[i])) { idx = i; break; } }
    if (idx < 0) return b;
    const ch = low[idx]; let m = MARKS[ch][t - 1]; if (b[idx] !== ch) m = m.toUpperCase();
    return b.slice(0, idx) + m + b.slice(idx + 1);
  };
  const pyVariants = (py) => {
    const syl = H.splitPy(py); const set = new Set([py]); let guard = 0;
    while (set.size < 4 && guard++ < 40) {
      const s = syl.slice(); const k = Math.floor(Math.random() * s.length);
      const cur = H.toneOf(s[k]); let t; do { t = 1 + Math.floor(Math.random() * 4); } while (t === cur);
      s[k] = H.setTone(s[k], t);
      if (s.length > 1 && Math.random() < 0.4) { const k2 = (k + 1) % s.length; s[k2] = H.setTone(s[k2], 1 + Math.floor(Math.random() * 4)); }
      set.add(s.join(''));
    }
    return Array.from(set);
  };

  /* ---------- Sinh câu hỏi ---------- */
  const distract = (id, pool, key, n) => {
    const w = H.word(id); const seen = new Set([w[key]]); const out = [];
    const cand = H.shuffle(pool.filter((x) => x !== id));
    cand.sort((a, b) => Math.abs(H.word(a).h.length - w.h.length) - Math.abs(H.word(b).h.length - w.h.length));
    for (const c of cand.slice(0, 40).concat(cand.slice(40))) { const v = H.word(c)[key]; if (!seen.has(v)) { seen.add(v); out.push(c); } if (out.length >= n) break; }
    return out;
  };
  H.vocabQ = (id, type, pool) => {
    const w = H.word(id);
    pool = pool && pool.length > 8 ? pool : window.VOCAB.filter((x) => x.lv === w.lv).map((x) => x.id);
    if (type === 'py') {
      const opts = H.shuffle(pyVariants(w.p));
      if (opts.length < 3) type = 'mean';
      else return { k: 'mc', wid: id, prompt: '<div class="qtext">Chọn pinyin đúng</div><div class="qbig">' + esc(w.h) + '</div>', o: opts.map((p) => H.pyHTML(p)), a: opts.indexOf(w.p), raw: opts, why: esc(w.h) + ' = ' + esc(w.p) + ' · ' + esc(w.vi) };
    }
    const ds = distract(id, pool, type === 'mean' ? 'vi' : 'h', 3);
    const ids = H.shuffle([id].concat(ds));
    const why = '<span class="zh">' + esc(w.h) + '</span> ' + esc(w.p) + ' = ' + esc(w.vi);
    if (type === 'mean') return { k: 'mc', wid: id, prompt: '<div class="qtext">Nghĩa của từ này là gì?</div><div class="qbig">' + esc(w.h) + '</div>', o: ids.map((x) => esc(H.word(x).vi)), a: ids.indexOf(id), why };
    if (type === 'hz') return { k: 'mc', wid: id, zh: true, prompt: '<div class="qtext">Chọn chữ Hán đúng cho:</div><div class="qbig" style="font-family:var(--ui);font-size:24px">' + esc(w.vi) + '</div>', o: ids.map((x) => esc(H.word(x).h)), a: ids.indexOf(id), why };
    return { k: 'mc', wid: id, zh: true, say: w.h, prompt: '<div class="qtext">Nghe và chọn từ đúng</div><div class="center" style="margin:14px 0">' + H.sayBtn(w.h) + ' ' + H.slowBtn(w.h) + '</div>', o: ids.map((x) => esc(H.word(x).h)), a: ids.indexOf(id), why };
  };
  H.grammarQs = (gid) => {
    const g = H.grammarById(gid);
    return g.q.map((q) => {
      if (q.k === 'mc') { const order = H.shuffle(q.o.map((_, i) => i)); return { k: 'mc', gid, zh: /[一-鿿]/.test(q.o[0]) && q.o[0].length < 30, prompt: '<div class="small muted">' + esc(g.t) + '</div><div class="qtext zh">' + esc(q.q) + '</div>', o: order.map((i) => esc(q.o[i])), a: order.indexOf(q.a), why: esc(q.w) }; }
      return { k: 'order', gid, prompt: '<div class="small muted">' + esc(g.t) + '</div><div class="qtext">Sắp xếp thành câu đúng</div>', w: H.shuffle(q.w), a: q.a, why: esc(q.a) };
    });
  };

  /* ---------- Chạy bộ câu hỏi ---------- */
  H.runQuiz = (root, qs, onDone) => {
    let i = 0; const res = [];
    const render = () => {
      if (i >= qs.length) { onDone(res); return; }
      const q = qs[i];
      root.innerHTML = '<div class="progress-top"><span>' + (i + 1) + '/' + qs.length + '</span><div class="bar"><i style="width:' + (i / qs.length * 100) + '%"></i></div></div><div class="qbox">' + q.prompt + '<div data-body></div><div data-fb></div></div>';
      const body = H.$('[data-body]', root), fb = H.$('[data-fb]', root);
      const finish = (ok, extra) => {
        res.push({ q, ok });
        fb.innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' + (ok ? 'Đúng! ' : 'Chưa đúng. ') + (extra || '') + (q.why ? '<br>' + q.why : '') + '</div><button class="btn primary block" style="margin-top:10px" data-next>Tiếp</button>';
        const nx = H.$('[data-next]', fb); nx.onclick = () => { i++; render(); }; nx.focus();
        if (q.wid != null && q.say == null) { /* không tự đọc để khỏi lộ đáp án câu sau */ }
      };
      if (q.k === 'mc') {
        body.innerHTML = '<div class="opts">' + q.o.map((o, j) => '<button class="opt ' + (q.zh ? 'zh' : '') + '" data-j="' + j + '">' + o + '</button>').join('') + '</div>';
        H.$$('[data-j]', body).forEach((b) => b.onclick = () => {
          if (fb.innerHTML) return;
          const j = +b.dataset.j; const ok = j === q.a;
          b.classList.add(ok ? 'right' : 'wrong'); H.$$('[data-j]', body)[q.a].classList.add('right');
          finish(ok);
          if (q.wid != null) H.speak(H.word(q.wid).h);
        });
        if (q.say) setTimeout(() => H.speak(q.say), 250);
      } else {
        const picked = [];
        const draw = () => {
          body.innerHTML = '<div class="tray zh">' + picked.map((t, j) => '<button class="tile" data-un="' + j + '">' + esc(q.w[t]) + '</button>').join('') + '</div>' +
            '<div class="row wrap" style="margin-top:10px">' + q.w.map((t, j) => picked.includes(j) ? '' : '<button class="tile" data-t="' + j + '">' + esc(t) + '</button>').join('') + '</div>' +
            '<div class="btn-row" style="margin-top:12px"><button class="btn" data-clear>Xóa</button><button class="btn primary" data-check' + (picked.length === q.w.length ? '' : ' disabled') + '>Kiểm tra</button></div>';
          H.$$('[data-t]', body).forEach((b) => b.onclick = () => { if (fb.innerHTML) return; picked.push(+b.dataset.t); draw(); });
          H.$$('[data-un]', body).forEach((b) => b.onclick = () => { if (fb.innerHTML) return; picked.splice(+b.dataset.un, 1); draw(); });
          H.$('[data-clear]', body).onclick = () => { if (fb.innerHTML) return; picked.length = 0; draw(); };
          H.$('[data-check]', body).onclick = () => {
            if (fb.innerHTML) return;
            const ans = picked.map((j) => q.w[j]).join('');
            const ok = ans === q.a.replace(/[。！？，]/g, '');
            finish(ok, ok ? '' : 'Câu đúng: <span class="zh">' + esc(q.a) + '</span>');
            H.speak(q.a);
          };
        };
        draw();
      }
    };
    render();
  };

  H.quizSummary = (res, opts) => {
    const ok = res.filter((r) => r.ok).length, pct = res.length ? Math.round(ok / res.length * 100) : 0;
    const pass = pct >= (opts.pass || 80);
    const wrong = res.filter((r) => !r.ok);
    return '<div class="card center"><div style="font-size:44px;font-weight:800;color:' + (pass ? 'var(--good)' : 'var(--bad)') + '">' + pct + '%</div><div>' + ok + '/' + res.length + ' câu đúng</div>' +
      (opts.pass ? '<p class="' + (pass ? '' : 'muted') + '">' + (pass ? '<b>Đạt.</b> ' + (opts.passMsg || '') : '<b>Chưa đạt ' + opts.pass + '%.</b> ' + (opts.failMsg || 'Ôn lại phần sai và làm lại.')) + '</p>' : '') + '</div>' +
      (wrong.length ? '<div class="sec-title">Câu sai cần xem lại</div><div class="list">' + wrong.map((r) => '<div class="li"><div class="lt"><span style="white-space:normal">' + (r.q.why || '') + '</span></div></div>').join('') + '</div>' : '');
  };
})();
