/* =====================================================================
   CHẾ ĐỘ ĐIỆN THOẠI (không có máy chủ Python)
   - Dữ liệu học + sách PDF lưu trong bộ nhớ trình duyệt của điện thoại (IndexedDB)
   - Trao đổi tiến trình với gia sư bằng file .json (gửi qua Zalo), gộp 2 chiều, không xoá mất gì
   ===================================================================== */
let PHONE = false;

/* ---------- IndexedDB ---------- */
const IDB = {
  _db: null,
  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((ok, bad) => {
      const rq = indexedDB.open('nhim', 1);
      rq.onupgradeneeded = () => { const d = rq.result; for (const s of ['kv', 'books']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s); };
      rq.onsuccess = () => { this._db = rq.result; ok(this._db); };
      rq.onerror = () => bad(rq.error);
    });
  },
  async run(store, mode, fn) {
    const d = await this.open();
    return new Promise((ok, bad) => {
      const tx = d.transaction(store, mode), st = tx.objectStore(store);
      const rq = fn(st);
      tx.oncomplete = () => ok(rq && rq.result);
      tx.onerror = tx.onabort = () => bad(tx.error);
    });
  },
  get(store, k) { return this.run(store, 'readonly', s => s.get(k)); },
  put(store, k, v) { return this.run(store, 'readwrite', s => s.put(v, k)); },
  del(store, k) { return this.run(store, 'readwrite', s => s.delete(k)); },
  keys(store) { return this.run(store, 'readonly', s => s.getAllKeys()); },
};

/* ---------- lưu dữ liệu trên điện thoại ---------- */
let phoneTimer = null;
function phoneSave() {
  clearTimeout(phoneTimer);
  phoneTimer = setTimeout(phoneFlush, 300);
}
async function phoneFlush() {
  clearTimeout(phoneTimer); phoneTimer = null;
  try { await IDB.put('kv', 'db', JSON.parse(JSON.stringify(DB))); setSaveState('phone'); }
  catch (e) { console.error(e); setSaveState('err'); }
}
document.addEventListener('visibilitychange', () => { if (PHONE && phoneTimer && document.visibilityState === 'hidden') phoneFlush(); });
async function phoneLoad() {
  try { return await IDB.get('kv', 'db'); } catch { return null; }
}
async function askPersist() {
  try { if (navigator.storage && navigator.storage.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch { /* */ }
}

/* ---------- sách trên điện thoại ---------- */
async function phoneListBooks() {
  const meta = (await IDB.get('kv', 'books')) || {};
  return Object.keys(meta).sort().map(name => ({ path: name, name, size: meta[name].size }));
}
async function phoneAddBooks(fileList) {
  const meta = (await IDB.get('kv', 'books')) || {};
  let n = 0;
  for (const f of fileList) {
    if (!/\.pdf$/i.test(f.name)) continue;
    toast(`Đang chép ${f.name}…`);
    await IDB.put('books', f.name, f);
    meta[f.name] = { size: f.size, added: Date.now() };
    n++;
  }
  await IDB.put('kv', 'books', meta);
  askPersist();
  return n;
}
async function phoneRemoveBook(name) {
  const meta = (await IDB.get('kv', 'books')) || {};
  delete meta[name];
  await IDB.del('books', name);
  await IDB.put('kv', 'books', meta);
}
async function phoneBookData(p) {
  const blob = await IDB.get('books', p);
  if (!blob) throw new Error('Sách này chưa được chép vào điện thoại');
  return new Uint8Array(await blob.arrayBuffer());
}
function addBooksInputHTML(id, label) {
  return `<label class="btn primary" style="display:inline-block;margin:0">${label}<input type="file" id="${id}" accept="application/pdf,.pdf" multiple hidden></label>`;
}
function bindAddBooks(id, after) {
  const inp = document.getElementById(id); if (!inp) return;
  inp.onchange = async e => {
    const fs = [...e.target.files]; if (!fs.length) return;
    try { const n = await phoneAddBooks(fs); await loadFiles(); toast(`Đã thêm ${n} cuốn sách`); }
    catch (err) { alert('Không chép được sách: ' + (err.message || err) + '\nCó thể điện thoại đã đầy bộ nhớ.'); }
    after && after();
  };
}

/* ---------- gửi / nhận tiến trình ---------- */
const SYNC_KEY = 'nhim-sync';
const syncInfo = () => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch { return {}; } };
const setSync = o => { try { localStorage.setItem(SYNC_KEY, JSON.stringify(Object.assign(syncInfo(), o))); } catch { /* */ } };
const ago = ts => { if (!ts) return 'chưa lần nào'; const d = Math.floor((Date.now() - ts) / 864e5); return d <= 0 ? 'hôm nay' : d === 1 ? 'hôm qua' : d + ' ngày trước'; };

async function toDataUrl(src) {
  const b = await (await fetch(src)).blob();
  return new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
}
async function buildExport() {
  const db = JSON.parse(JSON.stringify(DB));
  // ảnh đoạn trích trên máy tính nằm trong _du-lieu/anh → nhúng thẳng vào file để điện thoại xem được
  for (const list of [db.notes, db.exercises, db.cards]) for (const o of list || []) {
    if (o.img && !o.img.startsWith('data:')) { try { o.img = await toDataUrl(o.img); } catch { /* bỏ ảnh lỗi */ } }
  }
  return { kind: 'nhim-tien-trinh', v: 1, from: PHONE ? 'hocsinh' : 'giasu', at: Date.now(), app: APP_VER, db };
}
async function shareExport() {
  if (PHONE && phoneTimer) await phoneFlush();
  const p = await buildExport();
  const who = PHONE ? (DB.settings.studentName || 'hoc-sinh') : 'gia-su';
  const slug = normalize(who).replace(/ /g, '-') || 'hoc-sinh';
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
  const name = `Nhim-${PHONE ? 'tu' : 'cho'}-${slug}-${stamp}.json`;
  const file = new File([JSON.stringify(p)], name, { type: 'application/json' });
  setSync({ sentAt: Date.now() });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Tiến trình học Nhím' }); toast('Đã mở chia sẻ – chọn Zalo để gửi'); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Đã lưu file ' + name + ' – gửi file này qua Zalo');
}

