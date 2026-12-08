'use strict';
/* =====================================================================
   Nhím học bài – app học SGK lớp 7 (chạy trên máy, dữ liệu lưu trong
   thư mục _du-lieu cạnh sách). Mô hình học: Môn → Chương → Bài, luyện
   tập có gợi ý từng bước và mức thành thạo.
   ===================================================================== */

/* ---------------- tiện ích ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const dateStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dateStr(new Date());
const addDays = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); return dateStr(new Date(y, m - 1, d + n)); };
const fmtDate = ds => { if (!ds) return ''; const [y, m, d] = ds.split('-'); return `${d}/${m}`; };
const fmtSize = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.round(b / 1e3) + ' KB';
const fileName = p => p.split('/').pop();
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function normalize(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd')
    .toLowerCase().replace(/([a-z])(\d)/g, '$1 $2').replace(/(\d)([a-z])/g, '$1 $2').replace(/[^a-z0-9]+/g, ' ').trim();
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 2400); }

/* ---------------- danh mục ---------------- */
const SUBJECTS = [
  { id: 'toan', name: 'Toán', icon: '📐', color: '#2563eb' },
  { id: 'van', name: 'Ngữ văn', icon: '📖', color: '#db2777' },
  { id: 'anh', name: 'Tiếng Anh', icon: '🔤', color: '#0891b2' },
  { id: 'khtn', name: 'Khoa học tự nhiên', icon: '🔬', color: '#16a34a' },
  { id: 'lsdl', name: 'Lịch sử và Địa lí', icon: '🌏', color: '#b45309' },
  { id: 'gdcd', name: 'Giáo dục công dân', icon: '🤝', color: '#7c3aed' },
  { id: 'tin', name: 'Tin học', icon: '💻', color: '#0f766e' },
  { id: 'cn', name: 'Công nghệ', icon: '🔧', color: '#4d7c0f' },
  { id: 'hdtn', name: 'HĐ trải nghiệm, hướng nghiệp', icon: '🧭', color: '#c2410c' },
  { id: 'amnhac', name: 'Âm nhạc', icon: '🎵', color: '#be185d' },
  { id: 'mithuat', name: 'Mĩ thuật', icon: '🎨', color: '#9333ea' },
  { id: 'gdtc', name: 'Giáo dục thể chất', icon: '⚽', color: '#15803d' },
  { id: 'khac', name: 'Khác', icon: '📚', color: '#64748b' },
];
const SUBJ = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
const DETECT = [
  ['gdcd', /\b(gdcd|giao duc cong dan)\b/], ['khtn', /\b(khtn|khoa hoc tu nhien)\b/],
  ['lsdl', /\b(lsdl|lich su|dia li|dia ly)\b/], ['hdtn', /\b(hdtn|trai nghiem)\b/],
  ['gdtc', /\b(gdtc|the chat)\b/], ['amnhac', /\bam nhac\b/], ['mithuat', /\b(mi|my) thuat\b/],
  ['cn', /\bcong nghe\b/], ['tin', /\btin hoc\b|\btin \d/], ['anh', /\b(tieng anh|english|global success)\b/],
  ['van', /\b(ngu van|van)\b/], ['toan', /\btoan\b/],
];
const TYPES = ['SGK', 'SBT', 'VTH', 'SGV', 'Khác'];
const TYPE_NAME = { SGK: 'Sách giáo khoa', SBT: 'Sách bài tập', VTH: 'Vở thực hành', SGV: 'Sách giáo viên', 'Khác': 'Tài liệu' };
const KINDS = {
  dinhnghia: { name: 'Định nghĩa / Khái niệm', icon: '📘', color: '#2563eb' },
  congthuc: { name: 'Công thức / Quy tắc', icon: '🧮', color: '#7c3aed' },
  ghinho: { name: 'Ghi nhớ', icon: '⭐', color: '#16a34a' },
  vidu: { name: 'Ví dụ mẫu', icon: '💡', color: '#ea580c' },
  tuvung: { name: 'Từ vựng / Ngữ pháp', icon: '🔤', color: '#0891b2' },
  chuahieu: { name: 'Chưa hiểu – hỏi thầy/cô', icon: '❓', color: '#dc2626' },
};
const EX_ST = {
  moi: { name: 'Chưa làm', cls: 'gray' }, danop: { name: 'Chờ chấm', cls: 'blue' },
  lamlai: { name: 'Cần làm lại', cls: 'orange' }, dat: { name: 'Đạt', cls: 'green' },
};
/* 4 mức thành thạo của một bài luyện tập */
const LEVELS = [
  { name: 'Chưa làm', color: '#ffffff' },
  { name: 'Đã thử', color: '#f9b768' },
  { name: 'Làm quen', color: '#b9a6f5' },
  { name: 'Thành thạo', color: '#6b3fd6' },
];
const BOX_DAYS = [0, 1, 2, 4, 7, 15, 30];

/* ---------------- dữ liệu ---------------- */
const EMPTY = () => ({
  version: 1, updatedAt: 0, books: {}, notes: [], exercises: [], cards: [], activity: {},
  settings: { studentName: '', tutorPin: '', dailyGoal: 100 }, last: null,
  practice: {}, xp: { total: 0, days: {}, perfect: 0 }, exams: [], deleted: {}, plog: [], miss: {},
});
let DB = EMPTY();
let FILES = [];
let SERVER = false;
let saveTimer = null;

function setSaveState(s) {
  const el = $('#saveState');
  el.className = 'save-state ' + s;
  el.textContent = { ok: 'Đã lưu', phone: 'Đã lưu trên máy', err: PHONE ? 'Lỗi lưu! Bộ nhớ điện thoại đầy?' : 'Lỗi lưu! Cửa sổ Mo-app còn mở không?', local: 'Lưu tạm trong trình duyệt', saving: 'Đang lưu…' }[s] || '';
}
function save() {
  DB.updatedAt = Date.now();
  if (PHONE) { setSaveState('saving'); return phoneSave(); }
  try { localStorage.setItem('nhim-db', JSON.stringify(DB)); } catch { /* đầy bộ nhớ */ }
  if (!SERVER) return;
  setSaveState('saving');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(pushServer, 600);
}
/* SERVER_TS = bản dữ liệu trên máy chủ mà trang này đang dựa vào.
   Máy chủ từ chối (409) nếu thiết bị khác đã lưu bản mới hơn – tránh ghi đè tiến độ của nhau. */
