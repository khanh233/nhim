'use strict';
/* =====================================================================
   NHIỆM VỤ HÔM NAY (trang Tổng quan) và BÁO CÁO TUẦN (#/baocao)
   Báo cáo in được / lưu PDF, và gửi tóm tắt qua Zalo cho phụ huynh.
   Số liệu lượt luyện lấy từ DB.plog (mỗi lượt luyện ghi 1 dòng).
   ===================================================================== */

/* ghi một lượt luyện: số câu, số câu đúng ngay theo từng môn */
function logRound(qs, isExam) {
  const s = {};
  qs.forEach(q => { const sj = (SKILL[q.id] || {}).subj || 'toan'; const r = s[sj] || (s[sj] = [0, 0]); r[0]++; if (q.first) r[1]++; });
  const L = DB.plog || (DB.plog = []);
  L.push({ ts: Date.now(), d: today(), s, ex: isExam ? 1 : 0 });
  if (L.length > 800) L.splice(0, L.length - 800);
}

/* ---------- nhiệm vụ hôm nay ---------- */
function todayPlanHTML() {
  const t = today(), goal = +DB.settings.dailyGoal || 100, xt = xpToday();
  const rounds = (DB.plog || []).filter(r => r.d === t);
  const items = [];
  const rec = recommendSkill();
  items.push(rounds.some(r => !r.ex)
    ? { ok: 1, tx: 'Luyện ít nhất 1 dạng bài' }
    : { ok: 0, tx: rec ? `Luyện 1 dạng: <b>${esc(rec.name)}</b> <small class="muted">· ${SUBJ[rec.subj].icon} ${rec.where}</small>` : 'Luyện 1 dạng bài', btn: rec ? `<button class="btn sm primary" data-practice="${rec.id}">Luyện</button>` : '<a class="btn sm primary" href="#/luyen">Luyện</a>' });
  if (DB.cards.length) {
    const due = DB.cards.filter(c => c.due <= t).length;
    items.push(due ? { ok: 0, tx: `Ôn <b>${due}</b> thẻ nhớ đến hạn <small class="muted">· khoảng ${Math.max(1, Math.ceil(due / 4))} phút</small>`, btn: '<a class="btn sm primary" href="#/flashcard">Ôn</a>' } : { ok: 1, tx: 'Ôn thẻ nhớ đến hạn' });
  }
  const dl = daysLeft();
  if (dl != null && dl >= 0 && dl <= 30) {
    const subs = SKILL_SUBJ.filter(sid => examSkills(sid).length);
    const weakest = subs.sort((a, b) => readiness(examSkills(a)) - readiness(examSkills(b)))[0];
    const did = (DB.exams || []).some(e => e.d === t);
    if (weakest) items.push(did ? { ok: 1, tx: 'Làm 1 đề thi thử' } : { ok: 0, tx: `Làm 1 đề thi thử ${esc(SUBJ[weakest].name)} <small class="muted">· còn ${dl} ngày đến ${esc(examCfg().name)}</small>`, btn: `<button class="btn sm primary" data-exam="${weakest}">Làm đề</button>` });
  }
  const soon = DB.exercises.filter(x => (x.status === 'moi' || x.status === 'lamlai') && x.dueDate && x.dueDate <= addDays(t, 2)).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  if (soon) items.push({ ok: 0, tx: `Nộp bài được giao: <b>${esc(soon.title)}</b> <small class="muted">· hạn ${fmtDate(soon.dueDate)}</small>`, btn: `<button class="btn sm primary" data-ex="${soon.id}">Làm</button>` });
  items.push(xt >= goal ? { ok: 1, tx: `Đạt mục tiêu ⚡ ${goal} điểm` } : { ok: 0, tx: `Đạt mục tiêu ⚡ ${goal} điểm <small class="muted">· còn ${goal - xt}</small>` });
  const done = items.filter(x => x.ok).length, all = done === items.length;
  return `<div class="plan${all ? ' all' : ''}">
    <div class="plan-h"><b>📋 Nhiệm vụ hôm nay</b><span class="plan-n">${done}/${items.length}</span></div>
    ${all ? '<div class="plan-done">🎉 Em đã hoàn thành hết nhiệm vụ hôm nay. Giỏi lắm!</div>' : ''}
    ${items.map(x => `<div class="plan-it${x.ok ? ' ok' : ''}"><span class="ck">${x.ok ? '✓' : ''}</span><span class="tx">${x.tx}</span>${x.ok ? '' : x.btn || ''}</div>`).join('')}
    <a class="plan-rp" href="#/baocao">📊 Xem báo cáo tuần</a>
  </div>`;
}

