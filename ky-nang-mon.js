'use strict';
/* =====================================================================
   THÊM DẠNG BÀI TỰ CHẤM
   - Toán: bài toán có lời văn (tỉ lệ, xác suất, phần trăm, thể tích…)
   - Tiếng Anh: từ vựng theo 12 Unit
   - KHTN 7 và Lịch sử – Địa lí 7 (Kết nối tri thức): trắc nghiệm + bài tính
   Câu hỏi do máy ghép, không chép từ sách. Gợi ý cuối luôn là lời giải.
   Dạng của KHTN, Sử–Địa gắn với bài học qua "pre": đầu tên bài (đã bỏ dấu).
   ===================================================================== */

/* câu trắc nghiệm lấy từ ngân hàng: [câu hỏi, đáp án đúng, [đáp án sai], giải thích] */
function bankQ(bank) {
  const [q, good, wrongs, why] = pick(bank);
  return { q, ...choice(good, wrongs), hints: [why, `Đáp án: ${good}.`] };
}
const sub = f => f.replace(/(\d+)/g, '<sub>$1</sub>');
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

/* ---------------------------------------------------------------------
   TOÁN – bài toán có lời văn
   --------------------------------------------------------------------- */
const TOAN_THEM = [
  { id: 't2d', bai: 2, name: 'Bài toán giảm giá, phần trăm', gen() {
    const p = pick([10, 15, 20, 25, 30, 40, 50]), x = ri(4, 30) * 20, r = x * (100 - p) / 100, t = ri(0, 1);
    if (t) return { q: `Một chiếc áo giá ${x} nghìn đồng, cửa hàng giảm giá ${p}%. Hỏi giá sau khi giảm là bao nhiêu nghìn đồng?`, ...num(r, 'nghìn đồng'),
      hints: [`Giảm ${p}% thì giá mới bằng ${100 - p}% giá cũ.`, `${x} · ${100 - p}/100 = ${D(r)} nghìn đồng.`] };
    return { q: `Một chiếc áo giá ${x} nghìn đồng, cửa hàng giảm giá ${p}%. Hỏi được giảm bao nhiêu nghìn đồng?`, ...num(x * p / 100, 'nghìn đồng'),
      hints: [`Số tiền giảm = giá cũ · ${p}%.`, `${x} · ${p}/100 = ${D(x * p / 100)} nghìn đồng.`] };
  } },
  { id: 't18b', bai: 18, name: 'Tính số lượng từ tỉ lệ phần trăm', gen() {
    const n = pick([20, 25, 40, 50]), p = pick(n === 40 ? [5, 10, 15, 20, 25, 30, 35, 40, 45] : n === 25 ? [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44] : [10, 20, 30, 40, 50, 60]);
    const thing = pick(['bóng đá', 'bóng rổ', 'cầu lông', 'bơi lội', 'cờ vua']);
    return { q: `Lớp 7A có ${n} học sinh. Biểu đồ hình quạt cho biết ${p}% học sinh thích ${thing}. Hỏi có bao nhiêu học sinh thích ${thing}?`, ...num(n * p / 100, 'học sinh'),
      hints: [`Số học sinh = tổng số · tỉ lệ phần trăm.`, `${n} · ${p}% = ${n} · ${p}/100 = ${n * p / 100} học sinh.`] };
  } },
  { id: 't21b', bai: 21, name: 'Chia theo tỉ lệ (bài toán có lời văn)', gen() {
    const a = ri(2, 6), b = ri(2, 7), c = ri(2, 8), k = ri(3, 12), T = k * (a + b + c), w = ri(0, 2), cls = ['7A', '7B', '7C'];
    const v = [a, b, c][w];
    return { q: `Ba lớp 7A, 7B, 7C trồng được tất cả ${T} cây. Số cây của ba lớp tỉ lệ với ${a}; ${b}; ${c}. Hỏi lớp ${cls[w]} trồng được bao nhiêu cây?`, ...num(k * v, 'cây'),
      hints: [`Gọi số cây ba lớp là x, y, z. Ta có x/${a} = y/${b} = z/${c} và x + y + z = ${T}.`,
        `Theo tính chất dãy tỉ số bằng nhau: x/${a} = y/${b} = z/${c} = (x + y + z)/(${a} + ${b} + ${c}) = ${T}/${a + b + c} = ${k}.`,
        `Lớp ${cls[w]}: ${k} · ${v} = ${k * v} cây.`] };
  } },
  { id: 't22c', bai: 22, name: 'Bài toán tỉ lệ thuận (mua hàng, năng suất)', gen() {
    const p = ri(4, 15), x = ri(2, 6); let z; do z = ri(3, 12); while (z === x);
    if (Math.random() < .5) return { q: `Mua ${x} quyển vở hết ${p * x} nghìn đồng. Hỏi mua ${z} quyển vở cùng loại hết bao nhiêu nghìn đồng?`, ...num(p * z, 'nghìn đồng'),
      hints: ['Số tiền và số vở là hai đại lượng tỉ lệ thuận.', `Giá một quyển: ${p * x} : ${x} = ${p} nghìn đồng.`, `${z} quyển: ${p} · ${z} = ${p * z} nghìn đồng.`] };
    return { q: `Một máy in in được ${p * x} trang trong ${x} phút. Hỏi trong ${z} phút máy in được bao nhiêu trang?`, ...num(p * z, 'trang'),
      hints: ['Số trang in và thời gian là hai đại lượng tỉ lệ thuận.', `Mỗi phút in ${p * x} : ${x} = ${p} trang.`, `${z} phút: ${p} · ${z} = ${p * z} trang.`] };
  } },
  { id: 't23b', bai: 23, name: 'Bài toán tỉ lệ nghịch (số người – số ngày, vận tốc – thời gian)', gen() {
    let a, d, b, T;
    do { a = ri(2, 12); d = ri(2, 15); T = a * d; const ds = []; for (let i = 2; i <= 30; i++) if (T % i === 0 && i !== a) ds.push(i); b = ds.length ? pick(ds) : 0; } while (!b);
    if (Math.random() < .5) return { q: `${a} công nhân làm xong một công việc trong ${d} ngày. Hỏi ${b} công nhân (cùng năng suất) làm xong công việc đó trong bao nhiêu ngày?`, ...num(T / b, 'ngày'),
      hints: ['Số công nhân và số ngày là hai đại lượng tỉ lệ nghịch: tích của chúng không đổi.', `Tích: ${a} · ${d} = ${T}.`, `Số ngày: ${T} : ${b} = ${T / b} ngày.`] };
    return { q: `Một ô tô đi từ A đến B với vận tốc ${a * 5} km/h hết ${d} giờ. Nếu đi với vận tốc ${b * 5} km/h thì hết bao nhiêu giờ?`, ...num(new Q(a * d, b), 'giờ'),
      hints: ['Trên cùng quãng đường, vận tốc và thời gian tỉ lệ nghịch.', `Quãng đường: ${a * 5} · ${d} = ${a * 5 * d} km.`, `Thời gian: ${a * 5 * d} : ${b * 5} = ${fr(new Q(a * d, b))} giờ.`] };
  } },
  { id: 't24b', bai: 24, name: 'Biểu thức đại số trong bài toán thực tế', gen() {
    const x = ri(5, 15), y = ri(2, 9), a = ri(2, 8), b = ri(2, 8);
    return { q: `Mỗi quyển vở giá x nghìn đồng, mỗi cây bút giá y nghìn đồng. Biểu thức ${a}x + ${b}y biểu thị số tiền mua ${a} quyển vở và ${b} cây bút. Tính số tiền khi x = ${x}, y = ${y}.`, ...num(a * x + b * y, 'nghìn đồng'),
      hints: ['Thay x, y vào biểu thức rồi tính: nhân trước, cộng sau.', `${a} · ${x} + ${b} · ${y} = ${a * x} + ${b * y} = ${a * x + b * y} nghìn đồng.`] };
  } },
  { id: 't30b', bai: 30, name: 'Xác suất khi lấy bóng, gieo xúc xắc', gen() {
    if (Math.random() < .5) {
      const a = ri(1, 7), b = ri(1, 7), c = ri(1, 6), col = ri(0, 2), nm = ['xanh', 'đỏ', 'vàng'][col], k = [a, b, c][col];
      return { q: `Một hộp có ${a} quả bóng xanh, ${b} quả bóng đỏ và ${c} quả bóng vàng, cùng kích thước. Lấy ngẫu nhiên 1 quả. Tính xác suất lấy được bóng ${nm}.`, ...num(new Q(k, a + b + c)),
        hints: ['Xác suất = số kết quả thuận lợi : tổng số kết quả có thể (các quả bóng như nhau nên khả năng như nhau).', `Có ${k} quả ${nm} trong tổng số ${a + b + c} quả.`, `Xác suất = ${k}/${a + b + c}${gcd(k, a + b + c) > 1 ? ' = ' + fr(new Q(k, a + b + c)) : ''}.`] };
    }
    const E = pick([['mặt có số chấm chẵn', 3], ['mặt có số chấm lẻ', 3], ['mặt có số chấm chia hết cho 3', 2], ['mặt có số chấm lớn hơn 4', 2], ['mặt 6 chấm', 1], ['mặt có số chấm nhỏ hơn 3', 2], ['mặt có số chấm là số nguyên tố', 3]]);
    return { q: `Gieo một con xúc xắc cân đối. Tính xác suất của biến cố "Gieo được ${E[0]}".`, ...num(new Q(E[1], 6)),
      hints: ['Xúc xắc có 6 mặt, khả năng xuất hiện như nhau.', `Số mặt thuận lợi: ${E[1]}.`, `Xác suất = ${E[1]}/6${E[1] > 1 ? ' = ' + fr(new Q(E[1], 6)) : ''}.`] };
  } },
  { id: 't33b', bai: 33, name: 'Tìm cạnh tam giác (bất đẳng thức tam giác)', gen() {
    const a = ri(2, 12), b = ri(2, 12), mx = Math.random() < .5;
    return { q: `Tam giác ABC có AB = ${a} cm, AC = ${b} cm. Độ dài BC là một số nguyên (cm). Tìm giá trị ${mx ? 'lớn nhất' : 'nhỏ nhất'} có thể của BC.`, ...num(mx ? a + b - 1 : Math.abs(a - b) + 1, 'cm'),
      hints: ['Bất đẳng thức tam giác: |AB − AC| &lt; BC &lt; AB + AC.', `${Math.abs(a - b)} &lt; BC &lt; ${a + b}.`, `BC là số nguyên nên ${mx ? 'lớn nhất là ' + (a + b - 1) : 'nhỏ nhất là ' + (Math.abs(a - b) + 1)} cm.`] };
  } },
  { id: 't36b', bai: 36, name: 'Bể nước: thể tích và số lít', gen() {
    const a = ri(5, 20), b = ri(4, 15), c = ri(3, 12), t = ri(0, 1);
    if (t) return { q: `Một bể nước hình hộp chữ nhật dài ${a} dm, rộng ${b} dm, cao ${c} dm. Bể chứa được nhiều nhất bao nhiêu lít nước? (1 dm³ = 1 lít)`, ...num(a * b * c, 'lít'),
      hints: ['Thể tích bể = dài · rộng · cao.', `${a} · ${b} · ${c} = ${a * b * c} dm³ = ${a * b * c} lít.`] };
    const h = ri(2, c);
    return { q: `Một bể cá hình hộp chữ nhật đáy dài ${a} dm, rộng ${b} dm. Đổ vào bể ${a * b * h} lít nước. Hỏi mực nước cao bao nhiêu dm? (1 lít = 1 dm³)`, ...num(h, 'dm'),
      hints: ['Thể tích nước = diện tích đáy · chiều cao mực nước.', `Diện tích đáy: ${a} · ${b} = ${a * b} dm².`, `Chiều cao: ${a * b * h} : ${a * b} = ${h} dm.`] };
  } },
];

/* ---------------------------------------------------------------------
   TIẾNG ANH – từ vựng 12 Unit: [từ tiếng Anh, nghĩa tiếng Việt]
   --------------------------------------------------------------------- */