const stampOf = o => o.updated || o.created || 0;
function mergeList(mine, theirs, del, stat) {
  const map = new Map((mine || []).map(x => [x.id, x]));
  for (const x of theirs || []) {
    if (!x || !x.id || del[x.id]) continue;
    const y = map.get(x.id);
    if (!y) { map.set(x.id, x); stat.add++; }
    else if (stampOf(x) > stampOf(y)) {
      if (y.reply && !x.reply) x.reply = y.reply;
      map.set(x.id, x); stat.upd++;
    }
  }
  return [...map.values()].filter(x => !del[x.id]);
}
const maxMap = (a, b) => { const o = Object.assign({}, a || {}); for (const [k, v] of Object.entries(b || {})) o[k] = Math.max(o[k] || 0, v || 0); return o; };
/* gộp dữ liệu nhận được vào DB. Không xoá gì, trừ mục đã bị xoá có chủ ý ở một bên. */
function mergeDB(inc, fromTutor) {
  const st = { add: 0, upd: 0 };
  const del = Object.assign({}, DB.deleted || {}, inc.deleted || {});
  DB.deleted = del;
  DB.notes = mergeList(DB.notes, inc.notes, del, st);
  DB.exercises = mergeList(DB.exercises, inc.exercises, del, st);
  DB.cards = mergeList(DB.cards, inc.cards, del, st);
  for (const [id, p] of Object.entries(inc.practice || {})) {
    const q = DB.practice[id];
    if (!q || (p.lastTs || 0) > (q.lastTs || 0)) DB.practice[id] = p;
  }
  const x = inc.xp || {};
  DB.xp = { total: Math.max(DB.xp.total || 0, x.total || 0), days: maxMap(DB.xp.days, x.days), perfect: Math.max(DB.xp.perfect || 0, x.perfect || 0), rounds: Math.max(DB.xp.rounds || 0, x.rounds || 0) };
  DB.activity = maxMap(DB.activity, inc.activity);
  const M = DB.miss || (DB.miss = {});
  for (const [id, m] of Object.entries(inc.miss || {})) if (!M[id] || (m.ts || 0) > (M[id].ts || 0)) M[id] = m;
  const ex = new Map((DB.exams || []).map(e => [e.ts, e]));
  for (const e of inc.exams || []) if (!ex.has(e.ts)) { ex.set(e.ts, e); st.add++; }
  DB.exams = [...ex.values()].sort((a, b) => a.ts - b.ts).slice(-60);
  const pl = new Map((DB.plog || []).map(r => [r.ts, r]));
  for (const r of inc.plog || []) if (!pl.has(r.ts)) pl.set(r.ts, r);
  DB.plog = [...pl.values()].sort((a, b) => a.ts - b.ts).slice(-800);
  for (const [p, b] of Object.entries(inc.books || {})) {
    const mine = DB.books[p];
    if (!mine) DB.books[p] = b;
    else if (fromTutor) { const lp = mine.lastPage; Object.assign(mine, b); mine.lastPage = lp; }
  }
  if (fromTutor) Object.assign(DB.settings, inc.settings || {});
  else for (const [k, v] of Object.entries(inc.settings || {})) if (DB.settings[k] == null || DB.settings[k] === '') DB.settings[k] = v;
  if (!DB.last && inc.last) DB.last = inc.last;
  return st;
}
async function importExport(file) {
  let p;
  try { p = JSON.parse(await file.text()); } catch { return alert('File này không đọc được. Hãy chọn đúng file Nhim-….json nhận qua Zalo.'); }
  if (!p || p.kind !== 'nhim-tien-trinh' || !p.db) return alert('Đây không phải file tiến trình của app Nhím.');
  const fromTutor = p.from === 'giasu';
  if (PHONE && !fromTutor && !confirm('File này do một điện thoại khác gửi (không phải của gia sư). Vẫn gộp vào?')) return;
  if (!PHONE && fromTutor && !confirm('File này do máy gia sư tạo (không phải từ điện thoại học sinh). Vẫn gộp vào?')) return;
  const before = JSON.stringify(DB);
  const st = mergeDB(p.db, fromTutor);
  // máy tính: ảnh nhúng trong file → lưu thành file ảnh trong _du-lieu/anh
  if (SERVER) for (const o of [...DB.notes, ...DB.exercises, ...DB.cards]) if (o.img && o.img.startsWith('data:')) { o._dataUrl = o.img; delete o.img; await persistClip(o); }
  setSync({ gotAt: Date.now(), gotFrom: p.from, gotFileAt: p.at });
  if (JSON.stringify(DB) !== before) save();
  if (PHONE) { await loadFiles(); askPersist(); }
  toast(`Đã nhận: ${st.add} mục mới, ${st.upd} mục cập nhật`);
  return st;
}

