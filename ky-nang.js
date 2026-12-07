'use strict';
/* =====================================================================
   NGÂN HÀNG KỸ NĂNG TOÁN 7 (Kết nối tri thức)
   Mỗi kỹ năng tự sinh đề mới mỗi lần, tự chấm, có gợi ý từng bước.
   Đề do máy tạo theo dạng bài của từng bài học, không chép từ sách.
   gen() trả về { q, kind: 'num'|'choice', ans, choices?, unit?, hints: [...] }
   - kind 'num': ans là số hữu tỉ Q; em nhập số nguyên, phân số (-3/4) hoặc số thập phân (0,75)
   - kind 'choice': ans là chỉ số đáp án đúng trong choices
   Gợi ý cuối cùng luôn là lời giải đầy đủ.
   ===================================================================== */

/* ---------- số hữu tỉ ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
class Q {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); this.n = n / g; this.d = d / g; }
  add(o) { o = toQ(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = toQ(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = toQ(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = toQ(o); return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  abs() { return new Q(Math.abs(this.n), this.d); }
  eq(o) { o = toQ(o); return this.n === o.n && this.d === o.d; }
  cmp(o) { o = toQ(o); return Math.sign(this.n * o.d - o.n * this.d); }
  pow(k) { return new Q(this.n ** k, this.d ** k); }
  get v() { return this.n / this.d; }
}
const toQ = x => x instanceof Q ? x : new Q(x, 1);

/* đọc câu trả lời: "3", "-3/4", "−3/4", "0,75", "0.75", "-1,5" */
function parseAns(s) {
  s = String(s || '').trim().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/°|cm³|cm²|cm|m³|m²|độ/g, '');
  if (!s) return null;
  let m = s.match(/^([+-]?)(\d+)\/(\d+)$/);
  if (m) { if (+m[3] === 0) return null; return new Q((m[1] === '-' ? -1 : 1) * +m[2], +m[3]); }
  m = s.match(/^([+-]?)(\d*)[.,](\d+)$/);
  if (m) { const k = m[3].length; return new Q((m[1] === '-' ? -1 : 1) * +((m[2] || '0') + m[3]), 10 ** k); }
  m = s.match(/^([+-]?)(\d+)$/);
  if (m) return new Q((m[1] === '-' ? -1 : 1) * +m[2], 1);
  return null;
}

/* ---------- hiển thị ---------- */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const rnz = (a, b) => { let x; do x = ri(a, b); while (x === 0); return x; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const N = n => (n < 0 ? '−' + -n : String(n));            // số nguyên, dấu trừ đẹp
const PN = n => (n < 0 ? `(${N(n)})` : N(n));              // trong ngoặc nếu âm
const D = x => N(x).replace('.', ',');                    // số thập phân kiểu Việt Nam
/* phân số dạng chồng */
function fr(q, paren = false) {
  q = toQ(q);
  if (q.d === 1) return paren ? PN(q.n) : N(q.n);
  const f = `<span class="fr"><i>${Math.abs(q.n)}</i><i>${q.d}</i></span>`;
  if (q.n >= 0) return f;
  return paren ? `(−${f})` : `−${f}`;
}
/* phân số chưa rút gọn (dùng trong lời giải) */
const frRaw = (n, d) => `${n < 0 ? '−' : ''}<span class="fr"><i>${Math.abs(n)}</i><i>${d}</i></span>`;
const sup = n => (n === 1 ? '' : String(n).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join(''));
/* đa thức: c[p] = hệ số của x^p */
function poly(c, v = 'x') {
  let s = '';
  for (let p = c.length - 1; p >= 0; p--) {
    const a = c[p]; if (!a) continue;
    const abs = Math.abs(a);
    const t = p === 0 ? String(abs) : (abs === 1 ? '' : abs) + v + sup(p);
    s += s ? (a < 0 ? ' − ' : ' + ') + t : (a < 0 ? '−' : '') + t;
  }
  return s || '0';
}
const pAdd = (a, b, k = 1) => { const r = []; for (let i = 0; i < Math.max(a.length, b.length); i++) r[i] = (a[i] || 0) + k * (b[i] || 0); return r; };
const pMul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y))); return r; };
const pDeg = c => { for (let p = c.length - 1; p >= 0; p--) if (c[p]) return p; return 0; };
const pVal = (c, x) => c.reduce((s, a, p) => s.add(toQ(x).pow(p).mul(a)), new Q(0));
const randPoly = (deg, lo = -6, hi = 6) => { const c = Array.from({ length: deg + 1 }, () => ri(lo, hi)); c[deg] = rnz(lo, hi); return c; };
const deg = x => x + '°';
const num = (q, unit) => ({ kind: 'num', ans: toQ(q), unit });
/* câu trắc nghiệm: choices[0] là đáp án đúng, tự xáo */
function choice(correct, wrongs, keepOrder) {
  const all = [correct, ...wrongs.filter((w, i, a) => w !== correct && a.indexOf(w) === i)];
  const order = keepOrder ? all : shuf(all);
  return { kind: 'choice', choices: order, ans: order.indexOf(correct) };
}
const randQ = (maxN = 9, maxD = 9) => new Q(rnz(-maxN, maxN), ri(2, maxD));

/* =====================================================================
   DANH SÁCH KỸ NĂNG – bai = số bài trong SGK
   ===================================================================== */