const VOCAB = {
  1: ['Hobbies', [['hobby', 'sở thích'], ['collect', 'sưu tầm'], ['gardening', 'làm vườn'], ['horse riding', 'cưỡi ngựa'], ['dollhouse', 'nhà búp bê'], ['insect', 'côn trùng'], ['carve', 'chạm, khắc'], ['glue', 'keo dán'], ['unusual', 'khác thường'], ['make models', 'làm mô hình'], ['share', 'chia sẻ']]],
  2: ['Healthy living', [['healthy', 'khoẻ mạnh, lành mạnh'], ['junk food', 'đồ ăn vặt không tốt cho sức khoẻ'], ['vegetables', 'rau củ'], ['sunburn', 'cháy nắng'], ['acne', 'mụn trứng cá'], ['chapped lips', 'môi nứt nẻ'], ['stay up late', 'thức khuya'], ['soft drink', 'nước ngọt có ga'], ['exercise', 'tập thể dục'], ['skin', 'da'], ['tofu', 'đậu phụ']]],
  3: ['Community service', [['volunteer', 'tình nguyện viên'], ['donate', 'quyên góp'], ['homeless', 'vô gia cư'], ['the elderly', 'người cao tuổi'], ['community', 'cộng đồng'], ['environment', 'môi trường'], ['tutor', 'dạy kèm, gia sư'], ['recycle', 'tái chế'], ['clean up', 'dọn sạch'], ['benefit', 'lợi ích'], ['plant trees', 'trồng cây']]],
  4: ['Music and arts', [['musical instrument', 'nhạc cụ'], ['art gallery', 'phòng trưng bày nghệ thuật'], ['puppet', 'con rối'], ['water puppetry', 'múa rối nước'], ['portrait', 'tranh chân dung'], ['performance', 'buổi biểu diễn'], ['concert', 'buổi hoà nhạc'], ['painter', 'hoạ sĩ'], ['compose', 'sáng tác (nhạc)'], ['anthem', 'bài quốc ca'], ['musician', 'nhạc sĩ']]],
  5: ['Food and drink', [['omelette', 'trứng tráng'], ['beef', 'thịt bò'], ['pork', 'thịt lợn'], ['spring rolls', 'nem rán, chả giò'], ['pancake', 'bánh kếp'], ['ingredient', 'nguyên liệu'], ['butter', 'bơ'], ['sauce', 'nước sốt'], ['fry', 'rán, chiên'], ['boil', 'luộc, đun sôi'], ['bowl', 'cái bát']]],
  6: ['A visit to a school', [['gifted', 'có năng khiếu'], ['playground', 'sân chơi'], ['entrance exam', 'kì thi tuyển sinh'], ['facilities', 'cơ sở vật chất'], ['outdoor', 'ngoài trời'], ['midterm', 'giữa kì'], ['lab', 'phòng thí nghiệm'], ['take part in', 'tham gia'], ['Temple of Literature', 'Văn Miếu'], ['school library', 'thư viện trường'], ['project', 'dự án']]],
  7: ['Traffic', [['traffic jam', 'tắc đường'], ['road sign', 'biển báo giao thông'], ['pedestrian', 'người đi bộ'], ['seat belt', 'dây an toàn'], ['helmet', 'mũ bảo hiểm'], ['traffic light', 'đèn giao thông'], ['cycle lane', 'làn đường xe đạp'], ['passenger', 'hành khách'], ['obey', 'tuân thủ'], ['zebra crossing', 'vạch kẻ đường cho người đi bộ'], ['vehicle', 'phương tiện giao thông']]],
  8: ['Films', [['comedy', 'phim hài'], ['horror film', 'phim kinh dị'], ['documentary', 'phim tài liệu'], ['science fiction', 'khoa học viễn tưởng'], ['animated film', 'phim hoạt hình'], ['gripping', 'hấp dẫn, lôi cuốn'], ['moving', 'cảm động'], ['review', 'bài đánh giá, nhận xét'], ['director', 'đạo diễn'], ['scary', 'đáng sợ'], ['character', 'nhân vật']]],
  9: ['Festivals around the world', [['festival', 'lễ hội'], ['celebrate', 'tổ chức (lễ), kỉ niệm'], ['parade', 'cuộc diễu hành'], ['costume', 'trang phục'], ['fireworks', 'pháo hoa'], ['harvest', 'vụ thu hoạch'], ['Thanksgiving', 'Lễ Tạ ơn'], ['Easter', 'Lễ Phục sinh'], ['lantern', 'đèn lồng'], ['decorate', 'trang trí'], ['turkey', 'gà tây']]],
  10: ['Energy sources', [['renewable', 'tái tạo được'], ['non-renewable', 'không tái tạo được'], ['solar energy', 'năng lượng mặt trời'], ['wind energy', 'năng lượng gió'], ['coal', 'than đá'], ['natural gas', 'khí tự nhiên'], ['nuclear energy', 'năng lượng hạt nhân'], ['electricity', 'điện'], ['pollution', 'sự ô nhiễm'], ['save energy', 'tiết kiệm năng lượng'], ['hydro energy', 'năng lượng nước (thuỷ điện)']]],
  11: ['Travelling in the future', [['driverless car', 'ô tô không người lái'], ['flying car', 'ô tô bay'], ['bamboo-copter', 'chong chóng tre'], ['eco-friendly', 'thân thiện với môi trường'], ['teleporter', 'máy dịch chuyển tức thời'], ['autopilot', 'chế độ lái tự động'], ['fuel', 'nhiên liệu'], ['solar-powered', 'chạy bằng năng lượng mặt trời'], ['run on', 'chạy bằng (nhiên liệu)'], ['traffic', 'giao thông'], ['future', 'tương lai']]],
  12: ['English-speaking countries', [['native speaker', 'người bản ngữ'], ['capital', 'thủ đô'], ['castle', 'lâu đài'], ['landscape', 'phong cảnh'], ['kangaroo', 'chuột túi'], ['koala', 'gấu túi'], ['tourist attraction', 'điểm thu hút khách du lịch'], ['symbol', 'biểu tượng'], ['local', 'người địa phương'], ['unique', 'độc đáo'], ['official language', 'ngôn ngữ chính thức']]],
};
const VOCAB_SK = Object.entries(VOCAB).map(([u, [title, W]]) => ({ id: 'a' + u + 'v', unit: +u, name: `Từ vựng Unit ${u}: ${title}`, gen() {
  const w = pick(W), others = shuf(W.filter(x => x !== w)).slice(0, 3), t = Math.random();
  if (t < .4) return { q: `Nghĩa của từ ${en('<b>' + w[0] + '</b>')} là gì?`, ...choice(w[1], others.map(x => x[1])),
    hints: [`Nhớ lại các từ của Unit ${u} – ${title}.`, `${w[0]} = ${w[1]}.`] };
  if (t < .75) return { q: `Từ tiếng Anh nào có nghĩa là "<b>${w[1]}</b>"?`, ...choice(en(w[0]), others.map(x => en(x[0]))),
    hints: [`Nhớ lại các từ của Unit ${u} – ${title}.`, `"${w[1]}" là ${w[0]}.`] };
  return { q: `Gõ từ tiếng Anh có nghĩa là "<b>${w[1]}</b>". <br><small class="muted">Gợi ý: ${w[0].length} chữ cái/kí tự, bắt đầu bằng "${w[0][0]}".</small>`, ...txt(w[0]),
    hints: [`Từ bắt đầu bằng "${w[0].slice(0, 2)}…".`, `Đáp án: ${w[0]}`] };
} }));

/* ---------------------------------------------------------------------
   KHTN 7
   --------------------------------------------------------------------- */
/* [kí hiệu, tên, Z, khối lượng nguyên tử (amu)] */
const ELS = [['H', 'hydrogen', 1, 1], ['He', 'helium', 2, 4], ['Li', 'lithium', 3, 7], ['Be', 'beryllium', 4, 9], ['B', 'boron', 5, 11], ['C', 'carbon', 6, 12],
  ['N', 'nitrogen', 7, 14], ['O', 'oxygen', 8, 16], ['F', 'fluorine', 9, 19], ['Ne', 'neon', 10, 20], ['Na', 'sodium (natri)', 11, 23], ['Mg', 'magnesium', 12, 24],
  ['Al', 'aluminium (nhôm)', 13, 27], ['Si', 'silicon', 14, 28], ['P', 'phosphorus', 15, 31], ['S', 'sulfur (lưu huỳnh)', 16, 32], ['Cl', 'chlorine', 17, 35.5], ['Ar', 'argon', 18, 40],
  ['K', 'potassium (kali)', 19, 39], ['Ca', 'calcium', 20, 40]];
const ELS2 = [['Fe', 'sắt (iron)', 26, 56], ['Cu', 'đồng (copper)', 29, 64], ['Zn', 'kẽm (zinc)', 30, 65], ['Ag', 'bạc (silver)', 47, 108], ['Au', 'vàng (gold)', 79, 197]];
const EL = Object.fromEntries([...ELS, ...ELS2].map(e => [e[0], e]));
const shells = z => { const r = []; for (const cap of [2, 8, 8, 2]) { if (z <= 0) break; r.push(Math.min(cap, z)); z -= cap; } return r; };
const KIND = s => (['He', 'Ne', 'Ar'].includes(s) ? 'khí hiếm' : ['Li', 'Be', 'Na', 'Mg', 'Al', 'K', 'Ca'].includes(s) ? 'kim loại' : 'phi kim');
/* khối lượng phân tử từ công thức đơn giản (không có ngoặc) */
const molMass = f => [...f.matchAll(/([A-Z][a-z]?)(\d*)/g)].reduce((t, m) => t + EL[m[1]][3] * (+m[2] || 1), 0);
const molHint = f => [...f.matchAll(/([A-Z][a-z]?)(\d*)/g)].map(m => (+m[2] > 1 ? m[2] + ' · ' : '') + EL[m[1]][3]).join(' + ');