let SERVER_TS = null;
async function pushServer() {
  saveTimer = null;
  const body = JSON.stringify(DB), ts = DB.updatedAt;
  try {
    const r = await fetch('/api/data' + (SERVER_TS != null ? '?base=' + SERVER_TS : ''), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    if (r.status === 409) return onConflict();
    if (r.ok) SERVER_TS = ts;
    setSaveState(r.ok ? 'ok' : 'err');
  } catch { setSaveState('err'); }
}
function onConflict() {
  setSaveState('err');
  try { localStorage.removeItem('nhim-db'); } catch { /* */ }
  alert('Dữ liệu vừa được lưu từ một thiết bị khác (điện thoại hoặc máy tính). Trang sẽ tải lại để lấy bản mới nhất. Thao tác vừa rồi trên trang này chưa được lưu.');
  location.reload();
}
window.addEventListener('pagehide', () => {
  if (saveTimer && SERVER) {
    clearTimeout(saveTimer);
    navigator.sendBeacon('/api/data' + (SERVER_TS != null ? '?base=' + SERVER_TS : ''), new Blob([JSON.stringify(DB)], { type: 'application/json' }));
  }
});
async function loadDB() {
  let local = null, remote = null;
  try { local = JSON.parse(localStorage.getItem('nhim-db')); } catch { /* bỏ qua */ }
  try {
    const r = await fetch('/api/data', { cache: 'no-store' });
    if (r.ok) { SERVER = true; remote = await r.json(); SERVER_TS = (remote && remote.updatedAt) || 0; }
  } catch { /* mở trực tiếp file:// */ }
  if (!SERVER && location.protocol !== 'file:' && window.indexedDB) {
    PHONE = true;
    const ph = await phoneLoad();
    if (ph && (!local || (ph.updatedAt || 0) >= (local.updatedAt || 0))) local = ph;
  }
  let pick = remote && remote.updatedAt ? remote : null;
  if (local && local.updatedAt && (!pick || local.updatedAt > pick.updatedAt)) pick = local;
  DB = Object.assign(EMPTY(), pick || {});
  DB.settings = Object.assign(EMPTY().settings, DB.settings || {});
  DB.xp = Object.assign(EMPTY().xp, DB.xp || {});
  if (SERVER && pick && pick === local) pushServer();
}
function logAct() { const t = today(); DB.activity[t] = (DB.activity[t] || 0) + 1; }
function calcStreak() {
  let d = today(), n = 0;
  if (!DB.activity[d]) d = addDays(d, -1);
  while (DB.activity[d]) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------------- sách ---------------- */
function guessMeta(name) {
  const n = normalize(name.replace(/\.pdf$/i, ''));
  let subject = 'khac';
  for (const [id, re] of DETECT) if (re.test(n)) { subject = id; break; }
  let type = 'SGK';
  if (/\b(sbt|sach bai tap|bai tap)\b/.test(n)) type = 'SBT';
  else if (/\b(vth|vo thuc hanh)\b/.test(n)) type = 'VTH';
  else if (/\b(sgv|giao vien)\b/.test(n)) type = 'SGV';
  const m = n.match(/\btap (\d)\b/);
  return { subject, type, tap: m ? m[1] : '', title: '', pageOffset: 0, toc: [], lastPage: 1 };
}
async function loadFiles() {
  if (PHONE) FILES = await phoneListBooks();
  else if (!SERVER) { FILES = []; return; }
  else FILES = await (await fetch('/api/books', { cache: 'no-store' })).json();
  let added = false;
  for (const f of FILES) if (!DB.books[f.path]) { DB.books[f.path] = guessMeta(f.name); added = true; }
  if (applyPresets()) added = true;
  if (added) save();
}
/* Nạp sẵn mục lục + số trang in (muc-luc.js) cho các cuốn đã biết. Giữ mục người dùng tự thêm. */
function applyPresets() {
  if (typeof PRESETS === 'undefined') return false;
  let changed = false;
  for (const f of FILES) {
    const pr = PRESETS[f.name] || PRESETS[f.path];
    if (!pr) continue;
    const b = book(f.path);
    if ((b.presetVer || 0) >= PRESET_VER) continue;
    const own = (b.toc || []).filter(t => !t.preset && !t.auto);
    b.toc = [...own, ...pr.items.map(([d, title, pg, sol]) => {
      const t = { title, page: pg + pr.offset, depth: d === 9 ? 0 : d, preset: true };
      if (d === 9) t.extra = true;
      if (sol) t.sol = sol + pr.offset;
      return t;
    })];
    if (!b.pageOffset) b.pageOffset = pr.offset;
    b.presetVer = PRESET_VER; b.tocChecked = true;
    changed = true;
  }
  return changed;
}
const fileExists = p => FILES.some(f => f.path === p);
/* Sách "ảo" dựng từ mục lục có sẵn (muc-luc.js): môn chưa có file PDF (VD trên điện thoại)
   vẫn hiện đủ Chương → Bài, luyện tập và mức thành thạo. Không lưu vào DB. */
const VPRE = 'muc-luc:';
let VBOOKS = null;
function vbooks() {
  if (VBOOKS) return VBOOKS;
  VBOOKS = {};
  if (typeof PRESETS === 'undefined') return VBOOKS;
  for (const [name, pr] of Object.entries(PRESETS)) {
    const b = guessMeta(name);
    b.pageOffset = pr.offset; b.virtual = true;
    b.toc = pr.items.map(([d, title, pg, sol]) => {
      const t = { title, page: pg + pr.offset, depth: d === 9 ? 0 : d, preset: true };
      if (d === 9) t.extra = true;
      if (sol) t.sol = sol + pr.offset;
      return t;
    });
    VBOOKS[VPRE + name] = b;
  }
  return VBOOKS;
}
const book = p => DB.books[p] || (String(p).startsWith(VPRE) && vbooks()[p]) || (DB.books[p] = guessMeta(fileName(p)));
/* sách dùng để dựng khoá học: file thật của môn, nếu môn chưa có file nào thì dùng sách ảo */
function courseBooks(subject) {
  const real = FILES.map(f => f.path).filter(p => book(p).subject === subject);
  const has = new Set(real.map(p => book(p).type + '|' + (book(p).tap || '')));
  // bù những cuốn còn thiếu (VD có Tập 1 mà chưa có Tập 2) bằng mục lục có sẵn
  const virt = Object.keys(vbooks()).filter(p => { const b = vbooks()[p]; return b.subject === subject && !has.has(b.type + '|' + (b.tap || '')); });
  return [...real, ...virt];
}
function autoTitle(p) {
  const b = book(p), s = SUBJ[b.subject];
  if (!s || b.subject === 'khac') return fileName(p).replace(/\.pdf$/i, '');
  return `${b.type === 'Khác' ? '' : b.type + ' '}${s.name} 7${b.tap ? ' – Tập ' + b.tap : ''}`;
}
const bookTitle = p => book(p).title || autoTitle(p);
function sortedBooks(subject, course) {
  const order = SUBJECTS.map(s => s.id);
  return (course ? courseBooks(subject) : FILES.map(f => f.path))
    .filter(p => !subject || book(p).subject === subject)
    .sort((a, b) => {
      const A = book(a), B = book(b);
      return (order.indexOf(A.subject) - order.indexOf(B.subject)) || (TYPES.indexOf(A.type) - TYPES.indexOf(B.type))
        || String(A.tap).localeCompare(String(B.tap)) || a.localeCompare(b);
    });
}
const subjectsWithFiles = () => SUBJECTS.filter(s => FILES.some(f => book(f.path).subject === s.id));
const subjectsWithBooks = () => SUBJECTS.filter(s => s.id !== 'khac' && courseBooks(s.id).length);
const subjOfItem = o => book(o.path).subject;

/* trang: số trang PDF ↔ số in trên sách */
function printedPage(p, page) { const off = +book(p).pageOffset || 0; return page - off; }
function pageLabel(p, page) {
  const b = book(p);
  if (!b.pageOffset) return `trang ${page}`;
  const n = printedPage(p, page);
  return n >= 1 ? `tr. ${n}` : `trang đầu sách (PDF ${page})`;
}
/* mục lục */
const tocOf = p => (book(p).toc || []).slice().sort((a, b) => a.page - b.page || (a.depth || 0) - (b.depth || 0));
function tocEntryAt(p, page) {
  let cur = null;
  for (const t of tocOf(p)) { if (t.page <= page) cur = t; else break; }
  return cur;
}
const lessonOf = (p, page) => tocEntryAt(p, page)?.title || '';
function citeHTML(p, page) {
  if (!p) return '';
  const l = lessonOf(p, page);
  return `<a href="#" class="cite" data-open="${esc(p)}" data-page="${page}">📖 ${esc(bookTitle(p))} · ${pageLabel(p, page)}${l ? ' · ' + esc(l) : ''}</a>`;
}
const clipHTML = o => (o.img || o._dataUrl) ? `<img class="clip" src="${esc(o.img || o._dataUrl)}" alt="Đoạn trích từ sách">` : '';

/* ---------------- môn → chương → bài ---------------- */
/* Khoá để ghép "Bài 1. ..." trong SGK với "Bài 1: ..." trong SBT */
function unitKey(title) {
  const n = normalize(title);
  const m = n.match(/^(chuong|bai|unit|chu de|phan|review|on tap chuong|on tap) ?([0-9]+|[ivxl]+)\b/);
  return m ? `${m[1]} ${m[2]}` : n;
}
/* Khoá từng mục lục: bài = "khoá chương/khoá bài" để "Luyện tập chung", "Thực hành tiếng Việt"…
   ở các chương khác nhau không bị gộp, còn "Chương I / Bài 1" ở SGK và SBT thì ghép được. */
function tocKeyed(p) {
  let parent = '';
  return tocOf(p).map(t => {
    const k = unitKey(t.title);
    let key;
    if (t.extra) key = '_x/' + k;
    else if ((t.depth || 0) === 0) { parent = k; key = k; }
    else key = (parent ? parent + '/' : '') + k;
    return { t, key };
  });
}
/* Ghép mục lục của mọi sách trong môn thành cây Chương → Bài */
function courseTree(subject) {
  const units = [], byKey = new Map();
  // SGK trước để thứ tự chương theo SGK; sách khác ghép vào
  for (const p of sortedBooks(subject, true)) {
    let curUnit = null;
    for (const { t, key } of tocKeyed(p)) {
      if (t.extra) continue;
      const isUnit = (t.depth || 0) === 0;
      let l = byKey.get(key);
      if (!l) {
        l = { key, title: t.title, refs: [] };
        byKey.set(key, l);
        // chương chỉ có ở sách sau (VD "Test yourself" của SBT) chèn ngay sau chương vừa gặp
        if (isUnit) { l.lessons = []; units.splice(curUnit ? units.indexOf(curUnit) + 1 : units.length, 0, l); curUnit = l; }
        else {
          if (!curUnit) { curUnit = { key: '_intro', title: 'Mở đầu', refs: [], lessons: [] }; units.push(curUnit); }
          curUnit.lessons.push(l);
        }
      } else if (isUnit) curUnit = l;
      l.refs.push({ path: p, page: t.page, sol: t.sol });
    }
  }
  return { units, byKey };
}
/* bài (lesson) chứa một mục ghi chú / bài tập */
function lessonKeyOf(o) {
  let cur = null;
  for (const e of tocKeyed(o.path)) { if (e.t.page <= o.page) cur = e; else break; }
  return cur && !cur.t.extra ? cur.key : '_none';
}
function exLevel(x) {
  if (x._skill) return x.level;
  if (x.status === 'dat') return (x.hintsUsed || 0) === 0 && (x.attempts || 1) <= 1 ? 3 : 2;
  if (x.status === 'danop' || x.status === 'lamlai') return 1;
  return 0;
}
function mastery(exs) {
  if (!exs.length) return { pct: 0, counts: [0, 0, 0, 0], n: 0 };
  const counts = [0, 0, 0, 0];
  exs.forEach(x => counts[exLevel(x)]++);
  const pct = Math.round(exs.reduce((s, x) => s + exLevel(x), 0) / (3 * exs.length) * 100);
  return { pct, counts, n: exs.length };
}
function mbarHTML(m) {
  if (!m.n) return '<div class="mbar"></div>';
  return `<div class="mbar">${[3, 2, 1].map(i => m.counts[i] ? `<i style="width:${m.counts[i] / m.n * 100}%;background:${LEVELS[i].color}"></i>` : '').join('')}</div>`;
}
const sqHTML = x => x._skill
  ? `<span class="sq btn-sq sk" style="--c:${LEVELS[x.level].color}" title="⚡ ${esc(x.title)} – ${LEVELS[x.level].name}" data-practice="${x.id}"></span>`
  : `<span class="sq btn-sq" style="--c:${LEVELS[exLevel(x)].color}" title="${esc(x.title)} – ${LEVELS[exLevel(x)].name}" data-ex="${x.id}"></span>`;
const legendHTML = () => `<div class="legend">${LEVELS.map(l => `<span><i class="sq" style="--c:${l.color}"></i>${l.name}</span>`).join('')}</div>`;

/* ---------------- chế độ gia sư ---------------- */
function isTutor() { try { return sessionStorage.getItem('nhim-tutor') === '1'; } catch { return false; } }
function setTutor(on) {
  try { on ? sessionStorage.setItem('nhim-tutor', '1') : sessionStorage.removeItem('nhim-tutor'); } catch { /* */ }
  document.body.classList.toggle('tutor', on);
}

/* ---------------- hộp thoại ---------------- */
function modal(title, html, opt = {}) {
  const d = $('#modal');
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = html;
  const sv = $('#modalSave');
  sv.textContent = opt.saveText || 'Lưu';
  sv.hidden = !opt.onSave || !!opt.hideSave;
  $('#modalCancel').textContent = opt.onSave && !opt.hideSave ? 'Hủy' : 'Đóng';
  d.classList.toggle('wide', !!opt.wide);
  const ex = $('#modalExtra');
  ex.innerHTML = '';
  (opt.extra || []).forEach(b => {
    const btn = document.createElement('button');
    btn.className = 'btn sm ' + (b.cls || 'ghost');
    btn.textContent = b.text;
    btn.onclick = async () => { if (await b.onClick()) d.close(); };
    ex.appendChild(btn);
  });
  d._onSave = opt.onSave;
  if (!d.open) d.showModal();
  $('#modalBody').scrollTop = 0;
}
$('#modalSave').onclick = async () => {
  const d = $('#modal'), btn = $('#modalSave');
  btn.disabled = true;
  try { if (d._onSave && (await d._onSave()) === false) return; d.close(); } finally { btn.disabled = false; }
};
$('#modalCancel').onclick = () => $('#modal').close();
$('#modalX').onclick = () => $('#modal').close();

/* lưu ảnh đoạn cắt thành file trong _du-lieu/anh */
async function persistClip(o) {
  if (!o._dataUrl) return;
  if (SERVER) {
    try {
      const r = await fetch('/api/clip', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: uid(), dataUrl: o._dataUrl }) });
      const j = await r.json();
      if (j.src) { o.img = j.src; delete o._dataUrl; return; }
    } catch { /* lưu kèm dữ liệu */ }
  }
  o.img = o._dataUrl; delete o._dataUrl;
}
function refreshAfterChange() {
  const v = currentView();
  if (v === 'doc') { renderSide(); renderMarks(); } else VIEWS[v]?.();
}
function openItem(t, o) { if (t === 'note') editNote(o); else if (t === 'ex') openExercise(o.id); else editCard(o); }
const kindOptions = sel => Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${v.icon} ${v.name}</option>`).join('');

/* ---------------- GHI CHÚ ---------------- */
function editNote(src) {
  const isNew = !src.id, tutor = isTutor();
  const n = Object.assign({ kind: 'ghinho', quote: '', text: '', reply: '' }, src);
  modal(isNew ? '📝 Ghi chú mới' : '📝 Ghi chú', `
    <div>${citeHTML(n.path, n.page)}</div>
    ${clipHTML(n)}
    <label>Loại ghi chú <select id="fKind">${kindOptions(n.kind)}</select></label>
    <label>Chép lại câu trong sách <small>(không bắt buộc nếu đã cắt ảnh)</small><textarea id="fQuote" rows="2">${esc(n.quote)}</textarea></label>
    <label>Em hiểu là… <small>— viết lại bằng lời của em, nhớ lâu hơn chép nguyên văn</small><textarea id="fText" rows="4">${esc(n.text)}</textarea></label>
    ${tutor ? `<div class="tutor-box"><b>👩‍🏫 Gia sư trả lời / bổ sung</b><textarea id="fReply" rows="3" style="width:100%">${esc(n.reply)}</textarea></div>`
      : (n.reply ? `<div class="reply">👩‍🏫 ${esc(n.reply)}</div>` : '')}
    ${isNew ? '<label class="check"><input type="checkbox" id="fMakeCard"> Tạo luôn thẻ nhớ để ôn lại</label>' : ''}
  `, {
    async onSave() {
      n.kind = $('#fKind').value; n.quote = $('#fQuote').value.trim(); n.text = $('#fText').value.trim();
      if (tutor) n.reply = $('#fReply').value.trim();
      if (!n.quote && !n.text && !n.img && !n._dataUrl) { toast('Em hãy viết vài chữ cho ghi chú nhé'); return false; }
      const makeCard = isNew && $('#fMakeCard')?.checked;
      await persistClip(n);
      n.updated = Date.now();
      if (isNew) { n.id = uid(); n.created = Date.now(); DB.notes.push(n); logAct(); addXP(5); }
      else Object.assign(DB.notes.find(x => x.id === n.id), n);
      save(); refreshAfterChange(); toast('Đã lưu ghi chú');
      if (makeCard) setTimeout(() => editCard({ path: n.path, page: n.page, region: n.region, img: n.img, back: [n.quote, n.text].filter(Boolean).join('\n'), noteId: n.id }), 60);
    },
    extra: isNew ? [] : [
      { text: '🃏 Tạo thẻ nhớ', onClick: () => { setTimeout(() => editCard({ path: n.path, page: n.page, region: n.region, img: n.img, back: [n.quote, n.text].filter(Boolean).join('\n'), noteId: n.id }), 60); return true; } },
      { text: '🗑️ Xóa', cls: 'ghost danger', onClick: () => { if (!confirm('Xóa ghi chú này?')) return false; DB.deleted[n.id] = Date.now(); DB.notes = DB.notes.filter(x => x.id !== n.id); save(); refreshAfterChange(); return true; } },
    ],
  });
}

/* ---------------- THẺ NHỚ ---------------- */
function editCard(src) {
  const isNew = !src.id;
  const c = Object.assign({ front: '', back: '', box: 1, due: today(), imgSide: 'back' }, src);
  const hasImg = c.img || c._dataUrl;
  modal(isNew ? '🃏 Thẻ nhớ mới' : '🃏 Thẻ nhớ', `
    <div>${citeHTML(c.path, c.page)}</div>
    <label>Mặt trước – câu hỏi <small>(VD: "Số hữu tỉ là gì?", "Nêu tính chất…")</small><textarea id="fFront" rows="3">${esc(c.front)}</textarea></label>
    <label>Mặt sau – đáp án<textarea id="fBack" rows="3">${esc(c.back)}</textarea></label>
    ${hasImg ? `${clipHTML(c)}<label>Ảnh đoạn cắt hiện ở
      <select id="fImgSide"><option value="back" ${c.imgSide === 'back' ? 'selected' : ''}>Mặt sau (đáp án)</option><option value="front" ${c.imgSide === 'front' ? 'selected' : ''}>Mặt trước (câu hỏi)</option></select></label>` : ''}
    ${isNew ? '' : `<p class="muted">Hộp ${c.box}/6 · ôn lại ngày ${fmtDate(c.due)}</p>`}
  `, {
    async onSave() {
      c.front = $('#fFront').value.trim(); c.back = $('#fBack').value.trim();
      if (hasImg) c.imgSide = $('#fImgSide').value;
      const frontOk = c.front || (hasImg && c.imgSide === 'front');
      const backOk = c.back || (hasImg && c.imgSide === 'back');
      if (!frontOk || !backOk) { toast('Thẻ cần có cả câu hỏi và đáp án'); return false; }
      await persistClip(c);
      c.updated = Date.now();
      if (isNew) { c.id = uid(); c.created = Date.now(); DB.cards.push(c); logAct(); }
      else Object.assign(DB.cards.find(x => x.id === c.id), c);
      save(); refreshAfterChange(); toast('Đã lưu thẻ nhớ');
    },
    extra: isNew ? [] : [{ text: '🗑️ Xóa', cls: 'ghost danger', onClick: () => { if (!confirm('Xóa thẻ này?')) return false; DB.deleted[c.id] = Date.now(); DB.cards = DB.cards.filter(x => x.id !== c.id); save(); refreshAfterChange(); return true; } }],
  });
}

/* ---------------- BÀI TẬP ---------------- */
const hintsOf = x => (x.hints && x.hints.length ? x.hints : (x.hint ? [x.hint] : []));
const stBadge = s => `<span class="badge ${EX_ST[s]?.cls || 'gray'}">${EX_ST[s]?.name || s}</span>`;
function dueHTML(x) {
  if (!x.dueDate || x.status === 'dat' || x.status === 'danop') return '';
  const late = x.dueDate < today();
  return `<span class="due ${late ? 'late' : ''}">${late ? '⏰ Quá hạn' : '📅 Hạn'} ${fmtDate(x.dueDate)}</span>`;
}
function tutorExFields(x) {
  return `<div class="tutor-box"><b>👩‍🏫 Phần của gia sư</b> <small class="muted">(học sinh chỉ thấy gợi ý khi bấm, lời giải sau khi nộp)</small>
    <label>Gợi ý từng bước <small>— mỗi dòng là một gợi ý, mở dần từng cái</small><textarea id="fHints" rows="3">${esc(hintsOf(x).join('\n'))}</textarea></label>
    <label>Lời giải / đáp án<textarea id="fSol" rows="4">${esc(x.solution)}</textarea></label>
    <div class="row"><label>Hạn nộp <small>(giao bài)</small><input id="fDue" type="date" value="${esc(x.dueDate || '')}"></label></div></div>`;
}
function readTutorExFields(x) {
  x.hints = $('#fHints').value.split('\n').map(s => s.trim()).filter(Boolean);
  delete x.hint;
  x.solution = $('#fSol').value.trim();
  x.dueDate = $('#fDue').value || '';
}
function editExercise(src) {
  const isNew = !src.id, tutor = isTutor();
  const x = Object.assign({ title: '', question: '', hints: [], solution: '', status: 'moi', answer: '', comment: '', dueDate: '' }, src);
  modal(isNew ? '✏️ Thêm bài tập' : '✏️ Sửa đề bài', `
    <div>${citeHTML(x.path, x.page)}</div>${clipHTML(x)}
    <label>Tên bài <small>(VD: Bài 1.5, Luyện tập 2, Câu 3)</small><input id="fTitle" value="${esc(x.title)}"></label>
    <label>Đề bài <small>(có thể để trống khi đã cắt ảnh đề)</small><textarea id="fQ" rows="3">${esc(x.question)}</textarea></label>
    ${tutor ? tutorExFields(x) : ''}
  `, {
    saveText: isNew ? 'Thêm bài' : 'Lưu',
    async onSave() {
      x.title = $('#fTitle').value.trim() || `Bài tập ${pageLabel(x.path, x.page)}`;
      x.question = $('#fQ').value.trim();
      if (!x.question && !x.img && !x._dataUrl) { toast('Hãy cắt ảnh đề bài hoặc gõ đề bài'); return false; }
      if (tutor) readTutorExFields(x);
      await persistClip(x);
      x.updated = Date.now();
      if (isNew) { x.id = uid(); x.created = Date.now(); x.by = tutor ? 'tutor' : 'student'; DB.exercises.push(x); logAct(); }
      else Object.assign(DB.exercises.find(e => e.id === x.id), x);
      save(); refreshAfterChange(); toast(isNew ? 'Đã thêm bài tập' : 'Đã lưu');
      if (isNew && !tutor) setTimeout(() => openExercise(x.id), 60);
    },
    extra: isNew ? [] : [{ text: '🗑️ Xóa bài', cls: 'ghost danger', onClick: () => { if (!confirm('Xóa bài tập này?')) return false; DB.deleted[x.id] = Date.now(); DB.exercises = DB.exercises.filter(e => e.id !== x.id); save(); refreshAfterChange(); return true; } }],
  });
}
function openExercise(id) {
  const x = DB.exercises.find(e => e.id === id);
  if (!x) return;
  const tutor = isTutor(), submitted = !!x.submittedAt, locked = x.status === 'dat' && !tutor;
  const hints = hintsOf(x), shown = tutor ? hints.length : Math.min(x.hintsShown || 0, hints.length);
  const lv = exLevel(x);
  const solPage = tocEntryAt(x.path, x.page)?.sol;
  const bookSol = !solPage ? '' : (submitted || tutor
    ? `<p><a href="#" class="cite" data-open="${esc(x.path)}" data-page="${solPage}">📗 Lời giải – hướng dẫn trong sách: ${pageLabel(x.path, solPage)}</a></p>`
    : '<p class="muted">🔒 Sách có phần lời giải cho bài này – sẽ mở sau khi em nộp bài.</p>');
  modal('✏️ ' + x.title, `
    <div class="row" style="align-items:center"><div>${citeHTML(x.path, x.page)}</div>
      <div style="flex:0;white-space:nowrap">${dueHTML(x)} ${stBadge(x.status)} <span class="sq" style="--c:${LEVELS[lv].color}" title="${LEVELS[lv].name}"></span></div></div>
    ${clipHTML(x)}
    ${x.question ? `<div class="ex-q">${esc(x.question)}</div>` : ''}
    ${hints.length ? `<ol class="hints">${hints.slice(0, shown).map((h, i) => `<li><b>Gợi ý ${i + 1}:</b> ${esc(h)}</li>`).join('')}</ol>
      ${shown < hints.length ? `<button class="btn sm" id="btnHint">💡 Xem gợi ý ${shown + 1}/${hints.length}</button> <small class="muted">Tự làm được không cần gợi ý sẽ đạt mức <b>Thành thạo</b>.</small>` : ''}` : ''}
    <label>Bài làm của em <textarea id="fAns" rows="7" ${locked ? 'readonly' : ''} placeholder="Trình bày lời giải từng bước…">${esc(x.answer)}</textarea></label>
    ${x.comment ? `<div class="comment">👩‍🏫 <b>Nhận xét:</b> ${esc(x.comment)}</div>` : ''}
    ${x.solution ? (submitted || tutor ? `<details class="sol"><summary>📗 Xem lời giải</summary><div>${esc(x.solution)}</div></details>`
      : '<p class="muted">🔒 Lời giải sẽ mở sau khi em nộp bài.</p>') : ''}
    ${bookSol}
    ${tutor ? `<div class="tutor-box"><b>👩‍🏫 Chấm bài</b>
      <div class="row"><label>Kết quả<select id="fSt">${Object.entries(EX_ST).map(([k, v]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
      <label>Số lần nộp<input value="${x.attempts || 0}" disabled></label><label>Gợi ý đã xem<input value="${x.hintsUsed || 0}" disabled></label></div>
      <label>Nhận xét cho em<textarea id="fCmt" rows="2">${esc(x.comment)}</textarea></label></div>${tutorExFields(x)}` : ''}
  `, {
    wide: true, hideSave: locked, saveText: tutor ? 'Lưu' : '📤 Nộp bài',
    async onSave() {
      const ans = $('#fAns').value.trim();
      if (tutor) {
        x.answer = ans;
        const st = $('#fSt').value;
        if (st !== x.status && (st === 'dat' || st === 'lamlai')) x.gradedAt = Date.now();
        x.status = st; x.comment = $('#fCmt').value.trim();
        readTutorExFields(x);
      } else {
        if (!ans) { toast('Em hãy viết bài làm trước khi nộp nhé'); return false; }
        x.answer = ans; x.status = 'danop'; x.submittedAt = Date.now(); x.attempts = (x.attempts || 0) + 1;
        logAct(); addXP(15); toast('Đã nộp bài 🎉 +15 ⚡ Chờ thầy/cô chấm nhé');
      }
      x.updated = Date.now(); save(); refreshAfterChange();
    },
    extra: [
      !tutor && !locked ? { text: '💾 Lưu nháp', onClick: () => { x.answer = $('#fAns').value; save(); toast('Đã lưu nháp'); return true; } } : null,
      { text: '⚙️ Sửa đề', onClick: () => { setTimeout(() => editExercise(x), 60); return true; } },
    ].filter(Boolean),
  });
  const hb = $('#btnHint');
  if (hb) hb.onclick = () => {
    x.answer = $('#fAns').value;
    x.hintsShown = shown + 1; x.hintsUsed = Math.max(x.hintsUsed || 0, x.hintsShown);
    save(); openExercise(id);
  };
}

/* =====================================================================
   TRÌNH ĐỌC SÁCH (PDF.js)
   ===================================================================== */
/* máy cảm ứng (điện thoại, máy tính bảng): ngón tay dùng để cuộn / vuốt trang, chỉ cắt đoạn khi bấm ✂️ */
const TOUCH = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
const R = { path: null, pdf: null, page: 1, total: 0, scale: 1, fit: true, task: null, crop: false, noText: true, pending: null, loadP: null };
if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
const bookUrl = p => '/' + p.split('/').map(encodeURIComponent).join('/');

async function openBook(p, page) {
  if (!p) return;
  if (!fileExists(p)) { toast(PHONE ? 'Sách này chưa có trên điện thoại – vào 📚 Sách để thêm file PDF' : 'Không thấy file sách này trong thư mục Nhim'); return; }
  if (location.hash !== '#/doc') location.hash = '#/doc';
  const ok = await ensureLoaded(p);
  if (ok && R.path === p) goPage(page || book(p).lastPage || 1);
}
function ensureLoaded(p) {
  if (R.path === p && R.pdf) return Promise.resolve(true);
  if (R.path === p && R.loadP) return R.loadP;
  R.loadP = loadPdf(p);
  return R.loadP;
}
async function loadPdf(p) {
  if (R.pdf) { try { R.pdf.destroy(); } catch { /* */ } }
  R.path = p; R.pdf = null; R.total = 0;
  $('#pageWrap').hidden = true;
  const st = $('#pdfStatus');
  st.hidden = false; st.textContent = '⏳ Đang mở ' + bookTitle(p) + '…';
  renderBookSelect(); renderToc(); renderSide();
  try {
    const task = pdfjsLib.getDocument(PHONE ? { data: await phoneBookData(p) } : { url: bookUrl(p), disableRange: true });
    task.onProgress = pr => { if (pr.total && R.path === p) st.textContent = `⏳ Đang mở ${bookTitle(p)}… ${Math.round(pr.loaded / pr.total * 100)}%`; };
    const pdf = await task.promise;
    if (R.path !== p) { pdf.destroy(); return false; }
    R.pdf = pdf; R.total = pdf.numPages;
    st.hidden = true; $('#pageWrap').hidden = false;
    $('#pgTotal').textContent = R.total;
    await autoToc(p, pdf);
    renderToc();
    return true;
  } catch (e) {
    if (R.path === p) st.textContent = '❌ Không mở được sách: ' + (e.message || e);
    return false;
  } finally { if (R.path === p) R.loadP = null; }
}
async function autoToc(p, pdf) {
  const b = book(p);
  if (b.tocChecked) return;
  b.tocChecked = true;
  try {
    const outline = await pdf.getOutline();
    if (!outline || !outline.length) { save(); return; }
    const out = [];
    const walk = async (items, depth) => {
      for (const it of items) {
        try {
          let dest = typeof it.dest === 'string' ? await pdf.getDestination(it.dest) : it.dest;
          if (Array.isArray(dest)) {
            const ref = dest[0];
            const idx = typeof ref === 'object' ? await pdf.getPageIndex(ref) : ref;
            out.push({ title: it.title.trim(), page: idx + 1, depth: Math.min(depth, 3), auto: true });
          }
        } catch { /* bỏ mục lỗi */ }
        if (it.items?.length) await walk(it.items, depth + 1);
      }
    };
    await walk(outline, 0);
    if (out.length) b.toc = [...(b.toc || []).filter(t => !t.auto), ...out];
  } catch { /* không có mục lục */ }
  save();
}
function goPage(n) {
  if (!R.pdf) return;
  n = Math.max(1, Math.min(R.total, Math.round(n) || 1));
  R.page = n;
  book(R.path).lastPage = n;
  DB.last = { path: R.path, page: n };
  save();
  $('#pgInput').value = n;
  updatePrinted();
  hidePop();
  renderPage(); renderSide(); highlightToc();
  $('#viewer').scrollTop = 0;
}
function updatePrinted() {
  const b = book(R.path), el = $('#pgPrinted');
  el.innerHTML = b.pageOffset
    ? `(<a href="#" id="setPrinted" title="Sửa cách đánh số trang">${pageLabel(R.path, R.page)}</a>)`
    : '(<a href="#" id="setPrinted" title="Cho app biết số trang in trên sách">đặt số trang in</a>)';
  $('#setPrinted').onclick = e => { e.preventDefault(); askPrinted(); };
}
function askPrinted() {
  modal('🔢 Số trang in trên sách', `
    <p>Em đang xem <b>trang PDF ${R.page}</b>. Nhìn góc dưới trang sách: số trang in trên đó là mấy?</p>
    <label>Số trang in trên trang này<input id="fPrinted" type="number" value="${printedPage(R.path, R.page)}"></label>
    <p class="muted">App sẽ tự tính cho các trang còn lại để trích dẫn ghi đúng "tr. …" như trong sách.</p>`, {
    onSave() {
      const v = parseInt($('#fPrinted').value, 10);
      if (Number.isNaN(v)) return false;
      book(R.path).pageOffset = R.page - v;
      save(); updatePrinted(); renderSide(); renderToc();
    },
  });
}
let renderSeq = 0;
async function renderPage() {
  if (!R.pdf) return;
  const seq = ++renderSeq, n = R.page;
  const page = await R.pdf.getPage(n);
  if (seq !== renderSeq) return;
  const viewer = $('#viewer');
  const base = page.getViewport({ scale: 1 });
  if (R.fit) {
    const w = viewer.clientWidth > 200 ? viewer.clientWidth - 34 : 900;
    R.scale = Math.max(0.4, Math.min(2.4, w / base.width));
  }
  const vp = page.getViewport({ scale: R.scale });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = $('#pdfCanvas'), wrap = $('#pageWrap');
  if (R.task) { try { R.task.cancel(); } catch { /* */ } }
  // vẽ vào canvas tạm rồi chép sang để không nhấp nháy
  const tmp = document.createElement('canvas');
  tmp.width = Math.floor(vp.width * dpr); tmp.height = Math.floor(vp.height * dpr);
  R.task = page.render({ canvasContext: tmp.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null });
  try { await R.task.promise; } catch (e) { if (e?.name === 'RenderingCancelledException') return; throw e; }
  if (seq !== renderSeq) return;
  canvas.width = tmp.width; canvas.height = tmp.height;
  canvas.getContext('2d').drawImage(tmp, 0, 0);
  canvas.style.width = vp.width + 'px'; canvas.style.height = vp.height + 'px';
  wrap.style.width = vp.width + 'px'; wrap.style.height = vp.height + 'px';
  renderMarks();
  // lớp chữ (chỉ có ở sách PDF dạng chữ, sách scan không có)
  const tl = $('#textLayer');
  tl.innerHTML = '';
  const tc = await page.getTextContent();
  if (seq !== renderSeq) return;
  R.noText = !tc.items.some(i => i.str && i.str.trim());
  $('#scanHint').hidden = !R.noText;
  if (R.noText && !TOUCH) setCrop(true);
  else {
    tl.style.setProperty('--scale-factor', vp.scale);
    pdfjsLib.renderTextLayer({ textContentSource: tc, container: tl, viewport: vp, textDivs: [] });
  }
}
function setCrop(on) { R.crop = on; $('#cropLayer').hidden = !on; $('#cropBtn').classList.toggle('on', on); }
function cropDataUrl(g) {
  const c = $('#pdfCanvas');
  const sx = g.x * c.width, sy = g.y * c.height, sw = g.w * c.width, sh = g.h * c.height;
  const k = Math.min(1, 1400 / sw);
  const o = document.createElement('canvas');
  o.width = Math.max(1, Math.round(sw * k)); o.height = Math.max(1, Math.round(sh * k));
  const ctx = o.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, o.width, o.height);
  ctx.drawImage(c, sx, sy, sw, sh, 0, 0, o.width, o.height);
  return o.toDataURL('image/jpeg', 0.88);
}
function showPop(x, y) {
  const pop = $('#selPop');
  pop.hidden = false;
  const w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2)) + 'px';
  pop.style.top = Math.max(8, Math.min(window.innerHeight - h - 8, y + 14)) + 'px';
}
function hidePop() { $('#selPop').hidden = true; $('#cropBox').hidden = true; }

function itemsOfBook(p) {
  return {
    notes: DB.notes.filter(n => n.path === p),
    exs: DB.exercises.filter(x => x.path === p),
    cards: DB.cards.filter(c => c.path === p),
  };
}
function renderMarks() {
  const ml = $('#markLayer');
  if (!R.pdf) { ml.innerHTML = ''; return; }
  const { notes, exs, cards } = itemsOfBook(R.path);
  const items = [
    ...notes.map(o => ({ t: 'note', o, icon: KINDS[o.kind]?.icon || '📝', color: KINDS[o.kind]?.color })),
    ...exs.map(o => ({ t: 'ex', o, icon: '✏️', color: o.status === 'dat' ? '#16a34a' : '#ea580c' })),
    ...cards.map(o => ({ t: 'card', o, icon: '🃏', color: '#0891b2' })),
  ].filter(i => i.o.page === R.page && i.o.region);
  ml.innerHTML = items.map((i, k) => {
    const g = i.o.region;
    return `<div class="mark" style="--c:${i.color};left:${g.x * 100}%;top:${g.y * 100}%;width:${g.w * 100}%;height:${g.h * 100}%"><span data-mk="${k}" title="Mở">${i.icon}</span></div>`;
  }).join('');
  $$('[data-mk]', ml).forEach(el => (el.onclick = () => { const i = items[+el.dataset.mk]; openItem(i.t, i.o); }));
}
function itemCard(t, o, compact) {
  if (t === 'note') {
    const k = KINDS[o.kind] || KINDS.ghinho;
    if (compact) return `<div class="item-card compact" style="--c:${k.color}" data-item="note:${o.id}"><span class="p">${pageLabel(o.path, o.page)}</span> ${k.icon} ${esc((o.text || o.quote || k.name).slice(0, 60))}</div>`;
    return `<div class="item-card" style="--c:${k.color}" data-item="note:${o.id}"><div class="k">${k.icon} ${k.name}</div>
      ${o.img ? `<img class="clip" src="${esc(o.img)}" alt="">` : ''}${o.quote ? `<div class="q">“${esc(o.quote)}”</div>` : ''}
      ${o.text ? `<div class="t">${esc(o.text)}</div>` : ''}${o.reply ? `<div class="reply">👩‍🏫 ${esc(o.reply)}</div>` : ''}</div>`;
  }
  if (t === 'ex') {
    const c = LEVELS[exLevel(o)].color;
    if (compact) return `<div class="item-card compact" style="--c:${c}" data-item="ex:${o.id}"><span class="p">${pageLabel(o.path, o.page)}</span> ✏️ ${esc(o.title)} ${stBadge(o.status)}</div>`;
    return `<div class="item-card" style="--c:${c}" data-item="ex:${o.id}"><div class="k">✏️ ${esc(o.title)} ${stBadge(o.status)} ${dueHTML(o)}</div>
      ${o.img ? `<img class="clip" src="${esc(o.img)}" alt="">` : ''}${o.question ? `<div class="q">${esc(o.question)}</div>` : ''}</div>`;
  }
  if (compact) return `<div class="item-card compact" style="--c:#0891b2" data-item="card:${o.id}"><span class="p">${pageLabel(o.path, o.page)}</span> 🃏 ${esc((o.front || 'Thẻ nhớ').slice(0, 60))}</div>`;
  return `<div class="item-card" style="--c:#0891b2" data-item="card:${o.id}"><div class="k">🃏 Thẻ nhớ · hộp ${o.box}</div><div class="t">${esc(o.front || '(ảnh)')}</div></div>`;
}
function renderSide() {
  const el = $('#rSide');
  if (!R.path) { el.innerHTML = '<p class="muted">Chọn sách ở ô phía trên bên trái, hoặc vào <a href="#/mon">Môn học</a>.</p>'; return; }
  const p = R.path, pg = R.page;
  const { notes, exs, cards } = itemsOfBook(p);
  const on = a => a.filter(o => o.page === pg), off = a => a.filter(o => o.page !== pg);
  const here = [...on(exs).map(o => itemCard('ex', o)), ...on(notes).map(o => itemCard('note', o)), ...on(cards).map(o => itemCard('card', o))].join('');
  const rest = [...off(exs).map(o => ['ex', o]), ...off(notes).map(o => ['note', o]), ...off(cards).map(o => ['card', o])]
    .sort((a, b) => a[1].page - b[1].page).map(([t, o]) => itemCard(t, o, true)).join('');
  el.innerHTML = `
    <div class="side-actions">
      <button class="btn" id="sNote" title="Ghi chú cho trang này">📝 Ghi chú</button>
      <button class="btn" id="sEx" title="Thêm bài tập ở trang này">✏️ Bài tập</button>
      <button class="btn" id="sCard" title="Tạo thẻ nhớ">🃏 Thẻ nhớ</button>
    </div>
    <p class="side-tip">💡 Nhanh hơn: ${R.noText ? (TOUCH ? 'bấm <b>✂️ Cắt đoạn</b> rồi <b>kéo ngón tay khoanh vùng</b> trên trang' : '<b>kéo chuột khoanh vùng</b> trên trang') : 'bôi đen chữ, hoặc bấm ✂️ để khoanh vùng'} → chọn Ghi chú / Bài tập / Thẻ nhớ. Ảnh đoạn đó sẽ thành trích dẫn.</p>
    <h4>Trang này · ${pageLabel(p, pg)}</h4>
    ${here || '<p class="muted" style="font-size:13.5px">Chưa có gì ở trang này.</p>'}
    <h4>Cả cuốn · ${exs.length} bài tập · ${notes.length} ghi chú · ${cards.length} thẻ</h4>
    ${rest || '<p class="muted" style="font-size:13.5px">—</p>'}`;
  $('#sNote').onclick = () => editNote({ path: p, page: pg });
  $('#sEx').onclick = () => editExercise({ path: p, page: pg });
  $('#sCard').onclick = () => editCard({ path: p, page: pg });
}
function renderBookSelect() {
  const sel = $('#bookSelect');
  const groups = subjectsWithFiles().map(s => `<optgroup label="${esc(s.icon + ' ' + s.name)}">${sortedBooks(s.id).map(p => `<option value="${esc(p)}" ${p === R.path ? 'selected' : ''}>${esc(bookTitle(p))}</option>`).join('')}</optgroup>`).join('');
  sel.innerHTML = (R.path ? '' : '<option value="">— Chọn sách —</option>') + groups;
}
function renderToc() {
  const el = $('#tocList');
  if (!R.path) { el.innerHTML = ''; return; }
  const toc = tocOf(R.path);
  if (!toc.length) {
    el.innerHTML = `<p class="muted" style="font-size:13px">Sách chưa có mục lục. Mở tới trang đầu mỗi chương / bài rồi bấm <b>＋ Thêm mục</b>. Ghi chú và bài tập sẽ tự xếp vào đúng bài ở trang <a href="#/mon">Môn học</a>.</p>`;
    return;
  }
  el.innerHTML = toc.map((t, i) => `<button class="item d${t.depth || 0}${t.extra ? ' x' : ''}" data-toc="${i}"><span>${esc(t.title)}</span><span class="pg">${t.page}</span><span class="del" data-del="${i}" title="Xóa mục">✕</span></button>`).join('');
  $$('[data-toc]', el).forEach(b => (b.onclick = e => {
    const i = +b.dataset.toc;
    if (e.target.closest('[data-del]')) {
      if (!confirm(`Xóa mục "${toc[i].title}"?`)) return;
      book(R.path).toc = book(R.path).toc.filter(t => t !== toc[i]);
      save(); renderToc(); renderSide(); return;
    }
    goPage(toc[i].page);
    if (window.innerWidth <= 1100) $('#v-doc').classList.remove('show-left'); // điện thoại: đóng mục lục để thấy trang
  }));
  highlightToc();
}
function highlightToc() {
  if (!R.path) return;
  const toc = tocOf(R.path), cur = tocEntryAt(R.path, R.page);
  $$('#tocList [data-toc]').forEach(b => b.classList.toggle('cur', toc[+b.dataset.toc] === cur));
  const c = $('#tocList .cur');
  if (c) c.scrollIntoView({ block: 'nearest' });
}
function addTocEntry() {
  if (!R.pdf) return;
  modal('＋ Thêm mục lục', `
    <p class="muted">Mục bắt đầu ở <b>trang PDF ${R.page}</b> (${pageLabel(R.path, R.page)}).</p>
    <label>Tên mục <small>(VD: "Chương I. Số hữu tỉ" hoặc "Bài 1. Tập hợp các số hữu tỉ")</small><input id="fTocT"></label>
    <label>Cấp<select id="fTocD"><option value="0">Chương / Chủ đề / Unit (cấp lớn)</option><option value="1" selected>Bài (cấp nhỏ, nằm trong chương)</option></select></label>
    <p class="muted">Sách không chia chương (VD Ngữ văn: Bài 1, Bài 2…) thì chọn cấp lớn cho mỗi bài.</p>`, {
    onSave() {
      const title = $('#fTocT').value.trim();
      if (!title) { toast('Nhập tên mục'); return false; }
      (book(R.path).toc ||= []).push({ title, page: R.page, depth: +$('#fTocD').value });
      save(); renderToc(); renderSide();
    },
  });
  setTimeout(() => $('#fTocT')?.focus(), 50);
}
function initReader() {
  $('#bookSelect').onchange = e => e.target.value && openBook(e.target.value);
  $('#pgPrev').onclick = () => goPage(R.page - 1);
  $('#pgNext').onclick = () => goPage(R.page + 1);
  // điện thoại: vuốt ngang để lật trang (khi trang vừa khung, không đang cắt đoạn)
  let swp = null;
  $('#viewer').addEventListener('touchstart', e => { swp = !R.crop && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null; }, { passive: true });
  $('#viewer').addEventListener('touchend', e => {
    if (!swp || !R.pdf) return;
    const t = e.changedTouches[0], dx = t.clientX - swp.x, dy = t.clientY - swp.y, v = $('#viewer');
    const canScrollX = v.scrollWidth > v.clientWidth + 4;
    if (!canScrollX && Math.abs(dx) > 60 && Math.abs(dy) < 50 && Date.now() - swp.t < 700) goPage(R.page + (dx < 0 ? 1 : -1));
    swp = null;
  });
  $('#pgInput').onchange = e => goPage(+e.target.value);
  $('#zoomIn').onclick = () => { R.fit = false; R.scale = Math.min(4, R.scale * 1.15); renderPage(); };
  $('#zoomOut').onclick = () => { R.fit = false; R.scale = Math.max(0.3, R.scale / 1.15); renderPage(); };
  $('#zoomFit').onclick = () => { R.fit = true; renderPage(); };
  $('#cropBtn').onclick = () => setCrop(!R.crop);
  $('#tocAdd').onclick = addTocEntry;
  $('#toggleLeft').onclick = () => {
    const v = $('#v-doc');
    if (window.innerWidth > 1100) v.classList.toggle('no-left'); else v.classList.toggle('show-left');
  };
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (R.fit && currentView() === 'doc') renderPage(); }, 200); });

  // khoanh vùng (cắt đoạn)
  const layer = $('#cropLayer'), box = $('#cropBox');
  let st = null;
  layer.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    $('#selPop').hidden = true;
    const r = layer.getBoundingClientRect();
    st = { x: e.clientX - r.left, y: e.clientY - r.top, r, cur: null };
    Object.assign(box.style, { left: st.x + 'px', top: st.y + 'px', width: '0px', height: '0px' });
    box.hidden = false;
    try { layer.setPointerCapture(e.pointerId); } catch { /* */ }
  });
  layer.addEventListener('pointermove', e => {
    if (!st) return;
    const x = Math.max(0, Math.min(st.r.width, e.clientX - st.r.left));
    const y = Math.max(0, Math.min(st.r.height, e.clientY - st.r.top));
    st.cur = { l: Math.min(x, st.x), t: Math.min(y, st.y), w: Math.abs(x - st.x), h: Math.abs(y - st.y) };
    Object.assign(box.style, { left: st.cur.l + 'px', top: st.cur.t + 'px', width: st.cur.w + 'px', height: st.cur.h + 'px' });
  });
  layer.addEventListener('pointerup', e => {
    if (!st) return;
    const c = st.cur, r = st.r;
    st = null;
    if (!c || c.w < 12 || c.h < 12) { box.hidden = true; return; }
    const region = { x: c.l / r.width, y: c.t / r.height, w: c.w / r.width, h: c.h / r.height };
    R.pending = { region, _dataUrl: cropDataUrl(region) };
    showPop(e.clientX, e.clientY);
  });
  // bôi đen chữ (sách PDF dạng chữ)
  $('#viewer').addEventListener('mouseup', e => {
    if (R.crop) return;
    setTimeout(() => {
      const t = (window.getSelection()?.toString() || '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      R.pending = { quote: t };
      showPop(e.clientX, e.clientY);
    }, 0);
  });
  document.addEventListener('mousedown', e => {
    if (!e.target.closest('#selPop') && !e.target.closest('#cropLayer')) hidePop();
  });
  $('#selPop').addEventListener('click', e => {
    const b = e.target.closest('[data-sel]');
    if (!b || !R.pending) return;
    const base = { path: R.path, page: R.page, ...R.pending };
    R.pending = null; hidePop();
    if (TOUCH) setCrop(false);
    window.getSelection()?.removeAllRanges();
    if (b.dataset.sel === 'note') editNote(base);
    else if (b.dataset.sel === 'ex') editExercise(base);
    else editCard({ ...base, back: base.quote || '' });
  });
}
function renderReaderView() {
  renderBookSelect();
  if (!R.path) {
    if (DB.last && fileExists(DB.last.path)) { openBook(DB.last.path, DB.last.page); return; }
    $('#pdfStatus').textContent = FILES.length ? 'Chọn một cuốn sách ở ô phía trên bên trái để bắt đầu học.' : PHONE ? 'Chưa có sách trên điện thoại. Vào 📚 Sách, bấm ➕ Thêm sách và chọn file PDF.' : 'Chưa có sách. Hãy chép file PDF vào thư mục Nhim.';
  }
  renderSide(); renderToc();
  if (R.pdf) renderPage();
}

/* =====================================================================
   CÁC TRANG
   ===================================================================== */
function greet() { const h = new Date().getHours(); return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'; }

/* gợi ý việc nên làm tiếp */
function nextUp() {
  const t = today();
  const byDue = DB.exercises.filter(x => (x.status === 'moi' || x.status === 'lamlai') && x.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  if (byDue.length) { const x = byDue[0]; return { ic: x.dueDate < t ? '⏰' : '📅', tx: `<b>Bài được giao:</b> ${esc(x.title)} – ${esc(bookTitle(x.path))}<br><small class="muted">Hạn ${fmtDate(x.dueDate)}</small>`, btn: `<button class="btn primary" data-ex="${x.id}">Làm bài</button>` }; }
  const redo = DB.exercises.find(x => x.status === 'lamlai');
  if (redo) return { ic: '🔁', tx: `<b>Làm lại:</b> ${esc(redo.title)} – thầy/cô đã nhận xét`, btn: `<button class="btn primary" data-ex="${redo.id}">Xem nhận xét</button>` };
  const due = DB.cards.filter(c => c.due <= t).length;
  if (due >= 5) return { ic: '🃏', tx: `<b>${due} thẻ nhớ</b> đến hạn ôn hôm nay (mất khoảng ${Math.ceil(due / 4)} phút)`, btn: '<a class="btn primary" href="#/flashcard">Ôn ngay</a>' };
  const todo = DB.exercises.find(x => x.status === 'moi');
  if (todo) return { ic: '✏️', tx: `<b>Bài chưa làm:</b> ${esc(todo.title)} – ${esc(bookTitle(todo.path))}`, btn: `<button class="btn primary" data-ex="${todo.id}">Làm bài</button>` };
  const sk = recommendSkill();
  if (sk && xpToday() < (+DB.settings.dailyGoal || 100)) return { ic: '⚡', tx: `<b>Luyện tập ${SUBJ[sk.subj].name}:</b> ${esc(sk.name)} <small class="muted">· ${sk.where} · ${LEVELS[skLevel(sk.id)].name}</small>`, btn: `<button class="btn primary" data-practice="${sk.id}">Luyện ngay</button>` };
  if (due) return { ic: '🃏', tx: `<b>${due} thẻ nhớ</b> đến hạn ôn hôm nay`, btn: '<a class="btn primary" href="#/flashcard">Ôn ngay</a>' };
  if (DB.last && fileExists(DB.last.path)) return { ic: '📖', tx: `<b>Học tiếp:</b> ${esc(bookTitle(DB.last.path))} – ${pageLabel(DB.last.path, DB.last.page)}`, btn: `<button class="btn primary" data-open="${esc(DB.last.path)}" data-page="${DB.last.page}">Mở sách</button>` };
  return null;
}

/* thanh bên chung (trang Tổng quan) */
function sideHTML(active) {
  const name = DB.settings.studentName || 'Học sinh';
  const t = today(), due = DB.cards.filter(c => c.due <= t).length;
  const todo = DB.exercises.filter(x => x.status === 'moi' || x.status === 'lamlai').length;
  return `<aside class="side">
    <div class="side-head"><div class="avatar">${DB.settings.studentName.trim() ? esc([...DB.settings.studentName.trim()][0].toUpperCase()) : '🦔'}</div>
      <div class="who">${esc(name)}</div><div class="sub">Lớp 7 · Cấp ${playerLv()} · ⚡ ${DB.xp.total || 0} điểm</div></div>
    <div class="side-sec"><small>Môn học của em</small>
      ${subjectsWithBooks().map(s => { const m = mastery([...DB.exercises.filter(x => subjOfItem(x) === s.id), ...skillItems(s.id)]); return `<a class="it" href="#/mon/${s.id}" style="--c:${s.color}"><span class="ic">${s.icon}</span>${esc(s.name)}<small>${m.n ? m.pct + '%' : ''}</small></a>`; }).join('')}
    </div>
    <div class="side-sec"><small>Luyện tập và ôn</small>
      <a class="it" href="#/onthi" style="--c:#c2410c"><span class="ic">🎓</span>Ôn thi ${esc(examCfg().name)}<small>${daysLeft() != null && daysLeft() >= 0 ? 'còn ' + daysLeft() + ' ngày' : ''}</small></a>
      <a class="it${active === 'luyen' ? ' on' : ''}" href="#/luyen" style="--c:#1865f2"><span class="ic">⚡</span>Luyện tập tự chấm</a>
      <a class="it" href="#/flashcard" style="--c:#0f6e56"><span class="ic">🃏</span>Thẻ nhớ<small>${due ? due + ' đến hạn' : ''}</small></a>
      <a class="it" href="#/baitap" style="--c:#e35c20"><span class="ic">✏️</span>Bài tập trong sách<small>${todo || ''}</small></a>
      <a class="it" href="#/ontap" style="--c:#6b3fd6"><span class="ic">📝</span>Đề cương ôn tập</a>
      <a class="it" href="#/baocao" style="--c:#0f766e"><span class="ic">📊</span>Báo cáo tuần</a>
    </div>
    ${APP_VER ? `<div class="side-sec"><small>Phiên bản ${esc(APP_VER)}</small></div>` : ''}
  </aside>`;
}
function courseCardHTML(s) {
  const its = [...DB.exercises.filter(x => subjOfItem(x) === s.id), ...skillItems(s.id)], m = mastery(its);
  const rec = SKILL_SUBJ.includes(s.id) ? recommendSkill(s.id) : null;
  const books = sortedBooks(s.id), last = DB.last && book(DB.last.path).subject === s.id ? DB.last : null;
  const main = books.find(p => book(p).type === 'SGK') || books[0];
  const nx = rec ? `<span><small>Tiếp theo</small>${esc(rec.name)} · ${rec.where}</span><button class="btn sm primary" data-practice="${rec.id}">Luyện tập</button>`
    : last ? `<span><small>Học tiếp</small>${esc(bookTitle(last.path))} · ${pageLabel(last.path, last.page)}</span><button class="btn sm" data-open="${esc(last.path)}" data-page="${last.page}">Mở sách</button>`
    : main ? `<span><small>Bắt đầu</small>${esc(bookTitle(main))}</span><button class="btn sm" data-open="${esc(main)}" data-page="${book(main).lastPage || 1}">Mở sách</button>` : '<span></span>';
  return `<div class="ccard">
    <div class="top"><div class="ic" style="--c:${s.color}22">${s.icon}</div><div><a class="nm" href="#/mon/${s.id}">${esc(s.name)} 7</a>
      <div class="pct">${m.n ? `Thành thạo ${m.pct}% · ${m.counts[3]}/${m.n} kỹ năng` : (books.length ? `${books.length} cuốn sách` : 'Học theo mục lục SGK')}</div></div></div>
    <div class="bd">${mbarHTML(m)}</div>
    <div class="nx">${nx}</div></div>`;
}
function renderHome() {
  const el = $('#v-tongquan');
  const name = DB.settings.studentName;
  const t = today();
  const ask = DB.notes.filter(n => n.kind === 'chuahieu' && !n.reply);
  const nu = nextUp();
  const all = mastery([...DB.exercises, ...allSkillItems()]);
  const goal = +DB.settings.dailyGoal || 100, xt = xpToday(), pct = Math.min(1, xt / goal);
  const C = 2 * Math.PI * 30;
  const week = [...Array(7)].map((_, i) => addDays(t, i - 6));
  const maxW = Math.max(goal, ...week.map(d => DB.xp.days[d] || 0));
  const bs = badgeStats(), got = BADGES.filter(b => b.ok(bs));
  const wd = d => ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(d + 'T00:00').getDay()];
  el.innerHTML = `<div class="layout">
    ${sideHTML('home')}
    <div>
      <div class="welcome"><div><h1>${greet()}${name ? ', ' + esc(name) : ''}!</h1>
        <div class="muted">${new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div></div></div>

      <div class="kpis">
        <div class="kpi" title="Gia sư đổi mục tiêu trong Góc gia sư"><div class="ring">
          <svg viewBox="0 0 74 74" width="74" height="74" aria-hidden="true"><circle cx="37" cy="37" r="30" fill="none" stroke="#e8eaed" stroke-width="8"/>
          <circle cx="37" cy="37" r="30" fill="none" stroke="${pct >= 1 ? '#00a60e' : '#1865f2'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 37 37)"/></svg>
          <b>${Math.round(pct * 100)}%</b></div>
          <div><div class="t">Mục tiêu hôm nay</div><div class="d">⚡ ${xt} / ${goal} điểm${pct >= 1 ? ' · Đã đạt 🎉' : ''}</div></div></div>
        <div class="kpi"><div class="big">🔥 ${calcStreak()}</div><div><div class="t">ngày học liên tiếp</div><div class="d">Kỷ lục: ${bestStreak()} ngày${nextMsText()}</div></div></div>
        <div class="kpi"><div class="big" style="color:var(--mastery)">${all.counts[3]}</div><div><div class="t">kỹ năng thành thạo</div><div class="d">trên ${all.n} · ${all.pct}% tổng</div></div></div>
      </div>

      ${syncReminderHTML()}
      ${examBannerHTML()}
      ${todayPlanHTML()}
      ${missBookHTML()}
      ${nu && !['⚡', '🃏'].includes(nu.ic) ? `<div class="up-next"><div><small>Việc nên làm tiếp</small><div class="tt">${nu.tx}</div></div>${nu.btn}</div>` : ''}

      ${ask.length ? `<h2>Câu hỏi đang chờ thầy/cô trả lời (${ask.length})</h2>${ask.slice(0, 5).map(n => itemCard('note', n)).join('')}` : ''}

      <h2>Môn học của em</h2>
      ${subjectsWithBooks().length ? `<div class="course-cards">${subjectsWithBooks().map(courseCardHTML).join('')}</div>`
        : PHONE ? `<div class="panel empty"><div class="big">📚</div>Chưa có sách trên điện thoại. Vào <a href="#/traodoi">🔄 Trao đổi</a> để thêm sách PDF.</div>`
        : `<div class="panel empty"><div class="big">📚</div>Chưa thấy sách. Chép file PDF sách giáo khoa vào thư mục <b>Nhim</b> rồi tải lại trang.</div>`}

      <div class="two-col">
        <div><h2>7 ngày qua</h2>
          <div class="panel week">${week.map(d => { const v = DB.xp.days[d] || 0; return `<div class="wcol" title="${fmtDate(d)}: ${v} điểm">
            <small>${v || ''}</small><div class="wbar${v >= goal ? ' hit' : ''}${d === t ? ' now' : ''}" style="height:${Math.max(3, v / maxW * 100)}px"></div><small class="muted">${wd(d)}</small></div>`; }).join('')}
            <div class="wgoal" style="bottom:${goal / maxW * 100 + 26}px" title="Mục tiêu ${goal} điểm"></div></div></div>
        <div><h2>Huy hiệu <small class="muted">${got.length}/${BADGES.length}</small></h2>
          <div class="panel badges">${BADGES.map(b => `<div class="bdg${b.ok(bs) ? ' on' : ''}" title="${esc(b.desc)}"><span>${b.ic}</span><small>${esc(b.name)}</small></div>`).join('')}</div></div>
      </div>

      <details class="panel tips"><summary><b>Học thế nào cho hiệu quả?</b></summary><ol>
        <li><b>Đọc bài trong SGK</b> – gặp định nghĩa, công thức quan trọng thì khoanh vùng → Ghi chú, viết lại bằng lời của em.</li>
        <li><b>Luyện tập ngay</b> – mở ⚡ Luyện tập của bài vừa học, làm tới khi lên <b>Thành thạo</b>.</li>
        <li><b>Chỗ nào chưa hiểu</b> – ghi chú loại ❓ để thầy/cô giải thích ở buổi học sau.</li>
        <li><b>Ôn mỗi ngày 5–10 phút</b> bằng Thẻ nhớ và Ôn hỗn hợp – app tự nhắc đúng lúc em sắp quên.</li>
        <li><b>Trước kiểm tra</b> – làm Kiểm tra chương và in Đề cương ôn tập.</li>
      </ol></details>
    </div>
  </div>`;
}
function subjTile(s) {
  const exs = [...DB.exercises.filter(x => subjOfItem(x) === s.id), ...skillItems(s.id)];
  const m = mastery(exs);
  const nNotes = DB.notes.filter(n => subjOfItem(n) === s.id).length;
  return `<a class="subj" href="#/mon/${s.id}" style="--c:${s.color};text-decoration:none;color:inherit">
    <div class="t">${s.icon} ${esc(s.name)}</div>
    <div class="m">${m.n ? `Thành thạo ${m.pct}%` : 'Chưa có bài tập'} · ${nNotes} ghi chú</div>
    ${mbarHTML(m)}</a>`;
}

/* ---------- MÔN HỌC (khoá học) ---------- */
function renderCourses() {
  const el = $('#v-mon');
  const sid = (location.hash.match(/^#\/mon\/(\w+)/) || [])[1];
  if (!sid || !SUBJ[sid]) {
    el.innerHTML = `<div class="wrap"><h1>🎯 Môn học</h1><p class="muted">Chọn môn để xem các chương, bài và mức thành thạo của em.</p>
      ${legendHTML()}<div class="subj-grid" style="margin-top:14px">${subjectsWithBooks().map(subjTile).join('') || '<p class="muted">Chưa có sách.</p>'}</div></div>`;
    return;
  }
  const s = SUBJ[sid];
  const { units } = courseTree(sid);
  const exs = DB.exercises.filter(x => subjOfItem(x) === sid);
  const notes = DB.notes.filter(n => subjOfItem(n) === sid);
  const cards = DB.cards.filter(c => subjOfItem(c) === sid);
  const groupBy = arr => { const m = new Map(); arr.forEach(o => { const k = itemKey(o); m.set(k, [...(m.get(k) || []), o]); }); return m; };
  const skItems = skillItems(sid, units);
  exs.push(...skItems);
  const exBy = groupBy(exs), noteBy = groupBy(notes), cardBy = groupBy(cards);
  const books = sortedBooks(sid);
  const mainBook = books.find(p => book(p).type === 'SGK') || books[0];
  const m = mastery(exs);
  const lessonRow = l => {
    const le = exBy.get(l.key) || [], ln = noteBy.get(l.key) || [], lc = cardBy.get(l.key) || [];
    const lm = mastery(le);
    const rr = l.refs.filter(r => fileExists(r.path));
    const sgk = rr.find(r => book(r.path).type === 'SGK') || rr[0];
    const sbt = rr.find(r => book(r.path).type !== 'SGK');
    const unitOf = units.find(u => u.lessons && u.lessons.includes(l));
    const sks = SKILL_SUBJ.includes(sid) ? skillsForTitle(l.title, (unitOf?.lessons || []).map(x => x.title), sid) : [];
    const solBtn = isTutor() && sbt && sbt.sol ? `<button class="btn sm ghost" data-open="${esc(sbt.path)}" data-page="${sbt.sol}" title="Phần lời giải trong SBT">📗 Lời giải</button>` : '';
    return `<div class="lesson">
      <div><div class="lt">${esc(l.title)}</div>
        <div class="meta">${sks.length ? `<span>⚡ ${sks.length} dạng luyện tập</span>` : ''}<span>✏️ ${le.filter(x => !x._skill).length} bài</span>${le.length ? `<span>thành thạo ${lm.pct}%</span>` : ''}<span>📝 ${ln.length} ghi chú</span><span>🃏 ${lc.length} thẻ</span></div></div>
      <div class="acts">
        ${sks.length ? `<button class="btn sm practice" data-practice="${sks.map(k => k.id).join(',')}" data-ptitle="${esc(l.title)}">⚡ ${/^(bai tap cuoi|review)/.test(normalize(l.title)) ? 'Kiểm tra' : 'Luyện tập'}</button>` : ''}
        ${sgk ? `<button class="btn sm" data-open="${esc(sgk.path)}" data-page="${sgk.page}">📖 Học bài</button>` : ''}
        ${sbt ? `<button class="btn sm" data-open="${esc(sbt.path)}" data-page="${sbt.page}">✏️ ${esc(book(sbt.path).type)}</button>` : ''}${solBtn}
        ${ln.length ? `<a class="btn sm ghost" href="#/ontap" data-rv="${esc(sid)}|${esc(l.key)}">📝 Ôn</a>` : ''}
      </div>
    </div>`;
  };
  const unitBlock = (u, i) => {
    let lessons = u.lessons && u.lessons.length ? u.lessons : [u];
    // mục gắn ngay trang mở đầu chương (trước bài đầu tiên)
    if (lessons[0] !== u && (exBy.get(u.key) || noteBy.get(u.key) || cardBy.get(u.key))) lessons = [{ key: u.key, title: 'Mở đầu chương', refs: u.refs }, ...lessons];
    const keys = new Set([u.key, ...lessons.map(l => l.key)]);
    const uItems = exs.filter(x => keys.has(itemKey(x))), um = mastery(uItems);
    const uSk = [...new Set(lessons.flatMap(l => SKILL_SUBJ.includes(sid) ? skillsForTitle(l.title, lessons.map(x => x.title), sid) : []).map(k => k.id))];
    const mt = u.title.match(/^((?:Chương|Unit|Chủ đề|Phần|Bài)\s+[0-9IVXL]+)[.:]\s*(.+)$/);
    return `<div class="unit" id="unit-${i}">
      <div class="unit-head">
        <div class="uh-label">${esc(mt ? mt[1] : 'Phần ' + (i + 1))}</div>
        <h2>${esc(mt ? mt[2] : u.title)}</h2>
        <div class="uh-meta"><span>${um.n ? `Thành thạo ${um.pct}% · ${um.counts[3]}/${um.n} đã thành thạo` : `${lessons.length} bài học`}</span>
          ${uSk.length > 1 ? `<button class="btn sm" data-practice="${uSk.join(',')}" data-ptitle="Kiểm tra: ${esc(u.title)}">🏁 Kiểm tra ${sid === 'anh' ? 'Unit' : 'chương'}</button>` : ''}</div>
        ${uItems.length ? `<div class="unit-sqs">${uItems.map(sqHTML).join('')}</div>` : ''}
      </div>
      ${lessons.map(lessonRow).join('')}
    </div>`;
  };
  const loose = { key: '_none', title: 'Chưa xếp vào bài nào', refs: [] };
  const hasLoose = (exBy.get('_none') || noteBy.get('_none') || cardBy.get('_none'));
  const allSk = SKILLS.filter(k => k.subj === sid).map(k => k.id);
  el.innerHTML = `<div class="wrap" style="max-width:1180px">
    <div class="crumb"><a href="#/mon">Môn học</a> › ${esc(s.name)} 7</div>
    <div class="course-hero">
      <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h1>${esc(s.name)} 7</h1>
        <div class="muted">${books.length ? books.length + ' cuốn sách' : 'Theo mục lục SGK (chưa có file sách)'} · ${skItems.length ? skItems.length + ' dạng luyện tập · ' : ''}${exs.length - skItems.length} bài tập · ${notes.length} ghi chú · ${cards.length} thẻ nhớ</div></div>
        ${mainBook ? `<button class="btn" data-open="${esc(mainBook)}" data-page="${book(mainBook).lastPage || 1}">📖 Mở ${esc(bookTitle(mainBook))}</button>` : ''}</div>
      <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap"><b>Mức thành thạo của môn: ${m.pct}%</b></div>
      <div style="margin:8px 0">${mbarHTML(m)}</div>
      <div class="mastery-row">${[3, 2, 1, 0].map(k => `<span class="ms"><i class="sq" style="--c:${LEVELS[k].color}"></i><b>${m.counts[k]}</b> ${LEVELS[k].name}</span>`).join('')}</div>
      ${allSk.length ? `<div class="challenge"><div class="ic">🏆</div><div><b>Thử thách cả môn</b><br><small class="muted">10 câu trộn từ mọi dạng bài của môn. Làm đúng thì lên mức nhanh hơn.</small></div>
        <button class="btn primary" data-practice="${allSk.join(',')}" data-ptitle="Thử thách cả môn ${esc(s.name)}">Bắt đầu</button></div>` : ''}
    </div>
    ${units.length ? `<div class="course">
      <nav class="course-nav"><div class="cn-head"><span class="ic" style="--c:${s.color}22">${s.icon}</span><div><b>${esc(s.name)} 7</b><br><small class="muted">${units.length} chương / unit</small></div></div>${units.map((u, i) => { const ks = new Set([u.key, ...(u.lessons || []).map(l => l.key)]); const um = mastery(exs.filter(x => ks.has(itemKey(x)))); return `<a href="#" data-unit="${i}">${esc(u.title)}<small>${um.n ? 'Thành thạo ' + um.pct + '%' : (u.lessons?.length || 0) + ' bài'}</small></a>`; }).join('')}</nav>
      <div>${units.map(unitBlock).join('')}${hasLoose ? unitBlock({ ...loose, lessons: [loose] }, units.length) : ''}</div></div>`
      : `<div class="panel"><b>Môn này chưa có mục lục chương / bài.</b>
        <p class="muted">Mở sách, tới trang đầu mỗi chương / bài và bấm <b>＋ Thêm mục</b> ở cột trái trình đọc. Khi có mục lục, trang này sẽ hiện đủ Chương → Bài cùng mức thành thạo.</p>
        ${hasLoose ? unitBlock({ ...loose, lessons: [loose] }, 0) : ''}</div>`}
  </div>`;
  $$('[data-unit]', el).forEach(a => (a.onclick = e => { e.preventDefault(); $('#unit-' + a.dataset.unit)?.scrollIntoView({ behavior: 'smooth' }); }));
  $$('[data-rv]', el).forEach(a => (a.onclick = () => { const [sub, key] = a.dataset.rv.split('|'); Object.assign(FR, { subject: sub, lesson: key, kind: '', q: '' }); }));
}

/* ---------- SÁCH ---------- */
function renderLibrary() {
  const el = $('#v-thuvien');
  if (!SERVER && !PHONE) { el.innerHTML = '<div class="wrap"><h1>📚 Sách</h1><div class="panel">App chưa chạy qua file <b>Mo-app.bat</b> nên chưa đọc được sách.</div></div>'; return; }
  el.innerHTML = `<div class="wrap">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><h1>📚 Sách</h1>
      <p class="muted" style="margin:0">${PHONE ? `${FILES.length} cuốn trên điện thoại. Thêm sách: bấm nút bên cạnh rồi chọn file PDF.` : `${FILES.length} cuốn trong thư mục Nhim. Thêm sách: chép file PDF vào thư mục rồi bấm Quét lại.`}</p></div>
      ${PHONE ? addBooksInputHTML('libAdd', '➕ Thêm sách') : '<button class="btn" id="rescan">🔄 Quét lại thư mục</button>'}</div>
    ${FILES.length ? subjectsWithFiles().map(s => `<h2>${s.icon} ${esc(s.name)}</h2><div class="grid">${sortedBooks(s.id).map(bookCard).join('')}</div>`).join('')
      : '<div class="panel empty" style="margin-top:16px"><div class="big">📂</div>Chưa có file PDF nào.</div>'}
  </div>`;
  if (PHONE) bindAddBooks('libAdd', renderLibrary);
  else $('#rescan').onclick = async () => { await loadFiles(); renderLibrary(); toast('Đã quét lại: ' + FILES.length + ' cuốn'); };
  $$('[data-editbook]', el).forEach(b => (b.onclick = () => editBook(b.dataset.editbook)));
}
function bookCard(p) {
  const b = book(p), s = SUBJ[b.subject] || SUBJ.khac, f = FILES.find(x => x.path === p);
  const { notes, exs } = itemsOfBook(p);
  return `<div class="book" style="--c:${s.color}"><div class="spine">${s.icon}</div><div class="info">
    <b>${esc(bookTitle(p))}</b><span class="file" title="${esc(p)}">${esc(fileName(p))} · ${fmtSize(f?.size || 0)}</span>
    <span class="cnt">${TYPE_NAME[b.type] || ''} · ✏️ ${exs.length} · 📝 ${notes.length} · 📑 ${(b.toc || []).length} mục</span>
    <div class="btns"><button class="btn sm primary" data-open="${esc(p)}" data-page="${b.lastPage || 1}">Mở sách</button>
    <button class="btn sm ghost" data-editbook="${esc(p)}" title="Sửa thông tin sách">⚙️</button></div></div></div>`;
}
function editBook(p) {
  const b = book(p);
  modal('⚙️ Thông tin sách', `
    <p class="muted">${esc(fileName(p))}</p>
    <label>Tên hiển thị <small>(để trống = tự đặt)</small><input id="bTitle" value="${esc(b.title)}" placeholder="${esc(autoTitle(p))}"></label>
    <div class="row">
      <label>Môn<select id="bSubj">${SUBJECTS.map(s => `<option value="${s.id}" ${s.id === b.subject ? 'selected' : ''}>${s.icon} ${esc(s.name)}</option>`).join('')}</select></label>
      <label>Loại sách<select id="bType">${TYPES.map(t => `<option ${t === b.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Tập<input id="bTap" value="${esc(b.tap)}"></label>
    </div>
    <label>Lệch trang <small>= số trang PDF − số trang in trên sách (có thể đặt nhanh trong trình đọc: bấm "đặt số trang in")</small><input id="bOff" type="number" value="${+b.pageOffset || 0}"></label>`, {
    onSave() {
      b.title = $('#bTitle').value.trim(); b.subject = $('#bSubj').value; b.type = $('#bType').value;
      b.tap = $('#bTap').value.trim(); b.pageOffset = parseInt($('#bOff').value, 10) || 0;
      save(); renderLibrary(); if (R.path === p) { renderBookSelect(); updatePrinted(); }
    },
  });
}

/* ---------- BÀI TẬP ---------- */
const FX = { subject: '', status: '' };
function renderExercises() {
  const el = $('#v-baitap');
  el.innerHTML = `<div class="wrap">
    <h1>✏️ Bài tập</h1>
    <p class="muted">Thêm bài: mở SGK / SBT, khoanh vùng đề bài → chọn <b>✏️ Bài tập</b>. Làm xong bấm <b>Nộp bài</b>, thầy/cô sẽ chấm và nhận xét.</p>
    <div class="filters">
      <select id="exSubj"><option value="">Tất cả môn</option>${subjectsWithBooks().map(s => `<option value="${s.id}" ${FX.subject === s.id ? 'selected' : ''}>${s.icon} ${esc(s.name)}</option>`).join('')}</select>
      <select id="exSt"><option value="">Mọi trạng thái</option>${Object.entries(EX_ST).map(([k, v]) => `<option value="${k}" ${FX.status === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select>
      ${legendHTML()}
    </div>
    <div id="exList"></div></div>`;
  $('#exSubj').onchange = e => { FX.subject = e.target.value; renderExList(); };
  $('#exSt').onchange = e => { FX.status = e.target.value; renderExList(); };
  renderExList();
}
function renderExList() {
  const order = ['lamlai', 'moi', 'danop', 'dat'];
  const list = DB.exercises.filter(x => (!FX.subject || subjOfItem(x) === FX.subject) && (!FX.status || x.status === FX.status))
    .sort((a, b) => (order.indexOf(a.status) - order.indexOf(b.status)) || String(a.dueDate || '9').localeCompare(String(b.dueDate || '9')) || (b.updated || 0) - (a.updated || 0));
  const el = $('#exList');
  if (!list.length) { el.innerHTML = `<div class="panel empty"><div class="big">✏️</div>${DB.exercises.length ? 'Không có bài nào khớp bộ lọc.' : 'Chưa có bài tập nào. Mở sách và khoanh đề bài để thêm nhé!'}</div>`; return; }
  let html = '', last = '';
  for (const x of list) {
    if (x.status !== last) { html += `<h3>${EX_ST[x.status].name} (${list.filter(y => y.status === x.status).length})</h3>`; last = x.status; }
    const s = SUBJ[subjOfItem(x)] || SUBJ.khac;
    html += `<div class="ex-row" data-ex="${x.id}"><span class="sq" style="--c:${LEVELS[exLevel(x)].color}" title="${LEVELS[exLevel(x)].name}"></span>
      ${x.img ? `<img class="clip" src="${esc(x.img)}" alt="">` : ''}
      <div class="main"><b>${esc(x.title)}</b> <span class="muted">· ${s.icon} ${esc(s.name)}</span>
        <div class="qq">${esc(x.question || `${bookTitle(x.path)} · ${pageLabel(x.path, x.page)}${lessonOf(x.path, x.page) ? ' · ' + lessonOf(x.path, x.page) : ''}`)}</div></div>
      ${dueHTML(x)} ${stBadge(x.status)}</div>`;
  }
  el.innerHTML = html;
}

/* ---------- ÔN TẬP (đề cương tự động) ---------- */
const FR = { subject: '', kind: '', q: '', lesson: '' };
function renderReview() {
  const el = $('#v-ontap');
  el.innerHTML = `<div class="wrap">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div><h1>📝 Đề cương ôn tập</h1><p class="muted no-print" style="margin:0">Tự gom ghi chú của em theo môn → sách → bài. Bấm vào nguồn trích dẫn để mở đúng trang sách.</p></div>
      <button class="btn no-print" onclick="window.print()">🖨️ In đề cương</button></div>
    <div class="filters">
      <select id="rvSubj"><option value="">Tất cả môn</option>${subjectsWithBooks().map(s => `<option value="${s.id}" ${FR.subject === s.id ? 'selected' : ''}>${s.icon} ${esc(s.name)}</option>`).join('')}</select>
      <select id="rvKind"><option value="">Mọi loại ghi chú</option>${kindOptions(FR.kind)}</select>
      <input type="search" id="rvQ" placeholder="Tìm trong ghi chú…" value="${esc(FR.q)}">
      ${FR.lesson ? '<button class="btn sm" id="rvClearLesson">✕ Bỏ lọc theo bài</button>' : ''}
    </div>
    <div id="rvList"></div></div>`;
  $('#rvSubj').onchange = e => { FR.subject = e.target.value; FR.lesson = ''; renderReview(); };
  $('#rvKind').onchange = e => { FR.kind = e.target.value; renderRvList(); };
  $('#rvQ').oninput = e => { FR.q = e.target.value; renderRvList(); };
  if ($('#rvClearLesson')) $('#rvClearLesson').onclick = () => { FR.lesson = ''; renderReview(); };
  renderRvList();
}
function renderRvList() {
  const q = normalize(FR.q);
  const list = DB.notes.filter(n => (!FR.subject || subjOfItem(n) === FR.subject) && (!FR.kind || n.kind === FR.kind)
    && (!FR.lesson || lessonKeyOf(n) === FR.lesson)
    && (!q || normalize([n.quote, n.text, n.reply, lessonOf(n.path, n.page)].join(' ')).includes(q)));
  const el = $('#rvList');
  if (!list.length) { el.innerHTML = `<div class="panel empty"><div class="big">📝</div>${DB.notes.length ? 'Không có ghi chú nào khớp.' : 'Chưa có ghi chú. Khi đọc sách, khoanh vùng nội dung quan trọng → 📝 Ghi chú.'}</div>`; return; }
  const paths = [...new Set(list.map(n => n.path))];
  const order = sortedBooks();
  paths.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  el.innerHTML = paths.map(p => {
    const s = SUBJ[book(p).subject] || SUBJ.khac;
    const ns = list.filter(n => n.path === p).sort((a, b) => a.page - b.page);
    let html = `<div class="rv-book"><h2>${s.icon} ${esc(bookTitle(p))}</h2>`, lastL = null;
    for (const n of ns) {
      const l = lessonOf(n.path, n.page) || 'Chưa xếp vào bài';
      if (l !== lastL) { html += `<div class="rv-lesson">${esc(l)}</div>`; lastL = l; }
      const k = KINDS[n.kind] || KINDS.ghinho;
      html += `<div class="rv-note" style="--c:${k.color}">
        <div class="top"><span class="badge" style="background:${k.color}1f;color:${k.color}">${k.icon} ${k.name}</span>
          <span class="acts"><button class="btn sm ghost" data-item="note:${n.id}" title="Sửa">✏️</button></span></div>
        ${n.img ? `<img class="clip" src="${esc(n.img)}" alt="" style="max-width:min(100%,640px)">` : ''}
        ${n.quote ? `<blockquote class="quote">${esc(n.quote)}</blockquote>` : ''}
        ${n.text ? `<div class="text">${esc(n.text)}</div>` : ''}
        ${n.reply ? `<div class="reply">👩‍🏫 ${esc(n.reply)}</div>` : ''}
        <div style="margin-top:6px">${citeHTML(n.path, n.page)}</div></div>`;
    }
    return html + '</div>';
  }).join('');
}

/* ---------- THẺ NHỚ (lặp lại ngắt quãng) ---------- */
const FC = { subject: '', queue: null, flipped: false, practice: false, done: 0 };
function renderCards() {
  const el = $('#v-flashcard');
  if (FC.queue) return renderSession();
  const t = today();
  const cards = DB.cards.filter(c => !FC.subject || subjOfItem(c) === FC.subject);
  const due = cards.filter(c => c.due <= t);
  const boxes = [1, 2, 3, 4, 5, 6].map(b => cards.filter(c => (c.box || 1) === b).length);
  el.innerHTML = `<div class="wrap">
    <h1>🃏 Thẻ nhớ</h1>
    <p class="muted">Mỗi thẻ nằm trong một "hộp". Nhớ đúng → thẻ lên hộp cao, lâu ngày mới hỏi lại. Quên → về hộp 1, hỏi lại sớm. Ôn đều mỗi ngày là nhớ lâu.</p>
    <div class="filters"><select id="fcSubj"><option value="">Tất cả môn</option>${subjectsWithBooks().map(s => `<option value="${s.id}" ${FC.subject === s.id ? 'selected' : ''}>${s.icon} ${esc(s.name)}</option>`).join('')}</select>
      <div class="boxes">${boxes.map((n, i) => `<span>Hộp ${i + 1}: <b>${n}</b> <small class="muted">(${BOX_DAYS[i + 1]} ngày)</small></span>`).join('')}</div></div>
    <div class="panel" style="text-align:center;padding:26px">
      <div style="font-size:40px">${due.length ? '🧠' : '🎉'}</div>
      <h2 style="margin:6px 0">${due.length ? `${due.length} thẻ cần ôn hôm nay` : 'Hôm nay em đã ôn xong!'}</h2>
      <div class="fc-btns">
        ${due.length ? '<button class="btn primary" id="fcStart">▶ Bắt đầu ôn</button>' : ''}
        ${cards.length ? '<button class="btn" id="fcAll">🔀 Luyện tất cả thẻ (không tính lịch)</button>' : ''}
      </div></div>
    <h2>Tất cả thẻ (${cards.length})</h2>
    ${cards.length ? cards.slice().sort((a, b) => a.due.localeCompare(b.due)).map(c => `<div class="item-card" style="--c:#0891b2" data-item="card:${c.id}">
        <div class="k">Hộp ${c.box || 1} · ôn ${c.due <= t ? '<b>hôm nay</b>' : 'ngày ' + fmtDate(c.due)} · ${esc(bookTitle(c.path))}</div><div class="t">${esc(c.front || '(ảnh)')}</div></div>`).join('')
      : '<div class="panel empty">Chưa có thẻ nào. Khi đọc sách, khoanh vùng nội dung → 🃏 Thẻ nhớ, hoặc tích "Tạo luôn thẻ nhớ" khi ghi chú.</div>'}
  </div>`;
  $('#fcSubj').onchange = e => { FC.subject = e.target.value; renderCards(); };
  if ($('#fcStart')) $('#fcStart').onclick = () => startSession(due, false);
  if ($('#fcAll')) $('#fcAll').onclick = () => startSession(cards, true);
}
function startSession(list, practice) {
  FC.queue = shuffle(list.map(c => c.id)); FC.practice = practice; FC.flipped = false; FC.done = 0; FC.total = list.length;
  renderCards();
}
function renderSession() {
  const el = $('#v-flashcard');
  const c = DB.cards.find(x => x.id === FC.queue[0]);
  if (!c) { FC.queue.shift(); if (!FC.queue.length) { FC.queue = null; } return renderCards(); }
  const img = c.img ? `<img class="clip" src="${esc(c.img)}" alt="">` : '';
  el.innerHTML = `<div class="wrap"><div class="fc-stage">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <span class="muted">${FC.practice ? 'Luyện tập' : 'Ôn hôm nay'} · đã xong ${FC.done}/${FC.total} · còn ${FC.queue.length} lượt</span>
      <button class="btn sm ghost" id="fcStop">✕ Dừng</button></div>
    <div class="fc"><div class="side">Câu hỏi</div><div>${esc(c.front)}</div>${c.imgSide === 'front' ? img : ''}
      ${FC.flipped ? `<div class="back"><div class="side">Đáp án</div><div>${esc(c.back)}</div>${c.imgSide !== 'front' ? img : ''}
        <div style="margin-top:10px;font-size:13px">${citeHTML(c.path, c.page)}</div></div>` : ''}</div>
    <div class="fc-btns">${FC.flipped
      ? '<button class="btn" id="fcNo">😕 Chưa nhớ <small class="muted">(1)</small></button><button class="btn primary" id="fcYes">🙂 Nhớ rồi <small>(2)</small></button>'
      : '<button class="btn primary" id="fcFlip">👀 Lật thẻ <small>(Space)</small></button>'}</div>
    <p class="muted" style="text-align:center;font-size:13px">Hãy tự trả lời trong đầu (hoặc nói to) trước khi lật thẻ.</p>
  </div></div>`;
  $('#fcStop').onclick = () => { FC.queue = null; renderCards(); };
  if ($('#fcFlip')) $('#fcFlip').onclick = () => { FC.flipped = true; renderSession(); };
  if ($('#fcYes')) $('#fcYes').onclick = () => answerCard(true);
  if ($('#fcNo')) $('#fcNo').onclick = () => answerCard(false);
}
function answerCard(ok) {
  const id = FC.queue.shift();
  const c = DB.cards.find(x => x.id === id);
  if (c && !FC.practice) {
    c.updated = Date.now();
    if (ok) { c.box = Math.min(6, (c.box || 1) + 1); c.due = addDays(today(), BOX_DAYS[c.box]); }
    else { c.box = 1; c.due = today(); }
    c.reviews = (c.reviews || 0) + 1; c.lastReview = Date.now();
    logAct(); addXP(ok ? 3 : 1); save();
  }
  if (ok) FC.done++; else FC.queue.push(id);
  FC.flipped = false;
  if (!FC.queue.length) { FC.queue = null; toast('Hoàn thành! Giỏi lắm 🎉'); return renderCards(); }
  renderSession();
}

/* ---------- GÓC GIA SƯ ---------- */
function renderTutor() {
  const el = $('#v-giasu');
  if (!isTutor()) {
    const first = !DB.settings.tutorPin;
    if (first && PHONE) {
      // điện thoại học sinh không được tự đặt PIN (nếu không em tự mở được lời giải, tự chấm bài)
      el.innerHTML = `<div class="wrap" style="max-width:420px"><div class="panel" style="margin-top:30px">
        <h1>👩‍🏫 Góc gia sư</h1>
        <p>Điện thoại này chưa có mã PIN của gia sư.</p>
        <p class="muted">Gia sư đặt mã PIN trên máy tính (Góc gia sư), rồi gửi file tiến trình qua Zalo. Em nhận file ở <a href="#/traodoi">🔄 Trao đổi</a> là điện thoại có mã PIN, gia sư vào được bằng mã đó.</p></div></div>`;
      return;
    }
    el.innerHTML = `<div class="wrap" style="max-width:420px"><div class="panel" style="margin-top:30px">
      <h1>👩‍🏫 Góc gia sư</h1>
      <p class="muted">${first ? 'Lần đầu: đặt mã PIN để học sinh không tự mở được lời giải và phần chấm bài.' : 'Nhập mã PIN của gia sư.'}</p>
      <label>Mã PIN<input id="pin1" type="password" inputmode="numeric" autocomplete="off"></label>
      ${first ? '<label>Nhập lại mã PIN<input id="pin2" type="password" inputmode="numeric" autocomplete="off"></label>' : ''}
      <button class="btn primary" id="pinGo">${first ? 'Đặt PIN và vào' : 'Vào'}</button></div></div>`;
    const go = () => {
      const a = $('#pin1').value.trim();
      if (first) {
        if (a.length < 4) return toast('PIN cần ít nhất 4 ký tự');
        if (a !== $('#pin2').value.trim()) return toast('Hai lần nhập không khớp');
        DB.settings.tutorPin = a; save();
      } else if (a !== DB.settings.tutorPin) return toast('Sai mã PIN');
      setTutor(true); renderTutor(); toast('Đã vào chế độ gia sư');
    };
    $('#pinGo').onclick = go;
    $$('#pin1, #pin2').forEach(i => (i.onkeydown = e => { if (e.key === 'Enter') go(); }));
    return;
  }
  const t = today();
  const waiting = DB.exercises.filter(x => x.status === 'danop').sort((a, b) => (a.submittedAt || 0) - (b.submittedAt || 0));
  const asks = DB.notes.filter(n => n.kind === 'chuahieu' && !n.reply);
  const noSol = DB.exercises.filter(x => !x.solution && x.status !== 'dat');
  const days = [...Array(14)].map((_, i) => addDays(t, i - 13));
  const maxA = Math.max(1, ...days.map(d => DB.activity[d] || 0));
  el.innerHTML = `<div class="wrap">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div><h1>👩‍🏫 Góc gia sư</h1><p class="muted" style="margin:0">${APP_VER ? `Phiên bản app: <b>${esc(APP_VER)}</b> · ` : ''}Trong chế độ này: xem/sửa lời giải, gợi ý, hạn nộp; chấm bài; trả lời câu hỏi của em.</p></div>
      <span style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn primary" href="#/baocao">📊 Báo cáo tuần cho phụ huynh</a><button class="btn" id="tutorOut">🚪 Thoát chế độ gia sư</button></span></div>

    <h2>📥 Bài chờ chấm (${waiting.length})</h2>
    ${waiting.length ? waiting.map(x => itemCard('ex', x)).join('') : '<p class="muted">Không có bài nào chờ chấm.</p>'}

    <h2>❓ Câu hỏi "chưa hiểu" chưa trả lời (${asks.length})</h2>
    ${asks.length ? asks.map(n => itemCard('note', n)).join('') : '<p class="muted">Em chưa có câu hỏi nào.</p>'}

    <h2>🧩 Bài chưa có lời giải (${noSol.length})</h2>
    ${noSol.length ? noSol.slice(0, 20).map(x => itemCard('ex', x, true)).join('') : '<p class="muted">Bài nào cũng đã có lời giải.</p>'}

    <h2>📊 Tiến độ theo môn</h2>
    <div class="panel" style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:14px">
      <tr style="text-align:left;color:var(--muted)"><th>Môn</th><th>Thành thạo</th><th>Bài tập</th><th>Chờ chấm</th><th>Ghi chú</th><th>Thẻ nhớ (đến hạn)</th></tr>
      ${subjectsWithBooks().map(s => {
        const exs = DB.exercises.filter(x => subjOfItem(x) === s.id), m = mastery(exs);
        const cs = DB.cards.filter(c => subjOfItem(c) === s.id);
        return `<tr style="border-top:1px solid var(--line)"><td style="padding:6px 0"><a href="#/mon/${s.id}">${s.icon} ${esc(s.name)}</a></td>
          <td style="min-width:120px">${m.n ? m.pct + '%' + mbarHTML(m) : '–'}</td><td>${m.counts[3] + m.counts[2]}/${m.n} đạt</td>
          <td>${exs.filter(x => x.status === 'danop').length}</td><td>${DB.notes.filter(n => subjOfItem(n) === s.id).length}</td>
          <td>${cs.length} (${cs.filter(c => c.due <= t).length})</td></tr>`;
      }).join('')}
    </table></div>

    ${tutorPracticeHTML()}

    <h2>📅 Hoạt động 14 ngày</h2>
    <div class="panel"><div style="display:flex;gap:6px;align-items:flex-end;height:90px">
      ${days.map(d => `<div title="${fmtDate(d)}: ${DB.activity[d] || 0} hoạt động" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end">
        <div style="width:100%;max-width:26px;background:${DB.activity[d] ? '#f59e0b' : '#e5e7eb'};border-radius:4px 4px 0 0;height:${Math.max(4, (DB.activity[d] || 0) / maxA * 70)}px"></div>
        <small class="muted" style="font-size:10px">${d.slice(8)}</small></div>`).join('')}
    </div><p class="muted" style="margin:6px 0 0;font-size:13px">Chuỗi ngày học liên tiếp: 🔥 ${calcStreak()}</p></div>

    <h2>⚙️ Cài đặt</h2>
    <div class="panel"><div class="row">
      <label>Tên học sinh<input id="setName" value="${esc(DB.settings.studentName)}"></label>
      <label>Mục tiêu mỗi ngày (điểm ⚡)<input id="setGoal" type="number" min="20" step="10" value="${+DB.settings.dailyGoal || 100}"></label>
      <label>Đổi mã PIN gia sư<input id="setPin" type="password" placeholder="để trống = giữ nguyên"></label></div>
      ${examSettingsHTML()}
      <button class="btn primary" id="setSave">Lưu cài đặt</button></div>

    <h2>💾 Sao lưu</h2>
    <div class="panel">
      <p style="margin-top:0">Dữ liệu tự lưu vào <code>Nhim\\_du-lieu\\data.json</code>, mỗi ngày giữ 1 bản sao trong <code>_du-lieu\\sao-luu</code> (30 ngày). Ảnh trích dẫn ở <code>_du-lieu\\anh</code>.</p>
      <button class="btn" id="bkExport">⬇️ Xuất file sao lưu</button>
      <label class="btn" style="display:inline-block;margin:0;font-weight:400">⬆️ Nhập file sao lưu<input type="file" id="bkImport" accept=".json" hidden></label>
    </div>
  </div>`;
  $('#tutorOut').onclick = () => { setTutor(false); renderTutor(); toast('Đã thoát chế độ gia sư'); };
  $('#setSave').onclick = () => {
    DB.settings.studentName = $('#setName').value.trim();
    DB.settings.dailyGoal = Math.max(20, +$('#setGoal').value || 100);
    readExamSettings();
    const p = $('#setPin').value.trim();
    if (p) { if (p.length < 4) return toast('PIN cần ít nhất 4 ký tự'); DB.settings.tutorPin = p; }
    save(); toast('Đã lưu cài đặt');
  };
  $('#bkExport').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(DB, null, 1)], { type: 'application/json' }));
    a.download = `nhim-sao-luu-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('#bkImport').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const obj = JSON.parse(await f.text());
      if (!obj || !Array.isArray(obj.notes)) throw new Error('File không đúng định dạng');
      if (!confirm(`Thay toàn bộ dữ liệu hiện tại bằng bản sao lưu (${obj.notes.length} ghi chú, ${(obj.exercises || []).length} bài tập)?`)) return;
      DB = Object.assign(EMPTY(), obj); DB.settings = Object.assign(EMPTY().settings, obj.settings || {}); DB.xp = Object.assign(EMPTY().xp, obj.xp || {});
      save(); toast('Đã nhập bản sao lưu'); renderTutor();
    } catch (err) { alert('Không nhập được: ' + err.message); }
  };
}