/* ---------- trang 🔄 Trao đổi ---------- */
async function renderExchange() {
  const el = $('#v-traodoi'), s = syncInfo();
  const other = PHONE ? 'gia sư' : 'học sinh';
  let storeTx = '';
  if (PHONE && navigator.storage && navigator.storage.estimate) {
    try { const e = await navigator.storage.estimate(), per = navigator.storage.persisted ? await navigator.storage.persisted() : false; storeTx = `Đang dùng ${Math.round(e.usage / 1048576)} MB bộ nhớ · ${per ? '🔒 dữ liệu được giữ cố định' : 'chưa khoá giữ dữ liệu'}`; } catch { /* */ }
  }
  el.innerHTML = `<div class="wrap">
    <h1>🔄 Trao đổi với ${other}</h1>
    <p class="muted" style="margin-top:0">${PHONE
      ? 'Tiến trình học lưu ngay trên điện thoại này. Thỉnh thoảng gửi cho gia sư để thầy/cô xem, chấm bài và giữ một bản sao lưu.'
      : 'Nhận file tiến trình từ điện thoại học sinh để xem và chấm. Sau đó gửi lại để em nhận nhận xét, bài được giao và cài đặt kỳ thi.'}</p>
    <div class="xch">
      <div class="xbox"><div class="xic">📤</div><b>Gửi tiến trình cho ${other}</b>
        <small class="muted">Tạo một file rồi mở Zalo để gửi. Lần gửi gần nhất: ${ago(s.sentAt)}</small>
        <button class="btn primary big" id="xSend">📤 Gửi qua Zalo</button></div>
      <div class="xbox"><div class="xic">📥</div><b>Nhận tiến trình từ ${other}</b>
        <small class="muted">Chọn file <code>Nhim-….json</code> vừa nhận qua Zalo. App sẽ <b>gộp</b> vào, không xoá gì. Lần nhận gần nhất: ${ago(s.gotAt)}</small>
        <label class="btn big">📥 Chọn file nhận được<input type="file" id="xGet" accept=".json,application/json" hidden></label></div>
    </div>
    ${PHONE ? `<h2>📚 Sách trên điện thoại (${FILES.length} cuốn)</h2>
    <div class="panel">
      ${FILES.length ? `<ul class="xbooks">${FILES.map(f => `<li><span>${esc(bookTitle(f.path))}</span><small class="muted">${Math.round(f.size / 1048576)} MB</small><button class="btn sm ghost" data-rmbook="${esc(f.path)}" title="Xoá sách khỏi điện thoại">✕</button></li>`).join('')}</ul>`
        : '<p style="margin-top:0">Chưa có sách. Gia sư gửi các file PDF qua Zalo (hoặc chép bằng cáp USB), rồi em bấm nút dưới đây và chọn các file đó, chọn được nhiều cuốn một lúc.</p>'}
      ${addBooksInputHTML('xBooks', '➕ Thêm sách PDF')}
      ${storeTx ? `<p class="muted" style="font-size:13px;margin-bottom:0">${storeTx}</p>` : ''}
    </div>` : ''}
    <details class="panel tips"><summary><b>Cách làm từng bước</b></summary><ol>
      ${PHONE ? `<li>Bấm <b>📤 Gửi qua Zalo</b>, chọn <b>Zalo</b> rồi chọn gia sư.</li>
      <li>Khi gia sư gửi lại file: trong Zalo, bấm vào file để tải về. Sau đó vào trang này, bấm <b>📥 Chọn file nhận được</b> và chọn file đó (thường nằm trong mục <i>Tải xuống</i> hoặc <i>Zalo</i>).</li>
      <li>Nên gửi cho gia sư <b>2–3 ngày một lần</b> và trước mỗi buổi học. Đó cũng là bản sao lưu: nếu điện thoại hỏng hay xoá app, em lấy lại được tiến trình từ gia sư.</li>`
      : `<li>Học sinh gửi file qua Zalo. Trên máy tính, lưu file về máy (Zalo PC lưu vào thư mục <i>Downloads</i> hoặc <i>Zalo Received Files</i>).</li>
      <li>Bấm <b>📥 Chọn file nhận được</b> và chọn file đó. Sau đó xem tiến độ, chấm bài, trả lời câu hỏi.</li>
      <li>Bấm <b>📤 Gửi qua Zalo</b> (hoặc lưu file rồi kéo vào Zalo) để gửi lại cho em.</li>`}
    </ol></details>
  </div>`;
  $('#xSend').onclick = shareExport;
  $('#xGet').onchange = async e => { const f = e.target.files[0]; if (!f) return; await importExport(f); renderExchange(); };
  bindAddBooks('xBooks', renderExchange);
  $$('[data-rmbook]', el).forEach(b => (b.onclick = async () => {
    if (!confirm('Xoá cuốn sách này khỏi điện thoại? (Ghi chú và tiến trình vẫn giữ nguyên)')) return;
    await phoneRemoveBook(b.dataset.rmbook); await loadFiles(); renderExchange();
  }));
}
/* nhắc gửi tiến trình (trang Tổng quan trên điện thoại) */
function syncReminderHTML() {
  if (!PHONE) return '';
  const s = syncInfo(), days = s.sentAt ? Math.floor((Date.now() - s.sentAt) / 864e5) : null;
  if (!FILES.length) return `<a class="exam-banner" href="#/traodoi" style="border-left-color:#1865f2;background:linear-gradient(90deg,#eef4ff,#fff);border-color:#c6d7fb"><span class="eb-ic">👋</span><span class="eb-tx"><b>Bắt đầu dùng app trên điện thoại</b><small>Nhận tiến trình từ gia sư và thêm sách PDF</small></span><span class="btn primary sm">Làm ngay →</span></a>`;
  if (days != null && days < 3) return '';
  return `<div class="exam-banner" style="border-left-color:#1865f2;background:linear-gradient(90deg,#eef4ff,#fff);border-color:#c6d7fb"><span class="eb-ic">📤</span><span class="eb-tx"><b>Gửi tiến trình cho gia sư</b><small>${days == null ? 'Em chưa gửi lần nào' : 'Đã ' + days + ' ngày chưa gửi'} – gửi để thầy/cô chấm bài và giữ bản sao lưu</small></span><button class="btn primary sm" data-send>Gửi qua Zalo</button></div>`;
}

/* ---------- chạy không cần mạng (service worker) ---------- */
function registerSW() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.onupdatefound = () => {
      const w = reg.installing;
      w && (w.onstatechange = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('Đã có bản app mới – đóng và mở lại app để dùng'); });
    };
  }).catch(e => console.warn('SW', e));
}

/* nút gửi nhanh ở bất kỳ đâu */
document.addEventListener('click', e => { if (e.target.closest('[data-send]')) { e.preventDefault(); shareExport(); } });