const KHTN = [
  { id: 'k2a', bai: 2, pre: ['bai 2 nguyen tu'], name: 'Cấu tạo nguyên tử: proton, electron, lớp electron', gen() {
    const e = pick(ELS), [s, nm, z, A] = e, n = Math.round(A) - z, t = ri(0, 3), sh = shells(z);
    if (t === 0) return { q: `Nguyên tử ${nm} có ${z} proton. Nguyên tử này có bao nhiêu electron?`, ...num(z, 'electron'),
      hints: ['Nguyên tử trung hoà về điện: số proton = số electron.', `Số electron = ${z}.`] };
    if (t === 1) return { q: `Nguyên tử ${s} có ${z} proton và ${n} neutron. Khối lượng nguyên tử gần bằng bao nhiêu amu?`, ...num(z + n, 'amu'),
      hints: ['Khối lượng electron rất nhỏ, bỏ qua. Mỗi proton, neutron nặng khoảng 1 amu.', `${z} + ${n} = ${z + n} amu.`] };
    if (t === 2) return { q: `Nguyên tử có ${z} electron thì có bao nhiêu lớp electron?`, ...num(sh.length, 'lớp'),
      hints: ['Lớp 1 chứa tối đa 2 electron, lớp 2 chứa tối đa 8 electron, lớp 3 (với các nguyên tố đầu bảng) tối đa 8 electron.', `${z} electron xếp thành: ${sh.join(', ')} → ${sh.length} lớp.`] };
    return { q: `Nguyên tử ${nm} (Z = ${z}) có bao nhiêu electron ở lớp ngoài cùng?`, ...num(sh[sh.length - 1], 'electron'),
      hints: ['Xếp electron lần lượt: lớp 1 tối đa 2, lớp 2 tối đa 8, lớp 3 tối đa 8.', `${z} electron: ${sh.join(', ')} → lớp ngoài cùng có ${sh[sh.length - 1]} electron.`] };
  } },
  { id: 'k3a', bai: 3, pre: ['bai 3 nguyen to'], name: 'Kí hiệu hoá học và khối lượng nguyên tử', gen() {
    const all = [...ELS, ...ELS2], e = pick(all), t = ri(0, 2);
    const traps = { Na: ['N', 'Ne', 'Ni'], Cu: ['C', 'Ca', 'Co'], Ca: ['C', 'Cu', 'Cl'], Fe: ['F', 'Fe', 'Fr'], Ag: ['Al', 'Au', 'A'], Au: ['Ag', 'Al', 'A'], Al: ['Ag', 'Au', 'A'], K: ['Ka', 'Ca', 'P'], Mg: ['Mn', 'M', 'Ma'], S: ['Su', 'Si', 'Sn'], Zn: ['Z', 'Ze', 'Sn'], N: ['Na', 'Ne', 'Ni'], C: ['Ca', 'Cu', 'Cl'], P: ['Ph', 'K', 'Po'], Cl: ['C', 'Ca', 'Ch'], Si: ['S', 'Sn', 'Sl'] };
    if (t < 2) {
      const wr = (traps[e[0]] || shuf(all.filter(x => x !== e).map(x => x[0])).slice(0, 3)).filter(x => x !== e[0]);
      return { q: `Kí hiệu hoá học của nguyên tố <b>${e[1]}</b> là gì?`, ...choice(e[0], wr.slice(0, 3)),
        hints: ['Kí hiệu hoá học gồm 1 hoặc 2 chữ cái; chữ đầu viết hoa, chữ sau viết thường.', `${e[1]}: ${e[0]}.`] };
    }
    return { q: `Khối lượng nguyên tử của ${e[1]} (${e[0]}) là bao nhiêu amu?`, ...num(new Q(e[3] * 2, 2), 'amu'),
      hints: ['Xem bảng khối lượng nguyên tử trong SGK (hoặc bảng tuần hoàn).', `${e[0]} = ${D(e[3])} amu.`] };
  } },
  { id: 'k4a', bai: 4, pre: ['bai 4 so luoc'], name: 'Vị trí trong bảng tuần hoàn (ô, chu kì, nhóm)', gen() {
    const e = pick(ELS.filter(x => !['B', 'Si'].includes(x[0]))), [s, nm, z] = e, sh = shells(z), t = ri(0, 2);
    const grp = s === 'He' ? 8 : sh[sh.length - 1];
    if (t === 0) return { q: `Nguyên tố ${nm} có Z = ${z}. Nguyên tố này ở chu kì mấy?`, ...num(sh.length),
      hints: ['Số thứ tự chu kì = số lớp electron.', `${z} electron: ${sh.join(', ')} → ${sh.length} lớp → chu kì ${sh.length}.`] };
    if (t === 1) return { q: `Nguyên tố ${nm} (Z = ${z}) thuộc nhóm nào?`, ...choice(ROMAN[grp] + 'A', ['IA', 'IIA', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA'].filter(x => x !== ROMAN[grp] + 'A').sort(() => Math.random() - .5).slice(0, 3)),
      hints: ['Với các nguyên tố nhóm A: số thứ tự nhóm = số electron lớp ngoài cùng (riêng helium ở nhóm VIIIA).', `${z} electron: ${sh.join(', ')} → nhóm ${ROMAN[grp]}A.`] };
    return { q: `Nguyên tố ${nm} (${s}) là kim loại, phi kim hay khí hiếm?`, kind: 'choice', choices: ['kim loại', 'phi kim', 'khí hiếm'], ans: ['kim loại', 'phi kim', 'khí hiếm'].indexOf(KIND(s)),
      hints: ['Kim loại ở bên trái bảng (nhóm IA, IIA, IIIA trừ boron); phi kim ở bên phải; khí hiếm ở nhóm VIIIA.', `${s} là ${KIND(s)}.`] };
  } },
  { id: 'k5a', bai: 5, pre: ['bai 5 phan tu'], name: 'Đơn chất, hợp chất và khối lượng phân tử', gen() {
    const don = ['O2', 'H2', 'N2', 'Cl2', 'O3', 'Fe', 'Cu', 'Al', 'S'], hop = ['H2O', 'CO2', 'NaCl', 'NH3', 'CH4', 'CaCO3', 'SO2', 'HCl', 'MgO', 'Fe2O3', 'H2SO4', 'Al2O3'];
    if (Math.random() < .45) {
      const f = pick([...don, ...hop]), isDon = don.includes(f);
      return { q: `Chất có công thức ${sub(f)} là đơn chất hay hợp chất?`, kind: 'choice', choices: ['Đơn chất', 'Hợp chất'], ans: isDon ? 0 : 1,
        hints: ['Đơn chất do 1 nguyên tố tạo nên; hợp chất do 2 nguyên tố trở lên tạo nên.', `${sub(f)} gồm ${new Set(f.match(/[A-Z][a-z]?/g)).size} nguyên tố → ${isDon ? 'đơn chất' : 'hợp chất'}.`] };
    }
    const f = pick([...hop, 'O2', 'N2', 'Cl2', 'O3']), m = molMass(f);
    return { q: `Tính khối lượng phân tử của ${sub(f)}. <br><small class="muted">(H = 1, C = 12, N = 14, O = 16, Na = 23, Mg = 24, Al = 27, S = 32, Cl = 35,5, Ca = 40, Fe = 56)</small>`, ...num(new Q(m * 2, 2), 'amu'),
      hints: ['Khối lượng phân tử = tổng khối lượng các nguyên tử trong phân tử.', `${sub(f)}: ${molHint(f)} = ${D(m)} amu.`] };
  } },
  { id: 'k6a', bai: 6, pre: ['bai 6 gioi thieu ve lien ket'], name: 'Liên kết ion, liên kết cộng hoá trị', gen() {
    return bankQ([
      ['Liên kết trong phân tử NaCl (muối ăn) là loại liên kết nào?', 'Liên kết ion', ['Liên kết cộng hoá trị', 'Không có liên kết', 'Liên kết kim loại'], 'Kim loại Na nhường electron cho phi kim Cl, tạo ion Na⁺ và Cl⁻ hút nhau → liên kết ion.'],
      ['Liên kết trong phân tử H<sub>2</sub>O là loại liên kết nào?', 'Liên kết cộng hoá trị', ['Liên kết ion', 'Không có liên kết', 'Liên kết kim loại'], 'H và O đều là phi kim, chúng dùng chung electron → liên kết cộng hoá trị.'],
      ['Liên kết trong phân tử Cl<sub>2</sub> là loại liên kết nào?', 'Liên kết cộng hoá trị', ['Liên kết ion', 'Không có liên kết', 'Liên kết kim loại'], 'Hai nguyên tử phi kim Cl góp chung electron → liên kết cộng hoá trị.'],
      ['Liên kết trong MgO là loại liên kết nào?', 'Liên kết ion', ['Liên kết cộng hoá trị', 'Không có liên kết', 'Liên kết kim loại'], 'Mg (kim loại) nhường 2 electron cho O (phi kim) → ion Mg²⁺ và O²⁻ → liên kết ion.'],
      ['Liên kết cộng hoá trị được tạo thành nhờ', 'dùng chung một hay nhiều cặp electron', ['nhường và nhận electron', 'lực hút giữa các proton', 'dùng chung neutron'], 'Liên kết cộng hoá trị: các nguyên tử góp chung electron.'],
      ['Liên kết ion được tạo thành nhờ', 'lực hút giữa các ion mang điện tích trái dấu', ['dùng chung cặp electron', 'dùng chung neutron', 'lực đẩy giữa các ion cùng dấu'], 'Nguyên tử nhường/nhận electron thành ion; ion dương và ion âm hút nhau.'],
      ['Khi tạo liên kết ion, nguyên tử Na sẽ', 'nhường 1 electron', ['nhận 1 electron', 'nhường 2 electron', 'góp chung 1 electron'], 'Na có 1 electron lớp ngoài cùng, dễ nhường đi để có lớp vỏ bền như khí hiếm.'],
      ['Khi tạo liên kết ion, nguyên tử Cl sẽ', 'nhận 1 electron', ['nhường 1 electron', 'nhận 2 electron', 'nhường 7 electron'], 'Cl có 7 electron lớp ngoài cùng, nhận thêm 1 để đủ 8.'],
      ['Các nguyên tử khí hiếm (He, Ne, Ar) có đặc điểm', 'lớp electron ngoài cùng bền vững, khó tham gia liên kết', ['rất dễ nhường electron', 'rất dễ nhận electron', 'luôn tạo liên kết ion'], 'Khí hiếm có lớp ngoài cùng đã đủ electron (2 hoặc 8) nên bền.'],
    ]);
  } },
  { id: 'k7a', bai: 7, pre: ['bai 7 hoa tri'], name: 'Hoá trị và lập công thức hoá học', gen() {
    if (Math.random() < .5) {
      const M = pick([['Na', 1], ['K', 1], ['H', 1], ['Ag', 1], ['Mg', 2], ['Ca', 2], ['Zn', 2], ['Cu', 2], ['Fe', 2], ['Fe', 3], ['Al', 3], ['C', 4]]);
      const X = pick(M[0] === 'C' ? [['O', 2], ['Cl', 1]] : [['O', 2], ['Cl', 1]]);
      const g = gcd(M[1], X[1]), x = X[1] / g, y = M[1] / g, F = (a, i, b, j) => a + (i > 1 ? i : '') + b + (j > 1 ? j : '');
      const good = F(M[0], x, X[0], y), wr = [...new Set([F(M[0], y, X[0], x), F(M[0], 1, X[0], 1), F(M[0], M[1], X[0], X[1]), F(M[0], 2, X[0], 1), F(M[0], 1, X[0], 2), F(M[0], 2, X[0], 3)])].filter(f => f !== good).slice(0, 3);
      return { q: `Lập công thức hoá học của hợp chất tạo bởi ${M[0]} (hoá trị ${ROMAN[M[1]]}) và ${X[0]} (hoá trị ${ROMAN[X[1]]}).`, ...choice(sub(good), wr.map(sub)),
        hints: ['Quy tắc hoá trị: trong hợp chất A<sub>x</sub>B<sub>y</sub> thì x · a = y · b.', `x · ${M[1]} = y · ${X[1]} → x/y = ${X[1]}/${M[1]} = ${x}/${y}.`, `Công thức: ${sub(good)}.`] };
    }
    const C = pick([['Fe', 2, 'O', 3, 2], ['Fe', 1, 'O', 1, 2], ['Fe', 1, 'Cl', 3, 1], ['Fe', 1, 'Cl', 2, 1], ['Cu', 1, 'O', 1, 2], ['S', 1, 'O', 2, 2], ['S', 1, 'O', 3, 2], ['C', 1, 'O', 2, 2], ['C', 1, 'O', 1, 2], ['N', 2, 'O', 5, 2], ['P', 2, 'O', 5, 2], ['N', 1, 'H', 3, 1], ['C', 1, 'H', 4, 1], ['Al', 2, 'O', 3, 2], ['Mg', 1, 'Cl', 2, 1], ['H', 2, 'S', 1, 2]]);
    const [a, x, b, y, vb] = C, va = y * vb / x, f = a + (x > 1 ? x : '') + b + (y > 1 ? y : '');
    return { q: `Trong hợp chất ${sub(f)}, ${b} có hoá trị ${ROMAN[vb]}. Hoá trị của ${a} là bao nhiêu?`, ...choice(ROMAN[va], ['I', 'II', 'III', 'IV', 'V', 'VI'].filter(r => r !== ROMAN[va]).sort(() => Math.random() - .5).slice(0, 3)),
      hints: ['Quy tắc hoá trị: x · a = y · b.', `${x} · a = ${y} · ${vb} → a = ${y * vb}/${x} = ${va}.`, `${a} có hoá trị ${ROMAN[va]}.`] };
  } },
  { id: 'k8a', bai: 8, pre: ['bai 8 toc do', 'bai 9 do toc do'], name: 'Tính tốc độ, quãng đường, thời gian', gen() {
    const t = ri(0, 4);
    if (t === 0) { const v = ri(3, 12) * 5, h = ri(1, 5); return { q: `Một người đi xe máy được quãng đường ${v * h} km trong ${h} giờ. Tính tốc độ của người đó (km/h).`, ...num(v, 'km/h'), hints: ['Tốc độ = quãng đường : thời gian (v = s : t).', `v = ${v * h} : ${h} = ${v} km/h.`] }; }
    if (t === 1) { const v = ri(2, 12), s = ri(3, 30); return { q: `Một bạn chạy được ${v * s} m trong ${s} giây. Tính tốc độ chạy (m/s).`, ...num(v, 'm/s'), hints: ['v = s : t.', `v = ${v * s} : ${s} = ${v} m/s.`] }; }
    if (t === 2) { const v = ri(4, 16) * 5, h = ri(1, 4); return { q: `Một ô tô đi với tốc độ ${v} km/h trong ${h} giờ. Tính quãng đường đi được (km).`, ...num(v * h, 'km'), hints: ['s = v · t.', `s = ${v} · ${h} = ${v * h} km.`] }; }
    if (t === 3) { const v = pick([5, 10, 15, 20, 25, 30]); return { q: `Đổi ${v} m/s ra km/h.`, ...num(v * 18 / 5, 'km/h'), hints: ['1 m/s = 3,6 km/h (vì 1 m = 0,001 km và 1 s = 1/3600 h).', `${v} · 3,6 = ${v * 18 / 5} km/h.`] }; }
    const v = pick([18, 36, 54, 72, 90, 108]); return { q: `Đổi ${v} km/h ra m/s.`, ...num(v * 5 / 18, 'm/s'), hints: ['1 km/h = 1000 m : 3600 s, nên chia cho 3,6.', `${v} : 3,6 = ${v * 5 / 18} m/s.`] };
  } },
  { id: 'k10a', bai: 10, pre: ['bai 10 do thi', 'bai 11 thao luan'], name: 'Đồ thị quãng đường – thời gian, an toàn giao thông', gen() {
    if (Math.random() < .5) {
      const v = ri(2, 12) * 5, t1 = ri(1, 3), t2 = t1 + ri(1, 3);
      return { q: `Trên đồ thị quãng đường – thời gian của một xe, lúc ${t1} giờ xe ở vị trí ${v * t1} km, lúc ${t2} giờ xe ở vị trí ${v * t2} km (đồ thị là đoạn thẳng). Tốc độ của xe là bao nhiêu km/h?`, ...num(v, 'km/h'),
        hints: ['Đồ thị là đoạn thẳng xiên → xe chuyển động với tốc độ không đổi.', `Quãng đường: ${v * t2} − ${v * t1} = ${v * (t2 - t1)} km; thời gian: ${t2} − ${t1} = ${t2 - t1} giờ.`, `v = ${v * (t2 - t1)} : ${t2 - t1} = ${v} km/h.`] };
    }
    return bankQ([
      ['Trên đồ thị quãng đường – thời gian, đoạn nằm ngang (song song trục thời gian) cho biết vật', 'đang đứng yên', ['đang chuyển động nhanh dần', 'đang chuyển động đều', 'đang quay đầu'], 'Thời gian tăng mà quãng đường không đổi → vật đứng yên.'],
      ['Trên đồ thị quãng đường – thời gian, đoạn thẳng càng dốc thì', 'tốc độ càng lớn', ['tốc độ càng nhỏ', 'vật đứng yên', 'quãng đường càng ngắn'], 'Cùng một khoảng thời gian, đoạn dốc hơn đi được quãng đường dài hơn.'],
      ['Thiết bị "bắn tốc độ" của cảnh sát giao thông dùng để', 'đo tốc độ của xe đang chạy', ['đo khối lượng của xe', 'đo khoảng cách giữa hai xe', 'đo nhiệt độ động cơ'], 'Súng bắn tốc độ đo tốc độ phương tiện để phát hiện xe chạy quá tốc độ cho phép.'],
      ['Vì sao phải giữ khoảng cách an toàn giữa hai xe?', 'Để có đủ quãng đường dừng xe, tránh đâm vào xe phía trước', ['Để xe chạy nhanh hơn', 'Để tiết kiệm xăng', 'Để dễ vượt xe khác'], 'Xe càng nhanh thì quãng đường cần để dừng hẳn càng dài.'],
      ['Khi tốc độ xe tăng thì khoảng cách an toàn tối thiểu phải', 'tăng lên', ['giảm đi', 'không đổi', 'bằng 0'], 'Tốc độ lớn → cần nhiều thời gian và quãng đường hơn để phanh dừng.'],
      ['Đồng hồ bấm giây và cổng quang điện được dùng trong phòng thí nghiệm để', 'đo thời gian vật chuyển động, từ đó tính tốc độ', ['đo khối lượng vật', 'đo nhiệt độ', 'đo độ to của âm'], 'Biết quãng đường và đo được thời gian thì tính được v = s : t.'],
    ]);
  } },
  { id: 'k12a', bai: 12, pre: ['bai 12 song am'], name: 'Sóng âm: nguồn âm, môi trường truyền âm', gen() {
    if (Math.random() < .35) {
      const t = ri(2, 9);
      return { q: `Thấy tia chớp, sau ${t} giây mới nghe tiếng sấm. Biết tốc độ âm thanh trong không khí khoảng 340 m/s. Chỗ có sét cách người đó khoảng bao nhiêu mét?`, ...num(340 * t, 'm'),
        hints: ['Ánh sáng đến gần như tức thời, còn âm đi chậm hơn nhiều.', `s = v · t = 340 · ${t} = ${340 * t} m.`] };
    }
    return bankQ([
      ['Âm thanh KHÔNG truyền được trong môi trường nào?', 'Chân không', ['Không khí', 'Nước', 'Thép'], 'Âm truyền qua chất rắn, lỏng, khí; không truyền qua chân không.'],
      ['Âm truyền nhanh nhất trong môi trường nào?', 'Chất rắn (thép)', ['Chất khí (không khí)', 'Chất lỏng (nước)', 'Chân không'], 'Nói chung âm truyền trong chất rắn nhanh hơn chất lỏng, chất lỏng nhanh hơn chất khí.'],
      ['Các vật phát ra âm đều', 'dao động', ['nóng lên', 'phát sáng', 'đứng yên'], 'Nguồn âm là vật dao động.'],
      ['Khi gảy dây đàn ghi-ta, bộ phận dao động phát ra âm là', 'dây đàn', ['lỗ đàn', 'tay người gảy', 'phím đàn'], 'Dây đàn dao động, làm không khí dao động theo và truyền âm tới tai.'],
      ['Trên Mặt Trăng, hai nhà du hành đứng gần nhau KHÔNG nói chuyện trực tiếp được vì', 'không có không khí để truyền âm', ['trên đó quá lạnh', 'trên đó quá tối', 'âm truyền quá nhanh'], 'Mặt Trăng gần như không có không khí (gần như chân không) nên âm không truyền được.'],
      ['Tốc độ âm trong không khí khoảng', '340 m/s', ['3 m/s', '300 000 km/s', '1 500 km/s'], 'Khoảng 340 m/s (ở nhiệt độ thường). 300 000 km/s là tốc độ ánh sáng.'],
      ['Sóng âm là', 'các dao động lan truyền trong môi trường', ['ánh sáng phát ra từ vật', 'dòng điện chạy trong dây', 'các hạt bụi bay trong không khí'], 'Nguồn âm dao động làm các phần tử môi trường dao động theo, lan truyền đi.'],
    ]);
  } },
  { id: 'k13a', bai: 13, pre: ['bai 13 do to'], name: 'Tần số, độ cao và độ to của âm', gen() {
    const t = ri(0, 2);
    if (t === 0) { const f = ri(2, 50) * 10, s = ri(1, 5); return { q: `Một vật thực hiện ${f * s} dao động trong ${s} giây. Tần số dao động của vật là bao nhiêu Hz?`, ...num(f, 'Hz'), hints: ['Tần số = số dao động trong 1 giây (đơn vị Hz).', `f = ${f * s} : ${s} = ${f} Hz.`] }; }
    if (t === 1) {
      const f = pick([5, 10, 15, 50, 200, 1000, 5000, 15000, 25000, 40000, 100000]), k = f < 20 ? 0 : f > 20000 ? 2 : 1, nm = ['Hạ âm', 'Âm nghe được', 'Siêu âm'];
      return { q: `Âm có tần số ${f.toLocaleString('vi-VN')} Hz thuộc loại nào?`, kind: 'choice', choices: nm, ans: k,
        hints: ['Tai người nghe được âm có tần số khoảng 20 Hz đến 20 000 Hz. Dưới 20 Hz là hạ âm, trên 20 000 Hz là siêu âm.', `${f.toLocaleString('vi-VN')} Hz → ${nm[k]}.`] };
    }
    return bankQ([
      ['Tần số dao động càng lớn thì âm phát ra', 'càng cao (càng bổng)', ['càng thấp (càng trầm)', 'càng to', 'càng nhỏ'], 'Độ cao của âm phụ thuộc tần số: tần số lớn → âm cao.'],
      ['Biên độ dao động càng lớn thì âm phát ra', 'càng to', ['càng nhỏ', 'càng cao', 'càng trầm'], 'Độ to của âm phụ thuộc biên độ dao động.'],
      ['Gõ mạnh vào mặt trống thì tiếng trống to hơn vì', 'mặt trống dao động với biên độ lớn hơn', ['mặt trống dao động với tần số lớn hơn', 'âm truyền nhanh hơn', 'trống nóng lên'], 'Gõ mạnh → biên độ dao động lớn → âm to.'],
      ['Đơn vị đo tần số là', 'héc (Hz)', ['đề-xi-ben (dB)', 'mét trên giây (m/s)', 'niu-tơn (N)'], 'Tần số đo bằng Hz; độ to của âm đo bằng dB.'],
      ['Con dơi dùng loại âm nào để định hướng khi bay trong đêm?', 'Siêu âm', ['Hạ âm', 'Âm nghe được', 'Ánh sáng'], 'Dơi phát siêu âm và nghe tiếng vang để định vị vật cản, con mồi.'],
      ['Dây đàn càng căng thì âm phát ra', 'càng cao', ['càng thấp', 'càng to', 'càng nhỏ'], 'Dây căng hơn dao động nhanh hơn → tần số lớn → âm cao.'],
    ]);
  } },
  { id: 'k14a', bai: 14, pre: ['bai 14 phan xa am'], name: 'Phản xạ âm, tiếng vang, chống ô nhiễm tiếng ồn', gen() {
    if (Math.random() < .4) {
      const k = ri(1, 20) * 2;
      return { q: `Tàu phát sóng siêu âm thẳng xuống đáy biển, sau ${D(k / 10)} giây thu được âm phản xạ. Tốc độ âm trong nước biển là 1500 m/s. Độ sâu của biển là bao nhiêu mét?`, ...num(75 * k, 'm'),
        hints: ['Âm đi xuống đáy rồi quay lên: quãng đường gấp đôi độ sâu.', `Quãng đường âm đi: 1500 · ${D(k / 10)} = ${150 * k} m.`, `Độ sâu = ${150 * k} : 2 = ${75 * k} m.`] };
    }
    const tot = ['mặt gương', 'tường gạch', 'tấm kim loại', 'mặt đá hoa', 'tấm kính'], kem = ['tấm thảm', 'rèm vải dày', 'miếng xốp', 'đệm mút', 'áo len', 'cao su xốp'];
    if (Math.random() < .5) { const g = pick(tot); return { q: 'Vật nào phản xạ âm <b>tốt</b>?', ...choice(g, shuf(kem).slice(0, 3)), hints: ['Vật cứng, bề mặt nhẵn phản xạ âm tốt; vật mềm, xốp, bề mặt gồ ghề phản xạ âm kém (hấp thụ âm tốt).', `Đáp án: ${g}.`] }; }
    return bankQ([
      ['Vật nào phản xạ âm <b>kém</b> (hấp thụ âm tốt)?', 'tấm thảm', ['mặt gương', 'tường gạch', 'tấm kim loại'], 'Vật mềm, xốp hấp thụ âm tốt nên phản xạ âm kém.'],
      ['Biện pháp nào giúp giảm tiếng ồn từ đường phố vào nhà?', 'Trồng cây xanh, treo rèm dày, đóng cửa kính', ['Mở hết cửa sổ', 'Bật nhạc to hơn', 'Lát gạch men khắp tường'], 'Ngăn đường truyền âm và dùng vật hấp thụ âm.'],
      ['Ta nghe được tiếng vang khi', 'âm phản xạ đến tai chậm hơn âm trực tiếp ít nhất khoảng 1/15 giây', ['âm truyền qua chân không', 'nguồn âm ngừng dao động', 'âm có tần số dưới 20 Hz'], 'Âm phản xạ đến muộn đủ lâu thì tai phân biệt được với âm trực tiếp.'],
      ['Phòng hoà nhạc thường làm tường sần sùi, treo rèm nhung để', 'giảm tiếng vang, nghe rõ hơn', ['làm âm to hơn', 'làm âm cao hơn', 'giữ ấm phòng'], 'Bề mặt sần sùi, mềm hấp thụ bớt âm phản xạ.'],
      ['Ô nhiễm tiếng ồn xảy ra khi tiếng ồn', 'to và kéo dài, ảnh hưởng sức khoẻ và sinh hoạt', ['nhỏ và ngắn', 'có tần số trên 20 000 Hz', 'phát ra từ nhạc cụ'], 'Tiếng ồn to, kéo dài gây hại cho tai, gây mệt mỏi, mất ngủ.'],
    ]);
  } },
  { id: 'k15a', bai: 15, pre: ['bai 15 nang luong anh sang', 'bai 16 su phan xa', 'bai 17 anh cua vat'], name: 'Phản xạ ánh sáng, ảnh qua gương phẳng', gen() {
    const t = ri(0, 3);
    if (t === 0) { const i = ri(1, 17) * 5; return { q: `Chiếu một tia sáng tới gương phẳng với góc tới bằng ${i}°. Góc phản xạ bằng bao nhiêu độ?`, ...num(i, '°'), hints: ['Định luật phản xạ ánh sáng: góc phản xạ bằng góc tới.', `Góc phản xạ = ${i}°.`] }; }
    if (t === 1) { const a = ri(1, 17) * 5, i = 90 - a; return { q: `Tia tới hợp với mặt gương phẳng một góc ${a}°. Góc tạo bởi tia tới và tia phản xạ bằng bao nhiêu độ?`, ...num(2 * i, '°'), hints: ['Góc tới là góc giữa tia tới và pháp tuyến (vuông góc với mặt gương).', `Góc tới = 90° − ${a}° = ${i}°; góc phản xạ cũng bằng ${i}°.`, `Góc giữa tia tới và tia phản xạ = ${i}° + ${i}° = ${2 * i}°.`] }; }
    if (t === 2) { const d = ri(2, 30) * 10, x = ri(1, d / 10 - 1) * 10; return Math.random() < .5
      ? { q: `Một bạn đứng cách gương phẳng ${d} cm. Ảnh của bạn cách bạn bao nhiêu cm?`, ...num(2 * d, 'cm'), hints: ['Ảnh qua gương phẳng cách gương một khoảng bằng khoảng cách từ vật đến gương.', `Ảnh cách gương ${d} cm, nên cách bạn ${d} + ${d} = ${2 * d} cm.`] }
      : { q: `Một bạn đứng cách gương phẳng ${d} cm rồi tiến lại gần gương ${x} cm. Lúc này ảnh cách bạn bao nhiêu cm?`, ...num(2 * (d - x), 'cm'), hints: [`Khoảng cách mới tới gương: ${d} − ${x} = ${d - x} cm.`, `Ảnh cách bạn: 2 · ${d - x} = ${2 * (d - x)} cm.`] }; }
    return bankQ([
      ['Ảnh của một vật tạo bởi gương phẳng là', 'ảnh ảo, lớn bằng vật', ['ảnh thật, lớn bằng vật', 'ảnh ảo, lớn hơn vật', 'ảnh thật, nhỏ hơn vật'], 'Gương phẳng cho ảnh ảo (không hứng được trên màn), lớn bằng vật.'],
      ['Trong môi trường trong suốt và đồng tính, ánh sáng truyền theo', 'đường thẳng', ['đường cong', 'đường gấp khúc', 'đường tròn'], 'Đây là cách ta biểu diễn tia sáng bằng đường thẳng có mũi tên.'],
      ['Vùng tối phía sau vật cản sáng là vùng', 'không nhận được ánh sáng từ nguồn', ['nhận được một phần ánh sáng từ nguồn', 'nhận được toàn bộ ánh sáng', 'có ánh sáng màu đỏ'], 'Vùng nửa tối mới nhận được một phần ánh sáng.'],
      ['Ánh sáng có thể chuyển hoá thành', 'nhiệt năng, điện năng (pin mặt trời), hoá năng (quang hợp)', ['chỉ nhiệt năng', 'chỉ âm năng', 'không chuyển hoá được'], 'Ánh sáng là một dạng năng lượng, có thể chuyển hoá thành nhiều dạng khác.'],
      ['Mặt bàn gỗ nhám chiếu ánh sáng vào sẽ xảy ra', 'phản xạ khuếch tán', ['phản xạ gương', 'không phản xạ', 'ánh sáng xuyên qua'], 'Bề mặt nhám, không nhẵn → tia sáng phản xạ theo nhiều hướng.'],
      ['Mặt gương nhẵn bóng chiếu chùm sáng song song vào sẽ xảy ra', 'phản xạ gương (chùm phản xạ song song)', ['phản xạ khuếch tán', 'không phản xạ', 'ánh sáng bị hấp thụ hết'], 'Bề mặt nhẵn → chùm phản xạ cũng song song.'],
    ]);
  } },
  { id: 'k18a', bai: 18, pre: ['bai 18 nam cham', 'bai 19 tu truong', 'bai 20 che tao'], name: 'Nam châm, từ trường, nam châm điện', gen() {
    if (Math.random() < .35) {
      const hut = ['đinh sắt', 'kim khâu bằng thép', 'ốc vít bằng thép', 'đồng xu bằng niken', 'kẹp giấy bằng thép'], khong = ['thìa nhôm', 'dây đồng', 'thước nhựa', 'mẩu gỗ', 'tờ giấy', 'cục tẩy', 'cốc thuỷ tinh'];
      const g = pick(hut);
      return { q: 'Vật nào bị nam châm hút?', ...choice(g, shuf(khong).slice(0, 3)), hints: ['Nam châm hút các vật làm bằng sắt, thép, niken, cobalt; không hút nhôm, đồng, nhựa, gỗ, giấy…', `Đáp án: ${g}.`] };
    }
    return bankQ([
      ['Đưa hai cực cùng tên của hai nam châm lại gần nhau thì chúng', 'đẩy nhau', ['hút nhau', 'không tương tác', 'dính chặt vào nhau'], 'Các cực cùng tên đẩy nhau, khác tên hút nhau.'],
      ['Đưa cực Bắc của nam châm này lại gần cực Nam của nam châm kia thì chúng', 'hút nhau', ['đẩy nhau', 'không tương tác', 'quay ngược lại'], 'Các cực khác tên hút nhau.'],
      ['Kim nam châm của la bàn khi đứng yên luôn chỉ hướng', 'Bắc – Nam', ['Đông – Tây', 'lên – xuống', 'bất kì hướng nào'], 'Trái Đất có từ trường nên kim nam châm luôn định hướng Bắc – Nam địa lí (gần đúng).'],
      ['Ở bên ngoài nam châm, đường sức từ có chiều', 'đi ra từ cực Bắc, đi vào cực Nam', ['đi ra từ cực Nam, đi vào cực Bắc', 'chạy vòng quanh giữa nam châm', 'không có chiều'], 'Quy ước: đường sức từ ra Bắc vào Nam.'],
      ['Nơi nào trên nam châm thẳng hút sắt mạnh nhất?', 'Hai đầu (hai cực)', ['Chính giữa', 'Mọi chỗ như nhau', 'Không chỗ nào'], 'Từ tính mạnh nhất ở hai cực.'],
      ['Nam châm điện gồm', 'ống dây dẫn có dòng điện chạy qua, bên trong có lõi sắt', ['thanh nhôm quấn dây nhựa', 'một cục pin và bóng đèn', 'thanh nam châm vĩnh cửu sơn màu'], 'Cho dòng điện chạy qua ống dây quấn quanh lõi sắt → lõi sắt bị nhiễm từ.'],
      ['Muốn nam châm điện hút mạnh hơn, ta có thể', 'tăng số vòng dây hoặc tăng dòng điện', ['giảm số vòng dây', 'bỏ lõi sắt ra', 'ngắt dòng điện'], 'Từ trường của nam châm điện mạnh hơn khi có nhiều vòng dây, dòng điện lớn hơn.'],
      ['Ngắt dòng điện qua nam châm điện (lõi sắt non) thì', 'nó gần như mất hết từ tính', ['nó hút mạnh hơn', 'nó trở thành nam châm vĩnh cửu', 'nó đổi cực'], 'Lõi sắt non chỉ nhiễm từ khi có dòng điện.'],
      ['Trái Đất có từ trường. Bằng chứng là', 'kim la bàn luôn chỉ hướng Bắc – Nam', ['có ngày và đêm', 'có bốn mùa', 'có gió thổi'], 'Từ trường Trái Đất định hướng kim nam châm.'],
    ]);
  } },
  { id: 'k22a', bai: 22, pre: ['bai 21 khai quat', 'bai 22 quang hop', 'bai 23 mot so yeu to anh huong den quang', 'bai 24 thuc hanh'], name: 'Trao đổi chất và quang hợp', gen() {
    return bankQ([
      ['Nguyên liệu của quang hợp là', 'nước và khí carbon dioxide', ['oxygen và glucose', 'nước và oxygen', 'tinh bột và nước'], 'Nước + carbon dioxide → (ánh sáng, diệp lục) → glucose + oxygen.'],
      ['Sản phẩm của quang hợp là', 'glucose (chất hữu cơ) và oxygen', ['nước và carbon dioxide', 'chỉ có nước', 'chỉ có carbon dioxide'], 'Cây tạo chất hữu cơ và thải oxygen ra môi trường.'],
      ['Cơ quan chính thực hiện quang hợp ở cây là', 'lá', ['rễ', 'hoa', 'quả'], 'Lá có nhiều lục lạp chứa diệp lục, hấp thụ ánh sáng.'],
      ['Bào quan thực hiện quang hợp là', 'lục lạp', ['ti thể', 'nhân', 'không bào'], 'Lục lạp chứa chất diệp lục.'],
      ['Trong quang hợp, năng lượng ánh sáng được chuyển hoá thành', 'năng lượng hoá học trong chất hữu cơ', ['nhiệt năng', 'điện năng', 'động năng'], 'Năng lượng được tích luỹ trong glucose.'],
      ['Chất giúp lá hấp thụ ánh sáng để quang hợp là', 'diệp lục', ['tinh bột', 'nước', 'muối khoáng'], 'Diệp lục làm lá có màu xanh và hấp thụ năng lượng ánh sáng.'],
      ['Yếu tố nào KHÔNG ảnh hưởng trực tiếp đến quang hợp?', 'tiếng ồn', ['ánh sáng', 'nhiệt độ', 'nồng độ khí carbon dioxide'], 'Ánh sáng, nước, CO₂, nhiệt độ đều ảnh hưởng đến quang hợp.'],
      ['Trao đổi chất ở sinh vật là', 'quá trình lấy chất từ môi trường, biến đổi trong cơ thể và thải chất ra môi trường', ['quá trình di chuyển', 'quá trình lớn lên', 'quá trình sinh sản'], 'Trao đổi chất luôn đi kèm chuyển hoá năng lượng.'],
      ['Thí nghiệm chứng minh quang hợp tạo tinh bột dùng thuốc thử nào?', 'dung dịch iodine (iot)', ['nước vôi trong', 'giấy quỳ tím', 'nước muối'], 'Tinh bột gặp iodine chuyển màu xanh tím.'],
    ]);
  } },
  { id: 'k25a', bai: 25, pre: ['bai 25 ho hap', 'bai 26 mot so yeu to anh huong den ho hap', 'bai 27 thuc hanh', 'bai 28 trao doi khi'], name: 'Hô hấp tế bào và trao đổi khí', gen() {
    return bankQ([
      ['Hô hấp tế bào diễn ra chủ yếu ở bào quan nào?', 'ti thể', ['lục lạp', 'nhân', 'màng tế bào'], 'Ti thể là "nhà máy năng lượng" của tế bào.'],
      ['Phương trình hô hấp tế bào:', 'glucose + oxygen → carbon dioxide + nước + năng lượng', ['carbon dioxide + nước → glucose + oxygen', 'glucose → oxygen + nước', 'oxygen + nước → glucose'], 'Hô hấp phân giải chất hữu cơ, giải phóng năng lượng (ngược với quang hợp).'],
      ['Ý nghĩa của hô hấp tế bào là', 'giải phóng năng lượng cho các hoạt động sống', ['tạo ra chất hữu cơ', 'hấp thụ ánh sáng', 'tạo ra oxygen'], 'Năng lượng (ATP) dùng cho mọi hoạt động của tế bào.'],
      ['Ở thực vật, khí được trao đổi chủ yếu qua', 'khí khổng ở lá', ['rễ cây', 'hoa', 'hạt'], 'Khí khổng đóng mở để trao đổi khí và thoát hơi nước.'],
      ['Ở người, cơ quan trao đổi khí là', 'phổi', ['dạ dày', 'tim', 'gan'], 'Tại phế nang (phổi), O₂ vào máu và CO₂ ra ngoài.'],
      ['Khi hô hấp, cơ thể', 'lấy oxygen và thải carbon dioxide', ['lấy carbon dioxide và thải oxygen', 'lấy nitrogen và thải oxygen', 'chỉ thải nước'], 'O₂ dùng để phân giải chất hữu cơ, CO₂ là chất thải.'],
      ['Bảo quản nông sản (rau, quả) lâu hơn bằng cách', 'giảm cường độ hô hấp: để nơi mát, giảm oxygen', ['tăng nhiệt độ', 'tưới thêm nước', 'để ngoài nắng'], 'Hô hấp mạnh làm nông sản nhanh hỏng; nhiệt độ thấp làm giảm hô hấp.'],
      ['Cá trao đổi khí qua', 'mang', ['phổi', 'da khô', 'vây'], 'Mang hấp thụ oxygen hoà tan trong nước.'],
    ]);
  } },
  { id: 'k30a', bai: 30, pre: ['bai 29 vai tro cua nuoc', 'bai 30 trao doi nuoc', 'bai 31 trao doi nuoc', 'bai 32 thuc hanh'], name: 'Trao đổi nước và chất dinh dưỡng', gen() {
    return bankQ([
      ['Rễ cây hút nước và muối khoáng chủ yếu nhờ', 'lông hút', ['lá', 'hoa', 'vỏ thân'], 'Lông hút làm tăng diện tích tiếp xúc với đất.'],
      ['Nước và muối khoáng được vận chuyển từ rễ lên lá qua', 'mạch gỗ', ['mạch rây', 'khí khổng', 'biểu bì'], 'Mạch gỗ dẫn nước, muối khoáng đi lên.'],
      ['Chất hữu cơ do lá tạo ra được vận chuyển đi nuôi cây qua', 'mạch rây', ['mạch gỗ', 'lông hút', 'khí khổng'], 'Mạch rây vận chuyển chất hữu cơ.'],
      ['Phần lớn nước cây hút vào được thoát ra ngoài qua', 'khí khổng ở lá (thoát hơi nước)', ['rễ', 'hoa', 'quả'], 'Thoát hơi nước giúp làm mát lá và tạo lực kéo nước lên.'],
      ['Vai trò của thoát hơi nước ở lá là', 'làm mát lá và giúp vận chuyển nước từ rễ lên', ['tạo ra chất hữu cơ', 'hút khí oxygen', 'giúp cây sinh sản'], 'Lực hút do thoát hơi nước kéo dòng nước đi lên.'],
      ['Ở người, chất dinh dưỡng được hấp thụ vào máu chủ yếu ở', 'ruột non', ['dạ dày', 'ruột già', 'thực quản'], 'Ruột non có nhiều lông ruột, diện tích hấp thụ lớn.'],
      ['Một người trưởng thành nên uống khoảng bao nhiêu nước mỗi ngày?', 'khoảng 1,5 – 2 lít', ['khoảng 0,1 lít', 'khoảng 10 lít', 'không cần uống'], 'Nước chiếm phần lớn khối lượng cơ thể, cần bù lượng nước mất đi hằng ngày.'],
      ['Nước có vai trò gì đối với sinh vật?', 'là dung môi hoà tan các chất, tham gia vận chuyển chất và điều hoà nhiệt', ['chỉ để tắm rửa', 'không có vai trò gì', 'chỉ tạo ra ánh sáng'], 'Nước là thành phần chính của tế bào.'],
    ]);
  } },
  { id: 'k33a', bai: 33, pre: ['bai 33 cam ung', 'bai 34 van dung', 'bai 35 thuc hanh'], name: 'Cảm ứng, tập tính bẩm sinh và học được', gen() {
    if (Math.random() < .55) {
      const B = ['nhện chăng tơ', 'ong xây tổ', 'thú con bú mẹ', 've kêu vào mùa hè', 'chim nhạn làm tổ', 'gà con mới nở biết mổ thức ăn'], H = ['chó chạy đến khi nghe chủ gọi tên', 'khỉ làm xiếc', 'vẹt nói được tiếng người', 'người dừng xe khi gặp đèn đỏ', 'chuột chạy khi nghe tiếng mèo', 'trâu đi theo đường quen về chuồng'];
      const isB = Math.random() < .5, x = pick(isB ? B : H);
      return { q: `Tập tính "${x}" là tập tính gì?`, kind: 'choice', choices: ['Tập tính bẩm sinh', 'Tập tính học được'], ans: isB ? 0 : 1,
        hints: ['Bẩm sinh: sinh ra đã có, đặc trưng cho loài, không cần học. Học được: hình thành trong đời sống qua học tập, rút kinh nghiệm.', `"${x}" → ${isB ? 'bẩm sinh' : 'học được'}.`] };
    }
    return bankQ([
      ['Cây trồng trong nhà, ngọn cây vươn về phía cửa sổ là hiện tượng', 'hướng sáng', ['hướng nước', 'hướng tiếp xúc', 'hướng trọng lực'], 'Thân, ngọn cây hướng về phía ánh sáng.'],
      ['Rễ cây mọc dài về phía có nước là hiện tượng', 'hướng nước', ['hướng sáng', 'hướng tiếp xúc', 'hướng hoá'], 'Rễ hướng về nguồn nước.'],
      ['Tua cuốn của cây mướp quấn vào giàn là hiện tượng', 'hướng tiếp xúc', ['hướng sáng', 'hướng nước', 'hướng trọng lực'], 'Tua cuốn phản ứng khi chạm vào vật.'],
      ['Chạm vào lá cây xấu hổ (trinh nữ), lá cụp lại. Đó là', 'cảm ứng ở thực vật', ['sinh sản', 'quang hợp', 'hô hấp'], 'Cảm ứng: phản ứng của sinh vật với kích thích.'],
      ['Cảm ứng ở sinh vật là', 'khả năng tiếp nhận và phản ứng với kích thích từ môi trường', ['khả năng sinh sản', 'khả năng lớn lên', 'khả năng tạo chất hữu cơ'], 'Nhờ cảm ứng, sinh vật thích nghi với môi trường.'],
      ['Ứng dụng tập tính trong thực tiễn: huấn luyện chó nghiệp vụ dựa trên', 'tập tính học được', ['tập tính bẩm sinh', 'quang hợp', 'hô hấp'], 'Chó được huấn luyện hình thành tập tính mới.'],
    ]);
  } },
  { id: 'k36a', bai: 36, pre: ['bai 36 khai quat', 'bai 37 ung dung', 'bai 38 thuc hanh'], name: 'Sinh trưởng và phát triển', gen() {
    return bankQ([
      ['Sinh trưởng là', 'sự tăng kích thước và khối lượng của cơ thể', ['sự ra hoa', 'sự hình thành cơ quan mới', 'sự sinh con'], 'Sinh trưởng = lớn lên về kích thước, khối lượng.'],
      ['Phát triển là', 'những biến đổi của cơ thể gồm sinh trưởng, phân hoá tế bào và phát sinh hình thái', ['chỉ là tăng chiều cao', 'chỉ là tăng khối lượng', 'chỉ là thay lông'], 'Phát triển bao gồm cả sinh trưởng.'],
      ['Mô phân sinh đỉnh giúp cây', 'tăng chiều dài thân, rễ', ['tăng đường kính thân', 'ra hoa', 'rụng lá'], 'Mô phân sinh đỉnh nằm ở chồi ngọn, đầu rễ.'],
      ['Mô phân sinh bên giúp cây (hai lá mầm)', 'tăng đường kính thân', ['tăng chiều dài rễ', 'ra quả', 'nảy mầm'], 'Mô phân sinh bên làm thân to ra.'],
      ['Sâu bướm → nhộng → bướm là kiểu phát triển', 'qua biến thái hoàn toàn', ['không qua biến thái', 'qua biến thái không hoàn toàn', 'không phát triển'], 'Ấu trùng khác hẳn con trưởng thành, có giai đoạn nhộng.'],
      ['Yếu tố ảnh hưởng đến sinh trưởng của cây là', 'nước, ánh sáng, nhiệt độ, chất dinh dưỡng', ['màu chậu cây', 'tiếng nhạc', 'tên của cây'], 'Các yếu tố môi trường ảnh hưởng mạnh đến sinh trưởng.'],
      ['Bấm ngọn cây (ví dụ cây đậu, cây bông) nhằm', 'cho cây ra nhiều cành, nhiều hoa quả', ['làm cây cao hơn', 'làm cây chết', 'làm rễ dài ra'], 'Loại bỏ ngọn giúp chồi bên phát triển.'],
    ]);
  } },
  { id: 'k39a', bai: 39, pre: ['bai 39 sinh san vo tinh', 'bai 40 sinh san huu tinh', 'bai 41 mot so yeu to', 'bai 42 co the'], name: 'Sinh sản vô tính và hữu tính', gen() {
    if (Math.random() < .6) {
      const V = ['giâm cành sắn (khoai mì)', 'chiết cành cam', 'ghép cành bưởi', 'trồng khoai tây bằng củ', 'lá bỏng mọc cây con từ mép lá', 'thuỷ tức nảy chồi', 'trùng roi phân đôi', 'rau má mọc cây con từ thân bò'], H = ['gieo hạt đậu', 'gà đẻ trứng có phôi nở ra gà con', 'cá đẻ trứng và thụ tinh ngoài', 'cây lúa ra hoa, thụ phấn rồi kết hạt', 'ếch đẻ trứng thành nòng nọc'];
      const isV = Math.random() < .5, x = pick(isV ? V : H);
      return { q: `"${cap(x)}" là hình thức sinh sản nào?`, kind: 'choice', choices: ['Sinh sản vô tính', 'Sinh sản hữu tính'], ans: isV ? 0 : 1,
        hints: ['Vô tính: không có sự kết hợp giao tử đực và cái; con giống hệt mẹ. Hữu tính: có kết hợp giao tử đực và cái (thụ tinh) tạo hợp tử.', `"${x}" → ${isV ? 'vô tính' : 'hữu tính'}.`] };
    }
    return bankQ([
      ['Hoa là cơ quan sinh sản', 'hữu tính của thực vật có hoa', ['vô tính của thực vật', 'của động vật', 'không liên quan đến sinh sản'], 'Hoa có nhị (giao tử đực) và nhuỵ (giao tử cái).'],
      ['Thụ phấn là hiện tượng', 'hạt phấn tiếp xúc với đầu nhuỵ', ['hạt nảy mầm', 'quả chín', 'lá rụng'], 'Sau thụ phấn mới tới thụ tinh.'],
      ['Ưu điểm của sinh sản vô tính trong trồng trọt là', 'giữ được đặc tính tốt của cây mẹ, cho thu hoạch sớm', ['tạo nhiều biến dị mới', 'cây con khác hẳn cây mẹ', 'cần có hoa'], 'Cây con giống cây mẹ.'],
      ['Sinh sản hữu tính tạo ra con có', 'đặc điểm của cả bố và mẹ, đa dạng', ['đặc điểm giống hệt mẹ', 'đặc điểm giống hệt bố', 'không có đặc điểm nào'], 'Có sự tổ hợp vật chất di truyền của bố và mẹ.'],
      ['Sau khi thụ tinh, bầu nhuỵ phát triển thành', 'quả', ['hạt', 'lá', 'rễ'], 'Bầu nhuỵ → quả; noãn → hạt.'],
      ['Sau khi thụ tinh, noãn phát triển thành', 'hạt', ['quả', 'hoa', 'lá'], 'Noãn đã thụ tinh → hạt chứa phôi.'],
    ]);
  } },
];

/* ---------------------------------------------------------------------
   LỊCH SỬ VÀ ĐỊA LÍ 7
   --------------------------------------------------------------------- */
const LSDL = [
  { id: 'l1a', part: 'ls', bai: 1, pre: ['bai 1 qua trinh hinh thanh', 'bai 2 cac cuoc phat kien', 'bai 3 phong trao van hoa'], name: 'Tây Âu trung đại, phát kiến địa lí, Phục hưng', gen() {
    return bankQ([
      ['Hai giai cấp chính trong xã hội phong kiến Tây Âu là', 'lãnh chúa và nông nô', ['địa chủ và nông dân', 'quý tộc và nô lệ', 'tư sản và vô sản'], 'Lãnh chúa có lãnh địa; nông nô nhận ruộng, nộp tô và lệ thuộc lãnh chúa.'],
      ['Đơn vị kinh tế, chính trị cơ bản của chế độ phong kiến Tây Âu là', 'lãnh địa phong kiến', ['thành thị', 'công trường thủ công', 'làng xã'], 'Lãnh địa gồm đất đai, lâu đài của lãnh chúa và nhà ở của nông nô.'],
      ['Người tìm ra châu Mỹ năm 1492 là', 'C. Cô-lôm-bô', ['Ph. Ma-gien-lăng', 'Va-xcô đơ Ga-ma', 'B. Đi-a-xơ'], 'Cô-lôm-bô đến châu Mỹ năm 1492 (lúc đầu tưởng là Ấn Độ).'],
      ['Người chỉ huy chuyến đi vòng quanh thế giới bằng đường biển đầu tiên (1519 – 1522) là', 'Ph. Ma-gien-lăng', ['C. Cô-lôm-bô', 'Va-xcô đơ Ga-ma', 'B. Đi-a-xơ'], 'Đoàn thuyền của Ma-gien-lăng đi vòng quanh Trái Đất, chứng minh Trái Đất hình cầu.'],
      ['Va-xcô đơ Ga-ma đã', 'đến được Ấn Độ bằng đường biển (1498)', ['tìm ra châu Mỹ', 'đi vòng quanh thế giới', 'tìm ra châu Nam Cực'], 'Ông đi vòng qua mũi Hảo Vọng (châu Phi) tới Ấn Độ.'],
      ['B. Đi-a-xơ đã đi tới', 'mũi Hảo Vọng – cực nam châu Phi (1487)', ['châu Mỹ', 'Ấn Độ', 'châu Đại Dương'], 'Mở đường cho các chuyến đi sang phương Đông.'],
      ['Phong trào Văn hoá Phục hưng bắt đầu ở nước nào?', 'I-ta-li-a', ['Anh', 'Pháp', 'Đức'], 'Phục hưng khởi đầu ở I-ta-li-a rồi lan ra khắp châu Âu.'],
      ['Tác giả bức hoạ "Nàng Mô-na Li-sa" là', 'Lê-ô-na-đô đa Vin-xi', ['Sếch-xpia', 'Cô-péc-ních', 'Mác-tin Lu-thơ'], 'Lê-ô-na-đô đa Vin-xi là danh hoạ, nhà khoa học thời Phục hưng.'],
      ['Người khởi xướng phong trào Cải cách tôn giáo ở Đức là', 'Mác-tin Lu-thơ', ['Lê-ô-na-đô đa Vin-xi', 'Cô-lôm-bô', 'Sếch-xpia'], 'Năm 1517, Lu-thơ lên án những hành vi sai trái của Giáo hội.'],
      ['Ai đưa ra thuyết "Mặt Trời là trung tâm vũ trụ" (thuyết nhật tâm)?', 'Cô-péc-ních', ['Sếch-xpia', 'Ma-gien-lăng', 'Lu-thơ'], 'Cô-péc-ních (Ba Lan) bác bỏ quan niệm Trái Đất là trung tâm.'],
    ]);
  } },
  { id: 'l4a', part: 'ls', bai: 4, pre: ['bai 4 trung quoc', 'bai 5 an do', 'bai 6 cac vuong quoc', 'bai 7 vuong quoc lao', 'bai 8 vuong quoc cam'], name: 'Trung Quốc, Ấn Độ, Đông Nam Á thời trung đại', gen() {
    return bankQ([
      ['Triều đại phong kiến Trung Quốc thịnh vượng nhất thời trung đại, thơ ca phát triển rực rỡ là', 'nhà Đường', ['nhà Tống', 'nhà Nguyên', 'nhà Thanh'], 'Thời Đường (618 – 907) có nhiều nhà thơ lớn như Lý Bạch, Đỗ Phủ.'],
      ['Bốn phát minh kĩ thuật nổi tiếng của Trung Quốc là', 'giấy, kĩ thuật in, la bàn, thuốc súng', ['giấy, kính viễn vọng, đồng hồ, la bàn', 'máy hơi nước, giấy, in, la bàn', 'thuốc súng, điện, giấy, in'], 'Bốn phát minh này có ảnh hưởng lớn tới thế giới.'],
      ['Tác phẩm nào KHÔNG thuộc "tứ đại danh tác" của Trung Quốc?', 'Truyện Kiều', ['Tam quốc diễn nghĩa', 'Tây du kí', 'Thuỷ hử'], 'Bốn tác phẩm: Tam quốc diễn nghĩa, Thuỷ hử, Tây du kí, Hồng lâu mộng. Truyện Kiều là của Nguyễn Du (Việt Nam).'],
      ['Nhà Nguyên ở Trung Quốc do người nào lập ra?', 'người Mông Cổ', ['người Hán', 'người Mãn Thanh', 'người Ấn Độ'], 'Hốt Tất Liệt lập nhà Nguyên (1271).'],
      ['Lăng Ta-giơ Ma-han ở Ấn Độ được xây dưới vương triều', 'Mô-gôn', ['Gúp-ta', 'Hồi giáo Đê-li', 'Đường'], 'Công trình kiến trúc nổi tiếng thời Mô-gôn.'],
      ['Dưới vương triều Gúp-ta, Ấn Độ', 'thống nhất và phát triển, văn hoá truyền thống hình thành', ['bị người Mông Cổ thống trị', 'bị thực dân Anh xâm lược', 'chia thành nhiều nước nhỏ'], 'Thời Gúp-ta, Ấn Độ giáo và Phật giáo phát triển, chữ Phạn hoàn thiện.'],
      ['Quần thể kiến trúc Ăng-co là công trình nổi tiếng của', 'Cam-pu-chia', ['Lào', 'Thái Lan', 'Mi-an-ma'], 'Ăng-co Vát, Ăng-co Thom thời Ăng-co.'],
      ['Nước Lạn Xạng (Lào) được thành lập năm 1353 bởi', 'Pha Ngừm', ['Gia-va-vác-man II', 'Hốt Tất Liệt', 'Lý Công Uẩn'], 'Pha Ngừm thống nhất các mường Lào, lập nước Lạn Xạng.'],
      ['Công trình kiến trúc tiêu biểu của Lào là', 'Thạt Luổng (Viêng Chăn)', ['Ăng-co Vát', 'Ta-giơ Ma-han', 'Vạn Lý Trường Thành'], 'Thạt Luổng là ngôi tháp Phật giáo nổi tiếng.'],
    ]);
  } },
  { id: 'l9a', part: 'ls', bai: 9, pre: ['bai 9 dat nuoc', 'bai 10 dai co viet'], name: 'Ngô – Đinh – Tiền Lê (939 – 1009)', gen() {
    return bankQ([
      ['Năm 939, Ngô Quyền xưng vương và đóng đô ở', 'Cổ Loa', ['Hoa Lư', 'Thăng Long', 'Phú Xuân'], 'Ngô Quyền bỏ chức Tiết độ sứ, xưng vương, đóng đô ở Cổ Loa.'],
      ['Người dẹp "loạn 12 sứ quân", thống nhất đất nước là', 'Đinh Bộ Lĩnh', ['Ngô Quyền', 'Lê Hoàn', 'Lý Công Uẩn'], 'Đinh Bộ Lĩnh lên ngôi năm 968 (Đinh Tiên Hoàng).'],
      ['Quốc hiệu nước ta thời Đinh – Tiền Lê là', 'Đại Cồ Việt', ['Đại Việt', 'Đại Ngu', 'Vạn Xuân'], 'Năm 968, Đinh Bộ Lĩnh đặt quốc hiệu Đại Cồ Việt.'],
      ['Kinh đô nước ta thời Đinh – Tiền Lê đặt ở', 'Hoa Lư (Ninh Bình)', ['Cổ Loa', 'Thăng Long', 'Tây Đô'], 'Hoa Lư là vùng núi hiểm trở, quê hương Đinh Bộ Lĩnh.'],
      ['Năm 980, ai lên ngôi vua, lập ra nhà Tiền Lê?', 'Lê Hoàn', ['Đinh Bộ Lĩnh', 'Lý Công Uẩn', 'Ngô Quyền'], 'Lê Hoàn lên ngôi để lãnh đạo kháng chiến chống Tống.'],
      ['Năm 981, Lê Hoàn lãnh đạo cuộc kháng chiến chống quân xâm lược', 'Tống', ['Nam Hán', 'Mông – Nguyên', 'Minh'], 'Cuộc kháng chiến chống Tống thắng lợi năm 981.'],
      ['Sau khi Ngô Quyền mất, đất nước rơi vào tình trạng', 'loạn 12 sứ quân', ['bị nhà Minh đô hộ', 'chia thành Đàng Trong – Đàng Ngoài', 'thịnh trị'], 'Các thế lực cát cứ nổi dậy, tranh giành quyền lực.'],
    ]);
  } },
  { id: 'l11a', part: 'ls', bai: 11, pre: ['bai 11 nha ly', 'bai 12 cuoc khang chien chong quan xam luoc tong'], name: 'Nhà Lý và kháng chiến chống Tống', gen() {
    return bankQ([
      ['Năm 1010, Lý Công Uẩn dời đô từ Hoa Lư về', 'Đại La và đổi tên là Thăng Long', ['Cổ Loa', 'Tây Đô', 'Phú Xuân'], 'Lý Thái Tổ ban Chiếu dời đô, đổi Đại La thành Thăng Long.'],
      ['Năm 1054, nhà Lý đổi tên nước là', 'Đại Việt', ['Đại Cồ Việt', 'Đại Ngu', 'Vạn Xuân'], 'Lý Thánh Tông đổi quốc hiệu thành Đại Việt.'],
      ['Văn Miếu được xây dựng năm nào?', '1070', ['1010', '1075', '1226'], 'Năm 1070 nhà Lý xây Văn Miếu thờ Khổng Tử.'],
      ['Khoa thi đầu tiên ở nước ta được tổ chức năm', '1075', ['1070', '1010', '1428'], 'Năm 1075 mở khoa thi đầu tiên để chọn người tài.'],
      ['Quốc Tử Giám – được coi là trường đại học đầu tiên của nước ta – được lập năm', '1076', ['1070', '1075', '1010'], 'Năm 1076 lập Quốc Tử Giám.'],
      ['Bộ luật thành văn đầu tiên của nước ta, ban hành thời Lý (1042), là', 'Hình thư', ['Quốc triều hình luật (luật Hồng Đức)', 'Hoàng Việt luật lệ', 'Hình luật'], 'Năm 1042 nhà Lý ban hành bộ Hình thư.'],
      ['Người chỉ huy cuộc kháng chiến chống Tống (1075 – 1077) là', 'Lý Thường Kiệt', ['Trần Hưng Đạo', 'Lê Lợi', 'Ngô Quyền'], 'Lý Thường Kiệt chủ động "tiên phát chế nhân" và lập phòng tuyến sông Như Nguyệt.'],
      ['Trong kháng chiến chống Tống, Lý Thường Kiệt cho xây dựng phòng tuyến trên sông', 'Như Nguyệt (sông Cầu)', ['Bạch Đằng', 'Hồng', 'Gianh'], 'Trận chiến trên phòng tuyến Như Nguyệt năm 1077 đánh bại quân Tống.'],
      ['Chủ trương "tiến công trước để tự vệ" của Lý Thường Kiệt nghĩa là', 'đem quân đánh sang đất Tống trước, phá nơi tập trung lương thảo, quân lính', ['đợi giặc vào rồi mới đánh', 'cầu hoà với nhà Tống', 'rút lui về vùng núi'], 'Năm 1075 quân ta tấn công thành Ung Châu.'],
    ]);
  } },
  { id: 'l13a', part: 'ls', bai: 13, pre: ['bai 13 dai viet thoi tran', 'bai 14 ba lan khang chien', 'bai 15 nuoc dai ngu'], name: 'Nhà Trần, kháng chiến chống Mông – Nguyên, nhà Hồ', gen() {
    return bankQ([
      ['Nhà Trần được thành lập năm', '1226', ['1009', '1258', '1400'], 'Năm 1226, Lý Chiêu Hoàng nhường ngôi cho Trần Cảnh.'],
      ['Nhà Trần ba lần kháng chiến chống quân xâm lược', 'Mông – Nguyên', ['Tống', 'Minh', 'Thanh'], 'Các năm 1258, 1285, 1287 – 1288.'],
      ['Ba lần kháng chiến chống Mông – Nguyên diễn ra vào các năm', '1258, 1285, 1287 – 1288', ['1075, 1077, 1258', '1418, 1427, 1428', '981, 1075, 1288'], 'Cả ba lần đều thắng lợi.'],
      ['Người chỉ huy chiến thắng Bạch Đằng năm 1288 là', 'Trần Hưng Đạo (Trần Quốc Tuấn)', ['Lý Thường Kiệt', 'Ngô Quyền', 'Lê Lợi'], 'Trần Hưng Đạo dùng trận địa cọc trên sông Bạch Đằng, đánh tan thuỷ quân Nguyên.'],
      ['Hội nghị Diên Hồng (thời Trần) là hội nghị của', 'các bô lão trong cả nước', ['các vương hầu, quan lại', 'các tướng lĩnh', 'các sứ thần nước ngoài'], 'Các bô lão đồng thanh hô "Đánh!", thể hiện ý chí cả dân tộc.'],
      ['Tác phẩm "Hịch tướng sĩ" do ai viết?', 'Trần Hưng Đạo', ['Lý Thường Kiệt', 'Nguyễn Trãi', 'Lê Văn Hưu'], 'Bài hịch khích lệ tướng sĩ chống quân Mông – Nguyên.'],
      ['Bộ "Đại Việt sử kí" thời Trần do ai biên soạn?', 'Lê Văn Hưu', ['Ngô Sĩ Liên', 'Nguyễn Trãi', 'Trần Hưng Đạo'], 'Bộ chính sử đầu tiên của nước ta.'],
      ['Năm 1400, Hồ Quý Ly lập nhà Hồ, đặt tên nước là', 'Đại Ngu', ['Đại Việt', 'Đại Cồ Việt', 'Đại Nam'], 'Nhà Hồ tồn tại từ 1400 đến 1407.'],
      ['Cải cách nào là của Hồ Quý Ly?', 'phát hành tiền giấy, hạn chế ruộng đất của quý tộc (hạn điền)', ['ban hành luật Hồng Đức', 'dời đô về Thăng Long', 'lập Quốc Tử Giám'], 'Hồ Quý Ly cho phát hành tiền giấy "Thông bảo hội sao" và thi hành phép hạn điền.'],
      ['Năm 1407, cuộc kháng chiến của nhà Hồ chống quân ___ thất bại.', 'Minh', ['Tống', 'Nguyên', 'Thanh'], 'Nhà Hồ không đoàn kết được toàn dân nên thất bại; nước ta bị nhà Minh đô hộ.'],
    ]);
  } },
  { id: 'l16a', part: 'ls', bai: 16, pre: ['bai 16 khoi nghia lam son', 'bai 17 dai viet thoi le so', 'bai 18 vuong quoc cham'], name: 'Khởi nghĩa Lam Sơn, Lê sơ, Chăm-pa', gen() {
    return bankQ([
      ['Khởi nghĩa Lam Sơn bùng nổ năm 1418, do ai lãnh đạo?', 'Lê Lợi', ['Lê Hoàn', 'Lý Công Uẩn', 'Trần Hưng Đạo'], 'Lê Lợi dựng cờ khởi nghĩa ở Lam Sơn (Thanh Hoá).'],
      ['Khởi nghĩa Lam Sơn chống quân xâm lược', 'Minh', ['Tống', 'Mông – Nguyên', 'Thanh'], 'Nhân dân ta đứng lên chống ách đô hộ của nhà Minh.'],
      ['Người có kế sách "đánh vào lòng người", soạn "Bình Ngô đại cáo" là', 'Nguyễn Trãi', ['Lê Lợi', 'Lê Lai', 'Nguyễn Chích'], 'Nguyễn Trãi là mưu sĩ của Lê Lợi.'],
      ['Ai đã liều mình cứu chúa Lê Lợi trong khởi nghĩa Lam Sơn?', 'Lê Lai', ['Nguyễn Trãi', 'Lê Hoàn', 'Trần Quốc Toản'], 'Lê Lai đóng giả Lê Lợi để đánh lạc hướng giặc.'],
      ['Trận thắng quyết định, đập tan viện binh nhà Minh năm 1427 là', 'Chi Lăng – Xương Giang', ['Bạch Đằng', 'Như Nguyệt', 'Đông Bộ Đầu'], 'Sau trận này, quân Minh phải xin hoà, rút về nước.'],
      ['Năm 1428, Lê Lợi lên ngôi, khôi phục quốc hiệu', 'Đại Việt', ['Đại Ngu', 'Đại Cồ Việt', 'Vạn Xuân'], 'Lê Lợi lập nhà Lê sơ, đóng đô ở Thăng Long (Đông Kinh).'],
      ['Bộ luật nổi tiếng thời Lê sơ (thời Lê Thánh Tông) là', 'Quốc triều hình luật (luật Hồng Đức)', ['Hình thư', 'Hoàng Việt luật lệ', 'Luật Gia Long'], 'Bộ luật có nhiều điều bảo vệ quyền lợi phụ nữ.'],
      ['Vị vua nổi tiếng nhất thời Lê sơ, đất nước cường thịnh nhất là', 'Lê Thánh Tông', ['Lê Thái Tổ', 'Lê Nhân Tông', 'Lê Hoàn'], 'Thời Lê Thánh Tông (1460 – 1497) là thời kì thịnh trị.'],
      ['Thời Lê sơ, chế độ chia ruộng đất công ở làng xã cho mọi người gọi là', 'phép quân điền', ['phép hạn điền', 'chế độ điền trang', 'chế độ thái ấp'], 'Phép quân điền chia ruộng công theo định kì.'],
    ]);
  } },
  { id: 'd1a', part: 'dl', bai: 1, pre: ['bai 1 vi tri dia li, dac diem tu nhien chau au', 'bai 1 vi tri dia li dac diem tu nhien chau au', 'bai 2 dac diem dan cu, xa hoi chau au', 'bai 2 dac diem dan cu xa hoi chau au', 'bai 3 khai thac', 'bai 4 lien minh'], name: 'Châu Âu và Liên minh châu Âu', gen() {
    return bankQ([
      ['Dãy núi làm ranh giới tự nhiên giữa châu Âu và châu Á là', 'dãy U-ran', ['dãy An-pơ', 'dãy Hi-ma-lay-a', 'dãy An-đét'], 'Châu Âu và châu Á cùng nằm trên lục địa Á – Âu, ngăn cách bởi dãy U-ran.'],
      ['Châu Âu có diện tích khoảng', 'hơn 10 triệu km²', ['khoảng 44 triệu km²', 'khoảng 30 triệu km²', 'khoảng 1 triệu km²'], 'Châu Âu là một châu lục tương đối nhỏ.'],
      ['Phần lớn diện tích châu Âu có khí hậu', 'ôn đới', ['nhiệt đới', 'xích đạo', 'hoang mạc'], 'Châu Âu nằm chủ yếu trong đới ôn hoà.'],
      ['Con sông dài nhất châu Âu là', 'sông Von-ga', ['sông Đa-nuýp', 'sông Rai-nơ', 'sông Nin'], 'Sông Von-ga chảy ở phần Đông Âu.'],
      ['Đặc điểm dân cư nổi bật của châu Âu là', 'dân số già, tỉ lệ dân thành thị cao', ['dân số trẻ, tăng rất nhanh', 'phần lớn sống ở nông thôn', 'mật độ dân rất thấp ở mọi nơi'], 'Tỉ lệ sinh thấp, tuổi thọ cao → dân số già.'],
      ['Liên minh châu Âu (EU) có trụ sở chính ở', 'Brúc-xen (Bỉ)', ['Pa-ri (Pháp)', 'Luân Đôn (Anh)', 'Béc-lin (Đức)'], 'Brúc-xen được coi là "thủ đô" của EU.'],
      ['Đồng tiền chung của nhiều nước trong EU là', 'ơ-rô (euro)', ['đô la', 'bảng Anh', 'yên'], 'Đồng ơ-rô được dùng chung từ năm 1999 (tiền mặt từ 2002).'],
      ['Dạng địa hình chiếm phần lớn diện tích châu Âu là', 'đồng bằng', ['núi cao', 'cao nguyên', 'hoang mạc'], 'Đồng bằng Đông Âu rộng lớn.'],
    ]);
  } },
  { id: 'd5a', part: 'dl', bai: 5, pre: ['bai 5 vi tri', 'bai 6 dac diem dan cu, xa hoi chau a', 'bai 6 dac diem dan cu xa hoi chau a', 'bai 7 ban do', 'bai 8 thuc hanh'], name: 'Châu Á', gen() {
    return bankQ([
      ['Châu lục có diện tích lớn nhất thế giới là', 'châu Á', ['châu Phi', 'châu Mỹ', 'châu Âu'], 'Châu Á rộng khoảng 44,4 triệu km² (kể cả các đảo).'],
      ['Châu lục đông dân nhất thế giới là', 'châu Á', ['châu Phi', 'châu Âu', 'châu Mỹ'], 'Châu Á chiếm khoảng 60% dân số thế giới.'],
      ['Đỉnh núi cao nhất thế giới là', 'Ê-vơ-rét (dãy Hi-ma-lay-a)', ['Phan-xi-păng', 'Ki-li-man-gia-rô', 'A-con-ca-goa'], 'Ê-vơ-rét cao khoảng 8 848 m.'],
      ['Việt Nam thuộc khu vực nào của châu Á?', 'Đông Nam Á', ['Đông Á', 'Nam Á', 'Tây Á'], 'Đông Nam Á gồm 11 quốc gia.'],
      ['Khu vực Tây Á nổi tiếng với nguồn tài nguyên', 'dầu mỏ, khí tự nhiên', ['than đá', 'rừng rậm', 'băng tuyết'], 'Tây Á có trữ lượng dầu mỏ rất lớn.'],
      ['Ấn Độ giáo và Phật giáo ra đời ở', 'Ấn Độ (Nam Á)', ['Trung Quốc', 'Tây Á', 'Đông Nam Á'], 'Châu Á là nơi ra đời của nhiều tôn giáo lớn.'],
      ['Hồi giáo và Ki-tô giáo ra đời ở khu vực', 'Tây Á', ['Đông Á', 'Nam Á', 'Bắc Á'], 'Hai tôn giáo này ra đời ở Tây Á.'],
      ['Nền kinh tế lớn nhất châu Á hiện nay là', 'Trung Quốc', ['Việt Nam', 'Lào', 'Mông Cổ'], 'Trung Quốc, Nhật Bản, Hàn Quốc là các nền kinh tế lớn của châu Á.'],
    ]);
  } },
  { id: 'd9a', part: 'dl', bai: 9, pre: ['bai 9 vi tri', 'bai 10 dac diem dan cu', 'bai 11 phuong thuc', 'bai 12 thuc hanh'], name: 'Châu Phi', gen() {
    return bankQ([
      ['Hoang mạc lớn nhất thế giới nằm ở châu Phi là', 'Xa-ha-ra', ['Gô-bi', 'Ca-la-ha-ri', 'A-ta-ca-ma'], 'Xa-ha-ra chiếm phần lớn Bắc Phi.'],
      ['Con sông dài nhất thế giới chảy ở châu Phi là', 'sông Nin', ['sông Công-gô', 'sông A-ma-dôn', 'sông Mi-xi-xi-pi'], 'Sông Nin dài khoảng 6 700 km.'],
      ['Đường xích đạo đi qua', 'gần giữa châu Phi', ['phía bắc châu Phi', 'phía nam châu Phi', 'không đi qua châu Phi'], 'Châu Phi nằm cân xứng hai bên xích đạo nên phần lớn có khí hậu nóng.'],
      ['Châu Phi có khí hậu', 'nóng và khô bậc nhất thế giới', ['lạnh quanh năm', 'ôn hoà, mưa nhiều', 'có băng tuyết phủ'], 'Phần lớn lãnh thổ nằm giữa hai chí tuyến.'],
      ['Đặc điểm dân cư châu Phi là', 'dân số tăng nhanh, dân số trẻ', ['dân số già, giảm nhanh', 'tỉ lệ dân thành thị cao nhất thế giới', 'ít dân nhất thế giới'], 'Tỉ lệ sinh cao nên dân số tăng nhanh.'],
      ['Kênh đào nối Địa Trung Hải với Biển Đỏ ở châu Phi là', 'kênh Xuy-ê', ['kênh Pa-na-ma', 'kênh Ki-en', 'kênh Cô-rin-tơ'], 'Kênh Xuy-ê (Ai Cập) rút ngắn đường biển từ châu Âu sang châu Á.'],
      ['Quốc gia có nền kinh tế phát triển bậc nhất châu Phi, ở cực nam lục địa, là', 'Cộng hoà Nam Phi', ['Ai Cập', 'Ni-giê-ri-a', 'Ê-ti-ô-pi-a'], 'Nam Phi giàu khoáng sản (vàng, kim cương).'],
    ]);
  } },
  { id: 'd13a', part: 'dl', bai: 13, pre: ['bai 13 vi tri', 'bai 14 dac diem', 'bai 15 dac diem', 'bai 16 dac diem', 'bai 17 dac diem'], name: 'Châu Mỹ', gen() {
    return bankQ([
      ['Người châu Âu đầu tiên tìm ra châu Mỹ (1492) là', 'C. Cô-lôm-bô', ['Ma-gien-lăng', 'Va-xcô đơ Ga-ma', 'Đi-a-xơ'], 'Cô-lôm-bô đến châu Mỹ năm 1492.'],
      ['Dãy núi chạy dọc phía tây Bắc Mỹ là', 'Cooc-đi-e', ['A-pa-lát', 'An-đét', 'U-ran'], 'Hệ thống Cooc-đi-e cao, đồ sộ ở phía tây.'],
      ['Dãy núi chạy dọc phía tây Nam Mỹ là', 'An-đét', ['Cooc-đi-e', 'A-pa-lát', 'An-pơ'], 'An-đét là dãy núi dài nhất thế giới.'],
      ['Rừng mưa nhiệt đới lớn nhất thế giới là', 'rừng A-ma-dôn (Nam Mỹ)', ['rừng Công-gô', 'rừng Tai-ga', 'rừng Cúc Phương'], 'Được ví là "lá phổi xanh" của Trái Đất.'],
      ['Kênh đào nối Thái Bình Dương với Đại Tây Dương ở Trung Mỹ là', 'kênh Pa-na-ma', ['kênh Xuy-ê', 'kênh Ki-en', 'kênh Đào Nhật Tảo'], 'Kênh Pa-na-ma rút ngắn đường biển giữa hai đại dương.'],
      ['Con sông lớn ở Bắc Mỹ, chảy ra vịnh Mê-hi-cô, là', 'Mi-xi-xi-pi', ['A-ma-dôn', 'Nin', 'Von-ga'], 'Hệ thống Mi-xi-xi-pi – Mi-xu-ri.'],
      ['Ở Trung và Nam Mỹ, tỉ lệ dân thành thị', 'cao, có nhiều đô thị lớn', ['rất thấp', 'bằng 0', 'thấp nhất thế giới'], 'Đô thị hoá diễn ra nhanh, nhiều thành phố đông dân như Xao Pao-lô.'],
      ['Phía đông Bắc Mỹ có dãy núi già, thấp là', 'A-pa-lát', ['Cooc-đi-e', 'An-đét', 'Hi-ma-lay-a'], 'A-pa-lát là miền núi già.'],
    ]);
  } },
  { id: 'd18a', part: 'dl', bai: 18, pre: ['bai 18 chau dai duong', 'bai 19 chau nam cuc'], name: 'Châu Đại Dương và châu Nam Cực', gen() {
    return bankQ([
      ['Châu lục lạnh nhất thế giới là', 'châu Nam Cực', ['châu Âu', 'châu Á', 'châu Đại Dương'], 'Gần như toàn bộ bề mặt bị băng bao phủ.'],
      ['Châu Nam Cực có dân cư', 'không có dân sinh sống thường xuyên (chỉ có các nhà khoa học)', ['rất đông đúc', 'chủ yếu là người châu Á', 'sống trong các thành phố lớn'], 'Khí hậu quá khắc nghiệt.'],
      ['Lục địa Ô-xtrây-li-a thuộc châu lục nào?', 'châu Đại Dương', ['châu Á', 'châu Mỹ', 'châu Nam Cực'], 'Châu Đại Dương gồm lục địa Ô-xtrây-li-a và các đảo, quần đảo.'],
      ['Loài động vật đặc trưng của Ô-xtrây-li-a là', 'chuột túi (căng-gu-ru), gấu túi (cô-a-la)', ['hổ, voi', 'chim cánh cụt, hải cẩu', 'hươu cao cổ, ngựa vằn'], 'Ô-xtrây-li-a có nhiều loài thú có túi độc đáo.'],
      ['Phần lớn diện tích lục địa Ô-xtrây-li-a là', 'hoang mạc và bán hoang mạc', ['rừng rậm nhiệt đới', 'băng tuyết', 'đồng bằng ngập nước'], 'Lục địa Ô-xtrây-li-a khô hạn.'],
      ['Châu Nam Cực được phát hiện', 'muộn nhất trong các châu lục', ['sớm nhất', 'cùng lúc với châu Mỹ', 'trước châu Âu'], 'Con người đặt chân tới châu Nam Cực vào cuối thế kỉ XIX – đầu thế kỉ XX.'],
      ['Băng ở châu Nam Cực tan nhanh sẽ làm', 'mực nước biển dâng lên', ['mực nước biển hạ xuống', 'Trái Đất lạnh đi', 'không ảnh hưởng gì'], 'Đây là hậu quả của biến đổi khí hậu.'],
      ['Thủ đô của Ô-xtrây-li-a là', 'Can-bê-ra', ['Xít-ni', 'Men-bơn', 'Ô-clen'], 'Xít-ni là thành phố lớn nhất nhưng không phải thủ đô.'],
    ]);
  } },
];

/* ---------------------------------------------------------------------
   ĐĂNG KÝ vào ngân hàng kỹ năng chung
   --------------------------------------------------------------------- */
TOAN_THEM.forEach(s => { s.subj = 'toan'; s.where = 'Bài ' + s.bai; });
VOCAB_SK.forEach(s => { s.subj = 'anh'; s.where = 'Unit ' + s.unit; });
KHTN.forEach(s => { s.subj = 'khtn'; s.where = 'Bài ' + s.bai; });
LSDL.forEach(s => { s.subj = 'lsdl'; s.where = (s.part === 'ls' ? 'Sử – Bài ' : 'Địa – Bài ') + s.bai; });
/* chèn đúng thứ tự: dạng mới đứng ngay sau dạng cùng bài / Unit */
for (const s of [...TOAN_THEM, ...VOCAB_SK]) {
  let at = -1;
  SKILLS.forEach((k, i) => { if (k.subj === s.subj && (s.bai ? k.bai && k.bai <= s.bai : k.unit && k.unit <= s.unit)) at = i; });
  SKILLS.splice(at + 1, 0, s); SKILL[s.id] = s;
}
[...KHTN, ...LSDL].forEach(s => { SKILLS.push(s); SKILL[s.id] = s; });
SKILL_SUBJ.push('khtn', 'lsdl');

/* gắn dạng của KHTN, Sử–Địa với bài học theo đầu tên bài */
const _skillsForTitle2 = skillsForTitle;
skillsForTitle = function (title, unitLessonTitles = [], subj = 'toan') {
  if (subj === 'khtn' || subj === 'lsdl') {
    const t = normalize(title).replace(/[–-]/g, ' ').replace(/\s+/g, ' ');
    return SKILLS.filter(s => s.subj === subj && s.pre.some(p => t.startsWith(p)));
  }
  return _skillsForTitle2(title, unitLessonTitles, subj);
};