/* =====================================================================
   LUYỆN TẬP KIỂU KHAN: đề tự sinh, chấm ngay, gợi ý từng bước, lên cấp thành thạo
   ===================================================================== */
const skLevel = id => (DB.practice[id] && DB.practice[id].level) || 0;
const itemKey = o => (o._skill ? o.key : lessonKeyOf(o));
/* các kỹ năng của môn dưới dạng "mục" để tính thành thạo chung với bài tập */
function skillItems(sid, units) {
  if (!SKILL_SUBJ.includes(sid)) return [];
  units = units || courseTree(sid).units;
  const keyOf = {};
  if (sid !== 'anh') units.forEach(u => (u.lessons || []).forEach(l => skillsForTitle(l.title, [], sid).forEach(s => { if (!keyOf[s.id]) keyOf[s.id] = l.key; })));
  else units.forEach(u => { const m = normalize(u.title).match(/^unit (\d+)\b/); if (m) SKILLS.forEach(s => { if (s.subj === 'anh' && s.unit === +m[1]) keyOf[s.id] = u.key; }); });
  return SKILLS.filter(s => s.subj === sid).map(s => ({ _skill: true, id: s.id, title: s.name, where: s.where, level: skLevel(s.id), key: keyOf[s.id] || '_none' }));
}
const allSkillItems = () => SKILL_SUBJ.flatMap(sid => skillItems(sid));
/* điểm ⚡ */
function addXP(n) {
  const t = today();
  DB.xp.total = (DB.xp.total || 0) + n;
  DB.xp.days[t] = (DB.xp.days[t] || 0) + n;
}
const xpToday = () => DB.xp.days[today()] || 0;
const XP_PER_LV = 300;
const playerLv = () => Math.floor((DB.xp.total || 0) / XP_PER_LV) + 1;
function bestStreak() {
  const ds = Object.keys(DB.activity).filter(d => DB.activity[d]).sort();
  let best = 0, run = 0, prev = null;
  for (const d of ds) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return best;
}
/* kỹ năng nên luyện tiếp: đang dở dang trước, rồi tới kỹ năng chưa làm theo thứ tự SGK */
function recommendSkill(subj) {
  const pool = subj ? SKILLS.filter(s => s.subj === subj) : SKILLS;
  const going = pool.filter(s => { const l = skLevel(s.id); return l === 1 || l === 2; });
  if (going.length) return going.sort((a, b) => (DB.practice[a.id].lastTs || 0) - (DB.practice[b.id].lastTs || 0))[0];
  if (subj) return pool.find(s => !skLevel(s.id)) || null;
  // chưa có dạng dở dang: chọn môn lâu chưa luyện nhất
  const lastOf = sid => Math.max(0, ...SKILLS.filter(s => s.subj === sid && DB.practice[s.id]).map(s => DB.practice[s.id].lastTs || 0));
  for (const sid of SKILL_SUBJ.slice().sort((a, b) => lastOf(a) - lastOf(b))) { const r = SKILLS.find(s => s.subj === sid && !skLevel(s.id)); if (r) return r; }
  return null;
}
/* ôn hỗn hợp: các kỹ năng đã luyện, lâu chưa gặp nhất */
function mixedReviewIds(subj) {
  const done = SKILLS.filter(s => s.subj === subj && skLevel(s.id)).sort((a, b) => (DB.practice[a.id].lastTs || 0) - (DB.practice[b.id].lastTs || 0));
  const ids = done.slice(0, 5).map(s => s.id);
  if (ids.length < 3) { const r = recommendSkill(subj); if (r && !ids.includes(r.id)) ids.push(r.id); }
  return ids;
}

