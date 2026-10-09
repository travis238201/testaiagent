/* Lõi: lưu trữ, ngày tháng, lộ trình, lặp lại ngắt quãng (SRS), giọng đọc, ghi âm, nhận diện giọng nói. */
(function () {
  'use strict';
  const H = (window.H = {});
  const KEY = 'htt.v1';
  const DAY = 86400000;
  H.TOTAL_WEEKS = 26;

  /* ---------- Tiện ích ---------- */
  H.$ = (sel, root) => (root || document).querySelector(sel);
  H.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  H.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  H.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  H.pick = (a, n) => H.shuffle(a).slice(0, n);
  H.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  H.toast = (msg, ms) => {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(() => t.remove(), ms || 2200);
  };

  /* ---------- Ngày (theo giờ máy, mốc 4h sáng để học khuya vẫn tính cho hôm trước) ---------- */
  const ROLL_HOUR = 4;
  H.dayKey = (d) => {
    const x = new Date((d ? +d : Date.now()) - ROLL_HOUR * 3600000);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };
  H.keyToDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  H.addDays = (k, n) => { const d = H.keyToDate(k); d.setDate(d.getDate() + n); return H.dayKey(+d + ROLL_HOUR * 3600000); };
  H.diffDays = (a, b) => Math.round((H.keyToDate(b) - H.keyToDate(a)) / DAY);
  H.endOfToday = () => +H.keyToDate(H.addDays(H.dayKey(), 1)) + ROLL_HOUR * 3600000;
  H.fmtDate = (k) => { const d = H.keyToDate(k); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
  const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  H.weekday = (k) => WD[H.keyToDate(k).getDay()];

  /* ---------- Trạng thái ---------- */
  const blank = () => ({
    v: 1,
    profile: null, // {name, start, time, minutes, why, reward, commits[]}
    cards: {}, // id -> {s, iv, ef, due, r, l, last, intro}
    log: {}, // dayKey -> {sec, rev, ok, nw, tasks:{}}
    grammar: {}, // gid -> {score, at}
    dialogs: {}, // did -> {shadow, at}
    tests: {}, // 'w3' | 'm4' | 'p3' -> {score, at, best}
    reviews: {}, // week -> {...}
    settings: { rate: 0.8, voice: '', listenCards: true, theme: 'auto', showPy: true },
  });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch (e) { S = blank(); }
  S.settings = Object.assign(blank().settings, S.settings || {});
  H.state = () => S;
  let saveTimer = null;
  H.save = (now) => {
    clearTimeout(saveTimer);
    const run = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { H.toast('Không lưu được tiến độ. Hãy xuất file sao lưu ngay!', 5000); } };
    if (now) run(); else saveTimer = setTimeout(run, 300);
  };
  window.addEventListener('pagehide', () => H.save(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) H.save(true); });
  H.resetAll = () => { S = blank(); H.save(true); };
  H.importState = (obj) => {
    if (!obj || typeof obj !== 'object' || !obj.cards || !obj.log) throw new Error('File không đúng định dạng sao lưu của app.');
    S = Object.assign(blank(), obj); S.settings = Object.assign(blank().settings, obj.settings || {}); H.save(true);
  };
  H.today = () => {
    const k = H.dayKey();
    if (!S.log[k]) S.log[k] = { sec: 0, rev: 0, ok: 0, nw: 0, tasks: {} };
    return S.log[k];
  };
  H.markTask = (id) => { H.today().tasks[id] = true; H.save(); };
  if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(() => {}); }

  /* ---------- Đếm thời gian học (chỉ tính khi đang tương tác) ---------- */
  let lastAct = Date.now();
  ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach((e) => window.addEventListener(e, () => { lastAct = Date.now(); }, { passive: true }));
  setInterval(() => {
    if (document.hidden || !S.profile) return;
    if (Date.now() - lastAct > 120000) return; // quá 2 phút không thao tác thì ngừng đếm
    H.today().sec += 5; H.save();
  }, 5000);

  /* ---------- Lộ trình ---------- */
  H.dayIndex = () => (S.profile ? H.diffDays(S.profile.start, H.dayKey()) + 1 : 0); // ngày 1 = ngày bắt đầu
  H.weekOf = (day) => H.clamp(Math.ceil(day / 7), 1, H.TOTAL_WEEKS);
  H.curWeek = () => H.weekOf(Math.max(1, H.dayIndex()));
  H.dow = () => ((Math.max(1, H.dayIndex()) - 1) % 7) + 1; // 1..7, ngày 7 = ôn & kiểm tra
  H.planOf = (w) => window.PLAN[w - 1];
  H.introducedIds = () => Object.keys(S.cards).map(Number).sort((a, b) => a - b);
  H.introducedCount = () => Object.keys(S.cards).length;
  H.nextNewIds = (n) => { const out = []; for (const w of window.VOCAB) { if (!S.cards[w.id]) { out.push(w.id); if (out.length >= n) break; } } return out; };
  H.weekWordIds = (w) => { const a = w > 1 ? H.planOf(w - 1).n : 0; return window.VOCAB.slice(a, H.planOf(w).n).map((x) => x.id); };
  // Số từ nên đạt tới cuối hôm nay theo lộ trình (tuyến tính trong tuần, 6 ngày học)
  H.expectedByToday = () => {
    const day = H.dayIndex(); if (day < 1) return 0;
    if (day > H.TOTAL_WEEKS * 7) return window.VOCAB.length;
    const w = H.weekOf(day), d = H.dow();
    const prev = w > 1 ? H.planOf(w - 1).n : 0, tgt = H.planOf(w).n;
    return Math.round(prev + (tgt - prev) * Math.min(d, 6) / 6);
  };
  H.MAX_NEW_PER_DAY = 15;
  H.newTodayTarget = () => {
    const done = H.today().nw || 0;
    const need = H.expectedByToday() - (H.introducedCount() - done);
    return H.clamp(need, 0, H.MAX_NEW_PER_DAY);
  };

  /* ---------- SRS (biến thể SM-2, 4 mức) ---------- */
  H.dueCards = () => { const end = H.endOfToday(); return Object.keys(S.cards).map(Number).filter((id) => S.cards[id].due < end).sort((a, b) => S.cards[a].due - S.cards[b].due); };
  H.introduce = (id) => {
    if (S.cards[id]) return;
    const tomorrow = +H.keyToDate(H.addDays(H.dayKey(), 1)) + ROLL_HOUR * 3600000;
    S.cards[id] = { s: 1, iv: 0, ef: 2.5, due: tomorrow, r: 0, l: 0, last: Date.now(), intro: H.dayKey() };
    H.today().nw = (H.today().nw || 0) + 1; H.save();
  };
  H.grade = (id, g) => {
    const c = S.cards[id]; if (!c) return;
    const lg = H.today(); lg.rev++; if (g >= 3) lg.ok++;
    c.r++; c.last = Date.now();
    if (g === 1) { c.l++; c.ef = Math.max(1.3, c.ef - 0.2); c.iv = 0; c.s = 1; c.due = Date.now() + 10 * 60000; H.save(); return 'again'; }
    let iv;
    if (g === 2) { iv = c.iv < 1 ? 1 : Math.max(1, Math.round(c.iv * 1.2)); c.ef = Math.max(1.3, c.ef - 0.15); }
    else if (g === 3) { iv = c.iv < 1 ? 1 : c.iv < 3 ? 3 : Math.round(c.iv * c.ef); }
    else { iv = c.iv < 1 ? 3 : Math.round(Math.max(c.iv + 1, c.iv * c.ef * 1.3)); c.ef += 0.15; }
    if (iv > 4) iv = Math.round(iv * (0.95 + Math.random() * 0.1));
    c.iv = Math.min(iv, 365); c.s = 2;
    c.due = +H.keyToDate(H.addDays(H.dayKey(), c.iv)) + ROLL_HOUR * 3600000;
    H.save(); return 'ok';
  };
  H.cardMode = (id) => {
    const c = S.cards[id]; if (!c || c.r < 2) return 'read';
    const m = c.r % 3; if (m === 1) return 'recall'; if (m === 2 && S.settings.listenCards) return 'listen'; return 'read';
  };
  H.mastery = () => {
    let young = 0, mature = 0, learning = 0;
    for (const id in S.cards) { const c = S.cards[id]; if (c.iv >= 21) mature++; else if (c.iv >= 3) young++; else learning++; }
    return { learning, young, mature };
  };
  H.weakIds = (n) => Object.keys(S.cards).map(Number).sort((a, b) => (S.cards[b].l - S.cards[a].l) || (S.cards[a].ef - S.cards[b].ef)).slice(0, n);

  /* ---------- Streak & kỷ luật ---------- */
  H.dayStatus = (k) => {
    const lg = S.log[k]; if (!lg) return 0;
    const min = (lg.sec || 0) / 60, target = (S.profile && S.profile.minutes) || 60;
    if (lg.tasks && lg.tasks.all) return 3;
    if (min >= target * 0.75) return 3;
    if (min >= 15 || (lg.rev || 0) >= 20) return 2; // ngày tối thiểu: giữ chuỗi
    if (min >= 3 || (lg.rev || 0) > 0) return 1;
    return 0;
  };
  H.kept = (k) => H.dayStatus(k) >= 2;
  H.streak = () => {
    if (!S.profile) return 0;
    let k = H.dayKey(), n = 0;
    if (!H.kept(k)) k = H.addDays(k, -1); // hôm nay chưa xong thì tính từ hôm qua
    while (H.diffDays(S.profile.start, k) >= 0 && H.kept(k)) { n++; k = H.addDays(k, -1); }
    return n;
  };
  H.bestStreak = () => {
    if (!S.profile) return 0;
    let best = 0, cur = 0, k = S.profile.start; const end = H.dayKey();
    while (H.diffDays(k, end) >= 0) { if (H.kept(k)) { cur++; best = Math.max(best, cur); } else cur = 0; k = H.addDays(k, 1); }
    return best;
  };
  H.missedYesterday = () => { if (!S.profile) return false; const y = H.addDays(H.dayKey(), -1); return H.diffDays(S.profile.start, y) >= 0 && !H.kept(y); };
  H.missedTwo = () => { if (!S.profile) return false; const y = H.addDays(H.dayKey(), -1), y2 = H.addDays(H.dayKey(), -2); return H.diffDays(S.profile.start, y2) >= 0 && !H.kept(y) && !H.kept(y2); };
  H.daysStudied = () => Object.keys(S.log).filter((k) => H.kept(k)).length;
  H.totalMinutes = () => Math.round(Object.values(S.log).reduce((a, l) => a + (l.sec || 0), 0) / 60);

  /* ---------- Giọng đọc (TTS) ---------- */
  let voices = [];
  const loadVoices = () => { try { voices = speechSynthesis.getVoices().filter((v) => /^zh|cmn/i.test(v.lang)); } catch (e) { voices = []; } };
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  H.ttsOK = () => 'speechSynthesis' in window;
  H.zhVoices = () => { loadVoices(); return voices; };
  H.pickVoice = () => {
    loadVoices();
    if (S.settings.voice) { const v = voices.find((x) => x.voiceURI === S.settings.voice); if (v) return v; }
    return voices.find((v) => /zh[-_]CN/i.test(v.lang) && /Ting|Li-?mu|Xiaoxiao|Yunxi|Google/i.test(v.name)) || voices.find((v) => /zh[-_]CN/i.test(v.lang)) || voices[0] || null;
  };
  H.speak = (text, opts) => new Promise((resolve) => {
    if (!H.ttsOK()) { resolve(); return; }
    opts = opts || {};
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = H.pickVoice(); if (v) u.voice = v;
      u.lang = (v && v.lang) || 'zh-CN';
      u.rate = opts.rate || S.settings.rate || 0.8;
      let done = false; const fin = () => { if (!done) { done = true; resolve(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 1500 + text.length * 450 / u.rate); // phòng khi trình duyệt không gọi onend
      speechSynthesis.speak(u);
    } catch (e) { resolve(); }
  });
  H.stopSpeak = () => { try { speechSynthesis.cancel(); } catch (e) {} };

  /* ---------- Ghi âm ---------- */
  H.recOK = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  H.recorder = () => {
    let mr = null, chunks = [], stream = null;
    return {
      async start() {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        chunks = []; mr = new MediaRecorder(stream);
        mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        mr.start();
      },
      stop() {
        return new Promise((resolve) => {
          if (!mr) { resolve(null); return; }
          mr.onstop = () => { stream.getTracks().forEach((t) => t.stop()); resolve(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/mp4' }))); };
          mr.stop();
        });
      },
    };
  };

  /* ---------- Nhận diện giọng nói ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  H.srOK = () => !!SR;
  H.listen = () => new Promise((resolve, reject) => {
    if (!SR) { reject(new Error('Trình duyệt không hỗ trợ nhận diện giọng nói')); return; }
    const r = new SR(); r.lang = 'zh-CN'; r.interimResults = false; r.maxAlternatives = 3;
    let got = false;
    r.onresult = (e) => { got = true; resolve(Array.from(e.results[0]).map((a) => a.transcript)); };
    r.onerror = (e) => reject(new Error(e.error === 'not-allowed' ? 'Chưa cho phép dùng micro' : e.error === 'no-speech' ? 'Không nghe thấy gì, thử lại' : 'Lỗi nhận diện: ' + e.error));
    r.onend = () => { if (!got) reject(new Error('Không nghe thấy gì, thử lại')); };
    r.start();
  });
  // So khớp chữ Hán: tỉ lệ ký tự chung (LCS) / độ dài câu mẫu
  H.similarity = (target, said) => {
    const clean = (s) => (s || '').replace(/[^一-鿿0-9a-zA-Z]/g, '');
    const a = clean(target), b = clean(said);
    if (!a.length) return 0;
    const dp = Array(b.length + 1).fill(0);
    for (let i = 1; i <= a.length; i++) { let prev = 0; for (let j = 1; j <= b.length; j++) { const tmp = dp[j]; dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]); prev = tmp; } }
    return dp[b.length] / Math.max(a.length, b.length);
  };

  /* ---------- Pinyin: tô màu theo thanh ---------- */
  const TONEMAP = { 'ā': 1, 'á': 2, 'ǎ': 3, 'à': 4, 'ē': 1, 'é': 2, 'ě': 3, 'è': 4, 'ī': 1, 'í': 2, 'ǐ': 3, 'ì': 4, 'ō': 1, 'ó': 2, 'ǒ': 3, 'ò': 4, 'ū': 1, 'ú': 2, 'ǔ': 3, 'ù': 4, 'ǖ': 1, 'ǘ': 2, 'ǚ': 3, 'ǜ': 4 };
  H.toneOf = (syl) => { for (const ch of syl) if (TONEMAP[ch]) return TONEMAP[ch]; return 5; };
  // Tách pinyin liền (vd "xǐhuan") thành âm tiết. Quy tắc: trong một từ, âm tiết không đứng đầu
  // phải bắt đầu bằng phụ âm (âm tiết bắt đầu bằng nguyên âm đã có dấu ' ngăn cách).
  const INI = ['', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w'];
  const FIN = ['a', 'o', 'e', 'i', 'u', 'ü', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'ong', 'ia', 'ie', 'iao', 'iu', 'ian', 'in', 'iang', 'ing', 'iong', 'ua', 'uo', 'uai', 'ui', 'uan', 'un', 'uang', 'ueng', 'üe', 'ue', 'üan', 'ün'];
  const SOLO = ['a', 'o', 'e', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'er'];
  const VALID = new Set(SOLO);
  INI.forEach((i) => { if (i) FIN.forEach((f) => VALID.add(i + f)); });
  const strip = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, (m) => (m === '̈' ? m : '')).normalize('NFC').toLowerCase();
  const VOW = /^[aeiouü]/;
  const splitPart = (p) => {
    const base = strip(p);
    if (base.length !== p.length) return [p];
    const memo = {};
    const go = (pos) => {
      if (pos === base.length) return [];
      if (pos in memo) return memo[pos];
      memo[pos] = null;
      for (let L = Math.min(7, base.length - pos); L >= 1; L--) {
        let sy = base.substr(pos, L), er = false;
        if (pos > 0 && VOW.test(sy)) continue;
        if (!VALID.has(sy) && sy.endsWith('r') && VALID.has(sy.slice(0, -1)) && !VOW.test(base.charAt(pos + L))) er = true;
        if (!VALID.has(sy) && !er) continue;
        const rest = go(pos + L);
        if (rest) { memo[pos] = [p.substr(pos, L)].concat(rest); return memo[pos]; }
      }
      return null;
    };
    return go(0) || [p];
  };
  H.splitPy = (py) => {
    const out = [];
    for (const tok of py.split(/\s+/)) {
      const m = tok.match(/^([^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü']*)(.*?)([^A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü']*)$/);
      if (!m || !m[2]) { if (tok) out.push(tok); continue; }
      const segs = [];
      m[2].split("'").forEach((p) => segs.push(...splitPart(p)));
      if (m[1]) segs[0] = m[1] + segs[0];
      if (m[3]) segs[segs.length - 1] += m[3];
      out.push(...segs);
    }
    return out;
  };
  H.pyHTML = (py) => String(py || '').split(/(\s+)/).map((tok) => (/^\s+$/.test(tok) || !tok) ? tok : H.splitPy(tok).map((s) => '<span class="tone' + H.toneOf(s) + '">' + H.esc(s) + '</span>').join('')).join('');
  H.tones = (py) => H.splitPy(py).map(H.toneOf);

  /* ---------- Từ điển tra nhanh ---------- */
  H.word = (id) => window.VOCAB[id];
  H.grammarById = (gid) => window.GRAMMAR.find((g) => g.id === gid);
  H.dialogById = (did) => window.DIALOGUES.find((d) => d.id === did);

  /* ---------- Sao lưu ---------- */
  H.exportBlob = () => new Blob([JSON.stringify(Object.assign({ exportedAt: new Date().toISOString(), app: 'hoc-tieng-trung' }, S))], { type: 'application/json' });
  H.download = (blob, name) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
  H.ics = () => {
    const p = S.profile; const [hh, mm] = (p.time || '20:00').split(':');
    const d = H.keyToDate(p.start); const ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hoc-tieng-trung//VI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:htt-daily-' + ymd + '@hoc-tieng-trung', 'DTSTAMP:' + stamp, 'DTSTART:' + ymd + 'T' + hh + mm + '00',
      'DURATION:PT' + (p.minutes || 60) + 'M', 'RRULE:FREQ=DAILY;COUNT=' + (H.TOTAL_WEEKS * 7),
      'SUMMARY:Học tiếng Trung 学汉语', 'DESCRIPTION:Mở app và làm hết nhiệm vụ hôm nay. Không bỏ 2 ngày liên tiếp!',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Đến giờ học tiếng Trung', 'TRIGGER:-PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    return new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  };
})();
