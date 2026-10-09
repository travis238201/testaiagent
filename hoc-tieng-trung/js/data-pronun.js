/* Phát âm: nội dung biên soạn cho người Việt. Âm thanh dùng giọng đọc máy của trình duyệt đọc chữ Hán mẫu. */
window.PRONUN = {
  tones: [
    { n: 1, mark: 'ā', name: 'Thanh 1 (cao, ngang)', vi: 'Giống thanh ngang của tiếng Việt nhưng CAO hơn và giữ đều, như đang hát nốt cao.', ex: [['妈', 'mā', 'mẹ'], ['他', 'tā', 'anh ấy'], ['喝', 'hē', 'uống']] },
    { n: 2, mark: 'á', name: 'Thanh 2 (đi lên)', vi: 'Gần thanh sắc: đi từ giữa lên cao, như khi hỏi lại "Hả?".', ex: [['麻', 'má', 'tê'], ['来', 'lái', 'đến'], ['人', 'rén', 'người']] },
    { n: 3, mark: 'ǎ', name: 'Thanh 3 (xuống thấp rồi lên)', vi: 'Gần thanh hỏi: hạ thấp xuống rồi vòng lên. Khi nói nhanh, thường chỉ hạ thấp và trầm xuống (nửa thanh 3).', ex: [['马', 'mǎ', 'ngựa'], ['我', 'wǒ', 'tôi'], ['好', 'hǎo', 'tốt']] },
    { n: 4, mark: 'à', name: 'Thanh 4 (rơi mạnh)', vi: 'Rơi nhanh và dứt khoát từ cao xuống thấp, như khi ra lệnh "Đi!". Không kéo dài như thanh huyền.', ex: [['骂', 'mà', 'mắng'], ['去', 'qù', 'đi'], ['是', 'shì', 'là']] },
    { n: 5, mark: 'a', name: 'Thanh nhẹ', vi: 'Đọc ngắn, nhẹ, không nhấn. Thường gặp ở trợ từ (吗, 的, 了) và âm tiết thứ hai của từ lặp (妈妈).', ex: [['吗', 'ma', 'không? (hỏi)'], ['的', 'de', 'của'], ['妈妈', 'māma', 'mẹ']] }
  ],
  // Thanh mẫu (phụ âm đầu): ký hiệu, so sánh tiếng Việt, chữ mẫu
  initials: [
    ['b', 'Như "p" tiếng Việt nhưng nhẹ, KHÔNG bật hơi', '爸', 'bà'],
    ['p', 'Như "p" nhưng BẬT HƠI mạnh (để tờ giấy trước miệng sẽ bay)', '怕', 'pà'],
    ['m', 'Như "m"', '妈', 'mā'],
    ['f', 'Như "ph"', '飞', 'fēi'],
    ['d', 'Như "t" tiếng Việt (không bật hơi)', '大', 'dà'],
    ['t', 'Như "th" tiếng Việt (bật hơi)', '他', 'tā'],
    ['n', 'Như "n"', '你', 'nǐ'],
    ['l', 'Như "l"', '来', 'lái'],
    ['g', 'Như "c/k" tiếng Việt (không bật hơi)', '哥', 'gē'],
    ['k', 'Như "c/k" nhưng BẬT HƠI – không đọc thành "kh"', '可', 'kě'],
    ['h', 'Gần "kh" nhẹ, hơi xát ở cuống họng', '好', 'hǎo'],
    ['j', 'Gần "ch" tiếng Việt, mặt lưỡi áp vòm, không bật hơi', '家', 'jiā'],
    ['q', 'Như j nhưng BẬT HƠI – gần "ch" + hơi mạnh', '去', 'qù'],
    ['x', 'Gần "x" tiếng Việt, môi dẹt như khi cười', '谢', 'xiè'],
    ['zh', 'Như "tr" tiếng Việt chuẩn (uốn lưỡi), không bật hơi', '中', 'zhōng'],
    ['ch', 'Như zh nhưng BẬT HƠI', '吃', 'chī'],
    ['sh', 'Như "s" tiếng Việt chuẩn (uốn lưỡi)', '是', 'shì'],
    ['r', 'Uốn lưỡi như sh nhưng có rung dây thanh, gần "r/gi" nhẹ – KHÔNG rung lưỡi', '人', 'rén'],
    ['z', 'Đầu lưỡi thẳng chạm răng, như "ch" + "x" (ts nhẹ), không bật hơi', '字', 'zì'],
    ['c', 'Như z nhưng BẬT HƠI (ts + hơi)', '菜', 'cài'],
    ['s', 'Như "x" tiếng Việt, đầu lưỡi thẳng', '四', 'sì'],
    ['y', 'Như "d/gi" miền Nam (i đứng đầu)', '一', 'yī'],
    ['w', 'Như "u/o" đứng đầu (oa, uê…)', '我', 'wǒ']
  ],
  // Vận mẫu (vần)
  finals: [
    ['a', 'a', '八', 'bā'], ['o', 'ua/ô (tròn môi)', '我', 'wǒ'], ['e', 'ưa (gần "ơ" kéo dài)', '喝', 'hē'],
    ['i', 'i (sau z c s đọc "ư"; sau zh ch sh r đọc "ư" uốn lưỡi)', '你', 'nǐ'], ['u', 'u', '不', 'bù'], ['ü', 'uy (tròn môi, lưỡi đọc "i")', '女', 'nǚ'],
    ['ai', 'ai', '来', 'lái'], ['ei', 'ây', '谁', 'shéi'], ['ao', 'ao', '好', 'hǎo'], ['ou', 'âu', '口', 'kǒu'],
    ['an', 'an', '看', 'kàn'], ['en', 'ân', '门', 'mén'], ['ang', 'ang', '忙', 'máng'], ['eng', 'âng', '冷', 'lěng'], ['ong', 'ung', '中', 'zhōng'], ['er', 'ơ + uốn lưỡi', '二', 'èr'],
    ['ia', 'i-a', '家', 'jiā'], ['ie', 'iê', '谢', 'xiè'], ['iao', 'i-ao (gần "eo" kéo)', '小', 'xiǎo'], ['iu', 'iêu nhẹ', '六', 'liù'],
    ['ian', 'iên (KHÔNG đọc "i-an")', '天', 'tiān'], ['in', 'in', '您', 'nín'], ['iang', 'i-ang', '想', 'xiǎng'], ['ing', 'inh', '请', 'qǐng'], ['iong', 'i-ung', '用', 'yòng'],
    ['ua', 'oa', '花', 'huā'], ['uo', 'uô', '多', 'duō'], ['uai', 'oai', '快', 'kuài'], ['ui', 'uây', '对', 'duì'], ['uan', 'oan', '晚', 'wǎn'], ['un', 'uân', '春', 'chūn'], ['uang', 'oang', '黄', 'huáng'],
    ['üe', 'uê (tròn môi)', '学', 'xué'], ['üan', 'uyên', '远', 'yuǎn'], ['ün', 'uyn', '云', 'yún']
  ],
  // Lỗi người Việt hay mắc + cặp âm tối thiểu để luyện nghe phân biệt
  pitfalls: [
    { t: 'Bật hơi hay không bật hơi', d: 'Tiếng Việt không phân biệt bật hơi với p/k, nên người Việt hay đọc 怕 (pà) giống 爸 (bà), 可 (kě) thành "khờ". Đặt tờ giấy trước miệng: p, t, k, q, ch, c phải làm giấy rung.', pairs: [['爸', 'bà', '怕', 'pà'], ['大', 'dà', '他', 'tā'], ['哥', 'gē', '可', 'kě'], ['鸡', 'jī', '七', 'qī'], ['字', 'zì', '次', 'cì']] },
    { t: 'Uốn lưỡi (zh ch sh) và đầu lưỡi thẳng (z c s)', d: 'Người miền Bắc hay đọc sh thành s, zh thành ch. Với zh/ch/sh: cong đầu lưỡi lên chạm vòm. Với z/c/s: đầu lưỡi thẳng, chạm sau răng cửa.', pairs: [['是', 'shì', '四', 'sì'], ['知', 'zhī', '资', 'zī'], ['吃', 'chī', '次', 'cì'], ['十', 'shí', '四', 'sì']] },
    { t: 'j q x và zh ch sh', d: 'j/q/x mặt lưỡi phẳng, môi dẹt (như cười); zh/ch/sh lưỡi cong. Ví dụ 去 (qù) khác hẳn 出 (chū).', pairs: [['去', 'qù', '出', 'chū'], ['家', 'jiā', '扎', 'zhā'], ['小', 'xiǎo', '少', 'shǎo']] },
    { t: 'Âm cuối -n và -ng', d: 'Người Việt hay nhầm vì quen đọc "-nh". -n: đầu lưỡi chạm lợi trên; -ng: cuống lưỡi nâng, miệng mở. Chú ý: ian = "iên", ing = "inh".', pairs: [['门', 'mén', '梦', 'mèng'], ['金', 'jīn', '京', 'jīng'], ['前', 'qián', '墙', 'qiáng'], ['山', 'shān', '上', 'shàng']] },
    { t: 'Âm ü', d: 'Đọc "i" nhưng tròn môi lại như huýt sáo. Sau j q x y, dấu hai chấm bị lược bỏ: 去 viết qù nhưng đọc qü.', pairs: [['女', 'nǚ', '努', 'nǔ'], ['绿', 'lǜ', '路', 'lù'], ['雨', 'yǔ', '五', 'wǔ']] },
    { t: 'Thanh 3 và thanh 4', d: 'Người Việt hay đọc thanh 4 thành thanh nặng (cụt) hoặc thanh huyền (kéo dài, thấp). Thanh 4 phải bắt đầu CAO rồi rơi mạnh.', pairs: [['买', 'mǎi', '卖', 'mài'], ['好', 'hǎo', '号', 'hào'], ['水', 'shuǐ', '睡', 'shuì']] }
  ],
  sandhi: [
    { t: 'Hai thanh 3 đi liền', d: 'Thanh 3 đầu đọc thành thanh 2. Pinyin vẫn viết thanh 3.', ex: [['你好', 'nǐ hǎo → ní hǎo'], ['很好', 'hěn hǎo → hén hǎo'], ['可以', 'kěyǐ → kéyǐ']] },
    { t: 'Biến điệu của 不', d: '不 (bù) đứng trước thanh 4 đọc thành bú. App đã viết sẵn theo cách đọc thật.', ex: [['不是', 'bú shì'], ['不去', 'bú qù'], ['不好', 'bù hǎo (giữ nguyên)']] },
    { t: 'Biến điệu của 一', d: '一 trước thanh 4 đọc yí; trước thanh 1, 2, 3 đọc yì; khi đếm số, đứng cuối hoặc số thứ tự đọc yī.', ex: [['一个', 'yí ge'], ['一起', 'yìqǐ'], ['第一', 'dì yī']] },
    { t: 'Nửa thanh 3', d: 'Thanh 3 đứng trước thanh 1, 2, 4 hoặc thanh nhẹ chỉ đọc nửa đầu (hạ thấp, không vòng lên).', ex: [['很忙', 'hěn máng'], ['老师', 'lǎoshī'], ['我们', 'wǒmen']] }
  ]
};