const LT = { qs: null, i: 0, ids: [], title: '', back: '#/luyen', res: null };
const PRAISE = ['Chính xác! 🎉', 'Đúng rồi! 👏', 'Giỏi lắm! ⭐', 'Tuyệt vời! 🚀', 'Chuẩn luôn! ✅'];
/* âm thanh phản hồi (tự tạo, không cần file); tắt/bật bằng nút 🔊 khi làm bài */
const soundOn = () => DB.settings.sound !== false;
let AC = null;
function sfx(kind) {
  if (kind === 'bad' && navigator.vibrate) { try { navigator.vibrate(80); } catch { /* */ } }
  if (!soundOn()) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime;
    const notes = kind === 'ok' ? [[784, 0], [1175, .09]] : kind === 'win' ? [[784, 0], [988, .11], [1319, .22], [1568, .33]] : [[233, 0], [196, .13]];
    for (const [f, d] of notes) {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(kind === 'bad' ? 0.12 : 0.16, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
      o.connect(g); g.connect(AC.destination); o.start(t + d); o.stop(t + d + 0.32);
    }
  } catch { /* máy không hỗ trợ âm thanh */ }
}
function startPractice(ids, title, opts = {}) {
  ids = ids.filter(id => SKILL[id]);
  if (!ids.length) return;
  const single = ids.length === 1;
  const n = single ? 5 : Math.min(10, Math.max(6, ids.length * 2));
  let order = [];
  if (opts.order) order = opts.order.filter(id => SKILL[id]);
  else {
    while (order.length < n) order.push(...shuffle(ids.slice()));
    order = order.slice(0, n);
  }
  const seen = new Set();
  LT.qs = order.map(id => {
    let g, k = 0;
    do g = SKILL[id].gen(); while (seen.has(g.q) && ++k < 8);
    seen.add(g.q);
    return { id, g, tries: 0, hints: 0, ok: false, first: false, picked: null, wrong: [] };
  });
  LT.i = 0; LT.ids = ids; LT.res = null; LT.xp0 = DB.xp.total || 0; LT.bonusDone = false;
  LT.exam = opts.exam || null; LT.t0 = Date.now();
  LT.title = title || (single ? SKILL[ids[0]].name : 'Luyện tập tổng hợp');
  if (!location.hash.startsWith('#/luyen/lam')) LT.back = location.hash || '#/luyen';
  if (location.hash !== '#/luyen/lam') location.hash = '#/luyen/lam'; else renderPractice();
}
function renderPractice() {
  const inRun = location.hash.startsWith('#/luyen/lam') && !!(LT.qs || LT.res);
  $('#v-luyen').classList.toggle('lt-mode', inRun);
  if (location.hash.startsWith('#/luyen/lam')) {
    if (LT.qs) return renderPracticeQ();
    if (LT.res) return renderPracticeEnd();
    location.replace('#/luyen'); return;
  }
  renderSkillMap();
}
function renderPracticeQ() {
  const el = $('#v-luyen'), q = LT.qs[LT.i], g = q.g, sk = SKILL[q.id];
  const goal = +DB.settings.dailyGoal || 100, ex = !!LT.exam;
  const bar = `<div class="lt-bar" title="Câu ${LT.i + 1}/${LT.qs.length}">${LT.qs.map((x, k) => `<i class="${x.bonus ? 'bn ' : ''}${x.ok ? (x.first ? 'ok' : ex ? 'bad' : 'meh') : k === LT.i ? 'cur' : ''}"></i>`).join('')}<small>${q.bonus ? '🎁' : `${LT.i + 1}/${LT.qs.length}`}</small></div>`;
  const sheet = q.fb === 'ok' || q.fb === 'bad';
  const last = LT.i === LT.qs.length - 1;
  el.innerHTML = `
    <div class="lt-head">
      <a class="btn ghost sm" href="${esc(LT.back)}" title="Thoát lượt luyện tập" aria-label="Thoát">✕</a>
      <div class="lt-title"><b>${esc(LT.title)}</b><small>${esc(sk.name)} · ${SUBJ[sk.subj].icon} ${SUBJ[sk.subj].name} · ${sk.where}</small></div>
      <button class="btn ghost sm lt-snd" id="ltSnd" title="${soundOn() ? 'Tắt' : 'Bật'} âm thanh" aria-label="${soundOn() ? 'Tắt' : 'Bật'} âm thanh">${soundOn() ? '🔊' : '🔇'}</button>
      ${ex ? `<span class="lt-xp" title="Thời gian làm bài (gợi ý ${LT.exam.min} phút)">⏱ <span id="ltTimer">${fmtDur(Date.now() - LT.t0)}</span></span>` : `<span class="lt-xp" title="Điểm hôm nay / mục tiêu">⚡ ${xpToday()} / ${goal}</span>`}
    </div>
    ${bar}
    <div class="lt-main"><div class="lt-card ${q.fb === 'ok' ? 'is-ok' : q.fb === 'bad' ? 'is-bad' : ''}">
      ${q.bonus ? '<div class="lt-bonus">🎁 <b>Câu thưởng!</b> Em chỉ sai 1 câu. Làm đúng câu này ngay lần đầu thì câu sai được xoá.</div>' : ''}
      <div class="lt-q">${g.q}</div>
      ${g.kind !== 'choice'
        ? `<div class="lt-ans"><input id="ltIn" class="${g.kind}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${g.kind === 'text' ? 'Gõ câu trả lời' : 'Đáp án'}" value="${esc(q.last || '')}" ${q.ok ? 'disabled' : ''}>${g.unit ? `<span>${g.unit}</span>` : ''}</div>
           <p class="muted lt-help">${g.kind === 'text' ? 'Gõ tiếng Anh, không cần viết hoa.' : 'Nhập số nguyên, phân số (vd: −3/4) hoặc số thập phân (vd: 0,75).'}</p>`
        : `<div class="lt-choices">${g.choices.map((c, k) => `<button class="lt-ch${q.picked === k ? ' sel' : ''}${q.ok && k === g.ans ? ' right' : ''}${q.wrong.includes(k) ? ' wrong' : ''}" data-ch="${k}" ${q.ok || q.wrong.includes(k) ? 'disabled' : ''}><span class="k">${'ABCDE'[k]}</span><span>${c}</span></button>`).join('')}</div>`}
      <div class="lt-fb ${q.fb === 'warn' ? 'warn' : ''}">${q.fb === 'warn' ? q.fbText : ''}</div>
      ${q.hints ? `<ol class="hints">${g.hints.slice(0, q.hints).map((h, k) => `<li><b>${k === g.hints.length - 1 ? '✔ Lời giải' : '💡 Gợi ý ' + (k + 1)}:</b> ${h}</li>`).join('')}</ol>` : ''}
    </div>
    ${ex ? `<p class="muted lt-tip">Như thi thật: mỗi câu chỉ trả lời <b>một lần</b>, không có gợi ý. Sai thì app hiện lời giải để em xem ngay.</p>` : `<p class="muted lt-tip">Mẹo: bấm <kbd>Enter</kbd> để kiểm tra${g.kind === 'choice' ? ', phím <kbd>1</kbd>–<kbd>' + g.choices.length + '</kbd> để chọn' : ''}. Đúng ngay lần đầu mà không xem gợi ý mới được tính vào mức <b>Thành thạo</b>.</p>`}
    </div>
    <div class="lt-foot ${sheet ? q.fb : ''}"><div class="lt-foot-in">
      ${sheet ? `<div class="lt-sheet"><span class="ic">${q.fb === 'ok' ? '✓' : '✗'}</span><div class="tx">${q.fbText || ''}</div></div>`
        : !ex && !q.ok && q.hints < g.hints.length ? `<button class="btn" id="ltHint">💡 ${q.hints ? 'Gợi ý tiếp' : 'Cần trợ giúp?'} <small class="muted">(${q.hints}/${g.hints.length})</small></button><span class="sp"></span>` : '<span class="sp"></span>'}
      ${q.ok ? `<button class="btn primary big" id="ltNext">${last ? (ex ? 'Nộp bài 🏁' : 'Xem kết quả 🏁') : 'Tiếp tục →'}</button>`
        : `${sheet && q.hints < g.hints.length ? `<button class="btn" id="ltHint">💡 Gợi ý tiếp</button>` : ''}<button class="btn primary big" id="ltCheck">${sheet ? 'Kiểm tra lại' : 'Kiểm tra'}</button>`}
    </div></div>`;
  $$('.lt-ch', el).forEach(b => (b.onclick = () => { q.picked = +b.dataset.ch; renderPracticeQ(); }));
  $('#ltSnd').onclick = () => { DB.settings.sound = !soundOn(); save(); if (soundOn()) sfx('ok'); renderPracticeQ(); };
  const hb = $('#ltHint'); if (hb) hb.onclick = () => { if (g.kind !== 'choice') q.last = $('#ltIn').value; q.hints++; renderPracticeQ(); };
  const cb = $('#ltCheck'); if (cb) cb.onclick = practiceCheck;
  const nb = $('#ltNext'); if (nb) { nb.onclick = practiceNext; nb.focus(); }
  const inp = $('#ltIn'); if (inp && !q.ok) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
}
function practiceCheck() {
  const q = LT.qs[LT.i], g = q.g;
  if (q.ok) return;
  let right;
  if (g.kind === 'num') {
    q.last = $('#ltIn').value;
    const a = parseAns(q.last);
    if (!a) { q.fb = 'warn'; q.fbText = 'Em nhập một số nhé, ví dụ: 12 &nbsp;·&nbsp; −3/4 &nbsp;·&nbsp; 0,75'; return renderPracticeQ(); }
    right = a.eq(g.ans);
  } else if (g.kind === 'text') {
    q.last = $('#ltIn').value;
    if (!normEN(q.last)) { q.fb = 'warn'; q.fbText = 'Em gõ câu trả lời vào ô nhé.'; return renderPracticeQ(); }
    right = g.ans.map(normEN).includes(normEN(q.last));
  } else {
    if (q.picked == null) { toast('Em chọn một đáp án trước nhé'); return; }
    right = q.picked === g.ans;
    if (!right) { q.wrong.push(q.picked); q.picked = null; }
  }
  if (LT.exam) {
    q.ok = true; q.first = right;
    if (right) { addXP(10); q.fb = 'ok'; q.fbText = `<b class="h">${pick(PRAISE)}</b>+10 ⚡`; sfx('ok'); }
    else { q.hints = g.hints.length; q.fb = 'bad'; q.fbText = '<b class="h">Chưa đúng</b>Xem lời giải phía trên để biết sai ở đâu.'; sfx('bad'); }
    return renderPracticeQ();
  }
  if (right) {
    q.ok = true; q.first = q.tries === 0 && q.hints === 0;
    const gain = q.first ? 10 : 3;
    addXP(gain);
    q.fb = 'ok'; q.fbText = `<b class="h">${pick(PRAISE)}</b>+${gain} ⚡${q.first ? '' : ' · đúng sau khi thử lại / xem gợi ý'}`;
    sfx('ok');
  } else {
    q.tries++; q.fb = 'bad';
    // sai thì tự mở giải thích từng bước (lần 1: gợi ý, lần sau: thêm bước, cuối cùng là lời giải)
    q.hints = Math.max(q.hints, Math.min(q.tries, g.hints.length));
    const full = q.hints >= g.hints.length;
    q.fbText = `<b class="h">Chưa đúng</b>${full ? 'Đọc lời giải phía trên rồi nhập lại đáp án nhé.' : 'Xem gợi ý phía trên rồi thử lại nhé! 💪'}`;
    sfx('bad');
  }
  renderPracticeQ();
}
function practiceNext() {
  if (LT.i < LT.qs.length - 1) { LT.i++; return renderPracticeQ(); }
  // chỉ sai 1 câu → cho 1 câu thưởng cùng dạng để gỡ
  if (!LT.exam && !LT.bonusDone && LT.qs.length >= 4) {
    const miss = LT.qs.map((x, k) => [x, k]).filter(([x]) => !x.first);
    if (miss.length === 1) {
      const [m, k] = miss[0];
      LT.bonusDone = true;
      LT.qs.push({ id: m.id, g: SKILL[m.id].gen(), tries: 0, hints: 0, ok: false, first: false, picked: null, wrong: [], bonus: true, of: k });
      LT.i++; return renderPracticeQ();
    }
  }
  finishPractice();
}
function practiceKey(e) {
  const q = LT.qs[LT.i]; if (!q) return;
  if (e.key === 'Enter') { e.preventDefault(); q.ok ? practiceNext() : practiceCheck(); return; }
  if (q.g.kind === 'choice' && !q.ok && /^[1-5]$/.test(e.key)) {
    const k = +e.key - 1;
    if (k < q.g.choices.length && !q.wrong.includes(k)) { q.picked = k; renderPracticeQ(); }
  }
}
function finishPractice() {
  const bq = LT.qs.find(x => x.bonus);
  let redeemed = false;
  if (bq) { if (bq.first) { LT.qs[bq.of].first = true; redeemed = true; } LT.qs = LT.qs.filter(x => !x.bonus); }
  const per = {};
  LT.qs.forEach(q => { const p = per[q.id] || (per[q.id] = { n: 0, c: 0 }); p.n++; if (q.first) p.c++; });
  const single = LT.ids.length === 1, changes = [];
  let bonus = 5;
  for (const [id, { n, c }] of Object.entries(per)) {
    const p = DB.practice[id] || (DB.practice[id] = { level: 0, rounds: 0, n: 0, c: 0 });
    const before = p.level || 0;
    let lv;
    if (single) lv = c === n ? (before >= 2 ? 3 : 2) : c >= n - 1 ? Math.max(before, 2) : (before === 3 ? 2 : Math.max(before, 1));
    else lv = c === n ? Math.min(3, Math.max(before, 1) + 1) : (before === 3 ? 2 : Math.max(before, 1));
    p.level = lv; p.rounds++; p.n += n; p.c += c; p.last = today(); p.lastTs = Date.now();
    if (lv > before) bonus += 10 * (lv - before);
    changes.push({ id, n, c, before, lv });
  }
  const total = LT.qs.length, good = LT.qs.filter(q => q.first).length;
  if (good === total) DB.xp.perfect = (DB.xp.perfect || 0) + 1;
  DB.xp.rounds = (DB.xp.rounds || 0) + 1;
  logRound(LT.qs, !!LT.exam);
  updateMiss(LT.qs);
  const streakMs = streakMilestoneNow();
  let exam = null;
  if (LT.exam) {
    const wrong = [...new Set(LT.qs.filter(q => !q.first).map(q => q.id))];
    exam = { ts: Date.now(), d: today(), subj: LT.exam.subj, name: LT.exam.name, n: total, c: good, sec: Math.round((Date.now() - LT.t0) / 1000), wrong };
    if (LT.exam.short) exam.short = 1;
    (DB.exams || (DB.exams = [])).push(exam);
    if (DB.exams.length > 60) DB.exams.splice(0, DB.exams.length - 60);
  }
  addXP(bonus); logAct(); save();
  LT.res = { changes, total, good, gained: (DB.xp.total || 0) - LT.xp0, exam, bonus: bq ? (redeemed ? 'ok' : 'miss') : '', streakMs };
  LT.qs = null;
  renderPractice();
}
function renderPracticeEnd() {
  const el = $('#v-luyen'), r = LT.res;
  if (r.exam) return renderExamEnd(el, r);
  const ratio = r.good / r.total, up = r.changes.some(c => c.lv > c.before);
  const face = ratio === 1 ? '🏆' : ratio >= .8 ? '🌟' : ratio >= .5 ? '💪' : '🌱';
  const msg = ratio === 1 ? 'Hoàn hảo! Không sai câu nào.' : ratio >= .8 ? 'Rất tốt! Sắp thành thạo rồi.' : ratio >= .5 ? 'Khá lắm! Luyện thêm một lượt nữa nhé.' : 'Không sao, xem gợi ý rồi thử lại là sẽ tiến bộ.';
  const rec = recommendSkill();
  el.innerHTML = `<div class="lt-main"><div class="lt-card lt-end">
    <div class="face">${face}</div>
    <h1>${msg}</h1>
    <p class="muted">${esc(LT.title)}</p>
    ${streakMsHTML(r.streakMs)}
    ${r.bonus === 'ok' ? '<p class="lt-bonus">🎁 Câu thưởng làm đúng, câu sai đã được xoá!</p>' : r.bonus === 'miss' ? '<p class="muted">🎁 Câu thưởng chưa đúng. Không sao, luyện thêm lượt nữa nhé.</p>' : ''}
    <div class="end-stats">
      <div><b>${r.good}/${r.total}</b><small>đúng ngay lần đầu</small></div>
      <div><b>+${r.gained} ⚡</b><small>điểm nhận được</small></div>
      <div><b>${xpToday()}/${+DB.settings.dailyGoal || 100}</b><small>mục tiêu hôm nay</small></div>
    </div>
    <div class="end-skills">${r.changes.map(c => `<div class="row-sk">
      <span class="sq" style="--c:${LEVELS[c.before].color}"></span>→<span class="sq" style="--c:${LEVELS[c.lv].color}"></span>
      <span class="nm">${esc(SKILL[c.id].name)}</span>
      <span class="${c.lv > c.before ? 'up' : c.lv < c.before ? 'down' : 'muted'}">${LEVELS[c.lv].name}${c.lv > c.before ? ' ⬆' : c.lv < c.before ? ' ⬇' : ''}</span>
      <small class="muted">${c.c}/${c.n}</small></div>`).join('')}</div>
    <div class="end-btns">
      <a class="btn" href="${esc(LT.back)}">← Quay lại</a>
      <button class="btn" data-practice="${LT.ids.join(',')}" data-ptitle="${esc(LT.title)}">🔁 Luyện thêm lượt nữa</button>
      ${rec && !(LT.ids.length === 1 && LT.ids[0] === rec.id) ? `<button class="btn primary" data-practice="${rec.id}">Tiếp: ${esc(rec.name)} →</button>` : ''}
    </div>
  </div></div>`;
  if (up || ratio === 1 || r.streakMs) { confetti(); sfx('win'); }
}
function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const colors = ['#f59e0b', '#2563eb', '#16a34a', '#db2777', '#7c3aed', '#0891b2'];
  for (let i = 0; i < 80; i++) {
    const s = document.createElement('i');
    s.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-delay:${Math.random() * .6}s;animation-duration:${1.8 + Math.random() * 1.4}s;transform:rotate(${Math.random() * 360}deg)`;
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3600);
}

/* bản đồ kỹ năng (trang ⚡ Luyện tập) */
function renderSkillMap() {
  const el = $('#v-luyen');
  const sid = SKILL_SUBJ.includes((location.hash.match(/^#\/luyen\/(\w+)/) || [])[1]) ? location.hash.split('/')[2] : 'toan';
  const sj = SUBJ[sid], pool = SKILLS.filter(s => s.subj === sid);
  const { units } = courseTree(sid);
  const items = skillItems(sid, units);
  const m = mastery(items), goal = +DB.settings.dailyGoal || 100;
  const groups = [];
  for (const u of units) {
    const keys = new Set([u.key, ...(u.lessons || []).map(l => l.key)]);
    const its = items.filter(x => keys.has(x.key));
    if (its.length) groups.push({ title: u.title, its });
  }
  const loose = items.filter(x => x.key === '_none');
  if (loose.length) groups.push({ title: 'Các dạng khác', its: loose });
  const rec = recommendSkill(sid), mix = mixedReviewIds(sid);
  el.innerHTML = `<div class="wrap">
    <div class="subj-tabs">${SKILL_SUBJ.map(k => { const n = SKILLS.filter(s => s.subj === k).length, ms = SKILLS.filter(s => s.subj === k && skLevel(s.id) === 3).length; return `<a href="#/luyen/${k}" class="${k === sid ? 'on' : ''}" style="--c:${SUBJ[k].color}">${SUBJ[k].icon} ${esc(({ khtn: 'KHTN', lsdl: 'Sử – Địa' })[k] || SUBJ[k].name)} <small>${ms}/${n}</small></a>`; }).join('')}</div>
    <div class="course-head"><div class="big">${sj.icon}</div><div style="flex:1"><h1>Luyện tập ${esc(sj.name)} 7</h1>
      <div class="muted">${pool.length} dạng bài theo ${sid === 'anh' ? '12 Unit của SGK' : 'từng bài SGK'}. Mỗi lần luyện là một đề mới, máy chấm ngay, có gợi ý từng bước.</div></div>
      ${missIds(sid).length ? `<button class="btn miss-btn" data-practice="${missIds(sid).join(',')}" data-ptitle="Làm lại câu sai – ${esc(sj.name)}">🔁 Làm lại câu sai <small>(${missIds(sid).length})</small></button>` : ''}
      ${mix.length ? `<button class="btn" data-practice="${mix.join(',')}" data-ptitle="Ôn tập hỗn hợp">🔀 Ôn hỗn hợp</button>` : ''}
      ${rec ? `<button class="btn primary" data-practice="${rec.id}">▶ Luyện tiếp: ${esc(rec.name)}</button>` : ''}</div>
    <div class="stats">
      <div class="stat"><div class="num">${m.counts[3]}<small class="muted">/${m.n}</small></div><div class="lbl">dạng đã thành thạo</div>${mbarHTML(m)}</div>
      <div class="stat"><div class="num">⚡ ${xpToday()}</div><div class="lbl">điểm hôm nay (mục tiêu ${goal})</div><div class="mbar"><i style="width:${Math.min(100, xpToday() / goal * 100)}%;background:#f59e0b"></i></div></div>
      <div class="stat"><div class="num">${m.pct}%</div><div class="lbl">mức thành thạo các dạng ${esc(sj.name)}</div></div>
    </div>
    <div class="panel" style="margin-bottom:16px">${legendHTML()}
      <p class="muted" style="margin:8px 0 0;font-size:13.5px">Luyện 1 dạng = 5 câu. Đúng 5/5 ngay lần đầu, không xem gợi ý → lên <b>Làm quen</b>, lượt sau lại 5/5 → <b>Thành thạo</b>. Ôn hỗn hợp và Kiểm tra chương cũng giúp lên cấp – sai thì có thể tụt cấp, nên nhớ ôn lại.</p></div>
    ${groups.map((g, gi) => { const gm = mastery(g.its); return `<div class="unit">
      <div class="unit-head"><h2>${esc(g.title)}</h2>
        <span style="display:flex;gap:8px;align-items:center"><span class="muted">${gm.counts[3]}/${gm.n} thành thạo</span>
        ${g.its.length > 1 ? `<button class="btn sm practice" data-practice="${g.its.map(x => x.id).join(',')}" data-ptitle="Kiểm tra: ${esc(g.title)}">🏁 Kiểm tra ${sid === 'anh' ? 'Unit' : 'chương'}</button>` : ''}</span></div>
      <div style="margin:8px 0 4px">${mbarHTML(gm)}</div>
      ${g.its.map(x => { const p = DB.practice[x.id]; return `<div class="sk-row">
        ${sqHTML(x)}<div class="nm">${esc(x.title)}<small class="muted"> · ${x.where}</small></div>
        <span class="lvname" style="--c:${LEVELS[x.level].color}">${LEVELS[x.level].name}</span>
        <small class="muted acc">${p ? `${p.c}/${p.n} đúng` : ''}</small>
        <button class="btn sm${x.level === 3 ? ' ghost' : ''}" data-practice="${x.id}">${x.level === 3 ? '🔁 Ôn' : x.level ? '▶ Luyện tiếp' : '▶ Bắt đầu'}</button></div>`; }).join('')}
    </div>`; }).join('')}
  </div>`;
}

/* bảng luyện tập trong Góc gia sư */
function tutorPracticeHTML() {
  const done = SKILLS.filter(s => DB.practice[s.id]);
  const items = allSkillItems(), m = mastery(items);
  return `<h2>⚡ Luyện tập tự chấm (Toán, Tiếng Anh, KHTN, Sử–Địa)</h2>
    <div class="panel" style="overflow:auto">
      <p style="margin-top:0">Đã luyện <b>${done.length}/${SKILLS.length}</b> dạng · thành thạo <b>${m.counts[3]}</b> · làm quen <b>${m.counts[2]}</b> · tổng <b>${DB.xp.rounds || 0}</b> lượt · ⚡ ${DB.xp.total || 0} điểm</p>
      ${done.length ? `<table class="tbl"><tr><th>Dạng bài</th><th>Môn · bài</th><th>Mức</th><th>Số lượt</th><th>Đúng ngay</th><th>Lần cuối</th><th></th></tr>
      ${done.sort((a, b) => (DB.practice[a.id].c / DB.practice[a.id].n) - (DB.practice[b.id].c / DB.practice[b.id].n)).map(s => { const p = DB.practice[s.id], acc = Math.round(p.c / Math.max(1, p.n) * 100); return `<tr>
        <td>${esc(s.name)}</td><td>${SUBJ[s.subj].icon} ${s.where}</td><td><span class="sq" style="--c:${LEVELS[p.level].color}"></span> ${LEVELS[p.level].name}</td>
        <td>${p.rounds}</td><td style="color:${acc < 60 ? 'var(--bad)' : acc < 80 ? 'var(--warn)' : 'var(--ok)'}">${acc}% (${p.c}/${p.n})</td><td>${fmtDate(p.last)}</td>
        <td><button class="btn sm ghost" data-practice="${s.id}">Thử</button></td></tr>`; }).join('')}</table>
      <p class="muted" style="font-size:13px;margin-bottom:0">Sắp xếp từ dạng em hay sai nhất. Dạng có tỉ lệ đúng dưới 60% nên giảng lại ở buổi học.</p>` : '<p class="muted" style="margin:0">Em chưa luyện dạng nào.</p>'}
    </div>`;
}

/* =====================================================================
   ÔN THI (cuối kỳ I…): phạm vi do gia sư đặt, điểm sẵn sàng, đề thi thử có tính giờ
   ===================================================================== */
const EXAM_DEF = () => ({ name: 'Cuối kỳ I', date: '', toan: [1, 19], anh: [1, 6], khtn: [1, 20] });
const examCfg = () => Object.assign(EXAM_DEF(), DB.settings.exam || {});
const EXAM_N = { toan: 20, anh: 20, khtn: 20 }, EXAM_MIN = { toan: 45, anh: 30, khtn: 30 };
const SHORT_N = { toan: 7, anh: 10, khtn: 10 }, SHORT_MIN = 15;
const skNum = s => +(s.bai || s.unit);
function examSkills(subj) {
  const r = examCfg()[subj]; if (!r) return [];
  return SKILLS.filter(s => s.subj === subj && skNum(s) >= +r[0] && skNum(s) <= +r[1]);
}
function readiness(list) { return list.length ? Math.round(list.reduce((t, s) => t + skLevel(s.id), 0) / (list.length * 3) * 100) : 0; }
function daysLeft() { const d = examCfg().date; return d ? Math.round((new Date(d + 'T00:00') - new Date(today() + 'T00:00')) / 864e5) : null; }
const fmtDur = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const acc = id => { const p = DB.practice[id]; return p && p.n ? p.c / p.n : 0; };
const fmtScore = (c, n) => (Math.round(c / n * 40) / 4).toLocaleString('vi-VN');
const lastExam = subj => (DB.exams || []).filter(e => e.subj === subj).slice(-1)[0] || null;
/* chỗ yếu: các dạng chưa thành thạo – dạng đã làm mà hay sai lên trước, rồi tới dạng chưa làm */
function weakIds(subj, n = 5) {
  const list = examSkills(subj);
  const notYet = list.filter(s => skLevel(s.id) < 3);
  const tried = notYet.filter(s => skLevel(s.id)).sort((a, b) => skLevel(a.id) - skLevel(b.id) || acc(a.id) - acc(b.id));
  const fresh = notYet.filter(s => !skLevel(s.id));
  let ids = [...tried, ...fresh].slice(0, n).map(s => s.id);
  if (!ids.length) ids = list.slice().sort((a, b) => (DB.practice[a.id].lastTs || 0) - (DB.practice[b.id].lastTs || 0)).slice(0, n).map(s => s.id);
  return ids;
}
/* đề thi thử: phủ đều các dạng trong phạm vi, dạng yếu có thể ra 2 câu, xếp theo thứ tự SGK */
function startExam(subj, short) {
  const list = examSkills(subj), N = short ? (SHORT_N[subj] || 10) : (EXAM_N[subj] || 20);
  if (!list.length) return toast('Chưa có dạng bài nào trong phạm vi thi');
  let order = shuffle(list.slice()).slice(0, N).map(s => s.id);
  const extra = shuffle(list.slice()).sort((a, b) => skLevel(a.id) - skLevel(b.id)).map(s => s.id);
  for (let k = 0; order.length < N; k++) order.push(extra[k % extra.length]);
  const idx = id => SKILLS.indexOf(SKILL[id]);
  order.sort((a, b) => idx(a) - idx(b));
  const c = examCfg();
  startPractice([...new Set(order)], `${short ? 'Đề ngắn 15 phút' : 'Đề thi thử ' + c.name} – ${SUBJ[subj].name}`, { order, exam: { subj, name: c.name, min: short ? SHORT_MIN : (EXAM_MIN[subj] || 30), short: !!short } });
}
setInterval(() => { const t = document.getElementById('ltTimer'); if (t && LT.qs && LT.exam) t.textContent = fmtDur(Date.now() - LT.t0); }, 1000);

function scopeText(subj) { const r = examCfg()[subj]; return subj === 'toan' ? `Bài ${r[0]}–${r[1]}` : `Unit ${r[0]}–${r[1]}`; }
/* việc nên làm hôm nay để ôn thi */
function examTodo() {
  const subs = SKILL_SUBJ.filter(sid => examSkills(sid).length).sort((a, b) => readiness(examSkills(a)) - readiness(examSkills(b)));
  for (const sid of subs) {
    const list = examSkills(sid), fresh = list.find(s => !skLevel(s.id));
    if (fresh) return { ic: '🎓', tx: `<b>Ôn thi ${SUBJ[sid].name}:</b> dạng chưa luyện – ${esc(fresh.name)} <small class="muted">· ${fresh.where}</small>`, btn: `<button class="btn primary" data-practice="${fresh.id}">Luyện ngay</button>` };
  }
  for (const sid of subs) {
    const le = lastExam(sid);
    if (!le || le.d !== today()) return { ic: '📝', tx: `<b>Làm một đề thi thử ${SUBJ[sid].name}</b> <small class="muted">· ${EXAM_N[sid]} câu, khoảng ${EXAM_MIN[sid]} phút${le ? ` · lần trước ${fmtScore(le.c, le.n)} điểm` : ''}</small>`, btn: `<button class="btn primary" data-exam="${sid}">Làm đề</button>` };
  }
  const sid = subs[0];
  return sid ? { ic: '🎯', tx: `<b>Ôn chỗ yếu ${SUBJ[sid].name}</b> <small class="muted">· 5 dạng em còn hay sai</small>`, btn: `<button class="btn primary" data-practice="${weakIds(sid).join(',')}" data-ptitle="Ôn chỗ yếu – ${SUBJ[sid].name}">Ôn ngay</button>` } : null;
}
function examBannerHTML() {
  const c = examCfg(), dl = daysLeft();
  if (dl != null && dl < 0) return '';
  const subs = SKILL_SUBJ.filter(sid => examSkills(sid).length);
  return `<a class="exam-banner" href="#/onthi">
    <span class="eb-ic">🎓</span>
    <span class="eb-tx"><b>Ôn thi ${esc(c.name)}</b>${dl != null ? ` · <span class="eb-dl">${dl === 0 ? 'thi hôm nay!' : 'còn ' + dl + ' ngày'}</span>` : ''}
      <small>${subs.map(sid => `${SUBJ[sid].icon} ${SUBJ[sid].name} sẵn sàng ${readiness(examSkills(sid))}%`).join(' · ')}</small></span>
    <span class="btn primary sm">Vào ôn thi →</span></a>`;
}

function renderExam() {
  const el = $('#v-onthi'), c = examCfg(), dl = daysLeft(), todo = examTodo();
  const subs = SKILL_SUBJ.filter(sid => examSkills(sid).length);
  const others = subjectsWithBooks().filter(s => !SKILL_SUBJ.includes(s.id));
  const hist = (DB.exams || []).slice().reverse().slice(0, 12);
  const t = today();
  el.innerHTML = `<div class="wrap">
    <div class="exam-hero">
      <div><h1>🎓 Ôn thi ${esc(c.name)}</h1>
        <div class="muted">Phạm vi: ${subs.map(sid => `${SUBJ[sid].icon} ${SUBJ[sid].name} ${scopeText(sid)}`).join(' · ')}${isTutor() ? '' : ' · gia sư đổi phạm vi trong Góc gia sư'}</div></div>
      <div class="exam-dl">${dl == null ? '<small>Chưa đặt ngày thi</small>' : dl < 0 ? '<small>Đã thi xong</small>' : `<b>${dl}</b><small>${dl === 0 ? 'thi hôm nay' : 'ngày nữa thi'}</small>`}</div>
    </div>
    ${todo ? `<div class="up-next"><div><small>Hôm nay nên làm</small><div class="tt">${todo.tx}</div></div>${todo.btn}</div>` : ''}
    <div class="exam-grid">${subs.map(sid => {
      const list = examSkills(sid), its = skillItems(sid).filter(x => list.some(s => s.id === x.id)), m = mastery(its), le = lastExam(sid);
      const { units } = courseTree(sid);
      const groups = units.map(u => { const ks = new Set([u.key, ...(u.lessons || []).map(l => l.key)]); return { title: u.title, its: its.filter(x => ks.has(x.key)) }; }).filter(g => g.its.length);
      const rd = readiness(list);
      return `<div class="esubj">
        <div class="es-head"><span class="ic" style="--c:${SUBJ[sid].color}22">${SUBJ[sid].icon}</span>
          <div style="flex:1"><b>${esc(SUBJ[sid].name)}</b> <small class="muted">${scopeText(sid)} · ${list.length} dạng</small>
            <div class="muted" style="font-size:13px">${m.counts[3]} thành thạo · ${m.counts[2]} làm quen · ${m.counts[0]} chưa làm${le ? ` · đề gần nhất <b>${fmtScore(le.c, le.n)}</b>/10` : ''}</div></div>
          <div class="rd" style="--p:${rd}" title="Mức sẵn sàng: trung bình mức thành thạo các dạng trong phạm vi thi"><b>${rd}%</b><small>sẵn sàng</small></div></div>
        ${mbarHTML(m)}
        <div class="es-btns">
          <button class="btn primary" data-exam="${sid}">📝 Đề thi thử <small>(${EXAM_N[sid]} câu · ~${EXAM_MIN[sid]} phút)</small></button>
          <button class="btn" data-exam="${sid}" data-short="1">⏱️ Đề ngắn <small>(${SHORT_N[sid] || 10} câu · ~${SHORT_MIN} phút)</small></button>
          <button class="btn" data-practice="${weakIds(sid).join(',')}" data-ptitle="Ôn chỗ yếu – ${SUBJ[sid].name}">🎯 Ôn chỗ yếu</button></div>
        <div class="es-ch">${groups.map(g => { const gm = mastery(g.its); return `<div class="ch-row">
          <span class="nm">${esc(g.title)}</span>
          <span class="sqs">${g.its.map(sqHTML).join('')}</span>
          <button class="btn sm ghost" data-practice="${g.its.map(x => x.id).join(',')}" data-ptitle="Kiểm tra: ${esc(g.title)}" title="${gm.counts[3]}/${gm.n} thành thạo">🏁 Kiểm tra</button></div>`; }).join('')}</div>
      </div>`; }).join('')}</div>

    ${others.length ? `<h2>Các môn khác: ôn bằng ghi chú và thẻ nhớ</h2>
    <div class="exam-others">${others.map(s => { const nn = DB.notes.filter(n => subjOfItem(n) === s.id).length, cs = DB.cards.filter(x => subjOfItem(x) === s.id), due = cs.filter(x => x.due <= t).length; return `<div class="eo">
      <span class="ic" style="--c:${s.color}22">${s.icon}</span><div style="flex:1"><b>${esc(s.name)}</b><div class="muted" style="font-size:13px">${nn} ghi chú · ${cs.length} thẻ nhớ${due ? ` · <b>${due} đến hạn</b>` : ''}</div></div>
      ${nn ? `<button class="btn sm" data-rvsubj="${s.id}">📝 Đề cương</button>` : `<a class="btn sm ghost" href="#/mon/${s.id}">Mở sách ghi chú</a>`}</div>`; }).join('')}</div>
    <p class="muted" style="font-size:13.5px">Môn không tự chấm thì em ôn như sau: đọc lại bài trong SGK, khoanh ý chính và tạo ghi chú hoặc thẻ nhớ. Sau đó in <b>Đề cương</b> ra để học thuộc.</p>` : ''}

    <h2>Lịch sử đề thi thử</h2>
    <div class="panel" style="overflow:auto">${hist.length ? `<table class="tbl"><tr><th>Ngày</th><th>Môn</th><th>Điểm</th><th>Đúng</th><th>Thời gian</th><th>Dạng còn sai</th></tr>
      ${hist.map(e => { const sc = e.c / e.n; return `<tr><td>${fmtDate(e.d)}</td><td>${SUBJ[e.subj].icon} ${esc(SUBJ[e.subj].name)}${e.short ? ' <small class="muted">· đề ngắn</small>' : ''}</td>
        <td><b style="color:${sc >= .8 ? 'var(--ok)' : sc >= .5 ? 'var(--warn)' : 'var(--bad)'}">${fmtScore(e.c, e.n)}</b></td><td>${e.c}/${e.n}</td><td>${fmtDur(e.sec * 1000)}</td>
        <td>${e.wrong.length ? `<button class="btn sm ghost" data-practice="${e.wrong.join(',')}" data-ptitle="Ôn các dạng sai">${e.wrong.length} dạng · ôn lại</button>` : '–'}</td></tr>`; }).join('')}</table>`
      : '<p class="muted" style="margin:0">Em chưa làm đề thi thử nào. Nên làm ít nhất 1 đề mỗi môn mỗi tuần, và thêm vài đề trong tuần trước khi thi.</p>'}</div>
  </div>`;
  $$('[data-rvsubj]', el).forEach(b => (b.onclick = () => { FR.subject = b.dataset.rvsubj; FR.lesson = ''; location.hash = '#/ontap'; }));
}
function renderExamEnd(el, r) {
  const e = r.exam, sc = e.c / e.n;
  if (r.streakMs) setTimeout(() => { confetti(); sfx('win'); }, 50);
  const face = sc >= .9 ? '🏆' : sc >= .8 ? '🌟' : sc >= .5 ? '💪' : '🌱';
  const msg = sc >= .9 ? 'Xuất sắc! Em đã sẵn sàng.' : sc >= .8 ? 'Rất tốt! Ôn thêm vài dạng còn sai là chắc.' : sc >= .5 ? 'Khá! Ôn lại các dạng sai rồi làm đề khác nhé.' : 'Chưa sao, ôn từng dạng sai rồi làm lại đề.';
  const prev = (DB.exams || []).filter(x => x.subj === e.subj && x !== e).slice(-1)[0];
  el.innerHTML = `<div class="lt-main"><div class="lt-card lt-end">
    <div class="face">${face}</div>
    <h1>${msg}</h1>
    <p class="muted">${esc(LT.title)}</p>
    ${streakMsHTML(r.streakMs)}
    <div class="end-stats">
      <div><b style="font-size:34px">${fmtScore(e.c, e.n)}</b><small>điểm (thang 10)${prev ? ` · lần trước ${fmtScore(prev.c, prev.n)}` : ''}</small></div>
      <div><b>${e.c}/${e.n}</b><small>câu đúng</small></div>
      <div><b>${fmtDur(e.sec * 1000)}</b><small>thời gian làm</small></div>
    </div>
    ${e.wrong.length ? `<h3 style="margin:14px 0 6px;text-align:left">Dạng cần ôn lại (${e.wrong.length})</h3>
    <div class="end-skills">${e.wrong.map(id => `<div class="row-sk"><span class="sq" style="--c:${LEVELS[skLevel(id)].color}"></span><span class="nm">${esc(SKILL[id].name)}</span><small class="muted">${SKILL[id].where}</small>
      <button class="btn sm" data-practice="${id}">Luyện</button></div>`).join('')}</div>` : '<p>Không sai câu nào! 🎉</p>'}
    <div class="end-btns">
      <a class="btn" href="#/onthi">← Trang ôn thi</a>
      ${e.wrong.length ? `<button class="btn primary" data-practice="${e.wrong.join(',')}" data-ptitle="Ôn các dạng sai trong đề">🎯 Ôn tất cả dạng sai</button>` : ''}
      <button class="btn" data-exam="${e.subj}"${e.short ? ' data-short="1"' : ''}>📝 Làm đề khác</button>
    </div>
  </div></div>`;
  if (sc >= .8) confetti();
}
/* cài đặt kỳ thi (Góc gia sư) */
function examSettingsHTML() {
  const c = examCfg();
  const rng = (sid, lbl, max) => `<label>${lbl} từ<input id="ex_${sid}0" type="number" min="1" max="${max}" value="${c[sid][0]}" style="width:70px"></label>
    <label>đến<input id="ex_${sid}1" type="number" min="1" max="${max}" value="${c[sid][1]}" style="width:70px"></label>`;
  return `<h3 style="margin:14px 0 6px">🎓 Kỳ thi đang ôn</h3>
    <div class="row">
      <label>Tên kỳ thi<input id="exName" value="${esc(c.name)}" placeholder="Cuối kỳ I"></label>
      <label>Ngày thi<input id="exDate" type="date" value="${esc(c.date)}"></label>
      ${rng('toan', 'Toán: Bài', 37)} ${rng('anh', 'Tiếng Anh: Unit', 12)} ${rng('khtn', 'KHTN: Bài', 42)}</div>
    <p class="muted" style="font-size:13px;margin:0 0 10px">Gợi ý phạm vi: Giữa kỳ I – Toán Bài 1–10, Anh Unit 1–3 · Cuối kỳ I – Bài 1–19, Unit 1–6, KHTN Bài 1–20 · Giữa kỳ II – Bài 20–30, Unit 7–9 · Cuối kỳ II – Bài 20–37, Unit 7–12, KHTN Bài 21–42.</p>`;
}
function readExamSettings() {
  const v = id => Math.max(1, +$(id).value || 1);
  const r = (sid) => { const a = v('#ex_' + sid + '0'), b = v('#ex_' + sid + '1'); return [Math.min(a, b), Math.max(a, b)]; };
  DB.settings.exam = { name: $('#exName').value.trim() || 'Cuối kỳ I', date: $('#exDate').value, toan: r('toan'), anh: r('anh'), khtn: r('khtn') };
}

/* huy hiệu */
const BADGES = [
  { ic: '🌱', name: 'Khởi động', desc: 'Hoàn thành lượt luyện tập đầu tiên', ok: s => s.rounds >= 1 },
  { ic: '🎯', name: 'Mắt tinh tay chắc', desc: 'Một lượt đúng hết ngay lần đầu, không gợi ý', ok: s => s.perfect >= 1 },
  { ic: '⭐', name: 'Thành thạo đầu tiên', desc: 'Thành thạo 1 dạng bài', ok: s => s.mastered >= 1 },
  { ic: '🌟', name: 'Mười ngôi sao', desc: 'Thành thạo 10 dạng bài', ok: s => s.mastered >= 10 },
  { ic: '🏆', name: 'Chinh phục chương', desc: 'Thành thạo mọi dạng của một chương', ok: s => s.fullUnit },
  { ic: '🔥', name: 'Lửa 3 ngày', desc: 'Học 3 ngày liên tiếp', ok: s => s.best >= 3 },
  { ic: '💎', name: 'Bền bỉ cả tuần', desc: 'Học 7 ngày liên tiếp', ok: s => s.best >= 7 },
  { ic: '⭐', name: 'Nhím ngôi sao', desc: 'Học 14 ngày liên tiếp', ok: s => s.best >= 14 },
  { ic: '👑', name: 'Nhím vua', desc: 'Học 30 ngày liên tiếp', ok: s => s.best >= 30 },
  { ic: '📅', name: 'Về đích', desc: 'Đạt mục tiêu điểm của một ngày', ok: s => s.goalDays >= 1 },
  { ic: '⚡', name: 'Nghìn điểm', desc: 'Tích luỹ 1.000 điểm', ok: s => s.total >= 1000 },
  { ic: '📝', name: 'Chăm ghi chép', desc: 'Có 20 ghi chú ôn tập', ok: s => s.notes >= 20 },
  { ic: '🧠', name: 'Trí nhớ tốt', desc: '10 thẻ nhớ lên hộp 4 trở lên', ok: s => s.strongCards >= 10 },
  { ic: '✏️', name: 'Chăm làm bài', desc: 'Nộp 10 bài tập trong sách', ok: s => s.submitted >= 10 },
];
function badgeStats() {
  const goal = +DB.settings.dailyGoal || 100;
  const items = allSkillItems();
  const fullUnit = SKILL_SUBJ.some(sid => courseTree(sid).units.some(u => { const ks = new Set([u.key, ...(u.lessons || []).map(l => l.key)]); const its = items.filter(x => ks.has(x.key)); return its.length && its.every(x => x.level === 3); }));
  return {
    rounds: DB.xp.rounds || 0, perfect: DB.xp.perfect || 0, mastered: items.filter(x => x.level === 3).length, fullUnit,
    best: bestStreak(), goalDays: Object.values(DB.xp.days).filter(v => v >= goal).length, total: DB.xp.total || 0,
    notes: DB.notes.length, strongCards: DB.cards.filter(c => (c.box || 1) >= 4).length, submitted: DB.exercises.filter(x => x.submittedAt).length,
  };
}

/* =====================================================================
   ĐIỀU HƯỚNG
   ===================================================================== */
const VIEWS = { tongquan: renderHome, luyen: renderPractice, mon: renderCourses, thuvien: renderLibrary, doc: renderReaderView, baitap: renderExercises, ontap: renderReview, flashcard: renderCards, giasu: renderTutor, onthi: renderExam, traodoi: renderExchange, baocao: renderReport };
function currentView() { const v = (location.hash.match(/^#\/(\w+)/) || [])[1]; return VIEWS[v] ? v : 'tongquan'; }
function route() {
  const name = currentView();
  $$('.view').forEach(e => (e.hidden = e.id !== 'v-' + name));
  $$('nav a').forEach(a => a.classList.toggle('active', a.dataset.v === name));
  navSheetSync(name);
  navHint(true);
  hidePop();
  VIEWS[name]();
}
window.addEventListener('hashchange', route);

document.addEventListener('click', e => {
  const op = e.target.closest('[data-open]');
  if (op) { e.preventDefault(); if ($('#modal').open) $('#modal').close(); openBook(op.dataset.open, +op.dataset.page || 0); return; }
  const pr = e.target.closest('[data-practice]');
  const exb = e.target.closest('[data-exam]');
  if (exb) { e.preventDefault(); if ($('#modal').open) $('#modal').close(); startExam(exb.dataset.exam, !!exb.dataset.short); return; }
  if (pr) { e.preventDefault(); if ($('#modal').open) $('#modal').close(); startPractice(pr.dataset.practice.split(','), pr.dataset.ptitle); return; }
  const ex = e.target.closest('[data-ex]');
  if (ex) { openExercise(ex.dataset.ex); return; }
  const it = e.target.closest('[data-item]');
  if (it) {
    const [t, id] = it.dataset.item.split(':');
    const o = (t === 'note' ? DB.notes : t === 'ex' ? DB.exercises : DB.cards).find(x => x.id === id);
    if (o) openItem(t, o);
  }
});
document.addEventListener('keydown', e => {
  if ($('#modal').open) return;
  if (e.target.closest('input, textarea, select') && !(e.key === 'Enter' && e.target.id === 'ltIn')) return;
  const v = currentView();
  if (v === 'doc' && R.pdf) {
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goPage(R.page - 1); }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goPage(R.page + 1); }
  }
  if (v === 'luyen' && LT.qs) practiceKey(e);
  if (v === 'flashcard' && FC.queue) {
    if (e.key === ' ' && !FC.flipped) { e.preventDefault(); FC.flipped = true; renderSession(); }
    else if (FC.flipped && e.key === '1') answerCard(false);
    else if (FC.flipped && e.key === '2') answerCard(true);
  }
});

let APP_VER = '';
async function init() {
  try { const r = await fetch('phien-ban.txt', { cache: 'no-store' }); if (r.ok) APP_VER = (await r.text()).trim(); } catch { /* */ }
  await loadDB();
  if (PHONE) { setSaveState('phone'); registerSW(); }
  else if (!SERVER) { $('#serverBanner').hidden = false; setSaveState('local'); } else setSaveState('ok');
  try { await loadFiles(); } catch (e) { console.error(e); }
  setTutor(isTutor());
  initReader();
  route();
}
init();

/* điện thoại: thanh menu dưới cuộn ngang được – làm mờ mép phải khi còn mục khuất, và đưa mục đang mở vào giữa */
function navHint(center) {
  const n = document.querySelector('.topbar nav');
  if (!n) return;
  if (center) { const a = n.querySelector('a.active'); if (a && n.scrollWidth > n.clientWidth) n.scrollTo({ left: a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); }
  const upd = () => document.body.classList.toggle('navmore', getComputedStyle(n).position === 'fixed' && n.scrollLeft + n.clientWidth < n.scrollWidth - 8);
  upd(); setTimeout(upd, 400);
}
document.querySelector('.topbar nav')?.addEventListener('scroll', () => navHint(false), { passive: true });
window.addEventListener('resize', () => navHint(false));

/* =====================================================================
   SỔ CÂU SAI: dạng nào làm sai (lần đầu) thì ghi lại, làm đúng thì gạch bớt.
   DB.miss[id] = { c: số lần cần làm đúng nữa (0–2), ts }  – c = 0 là đã sạch
   ===================================================================== */
function updateMiss(qs) {
  const M = DB.miss || (DB.miss = {}), now = Date.now();
  qs.forEach(q => {
    const m = M[q.id];
    if (!q.first) M[q.id] = { c: Math.min(2, (m ? m.c : 0) + 1), ts: now };
    else if (m && m.c > 0) M[q.id] = { c: m.c - 1, ts: now };
  });
}
function missIds(subj, n = 10) {
  const M = DB.miss || {};
  return Object.keys(M).filter(id => M[id].c > 0 && SKILL[id] && (!subj || SKILL[id].subj === subj))
    .sort((a, b) => M[b].c - M[a].c || M[b].ts - M[a].ts).slice(0, n);
}
function missBookHTML() {
  const all = missIds(null, 99);
  if (!all.length) return '';
  const by = {};
  all.forEach(id => { const sj = SKILL[id].subj; by[sj] = (by[sj] || 0) + 1; });
  return `<div class="miss-book"><span class="mb-ic">📕</span>
    <span class="mb-tx"><b>Sổ câu sai: ${all.length} dạng em còn hay sai</b>
      <small>${Object.entries(by).map(([sj, k]) => `${SUBJ[sj].icon} ${k}`).join(' · ')} · làm đúng 1–2 lần là dạng đó được gạch khỏi sổ</small></span>
    <button class="btn primary sm" data-practice="${missIds().join(',')}" data-ptitle="Làm lại câu sai">🔁 Làm lại</button></div>`;
}

/* =====================================================================
   CHUỖI NGÀY HỌC: mốc thưởng (mỗi mốc mở khoá một chú nhím)
   ===================================================================== */
const STREAK_MS = [
  { d: 3, ic: '🌱', name: 'Nhím con' }, { d: 7, ic: '🦔', name: 'Nhím chăm chỉ' }, { d: 14, ic: '⭐', name: 'Nhím ngôi sao' },
  { d: 30, ic: '👑', name: 'Nhím vua' }, { d: 60, ic: '💎', name: 'Nhím kim cương' }, { d: 100, ic: '🏆', name: 'Nhím huyền thoại' },
];
/* gọi sau khi ghi hoạt động hôm nay: trả về mốc vừa đạt (chỉ một lần mỗi mốc mỗi chuỗi) */
function streakMilestoneNow() {
  const n = calcStreak(), ms = STREAK_MS.filter(m => m.d === n)[0];
  if (!ms) return null;
  const key = today() + ':' + n;
  if (DB.streakSeen === key) return null;
  DB.streakSeen = key;
  return ms;
}
function streakMsHTML(ms) {
  if (!ms) return '';
  const nx = STREAK_MS.find(m => m.d > ms.d);
  return `<div class="streak-ms"><span class="sm-ic">${ms.ic}</span><span><b>🔥 ${ms.d} ngày học liên tiếp!</b>
    <small>Em mở khoá <b>${esc(ms.name)}</b>.${nx ? ` Mốc tiếp theo: ${nx.ic} ${nx.d} ngày.` : ''}</small></span></div>`;
}
function nextMsText() {
  const n = calcStreak(), nx = STREAK_MS.find(m => m.d > n);
  if (!nx) return '';
  const learnedToday = !!DB.activity[today()];
  return `<br>${!learnedToday && n ? '<b style="color:#c2410c">Học hôm nay để giữ chuỗi!</b> · ' : ''}Mốc tiếp: ${nx.ic} ${nx.d} ngày (còn ${nx.d - n})`;
}

/* =====================================================================
   MENU GỌN TRÊN ĐIỆN THOẠI: 4 mục chính + nút ☰ Thêm mở bảng các mục còn lại
   ===================================================================== */
function navSheetSync(name) {
  const sh = $('#navSheet'), btn = $('#navMore');
  if (!sh || !btn) return;
  if (!sh.dataset.built) {
    sh.innerHTML = '<div class="ns-grid">' + $$('.topbar nav a:not(.m-main)').map(a => `<a href="${a.getAttribute('href')}" data-v="${a.dataset.v}"${a.classList.contains('tutor-link') ? ' class="tutor-link"' : ''}>${a.innerHTML}</a>`).join('') + '</div>';
    sh.dataset.built = '1';
    btn.onclick = () => navSheetOpen(sh.hidden);
    sh.onclick = e => { if (e.target === sh || e.target.closest('a')) navSheetOpen(false); };
  }
  $$('a', sh).forEach(a => a.classList.toggle('active', a.dataset.v === name));
  const inMain = !!$(`.topbar nav a.m-main[data-v="${name}"]`);
  btn.classList.toggle('active', !inMain);
  navSheetOpen(false);
}
function navSheetOpen(on) {
  const sh = $('#navSheet'); if (!sh) return;
  sh.hidden = !on;
  document.body.classList.toggle('nav-open', !!on);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) navSheetOpen(false); });