/* ---------- báo cáo tuần ---------- */
function reportData(wk) {
  const end = addDays(today(), -7 * wk), start = addDays(end, -6);
  const inR = d => d && d >= start && d <= end;
  const tsDay = ts => { const x = new Date(ts); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const days = [...Array(7)].map((_, i) => addDays(start, i));
  const xp = days.map(d => DB.xp.days[d] || 0);
  const studied = days.filter(d => (DB.activity[d] || 0) > 0 || (DB.xp.days[d] || 0) > 0).length;
  const rounds = (DB.plog || []).filter(r => inR(r.d));
  const bySubj = {};
  rounds.forEach(r => Object.entries(r.s).forEach(([sj, [n, c]]) => { const b = bySubj[sj] || (bySubj[sj] = { n: 0, c: 0, r: 0 }); b.n += n; b.c += c; b.r++; }));
  const exams = (DB.exams || []).filter(e => inR(e.d));
  const subm = DB.exercises.filter(x => x.submittedAt && inR(tsDay(x.submittedAt)));
  const notes = DB.notes.filter(n => n.created && inR(tsDay(n.created)));
  const asks = DB.notes.filter(n => n.kind === 'chuahieu' && !n.reply);
  const practiced = SKILLS.filter(s => DB.practice[s.id] && DB.practice[s.id].n >= 5);
  const accOf = s => DB.practice[s.id].c / DB.practice[s.id].n;
  const strong = practiced.filter(s => skLevel(s.id) === 3 && accOf(s) >= .85).sort((a, b) => accOf(b) - accOf(a)).slice(0, 5);
  const weak = practiced.filter(s => accOf(s) < .7).sort((a, b) => accOf(a) - accOf(b)).slice(0, 5);
  const touched = SKILLS.filter(s => DB.practice[s.id] && inR(DB.practice[s.id].last));
  return { start, end, days, xp, studied, rounds, bySubj, exams, subm, notes, asks, strong, weak, touched, accOf };
}

function renderReport() {
  const el = $('#v-baocao');
  const wk = Math.max(0, +((location.hash.match(/^#\/baocao\/(\d+)/) || [])[1] || 0));
  const R = reportData(wk), name = DB.settings.studentName || 'Học sinh';
  const totN = R.rounds.reduce((t, r) => t + Object.values(r.s).reduce((a, [n]) => a + n, 0), 0);
  const totC = R.rounds.reduce((t, r) => t + Object.values(r.s).reduce((a, [, c]) => a + c, 0), 0);
  const xpSum = R.xp.reduce((a, b) => a + b, 0), maxX = Math.max(1, ...R.xp);
  const pc = (c, n) => (n ? Math.round(c / n * 100) : 0);
  const col = p => (p >= 80 ? 'var(--ok)' : p >= 60 ? 'var(--warn)' : 'var(--bad)');
  const wd = d => ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(d + 'T00:00').getDay()];
  const ec = examCfg(), dl = daysLeft();
  const exSubs = SKILL_SUBJ.filter(sid => examSkills(sid).length);
  const tutor = isTutor();
  el.innerHTML = `<div class="wrap rp">
    <div class="rp-tools no-print">
      <a class="btn sm ghost" href="#/baocao/${wk + 1}">← Tuần trước</a>
      ${wk ? `<a class="btn sm ghost" href="#/baocao/${wk - 1}">Tuần sau →</a>` : ''}
      <span style="flex:1"></span>
      <button class="btn sm" id="rpShare">📤 Gửi tóm tắt (Zalo)</button>
      <button class="btn sm primary" onclick="window.print()">🖨️ In / Lưu PDF</button>
    </div>
    <div class="rp-head"><div class="rp-logo">🦔</div><div><h1>Báo cáo học tập tuần</h1>
      <div class="muted"><b>${esc(name)}</b> · Lớp 7 · từ ${fmtDate(R.start)} đến ${fmtDate(R.end)}</div></div></div>

    <div class="rp-kpis">
      <div><b>${R.studied}/7</b><small>ngày có học</small></div>
      <div><b>⚡ ${xpSum}</b><small>điểm cố gắng</small></div>
      <div><b>${R.rounds.length}</b><small>lượt luyện tập</small></div>
      <div><b style="color:${totN ? col(pc(totC, totN)) : 'inherit'}">${totN ? pc(totC, totN) + '%' : '–'}</b><small>câu đúng ngay lần đầu${totN ? ` (${totC}/${totN})` : ''}</small></div>
    </div>

    <div class="rp-grid">
      <div class="panel"><h3>Điểm cố gắng mỗi ngày</h3>
        <div class="rp-bars">${R.days.map((d, i) => `<div><small>${R.xp[i] || ''}</small><i style="height:${Math.max(2, R.xp[i] / maxX * 90)}px"></i><small class="muted">${wd(d)}</small></div>`).join('')}</div></div>
      <div class="panel"><h3>Luyện tập theo môn (tuần này)</h3>
        ${Object.keys(R.bySubj).length ? `<table class="tbl"><tr><th>Môn</th><th>Lượt</th><th>Đúng ngay</th></tr>${Object.entries(R.bySubj).map(([sj, b]) => `<tr><td>${SUBJ[sj].icon} ${esc(SUBJ[sj].name)}</td><td>${b.r}</td><td style="color:${col(pc(b.c, b.n))}">${pc(b.c, b.n)}% (${b.c}/${b.n})</td></tr>`).join('')}</table>`
          : '<p class="muted">Tuần này chưa có lượt luyện tập nào.</p>'}</div>
    </div>

    <div class="panel"><h3>Mức thành thạo hiện tại</h3>
      <table class="tbl"><tr><th>Môn</th><th>Thành thạo</th><th>Làm quen</th><th>Đã luyện</th><th>Tổng số dạng</th></tr>
      ${SKILL_SUBJ.map(sid => { const ks = SKILLS.filter(s => s.subj === sid), c = l => ks.filter(s => skLevel(s.id) === l).length; return `<tr><td>${SUBJ[sid].icon} ${esc(SUBJ[sid].name)}</td><td><b>${c(3)}</b></td><td>${c(2)}</td><td>${ks.filter(s => skLevel(s.id)).length}</td><td>${ks.length}</td></tr>`; }).join('')}</table></div>

    ${exSubs.length ? `<div class="panel"><h3>🎓 Chuẩn bị ${esc(ec.name)}${dl != null && dl >= 0 ? ` · còn ${dl} ngày` : ''}</h3>
      <div class="rp-ready">${exSubs.map(sid => { const r = readiness(examSkills(sid)), le = lastExam(sid); return `<div><b style="color:${col(r)}">${r}%</b><small>${SUBJ[sid].icon} ${esc(SUBJ[sid].name)} sẵn sàng${le ? `<br>đề gần nhất: ${fmtScore(le.c, le.n)} điểm` : ''}</small></div>`; }).join('')}</div>
      ${R.exams.length ? `<table class="tbl" style="margin-top:10px"><tr><th>Ngày</th><th>Đề thi thử</th><th>Điểm</th><th>Thời gian</th></tr>${R.exams.map(e => `<tr><td>${fmtDate(e.d)}</td><td>${SUBJ[e.subj].icon} ${esc(SUBJ[e.subj].name)}</td><td><b>${fmtScore(e.c, e.n)}</b>/10</td><td>${fmtDur(e.sec * 1000)}</td></tr>`).join('')}</table>` : '<p class="muted" style="margin-bottom:0">Tuần này chưa làm đề thi thử.</p>'}</div>` : ''}

    <div class="rp-grid">
      <div class="panel"><h3>💪 Làm tốt</h3>${R.strong.length ? `<ul>${R.strong.map(s => `<li>${esc(s.name)} <small class="muted">· ${SUBJ[s.subj].icon} ${s.where} · ${Math.round(R.accOf(s) * 100)}%</small></li>`).join('')}</ul>` : '<p class="muted">Chưa có dạng nào đạt thành thạo vững.</p>'}</div>
      <div class="panel"><h3>🎯 Cần luyện thêm</h3>${R.weak.length ? `<ul>${R.weak.map(s => `<li>${esc(s.name)} <small class="muted">· ${SUBJ[s.subj].icon} ${s.where} · đúng ${Math.round(R.accOf(s) * 100)}%</small></li>`).join('')}</ul>` : '<p class="muted">Không có dạng nào dưới 70% đúng. Tốt lắm!</p>'}</div>
    </div>

    <div class="panel"><h3>Việc khác trong tuần</h3><ul>
      <li>Nộp <b>${R.subm.length}</b> bài tập trong sách${R.subm.length ? `: ${R.subm.slice(0, 6).map(x => esc(x.title)).join('; ')}${R.subm.length > 6 ? '…' : ''}` : ''}</li>
      <li>Viết <b>${R.notes.length}</b> ghi chú</li>
      <li>Câu hỏi "chưa hiểu" đang chờ giải đáp: <b>${R.asks.length}</b></li>
      <li>Luyện <b>${R.touched.length}</b> dạng bài khác nhau</li>
    </ul></div>

    <div class="panel"><h3>✍️ Nhận xét của gia sư</h3>
      ${tutor ? `<textarea id="rpNote" rows="4" style="width:100%" placeholder="Viết nhận xét cho phụ huynh (in kèm báo cáo)…">${esc(DB.settings.reportNote || '')}</textarea><small class="muted no-print">Tự lưu. Nhận xét này in kèm báo cáo.</small>`
        : `<p style="white-space:pre-wrap;margin:0">${DB.settings.reportNote ? esc(DB.settings.reportNote) : '<span class="muted">(Gia sư chưa viết nhận xét.)</span>'}</p>`}</div>
    <p class="muted rp-foot">Báo cáo tạo bởi app Nhím học bài ngày ${fmtDate(today())}. "Đúng ngay" là câu làm đúng ở lần trả lời đầu tiên, không xem gợi ý.</p>
  </div>`;
  const ta = $('#rpNote');
  if (ta) ta.oninput = () => { DB.settings.reportNote = ta.value; save(); };
  $('#rpShare').onclick = async () => {
    const txt = reportText(R, totN, totC, xpSum);
    try { if (navigator.share) { await navigator.share({ title: 'Báo cáo học tập tuần', text: txt }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); toast('Đã chép báo cáo – dán vào Zalo để gửi'); }
    catch { prompt('Chép đoạn này rồi dán vào Zalo:', txt); }
  };
}

function reportText(R, totN, totC, xpSum) {
  const name = DB.settings.studentName || 'Học sinh', ec = examCfg(), dl = daysLeft();
  const L = [`📊 BÁO CÁO HỌC TẬP TUẦN – ${name}`, `(${fmtDate(R.start)} – ${fmtDate(R.end)})`, '',
    `• Số ngày có học: ${R.studied}/7`, `• Điểm cố gắng: ${xpSum} ⚡`, `• Lượt luyện tập: ${R.rounds.length}${totN ? ` – đúng ngay ${Math.round(totC / totN * 100)}% (${totC}/${totN} câu)` : ''}`];
  for (const [sj, b] of Object.entries(R.bySubj)) L.push(`   - ${SUBJ[sj].name}: ${b.r} lượt, đúng ${Math.round(b.c / b.n * 100)}%`);
  if (R.exams.length) { L.push(`• Đề thi thử: ${R.exams.map(e => `${SUBJ[e.subj].name} ${fmtScore(e.c, e.n)}đ`).join(', ')}`); }
  const ex = SKILL_SUBJ.filter(sid => examSkills(sid).length);
  if (ex.length) L.push(`• Sẵn sàng ${ec.name}${dl != null && dl >= 0 ? ` (còn ${dl} ngày)` : ''}: ${ex.map(sid => `${SUBJ[sid].name} ${readiness(examSkills(sid))}%`).join(', ')}`);
  if (R.strong.length) L.push('', '💪 Làm tốt: ' + R.strong.map(s => s.name).join('; '));
  if (R.weak.length) L.push('🎯 Cần luyện thêm: ' + R.weak.map(s => s.name).join('; '));
  L.push(`• Nộp ${R.subm.length} bài tập, viết ${R.notes.length} ghi chú.`);
  if (DB.settings.reportNote) L.push('', '✍️ Nhận xét của gia sư: ' + DB.settings.reportNote);
  return L.join('\n');
}