const SKILLS = [
  /* ---------- Chương I. Số hữu tỉ ---------- */
  { id: 't1a', bai: 1, name: 'Số đối của một số hữu tỉ', gen() {
    const x = Math.random() < .7 ? randQ() : new Q(rnz(-25, 25), 10);
    return { q: `Số đối của ${x.d === 10 ? D(x.v) : fr(x)} là bao nhiêu?`, ...num(x.neg()),
      hints: ['Hai số đối nhau có tổng bằng 0: chỉ đổi dấu, giữ nguyên phần số.', `Số đối của ${fr(x)} là ${fr(x.neg())}.`] };
  } },
  { id: 't1b', bai: 1, name: 'So sánh hai số hữu tỉ', gen() {
    let a, b; do { a = randQ(); b = randQ(); } while (a.eq(b) && Math.random() < .8);
    const k = lcm(a.d, b.d), sign = a.cmp(b);
    const r = choice(sign < 0 ? '&lt;' : sign > 0 ? '&gt;' : '=', ['&lt;', '=', '&gt;'], true);
    r.choices = ['&lt;', '=', '&gt;']; r.ans = sign < 0 ? 0 : sign > 0 ? 2 : 1;
    return { q: `Điền dấu thích hợp: &nbsp; ${fr(a)} &nbsp;□&nbsp; ${fr(b)}`, ...r,
      hints: [`Quy đồng mẫu số, mẫu chung là ${k}.`,
        `${fr(a)} = ${frRaw(a.n * k / a.d, k)} &nbsp;và&nbsp; ${fr(b)} = ${frRaw(b.n * k / b.d, k)}`,
        `So sánh hai tử: ${N(a.n * k / a.d)} ${sign < 0 ? '&lt;' : sign > 0 ? '&gt;' : '='} ${N(b.n * k / b.d)}, nên ${fr(a)} ${sign < 0 ? '&lt;' : sign > 0 ? '&gt;' : '='} ${fr(b)}.`] };
  } },
  { id: 't2a', bai: 2, name: 'Cộng, trừ số hữu tỉ', gen() {
    const a = randQ(), b = randQ(), plus = Math.random() < .5;
    const r = plus ? a.add(b) : a.sub(b), k = lcm(a.d, b.d);
    return { q: `Tính: &nbsp; ${fr(a)} ${plus ? '+' : '−'} ${fr(b, true)}`, ...num(r),
      hints: [`Quy đồng mẫu số: mẫu chung là ${k}.`,
        `= ${frRaw(a.n * k / a.d, k)} ${plus ? '+' : '−'} ${frRaw(b.n * k / b.d, k)} = ${frRaw(a.n * k / a.d + (plus ? 1 : -1) * b.n * k / b.d, k)}`,
        `= ${fr(r)} (đã rút gọn).`] };
  } },
  { id: 't2b', bai: 2, name: 'Nhân, chia số hữu tỉ', gen() {
    const a = randQ(), b = randQ(), mul = Math.random() < .5;
    const r = mul ? a.mul(b) : a.div(b);
    return { q: `Tính: &nbsp; ${fr(a)} ${mul ? '·' : ':'} ${fr(b, true)}`, ...num(r),
      hints: mul ? ['Nhân tử với tử, mẫu với mẫu. Có thể rút gọn chéo trước.', `= ${frRaw(a.n * b.n, a.d * b.d)} = ${fr(r)}`]
        : [`Chia cho một số là nhân với số nghịch đảo của nó: nghịch đảo của ${fr(b)} là ${fr(new Q(b.d, b.n))}.`, `${fr(a)} · ${fr(new Q(b.d, b.n), true)} = ${fr(r)}`] };
  } },
  { id: 't2c', bai: 2, name: 'Tính với số thập phân và phân số', gen() {
    const a = new Q(rnz(-30, 30), 10), b = new Q(rnz(-9, 9), pick([2, 4, 5])), op = pick(['+', '−', '·']);
    const r = op === '+' ? a.add(b) : op === '−' ? a.sub(b) : a.mul(b);
    return { q: `Tính: &nbsp; ${D(a.v)} ${op} ${fr(b, true)}`, ...num(r),
      hints: [`Đổi số thập phân ra phân số: ${D(a.v)} = ${fr(a)}.`, `Rồi tính ${fr(a)} ${op} ${fr(b, true)} = ${fr(r)}${r.d <= 10 && 10 % r.d === 0 || [1, 2, 4, 5, 10, 20, 25, 50, 100].includes(r.d) ? ' = ' + D(+r.v.toFixed(4)) : ''}.`] };
  } },
  { id: 't3a', bai: 3, name: 'Tính luỹ thừa của số hữu tỉ', gen() {
    const x = new Q(rnz(-5, 5), pick([1, 2, 3, 2, 3, 5])), n = x.d === 1 ? ri(2, 4) : ri(2, 3);
    const r = x.pow(n);
    return { q: `Tính: &nbsp; ${fr(x, true)}${sup(n)}`, ...num(r),
      hints: [`${fr(x, true)}${sup(n)} là tích của ${n} thừa số ${fr(x)}.`, x.d === 1 ? `Dấu: số âm mũ chẵn ra dương, mũ lẻ ra âm.` : `Luỹ thừa của thương: (a/b)ⁿ = aⁿ / bⁿ.`, `= ${fr(r)}`] };
  } },
  { id: 't3b', bai: 3, name: 'Quy tắc nhân, chia luỹ thừa cùng cơ số', gen() {
    const m = ri(2, 9), n = ri(2, 7), t = ri(0, 2), base = pick(['x', '2', '(−3)', '(1/2)', 'a']);
    if (t === 0) return { q: `Điền số mũ: &nbsp; ${base}${sup(m)} · ${base}${sup(n)} = ${base}<sup>□</sup>`, ...num(m + n), hints: ['Nhân hai luỹ thừa cùng cơ số: giữ nguyên cơ số, <b>cộng</b> các số mũ.', `${m} + ${n} = ${m + n}`] };
    if (t === 1) { const a = m + n; return { q: `Điền số mũ: &nbsp; ${base}${sup(a)} : ${base}${sup(n)} = ${base}<sup>□</sup>`, ...num(m), hints: ['Chia hai luỹ thừa cùng cơ số (khác 0): giữ nguyên cơ số, <b>trừ</b> các số mũ.', `${a} − ${n} = ${m}`] }; }
    const p = ri(2, 4), q = ri(2, 4);
    return { q: `Điền số mũ: &nbsp; (${base}${sup(p)})${sup(q)} = ${base}<sup>□</sup>`, ...num(p * q), hints: ['Luỹ thừa của luỹ thừa: giữ nguyên cơ số, <b>nhân</b> các số mũ.', `${p} · ${q} = ${p * q}`] };
  } },
  { id: 't4a', bai: 4, name: 'Thứ tự thực hiện phép tính', gen() {
    const a = ri(-12, 12), b = ri(2, 9), c = rnz(-6, 6), d = ri(-15, 15), t = ri(0, 2);
    if (t === 0) return { q: `Tính: &nbsp; ${N(a)} + ${b} · ${PN(c)} − ${PN(d)}`, ...num(a + b * c - d), hints: ['Nhân, chia trước; cộng, trừ sau.', `${b} · ${PN(c)} = ${N(b * c)}`, `${N(a)} + ${PN(b * c)} − ${PN(d)} = ${N(a + b * c - d)}`] };
    if (t === 1) return { q: `Tính: &nbsp; (${N(a)} + ${b}) · ${PN(c)} − ${PN(d)}`, ...num((a + b) * c - d), hints: ['Trong ngoặc trước, rồi nhân, cuối cùng cộng trừ.', `(${N(a)} + ${b}) = ${N(a + b)}; ${PN(a + b)} · ${PN(c)} = ${N((a + b) * c)}`, `${N((a + b) * c)} − ${PN(d)} = ${N((a + b) * c - d)}`] };
    const e = ri(2, 3);
    return { q: `Tính: &nbsp; ${PN(c)}${sup(e)} − ${b} · ${PN(a)}`, ...num(c ** e - b * a), hints: ['Luỹ thừa trước, rồi nhân, cuối cùng trừ.', `${PN(c)}${sup(e)} = ${N(c ** e)}; ${b} · ${PN(a)} = ${N(b * a)}`, `${N(c ** e)} − ${PN(b * a)} = ${N(c ** e - b * a)}`] };
  } },
  { id: 't4b', bai: 4, name: 'Tìm x (quy tắc chuyển vế)', gen() {
    const t = ri(0, 1);
    if (t === 0) {
      const a = randQ(), b = randQ(), x = b.sub(a);
      return { q: `Tìm x, biết: &nbsp; x + ${fr(a, true)} = ${fr(b)}`, ...num(x), hints: ['Chuyển số hạng sang vế kia thì <b>đổi dấu</b> số hạng đó.', `x = ${fr(b)} − ${fr(a, true)}`, `x = ${fr(x)}`] };
    }
    const a = rnz(-6, 6), x = ri(-9, 9), b = ri(-15, 15), c = a * x + b;
    return { q: `Tìm x, biết: &nbsp; ${N(a)}x + ${PN(b)} = ${N(c)}`, ...num(x), hints: [`Chuyển ${PN(b)} sang vế phải: ${N(a)}x = ${N(c)} − ${PN(b)} = ${N(c - b)}`, `x = ${N(c - b)} : ${PN(a)}`, `x = ${N(x)}`] };
  } },

  /* ---------- Chương II. Số thực ---------- */
  { id: 't5a', bai: 5, name: 'Nhận biết số thập phân hữu hạn / vô hạn tuần hoàn', gen() {
    const good = pick([[1, 4], [3, 8], [7, 20], [3, 5], [9, 25], [11, 40], [13, 50], [7, 16]]);
    const bad = shuf([[1, 3], [2, 7], [5, 6], [4, 9], [7, 12], [3, 11], [5, 14], [8, 15], [1, 30]]).slice(0, 3);
    const f = ([a, b]) => fr(new Q(a, b));
    return { q: 'Phân số nào viết được dưới dạng <b>số thập phân hữu hạn</b>?', ...choice(f(good), bad.map(f)),
      hints: ['Phân số tối giản có mẫu dương: nếu mẫu chỉ có ước nguyên tố 2 và 5 thì viết được dưới dạng số thập phân hữu hạn.', 'Phân tích mẫu của từng phân số ra thừa số nguyên tố.', `${f(good)} có mẫu ${good[1]} chỉ gồm thừa số 2 và 5.`] };
  } },
  { id: 't5b', bai: 5, name: 'Viết số thập phân vô hạn tuần hoàn thành phân số', gen() {
    const two = Math.random() < .4;
    const p = two ? ri(10, 98) : ri(1, 8);
    const r = new Q(p, two ? 99 : 9);
    return { q: `Viết số 0,(${p}) dưới dạng phân số tối giản.`, ...num(r),
      hints: [two ? 'Nhớ: 0,(01) = 1/99, nên 0,(ab) = ab/99.' : 'Nhớ: 0,(1) = 1/9, nên 0,(a) = a/9.', `0,(${p}) = ${frRaw(p, two ? 99 : 9)} = ${fr(r)}`] };
  } },
  { id: 't6a', bai: 6, name: 'Căn bậc hai số học', gen() {
    const t = ri(0, 2);
    if (t < 2) { const n = ri(1, 20); return { q: `Tính: &nbsp; √${n * n}`, ...num(n), hints: [`Tìm số không âm mà bình phương bằng ${n * n}.`, `${n}² = ${n * n}, nên √${n * n} = ${n}.`] }; }
    const a = ri(1, 9), b = ri(2, 12);
    return { q: `Tính: &nbsp; √(${fr(new Q(a * a, b * b))})`, ...num(new Q(a, b)), hints: ['√(a²/b²) = a/b với a, b dương.', `= ${fr(new Q(a, b))}`] };
  } },
  { id: 't6b', bai: 6, name: 'Nhận biết số vô tỉ', gen() {
    const sq = [4, 9, 16, 25, 36, 49, 64, 81, 100], nsq = [2, 3, 5, 6, 7, 8, 10, 11, 13, 15, 17, 19];
    const good = `√${pick(nsq)}`;
    const bad = shuf([`√${pick(sq)}`, fr(randQ()), `0,(${ri(1, 9)})`, `${D(ri(-99, 99) / 10)}`, `−√${pick(sq)}`]).slice(0, 3);
    return { q: 'Số nào dưới đây là <b>số vô tỉ</b>?', ...choice(good, bad),
      hints: ['Số vô tỉ là số viết được dưới dạng số thập phân vô hạn <b>không</b> tuần hoàn.', 'Số thập phân vô hạn tuần hoàn, phân số, và căn của số chính phương đều là số hữu tỉ.', `${good} là căn bậc hai của số không chính phương nên là số vô tỉ.`] };
  } },
  { id: 't6c', bai: 6, name: 'Ước lượng căn bậc hai (làm tròn)', gen() {
    let n; do n = ri(2, 99); while (Number.isInteger(Math.sqrt(n)));
    const r = Math.round(Math.sqrt(n) * 100);
    return { q: `Dùng máy tính cầm tay, tính √${n} rồi làm tròn đến <b>hàng phần trăm</b>.`, ...num(new Q(r, 100)),
      hints: [`Bấm √${n} trên máy tính: ${D(+Math.sqrt(n).toFixed(5))}…`, 'Làm tròn đến hàng phần trăm: nhìn chữ số hàng phần nghìn, nếu ≥ 5 thì tăng hàng phần trăm thêm 1.', `√${n} ≈ ${D(r / 100)}`] };
  } },
  { id: 't7a', bai: 7, name: 'Giá trị tuyệt đối của số thực', gen() {
    const x = Math.random() < .5 ? new Q(rnz(-99, 99), 10) : randQ();
    const show = x.d === 10 ? D(x.v) : fr(x);
    return { q: `Tính: &nbsp; |${show}|`, ...num(x.abs()), hints: ['Giá trị tuyệt đối là khoảng cách đến số 0, luôn không âm.', `|${show}| = ${x.d === 10 ? D(x.abs().v) : fr(x.abs())}`] };
  } },
  { id: 't7b', bai: 7, name: 'Làm tròn số', gen() {
    const X = ri(10000, 999999); // phần nghìn
    const t = ri(0, 3);
    const names = ['hàng phần mười', 'hàng phần trăm', 'hàng đơn vị', 'hàng chục'];
    const unit = [100, 10, 1000, 10000][t];
    const R = Math.round(X / unit) * unit;
    return { q: `Làm tròn số ${D(X / 1000)} đến <b>${names[t]}</b>.`, ...num(new Q(R, 1000)),
      hints: [`Nhìn chữ số ngay bên phải ${names[t]}.`, 'Nếu chữ số đó ≥ 5 thì cộng thêm 1 vào chữ số được giữ lại; nếu < 5 thì giữ nguyên. Bỏ (hoặc thay bằng 0) các chữ số phía sau.', `${D(X / 1000)} ≈ ${D(R / 1000)}`] };
  } },

  /* ---------- Chương III. Góc và đường thẳng song song ---------- */
  { id: 't8a', bai: 8, name: 'Góc kề bù, góc đối đỉnh', gen() {
    const x = ri(20, 160), t = ri(0, 1);
    if (t === 0) return { q: `Hai góc xOy và yOz kề bù, góc xOy = ${deg(x)}. Tính góc yOz.`, ...num(180 - x, '°'), hints: ['Hai góc kề bù có tổng bằng 180°.', `yOz = 180° − ${deg(x)} = ${deg(180 - x)}`] };
    return { q: `Hai đường thẳng cắt nhau tại O tạo thành góc xOy = ${deg(x)}. Góc đối đỉnh với góc xOy bằng bao nhiêu độ?`, ...num(x, '°'), hints: ['Hai góc đối đỉnh thì bằng nhau.', `Góc đối đỉnh = ${deg(x)}`] };
  } },
  { id: 't8b', bai: 8, name: 'Tia phân giác của một góc', gen() {
    const k = ri(10, 85), t = ri(0, 1);
    if (t === 0) return { q: `Tia Ot là tia phân giác của góc xOy = ${deg(2 * k)}. Tính góc xOt.`, ...num(k, '°'), hints: ['Tia phân giác chia góc thành hai góc bằng nhau.', `xOt = ${deg(2 * k)} : 2 = ${deg(k)}`] };
    return { q: `Tia Ot là tia phân giác của góc xOy, biết góc xOt = ${deg(k)}. Tính góc xOy.`, ...num(2 * k, '°'), hints: ['Góc xOy gấp đôi góc xOt.', `xOy = 2 · ${deg(k)} = ${deg(2 * k)}`] };
  } },
  { id: 't9a', bai: 9, name: 'Dấu hiệu nhận biết hai đường thẳng song song', gen() {
    const good = pick(['một cặp góc so le trong bằng nhau', 'một cặp góc đồng vị bằng nhau', 'một cặp góc trong cùng phía bù nhau']);
    const bad = shuf(['một cặp góc so le trong bù nhau', 'một cặp góc đồng vị bù nhau', 'một cặp góc trong cùng phía bằng nhau', 'một cặp góc kề bù bằng nhau']).slice(0, 3);
    return { q: 'Đường thẳng c cắt hai đường thẳng a và b. Điều kiện nào dưới đây <b>chắc chắn</b> cho ta a // b?', ...choice('Có ' + good, bad.map(b => 'Có ' + b)),
      hints: ['Dấu hiệu: nếu c cắt a, b và trong các góc tạo thành có một cặp góc so le trong bằng nhau (hoặc đồng vị bằng nhau) thì a // b.', 'Hai góc trong cùng phía bù nhau cũng tương đương với điều đó.', `Đáp án: có ${good}.`] };
  } },
  { id: 't10a', bai: 10, name: 'Tính góc khi có hai đường thẳng song song', gen() {
    const x = ri(25, 155), t = ri(0, 2);
    const kind = ['so le trong', 'đồng vị', 'trong cùng phía'][t], ans = t < 2 ? x : 180 - x;
    return { q: `Cho a // b, đường thẳng c cắt a tại A và cắt b tại B. Một góc tại A bằng ${deg(x)}. Góc tại B <b>${kind}</b> với nó bằng bao nhiêu độ?`, ...num(ans, '°'),
      hints: ['Nếu hai đường thẳng song song thì: hai góc so le trong bằng nhau, hai góc đồng vị bằng nhau, hai góc trong cùng phía bù nhau.', t < 2 ? `Góc cần tìm = ${deg(x)}` : `Góc cần tìm = 180° − ${deg(x)} = ${deg(180 - x)}`] };
  } },

  /* ---------- Chương IV. Tam giác bằng nhau ---------- */
  { id: 't12a', bai: 12, name: 'Tổng ba góc của tam giác', gen() {
    const t = ri(0, 2);
    if (t === 0) { const a = ri(20, 110), b = ri(20, 160 - a); return { q: `Tam giác ABC có góc A = ${deg(a)}, góc B = ${deg(b)}. Tính góc C.`, ...num(180 - a - b, '°'), hints: ['Tổng ba góc của một tam giác bằng 180°.', `C = 180° − ${deg(a)} − ${deg(b)} = ${deg(180 - a - b)}`] }; }
    if (t === 1) { const a = ri(10, 80); return { q: `Tam giác ABC vuông tại A, góc B = ${deg(a)}. Tính góc C.`, ...num(90 - a, '°'), hints: ['Trong tam giác vuông, hai góc nhọn phụ nhau (tổng bằng 90°).', `C = 90° − ${deg(a)} = ${deg(90 - a)}`] }; }
    const a = ri(25, 90), b = ri(25, 150 - a);
    return { q: `Tam giác ABC có góc A = ${deg(a)}, góc B = ${deg(b)}. Tính góc ngoài tại đỉnh C.`, ...num(a + b, '°'), hints: ['Góc ngoài của tam giác bằng tổng hai góc trong không kề với nó.', `= ${deg(a)} + ${deg(b)} = ${deg(a + b)}`] };
  } },
  { id: 't13a', bai: 13, name: 'Cạnh, góc tương ứng của hai tam giác bằng nhau', gen() {
    const L = shuf(['M', 'N', 'P', 'D', 'E', 'F', 'H', 'I', 'K', 'Q', 'R', 'S']).slice(0, 3), A = ['A', 'B', 'C'];
    const i = ri(0, 2), j = (i + ri(1, 2)) % 3, side = Math.random() < .6;
    const head = `Cho ΔABC = Δ${L.join('')}.`;
    if (side) {
      const good = L[i] + L[j], all = [[0, 1], [1, 2], [0, 2]].map(([u, v]) => L[u] + L[v]);
      const len = ri(3, 12);
      if (Math.random() < .5) return { q: `${head} Biết ${A[i]}${A[j]} = ${len} cm. Tính ${good}.`, ...num(len, 'cm'), hints: ['Hai tam giác bằng nhau thì các cạnh tương ứng bằng nhau. Thứ tự đỉnh trong kí hiệu cho biết đỉnh nào ứng với đỉnh nào.', `${A[i]} ↔ ${L[i]}, ${A[j]} ↔ ${L[j]} nên ${A[i]}${A[j]} = ${good} = ${len} cm.`] };
      return { q: `${head} Cạnh tương ứng với cạnh ${A[i]}${A[j]} là cạnh nào?`, ...choice(good, all.filter(s => ![good, good.split('').reverse().join('')].includes(s))), hints: ['Đỉnh thứ nhất ứng với đỉnh thứ nhất, thứ hai ứng với thứ hai, thứ ba ứng với thứ ba.', `${A[i]} ↔ ${L[i]}, ${A[j]} ↔ ${L[j]}, nên ${A[i]}${A[j]} ↔ ${good}.`] };
    }
    const g = ri(30, 110);
    return { q: `${head} Biết góc ${A[i]} = ${deg(g)}. Góc nào của Δ${L.join('')} bằng ${deg(g)}?`, ...choice('Góc ' + L[i], L.filter((_, k) => k !== i).map(x => 'Góc ' + x).concat(['Không xác định được'])), hints: ['Các góc tương ứng bằng nhau.', `${A[i]} ↔ ${L[i]} nên góc ${L[i]} = ${deg(g)}.`] };
  } },
  { id: 't14a', bai: 14, name: 'Chọn điều kiện để hai tam giác bằng nhau', gen() {
    const T = pick([
      { given: 'AB = DE, góc B = góc E', need: 'c.g.c', good: 'BC = EF', bad: ['AC = DF', 'góc A = góc D', 'góc C = góc F'], why: 'Trường hợp c.g.c cần hai cạnh và góc <b>xen giữa</b> hai cạnh đó. Góc B xen giữa AB và BC.' },
      { given: 'BC = EF, góc B = góc E', need: 'g.c.g', good: 'góc C = góc F', bad: ['góc A = góc D', 'AB = DE', 'AC = DF'], why: 'Trường hợp g.c.g cần một cạnh và hai góc <b>kề</b> cạnh đó. Hai góc kề cạnh BC là góc B và góc C.' },
      { given: 'AB = DE, BC = EF', need: 'c.c.c', good: 'AC = DF', bad: ['góc A = góc D', 'góc C = góc F', 'AB = EF'], why: 'Trường hợp c.c.c cần cả ba cặp cạnh bằng nhau.' },
      { given: 'AC = DF, góc A = góc D', need: 'g.c.g', good: 'góc C = góc F', bad: ['góc B = góc E', 'AB = DE', 'BC = EF'], why: 'g.c.g: một cạnh và hai góc kề cạnh đó. Hai góc kề cạnh AC là góc A và góc C.' },
      { given: 'AC = DF, góc C = góc F', need: 'c.g.c', good: 'BC = EF', bad: ['AB = DE', 'góc B = góc E', 'góc A = góc D'], why: 'c.g.c: góc C xen giữa hai cạnh CA và CB.' },
    ]);
    return { q: `ΔABC và ΔDEF có ${T.given}. Cần thêm điều kiện nào để ΔABC = ΔDEF theo trường hợp <b>${T.need}</b>?`, ...choice(T.good, T.bad), hints: [T.why, `Cần thêm: ${T.good}.`] };
  } },
  { id: 't16a', bai: 16, name: 'Tính góc trong tam giác cân', gen() {
    const t = ri(0, 1);
    if (t === 0) { const top = 2 * ri(10, 80); return { q: `Tam giác ABC cân tại A có góc A = ${deg(top)}. Tính góc B.`, ...num((180 - top) / 2, '°'), hints: ['Tam giác cân có hai góc ở đáy bằng nhau: góc B = góc C.', `B = (180° − ${deg(top)}) : 2 = ${deg((180 - top) / 2)}`] }; }
    const b = ri(20, 85);
    return { q: `Tam giác ABC cân tại A có góc B = ${deg(b)}. Tính góc A.`, ...num(180 - 2 * b, '°'), hints: ['Góc C = góc B (hai góc ở đáy).', `A = 180° − 2 · ${deg(b)} = ${deg(180 - 2 * b)}`] };
  } },

  /* ---------- Chương V. Thu thập và biểu diễn dữ liệu ---------- */
  { id: 't18a', bai: 18, name: 'Đọc biểu đồ hình quạt tròn', gen() {
    const t = ri(0, 1);
    if (t === 0) {
      const a = 5 * ri(2, 8), b = 5 * ri(2, 6), c = 5 * ri(1, 4), d = 100 - a - b - c;
      return { q: `Biểu đồ hình quạt tròn cho tỉ lệ môn thể thao yêu thích của lớp 7A: Bóng đá ${a}%, Cầu lông ${b}%, Bơi ${c}%, còn lại là Bóng rổ. Bóng rổ chiếm bao nhiêu phần trăm?`, ...num(d, '%'), hints: ['Cả hình tròn ứng với 100%.', `100% − ${a}% − ${b}% − ${c}% = ${d}%`] };
    }
    const n = pick([20, 25, 40, 50, 30, 36]), p = pick([10, 20, 25, 50, 30, 40, 60, 75].filter(p => (n * p) % 100 === 0));
    return { q: `Lớp 7B có ${n} học sinh. Biểu đồ hình quạt cho thấy ${p}% học sinh thích đọc truyện. Có bao nhiêu học sinh thích đọc truyện?`, ...num(n * p / 100), hints: [`Tính ${p}% của ${n}.`, `${n} · ${p} : 100 = ${n * p / 100}`] };
  } },

  /* ---------- Chương VI. Tỉ lệ thức và đại lượng tỉ lệ ---------- */
  { id: 't20a', bai: 20, name: 'Tìm x trong tỉ lệ thức', gen() {
    const a = rnz(-9, 9), b = rnz(-9, 9), c = rnz(2, 12), x = new Q(a * b, c);
    return { q: `Tìm x, biết: &nbsp; <span class="fr"><i>x</i><i>${PN(a)}</i></span> = ${fr(new Q(b, c))}`, ...num(x),
      hints: ['Từ x/a = b/c suy ra x = a · b / c (nhân chéo).', `x = ${PN(a)} · ${PN(b)} : ${c}`, `x = ${fr(x)}`] };
  } },
  { id: 't20b', bai: 20, name: 'Lập tỉ lệ thức từ một đẳng thức', gen() {
    let a, b, c, d;
    do { a = ri(2, 9); b = ri(2, 9); const k = ri(2, 5); c = a * k; d = b * k; } while (a === b);
    // a·d = b·c
    const ok = (x, y, z, w) => x * w === y * z;
    const nums = [a, b, c, d], opts = [];
    for (const [i, j, k, l] of shuf([[0, 1, 2, 3], [0, 2, 1, 3], [0, 1, 3, 2], [1, 0, 2, 3], [0, 3, 1, 2], [3, 1, 2, 0], [2, 0, 3, 1], [1, 3, 0, 2]])) opts.push([nums[i], nums[j], nums[k], nums[l]]);
    const good = opts.find(o => ok(...o)), bad = opts.filter(o => !ok(...o)).slice(0, 3);
    const f = o => `<span class="fr"><i>${o[0]}</i><i>${o[1]}</i></span> = <span class="fr"><i>${o[2]}</i><i>${o[3]}</i></span>`;
    return { q: `Từ đẳng thức ${a} · ${d} = ${b} · ${c}, tỉ lệ thức nào dưới đây <b>đúng</b>?`, ...choice(f(good), bad.map(f)), hints: ['Tỉ lệ thức x/y = z/w đúng khi và chỉ khi x · w = y · z (tích chéo bằng nhau).', 'Kiểm tra tích chéo của từng đáp án.', `${good[0]} · ${good[3]} = ${good[1]} · ${good[2]} = ${good[0] * good[3]}`] };
  } },
  { id: 't21a', bai: 21, name: 'Dãy tỉ số bằng nhau', gen() {
    const a = ri(2, 9), b = ri(2, 9), k = rnz(-6, 9), sum = Math.random() < .6 || a === b;
    const S = sum ? (a + b) * k : (a - b) * k, askX = Math.random() < .5;
    return { q: `Tìm hai số x, y biết <span class="fr"><i>x</i><i>${a}</i></span> = <span class="fr"><i>y</i><i>${b}</i></span> và x ${sum ? '+' : '−'} y = ${N(S)}. Tính <b>${askX ? 'x' : 'y'}</b>.`, ...num(askX ? a * k : b * k),
      hints: [`Áp dụng tính chất dãy tỉ số bằng nhau: x/${a} = y/${b} = (x ${sum ? '+' : '−'} y)/(${a} ${sum ? '+' : '−'} ${b}).`, `= ${N(S)} : ${N(sum ? a + b : a - b)} = ${N(k)}`, `${askX ? `x = ${a} · ${PN(k)} = ${N(a * k)}` : `y = ${b} · ${PN(k)} = ${N(b * k)}`}`] };
  } },
  { id: 't22a', bai: 22, name: 'Đại lượng tỉ lệ thuận', gen() {
    const k = rnz(-5, 6), x1 = rnz(-8, 8), x2 = rnz(-10, 10), t = ri(0, 1);
    if (t === 0) return { q: `Cho y tỉ lệ thuận với x, khi x = ${N(x1)} thì y = ${N(k * x1)}. Tìm hệ số tỉ lệ k của y đối với x.`, ...num(k), hints: ['y tỉ lệ thuận với x theo hệ số k: y = k · x.', `k = y : x = ${N(k * x1)} : ${PN(x1)} = ${N(k)}`] };
    return { q: `Cho y tỉ lệ thuận với x, khi x = ${N(x1)} thì y = ${N(k * x1)}. Tính y khi x = ${N(x2)}.`, ...num(k * x2), hints: [`Hệ số tỉ lệ k = ${N(k * x1)} : ${PN(x1)} = ${N(k)}.`, `y = ${N(k)} · ${PN(x2)} = ${N(k * x2)}`] };
  } },
  { id: 't22b', bai: 22, name: 'Chia một số thành phần tỉ lệ thuận', gen() {
    const p = [ri(1, 5), ri(2, 6), ri(3, 7)], k = ri(2, 15), S = (p[0] + p[1] + p[2]) * k, i = ri(0, 2);
    const names = ['lớp 7A', 'lớp 7B', 'lớp 7C'];
    return { q: `Ba lớp 7A, 7B, 7C trồng tổng cộng ${S} cây, số cây tỉ lệ với ${p.join(' ; ')}. Hỏi <b>${names[i]}</b> trồng bao nhiêu cây?`, ...num(p[i] * k),
      hints: ['Gọi số cây là a, b, c thì a/' + p[0] + ' = b/' + p[1] + ' = c/' + p[2] + '.', `Theo tính chất dãy tỉ số bằng nhau: = ${S} : (${p.join(' + ')}) = ${k}.`, `${names[i]}: ${p[i]} · ${k} = ${p[i] * k} cây.`] };
  } },
  { id: 't23a', bai: 23, name: 'Đại lượng tỉ lệ nghịch', gen() {
    const t = ri(0, 1);
    if (t === 0) {
      const a = pick([12, 18, 24, 36, 48, 60, 72]), ds = [1, 2, 3, 4, 6, 8, 9, 12].filter(d => a % d === 0);
      const x1 = pick(ds), x2 = pick(ds.filter(d => d !== x1));
      return { q: `Cho y tỉ lệ nghịch với x, khi x = ${x1} thì y = ${a / x1}. Tính y khi x = ${x2}.`, ...num(a / x2), hints: ['y tỉ lệ nghịch với x: x · y = a (không đổi).', `a = ${x1} · ${a / x1} = ${a}.`, `y = ${a} : ${x2} = ${a / x2}`] };
    }
    const n = ri(3, 12), d = pick([4, 6, 8, 10, 12, 15]), W = n * d, m = pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30].filter(m => W % m === 0 && m !== n));
    return { q: `${n} công nhân xây xong một bức tường trong ${d} ngày. Hỏi ${m} công nhân (cùng năng suất) xây xong bức tường đó trong bao nhiêu ngày?`, ...num(W / m), hints: ['Số công nhân và số ngày là hai đại lượng tỉ lệ nghịch.', `${n} · ${d} = ${m} · x ⇒ x = ${W} : ${m}`, `x = ${W / m} ngày`] };
  } },

  /* ---------- Chương VII. Biểu thức đại số và đa thức một biến ---------- */
  { id: 't24a', bai: 24, name: 'Tính giá trị của biểu thức đại số', gen() {
    const c = randPoly(ri(1, 2), -5, 5), x = Math.random() < .8 ? new Q(ri(-3, 3)) : new Q(rnz(-1, 1), 2);
    const v = pVal(c, x);
    return { q: `Tính giá trị của biểu thức &nbsp; ${poly(c)} &nbsp; tại x = ${fr(x)}.`, ...num(v), hints: [`Thay x = ${fr(x)} vào biểu thức (đặt trong ngoặc nếu âm):`, c.map((a, p) => a ? (p ? `${N(a)}·${fr(x, true)}${sup(p)}` : N(a)) : '').filter(Boolean).reverse().join(' + ').replace(/\+ −/g, '− '), `= ${fr(v)}`] };
  } },
  { id: 't25a', bai: 25, name: 'Bậc, hệ số của đa thức một biến', gen() {
    const d = ri(2, 5), c = randPoly(d), t = ri(0, 2);
    if (t === 0) return { q: `Bậc của đa thức &nbsp; P(x) = ${poly(c)} &nbsp; là bao nhiêu?`, ...num(d), hints: ['Bậc của đa thức (đã thu gọn) là số mũ cao nhất của biến.', `Bậc = ${d}`] };
    if (t === 1) return { q: `Hệ số cao nhất của đa thức &nbsp; P(x) = ${poly(c)} &nbsp; là bao nhiêu?`, ...num(c[d]), hints: ['Hệ số cao nhất là hệ số của hạng tử có bậc cao nhất (kể cả dấu).', `Hạng tử bậc cao nhất có hệ số ${N(c[d])}.`] };
    return { q: `Hệ số tự do của đa thức &nbsp; P(x) = ${poly(c)} &nbsp; là bao nhiêu?`, ...num(c[0]), hints: ['Hệ số tự do là hạng tử không chứa x (bậc 0). Nếu không có thì bằng 0.', `Hệ số tự do = ${N(c[0])}`] };
  } },
  { id: 't25b', bai: 25, name: 'Nghiệm của đa thức một biến', gen() {
    const r = ri(-5, 5), s = ri(-5, 5), c = pMul([-r, 1], [-s, 1]);
    const test = Math.random() < .5 ? r : pick([r + 1, r - 1, s + 2, -r || 3].filter(v => v !== r && v !== s));
    const ok = test === r || test === s;
    return { q: `x = ${N(test)} có phải là nghiệm của đa thức &nbsp; P(x) = ${poly(c)} &nbsp; không?`, kind: 'choice', choices: ['Có', 'Không'], ans: ok ? 0 : 1,
      hints: [`x = a là nghiệm của P(x) nếu P(a) = 0. Hãy tính P(${N(test)}).`, `P(${N(test)}) = ${fr(pVal(c, test))}`, ok ? 'P bằng 0 nên đó là nghiệm.' : 'P khác 0 nên không phải nghiệm.'] };
  } },
  { id: 't26a', bai: 26, name: 'Cộng, trừ đa thức một biến', gen() {
    const P = randPoly(ri(2, 3)), Qp = randPoly(ri(2, 3)), plus = Math.random() < .5, R = pAdd(P, Qp, plus ? 1 : -1);
    const k = ri(0, Math.max(P.length, Qp.length) - 1);
    return { q: `Cho P(x) = ${poly(P)} và Q(x) = ${poly(Qp)}.<br>Tìm hệ số của <b>${k === 0 ? 'hạng tử tự do' : 'x' + sup(k)}</b> trong P(x) ${plus ? '+' : '−'} Q(x).`, ...num(R[k] || 0),
      hints: ['Cộng (trừ) các hạng tử cùng bậc với nhau.', `Hệ số ${k === 0 ? 'tự do' : 'của x' + sup(k)}: ${N(P[k] || 0)} ${plus ? '+' : '−'} ${PN(Qp[k] || 0)} = ${N(R[k] || 0)}`, `P(x) ${plus ? '+' : '−'} Q(x) = ${poly(R)}`] };
  } },
  { id: 't27a', bai: 27, name: 'Nhân đa thức một biến', gen() {
    const t = ri(0, 1);
    if (t === 0) {
      const a = rnz(-5, 5), b = ri(-7, 7), c = rnz(-5, 5), d = ri(-7, 7), R = pMul([b, a], [d, c]), k = ri(0, 2);
      return { q: `Tìm hệ số của <b>${k === 0 ? 'hạng tử tự do' : 'x' + sup(k)}</b> trong tích (${poly([b, a])})(${poly([d, c])}).`, ...num(R[k]),
        hints: ['Nhân mỗi hạng tử của đa thức này với từng hạng tử của đa thức kia rồi thu gọn.', `(${poly([b, a])})(${poly([d, c])}) = ${poly(R)}`, `Hệ số cần tìm: ${N(R[k])}`] };
    }
    const m = ri(1, 3), a = rnz(-4, 4), P = randPoly(2), mono = Array(m + 1).fill(0); mono[m] = a;
    const R = pMul(mono, P), k = m + ri(0, 2);
    return { q: `Tìm hệ số của <b>x${sup(k)}</b> trong tích ${poly(mono)} · (${poly(P)}).`, ...num(R[k]),
      hints: ['Nhân đơn thức với từng hạng tử của đa thức: xᵐ · xⁿ = xᵐ⁺ⁿ.', `= ${poly(R)}`, `Hệ số của x${sup(k)} là ${N(R[k])}`] };
  } },
  { id: 't28a', bai: 28, name: 'Chia đa thức một biến', gen() {
    const t = ri(0, 1);
    if (t === 0) {
      const b = rnz(-6, 6), c = rnz(-5, 5), n = ri(1, 3), p = ri(1, 4), m = n + p, askC = Math.random() < .5;
      const mA = Array(m + 1).fill(0); mA[m] = b * c; const mB = Array(n + 1).fill(0); mB[n] = b;
      return { q: `Thực hiện phép chia (${poly(mA)}) : (${poly(mB)}). Kết quả có dạng a·x<sup>k</sup>. Tìm <b>${askC ? 'a' : 'k'}</b>.`, ...num(askC ? c : p),
        hints: ['Chia hệ số cho hệ số, chia luỹ thừa của x cho luỹ thừa của x (trừ số mũ).', `${N(b * c)} : ${PN(b)} = ${N(c)}; x${sup(m)} : x${sup(n)} = x${sup(p)}`, `Kết quả: ${poly(Object.assign(Array(p + 1).fill(0), { [p]: c }))}`] };
    }
    const r = rnz(-5, 5), s = ri(-6, 6), P = pMul([-r, 1], [s, 1]);
    return { q: `Chia đa thức ${poly(P)} cho ${poly([-r, 1])} được thương là x + □ (phép chia hết). Điền số vào ô trống.`, ...num(s),
      hints: ['Đặt phép chia như chia số: lấy hạng tử bậc cao nhất của bị chia chia cho hạng tử bậc cao nhất của số chia.', `x² : x = x; nhân ngược x · (${poly([-r, 1])}) rồi trừ đi.`, `Thương là ${poly([s, 1])}, vì (${poly([-r, 1])})(${poly([s, 1])}) = ${poly(P)}.`] };
  } },

  /* ---------- Chương VIII. Biến cố và xác suất ---------- */
  { id: 't29a', bai: 29, name: 'Biến cố chắc chắn, không thể, ngẫu nhiên', gen() {
    const k = ri(0, 8), less = Math.random() < .5;
    const kind = less ? (k >= 7 ? 0 : k <= 1 ? 1 : 2) : (k >= 6 ? 1 : k <= 0 ? 0 : 2);
    const opts = ['Biến cố chắc chắn', 'Biến cố không thể', 'Biến cố ngẫu nhiên'];
    return { q: `Gieo một con xúc xắc 6 mặt. Biến cố "Số chấm xuất hiện ${less ? 'nhỏ hơn' : 'lớn hơn'} ${k}" là loại biến cố nào?`, kind: 'choice', choices: opts, ans: kind,
      hints: ['Số chấm có thể là 1, 2, 3, 4, 5, 6.', 'Luôn xảy ra → chắc chắn; không bao giờ xảy ra → không thể; lúc có lúc không → ngẫu nhiên.', `Đáp án: ${opts[kind]}.`] };
  } },
  { id: 't30a', bai: 30, name: 'Tính xác suất của biến cố', gen() {
    const t = ri(0, 1);
    if (t === 0) {
      const r = ri(1, 7), b = ri(1, 7), y = ri(0, 5), tot = r + b + y, c = pick([['đỏ', r], ['xanh', b], ...(y ? [['vàng', y]] : [])]);
      return { q: `Một hộp có ${r} quả bóng đỏ, ${b} quả bóng xanh${y ? `, ${y} quả bóng vàng` : ''} có cùng kích thước. Lấy ngẫu nhiên một quả. Tính xác suất lấy được quả bóng <b>${c[0]}</b>.`, ...num(new Q(c[1], tot)),
        hints: [`Có ${tot} quả, khả năng lấy được mỗi quả là như nhau.`, `Xác suất = số quả ${c[0]} / tổng số quả = ${c[1]}/${tot}`, `= ${fr(new Q(c[1], tot))}`] };
    }
    const E = pick([['là số chẵn', 3], ['là số lẻ', 3], ['là số nguyên tố', 3], ['chia hết cho 3', 2], ['lớn hơn 4', 2], ['nhỏ hơn 3', 2], ['là 6', 1], ['là số chính phương', 2]]);
    return { q: `Gieo một con xúc xắc cân đối. Tính xác suất của biến cố "Số chấm xuất hiện ${E[0]}".`, ...num(new Q(E[1], 6)),
      hints: ['Có 6 kết quả có thể, đồng khả năng.', `Số kết quả thuận lợi cho biến cố: ${E[1]}.`, `Xác suất = ${E[1]}/6 = ${fr(new Q(E[1], 6))}`] };
  } },

  /* ---------- Chương IX. Quan hệ giữa các yếu tố trong tam giác ---------- */
  { id: 't31a', bai: 31, name: 'Quan hệ giữa góc và cạnh đối diện', gen() {
    let s; do s = [ri(3, 12), ri(3, 12), ri(3, 12)].sort(() => Math.random() - .5); while (new Set(s).size < 3 || Math.max(...s) * 2 >= s[0] + s[1] + s[2]);
    const [a, b, c] = s; // a = BC (đối A), b = AC (đối B), c = AB (đối C)
    const big = Math.random() < .6, idx = s.indexOf(big ? Math.max(...s) : Math.min(...s));
    const ang = ['A', 'B', 'C'][idx];
    return { q: `Tam giác ABC có AB = ${c} cm, BC = ${a} cm, AC = ${b} cm. Góc nào <b>${big ? 'lớn' : 'nhỏ'} nhất</b>?`, kind: 'choice', choices: ['Góc A', 'Góc B', 'Góc C'], ans: idx,
      hints: ['Trong một tam giác, góc đối diện với cạnh lớn hơn là góc lớn hơn.', 'Góc A đối diện cạnh BC, góc B đối diện AC, góc C đối diện AB.', `Cạnh ${big ? 'lớn' : 'nhỏ'} nhất là ${['BC', 'AC', 'AB'][idx]} nên góc ${ang} ${big ? 'lớn' : 'nhỏ'} nhất.`] };
  } },
  { id: 't32a', bai: 32, name: 'Đường vuông góc và đường xiên', gen() {
    const h1 = ri(1, 6), h2 = h1 + ri(1, 5), longer = Math.random() < .5;
    const opts = ['AB', 'AC', 'AH'];
    const ansIdx = longer ? 1 : 2;
    return { q: `Từ điểm A nằm ngoài đường thẳng d, kẻ AH vuông góc với d (H ∈ d) và hai đường xiên AB, AC với HB = ${h1} cm, HC = ${h2} cm. ${longer ? 'Đoạn nào <b>dài nhất</b>?' : 'Đoạn nào <b>ngắn nhất</b>?'}`, kind: 'choice', choices: opts, ans: ansIdx,
      hints: ['Đường vuông góc ngắn hơn mọi đường xiên.', 'Đường xiên nào có hình chiếu lớn hơn thì dài hơn.', longer ? `HC > HB nên AC dài nhất.` : 'AH là đường vuông góc nên ngắn nhất.'] };
  } },
  { id: 't33a', bai: 33, name: 'Bất đẳng thức tam giác', gen() {
    const t = ri(0, 1);
    if (t === 0) {
      const a = ri(2, 12), b = ri(2, 12), ok = Math.random() < .5;
      const c = ok ? ri(Math.abs(a - b) + 1, a + b - 1) : pick([a + b, a + b + ri(1, 4), Math.max(1, Math.abs(a - b) - ri(0, 1))]);
      const really = c < a + b && c > Math.abs(a - b);
      return { q: `Ba đoạn thẳng có độ dài ${a} cm, ${b} cm, ${c} cm có phải là ba cạnh của một tam giác không?`, kind: 'choice', choices: ['Có', 'Không'], ans: really ? 0 : 1,
        hints: ['Ba đoạn thẳng là ba cạnh của tam giác khi mỗi cạnh nhỏ hơn tổng hai cạnh còn lại (chỉ cần kiểm tra cạnh lớn nhất).', `Cạnh lớn nhất: ${Math.max(a, b, c)}; tổng hai cạnh còn lại: ${a + b + c - Math.max(a, b, c)}.`, really ? 'Thoả mãn, nên là ba cạnh của một tam giác.' : 'Không thoả mãn, nên không phải.'] };
    }
    const a = ri(2, 10), b = ri(a, 12), big = Math.random() < .5;
    return { q: `Tam giác có hai cạnh dài ${a} cm và ${b} cm. Độ dài cạnh thứ ba là một số nguyên (cm). Cạnh thứ ba ${big ? '<b>lớn nhất</b>' : '<b>nhỏ nhất</b>'} có thể bằng bao nhiêu?`, ...num(big ? a + b - 1 : b - a + 1, 'cm'),
      hints: [`Cạnh thứ ba x thoả mãn ${b} − ${a} < x < ${b} + ${a}, tức ${b - a} < x < ${a + b}.`, `x là số nguyên nên ${big ? 'lớn nhất là ' + (a + b - 1) : 'nhỏ nhất là ' + (b - a + 1)} cm.`] };
  } },
  { id: 't34a', bai: 34, name: 'Tính chất trọng tâm tam giác', gen() {
    const k = ri(1, 9), t = ri(0, 2), AM = 3 * k;
    if (t === 0) return { q: `Tam giác ABC có trung tuyến AM = ${AM} cm, G là trọng tâm. Tính AG.`, ...num(2 * k, 'cm'), hints: ['Trọng tâm cách mỗi đỉnh 2/3 độ dài đường trung tuyến đi qua đỉnh đó.', `AG = 2/3 · ${AM} = ${2 * k} cm`] };
    if (t === 1) return { q: `Tam giác ABC có trung tuyến AM = ${AM} cm, G là trọng tâm. Tính GM.`, ...num(k, 'cm'), hints: ['GM = 1/3 AM (vì AG = 2/3 AM).', `GM = ${AM} : 3 = ${k} cm`] };
    return { q: `G là trọng tâm tam giác ABC, AM là trung tuyến và AG = ${2 * k} cm. Tính AM.`, ...num(AM, 'cm'), hints: ['AG = 2/3 AM ⇒ AM = AG · 3/2.', `AM = ${2 * k} · 3 : 2 = ${AM} cm`] };
  } },
  { id: 't35a', bai: 35, name: 'Các điểm đồng quy trong tam giác', gen() {
    const T = pick([
      ['Giao điểm của ba đường trung trực', 'cách đều ba đỉnh của tam giác'],
      ['Giao điểm của ba đường phân giác', 'cách đều ba cạnh của tam giác'],
      ['Giao điểm của ba đường trung tuyến', 'là trọng tâm, cách mỗi đỉnh 2/3 độ dài trung tuyến đi qua đỉnh đó'],
      ['Giao điểm của ba đường cao', 'gọi là trực tâm của tam giác'],
    ]);
    const all = ['cách đều ba đỉnh của tam giác', 'cách đều ba cạnh của tam giác', 'là trọng tâm, cách mỗi đỉnh 2/3 độ dài trung tuyến đi qua đỉnh đó', 'gọi là trực tâm của tam giác'];
    return { q: `${T[0]} của một tam giác …`, ...choice(T[1], all.filter(x => x !== T[1])), hints: ['Trung trực ↔ cách đều ba đỉnh; phân giác ↔ cách đều ba cạnh; trung tuyến ↔ trọng tâm; đường cao ↔ trực tâm.', `${T[0]} ${T[1]}.`] };
  } },

  /* ---------- Chương X. Hình khối ---------- */
  { id: 't36a', bai: 36, name: 'Thể tích, diện tích xung quanh hình hộp chữ nhật, lập phương', gen() {
    const t = ri(0, 3), a = ri(2, 12), b = ri(2, 10), c = ri(2, 9);
    if (t === 0) return { q: `Tính thể tích hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm.`, ...num(a * b * c, 'cm³'), hints: ['V = dài · rộng · cao.', `V = ${a} · ${b} · ${c} = ${a * b * c} cm³`] };
    if (t === 1) return { q: `Tính diện tích xung quanh hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm.`, ...num(2 * (a + b) * c, 'cm²'), hints: ['Sxq = 2 · (dài + rộng) · cao.', `Sxq = 2 · (${a} + ${b}) · ${c} = ${2 * (a + b) * c} cm²`] };
    if (t === 2) return { q: `Hình lập phương có cạnh ${a} cm. Tính thể tích.`, ...num(a ** 3, 'cm³'), hints: ['V = a³.', `V = ${a}³ = ${a ** 3} cm³`] };
    return { q: `Một bể hình hộp chữ nhật có thể tích ${a * b * c} cm³, chiều dài ${a} cm, chiều rộng ${b} cm. Tính chiều cao của bể.`, ...num(c, 'cm'), hints: ['V = dài · rộng · cao ⇒ cao = V : (dài · rộng).', `cao = ${a * b * c} : (${a} · ${b}) = ${c} cm`] };
  } },
  { id: 't37a', bai: 37, name: 'Hình lăng trụ đứng tam giác, tứ giác', gen() {
    const [p, q, r] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), h = ri(2, 15), t = ri(0, 2);
    if (t === 0) return { q: `Hình lăng trụ đứng có đáy là tam giác vuông với hai cạnh góc vuông ${p} cm và ${q} cm, chiều cao lăng trụ ${h} cm. Tính thể tích.`, ...num(p * q / 2 * h, 'cm³'), hints: ['V = S<sub>đáy</sub> · h.', `S<sub>đáy</sub> = ${p} · ${q} : 2 = ${p * q / 2} cm²`, `V = ${p * q / 2} · ${h} = ${p * q / 2 * h} cm³`] };
    if (t === 1) return { q: `Hình lăng trụ đứng có đáy là tam giác với ba cạnh ${p} cm, ${q} cm, ${r} cm, chiều cao ${h} cm. Tính diện tích xung quanh.`, ...num((p + q + r) * h, 'cm²'), hints: ['Sxq = chu vi đáy · chiều cao.', `Chu vi đáy = ${p} + ${q} + ${r} = ${p + q + r} cm`, `Sxq = ${p + q + r} · ${h} = ${(p + q + r) * h} cm²`] };
    const a = ri(2, 10), b = ri(2, 10);
    return { q: `Hình lăng trụ đứng tứ giác có đáy là hình chữ nhật ${a} cm × ${b} cm, chiều cao ${h} cm. Tính diện tích xung quanh.`, ...num(2 * (a + b) * h, 'cm²'), hints: ['Sxq = chu vi đáy · chiều cao.', `Chu vi đáy = 2 · (${a} + ${b}) = ${2 * (a + b)} cm`, `Sxq = ${2 * (a + b)} · ${h} = ${2 * (a + b) * h} cm²`] };
  } },
];
const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]));

/* kỹ năng gắn với một bài trong mục lục môn Toán:
   "Bài 12. …" → kỹ năng bài 12; "Luyện tập chung (Bài 3–4)" → bài 3, 4;
   "Bài tập cuối chương" → mọi kỹ năng trong chương (truyền danh sách bài của chương) */
function skillsForTitle(title, unitLessonTitles = []) {
  const t = normalize(title);
  let m = t.match(/^bai (\d+)\b/);
  if (m) return SKILLS.filter(s => s.bai === +m[1]);
  m = t.match(/^luyen tap.*bai (\d+)(?: (\d+))?$/);
  if (m) { const a = +m[1], b = +(m[2] || m[1]); return SKILLS.filter(s => s.bai >= a && s.bai <= b); }
  if (/^bai tap cuoi chuong|^bai tap on tap cuoi nam/.test(t)) {
    const nums = unitLessonTitles.map(x => (normalize(x).match(/^bai (\d+)\b/) || [])[1]).filter(Boolean).map(Number);
    return SKILLS.filter(s => nums.includes(s.bai));
  }
  return [];
}
