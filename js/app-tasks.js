/* Task Center — custom page: List (grouped Gallery), Table (Power Apps grid), Board (Gallery + Move), Calendar (calendar control), Workload */
const TCV = [['list', 'text_bullet_list_ltr', 'List', 'قائمة'], ['board', 'board', 'Board', 'لوحة'], ['table', 'table', 'Table', 'جدول'], ['calendar', 'calendar_ltr', 'Calendar', 'تقويم']];
const TCP = [['all', 'Open', 'مفتوحة'], ['risk', 'At risk', 'معرضة للتأخير'], ['late', 'Overdue', 'متأخرة'], ['returned', 'Returned', 'أعيدت'], ['onhold', 'Paused', 'موقوفة']];
const BOARD = [['new', '', ['new', 'allocate']], ['notstarted', '', ['notstarted']], ['inprogress', '', ['inprogress', 'draft']], ['returned', '', ['returned']], ['review', '', ['tlreview', 'dmapproval', 'dirsignoff']], ['onhold', '', ['onhold']], ['approved', '', ['approved']]];
const BL = { new: ['New / to allocate', 'جديدة / للإسناد'], notstarted: ['Not started', 'لم تبدأ'], inprogress: ['In progress', 'قيد التنفيذ'], returned: ['Changes requested', 'مطلوب تعديلات'], review: ['In review', 'قيد المراجعة'], onhold: ['On hold', 'معلقة'], approved: ['Approved', 'معتمدة'] };
function chipsHTML() {
  const f = S.f, C = [];
  f.type.forEach(v => C.push(['type', v, L2('Type', 'النوع') + ': ' + TYPES[v].short])); f.prio.forEach(v => C.push(['prio', v, L2('Priority', 'الأولوية') + ': ' + prl(v)]));
  f.owner.forEach(v => C.push(['owner', v, L2('With', 'لدى') + ': ' + nm(v)])); f.sla.forEach(v => C.push(['sla', v, 'SLA: ' + ({ ok: L2('On track', 'ضمن المدة'), risk: L2('At risk', 'معرضة'), late: L2('Overdue', 'متأخرة'), pause: L2('Paused', 'موقوفة') }[v] || v)]));
  f.dept.forEach(v => C.push(['dept', v, v])); if (f.from) C.push(['from', '', L2('Due from ', 'الاستحقاق من ') + f.from]); if (f.to) C.push(['to', '', L2('Due to ', 'الاستحقاق حتى ') + f.to]);
  if (S.q) C.push(['q', '', '“' + S.q + '”']);
  return C.length ? `<div class="chips">${C.map(c => `<span class="chip">${esc(c[2])}<button data-rmchip="${c[0]}|${esc(c[1])}" aria-label="${L2('Remove', 'إزالة')}">${ic('dismiss', 12)}</button></span>`).join('')}<button class="pa-btn transparent sm" data-clearf>${L2('Clear all', 'مسح الكل')}</button></div>` : '';
}
const clearFilters = () => { S.f = { type: [], prio: [], owner: [], sla: [], dept: [], from: '', to: '' }; S.q = ''; S.pill = 'all'; };
function emptyHTML() { return `<div class="pa-card"><div class="empty"><div class="ill">${ic('search', 28)}</div><b class="t-s2">${L2('No tasks match', 'لا مهام مطابقة')}</b><span class="muted">${L2('Try another status or clear the filters.', 'جرّب حالة أخرى أو امسح عوامل التصفية.')}</span><button class="pa-btn" data-clearf>${L2('Clear filters', 'مسح عوامل التصفية')}</button></div></div>`; }
function fpanelHTML() {
  const L = visible(), types = [...new Set(L.map(x => x.type))], owners = [...new Set(L.map(x => owner(x) || x.officer).filter(Boolean))];
  const typeOpts = types.map(k => TYPES[k].short), ownOpts = owners.map(nm);
  const sel = (arr, map) => arr.map(map).join('|');
  return `<aside class="fpanel"><h3>${L2('Filters', 'عوامل التصفية')}<span class="sp"></span><button class="pa-btn subtle icon sm" data-fpanel aria-label="${L2('Close', 'إغلاق')}">${ic('dismiss', 16)}</button></h3>
    <div class="pa-field"><label>${L2('Report type', 'نوع التقرير')}</label><div class="pa-combo" data-multi id="f-type" data-opts="${esc(typeOpts.join('|'))}" data-sel="${esc(sel(S.f.type, k => TYPES[k].short))}" data-ph="${L2('All types', 'كل الأنواع')}"></div></div>
    <div class="pa-field"><label>${L2('Priority', 'الأولوية')}</label><div class="pa-combo" data-multi id="f-prio" data-opts="${esc(['critical', 'high', 'medium', 'low'].map(prl).join('|'))}" data-sel="${esc(sel(S.f.prio, prl))}" data-ph="${L2('Any priority', 'أي أولوية')}"></div></div>
    <div class="pa-field"><label>${L2('With', 'لدى')}</label><div class="pa-combo" data-multi data-search id="f-owner" data-opts="${esc(ownOpts.join('|'))}" data-sel="${esc(sel(S.f.owner, nm))}" data-ph="${L2('Anyone', 'أي شخص')}"></div></div>
    <div class="pa-field"><label>SLA</label>${[['ok', L2('On track', 'ضمن المدة')], ['risk', L2('At risk', 'معرضة للتأخير')], ['late', L2('Overdue', 'متأخرة')], ['pause', L2('Paused', 'موقوفة')]].map(([k, l]) => `<label class="pa-check"><input type="checkbox" data-fsla="${k}" ${S.f.sla.includes(k) ? 'checked' : ''}><span class="box">${ic('checkmark', 12)}</span>${l}</label>`).join('')}</div>
    ${role() === 'director' ? `<div class="pa-field"><label>${L2('Department', 'الإدارة')}</label><div class="pa-combo" data-multi id="f-dept" data-opts="PSD|MSD" data-sel="${S.f.dept.join('|')}" data-ph="${L2('Both', 'كلاهما')}"></div></div>` : ''}
    <div class="g2"><div class="pa-field"><label>${L2('Due from', 'الاستحقاق من')}</label><div class="pa-date" id="f-from" data-val="${S.f.from}" data-ph="—"></div></div><div class="pa-field"><label>${L2('Due to', 'حتى')}</label><div class="pa-date" id="f-to" data-val="${S.f.to}" data-ph="—"></div></div></div>
    <div class="row"><button class="pa-btn" data-clearf>${L2('Clear all', 'مسح الكل')}</button><span class="sp"></span><span class="t12 muted">${filtered().length} ${L2('results', 'نتيجة')}</span></div></aside>`;
}
function listRow(x) {
  return `<div class="pa-gal-row ${S.sel.has(x.id) ? 'sel' : ''}" data-open="${x.id}"><label class="pa-check" style="min-height:0" data-stop><input type="checkbox" data-selrow="${x.id}" ${S.sel.has(x.id) ? 'checked' : ''}><span class="box">${ic('checkmark', 12)}</span><span class="vh">${L2('Select', 'تحديد')}</span></label>${typeBadge(x)}<div class="main"><div class="tt">${esc(ttl(x))}</div><div class="st">${x.id} · ${esc(stageName(x))}${owner(x) ? ' · ' + L2('with ', 'لدى ') + esc(nm(owner(x))) : ''}</div></div>${owner(x) ? PA.av(owner(x), 24) : ''}<span class="t12 muted nowrap" style="width:64px;text-align:end">${esc(fshort(x.due))}</span>${prBadge(x.priority)}${slaBadge(x)}</div>`;
}
function tcBody(L) {
  const v = S.viewOverride || S.tcView;
  if (!L.length) return emptyHTML();
  if (v === 'list') {
    const gb = S.groupBy || 'status', g = {}, order = [];
    const keyOf = x => gb === 'owner' ? (owner(x) || x.officer || '—') : gb === 'type' ? x.type : gb === 'none' ? '_' : ((BOARD.find(b => b[2].includes(vst(x))) || ['other'])[0]);
    const lab = k => gb === 'owner' ? (k === '—' ? '—' : nm(k)) : gb === 'type' ? tyl(k) : gb === 'none' ? L2('All tasks', 'كل المهام') : L2(...(BL[k] || ['Other', 'أخرى']));
    sortUrg(L).forEach(x => { const k = keyOf(x); if (!g[k]) { g[k] = []; order.push(k); } g[k].push(x); });
    const keys = gb === 'status' ? BOARD.map(b => b[0]).filter(k => g[k]) : order;
    return `<div class="pa-gal">${keys.map(k => `<div class="pa-gal-grp">${ic('chevron_down', 12)}${esc(lab(k))} <span class="pa-badge neutral tint sm">${g[k].length}</span></div>` + g[k].map(listRow).join('')).join('')}</div>`;
  }
  if (v === 'table') return `<div class="md-grid" id="tcgrid" style="max-height:calc(100vh - 330px)"></div>`;
  if (v === 'board') return `<div class="board" id="tcboard">${BOARD.map(b => { const xs = sortUrg(L.filter(x => b[2].includes(vst(x)))); return `<div class="bcol" data-col="${b[0]}"><h4>${esc(L2(...BL[b[0]]))}<span class="pa-badge neutral tint sm">${xs.length}</span></h4>${xs.map(x => { const A = actionsFor(x).filter(a => !['read', 'review', 'word'].includes(a.k)); return `<div class="pa-card bcard" data-open="${x.id}"><div class="row" style="justify-content:space-between">${typeBadge(x)}${slaBadge(x)}</div><div class="tt">${esc(cn(x))}</div><div class="t12 muted">${x.id} · ${esc(tyl(x.type))}</div><div class="row" style="justify-content:space-between">${owner(x) ? PA.persona(owner(x), 24, '') : '<span></span>'}${prBadge(x.priority)}</div>${A.length ? `<div style="position:relative" data-stop><button class="pa-btn sm" style="width:100%" data-mvmenu>${L2('Move to…', 'نقل إلى…')} ${ic('chevron_down', 12)}</button><div class="pa-pop">${A.map(a => `<div class="pa-opt" data-mvact="${a.k}" data-id="${x.id}">${ic(a.i, 16)}${esc(a.l)}</div>`).join('')}</div></div>` : ''}</div>`; }).join('')}</div>`; }).join('')}</div>`;
  if (v === 'calendar') return `<div class="md-cal" id="tccal"></div>`;
  return '';
}
function tcCmd() {
  const n = S.sel.size;
  return `<div class="md-cmd">${n ? `${isMgr() ? `<button class="pa-btn subtle" data-bulk="assign">${ic('person_add')}${L2('Assign', 'إسناد')}</button>` : ''}<button class="pa-btn subtle" data-bulk="hold">${ic('pause')}${L2('Pause SLA', 'إيقاف مستوى الخدمة')}</button><button class="pa-btn subtle" data-bulk="resume">${ic('play')}${L2('Resume', 'استئناف')}</button>${isMgr() ? `<button class="pa-btn subtle" data-bulk="priority">${ic('flag')}${L2('Priority', 'الأولوية')}</button>` : ''}<button class="pa-btn subtle" data-export>${ic('arrow_download')}${L2('Export to Excel', 'تصدير إلى Excel')}</button>${role() === 'dm' || role() === 'director' ? `<button class="pa-btn subtle" data-bulk="cancel">${ic('delete')}${L2('Cancel', 'إلغاء')}</button>` : ''}<button class="pa-btn subtle" data-bulk="clear">${ic('dismiss')}${L2('Clear selection', 'إلغاء التحديد')}</button><span class="t12 muted" style="padding:0 8px">${n} ${L2('selected', 'محددة')}</span>` : `<span class="t12 muted" style="padding:0 8px">${L2('Select tasks to act on several at once', 'حدد مهاماً لتنفيذ إجراء على عدة مهام')}</span>`}<span class="sp"></span>
    <div class="pa-tabs sm subtle-pill" id="tcview">${TCV.map(([k, i, en, ar]) => `<button class="pa-tab" data-tab="${k}" aria-selected="${(S.viewOverride || S.tcView) === k}">${ic(i, 16)}${L2(en, ar)}</button>`).join('')}</div></div>`;
}
PAGES.tasks = {
  nav: 'tasks', title: () => L2('Task Center', 'مركز المهام'),
  render() {
    const L = filtered(), fc = fCount();
    const P = TCP.concat(TCP.some(p => p[0] === S.pill) ? [] : [[S.pill, (PILLS.find(p => p[0] === S.pill) || ['', S.pill])[1], PILLA[S.pill]]]);
    const counts = Object.fromEntries(P.map(([k]) => [k, filtered(k).length]));
    const sub = role() === 'officer' ? `${filtered('all').length} ${L2('open tasks assigned to you', 'مهام مفتوحة مسندة إليك')}` : `${filtered('all').length} ${L2('open tasks', 'مهام مفتوحة')} · ${role() === 'director' ? 'PSD + MSD' : me().dept}`;
    return `<div class="pg-h"><h1>${L2('Task Center', 'مركز المهام')}</h1><span class="sub">${sub}</span>${isMgr() ? `<div class="pa-tabs sm subtle-pill" id="tcmine"><button class="pa-tab" data-tab="mine" aria-selected="${!!S.mine}">${L2('My tasks', 'مهامي')}</button><button class="pa-tab" data-tab="all" aria-selected="${!S.mine}">${L2('All visible', 'كل المهام')}</button></div>` : ''}<span class="sp"></span><button class="pa-btn" data-plan>${ic('sparkle')}${isMgr() ? L2('Suggest rebalancing', 'اقتراح إعادة التوزيع') : L2('Plan my day', 'خطط ليومي')}</button><button class="pa-btn primary" data-new>${ic('add')}${L2('New task', 'مهمة جديدة')}</button></div>
      ${tcCmd()}
      <div class="pa-tabs" id="tcpills">${P.map(([k, l, la]) => `<button class="pa-tab" data-tab="${k}" aria-selected="${S.pill === k}">${L2(l, la)} <span class="pa-badge ${k === 'late' && counts[k] ? 'bad tint' : k === 'risk' && counts[k] ? 'warn tint' : k === 'action' && counts[k] ? '' : 'neutral tint'} sm">${counts[k]}</span></button>`).join('')}</div>
      <div class="tc-bar"><div class="pa-input">${ic('filter', 16)}<input id="tcq" placeholder="${L2('Filter by keyword', 'تصفية بكلمة')}" value="${esc(S.q)}"></div><button class="pa-btn ${S.fopen ? 'primary' : ''}" data-fpanel>${ic('options' in PA_ICONS ? 'options' : 'filter')}${L2('Filters', 'عوامل التصفية')}${fc ? ` <span class="pa-badge ${S.fopen ? 'subtle' : ''} sm">${fc}</span>` : ''}</button>${(S.tcView === 'list' && !S.viewOverride) ? `<span class="sp"></span><span class="t12 muted">${L2('Group by', 'تجميع حسب')}</span><div class="pa-tabs sm subtle-pill" id="tcgrp">${[['status', L2('Status', 'الحالة')]].concat(isMgr() ? [['owner', L2('Owner', 'المسؤول')]] : []).concat([['type', L2('Type', 'النوع')], ['none', L2('None', 'بلا')]]).map(([k, l]) => `<button class="pa-tab" data-tab="${k}" aria-selected="${(S.groupBy || 'status') === k}">${l}</button>`).join('')}</div>` : ''}</div>${chipsHTML()}
      <div class="tc-wrap"><div style="min-width:0">${tcBody(L)}</div>${S.fopen ? fpanelHTML() : ''}</div>`;
  },
  after(el) {
    const L = filtered();
    $('#tcpills', el).addEventListener('change', e => { S.pill = e.detail; S.sel.clear(); render(); });
    $('#tcview', el).addEventListener('change', e => { S.tcView = e.detail; LS.set('tcView', e.detail); route().name === 'calendar' ? go('tasks') : render(); });
    const gp = $('#tcgrp', el); gp && gp.addEventListener('change', e => { S.groupBy = e.detail; render(); });
    const mi = $('#tcmine', el); mi && mi.addEventListener('change', e => { S.mine = e.detail === 'mine'; LS.set('mine.' + S.me, S.mine); render(); });
    let qt; $('#tcq', el).addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value; render(); const i = $('#tcq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); });
    const VV = S.viewOverride || S.tcView;
    if (VV === 'table' && L.length) {
      const g = PA.grid($('#tcgrid', el), { rows: sortUrg(L).map(x => ({ id: x.id, t: ttl(x), type: TYPES[x.type].short, client: cn(x), owner: owner(x) || '', stage: vl(vst(x)), due: ymd(x.due), pri: prl(x.priority), sla: slaOf(x).l, _x: x })), onOpen: id => go('task/' + id), onEdit: (row, k, v) => { const tk = row._x; if (k === 'pri') { const p = ['critical', 'high', 'medium', 'low'].find(p => prl(p) === v); if (p && p !== tk.priority) act(tk, 'priority', { to: p }); } if (k === 'due') { if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { PA.notify(L2('<b>Use the format YYYY-MM-DD.</b>', '<b>استخدم الصيغة YYYY-MM-DD.</b>'), 'bad'); render(); return false; } act(tk, 'due', { to: v }); } PA.notify(L2('<b>Saved.</b> Change logged (Dataverse auditing).', '<b>حُفظ.</b> سُجل التغيير.'), 'ok', 2500); return false; },
        cols: [{ k: 'id', t: L2('Task', 'المهمة'), w: 140, r: x => `<a class="pa-link" data-open="${x.id}">${x.id}</a>`, nofilter: 1 }, { k: 't', t: L2('Title', 'العنوان'), nofilter: 1 }, { k: 'type', t: L2('Type', 'النوع'), grp: 1 }, { k: 'client', t: L2('Client', 'العميل') },
          { k: 'owner', t: L2('With', 'لدى'), r: x => x.owner ? PA.persona(x.owner, 24, '') : '—', sv: x => nm(x.owner), grp: 1, nofilter: 1 }, { k: 'stage', t: L2('Status', 'الحالة'), r: x => stBadge(x._x), grp: 1 },
          { k: 'due', t: L2('Due', 'الاستحقاق'), ed: isMgr() ? 'text' : null, r: x => esc(fshort(x._x.due)), nofilter: 1 }, { k: 'pri', t: L2('Priority', 'الأولوية'), ed: isMgr() ? 'select' : null, opts: ['critical', 'high', 'medium', 'low'].map(prl), r: x => prBadge(x._x.priority) }, { k: 'sla', t: 'SLA', r: x => slaBadge(x._x), sv: x => slaOf(x._x).d, nofilter: 1 }],
        onSel: s => { const before = S.sel.size; S.sel = new Set(s); if (!!before !== !!S.sel.size || before !== S.sel.size) { const c = $('.md-cmd', el); if (c) { c.outerHTML = tcCmd(); PA.init(el); $('#tcview', el).addEventListener('change', e => { S.tcView = e.detail; LS.set('tcView', e.detail); render(); }); } } } });
      S.sel.forEach(id => g.st.sel.add(id)); g.paint();
    }
    if (VV === 'board') { const b = $('#tcboard', el); const first = [...b.children].find(c => c.querySelector('.bcard')); if (first) b.scrollLeft = isAr() ? -(b.scrollWidth - first.offsetLeft - first.offsetWidth) + 0 : first.offsetLeft - b.offsetLeft - 4; if (isAr() && first) first.scrollIntoView({ block: 'nearest', inline: 'start' }); }
    if (VV === 'calendar' && L.length) {
      const dates = L.map(x => ymd(x.due)).sort(), today = ymd(new Date()), inMonth = d => d.slice(0, 7) === today.slice(0, 7);
      const target = dates.some(inMonth) ? new Date() : new Date((dates.find(d => d >= today) || dates[dates.length - 1]) + 'T00:00');
      PA.calendar($('#tccal', el), { month: target, events: L.map(x => ({ id: x.id, d: ymd(x.due), t: `${x.id.split('-').slice(1).join('-')} · ${cn(x)}`, c: slaOf(x).c === 'late' ? 'bad' : slaOf(x).c === 'risk' ? 'warn' : x.status === 'approved' ? '' : 'info' })), onOpen: id => go('task/' + id) });
    }
    el.addEventListener('click', async e => {
      if (e.target.closest('[data-stop]') && !e.target.closest('[data-mvact],[data-mvmenu]')) { e.stopPropagation(); }
      const mm = e.target.closest('[data-mvmenu]'); if (mm) { e.stopPropagation(); e.preventDefault(); const p = mm.nextElementSibling, o = !p.classList.contains('open'); PA.closePops(); p.classList.toggle('open', o); return; }
      const mv = e.target.closest('[data-mvact]'); if (mv) { e.stopPropagation(); e.preventDefault(); PA.closePops(); doAction(byId(mv.dataset.id), mv.dataset.mvact); return; }
      if (e.target.closest('[data-fpanel]')) { S.fopen = !S.fopen; render(); return; }
      if (e.target.closest('[data-plan]')) { const k = 'home', q = isMgr() ? L2('Suggest rebalancing', 'اقتراح إعادة التوزيع') : L2('Plan my day', 'خطط ليومي'); (S.chats[k] = S.chats[k] || []).push({ u: 1, h: esc(q) }, { h: copAnswer(isMgr() ? 'load' : 'plan', null) }); render(); $('#copilot').classList.add('open'); return; }
      if (e.target.closest('[data-clearf]')) { clearFilters(); render(); return; }
      const rc = e.target.closest('[data-rmchip]'); if (rc) { const [k, v] = rc.dataset.rmchip.split('|'); if (k === 'q') S.q = ''; else if (k === 'from' || k === 'to') S.f[k] = ''; else S.f[k] = S.f[k].filter(x => x !== v); render(); return; }
      if (e.target.closest('[data-refresh]')) { render(); PA.notify(L2('Refreshed.', 'تم التحديث.'), 'info', 1200); return; }
      if (e.target.closest('[data-export]')) { PA.notify(`<b>${L2('Export to Excel.', 'تصدير إلى Excel.')}</b> ${S.sel.size} ${L2('rows exported with the current view columns.', 'صفاً مُصدّراً بأعمدة العرض الحالي.')}`, 'ok'); return; }
      const bk = e.target.closest('[data-bulk]'); if (bk) { bulk(bk.dataset.bulk); return; }
    }, true);
    el.addEventListener('change', e => {
      const sr = e.target.closest('[data-selrow]'); if (sr) { sr.checked ? S.sel.add(sr.dataset.selrow) : S.sel.delete(sr.dataset.selrow); render(); return; }
      const fs = e.target.closest('[data-fsla]'); if (fs) { const k = fs.dataset.fsla; S.f.sla = fs.checked ? [...S.f.sla, k] : S.f.sla.filter(x => x !== k); render(); return; }
      const c = e.target.closest('.pa-combo,.pa-date'); if (!c || !c.id || !c.id.startsWith('f-')) return;
      const vals = (c.dataset.sel || '').split('|').filter(Boolean);
      if (c.id === 'f-type') S.f.type = Object.keys(TYPES).filter(k => vals.includes(TYPES[k].short));
      if (c.id === 'f-prio') S.f.prio = ['critical', 'high', 'medium', 'low'].filter(p => vals.includes(prl(p)));
      if (c.id === 'f-owner') S.f.owner = Object.keys(PEOPLE).filter(k => vals.includes(nm(k)));
      if (c.id === 'f-dept') S.f.dept = vals;
      if (c.id === 'f-from') S.f.from = c.dataset.val || ''; if (c.id === 'f-to') S.f.to = c.dataset.val || '';
      render();
    });
  }
};
async function bulk(k) {
  const ids = [...S.sel], T = ids.map(byId).filter(Boolean);
  if (k === 'clear') { S.sel.clear(); render(); return; }
  if (k === 'priority') { S._r = {}; const v = await PA.dialog({ title: L2('Change priority', 'تغيير الأولوية') + ` (${T.length})`, w: 420, body: `<div class="pa-radiogrp">${['critical', 'high', 'medium', 'low'].map(p => `<label class="pa-radio"><input type="radio" name="bp" value="${p}" ${p === 'high' ? 'checked' : ''}><span class="dot"></span>${prl(p)}</label>`).join('')}</div>`, actions: [{ t: L2('Apply', 'تطبيق'), p: 1, v: 'ok' }, { t: L2('Cancel', 'إلغاء') }] });
    if (v !== 'ok') return; const to = S._r.bp || 'high', prev = T.map(x => [x, x.priority]); T.forEach(x => { x.priority = to; log(x, 'Priority changed to ' + PRL[to]); }); save(); S.sel.clear(); render(); undoBar(`${T.length} ${L2('tasks updated.', 'مهام حُدّثت.')}`, () => { prev.forEach(([x, p]) => x.priority = p); save(); render(); }); return; }
  if (k === 'hold') { const ok = T.filter(x => !DONE(x) && x.status !== 'onhold' && x.stage === 3 && (canAct(x) || isMgr())); if (!ok.length) { PA.notify(L2('Only tasks in preparation can be put on hold.', 'يمكن تعليق المهام قيد الإعداد فقط.'), 'warn'); return; }
    if (!await PA.confirm(L2('Put on hold?', 'تعليق؟'), `${ok.length} ${L2('tasks will pause their SLA clock.', 'مهام سيتوقف احتساب مستوى الخدمة لها.')}`, L2('Put on hold', 'تعليق'))) return; const prev = ok.map(x => [x, x.status, x.hold]); ok.forEach(x => { x.prevStatus = x.status; x.status = 'onhold'; x.hold = 'Bulk hold'; log(x, 'SLA paused — Bulk hold'); }); save(); S.sel.clear(); render(); undoBar(`${ok.length} ${L2('tasks on hold.', 'مهام معلقة.')}`, () => { prev.forEach(([x, s, h]) => { x.status = s; x.hold = h; }); save(); render(); }); return; }
  if (k === 'resume') { const ok = T.filter(x => x.status === 'onhold'); if (!ok.length) { PA.notify(L2('None of the selected tasks are paused.', 'لا توجد مهام موقوفة ضمن التحديد.'), 'warn'); return; } ok.forEach(x => act(x, 'resume')); S.sel.clear(); render(); PA.notify(`<b>${ok.length} ${L2('resumed.', 'استؤنفت.')}</b>`, 'ok'); return; }
  if (k === 'cancel') { const ok = T.filter(x => !DONE(x)); if (!ok.length) return; if (!await PA.confirm(L2('Cancel tasks?', 'إلغاء المهام؟'), `${ok.length} ${L2('tasks close for everyone and the SLA stops.', 'مهام ستُغلق للجميع ويتوقف مستوى الخدمة.')}`, L2('Cancel tasks', 'إلغاء المهام'))) return; ok.forEach(x => act(x, 'cancel')); S.sel.clear(); render(); return; }
  if (k === 'assign') { const ok = T.filter(x => !DONE(x) && x.stage >= 2 && x.stage <= 3); if (!ok.length) { PA.notify(L2('Select tasks that are allocated or in preparation.', 'حدد مهام مسندة أو قيد الإعداد.'), 'warn'); return; }
    const ids2 = Object.keys(PEOPLE).filter(p => PEOPLE[p].role === 'officer' && PEOPLE[p].dept === ok[0].dept).sort((a, b) => loadOf(a) / (PEOPLE[a].cap || 5) - loadOf(b) / (PEOPLE[b].cap || 5)).slice(0, 8); S._r = {};
    const v = await PA.dialog({ title: L2('Assign', 'إسناد') + ` (${ok.length})`, w: 560, body: `<div class="pa-gal" style="max-height:360px;overflow:auto">${ids2.map((id, i) => candRow(id, loadOf(id), PEOPLE[id].cap || 5, esc(freeFrom(id)), i === 0, 'ba')).join('')}</div>`, actions: [{ t: L2('Assign', 'إسناد'), p: 1, v: 'ok' }, { t: L2('Cancel', 'إلغاء') }] });
    if (v !== 'ok') return; const to = S._r.ba || ids2[0], prev = ok.map(x => [x, x.officer, x.stage, x.status]);
    ok.forEach(x => { if (x.stage === 2) { x.officer = to; x.stage = 3; x.status = 'assigned'; x.stepDates[2] = nowISO(); log(x, 'Assigned to ' + PEOPLE[to].name + ' · SLA clock running'); } else { x.officer = to; log(x, 'Reassigned to ' + PEOPLE[to].name); } notifyU(to, x.id + ' assigned to ' + PEOPLE[to].name, x.id, 'assign'); });
    save(); S.sel.clear(); render(); undoBar(`${ok.length} ${L2('tasks assigned to ', 'مهام أُسندت إلى ')}${nm(to)}.`, () => { prev.forEach(([x, o, s, st]) => { x.officer = o; x.stage = s; x.status = st; }); save(); render(); }); }
}
function undoBar(msg, fn) { const n = PA.notify(`<b>${esc(msg)}</b> <a class="pa-link" href="#" data-undo>${L2('Undo', 'تراجع')}</a>`, 'ok', 8000); n.querySelector('[data-undo]').onclick = e => { e.preventDefault(); fn(); n.remove(); PA.notify(L2('Undone.', 'تم التراجع.'), 'info', 1500); }; }

