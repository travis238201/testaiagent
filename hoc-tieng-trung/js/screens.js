/* Các màn hình của app. */
(function () {
  'use strict';
  const H = window.H, esc = H.esc, S = () => H.state();
  const R = (H.routes = {});

  /* ================= Khởi đầu: cam kết ================= */
  const COMMITS = [
    'Tôi học MỖI NGÀY. Ngày bận vẫn làm “ngày tối thiểu”: ôn flashcard + 15 phút.',
    'Tôi không bao giờ bỏ 2 ngày liên tiếp.',
    'Tôi luôn đọc TO thành tiếng, không học thầm.',
    'Ngày thứ 7 mỗi tuần, tôi làm bài kiểm tra tuần, tự đánh giá và sao lưu tiến độ.',
  ];
  R.start = () => {
    const p = S().profile || {};
    const m = H.page('Bắt đầu hành trình 6 tháng', '', { noTabs: true });
    m.innerHTML =
      '<div class="hero"><div class="big zh">学汉语 · 6 tháng</div><div class="sub">Mục tiêu: 1.000 từ HSK 3.0 cấp 1–3, giao tiếp được trong công việc, du lịch, đời sống. Mỗi ngày 60–90 phút.</div></div>' +
      '<div class="card"><h2>Lộ trình gồm 5 giai đoạn</h2><ol class="small" style="padding-left:18px;margin:0">' +
      Object.values(window.PHASES).map((x) => '<li>' + esc(x.replace(/^Giai đoạn \d · /, '')) + '</li>').join('') + '</ol>' +
      '<p class="small muted" style="margin-bottom:0">Mỗi tuần: 6 ngày học + 1 ngày ôn và kiểm tra. Cuối mỗi tháng có bài kiểm tra mốc, cần đạt 80%.</p></div>' +
      '<div class="card"><label class="f">Tên của bạn</label><input class="in" id="nm" value="' + esc(p.name || '') + '" placeholder="VD: Trường">' +
      '<label class="f">Ngày bắt đầu (ngày 1 của lộ trình)</label><input class="in" type="date" id="st" value="' + esc(p.start || H.dayKey()) + '">' +
      '<label class="f">Giờ học cố định mỗi ngày</label><input class="in" type="time" id="tm" value="' + esc(p.time || '20:30') + '">' +
      '<label class="f">Thời lượng mỗi ngày</label><select class="in" id="mn"><option value="60">60 phút</option><option value="75">75 phút</option><option value="90">90 phút</option></select>' +
      '<label class="f">Vì sao bạn phải giỏi tiếng Trung? (sẽ hiện mỗi ngày)</label><textarea class="in" id="why" placeholder="VD: Để tự đàm phán với đối tác Trung Quốc mà không cần phiên dịch.">' + esc(p.why || '') + '</textarea>' +
      '<label class="f">Phần thưởng khi qua mỗi mốc tháng (không bắt buộc)</label><input class="in" id="rw" value="' + esc(p.reward || '') + '" placeholder="VD: Một bữa lẩu, một cuốn sách"></div>' +
      '<div class="card"><h2>Bản cam kết</h2>' + COMMITS.map((c, i) => '<label class="check"><input type="checkbox" data-c="' + i + '"' + (p.start ? ' checked' : '') + '><span>' + esc(c) + '</span></label>').join('') + '</div>' +
      '<button class="btn primary block" id="go">Ký cam kết & bắt đầu</button><p class="small muted center">Tiến độ được lưu ngay trên máy này. Bạn có thể sao lưu ra file bất cứ lúc nào.</p>';
    H.$('#mn').value = String(p.minutes || 75);
    H.$('#go').onclick = () => {
      const name = H.$('#nm').value.trim(), start = H.$('#st').value, why = H.$('#why').value.trim();
      if (!name || !start) { H.toast('Hãy nhập tên và ngày bắt đầu.'); return; }
      if (why.length < 10) { H.toast('Hãy viết rõ lý do bạn học – đây là thứ giữ bạn đi hết 6 tháng.'); return; }
      if (H.$$('[data-c]').some((c) => !c.checked)) { H.toast('Cần đồng ý cả 4 cam kết.'); return; }
      S().profile = Object.assign(p, { name, start, why, time: H.$('#tm').value || '20:30', minutes: +H.$('#mn').value, reward: H.$('#rw').value.trim(), signed: p.signed || Date.now() });
      H.save(true); location.hash = '#/setup';
    };
  };

  R.setup = () => {
    const m = H.page('Chuẩn bị trước khi học', '', { noTabs: true });
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent);
    m.innerHTML =
      '<div class="card"><h2>1. Cài app lên màn hình chính</h2><p class="small">' + (ios ? 'Trên iPhone: mở trang này bằng <b>Safari</b> → bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên) → <b>Thêm vào MH chính</b>. Mở app từ biểu tượng đó từ nay về sau.' : 'Trên Chrome: bấm menu ⋮ → <b>Cài đặt ứng dụng / Thêm vào màn hình chính</b>.') + '</p><p class="small muted">Lý do: Safari có thể tự xóa dữ liệu của trang web không mở trong 7 ngày. App đã cài lên màn hình chính được giữ dữ liệu ổn định hơn.</p></div>' +
      '<div class="card"><h2>2. Đặt lịch nhắc học hằng ngày</h2><p class="small">Tải file lịch và mở nó: điện thoại sẽ tạo lịch nhắc lúc ' + esc(S().profile.time) + ' mỗi ngày trong 26 tuần.</p><button class="btn block" id="ics">Tải lịch nhắc (.ics)</button></div>' +
      '<div class="card"><h2>3. Kiểm tra giọng đọc tiếng Trung</h2><p class="small">Bấm nghe thử. Nếu không có tiếng hoặc đọc giọng lạ:' + (ios ? ' vào <b>Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung</b> và tải giọng “Tingting” hoặc “Lilian”.' : ' cài gói giọng nói tiếng Trung (Trung Quốc) trong cài đặt chuyển văn bản thành giọng nói của máy.') + '</p><div class="row">' + H.sayBtn('你好，我们开始学习汉语吧！') + '<span class="small muted" id="vc"></span></div></div>' +
      '<div class="card"><h2>4. Chuẩn bị tai nghe có micro</h2><p class="small" style="margin:0">Phần nghe – nhại theo và ghi âm hiệu quả hơn nhiều khi dùng tai nghe.</p></div>' +
      '<button class="btn primary block" id="done">Xong, vào học</button>';
    setTimeout(() => { const vc = H.$('#vc'); if (!vc) return; const v = H.pickVoice(); vc.textContent = v ? 'Giọng: ' + v.name : (H.ttsOK() ? 'Chưa tìm thấy giọng tiếng Trung' : 'Trình duyệt không hỗ trợ đọc'); }, 600);
    H.$('#ics').onclick = () => H.download(H.ics(), 'nhac-hoc-tieng-trung.ics');
    H.$('#done').onclick = () => { location.hash = '#/today'; };
  };

  /* ================= Hôm nay ================= */
  const grammarForDay = (w, d) => { const g = H.planOf(w).g; if (!g.length) return null; return g[Math.min(g.length - 1, Math.floor((Math.min(d, 6) - 1) * g.length / 6))]; };
  const dialogForDay = (w, d) => { const ds = H.planOf(w).d; return ds[d <= 3 || ds.length === 1 ? 0 : 1]; };
  H.tasksToday = () => {
    const day = H.dayIndex(), w = H.curWeek(), d = H.dow(), lg = H.today(), pl = H.planOf(w);
    const due = H.dueCards().length; const T = [];
    T.push({ id: 'review', t: 'Ôn tập flashcard', desc: due ? due + ' thẻ đến hạn · ~' + Math.max(3, Math.round(due * 0.15)) + ' phút' : (H.introducedCount() ? 'Hết thẻ đến hạn hôm nay' : 'Chưa có thẻ nào – học từ mới trước'), href: '#/review', done: due === 0 });
    if (day > H.TOTAL_WEEKS * 7) {
      T.push({ id: 'weak', t: 'Ôn 20 từ yếu nhất', desc: 'Giữ vốn từ sau khi hết lộ trình', href: '#/review?weak=1', done: !!lg.tasks.weak });
      return T;
    }
    if (d <= 6) {
      const tgt = H.newTodayTarget(), left = Math.max(0, tgt - (lg.nw || 0));
      T.push({ id: 'new', t: left ? 'Học ' + left + ' từ mới' : 'Từ mới hôm nay', desc: H.introducedCount() >= window.VOCAB.length ? 'Đã học hết 1.000 từ' : left ? 'Theo lộ trình tuần ' + w + ' · ~' + Math.max(5, left * 2) + ' phút' : 'Đã đủ chỉ tiêu (' + (lg.nw || 0) + ' từ)', href: '#/new', done: left === 0 });
      if (w <= 3) T.push({ id: 'pron', t: 'Luyện phát âm 20 phút', desc: ['Thanh điệu & vận mẫu đơn', 'Thanh mẫu bật hơi, j q x', 'zh ch sh r · -n/-ng · ü · biến điệu'][w - 1], href: '#/pronun', done: !!lg.tasks.pron });
      const g = grammarForDay(w, d);
      if (g) { const gg = H.grammarById(g); T.push({ id: 'g', t: 'Ngữ pháp: ' + gg.t, desc: (S().grammar[g] ? 'Ôn lại & làm lại bài tập' : 'Học mới') + ' · ~15 phút', href: '#/grammar/' + g, done: !!lg.tasks['g:' + g] }); }
      const dl = dialogForDay(w, d); if (dl) { const dd = H.dialogById(dl); T.push({ id: 'listen', t: 'Nghe & nhại theo: ' + dd.t, desc: 'Shadowing cả bài ít nhất 1 lượt · ~15 phút', href: '#/dialog/' + dl, done: !!lg.tasks['d:' + dl] }); }
      T.push({ id: 'speak', t: 'Nói: ' + pl.sv, desc: 'Tự nói, ghi âm, so với câu mẫu · ~10 phút', href: '#/speak', done: !!lg.tasks.speak });
    } else {
      const wk = S().tests['w' + w];
      T.push({ id: 'test', t: 'Bài kiểm tra tuần ' + w, desc: wk ? 'Điểm cao nhất: ' + wk.best + '%' + (wk.best >= 80 ? ' · Đạt' : ' · Cần ≥ 80%') : '20 câu · cần ≥ 80%', href: '#/test/w/' + w, done: !!(wk && wk.best >= 80) });
      if (w === 3) { const pt = S().tests.p3; T.push({ id: 'ptest', t: 'Kiểm tra phát âm', desc: pt ? 'Cao nhất: ' + pt.best + '%' : 'Nghe và nhận diện thanh điệu · cần ≥ 80%', href: '#/test/p/3', done: !!(pt && pt.best >= 80) }); }
      if (pl.m) { const mt = S().tests['m' + w]; T.push({ id: 'mtest', t: 'Kiểm tra mốc ' + pl.m, desc: mt ? 'Cao nhất: ' + mt.best + '%' : (w === 26 ? 'Thi thử cuối khóa · 50 câu' : '40 câu tổng hợp') + ' · cần ≥ 80%', href: '#/test/m/' + w, done: !!(mt && mt.best >= 80) }); }
      T.push({ id: 'wr', t: 'Tự đánh giá tuần ' + w, desc: 'Điều làm tốt, điều cần sửa, kế hoạch tuần tới', href: '#/weekreview/' + w, done: !!S().reviews[w] });
      T.push({ id: 'backup', t: 'Sao lưu tiến độ', desc: 'Xuất file và gửi sang Zalo/Drive', href: '#/progress?backup=1', done: !!lg.tasks.backup });
    }
    return T;
  };

  R.today = () => {
    const st = S(), p = st.profile;
    const day = H.dayIndex();
    if (day < 1) {
      const m = H.page('Hôm nay', '', { tab: 'today' });
      m.innerHTML = '<div class="hero"><div class="big">Còn ' + (1 - day) + ' ngày nữa bắt đầu</div><div class="sub">Ngày 1: ' + H.fmtDate(p.start) + '</div></div><div class="card"><h2>Chuẩn bị</h2><p class="small">Làm quen với phần <a href="#/pronun">Phát âm</a> (thanh điệu) trước. Kiểm tra giọng đọc, lịch nhắc ở <a href="#/setup">trang chuẩn bị</a>.</p></div>';
      return;
    }
    const w = H.curWeek(), pl = H.planOf(w), d = H.dow(), lg = H.today();
    const tasks = H.tasksToday(); const doneN = tasks.filter((t) => t.done).length;
    if (doneN === tasks.length && !lg.tasks.all) { lg.tasks.all = true; H.save(); setTimeout(() => H.toast('Hoàn thành tất cả nhiệm vụ hôm nay. 加油！', 3000), 300); }
    const minutes = Math.round((lg.sec || 0) / 60), target = p.minutes || 75;
    const learned = H.introducedCount(), exp = H.expectedByToday();
    const remainingToday = d <= 6 ? Math.max(0, H.newTodayTarget() - (lg.nw || 0)) : 0;
    const lag = exp - learned - remainingToday; // chậm thật sự, không tính phần từ mới của hôm nay
    let banner = '';
    if (H.missedTwo()) banner = '<div class="banner bad"><b>Bạn đã nghỉ 2 ngày liên tiếp – đã phá cam kết.</b>Không cần tự trách. Ngay bây giờ làm “ngày tối thiểu”: ôn hết flashcard + 15 phút. Chuỗi mới bắt đầu từ hôm nay.</div>';
    else if (H.missedYesterday()) banner = '<div class="banner warn"><b>Hôm qua bạn đã nghỉ.</b>Theo cam kết, hôm nay KHÔNG được nghỉ tiếp. Ít nhất làm ôn tập + 15 phút.</div>';
    const lagLine = lag > 0 ? '<div class="banner warn"><b>Đang chậm ' + lag + ' từ so với lộ trình.</b>' + (d <= 6 ? 'App đã tăng số từ mới hôm nay (tối đa ' + H.MAX_NEW_PER_DAY + ' từ/ngày) và sẽ dồn phần thiếu sang các ngày tới. ' : '') + 'Khi đã ôn xong, có thể học bù: <a href="#/new?extra=1">Học bù 5 từ</a>.</div>' : (exp - learned < -5 ? '<div class="banner good">Bạn đang đi trước lộ trình ' + (learned - exp) + ' từ. Đừng tăng tốc thêm – ưu tiên ôn kỹ và luyện nói.</div>' : '');
    const m = H.page('Hôm nay', '', { tab: 'today', right: '<span class="chip accent">' + H.weekday(H.dayKey()) + ' · ' + H.fmtDate(H.dayKey()) + '</span>' });
    m.innerHTML = banner +
      '<div class="hero"><div class="sub">Ngày ' + day + '/182 · Tuần ' + w + (d === 7 ? ' · Ngày ôn & kiểm tra' : ' · Ngày học ' + d + '/6') + '</div><div class="big">' + esc(pl.t) + '</div>' +
      '<div class="stats"><div class="stat"><b>' + H.streak() + '</b><span>ngày liên tiếp</span></div><div class="stat"><b>' + minutes + '<small style="font-size:13px">/' + target + '</small></b><span>phút hôm nay</span></div><div class="stat"><b>' + learned + '</b><span>/1.000 từ</span></div></div>' +
      '<div style="margin-top:12px" class="bar"><i style="width:' + Math.min(100, day / 182 * 100) + '%"></i></div><div class="sub small" style="margin-top:4px">' + Math.round(day / 182 * 100) + '% chặng đường 6 tháng</div></div>' +
      lagLine +
      '<div class="spread" style="margin:16px 4px 8px"><div class="sec-title" style="margin:0">Nhiệm vụ hôm nay</div><span class="chip ' + (doneN === tasks.length ? 'good' : '') + '">' + doneN + '/' + tasks.length + '</span></div>' +
      tasks.map((t) => '<a class="task ' + (t.done ? 'done' : '') + '" href="' + t.href + '"><span class="tick">' + (t.done ? H.icon('check') : '') + '</span><span class="grow"><div class="ttl">' + esc(t.t) + '</div><div class="desc">' + esc(t.desc) + '</div></span><span class="go">' + H.icon('chev') + '</span></a>').join('') +
      '<p class="small muted" style="margin:6px 4px 16px">Bận? Làm <b>ngày tối thiểu</b>: ôn hết flashcard + đủ 15 phút là vẫn giữ chuỗi. Đồng hồ chỉ chạy khi bạn đang thao tác trong app.</p>' +
      '<div class="card flat"><div class="small muted">Vì sao tôi học</div><div style="font-weight:600;margin-top:4px">“' + esc(p.why) + '”</div>' + (p.reward ? '<div class="small muted" style="margin-top:6px">Phần thưởng mốc tháng: ' + esc(p.reward) + '</div>' : '') + '</div>' +
      (pl.tip ? '<div class="card flat"><div class="small muted">Lưu ý tuần ' + w + '</div><div class="small" style="margin-top:4px">' + esc(pl.tip) + '</div></div>' : '');
  };

  /* ================= Ôn tập SRS ================= */
  R.review = (q) => {
    const weak = q.weak === '1';
    let queue = weak ? H.weakIds(20) : H.dueCards().slice(0, 200);
    const total = queue.length; let done = 0, again = 0;
    const m = H.page(weak ? 'Ôn từ yếu' : 'Ôn tập', '', { back: '#/today', noTabs: true });
    if (!total) { m.innerHTML = '<div class="empty"><p style="font-size:40px;margin:0">✓</p><p>Không còn thẻ nào đến hạn hôm nay.</p><a class="btn primary" href="#/today">Về Hôm nay</a></div>'; if (weak) H.markTask('weak'); return; }
    const show = () => {
      if (!queue.length) {
        if (weak) H.markTask('weak');
        m.innerHTML = '<div class="card center"><h2>Xong phần ôn tập</h2><p>' + done + ' lượt · ' + again + ' lần quên</p><p class="small muted">Thẻ “Quên” đã được xếp lịch ôn lại sớm.</p><a class="btn primary block" href="#/today">Về Hôm nay</a></div>';
        return;
      }
      const id = queue[0], w = H.word(id), mode = weak ? 'read' : H.cardMode(id);
      let front;
      if (mode === 'recall') front = '<div class="small muted">Nói tiếng Trung của:</div><div class="prompt-vi">' + esc(w.vi) + '</div><div class="small muted" style="margin-top:6px">' + esc(w.pos || '') + '</div>';
      else if (mode === 'listen') front = '<div class="small muted">Nghe và nhớ nghĩa</div><div style="margin:18px 0">' + H.sayBtn(w.h) + ' ' + H.slowBtn(w.h) + '</div>';
      else front = '<div class="hz ' + (w.h.length > 2 ? 'long' : '') + '">' + esc(w.h) + '</div><div class="small muted" style="margin-top:6px">Đọc to và nhớ nghĩa</div>';
      m.innerHTML = '<div class="progress-top"><span>' + done + ' xong · còn ' + queue.length + '</span><div class="bar"><i style="width:' + (done / (done + queue.length) * 100) + '%"></i></div></div>' +
        '<div class="fc" id="front">' + front + '</div>' +
        '<button class="btn primary block" style="margin-top:12px" id="flip">Hiện đáp án <span class="kbd-hint small">(Space)</span></button>';
      if (mode === 'listen') setTimeout(() => H.speak(w.h), 200);
      const flip = () => {
        m.innerHTML = '<div class="progress-top"><span>' + done + ' xong · còn ' + queue.length + '</span><div class="bar"><i style="width:' + (done / (done + queue.length) * 100) + '%"></i></div></div>' + H.wordFull(w) +
          '<div class="grades"><button class="btn g1" data-g="1">Quên<small>&lt;10 phút</small></button><button class="btn g2" data-g="2">Khó<small>' + nextLabel(id, 2) + '</small></button><button class="btn g3" data-g="3">Nhớ<small>' + nextLabel(id, 3) + '</small></button><button class="btn g4" data-g="4">Dễ<small>' + nextLabel(id, 4) + '</small></button></div>';
        H.speak(w.h);
        H.$$('[data-g]', m).forEach((b) => b.onclick = () => grade(+b.dataset.g));
      };
      const grade = (g) => {
        queue.shift(); done++;
        if (H.grade(id, g) === 'again') { again++; queue.splice(Math.min(queue.length, 4), 0, id); }
        show();
      };
      H.$('#flip').onclick = flip;
      H.onKey = (e) => {
        if (e.code === 'Space' && H.$('#flip')) { e.preventDefault(); flip(); }
        else if (/^Digit[1-4]$/.test(e.code) && H.$('[data-g]')) grade(+e.code.slice(5));
      };
    };
    show();
  };
  const nextLabel = (id, g) => {
    const c = S().cards[id]; if (!c) return '';
    let iv = g === 2 ? (c.iv < 1 ? 1 : Math.max(1, Math.round(c.iv * 1.2))) : g === 3 ? (c.iv < 1 ? 1 : c.iv < 3 ? 3 : Math.round(c.iv * c.ef)) : (c.iv < 1 ? 3 : Math.round(Math.max(c.iv + 1, c.iv * c.ef * 1.3)));
    return iv < 30 ? iv + ' ngày' : Math.round(iv / 30) + ' tháng';
  };

  /* ================= Học từ mới ================= */
  R.new = (q) => {
    const lg = H.today();
    let n = Math.max(0, H.newTodayTarget() - (lg.nw || 0));
    const extra = q.extra === '1';
    if (extra) n = 5;
    const ids = H.nextNewIds(n);
    const m = H.page('Học từ mới', '', { back: '#/today', noTabs: true });
    if (!ids.length) {
      m.innerHTML = '<div class="empty"><p>' + (H.introducedCount() >= window.VOCAB.length ? 'Bạn đã học hết 1.000 từ của lộ trình.' : 'Bạn đã đủ chỉ tiêu từ mới hôm nay.') + '</p><p class="small">Từ mới nạp quá nhanh sẽ làm số thẻ phải ôn tăng vọt trong các ngày sau. Chỉ học thêm khi phần ôn tập đang nhẹ.</p>' +
        (H.introducedCount() < window.VOCAB.length ? '<a class="btn" href="#/new?extra=1">Học thêm 5 từ</a> ' : '') + '<a class="btn primary" href="#/today">Về Hôm nay</a></div>';
      return;
    }
    let i = 0;
    const learn = () => {
      if (i >= ids.length) { quiz(); return; }
      const w = H.word(ids[i]);
      m.innerHTML = '<div class="progress-top"><span>Từ ' + (i + 1) + '/' + ids.length + '</span><div class="bar"><i style="width:' + (i / ids.length * 100) + '%"></i></div></div>' + H.wordFull(w) +
        '<p class="small muted center">Đọc to từ và câu ví dụ 3 lần. Âm Hán Việt giúp bạn đoán nghĩa các từ ghép sau này.</p>' +
        '<div class="btn-row">' + (i ? '<button class="btn" id="prev">‹ Trước</button>' : '') + '<button class="btn primary" id="next">' + (i === ids.length - 1 ? 'Kiểm tra nhanh' : 'Tiếp ›') + '</button></div>';
      H.speak(w.h);
      H.$('#next').onclick = () => { i++; learn(); };
      const pv = H.$('#prev'); if (pv) pv.onclick = () => { i--; learn(); };
    };
    const quiz = () => {
      const pool = window.VOCAB.filter((x) => x.lv === H.word(ids[0]).lv).map((x) => x.id);
      let qs = [];
      ids.forEach((id) => { qs.push(H.vocabQ(id, 'mean', pool)); qs.push(H.vocabQ(id, 'listen', pool)); });
      qs = H.shuffle(qs);
      const box = document.createElement('div'); m.innerHTML = '<div class="small muted" style="margin-bottom:8px">Kiểm tra nhanh: chọn đúng để ghi nhớ. Câu sai sẽ được hỏi lại.</div>'; m.appendChild(box);
      const run = (list) => H.runQuiz(box, list, (res) => {
        const wrong = res.filter((r) => !r.ok).map((r) => r.q);
        if (wrong.length) { box.innerHTML = ''; run(H.shuffle(wrong.map((q) => H.vocabQ(q.wid, q.say ? 'listen' : 'mean', pool)))); return; }
        ids.forEach((id) => H.introduce(id));
        m.innerHTML = '<div class="card center"><h2>Đã thêm ' + ids.length + ' từ vào ôn tập</h2><p class="small muted">Chúng sẽ quay lại từ ngày mai theo lịch lặp lại ngắt quãng.</p><div class="list" style="text-align:left">' + ids.map((id) => { const w = H.word(id); return '<a class="li" href="#/word/' + id + '"><span class="lz">' + esc(w.h) + '</span><span class="lt"><b>' + esc(w.p) + '</b><span>' + esc(w.vi) + '</span></span></a>'; }).join('') + '</div><a class="btn primary block" href="#/today">Về Hôm nay</a></div>';
      });
      run(qs);
    };
    learn();
  };

  /* ================= Thư viện ================= */
  const fold = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  R.lib = (q) => {
    const tab = q.t || 'words';
    const m = H.page('Thư viện', '', { tab: 'lib' });
    m.innerHTML = '<div class="seg">' + [['words', 'Từ vựng'], ['grammar', 'Ngữ pháp'], ['dialog', 'Hội thoại']].map((x) => '<button data-t="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div><div id="lb"></div>';
    H.$$('[data-t]', m).forEach((b) => b.onclick = () => { location.hash = '#/lib?t=' + b.dataset.t; });
    const lb = H.$('#lb');
    if (tab === 'grammar') {
      lb.innerHTML = [1, 2, 3].map((lv) => '<div class="sec-title">Cấp ' + lv + '</div><div class="list">' + window.GRAMMAR.filter((g) => g.lv === lv).map((g) => { const r = S().grammar[g.id]; return '<a class="li" href="#/grammar/' + g.id + '"><span class="lt"><b>' + esc(g.t) + '</b><span class="zh">' + esc(g.pt) + '</span></span>' + (r ? '<span class="chip ' + (r.score >= 80 ? 'good' : 'warn') + '">' + r.score + '%</span>' : '') + '</a>'; }).join('') + '</div>').join('');
      return;
    }
    if (tab === 'dialog') {
      lb.innerHTML = [1, 2, 3].map((lv) => '<div class="sec-title">Cấp ' + lv + '</div><div class="list">' + window.DIALOGUES.filter((d) => d.lv === lv).map((d) => { const r = S().dialogs[d.id]; return '<a class="li" href="#/dialog/' + d.id + '"><span class="lt"><b>' + esc(d.t) + '</b><span>' + esc(d.tp) + ' · ' + esc(d.c) + '</span></span>' + (r ? '<span class="chip good">' + r.shadow + '×</span>' : '') + '</a>'; }).join('') + '</div>').join('');
      return;
    }
    lb.innerHTML = '<input class="in" id="qs" placeholder="Tìm: chữ Hán, pinyin, nghĩa, Hán Việt…" value="' + esc(q.s || '') + '"><div class="seg" style="margin-top:10px">' + [['all', 'Tất cả'], ['1', 'Cấp 1'], ['2', 'Cấp 2'], ['3', 'Cấp 3'], ['learned', 'Đã học'], ['weak', 'Từ yếu']].map((x) => '<button data-f="' + x[0] + '" class="' + ((q.f || 'all') === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div><div id="wl"></div>';
    let f = q.f || 'all';
    const draw = () => {
      const s = fold(H.$('#qs').value.trim());
      const weakSet = new Set(H.weakIds(50).filter((id) => S().cards[id].l > 0));
      let list = window.VOCAB.filter((w) => (f === 'all' || (f === 'learned' ? !!S().cards[w.id] : f === 'weak' ? weakSet.has(w.id) : String(w.lv) === f)));
      if (s) list = list.filter((w) => w.h.includes(s) || fold(w.p).replace(/[\s']/g, '').includes(s.replace(/\s/g, '')) || fold(w.vi).includes(s) || fold(w.hv).includes(s));
      H.$('#wl').innerHTML = '<p class="small muted">' + list.length + ' từ</p><div class="list">' + list.slice(0, 300).map((w) => '<a class="li" href="#/word/' + w.id + '"><span class="lz">' + esc(w.h) + '</span><span class="lt"><b>' + H.pyHTML(w.p) + ' <span class="small muted" style="display:inline">· ' + esc(w.hv) + '</span></b><span>' + esc(w.vi) + '</span></span>' + (S().cards[w.id] ? '<span class="chip good">✓</span>' : '') + '</a>').join('') + '</div>' + (list.length > 300 ? '<p class="small muted center">Gõ để tìm thêm…</p>' : '');
    };
    H.$('#qs').oninput = draw;
    H.$$('[data-f]', lb).forEach((b) => b.onclick = () => { f = b.dataset.f; H.$$('[data-f]', lb).forEach((x) => x.classList.toggle('on', x === b)); draw(); });
    draw();
  };

  R.word = (q, id) => {
    const w = H.word(+id); if (!w) { location.hash = '#/lib'; return; }
    const c = S().cards[w.id];
    const m = H.page('Từ vựng', '', { back: '#/lib', noTabs: true });
    m.innerHTML = H.wordFull(w) + '<div class="card" style="margin-top:12px">' + (c ? '<div class="small">Đã học từ ' + H.fmtDate(c.intro) + ' · ôn ' + c.r + ' lần · quên ' + c.l + ' lần · lần tới: ' + (c.iv ? 'sau ' + c.iv + ' ngày' : 'sớm') + '</div>' : '<div class="small muted">Chưa học. Từ này nằm trong lộ trình HSK cấp ' + w.lv + '.</div><button class="btn block" style="margin-top:10px" id="add">Thêm vào ôn tập ngay</button>') + '</div>' +
      '<div class="card"><h2>Tự nói câu ví dụ</h2></div>';
    const card = m.lastElementChild; card.appendChild(H.recordWidget(w.ex));
    const add = H.$('#add'); if (add) add.onclick = () => { H.introduce(w.id); H.toast('Đã thêm vào ôn tập'); R.word(q, id); };
  };

  /* ================= Ngữ pháp ================= */
  R.grammar = (q, gid) => {
    const g = H.grammarById(gid); if (!g) { location.hash = '#/lib?t=grammar'; return; }
    const r = S().grammar[gid];
    const m = H.page('Ngữ pháp', '', { back: q.from || '#/today', noTabs: true });
    m.innerHTML = '<div class="card"><div class="spread"><span class="chip accent">HSK ' + g.lv + '</span>' + (r ? '<span class="chip ' + (r.score >= 80 ? 'good' : 'warn') + '">Lần trước: ' + r.score + '%</span>' : '') + '</div><h2 style="margin-top:8px;font-size:20px">' + esc(g.t) + '</h2><div class="pattern">' + esc(g.pt) + '</div><p>' + esc(g.d) + '</p>' + (g.note ? '<div class="note"><b>Lỗi hay gặp:</b> ' + esc(g.note) + '</div>' : '') + '</div>' +
      '<div class="sec-title">Ví dụ – bấm để nghe, đọc to theo</div>' + g.ex.map((e) => '<div class="card flat"><div class="spread"><div class="grow"><div class="ex-zh">' + esc(e[0]) + '</div><div class="ex-py">' + H.pyHTML(e[1]) + '</div><div class="ex-vi">' + esc(e[2]) + '</div></div>' + H.sayBtn(e[0]) + '</div></div>').join('') +
      '<div class="sec-title">Tự đặt câu</div><div class="card flat small">Nói to 2 câu của riêng bạn theo mẫu <span class="zh">' + esc(g.pt) + '</span>, về công việc hoặc cuộc sống của bạn. Nói được câu của chính mình mới là đã học xong.</div>' +
      '<button class="btn primary block" id="ex">Làm bài tập (' + g.q.length + ' câu)</button><div id="qz" style="margin-top:12px"></div>';
    H.$('#ex').onclick = () => {
      H.$('#ex').remove();
      H.runQuiz(H.$('#qz'), H.grammarQs(gid), (res) => {
        const pct = Math.round(res.filter((x) => x.ok).length / res.length * 100);
        S().grammar[gid] = { score: pct, at: H.dayKey() }; H.markTask('g:' + gid);
        H.$('#qz').innerHTML = H.quizSummary(res, { pass: 80, passMsg: 'Đã ghi nhận vào nhiệm vụ hôm nay.', failMsg: 'Đọc lại phần giải thích và làm lại.' }) + '<div class="btn-row"><a class="btn" href="#/grammar/' + gid + '?r=' + Date.now() + '">Làm lại</a><a class="btn primary" href="#/today">Về Hôm nay</a></div>';
      });
    };
  };

  /* ================= Hội thoại ================= */
  R.dialog = (q, did) => {
    const d = H.dialogById(did); if (!d) { location.hash = '#/lib?t=dialog'; return; }
    const st = S().settings;
    const m = H.page(d.t, '', { back: q.from || '#/today', noTabs: true });
    let hidePy = !st.showPy, hideVi = false;
    m.innerHTML = '<div class="card flat"><div class="spread"><span class="chip accent">' + esc(d.tp) + ' · HSK ' + d.lv + '</span></div><p class="small" style="margin:8px 0 0">' + esc(d.c) + '</p></div>' +
      '<div class="seg"><button data-mode="read" class="on">Đọc & nghe</button><button data-mode="shadow">Nhại theo</button><button data-mode="role">Đóng vai B</button></div>' +
      '<div class="row wrap" style="margin-bottom:10px"><button class="btn sm" id="tPy">Pinyin</button><button class="btn sm" id="tVi">Tiếng Việt</button><span class="grow"></span><button class="btn sm" id="play">▶ Phát cả bài</button></div>' +
      '<div id="lines"></div><div id="ctl"></div>' +
      '<div class="sec-title">Luyện nói theo tình huống</div><div id="sp"></div>';
    const lines = H.$('#lines');
    const drawLines = () => {
      lines.className = (hidePy ? 'hide-py ' : '') + (hideVi ? 'hide-vi' : '');
      lines.innerHTML = d.l.map((l, i) => '<div class="line ' + l[0] + '" data-i="' + i + '"><div class="who">' + l[0] + '</div><div class="bub"><div class="ex-zh">' + esc(l[1]) + '</div><div class="ex-py">' + H.pyHTML(l[2]) + '</div><div class="ex-vi">' + esc(l[3]) + '</div></div></div>').join('');
      H.$$('.line', lines).forEach((el) => el.onclick = () => playLine(+el.dataset.i));
    };
    let stopFlag = false;
    const playLine = async (i) => { H.$$('.line', lines).forEach((x) => x.classList.toggle('playing', +x.dataset.i === i)); await H.speak(d.l[i][1]); };
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    const syncT = () => { H.$('#tPy').classList.toggle('primary', !hidePy); H.$('#tVi').classList.toggle('primary', !hideVi); };
    H.$('#tPy').onclick = () => { hidePy = !hidePy; syncT(); drawLines(); };
    H.$('#tVi').onclick = () => { hideVi = !hideVi; syncT(); drawLines(); };
    syncT();
    H.$('#play').onclick = async () => { stopFlag = false; for (let i = 0; i < d.l.length && !stopFlag; i++) { await playLine(i); await pause(500); } };
    const setMode = (mode) => {
      stopFlag = true; H.stopSpeak();
      H.$$('[data-mode]', m).forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
      const ctl = H.$('#ctl'); drawLines();
      if (mode === 'read') { ctl.innerHTML = '<p class="small muted">Bấm vào từng câu để nghe. Tắt pinyin khi đã quen để luyện đọc chữ Hán.</p>'; return; }
      if (mode === 'shadow') {
        ctl.innerHTML = '<div class="card"><p class="small" style="margin-top:0"><b>Shadowing:</b> app đọc từng câu rồi dừng để bạn nhại lại NGAY, to, đúng ngữ điệu. Làm ít nhất 1 lượt cả bài.</p><button class="btn primary block" id="sh">Bắt đầu nhại theo</button></div>';
        H.$('#sh').onclick = async () => {
          stopFlag = false; H.$('#sh').disabled = true; H.$('#sh').textContent = 'Đang chạy… nói theo sau mỗi câu';
          for (let i = 0; i < d.l.length && !stopFlag; i++) { await playLine(i); await pause(1200 + d.l[i][1].length * 380); }
          if (stopFlag) return;
          S().dialogs[did] = { shadow: ((S().dialogs[did] || {}).shadow || 0) + 1, at: H.dayKey() }; H.markTask('d:' + did);
          ctl.innerHTML = '<div class="banner good"><b>Xong 1 lượt shadowing.</b>Làm thêm lượt nữa với pinyin tắt để nhớ lâu hơn.</div><button class="btn block" id="again">Nhại thêm lượt nữa</button>';
          H.$('#again').onclick = () => setMode('shadow');
        };
        return;
      }
      // Đóng vai B
      let i = 0;
      const step = async () => {
        if (i >= d.l.length) { H.markTask('d:' + did); S().dialogs[did] = { shadow: ((S().dialogs[did] || {}).shadow || 0) + 1, at: H.dayKey() }; H.save(); ctl.innerHTML = '<div class="banner good"><b>Hoàn thành vai B.</b>Thử lại khi tắt cả pinyin và tiếng Việt.</div>'; return; }
        const l = d.l[i];
        H.$$('.line', lines).forEach((x) => { const k = +x.dataset.i; x.style.display = k <= i ? '' : 'none'; x.classList.toggle('playing', k === i); });
        if (l[0] === 'A') { ctl.innerHTML = ''; await playLine(i); i++; step(); return; }
        const el = H.$('.line[data-i="' + i + '"] .bub', lines);
        el.innerHTML = '<div class="small muted">Bạn nói (nghĩa):</div><div style="font-weight:600">' + esc(l[3]) + '</div>';
        ctl.innerHTML = '<div class="card" id="rw"></div>';
        const rw = H.recordWidget(l[1]); H.$('#rw').appendChild(rw);
        const b = document.createElement('div'); b.className = 'btn-row'; b.style.marginTop = '10px';
        b.innerHTML = '<button class="btn primary">Xem câu đúng & tiếp</button>'; H.$('#rw').appendChild(b);
        b.firstChild.onclick = () => { el.innerHTML = '<div class="ex-zh">' + esc(l[1]) + '</div><div class="ex-py">' + H.pyHTML(l[2]) + '</div><div class="ex-vi">' + esc(l[3]) + '</div>'; H.speak(l[1]).then(() => { i++; step(); }); };
      };
      ctl.innerHTML = '<div class="card"><p class="small" style="margin-top:0">App đọc vai A. Đến lượt B, bạn nhìn nghĩa tiếng Việt và tự nói câu tiếng Trung.</p><button class="btn primary block" id="rs">Bắt đầu</button></div>';
      H.$('#rs').onclick = () => step();
    };
    H.$$('[data-mode]', m).forEach((b) => b.onclick = () => setMode(b.dataset.mode));
    setMode('read');
    H.$('#sp').innerHTML = d.s.map((s, k) => '<details class="card"><summary>' + (k + 1) + '. ' + esc(s[0]) + '</summary><div style="margin-top:10px"><div class="spread"><div class="grow"><div class="ex-zh">' + esc(s[1]) + '</div><div class="ex-py">' + H.pyHTML(s[2]) + '</div></div>' + H.sayBtn(s[1].replace(/……/g, '')) + '</div></div></details>').join('');
  };

  /* ================= Nói (nhiệm vụ tuần) ================= */
  R.speak = () => {
    const w = H.curWeek(), pl = H.planOf(w);
    const m = H.page('Luyện nói tuần ' + w, '', { back: '#/today', noTabs: true });
    m.innerHTML = '<div class="card"><div class="small muted">Nhiệm vụ</div><h2 style="font-size:19px;margin-top:4px">' + esc(pl.sv) + '</h2><ol class="small" style="padding-left:18px;margin-bottom:0"><li>Tự nói trước, KHÔNG xem câu mẫu (cho phép nói sai).</li><li>Ghi âm lại, nghe bản ghi.</li><li>Mở câu mẫu, nghe, nhại theo 3 lần.</li><li>Nói lại lần cuối và ghi âm để so sánh.</li></ol></div>' +
      '<div class="card" id="rec"></div>' +
      '<details class="card"><summary>Xem câu mẫu</summary><div style="margin-top:10px"><div class="spread"><div class="grow"><div class="ex-zh">' + esc(pl.sz) + '</div><div class="ex-py">' + H.pyHTML(pl.sp) + '</div></div>' + H.sayBtn(pl.sz) + '</div><div class="row" style="margin-top:8px">' + H.slowBtn(pl.sz) + '<span class="small muted">Nghe chậm</span></div></div></details>' +
      '<button class="btn primary block" id="ok">Tôi đã nói xong</button>';
    H.$('#rec').appendChild(H.recordWidget(pl.sz, () => H.markTask('speak')));
    H.$('#ok').onclick = () => { H.markTask('speak'); location.hash = '#/today'; };
  };

  /* ================= Phát âm ================= */
  R.pronun = (q) => {
    const tab = q.t || 'tones', P = window.PRONUN;
    const m = H.page('Phát âm', '', { tab: 'pron' });
    const TABS = [['tones', 'Thanh điệu'], ['drill', 'Luyện nghe thanh'], ['pit', 'Lỗi hay gặp'], ['ini', 'Thanh mẫu'], ['fin', 'Vận mẫu'], ['san', 'Biến điệu']];
    m.innerHTML = '<div class="seg">' + TABS.map((x) => '<button data-t="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div><div id="pb"></div>';
    H.$$('[data-t]', m).forEach((b) => b.onclick = () => { location.hash = '#/pronun?t=' + b.dataset.t; });
    const pb = H.$('#pb');
    if (tab === 'tones') {
      pb.innerHTML = '<div class="card flat small">Màu pinyin trong app: <b class="tone1">thanh 1</b> · <b class="tone2">thanh 2</b> · <b class="tone3">thanh 3</b> · <b class="tone4">thanh 4</b> · <b class="tone5">thanh nhẹ</b></div><div class="card"><div class="spread"><div><b>Nghe 4 thanh liên tiếp</b><div class="small muted zh">妈 麻 马 骂 · mā má mǎ mà</div></div>' + H.sayBtn('妈，麻，马，骂') + '</div></div>' +
        P.tones.map((t) => '<div class="card"><h2 class="tone' + t.n + '">' + esc(t.name) + ' <span style="font-weight:400">' + t.mark + '</span></h2><p class="small">' + esc(t.vi) + '</p><div class="row wrap">' + t.ex.map((e) => '<button class="btn sm" data-say="' + esc(e[0]) + '"><span class="zh">' + esc(e[0]) + '</span>&nbsp;<span class="tone' + t.n + '">' + esc(e[1]) + '</span></button>').join('') + '</div></div>').join('') +
        '<p class="small muted">Mẹo: ghi âm bạn đọc 妈 麻 马 骂 và nghe lại. Đa số người Việt đọc thanh 1 quá thấp và thanh 4 quá ngắn.</p><div class="card" id="rc"></div>';
      H.$('#rc').appendChild(H.recordWidget('妈麻马骂'));
    } else if (tab === 'ini' || tab === 'fin') {
      const L = tab === 'ini' ? P.initials : P.finals;
      pb.innerHTML = '<p class="small muted">Bấm từng ô để nghe chữ mẫu. Đọc to theo.</p><div class="pgrid">' + L.map((x) => '<button class="pcell" data-say="' + esc(x[2]) + '"><b>' + esc(x[0]) + '</b><span class="zh">' + esc(x[2]) + '</span><p>' + esc(x[1]) + ' · ' + esc(x[3]) + '</p></button>').join('') + '</div>';
    } else if (tab === 'san') {
      pb.innerHTML = P.sandhi.map((s) => '<div class="card"><h2>' + esc(s.t) + '</h2><p class="small">' + esc(s.d) + '</p><div class="row wrap">' + s.ex.map((e) => '<button class="btn sm" data-say="' + esc(e[0]) + '"><span class="zh">' + esc(e[0]) + '</span>&nbsp;' + esc(e[1]) + '</button>').join('') + '</div></div>').join('');
    } else if (tab === 'pit') {
      pb.innerHTML = P.pitfalls.map((p, k) => '<div class="card"><h2>' + esc(p.t) + '</h2><p class="small">' + esc(p.d) + '</p><div class="row wrap">' + p.pairs.map((x) => '<span class="row" style="gap:4px"><button class="btn sm" data-say="' + esc(x[0]) + '"><span class="zh">' + x[0] + '</span>&nbsp;' + esc(x[1]) + '</button><span class="muted">/</span><button class="btn sm" data-say="' + esc(x[2]) + '"><span class="zh">' + x[2] + '</span>&nbsp;' + esc(x[3]) + '</button></span>').join('') + '</div><button class="btn sm primary" style="margin-top:10px" data-pq="' + k + '">Nghe & chọn (8 câu)</button><div data-pqb="' + k + '"></div></div>').join('');
      H.$$('[data-pq]', pb).forEach((b) => b.onclick = () => {
        const p = P.pitfalls[+b.dataset.pq]; const box = H.$('[data-pqb="' + b.dataset.pq + '"]', pb); b.remove();
        const qs = Array.from({ length: 8 }, () => { const pr = p.pairs[Math.floor(Math.random() * p.pairs.length)]; const first = Math.random() < 0.5; const ans = first ? 0 : 1; return { k: 'mc', say: first ? pr[0] : pr[2], prompt: '<div class="qtext">Bạn nghe thấy âm nào?</div><div class="center" style="margin:12px 0">' + H.sayBtn(first ? pr[0] : pr[2]) + '</div>', o: [pr[1], pr[3]], a: ans, why: pr[0] + ' ' + pr[1] + ' · ' + pr[2] + ' ' + pr[3] }; });
        H.runQuiz(box, qs, (res) => { box.innerHTML = H.quizSummary(res, {}); H.today().tasks.pronQ = (H.today().tasks.pronQ || 0) + res.length; if (H.today().tasks.pronQ >= 10) H.markTask('pron'); H.save(); });
      });
    } else {
      pb.innerHTML = '<div class="card"><p class="small" style="margin-top:0">Nghe từ và chọn đúng tổ hợp thanh điệu. Đây là bài luyện tai quan trọng nhất trong 3 tuần đầu. Làm 10 câu là hoàn thành nhiệm vụ phát âm hôm nay.</p><button class="btn primary block" id="dr">Bắt đầu 10 câu</button></div><div id="db"></div>';
      H.$('#dr').onclick = () => { H.$('#dr').closest('.card').remove(); runToneDrill(H.$('#db'), 10, (res) => { H.$('#db').innerHTML = H.quizSummary(res, {}) + '<a class="btn primary block" href="#/pronun?t=drill&r=' + Date.now() + '">Làm thêm 10 câu</a>'; H.markTask('pron'); }); };
    }
  };
  const TN = ['', '1', '2', '3', '4', 'nhẹ'];
  const toneLabel = (ts) => ts.map((t) => 'Thanh ' + TN[t]).join(' + ');
  H.toneDrillQs = (n) => {
    const learned = new Set(Object.keys(S().cards).map(Number));
    let pool = window.VOCAB.filter((w) => w.h.length <= 2 && !/[一不儿]/.test(w.h));
    pool = pool.filter((w) => { const t = H.tones(w.p); return t.length === w.h.length && !(t.length === 2 && t[0] === 3 && t[1] === 3); });
    const pref = pool.filter((w) => learned.has(w.id) || w.lv === 1);
    const src = pref.length > 40 ? pref : pool;
    return H.pick(src, n).map((w) => {
      const ts = H.tones(w.p); const key = ts.join('-'); const set = new Set([key]);
      let guard = 0;
      while (set.size < 4 && guard++ < 50) { const x = ts.map((t, i) => (Math.random() < 0.6 || i === ts.length - 1) ? 1 + Math.floor(Math.random() * (ts.length === 2 && i === 1 ? 5 : 4)) : t); if (!(x.length === 2 && x[0] === 3 && x[1] === 3)) set.add(x.join('-')); }
      const opts = H.shuffle(Array.from(set));
      return { k: 'mc', say: w.h, prompt: '<div class="qtext">Nghe và chọn thanh điệu</div><div class="center" style="margin:12px 0">' + H.sayBtn(w.h) + ' ' + H.slowBtn(w.h) + '</div>', o: opts.map((o) => toneLabel(o.split('-').map(Number))), a: opts.indexOf(key), why: '<span class="zh">' + esc(w.h) + '</span> ' + H.pyHTML(w.p) + ' · ' + esc(w.vi) };
    });
  };
  const runToneDrill = (box, n, done) => H.runQuiz(box, H.toneDrillQs(n), done);

  /* ================= Kiểm tra ================= */
  R.test = (q, kind, num) => {
    num = +num; const key = kind + num;
    const m = H.page(kind === 'w' ? 'Kiểm tra tuần ' + num : kind === 'p' ? 'Kiểm tra phát âm' : (num === 26 ? 'Thi thử cuối khóa' : 'Kiểm tra mốc ' + H.planOf(num).m), '', { back: '#/today', noTabs: true });
    const learned = H.introducedIds();
    let qs = [];
    if (kind === 'p') qs = H.toneDrillQs(20);
    else {
      const upto = H.planOf(num).n;
      const allowed = learned.length ? learned : window.VOCAB.slice(0, upto).map((w) => w.id);
      const pool = allowed.length >= 12 ? allowed : window.VOCAB.slice(0, Math.max(upto, 40)).map((w) => w.id);
      const weekIds = H.weekWordIds(num).filter((id) => pool.includes(id));
      const nV = kind === 'w' ? 14 : (num === 26 ? 36 : 30);
      const fromWeek = kind === 'w' ? H.pick(weekIds, Math.round(nV * 0.7)) : [];
      const rest = H.pick(pool.filter((id) => !fromWeek.includes(id)), nV - fromWeek.length);
      const types = ['mean', 'hz', 'listen', 'py'];
      qs = fromWeek.concat(rest).map((id, i) => H.vocabQ(id, types[i % 4], pool));
      const gUpTo = window.PLAN.slice(0, num).flatMap((p) => p.g);
      const gWeek = kind === 'w' ? H.planOf(num).g : [];
      const nG = kind === 'w' ? 6 : (num === 26 ? 14 : 10);
      let gq = gWeek.flatMap((g) => H.grammarQs(g));
      if (gq.length < nG) gq = gq.concat(H.pick(gUpTo.filter((g) => !gWeek.includes(g)), nG).flatMap((g) => H.grammarQs(g)));
      qs = H.shuffle(qs.concat(H.pick(gq, nG)));
    }
    const prev = S().tests[key];
    m.innerHTML = '<div class="card"><h2>' + qs.length + ' câu · cần đạt 80%</h2><p class="small">' + (kind === 'p' ? 'Nghe và chọn đúng thanh điệu. Đeo tai nghe.' : 'Gồm: nghĩa từ, chữ Hán, nghe, pinyin và ngữ pháp. Từ trả lời sai sẽ được đưa về ôn tập ngay.') + '</p>' + (prev ? '<p class="small muted">Lần gần nhất: ' + prev.score + '% · cao nhất: ' + prev.best + '%</p>' : '') + '<button class="btn primary block" id="go">Bắt đầu</button></div><div id="tq"></div>';
    H.$('#go').onclick = () => {
      H.$('#go').closest('.card').remove();
      H.runQuiz(H.$('#tq'), qs, (res) => {
        const pct = Math.round(res.filter((r) => r.ok).length / res.length * 100);
        const old = S().tests[key] || { best: 0 };
        S().tests[key] = { score: pct, best: Math.max(old.best || 0, pct), at: H.dayKey(), n: (old.n || 0) + 1 };
        res.filter((r) => !r.ok && r.q.wid != null && S().cards[r.q.wid]).forEach((r) => { const c = S().cards[r.q.wid]; c.due = Date.now(); c.iv = Math.min(c.iv, 1); });
        if (pct >= 80) H.markTask(kind === 'w' ? 'test' : kind === 'p' ? 'ptest' : 'mtest');
        H.save(true);
        H.$('#tq').innerHTML = H.quizSummary(res, { pass: 80, passMsg: kind === 'm' && S().profile.reward ? 'Bạn đã qua mốc – nhận phần thưởng: ' + esc(S().profile.reward) + '!' : 'Tiếp tục giữ nhịp.', failMsg: 'Các từ sai đã được đưa về ôn tập. Ôn lại, nghỉ một chút rồi làm lại. Chưa đạt thì chưa qua tuần.' }) + '<div class="btn-row"><a class="btn" href="#/test/' + kind + '/' + num + '?r=' + Date.now() + '">Làm lại</a><a class="btn primary" href="#/today">Về Hôm nay</a></div>';
      });
    };
  };

  /* ================= Tự đánh giá tuần ================= */
  R.weekreview = (q, num) => {
    num = +num; const r = S().reviews[num] || {};
    const start = H.addDays(S().profile.start, (num - 1) * 7);
    let kept = 0, mins = 0, nw = 0;
    for (let i = 0; i < 7; i++) { const k = H.addDays(start, i); if (H.kept(k)) kept++; const lg = S().log[k]; if (lg) { mins += (lg.sec || 0) / 60; nw += lg.nw || 0; } }
    const wt = S().tests['w' + num];
    const m = H.page('Tự đánh giá tuần ' + num, '', { back: '#/today', noTabs: true });
    m.innerHTML = '<div class="kpis"><div class="kpi"><b>' + kept + '/7</b><span>ngày giữ chuỗi</span></div><div class="kpi"><b>' + Math.round(mins) + '</b><span>phút học</span></div><div class="kpi"><b>' + nw + '</b><span>từ mới</span></div><div class="kpi"><b>' + (wt ? wt.best + '%' : '—') + '</b><span>kiểm tra tuần</span></div></div>' +
      '<div class="card" style="margin-top:12px"><label class="f">Năng lượng & động lực tuần này (1–5)</label><select class="in" id="en">' + [5, 4, 3, 2, 1].map((x) => '<option' + (+r.en === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select>' +
      '<label class="f">Điều tôi làm tốt</label><textarea class="in" id="good">' + esc(r.good || '') + '</textarea>' +
      '<label class="f">Điều cản trở / tôi làm chưa tốt</label><textarea class="in" id="bad">' + esc(r.bad || '') + '</textarea>' +
      '<label class="f">Tuần tới tôi sẽ làm khác đi điều gì (cụ thể)</label><textarea class="in" id="next">' + esc(r.next || '') + '</textarea></div>' +
      '<button class="btn primary block" id="sv">Lưu đánh giá</button>';
    H.$('#sv').onclick = () => {
      const v = { en: +H.$('#en').value, good: H.$('#good').value.trim(), bad: H.$('#bad').value.trim(), next: H.$('#next').value.trim(), at: H.dayKey() };
      if (!v.next) { H.toast('Hãy ghi ít nhất 1 điều sẽ làm khác ở tuần tới.'); return; }
      S().reviews[num] = v; H.save(true); H.toast('Đã lưu'); location.hash = '#/today';
    };
  };

  /* ================= Lộ trình ================= */
  R.plan = () => {
    const cw = H.curWeek(), day = H.dayIndex();
    const m = H.page('Lộ trình 26 tuần', '', { tab: 'plan' });
    let html = '', ph = 0;
    window.PLAN.forEach((p) => {
      if (p.ph !== ph) { ph = p.ph; html += '<div class="sec-title">' + esc(window.PHASES[ph]) + '</div>'; }
      const cls = day >= 1 && p.w === cw ? 'cur' : (day >= 1 && p.w < cw ? 'past' : '');
      const wt = S().tests['w' + p.w];
      html += '<a class="wk ' + cls + '" href="#/week/' + p.w + '"><span class="n">' + p.w + '</span><span class="grow"><b>' + esc(p.t) + '</b><div class="small muted">' + (p.w > 1 ? window.PLAN[p.w - 2].n : 0) + '→' + p.n + ' từ' + (p.m ? ' · <b style="color:var(--accent)">Mốc ' + esc(p.m) + '</b>' : '') + '</div></span>' + (wt ? '<span class="chip ' + (wt.best >= 80 ? 'good' : 'warn') + '">' + wt.best + '%</span>' : '') + '</a>';
    });
    m.innerHTML = '<div class="card flat small">Bắt đầu: <b>' + H.fmtDate(S().profile.start) + '</b> · Kết thúc dự kiến: <b>' + H.fmtDate(H.addDays(S().profile.start, 181)) + '</b></div><div class="weeks">' + html + '</div>';
  };
  R.week = (q, num) => {
    num = +num; const p = H.planOf(num); if (!p) { location.hash = '#/plan'; return; }
    const ids = H.weekWordIds(num);
    const m = H.page('Tuần ' + num + ': ' + p.t, '', { back: '#/plan', noTabs: true });
    m.innerHTML = '<div class="card"><span class="chip accent">' + esc(window.PHASES[p.ph]) + '</span><p>' + esc(p.f) + '</p>' + (p.tip ? '<div class="note">' + esc(p.tip) + '</div>' : '') + '</div>' +
      (p.g.length ? '<div class="sec-title">Ngữ pháp</div><div class="list">' + p.g.map((g) => { const gg = H.grammarById(g), r = S().grammar[g]; return '<a class="li" href="#/grammar/' + g + '?from=' + encodeURIComponent('#/week/' + num) + '"><span class="lt"><b>' + esc(gg.t) + '</b><span class="zh">' + esc(gg.pt) + '</span></span>' + (r ? '<span class="chip ' + (r.score >= 80 ? 'good' : 'warn') + '">' + r.score + '%</span>' : '') + '</a>'; }).join('') + '</div>' : '') +
      '<div class="sec-title">Hội thoại</div><div class="list">' + p.d.map((d) => { const dd = H.dialogById(d); return '<a class="li" href="#/dialog/' + d + '?from=' + encodeURIComponent('#/week/' + num) + '"><span class="lt"><b>' + esc(dd.t) + '</b><span>' + esc(dd.c) + '</span></span></a>'; }).join('') + '</div>' +
      '<div class="sec-title">Luyện nói</div><div class="card flat"><b>' + esc(p.sv) + '</b><div class="ex-zh" style="margin-top:6px">' + esc(p.sz) + '</div><div class="ex-py">' + H.pyHTML(p.sp) + '</div></div>' +
      (ids.length ? '<div class="sec-title">' + ids.length + ' từ của tuần</div><div class="list">' + ids.map((id) => { const w = H.word(id); return '<a class="li" href="#/word/' + id + '"><span class="lz">' + esc(w.h) + '</span><span class="lt"><b>' + H.pyHTML(w.p) + '</b><span>' + esc(w.vi) + '</span></span>' + (S().cards[id] ? '<span class="chip good">✓</span>' : '') + '</a>'; }).join('') + '</div>' : '');
  };

  /* ================= Tiến độ & cài đặt ================= */
  R.progress = (q) => {
    const st = S(), p = st.profile;
    const day = Math.max(0, H.dayIndex());
    const mt = H.mastery();
    let acc = 0, tot = 0; Object.values(st.log).forEach((l) => { acc += l.ok || 0; tot += l.rev || 0; });
    const m = H.page('Tiến độ', '', { tab: 'prog' });
    let heat = '';
    for (let i = 0; i < 182; i++) {
      const k = H.addDays(p.start, i); const future = H.diffDays(k, H.dayKey()) < 0; const s = future ? -1 : H.dayStatus(k);
      heat += '<i class="' + (s >= 1 ? 'h' + s : (!future && H.diffDays(k, H.dayKey()) > 0 ? 'miss' : '')) + (k === H.dayKey() ? ' today' : '') + '" title="' + H.fmtDate(k) + '"></i>';
    }
    const tests = window.PLAN.filter((x) => x.w <= Math.max(1, H.curWeek())).map((x) => { const t = st.tests['w' + x.w], mm = st.tests['m' + x.w]; return '<div class="li"><span class="lt"><b>Tuần ' + x.w + '</b><span>' + esc(x.t) + '</span></span>' + (t ? '<span class="chip ' + (t.best >= 80 ? 'good' : 'warn') + '">' + t.best + '%</span>' : '<span class="chip">—</span>') + (x.m ? (mm ? ' <span class="chip ' + (mm.best >= 80 ? 'good' : 'bad') + '">Mốc ' + mm.best + '%</span>' : ' <span class="chip">Mốc —</span>') : '') + '</div>'; }).join('');
    const voices = H.zhVoices();
    m.innerHTML =
      '<div class="kpis"><div class="kpi"><b>' + H.streak() + '</b><span>ngày liên tiếp (kỷ lục ' + H.bestStreak() + ')</span></div><div class="kpi"><b>' + H.daysStudied() + '/' + Math.min(day, 182) + '</b><span>ngày đã học / đã qua</span></div>' +
      '<div class="kpi"><b>' + H.introducedCount() + '</b><span>từ đã học / 1.000</span></div><div class="kpi"><b>' + Math.round(H.totalMinutes() / 60 * 10) / 10 + 'h</b><span>tổng thời gian</span></div>' +
      '<div class="kpi"><b>' + mt.mature + '</b><span>từ nhớ chắc (≥21 ngày)</span></div><div class="kpi"><b>' + (tot ? Math.round(acc / tot * 100) : 0) + '%</b><span>tỉ lệ nhớ khi ôn</span></div></div>' +
      '<div class="sec-title">182 ngày (mỗi cột = 1 tuần)</div><div class="card"><div class="heat">' + heat + '</div><div class="small muted" style="margin-top:8px">Xanh đậm: đủ thời lượng · Xanh nhạt: giữ chuỗi · Đỏ nhạt: bỏ học</div></div>' +
      '<div class="sec-title">Kết quả kiểm tra</div><div class="list">' + tests + '</div>' +
      '<div class="sec-title" id="backup">Sao lưu & chuyển máy</div><div class="card"><p class="small" style="margin-top:0">Tiến độ chỉ nằm trên máy này. Để chuyển giữa điện thoại và laptop: xuất file ở máy đang dùng → gửi qua Zalo/Drive → mở app ở máy kia và nhập file. Nên chọn 1 máy chính để học hằng ngày.</p><div class="btn-row"><button class="btn primary" id="exp">Xuất / chia sẻ file</button><button class="btn" id="imp">Nhập file</button></div><input type="file" id="impf" accept="application/json,.json" hidden></div>' +
      '<div class="sec-title">Giọng đọc</div><div class="card"><label class="f">Giọng tiếng Trung</label><select class="in" id="vs"><option value="">Tự chọn</option>' + voices.map((v) => '<option value="' + esc(v.voiceURI) + '"' + (st.settings.voice === v.voiceURI ? ' selected' : '') + '>' + esc(v.name + ' (' + v.lang + ')') + '</option>').join('') + '</select>' + (voices.length ? '' : '<p class="small muted">Chưa tìm thấy giọng tiếng Trung. iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung → tải “Tingting”. Android: cài “Dịch vụ lời nói của Google” và tải giọng Trung (Trung Quốc).</p>') +
      '<label class="f">Tốc độ đọc: <span id="rv">' + st.settings.rate + '</span></label><input type="range" min="0.5" max="1.1" step="0.05" value="' + st.settings.rate + '" id="rt" style="width:100%"><div class="row" style="margin-top:6px">' + H.sayBtn('我每天都坚持学习汉语。') + '<span class="small muted">Nghe thử</span></div>' +
      '<label class="check"><input type="checkbox" id="lc"' + (st.settings.listenCards ? ' checked' : '') + '><span>Có thẻ “chỉ nghe” khi ôn tập (luyện nghe)</span></label>' +
      '<label class="check"><input type="checkbox" id="sp"' + (st.settings.showPy ? ' checked' : '') + '><span>Hiện pinyin trong hội thoại (tắt khi đã quen)</span></label>' +
      '<label class="f">Giao diện</label><select class="in" id="th"><option value="auto">Theo máy</option><option value="light">Sáng</option><option value="dark">Tối</option></select></div>' +
      '<div class="sec-title">Hồ sơ & cam kết</div><div class="card"><div class="small muted">Ngày bắt đầu: ' + H.fmtDate(p.start) + ' · Giờ học: ' + esc(p.time) + ' · ' + p.minutes + ' phút/ngày</div><p style="font-weight:600">“' + esc(p.why) + '”</p><div class="btn-row"><a class="btn" href="#/start">Sửa hồ sơ</a><button class="btn" id="ics">Tải lịch nhắc</button></div><a class="btn ghost block" href="#/setup" style="margin-top:6px">Hướng dẫn cài app & giọng đọc</a></div>' +
      '<div class="sec-title">Nguồn dữ liệu</div><div class="card small"><p style="margin-top:0">Danh sách từ HSK 3.0 cấp 1–3 (đề cương 2025: 300/500/1.000 từ cộng dồn) lấy từ dự án mở <i>complete-hsk-vocabulary</i> (MIT). Âm Hán Việt: <i>hanviet-pinyin-words</i> (MIT). Nghĩa tiếng Việt, câu ví dụ, ngữ pháp, hội thoại: biên soạn riêng cho app (tham khảo từ điển CVDICT, CC BY-SA 4.0). Thứ tự nét: Hanzi Writer (MIT, dữ liệu Make Me a Hanzi).</p><p style="margin-bottom:0" class="muted">Lịch thi HSK 3.0 có thể thay đổi – kiểm tra trên chinesetest.cn trước khi đăng ký thi.</p></div>' +
      '<div class="sec-title">Vùng nguy hiểm</div><button class="btn block" id="rs" style="color:var(--bad)">Xóa toàn bộ tiến độ</button>';
    H.$('#th').value = st.settings.theme || 'auto';
    H.$('#vs').onchange = (e) => { st.settings.voice = e.target.value; H.save(); };
    H.$('#rt').oninput = (e) => { st.settings.rate = +e.target.value; H.$('#rv').textContent = e.target.value; H.save(); };
    H.$('#lc').onchange = (e) => { st.settings.listenCards = e.target.checked; H.save(); };
    H.$('#sp').onchange = (e) => { st.settings.showPy = e.target.checked; H.save(); };
    H.$('#th').onchange = (e) => { st.settings.theme = e.target.value; H.applyTheme(); H.save(); };
    H.$('#ics').onclick = () => H.download(H.ics(), 'nhac-hoc-tieng-trung.ics');
    H.$('#exp').onclick = async () => {
      const name = 'hoc-tieng-trung-' + H.dayKey() + '.json'; const blob = H.exportBlob();
      try {
        const file = new File([blob], name, { type: 'application/json' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Sao lưu học tiếng Trung' }); }
        else H.download(blob, name);
        H.markTask('backup'); H.toast('Đã xuất file sao lưu');
      } catch (e) { if (e && e.name !== 'AbortError') { H.download(blob, name); H.markTask('backup'); } }
    };
    H.$('#imp').onclick = () => H.$('#impf').click();
    H.$('#impf').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        const n = Object.keys(obj.cards || {}).length;
        if (!confirm('Nhập file này sẽ THAY THẾ toàn bộ tiến độ hiện tại bằng tiến độ trong file (' + n + ' từ đã học, xuất ngày ' + (obj.exportedAt ? new Date(obj.exportedAt).toLocaleString('vi-VN') : '?') + '). Tiếp tục?')) return;
        H.importState(obj); H.toast('Đã nhập tiến độ'); location.hash = '#/today';
      } catch (err) { H.toast(err.message || 'File lỗi', 4000); }
    };
    H.$('#rs').onclick = () => {
      if (!confirm('Xóa toàn bộ tiến độ trên máy này? Không thể hoàn tác.')) return;
      if (prompt('Gõ XOA để xác nhận') !== 'XOA') return;
      H.resetAll(); location.hash = '#/start';
    };
    if (q.backup) setTimeout(() => { const el = H.$('#backup'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 50);
  };
})();
