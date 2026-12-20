/* Word for the web (opened from the app with Launch()) + SIDF Studies Assistant (declarative agent in Word's Copilot pane) */
function docFields(tk) {
  const c = CLIENTS[tk.client], pr = PRODUCTS[c.sector] || ['Industrial products', '—'];
  return { client: c.en, loan: 'SAR ' + c.loan + 'M', city: c.city, phase: tk.phase, la: c.la, product: pr[0], hs: c.hs, capacity: pr[1], origin: tk.origin };
}
function secText(tk, instr) {
  const c = CLIENTS[tk.client], pr = PRODUCTS[c.sector] || ['Industrial products', '—'], cap = Math.round(c.loan * 1.45), s = (instr || '').toLowerCase();
  if (/process|technology/.test(s)) return `The ${pr[0].toLowerCase()} line uses proven technology with a nameplate capacity of ${pr[1]}. Key equipment is sourced from established European suppliers under fixed-price quotations valid for 120 days, and the licensor provides performance guarantees for the first 24 months of operation.`;
  if (/operating|raw materials|manpower/.test(s)) return `Annual operating cost is estimated at SAR ${Math.round(cap * 0.31)}M at 85% utilisation: raw materials 58%, manpower 14% (298 FTE, Saudisation 34%), utilities 17% and maintenance 6%. Unit costs are within ±5% of comparable SIDF-financed plants.`;
  if (/risk/.test(s)) return `Key risks are feedstock price volatility, a possible 3–4 month delay in equipment delivery reported in the site visit, and import competition at low price points. Mitigations: long-term supply agreements, liquidated damages in the EPC contract and a phased ramp-up plan.`;
  if (/recommend/.test(s)) return `The department recommends approving a project cost of SAR ${cap}M and financing of ${'SAR ' + c.loan + 'M'}, subject to: (1) updated machinery quotations before disbursement, (2) Civil Defence final approval, and (3) evidence of the environmental permit (NCEC).`;
  if (/summar|viability|market viability/.test(s)) return `The Saudi market for ${pr[0].toLowerCase()} grew about 4% a year over 2023–2025, and imports still cover a meaningful share of demand. The proposed capacity of ${pr[1]} is absorbable within the forecast period at the sponsor's pricing.`;
  if (/competit|pricing|producers/.test(s)) return `Four local producers supply the market with a combined capacity well below total demand. Ex-works prices have been stable, and the sponsor's price assumptions are within the range observed in 2025 invoices.`;
  if (/forecast|sales/.test(s)) return `Sales are forecast to ramp up from 62% of capacity in year 1 to 88% by year 5, slightly below the sponsor plan (92%), reflecting a more conservative export assumption.`;
  if (/conclu|viable/.test(s)) return `The product is viable in the Saudi market. Demand comfortably exceeds local supply, and the project supports import substitution under Vision 2030.`;
  if (/implementation|site visit/.test(s)) return `The site visit confirmed the plot is levelled and fenced, foundations for the main hall are complete and steel erection is about 40% done. Utilities are confirmed by MODON.`;
  if (/opinion/.test(s)) return `The department has reviewed the latest submission from ${c.en}. The updated figures are consistent with the approved study, and no change to the financing structure is needed. We recommend proceeding to the credit committee with the conditions below.`;
  if (/condition|next step|follow/.test(s)) return `1. Submit the updated quotations before the first disbursement.\n2. Provide the final Civil Defence certificate.\n3. Share quarterly implementation reports with the department.`;
  if (/finding/.test(s)) return `1. Capital cost reconciles with quotations within 3.2%.\n2. Implementation plan of 26 months is realistic.\n3. Utility supply is confirmed.`;
  return `The submission from ${c.en} was analysed against the SIDF benchmark set. Figures are consistent with comparable approved studies, with capex per unit of capacity within ±6% of the median.`;
}
function tableHTML(tk, kind) {
  const d = laData(tk.client);
  if (kind === 'market') return `<table><tr><th>Year</th><th>Demand</th><th>Local supply</th><th>Imports</th></tr>${[2023, 2024, 2025].map((y, i) => `<tr><td>${y}</td><td>${n0(410 + i * 18)}k</td><td>${n0(290 + i * 9)}k</td><td>${n0(120 + i * 9)}k</td></tr>`).join('')}</table>`;
  return `<table><tr><th>Item</th><th>SAR</th></tr>${[['Land', d.land], ['Buildings & civil works', d.bcw], ['Machinery & equipment', d.me], ['Installation & EPC', d.inst + d.epc], ['Other', d.oth + d.know + d.pre + d.cont]].map(r => `<tr><td>${r[0]}</td><td><span class="cc">${n0(r[1])}</span></td></tr>`).join('')}<tr><th>Total</th><th><span class="cc">${n0(d.TOT)}</span></th></tr></table>`;
}
function buildDoc(tk, ai) {
  const F = docFields(tk), T = TPL[TYPES[tk.type].tpl] || TPL.generic;
  const fill = s => esc(s).replace(/\{f:(\w+)\}/g, (m, k) => `<span class="cc" title="Content control · ${k}">${esc(F[k] || '')}</span>`);
  let h = `<h1>${esc(TYPES[tk.type].en)}</h1><div style="font-size:12px;color:#666;margin-bottom:8px">SIDF · ${tk.dept === 'PSD' ? 'Project Studies Department' : 'Market Studies Department'} · ${tk.id} · <span class="cc">${esc(CLIENTS[tk.client].en)}</span></div>`;
  T.forEach(([k, v]) => {
    if (k === 'h1') h += `<h2>${esc(v)}</h2>`; else if (k === 'h2') h += `<h3 style="font-size:14px;margin:10px 0 4px">${esc(v)}</h3>`; else if (k === 'p') h += `<p>${fill(v)}</p>`;
    else if (k === 'table') h += tableHTML(tk, v);
    else if (k === 'ai') h += ai ? `<p class="ai" data-instr="${esc(v)}">${esc(secText(tk, v)).replace(/\n/g, '<br>')}</p>` : `<p class="ph" data-instr="${esc(v)}">[${esc(v)}]</p>`;
  });
  return h;
}
let WT = null; // open Word tab state
function openWord(tk, mode, ver) {
  closeWord(true);
  const fn = `${TYPES[tk.type].short}_${CLIENTS[tk.client].en.split(' ')[0]}_${tk.version || 'v0.1'}.docx`, ro = mode === 'read' || !!ver || DONE(tk);
  WT = { tk, mode: ro ? 'read' : mode, dirty: false, fn, pane: 'cop', msgs: [] };
  const w = document.createElement('div'); w.className = 'wtab'; w.id = 'wtab'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Word');
  w.innerHTML = `<div class="strip"><div class="bt" data-wclose title="${L2('Back to Studies Platform', 'العودة لمنصة الدراسات')}"><span class="fav" style="background:var(--brand-header)">S</span><span class="ell">${L2('Studies Platform', 'منصة الدراسات')}</span></div><div class="bt on"><span class="fav" style="background:#185ABD">W</span><span class="ell">${esc(fn)} — Word</span><button class="x" data-wclose aria-label="${L2('Close tab', 'إغلاق التبويب')}">${ic('dismiss', 12)}</button></div></div>
    <div class="url">${ic('lock_closed', 14, 'fg3')}<div class="box">sidf.sharepoint.com/sites/Studies/Shared Documents/${esc(tk.id)}/${esc(fn)}</div><span class="t12 muted">${L2('Opened from the app with Launch()', 'فُتح من التطبيق عبر Launch()')}</span></div>
    <div class="wd ${ro ? 'wd-rd' : ''}"><div class="wd-top"><span class="lg">W</span><span class="fn">${esc(fn)}</span><span class="sv" id="wsv">· ${ro ? L2('Read-only', 'للقراءة فقط') : L2('Saved to SharePoint', 'محفوظ في SharePoint')}</span><span class="sp"></span>${ro ? `<button class="shr" data-wdl>${ic('arrow_download', 14)}${L2('Download', 'تنزيل')}</button>` : ''}<button class="shr">${ic('share', 14)}${L2('Share', 'مشاركة')}</button>${PA.av(S.me, 28)}</div>
      <div class="wd-rib"><div class="tabs"><span>${L2('File', 'ملف')}</span><span class="${WT.mode === 'review' ? '' : 'on'}">${L2('Home', 'الشريط الرئيسي')}</span><span>${L2('Insert', 'إدراج')}</span><span>${L2('Layout', 'تخطيط')}</span><span>${L2('References', 'مراجع')}</span><span class="${WT.mode === 'review' ? 'on' : ''}">${L2('Review', 'مراجعة')}</span><span>${L2('View', 'عرض')}</span></div>
        <div class="cmds"><span class="b">${ic('arrow_undo', 16)}</span><span class="v"></span><span class="b" style="font-family:Calibri">Calibri ▾</span><span class="b">11 ▾</span><span class="v"></span><span class="b" data-wfmt="bold"><b>B</b></span><span class="b" data-wfmt="italic"><i>I</i></span><span class="b" data-wfmt="underline"><u>U</u></span><span class="v"></span><span class="b">${ic('text_bullet_list_ltr', 16)}</span><span class="v"></span>${ro ? '' : `<span class="b" data-wnewc>${ic('comment', 16)}${L2('New comment', 'تعليق جديد')}</span>`}<span class="b" data-wpane="cmt">${ic('comment', 16)}${L2('Comments', 'التعليقات')}</span><span style="flex:1"></span><span class="b cop" data-wpane="cop">${ic('sparkle', 16)}Copilot</span></div></div>
      ${ver ? `<div class="pa-mbar info" style="border-radius:0">${ic('history', 16, 'st')}<div class="msg">${L2('Version ', 'الإصدار ')}${esc(ver)} · ${L2('SharePoint version history', 'سجل إصدارات SharePoint')}</div></div>` : DONE(tk) ? `<div class="pa-mbar ok" style="border-radius:0">${ic('lock_closed', 16, 'st')}<div class="msg">${L2('Approved v1.0 — final record, read-only.', 'إصدار معتمد 1.0 — للقراءة فقط.')}</div></div>` : WT.mode === 'review' ? `<div class="pa-mbar warn" style="border-radius:0">${ic('document_search', 16, 'st')}<div class="msg">${L2('Reviewing — add comments on the text, then approve or request changes in the Studies Platform tab.', 'المراجعة — أضف تعليقات ثم اعتمد أو اطلب تعديلات من تبويب منصة الدراسات.')}</div></div>` : ''}
      <div class="wd-body"><div class="wd-canvas"><div class="wd-page" id="wpage" ${ro ? '' : 'contenteditable="true"'} spellcheck="false">${S.docs[tk.id]}</div></div><aside class="wd-pane" id="wpane"></aside></div></div>`;
  document.body.appendChild(w); paintPane(); markCmts();
  const pg = $('#wpage', w); let tmr;
  pg.addEventListener('input', () => { if (!WT) return; WT.dirty = true; const s = $('#wsv'); if (s) s.textContent = '· ' + L2('Saving…', 'جارٍ الحفظ…'); clearTimeout(tmr); tmr = setTimeout(() => { if (!WT || !pg.isConnected) return; S.docs[tk.id] = pg.innerHTML; save(); const s2 = $('#wsv'); if (s2) s2.textContent = '· ' + L2('Saved to SharePoint', 'محفوظ في SharePoint'); }, 700); });
  pg.addEventListener('focusin', e => { const ph = e.target.closest && e.target.closest('.ph'); });
}
function closeWord(silent) {
  const w = $('#wtab'); if (!w) return; const st = WT; const pg = $('#wpage', w);
  if (st && st.mode !== 'read' && pg) { S.docs[st.tk.id] = pg.innerHTML; }
  w.remove(); WT = null;
  if (st && st.mode === 'edit' && st.dirty && !silent) { act(st.tk, 'saveword', { note: L2('Edited in Word', 'عُدّل في Word') }); PA.notify(`<b>${L2('Saved ', 'حُفظ ')}${esc(st.tk.version)}</b> ${L2('to SharePoint. Version history updated.', 'في SharePoint. حُدّث سجل الإصدارات.')}`, 'ok', 3000); }
  else { save(); if (!silent) render(); }
}
function paintPane() {
  const p = $('#wpane'); if (!p || !WT) return; const tk = WT.tk, C = S.cmts[tk.id] || [];
  const head = `<div class="tabs2"><button class="${WT.pane === 'cop' ? 'on' : ''}" data-wpane="cop">Copilot</button><button class="${WT.pane === 'cmt' ? 'on' : ''}" data-wpane="cmt">${L2('Comments', 'التعليقات')} (${C.filter(c => !c.res).length})</button></div>`;
  if (WT.pane === 'cmt') { p.innerHTML = head + `<div class="msgs"><div class="wd-cmts">${C.length ? C.map(c => `<div class="wd-cmt ${c.res ? 'res' : ''}" data-cid="${c.id}"><div class="h">${PA.av(c.by, 20)}<b>${esc(nm(c.by))}</b><span class="muted">${esc(rel(c.at))}</span></div>${c.quote ? `<div class="muted" style="border-inline-start:3px solid #F2C811;padding-inline-start:6px;margin-bottom:4px">${esc(c.quote.slice(0, 90))}</div>` : ''}<div>${esc(c.text)}</div>${(c.rep || []).map(r => `<div style="margin-top:6px;padding-inline-start:10px;border-inline-start:2px solid #EDEBE9"><b>${esc(nm(r.by))}</b> ${esc(r.text)}</div>`).join('')}
      ${c.res ? `<div class="muted t12" style="margin-top:4px">${L2('Resolved', 'محلول')}</div>` : WT.mode === 'read' ? '' : `<div class="wd-ins"><button class="pa-btn sm" data-crep="${c.id}">${L2('Reply', 'رد')}</button><button class="pa-btn sm" data-cres="${c.id}">${ic('checkmark', 12)}${L2('Resolve thread', 'حل السلسلة')}</button>${WT.mode === 'edit' ? `<button class="pa-btn sm" data-cfix="${c.id}">${ic('sparkle', 12)}${L2('Suggest fix', 'اقتراح إصلاح')}</button>` : ''}</div>`}</div>`).join('') : `<div class="muted t12">${L2('No comments yet. Select text and choose New comment.', 'لا تعليقات بعد. حدد نصاً واختر تعليق جديد.')}</div>`}</div></div>`; return; }
  const ST = WT.mode === 'edit' ? [['draft', L2('Draft the empty sections', 'صياغة الأقسام الفارغة')], ['sel', L2('Draft or improve the section I’m in', 'صياغة أو تحسين القسم الحالي')], ['sim', L2('Compare with similar approved studies', 'مقارنة مع دراسات معتمدة مشابهة')], ['rev', L2('Review the draft against the SIDF checklist', 'مراجعة المسودة مقابل قائمة SIDF')], ['ar', L2('Translate the selection to Arabic', 'ترجمة النص المحدد إلى العربية')]]
    : WT.mode === 'review' ? [['rev', L2('Review the draft against the SIDF checklist', 'مراجعة المسودة مقابل قائمة SIDF')], ['sum', L2('Summarise this report', 'لخّص هذا التقرير')], ['sim', L2('Compare with similar approved studies', 'مقارنة مع دراسات معتمدة مشابهة')]]
    : [['sum', L2('Summarise this report', 'لخّص هذا التقرير')], ['sim', L2('Compare with similar approved studies', 'مقارنة مع دراسات معتمدة مشابهة')]];
  p.innerHTML = head + `<div class="agent"><span class="ag">${ic('bot', 16)}</span><div><div class="an">SIDF Studies Assistant</div><div class="as">${L2('Agent · Knowledge: report library, task folder, SIDF guidelines', 'وكيل · المعرفة: مكتبة التقارير، مجلد المهمة، أدلة SIDF')}</div></div></div>
    <div class="msgs" id="wmsgs">${WT.msgs.length ? WT.msgs.map(m => `<div class="wd-msg ${m.u ? 'u' : 'a'}">${m.h}</div>`).join('') : `<div class="wd-msg a">${L2('I work with this document. Pick a starter or ask me anything.', 'أعمل على هذا المستند. اختر بداية أو اسألني.')}</div>`}<div class="wd-starters">${ST.map(([k, l]) => `<button class="wd-starter" data-ws="${k}">${ic('sparkle', 16)}${esc(l)}</button>`).join('')}</div></div>
    <div class="in"><div class="box"><input id="wq" placeholder="${L2('Message SIDF Studies Assistant', 'راسل مساعد دراسات SIDF')}"><span data-wsend style="cursor:pointer">${ic('send', 16, 'flip')}</span></div><div class="pa-ai-note" style="margin-top:4px">${L2('Microsoft 365 Copilot in Word · declarative agent · AI content may be incorrect', 'Microsoft 365 Copilot في Word · قد يحتوي المحتوى على أخطاء')}</div></div>`;
  const m = $('#wmsgs'); m.scrollTop = 1e5;
}
function markCmts() { /* anchors already stored in the document HTML */ }
function agentSay(u, h, after) {
  WT.msgs.push({ u: 1, h: esc(u) }, { h: `<span style="display:inline-flex;gap:6px;align-items:center"><span class="pa-spin sm"></span>${L2('Working…', 'جارٍ العمل…')}</span>` }); WT.pane = 'cop'; paintPane();
  setTimeout(() => { if (!WT) return; WT.msgs[WT.msgs.length - 1] = { h }; paintPane(); after && after(); }, 800);
}
let lastRange = null;
document.addEventListener('selectionchange', () => { const s = getSelection(); if (s && s.rangeCount && WT) { const r = s.getRangeAt(0), pg = $('#wpage'); if (pg && pg.contains(r.commonAncestorContainer)) lastRange = r.cloneRange(); } });
function curSection() { const pg = $('#wpage'); if (!pg) return null; let n = lastRange ? lastRange.startContainer : null; while (n && n !== pg && !(n.nodeType === 1 && n.matches && n.matches('p.ai,p.ph'))) n = n.parentNode; if (n && n !== pg) return n; return pg.querySelector('p.ph') || null; }
document.addEventListener('click', e => {
  if (!WT) return; const tk = WT.tk;
  if (e.target.closest('[data-wclose]')) { e.stopPropagation(); closeWord(); return; }
  const wp = e.target.closest('[data-wpane]'); if (wp) { WT.pane = wp.dataset.wpane; paintPane(); return; }
  const f = e.target.closest('[data-wfmt]'); if (f && WT.mode !== 'read') { e.preventDefault(); document.execCommand(f.dataset.wfmt); return; }
  if (e.target.closest('[data-wdl]')) { PA.notify(L2('<b>Downloading</b> the approved report (.docx).', '<b>جارٍ تنزيل</b> التقرير المعتمد.'), 'ok', 2500); return; }
  if (e.target.closest('[data-wnewc]')) {
    const s = lastRange; const quote = s ? s.toString() : '';
    PA.dialog({ title: L2('New comment', 'تعليق جديد'), w: 440, body: `${quote ? `<div class="muted t12" style="border-inline-start:3px solid #F2C811;padding-inline-start:8px">${esc(quote.slice(0, 160))}</div>` : `<div class="muted t12">${L2('Tip: select text first to anchor the comment.', 'تلميح: حدد نصاً أولاً لربط التعليق.')}</div>`}<div class="pa-input multi"><textarea id="wcn" placeholder="${L2('Add a comment… use @ to mention', 'أضف تعليقاً… استخدم @ للإشارة')}"></textarea></div>`, actions: [{ t: L2('Post', 'نشر'), p: 1, v: 'ok' }, { t: L2('Cancel', 'إلغاء') }] }).then(v => {
      const text = (S._wcn || '').trim(); S._wcn = ''; if (v !== 'ok' || !text || !WT) return;
      const id = 'c' + Date.now(); (S.cmts[tk.id] = S.cmts[tk.id] || []).unshift({ id, by: S.me, at: nowISO(), text, quote, res: false, rep: [] });
      if (s && quote) { try { const sp = document.createElement('span'); sp.className = 'cmt-anchor'; sp.dataset.c = id; s.surroundContents(sp); } catch (er) {} S.docs[tk.id] = $('#wpage').innerHTML; }
      log(tk, 'Comment added in Word'); if (S.me !== tk.officer) notifyU(tk.officer, PEOPLE[S.me].name + ' commented on ' + tk.id + ' in Word', tk.id, 'info');
      save(); WT.pane = 'cmt'; paintPane(); });
    return;
  }
  const cr = e.target.closest('[data-cres]'); if (cr) { const c = (S.cmts[tk.id] || []).find(x => x.id === cr.dataset.cres); if (c) { c.res = true; const a = $(`#wpage [data-c="${c.id}"]`); if (a) a.replaceWith(...a.childNodes); S.docs[tk.id] = $('#wpage').innerHTML; save(); paintPane(); } return; }
  const rp = e.target.closest('[data-crep]'); if (rp) { const c = (S.cmts[tk.id] || []).find(x => x.id === rp.dataset.crep); PA.dialog({ title: L2('Reply', 'رد'), w: 420, body: `<div class="pa-input multi"><textarea id="wcn"></textarea></div>`, actions: [{ t: L2('Post reply', 'نشر الرد'), p: 1, v: 'ok' }, { t: L2('Cancel', 'إلغاء') }] }).then(v => { const t2 = (S._wcn || '').trim(); S._wcn = ''; if (v === 'ok' && t2 && c) { c.rep = c.rep || []; c.rep.push({ by: S.me, text: t2, at: nowISO() }); save(); paintPane(); } }); return; }
  const cf = e.target.closest('[data-cfix]'); if (cf) { const c = (S.cmts[tk.id] || []).find(x => x.id === cf.dataset.cfix); const fix = `The capital cost of SAR ${Math.round(CLIENTS[tk.client].loan * 1.45)}M reconciles with the three competitive M&E quotations within 3.2% (Source: Capex quotations v2).`; agentSay(L2('Suggest a fix for: ', 'اقترح إصلاحاً لـ: ') + c.text, `${L2('Suggested wording that answers the reviewer:', 'صياغة مقترحة ترد على المراجع:')}<br><i>${esc(fix)}</i><div class="wd-ins"><button class="pa-btn sm primary" data-wins="${esc(fix)}">${L2('Insert into document', 'إدراج في المستند')}</button><button class="pa-btn sm">${ic('copy', 12)}${L2('Copy', 'نسخ')}</button></div>`); return; }
  const ins = e.target.closest('[data-wins]'); if (ins) { const pg = $('#wpage'), sec = curSection(), txt = ins.dataset.wins; if (ins.dataset.replace && sec) { sec.className = 'ai'; sec.innerHTML = esc(txt).replace(/\n/g, '<br>'); } else if (sec && sec.classList.contains('ph')) { sec.className = 'ai'; sec.innerHTML = esc(txt).replace(/\n/g, '<br>'); } else { const p = document.createElement('p'); p.className = 'ai'; p.innerHTML = esc(txt); (sec || pg.lastElementChild).after(p); }
    WT.dirty = true; S.docs[tk.id] = pg.innerHTML; save(); ins.outerHTML = `<span class="pa-badge ok tint">${L2('Inserted', 'أُدرج')}</span>`; WT.msgs[WT.msgs.length - 1].h = $('#wmsgs').lastElementChild.innerHTML; log(tk, 'Drafted a section with Copilot'); return; }
  const ws = e.target.closest('[data-ws]'); if (ws) wsDo(ws.dataset.ws, ws.textContent);
  if (e.target.closest('[data-wsend]')) wsSend();
});
document.addEventListener('keydown', e => { if (e.target.id === 'wq' && e.key === 'Enter') wsSend(); if (e.key === 'Escape' && WT && !$('.pa-scrim')) closeWord(); });
document.addEventListener('input', e => { if (e.target.id === 'wcn') S._wcn = e.target.value; });
function wsSend() { const i = $('#wq'); if (!i || !i.value.trim()) return; const q = i.value.trim(); const k = /draft|write|صياغ|اكتب/i.test(q) ? 'sel' : /similar|مشابه/i.test(q) ? 'sim' : /review|check|راجع/i.test(q) ? 'rev' : /arabic|ترجم|عرب/i.test(q) ? 'ar' : 'sum'; wsDo(k, q); }
function wsDo(k, label) {
  const tk = WT.tk, pg = $('#wpage');
  if (k === 'draft') { const ph = [...pg.querySelectorAll('p.ph')]; if (!ph.length) { agentSay(label, L2('All sections already have text. Place the cursor in a section and ask me to improve it.', 'كل الأقسام تحتوي نصاً. ضع المؤشر في قسم واطلب تحسينه.')); return; }
    agentSay(label, `${L2('Drafted ', 'تمت صياغة ')}${ph.length} ${L2('sections from the task folder and similar approved studies. Review the purple text before submitting.', 'أقسام من مجلد المهمة والدراسات المعتمدة المشابهة. راجع النص البنفسجي قبل الإرسال.')}<div class="pa-ai-note">${L2('Sources: feasibility study v3, capex quotations v2, site visit notes', 'المصادر: دراسة الجدوى، عروض الأسعار، ملاحظات الزيارة')}</div>`, () => { ph.forEach(p => { p.className = 'ai'; p.innerHTML = esc(secText(tk, p.dataset.instr)).replace(/\n/g, '<br>'); }); WT.dirty = true; S.docs[tk.id] = pg.innerHTML; save(); log(tk, 'Smart Report Builder drafted ' + ph.length + ' sections'); }); return; }
  if (k === 'sel') { const sec = curSection(); if (!sec) { agentSay(label, L2('Place the cursor inside a section first.', 'ضع المؤشر داخل قسم أولاً.')); return; } const txt = secText(tk, sec.dataset.instr || sec.previousElementSibling?.textContent || ''); agentSay(label, `${L2('Here is a draft for this section:', 'إليك مسودة لهذا القسم:')}<br><i>${esc(txt).replace(/\n/g, '<br>')}</i><div class="wd-ins"><button class="pa-btn sm primary" data-wins="${esc(txt)}" data-replace="1">${L2('Insert into document', 'إدراج في المستند')}</button><button class="pa-btn sm">${ic('copy', 12)}${L2('Copy', 'نسخ')}</button></div>`); return; }
  if (k === 'sim') { agentSay(label, similarOf(tk).map(x => `• <b>${esc(x.type)}</b> — ${esc(x.title)} (${x.year}) · ${x.rel}%`).join('<br>') + `<br><br>${L2('Your capex per unit is 4% above their median; cite the reason in section C.', 'تكلفتك لكل وحدة أعلى بـ4% من الوسيط؛ اذكر السبب في القسم C.')}`); return; }
  if (k === 'rev') { const ph = pg.querySelectorAll('p.ph').length, open = tk.checklist.filter(x => !x.done); agentSay(label, `${L2('Checked against the SIDF ', 'تم الفحص مقابل قائمة SIDF لـ')}${esc(TYPES[tk.type].short)}${L2(' checklist:', ':')}<br>${tk.checklist.map(x => (x.done ? '✔ ' : '✖ ') + esc(x.t)).join('<br>')}${ph ? `<br>✖ ${ph} ${L2('empty sections', 'أقسام فارغة')}` : ''}<div class="pa-ai-note" style="margin-top:6px">${L2('Findings stay in this pane — Copilot can’t add Word comments.', 'تبقى النتائج هنا — لا يمكن لـCopilot إضافة تعليقات Word.')}</div>`); return; }
  if (k === 'ar') { const s = lastRange ? lastRange.toString() : ''; const ar = 'يهدف المشروع إلى إنشاء مصنع حديث بطاقة إنتاجية معتمدة، وقد تمت مراجعة التكاليف الرأسمالية والتشغيلية ومطابقتها مع عروض الأسعار المقدمة من الموردين.'; agentSay(label, (s ? '' : L2('No text selected — translating the first paragraph.<br>', 'لا يوجد نص محدد — ترجمة الفقرة الأولى.<br>')) + `<div dir="rtl" lang="ar">${ar}</div><div class="wd-ins"><button class="pa-btn sm primary" data-wins="${esc(ar)}">${L2('Insert below', 'إدراج أسفل')}</button></div>`); return; }
  const c = CLIENTS[tk.client]; agentSay(label, `${esc(TYPES[tk.type].en)} — ${esc(c.en)}. ${L2('Financing SAR ', 'التمويل ')}${c.loan}M · ${esc(c.city)}. ${pg.querySelectorAll('p.ai').length} ${L2('drafted sections', 'أقسام مصاغة')}, ${pg.querySelectorAll('p.ph').length} ${L2('empty', 'فارغة')}. ${L2('Recommendation: ', 'التوصية: ')}${esc(secText(tk, 'recommend').slice(0, 140))}…`);
}
/* Library reader — Word for the web read view */
function openLib(id) {
  const x = LIB.concat(S.libX).find(l => l.id === id); if (!x) return;
  if (x.task && byId(x.task)) { const tk = byId(x.task); if (!S.docs[tk.id]) S.docs[tk.id] = buildDoc(tk, true); openWord(tk, 'read'); return; }
  const tyk = Object.keys(TYPES).find(k => TYPES[k].short === x.type) || 'ftr';
  const fake = { id: x.id, type: tyk, dept: TYPES[tyk].dept === 'MSD' ? 'MSD' : 'PSD', client: x.client, phase: 'Appraisal', origin: 'Tamkeen+ · ' + CLIENTS[x.client].la, version: x.ver, status: 'approved', checklist: [], deps: [], archived: false, activity: [] };
  S.docs[x.id] = S.docs[x.id] || buildDoc(fake, true).replace(/<h1>[^<]*<\/h1>/, `<h1>${esc(x.title)}</h1>`);
  openWord(fake, 'read');
}
