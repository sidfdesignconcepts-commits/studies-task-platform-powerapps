/* Studies Platform — Power Apps build: state, data helpers, workflow (Dataverse + Power Automate in the real build) */
const { PEOPLE, ACTING, TYPES, CLIENTS, STEPS, TASKS, LIB, TPL, PRODUCTS, I18N, DAY } = window.STC;
const $ = PA.$, $$ = PA.$$, esc = PA.esc;
const LS = { get(k, d) { try { const v = localStorage.getItem('stcpa.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('stcpa.' + k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem('stcpa.' + k); } catch (e) {} } };

const S = {
  me: LS.get('me', 'u-noura'), lang: LS.get('lang', 'en'), tcView: LS.get('tcView', 'list'), pill: 'all', q: '', mine: null,
  f: { type: [], prio: [], owner: [], sla: [], dept: [], from: '', to: '' }, fopen: false, notifs: LS.get('notifs', []),
  docs: LS.get('docs', {}), cmts: LS.get('cmts', {}), planner: LS.get('planner', null), libX: LS.get('libX', []), chats: {}, tabs: {}, newSeq: LS.get('seq', 2800),
  stepCfg: LS.get('stepCfg', null), typeCfg: LS.get('typeCfg', null), sel: new Set(),
};
const isAr = () => S.lang === 'ar';
const me = () => PEOPLE[S.me];
const role = () => me().role;
const isMgr = () => role() !== 'officer';
S.mine = LS.get('mine.' + S.me, role() === 'officer');

/* ---------- persistence (Dataverse in the real build) ---------- */
const MUT = ['officer', 'tl', 'tlPlanned', 'status', 'stage', 'priority', 'progress', 'due', 'stepDates', 'hold', 'returned', 'version', 'checklist', 'comments', 'activity', 'docs', 'archived', 'versions', 'emails'];
function save() {
  const snap = {}; TASKS.forEach(t => { snap[t.id] = {}; MUT.forEach(k => { if (t[k] !== undefined) snap[t.id][k] = t[k]; }); if (t.created) snap[t.id].__new = { id: t.id, type: t.type, dept: t.dept, client: t.client, received: t.received, dm: t.dm, director: t.director, slaDays: t.slaDays, requester: t.requester, origin: t.origin, phase: t.phase, desc: t.desc, deps: t.deps, tags: t.tags, created: 1 }; });
  LS.set('tasks', snap); LS.set('notifs', S.notifs.slice(0, 200)); LS.set('docs', S.docs); LS.set('cmts', S.cmts); LS.set('libX', S.libX); LS.set('seq', S.newSeq); LS.set('planner', S.planner); LS.set('stepCfg', S.stepCfg); LS.set('typeCfg', S.typeCfg);
}
(function load() {
  const snap = LS.get('tasks', null); if (!snap) return;
  Object.values(snap).forEach(v => { if (v.__new && !TASKS.find(t => t.id === v.__new.id)) TASKS.unshift({ ...v.__new, checklist: [], comments: [], activity: [], docs: [] }); });
  TASKS.forEach(t => { const v = snap[t.id]; if (v) MUT.forEach(k => { if (v[k] !== undefined) t[k] = v[k]; }); });
  if (S.typeCfg) Object.entries(S.typeCfg).forEach(([k, v]) => { TYPES[k] = Object.assign(TYPES[k] || {}, v); });
})();
function resetDemo() { ['tasks', 'notifs', 'docs', 'cmts', 'libX', 'seq', 'planner', 'stepCfg', 'typeCfg'].forEach(k => LS.del(k)); location.hash = '#/home'; location.reload(); }

/* ---------- format ---------- */
const t = k => (isAr() && I18N.ar[k]) || k;
const loc = () => isAr() ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB';
const fdate = (iso, o) => iso ? new Intl.DateTimeFormat(loc(), o || { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : '—';
const fshort = iso => iso ? new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short' }).format(new Date(iso)) : '—';
const fdt = iso => iso ? new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) : '—';
const hijri = d => { try { return new Intl.DateTimeFormat(isAr() ? 'ar-SA-u-ca-islamic-umalqura-nu-latn' : 'en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { return ''; } };
const rel = iso => { const m = (Date.now() - new Date(iso)) / 6e4; if (m < 1) return isAr() ? 'الآن' : 'Just now'; if (m < 60) return isAr() ? 'قبل ' + Math.round(m) + ' د' : Math.round(m) + ' min'; if (m < 1440) return isAr() ? 'قبل ' + Math.round(m / 60) + ' س' : Math.round(m / 60) + ' h'; return fshort(iso); };
const nowISO = () => new Date().toISOString();
const ymd = d => PA.ymd(new Date(d));

/* ---------- people (Office 365 Users in the real build) ---------- */
const AVS = ['ahmed', 'bandar', 'fahad', 'faisal', 'faraj', 'huda', 'khalid', 'lama', 'majed', 'mansour', 'nasser', 'noura', 'omar', 'reem', 'saad', 'sara', 'sudairi', 'turki', 'yousef'];
const nm = id => !id ? '—' : id === 'system' ? (isAr() ? 'النظام' : 'System') : id === 'client' ? (isAr() ? 'العميل' : 'Client') : PEOPLE[id] ? (isAr() ? PEOPLE[id].ar : PEOPLE[id].name) : id;
const ptitle = id => PEOPLE[id] ? (isAr() ? PEOPLE[id].titleAr : PEOPLE[id].title) : '';
PA.people = {}; Object.entries(PEOPLE).forEach(([id, p]) => { const k = id.slice(2); PA.people[id] = { n: p.name, r: p.title, img: AVS.includes(k) ? k : null }; });
PA.people.system = { n: 'System', r: '' }; PA.people.client = { n: 'Client', r: '' };
const _avBase = PA.av;
PA.av = (id, size, opt) => { const p = PA.people[id]; if (p && !p.img) { const c = ['c1', 'c2', 'c3', 'c4', 'c5'][[...String(id)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 5]; return `<span class="pa-av${size ? ' s' + size : ''} ${c}" title="${esc(nm(id))}">${esc(PA.ini(p.n.replace('Dr. ', '')))}</span>`; } return _avBase(id, size, opt); };
const ROLE_L = { officer: 'Officer', tl: 'Team Lead', dm: 'Division Manager', director: 'Director', rm: 'Relationship Manager' };
const ROLE_AR = { officer: 'أخصائي', tl: 'قائد فريق', dm: 'مدير قسم', director: 'مدير إدارة', rm: 'مدير علاقة' };
const rolel = r => isAr() ? ROLE_AR[r] : ROLE_L[r];

/* ---------- task helpers ---------- */
const byId = id => TASKS.find(x => x.id === id);
const tyl = ty => TYPES[ty] ? (isAr() ? TYPES[ty].ar : TYPES[ty].en) : ty;
const cn = tk => isAr() ? CLIENTS[tk.client].ar : CLIENTS[tk.client].en;
const ttl = tk => tk.title || tyl(tk.type) + ' — ' + cn(tk);
const DIRECTOR = { PSD: 'u-sara', MSD: 'u-mansour' };
const dirOf = d => DIRECTOR[d] || 'u-sara';
function owner(tk) { if (tk.status === 'approved' || tk.archived) return null; return [null, tk.dm, tk.tl || tk.tlPlanned, tk.officer, tk.tl || tk.tlPlanned, tk.dm, dirOf(tk.dept), null][tk.stage]; }
const canAct = tk => owner(tk) === S.me;
const stepsOf = tk => (S.stepCfg || STEPS).map((s, i) => ({ ...STEPS[i], ...s, i, skip: STEPS[i].k === 'director' && !tk.director }));
function slaOf(tk) {
  const due = new Date(tk.due), now = new Date();
  if (tk.status === 'approved') { const fin = tk.stepDates[7] || tk.stepDates[6] || tk.stepDates[5]; const late = fin && new Date(fin) > due; return { c: 'done', l: late ? (isAr() ? 'أُنجزت متأخرة' : 'Met late') : (isAr() ? 'ضمن المدة' : 'Met'), d: 0 }; }
  if (tk.status === 'onhold') return { c: 'pause', l: isAr() ? 'موقوفة' : 'Paused', d: 0 };
  const d = Math.ceil((due - now) / DAY);
  if (d < 0) return { c: 'late', l: isAr() ? 'متأخرة ' + Math.abs(d) + ' ي' : Math.abs(d) + 'd overdue', d };
  if (d === 0) return { c: 'risk', l: isAr() ? 'تستحق اليوم' : 'Due today', d };
  if (d <= 2) return { c: 'risk', l: isAr() ? 'تبقّى ' + d + ' ي' : d + 'd left', d };
  return { c: 'ok', l: isAr() ? 'تبقّى ' + d + ' ي' : d + 'd left', d };
}
const SLA_B = { ok: 'ok tint', risk: 'warn tint', late: 'bad tint', pause: 'neutral tint', done: 'neutral tint' };
const SLA_I = { ok: 'clock', risk: 'clock', late: 'error_circle', pause: 'pause', done: 'checkmark_circle' };
const slaBadge = tk => { const s = slaOf(tk); return `<span class="pa-badge ${SLA_B[s.c]}">${ic(SLA_I[s.c], 12)}${esc(s.l)}</span>`; };
const vst = tk => tk.archived ? 'cancelled' : tk.status === 'received' || tk.stage === 1 ? 'new' : tk.status === 'assigned' ? (tk.stage === 2 ? 'allocate' : 'notstarted') : tk.status === 'review' ? (tk.stage === 4 ? 'tlreview' : tk.stage === 5 ? 'dmapproval' : 'dirsignoff') : tk.status;
const VL = { new: 'New', allocate: 'To allocate', notstarted: 'Not started', inprogress: 'In progress', draft: 'Draft', onhold: 'On hold', returned: 'Changes requested', tlreview: 'TL review', dmapproval: 'DM approval', dirsignoff: 'Director sign-off', approved: 'Approved', cancelled: 'Cancelled' };
const VLA = { new: 'جديدة', allocate: 'بانتظار الإسناد', notstarted: 'لم تبدأ', inprogress: 'قيد التنفيذ', draft: 'مسودة', onhold: 'معلقة', returned: 'مطلوب تعديلات', tlreview: 'مراجعة قائد الفريق', dmapproval: 'اعتماد مدير القسم', dirsignoff: 'اعتماد مدير الإدارة', approved: 'معتمدة', cancelled: 'ملغاة' };
const vl = k => isAr() ? VLA[k] : VL[k];
const VB = { new: 'info tint', allocate: 'info tint', notstarted: 'neutral tint', inprogress: 'info tint', draft: 'neutral tint', onhold: 'warn tint', returned: 'bad tint', tlreview: 'warn tint', dmapproval: 'warn tint', dirsignoff: 'warn tint', approved: 'ok tint', cancelled: 'neutral tint' };
const stBadge = tk => { const k = typeof tk === 'string' ? tk : vst(tk); return `<span class="pa-badge sq ${VB[k]}">${esc(vl(k))}</span>`; };
const PRL = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' };
const PRA = { critical: 'حرجة', high: 'عالية', medium: 'متوسطة', low: 'منخفضة' };
const prl = p => isAr() ? PRA[p] : PRL[p];
const PRB = { critical: 'bad', high: 'bad tint', medium: 'warn tint', low: 'neutral tint' };
const prBadge = p => `<span class="pa-badge ${PRB[p]}">${esc(prl(p))}</span>`;
const typeBadge = tk => `<span class="pa-badge sq ${tk.dept === 'PSD' ? 'tint' : 'info tint'}">${esc(TYPES[tk.type].short)}</span>`;
const stageName = tk => tk.archived ? vl('cancelled') : tk.status === 'approved' ? (isAr() ? 'منشور' : 'Published') : (isAr() ? STEPS[tk.stage].ar : STEPS[tk.stage].en);
const urg = tk => { if (tk.status === 'approved') return 999; const s = slaOf(tk); return (s.c === 'pause' ? 20 : s.d) - (tk.status === 'returned' ? 4 : 0) - ({ critical: 3, high: 2, medium: 1, low: 0 }[tk.priority]); };
const normQ = s => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const DONE = tk => tk.status === 'approved' || tk.archived;

function visible() {
  const r = role(), d = me().dept;
  if (r === 'officer') return TASKS.filter(x => !x.archived && (x.officer === S.me || owner(x) === S.me));
  let L = TASKS.filter(x => !x.archived && (r === 'director' ? true : x.dept === d));
  if (r === 'tl') L = L.filter(x => (x.tl || x.tlPlanned) === S.me || owner(x) === S.me || (x.officer && PEOPLE[x.officer] && PEOPLE[x.officer].team === S.me));
  return L;
}
const myActions = () => visible().filter(x => canAct(x));
const PILLS = [['all', 'All'], ['action', 'Awaiting my action'], ['new', 'New'], ['progress', 'In progress'], ['review', 'In review'], ['returned', 'Changes requested'], ['onhold', 'On hold'], ['risk', 'At risk'], ['late', 'Overdue'], ['approved', 'Approved']];
const PILLA = { all: 'الكل', action: 'بانتظار إجرائي', new: 'جديدة', progress: 'قيد التنفيذ', review: 'قيد المراجعة', returned: 'مطلوب تعديلات', onhold: 'معلقة', risk: 'معرضة للتأخير', late: 'متأخرة', approved: 'معتمدة' };
function pillMatch(x, p) {
  const v = vst(x), s = slaOf(x).c;
  return p === 'all' ? !DONE(x) : p === 'action' ? canAct(x) : p === 'new' ? ['new', 'allocate', 'notstarted'].includes(v) : p === 'progress' ? ['inprogress', 'draft'].includes(v) : p === 'review' ? ['tlreview', 'dmapproval', 'dirsignoff'].includes(v)
    : p === 'returned' ? v === 'returned' : p === 'onhold' ? v === 'onhold' : p === 'risk' ? s === 'risk' : p === 'late' ? s === 'late' : p === 'approved' ? x.status === 'approved' : true;
}
function filtered(p = S.pill) {
  const q = normQ(S.q.trim()), f = S.f;
  let L = visible();
  if (S.mine && isMgr()) L = L.filter(x => owner(x) === S.me || (x.tl || x.tlPlanned) === S.me || x.dm === S.me);
  return L.filter(x => pillMatch(x, p) && (!f.type.length || f.type.includes(x.type)) && (!f.prio.length || f.prio.includes(x.priority)) && (!f.dept.length || f.dept.includes(x.dept))
    && (!f.owner.length || f.owner.includes(owner(x) || x.officer)) && (!f.sla.length || f.sla.includes(slaOf(x).c)) && (!f.from || ymd(x.due) >= f.from) && (!f.to || ymd(x.due) <= f.to)
    && (!q || normQ([x.id, ttl(x), CLIENTS[x.client].en, CLIENTS[x.client].ar, CLIENTS[x.client].sector, PEOPLE[x.officer] ? PEOPLE[x.officer].name + ' ' + PEOPLE[x.officer].ar : '', TYPES[x.type].en, TYPES[x.type].ar, TYPES[x.type].short].join(' ')).includes(q)));
}
const fCount = () => Object.values(S.f).reduce((a, v) => a + (Array.isArray(v) ? v.length : v ? 1 : 0), 0);
const sortUrg = L => L.slice().sort((a, b) => urg(a) - urg(b));
const loadOf = id => TASKS.filter(x => !DONE(x) && x.officer === id && x.stage >= 3 && x.stage <= 6).length;
const teamOf = tl => Object.keys(PEOPLE).filter(k => PEOPLE[k].role === 'officer' && PEOPLE[k].team === tl);
const tlsOf = dept => Object.keys(PEOPLE).filter(k => PEOPLE[k].role === 'tl' && PEOPLE[k].dept === dept);
const tlLoad = tl => TASKS.filter(x => !DONE(x) && (x.tl || x.tlPlanned) === tl && x.stage >= 2).length;
const freeFrom = id => { const L = TASKS.filter(x => !DONE(x) && x.officer === id).map(x => new Date(x.due)); if (loadOf(id) < (PEOPLE[id].cap || 5)) return isAr() ? 'متاح الآن' : 'Available now'; L.sort((a, b) => a - b); return (isAr() ? 'متاح من ' : 'Free from ') + fshort(L[0]); };

/* ---------- workflow engine (BPF + Power Automate in the real build) ---------- */
function log(tk, text, by = S.me) { tk.activity.unshift({ at: nowISO(), by, text }); }
function notifyU(to, text, task, kind = 'info') { if (!to || to === S.me) return; S.notifs.unshift({ id: 'n' + Date.now() + Math.random().toString(36).slice(2, 5), to, at: nowISO(), text, task, kind, un: true }); }
function bumpVer(tk) { const m = /v0\.(\d+)/.exec(tk.version || 'v0.0'); tk.version = 'v0.' + ((m ? +m[1] : 0) + 1); (tk.versions = tk.versions || []).unshift({ v: tk.version, at: nowISO(), by: S.me, note: '' }); }
function act(tk, a, p = {}) {
  const n = nowISO(), prev = owner(tk);
  switch (a) {
    case 'assignTL': tk.tl = p.to; tk.tlPlanned = p.to; tk.stage = 2; tk.status = 'assigned'; tk.stepDates[1] = n; log(tk, 'Assigned to ' + PEOPLE[p.to].name + ' (Team Lead)'); break;
    case 'assignOfficer': tk.officer = p.to; tk.stage = 3; tk.status = 'assigned'; tk.stepDates[2] = n; log(tk, 'Assigned to ' + PEOPLE[p.to].name + ' · SLA clock running'); break;
    case 'reassign': tk.officer = p.to; log(tk, 'Reassigned to ' + PEOPLE[p.to].name); break;
    case 'start': if (tk.status === 'assigned') tk.status = 'inprogress'; if (!tk.version) { tk.version = 'v0.1'; (tk.versions = tk.versions || []).unshift({ v: 'v0.1', at: n, by: S.me, note: p.note || 'Created from template' }); } tk.progress = Math.max(tk.progress, 10); log(tk, p.log || 'Report created from the SIDF template in Word'); break;
    case 'saveword': if (tk.status === 'assigned' || tk.status === 'returned' && p.edit) tk.status = tk.status === 'returned' ? 'returned' : 'inprogress'; bumpVer(tk); tk.versions[0].note = p.note || 'AutoSave'; tk.progress = Math.min(95, Math.max(tk.progress, 40)); log(tk, 'Saved ' + tk.version + ' in Word (AutoSave)'); break;
    case 'submit': tk.stage = 4; tk.status = 'review'; tk.progress = 100; tk.stepDates[3] = n; tk.checklist.forEach(c => c.done = true); bumpVer(tk); tk.versions[0].note = 'Submitted for review'; log(tk, 'Submitted for review (' + tk.version + ')'); notifyU(owner(tk), tk.id + ' submitted for your review', tk.id, 'review'); break;
    case 'approve':
      if (tk.stage === 4) { tk.stage = 5; tk.stepDates[4] = n; log(tk, 'Approved by Team Lead — forwarded to Division Manager'); notifyU(owner(tk), tk.id + ' submitted for your review', tk.id, 'review'); notifyU(tk.officer, tk.id + ' approved — moved to next approver', tk.id, 'ok'); }
      else if (tk.stage === 5 && tk.director) { tk.stage = 6; tk.stepDates[5] = n; log(tk, 'Approved by Division Manager — forwarded for Director sign-off'); notifyU(owner(tk), tk.id + ' submitted for your review', tk.id, 'review'); notifyU(tk.officer, tk.id + ' approved — moved to next approver', tk.id, 'ok'); }
      else { tk.stepDates[tk.stage] = n; tk.stage = 7; tk.status = 'approved'; tk.version = 'v1.0'; tk.stepDates[7] = n; (tk.versions = tk.versions || []).unshift({ v: 'v1.0', at: n, by: S.me, note: 'Final — approved' }); log(tk, 'Approved — final record locked, published to Tamkeen+ and the report library');
        const c = CLIENTS[tk.client]; S.libX.unshift({ id: 'LIB-' + tk.id, type: TYPES[tk.type].short, title: tyl(tk.type) + ' — ' + c.en, sector: c.sector, client: tk.client, year: String(new Date().getFullYear()), by: tk.officer, rel: 99, approved: n, ver: 'v1.0', task: tk.id });
        [tk.officer, tk.tl || tk.tlPlanned].forEach(u => notifyU(u, tk.id + ' approved and published', tk.id, 'ok'));
        TASKS.filter(x => x.deps.includes(tk.id) && !DONE(x)).forEach(x => notifyU(owner(x), tk.id + ' approved — dependency for ' + x.id + ' cleared', x.id, 'ok')); }
      break;
    case 'changes': tk.stage = 3; tk.status = 'returned'; tk.returned = (tk.returned || 0) + 1; tk.progress = 85; tk.comments.push({ by: S.me, at: n, text: p.text, kind: 'return' }); log(tk, 'Requested changes: ' + p.text); notifyU(tk.officer, tk.id + ' returned by ' + PEOPLE[S.me].name + ' with comments', tk.id, 'warn'); break;
    case 'pause': tk.prevStatus = tk.status; tk.status = 'onhold'; tk.hold = p.reason; log(tk, 'SLA paused — ' + p.reason + (p.note ? ': ' + p.note : '')); [tk.tl || tk.tlPlanned].forEach(u => notifyU(u, tk.id + ' put on hold — ' + p.reason, tk.id, 'warn')); break;
    case 'resume': tk.status = tk.prevStatus && tk.prevStatus !== 'onhold' ? tk.prevStatus : 'inprogress'; tk.hold = null; tk.due = new Date(new Date(tk.due).getTime() + DAY).toISOString(); log(tk, 'SLA resumed (due date extended by paused time)'); break;
    case 'priority': tk.priority = p.to; log(tk, 'Priority changed to ' + PRL[p.to]); break;
    case 'due': tk.due = new Date(p.to + 'T15:00').toISOString(); log(tk, 'Due date changed to ' + p.to); break;
    case 'cancel': tk.archived = true; log(tk, 'Cancelled — ' + (p.reason || 'no reason')); break;
    case 'note': tk.comments.push({ by: S.me, at: n, text: p.text, kind: 'comment' }); log(tk, 'Note added'); (p.text.match(/@(\w+)/g) || []).forEach(m => { const id = Object.keys(PEOPLE).find(k => PEOPLE[k].name.split(' ')[0].toLowerCase() === m.slice(1).toLowerCase()); if (id) notifyU(id, PEOPLE[S.me].name + ' mentioned you on ' + tk.id, tk.id, 'info'); }); break;
    case 'email': (tk.emails = tk.emails || []).unshift({ at: n, by: S.me, to: p.to, subj: p.subj, body: p.body }); log(tk, 'Email sent: ' + p.subj); break;
  }
  const nxt = owner(tk);
  if (['assignTL', 'assignOfficer', 'reassign'].includes(a)) notifyU(nxt || p.to, tk.id + ' assigned to ' + PEOPLE[nxt || p.to].name, tk.id, 'assign');
  save(); render();
  return { prev, nxt };
}
/* Hand-off: Notify() banner + in-app notification to the next owner (Power Automate) */
function handoff(tk, msg) {
  const nx = owner(tk);
  const more = nx && nx !== S.me ? ` <a class="pa-link" href="#" data-switch="${nx}" data-open="${tk.id}">${isAr() ? 'المتابعة بصفة ' : 'Continue as '}${esc(nm(nx))}</a>` : '';
  PA.notify(`<b>${esc(msg)}</b> ${nx ? (isAr() ? 'الآن لدى ' : 'Now with ') + esc(nm(nx)) + '.' : ''}${more}`, 'ok', 7000);
}

/* ---------- router ---------- */
const route = () => { const h = (location.hash || '#/home').slice(2).split('?'); const parts = h[0].split('/'); const qs = new URLSearchParams(h[1] || ''); return { name: parts[0] || 'home', id: parts[1] ? decodeURIComponent(parts[1]) : null, sub: parts[2] || null, qs }; };
const go = p => { if (location.hash !== '#/' + p) location.hash = '#/' + p; else render(); };
const PAGES = {};
let curRoute = null;
function switchUser(id) { S.me = id; LS.set('me', id); S.mine = LS.get('mine.' + id, role() === 'officer'); S.sel.clear(); S.pill = 'all'; S.f = { type: [], prio: [], owner: [], sla: [], dept: [], from: '', to: '' }; render(); const un = S.notifs.filter(n => n.to === id && n.un); if (un.length) PA.toast(isAr() ? 'لديك ' + un.length + ' إشعارات جديدة' : un.length + ' new notification' + (un.length > 1 ? 's' : ''), un[0].text, 'alert'); }
function setLang(l) { S.lang = l; LS.set('lang', l); document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; render(); }

/* ---------- shell ---------- */
const NAV = [['home', 'home', 'Home', 'الرئيسية'], ['tasks', 'task_list_square_ltr', 'Task Center', 'مركز المهام'], ['library', 'library', 'Library', 'المكتبة'], ['reports', 'data_bar_vertical', 'Reports', 'التقارير'], ['team', 'people', 'Team & workload', 'الفريق وعبء العمل'], ['settings', 'settings', 'Settings', 'الإعدادات']];
const navShow = k => k === 'team' ? role() !== 'officer' : k === 'settings' ? ['dm', 'director'].includes(role()) : true;
const spDepts = () => role() === 'director' ? ['PSD', 'MSD'] : [me().dept];
const spTypes = d => Object.keys(TYPES).filter(k => TYPES[k].dept === d || TYPES[k].dept === 'ANY');
const L2 = (en, ar) => isAr() ? ar : en;
function shellHTML(r) {
  const un = S.notifs.filter(n => n.to === S.me && n.un).length, act = myActions().length, navKey = (PAGES[r.name] || {}).nav || r.name;
  const nav = NAV.filter(n => navShow(n[0])).map(n => `<button class="md-ni" data-go="${n[0]}" ${navKey === n[0] ? 'aria-current="page"' : ''}>${ic(n[1])}<span class="lb">${L2(n[2], n[3])}</span>${n[0] === 'tasks' && act ? `<span class="pa-badge">${act}</span>` : ''}</button>`).join('');
  const sf = S.spaceSel || '', spaces = `<div class="grp row" style="justify-content:space-between">${L2('Spaces', 'المساحات')}<button class="pa-btn subtle icon sm" data-newspace aria-label="${L2('New space', 'مساحة جديدة')}" data-tip="${L2('New space', 'مساحة جديدة')}">${ic('add', 14)}</button></div>`
    + spDepts().map(d => { const op = (S.spOpen || {})[d] !== false; return `<button class="md-ni md-nig" data-spgrp="${d}" aria-expanded="${op}"><span class="sq" style="background:${d === 'PSD' ? '#517632' : '#0F6CBD'}">${d === 'PSD' ? 'P' : 'M'}</span><span class="lb">${d === 'PSD' ? L2('Project Studies', 'الدراسات الفنية') : L2('Market Studies', 'الدراسات التسويقية')}</span>${ic(op ? 'chevron_up' : 'chevron_down', 12)}</button>` + (op ? `<div class="md-nsub">` + [['all', L2('All tasks', 'كل المهام')]].concat(spTypes(d).map(k => [k, tyl(k)])).map(([k, l]) => `<button class="md-ni sub" data-space="${d}:${k}" ${r.name === 'tasks' && sf === d + ':' + k ? 'aria-current="page"' : ''}><span class="lb">${esc(l)}</span><span class="c">${visible().filter(x => x.dept === d && !DONE(x) && (k === 'all' || x.type === k)).length || ''}</span></button>`).join('') + `</div>` : ''); }).join('')
    + `<button class="md-ni" data-go="spaces" ${navKey === 'spaces' ? 'aria-current="page"' : ''}>${ic('person')}<span class="lb">${L2('My spaces', 'مساحاتي')}</span>${ic('lock_closed', 12, 'fg3')}</button>`;
  return `<div class="md-app"><header class="md-top">
    <button class="ib" aria-label="${L2('App launcher', 'مشغل التطبيقات')}">${ic('grid_dots')}</button>
    <span class="app"><img src="${window.SIDF_LOGO}" alt="SIDF"><span class="sep"></span>${L2('Studies Platform', 'منصة الدراسات')}</span>
    <div class="srch"><div id="gsearch" style="width:min(468px,100%);position:relative"><div class="pa-input">${ic('search', 16)}<input id="gq" placeholder="${L2('Search tasks, clients and reports', 'ابحث في المهام والعملاء والتقارير')}" autocomplete="off"></div><div class="pa-pop" id="gpop"></div></div></div>
    <div class="r"><button class="lang" data-lang>${isAr() ? 'English' : 'العربية'}</button>
      <button class="ib ask" data-fly="copilot" aria-label="${L2('Ask AI', 'اسأل الذكاء الاصطناعي')}">${ic('sparkle')}<span>${L2('Ask AI', 'اسأل الذكاء')}</span></button>
      <button class="ib" data-fly="ntf" aria-label="${L2('Notifications', 'الإشعارات')}">${ic('alert')}${un ? `<span class="pa-badge">${un}</span>` : ''}</button>
      <span class="me" data-pmenu title="${esc(nm(S.me))}">${PA.av(S.me, 32)}</span></div></header>
    <div class="md-body"><nav class="md-nav" aria-label="${L2('Site map', 'خريطة الموقع')}"><div class="tg"><button class="pa-btn subtle icon" data-navtg aria-label="${L2('Collapse navigation', 'طي القائمة')}">${ic('navigation')}</button></div>${nav}${spaces}</nav>
    <main class="md-main" id="page"></main>${sidePanes(r)}</div></div>
    ${ntfFly()}${copFly(r)}${pmenu()}${qcFly()}`;
}
function ntfFly() {
  const L = S.notifs.filter(n => n.to === S.me).slice(0, 30);
  const ki = { review: 'document_search', assign: 'person_add', warn: 'warning', ok: 'checkmark_circle', info: 'info' };
  return `<aside class="md-fly" id="ntf" aria-label="${L2('Notifications', 'الإشعارات')}"><div class="fh"><h2>${L2('Notifications', 'الإشعارات')}</h2><button class="pa-btn subtle sm" data-ntfall>${L2('Dismiss all', 'إخفاء الكل')}</button><button class="pa-btn subtle icon" data-fly="ntf" aria-label="${L2('Close', 'إغلاق')}">${ic('dismiss')}</button></div>
    <div class="fb">${L.length ? L.map(n => `<div class="md-ntf ${n.un ? 'unread' : ''}"><div class="h">${ic(ki[n.kind] || 'info', 20)}<b>${esc(n.text)}</b><span class="t">${esc(rel(n.at))}</span></div>${n.task && byId(n.task) ? `<div class="fg2 t12">${esc(ttl(byId(n.task)))}</div><div class="acts"><button class="pa-btn sm primary" data-ntfopen="${n.id}">${L2('Open task', 'فتح المهمة')}</button></div>` : ''}</div>`).join('') : `<div class="empty"><div class="ill">${ic('alert', 28)}</div><b>${L2('No notifications', 'لا توجد إشعارات')}</b><span class="muted t12">${L2('Hand-offs, reviews and SLA warnings appear here.', 'تظهر هنا عمليات التسليم والمراجعات وتنبيهات مستوى الخدمة.')}</span></div>`}</div></aside>`;
}
function pmenu() {
  const grp = [['officer', 'Officers'], ['tl', 'Team Leads'], ['dm', 'Division Managers'], ['director', 'Directors']];
  return `<div class="pmenu" id="pmenu" role="menu"><div class="row">${PA.av(S.me, 48)}<div style="min-width:0"><div class="t-s2">${esc(nm(S.me))}</div><div class="muted t12">${esc(ptitle(S.me))}</div></div></div>
    <hr style="border:0;border-top:1px solid var(--st2);margin:2px 0">
    <div class="demo">${L2('Prototype — act as', 'النموذج — العمل بصفة')}</div>
    ${grp.map(([r, l]) => `<div class="pa-optgrp">${isAr() ? ROLE_AR[r] : l}</div>` + Object.keys(PEOPLE).filter(id => PEOPLE[id].role === r).sort((x, y) => (ACTING.includes(y) - ACTING.includes(x)) || PEOPLE[x].name.localeCompare(PEOPLE[y].name)).map(id => `<div class="pa-opt" data-as="${id}" aria-selected="${id === S.me}">${PA.persona(id, 28, ptitle(id))}${id === S.me ? ic('checkmark', 16) : ''}</div>`).join('')).join('')}<hr style="border:0;border-top:1px solid var(--st2);margin:2px 0"><div class="pa-opt" data-reset>${ic('arrow_clockwise', 16)}${L2('Reset prototype data', 'إعادة تعيين بيانات النموذج')}</div></div>`;
}
function qcFly() {
  const types = Object.keys(TYPES).filter(k => role() === 'director' || TYPES[k].dept === me().dept || TYPES[k].dept === 'ANY');
  return `<aside class="md-fly" id="qc" aria-label="${L2('Quick create: Task', 'إنشاء سريع: مهمة')}"><div class="fh"><h2>${L2('Quick create: Task', 'إنشاء سريع: مهمة')}</h2><button class="pa-btn subtle icon" data-fly="qc" aria-label="Close">${ic('dismiss')}</button></div><div class="fb">
    <div class="pa-field"><label class="req">${L2('Report type', 'نوع التقرير')}</label><div class="pa-combo" id="qc-type" data-opts="${esc(types.map(k => tyl(k)).join('|'))}" data-ph="${L2('Select a type', 'اختر النوع')}"></div></div>
    <div class="pa-field"><label class="req">${L2('Client', 'العميل')}</label><div class="pa-combo" id="qc-client" data-search data-opts="${esc(CLIENTS.map(c => isAr() ? c.ar : c.en).join('|'))}" data-ph="${L2('Search clients', 'ابحث عن عميل')}"></div></div>
    <div class="pa-field"><label class="req">${L2('Requested by', 'مقدم الطلب')}</label><div class="pa-combo" id="qc-req" data-opts="${esc(['u-faraj', 'u-sudairi'].map(nm).join('|'))}" data-sel="${esc(nm('u-faraj'))}"></div></div>
    <div class="pa-field"><label class="req">${L2('Priority', 'الأولوية')}</label><div class="pa-radiogrp h">${['high', 'medium', 'low'].map(p => `<label class="pa-radio"><input type="radio" name="qcp" value="${p}" ${p === 'medium' ? 'checked' : ''}><span class="dot"></span>${prl(p)}</label>`).join('')}</div></div>
    <div class="pa-field"><label>${L2('Depends on', 'يعتمد على')}</label><div class="pa-combo" id="qc-dep" data-search data-opts="${esc(TASKS.filter(x => !x.archived).map(x => x.id).join('|'))}" data-ph="${L2('Optional', 'اختياري')}"></div></div>
    <div class="pa-field"><label>${L2('Description', 'الوصف')}</label><div class="pa-input multi"><textarea id="qc-desc" placeholder="${L2('What does the requester need?', 'ما الذي يحتاجه مقدم الطلب؟')}"></textarea></div><span class="pa-hint">${L2('Due date is set from the type’s SLA. The task goes to the Division Manager for triage.', 'يُحدد تاريخ الاستحقاق من مستوى الخدمة للنوع، وتذهب المهمة لمدير القسم للفرز.')}</span></div>
    </div><div class="ff"><button class="pa-btn primary" data-qcsave>${L2('Save and close', 'حفظ وإغلاق')}</button><button class="pa-btn" data-fly="qc">${L2('Cancel', 'إلغاء')}</button></div></aside>`;
}
function createTask() {
  const tyN = ($('#qc-type').dataset.sel || ''), cl = ($('#qc-client').dataset.sel || '');
  const type = Object.keys(TYPES).find(k => tyl(k) === tyN), ci = CLIENTS.findIndex(c => (isAr() ? c.ar : c.en) === cl);
  if (!type || ci < 0) { PA.notify(L2('<b>Fill the required fields.</b> Report type and client are required.', '<b>أكمل الحقول المطلوبة.</b> نوع التقرير والعميل مطلوبان.'), 'bad'); return; }
  const ty = TYPES[type], dept = ty.dept === 'ANY' ? me().dept : ty.dept, PFX = { ftr: 'FTR', rftr: 'RFTR', civil: 'CIV', safety: 'SAF', ir: 'IR', prescreen: 'PRE', opinion: 'OPN', condition: 'CND', fmr: 'FMR', product: 'PRD', it: 'IT', econ: 'ECO' };
  const id = `${dept}-${PFX[type] || type.toUpperCase().slice(0, 3)}-${S.newSeq++}`, n = nowISO(), c = CLIENTS[ci];
  const reqN = $('#qc-req').dataset.sel, dep = $('#qc-dep').dataset.sel;
  const tk = { id, type, dept, client: ci, officer: null, tl: null, tlPlanned: tlsOf(dept)[0], dm: dept === 'PSD' ? 'u-ahmed' : 'u-huda', director: !!ty.director, status: 'received', stage: 1, priority: ($('input[name=qcp]:checked') || {}).value || 'medium', progress: 0,
    received: n, due: new Date(Date.now() + ty.sla * DAY).toISOString(), slaDays: ty.sla, stepDates: [n, null, null, null, null, null, null, null], requester: reqN === nm('u-sudairi') ? 'u-sudairi' : 'u-faraj', origin: 'Studies Platform · ' + c.la,
    phase: 'Appraisal', desc: $('#qc-desc').value || window.STC.TASKS.find(x => x.type === type)?.desc || '', hold: null, returned: 0, deps: dep ? [dep] : [], tags: [ty.short, c.sector], checklist: [], comments: [], activity: [], docs: [], version: null, created: 1 };
  const CHK = { ftr: 6, fmr: 6, civil: 4 }; const tpl = byId(TASKS.find(x => x.type === type)?.id); tk.checklist = (tpl ? tpl.checklist : []).map(x => ({ t: x.t, done: false }));
  TASKS.unshift(tk); log(tk, 'Request created by ' + PEOPLE[S.me].name); notifyU(tk.dm, id + ' assigned to ' + PEOPLE[tk.dm].name, id, 'assign');
  save(); PA.fly('qc'); go('task/' + id); handoff(tk, L2('Task created.', 'أُنشئت المهمة.'));
}
/* M365 Copilot pane in the model-driven app (page-aware) */
function copFly(r) {
  const tk = r.name === 'task' ? byId(r.id) : null, k = tk ? tk.id : 'home', msgs = S.chats[k] || [];
  const starters = tk ? [['summary', L2('Summarise this task', 'لخّص هذه المهمة')], ['next', L2('What should I do next?', 'ما الخطوة التالية؟')], ['similar', L2('Find similar approved studies', 'ابحث عن دراسات معتمدة مشابهة')], ['validate', L2('Check the submission is complete', 'تحقق من اكتمال الملف')]]
    : [['plan', L2('Plan my day', 'خطط ليومي')], ['risk', L2('Which tasks are at risk this week?', 'ما المهام المعرضة للتأخير هذا الأسبوع؟')], ['load', L2('Who has capacity on my team?', 'من لديه سعة في فريقي؟')]];
  return `<aside class="md-fly" id="copilot" aria-label="Copilot"><div class="fh"><span class="cop-ic">${ic('sparkle', 14)}</span><h2>Copilot</h2><button class="pa-btn subtle icon" data-fly="copilot" aria-label="Close">${ic('dismiss')}</button></div>
    <div class="fb"><div class="pa-mbar info" style="min-height:0">${ic('info', 16, 'st')}<div class="msg t12">${L2('Microsoft 365 Copilot in the model-driven app — answers from Dataverse records you can access.', 'Microsoft 365 Copilot في التطبيق — يجيب من سجلات Dataverse المتاحة لك.')}</div></div>
      <div class="cop-msgs" id="copmsgs">${msgs.length ? msgs.map(m => `<div class="wd-msg ${m.u ? 'u' : 'a'}">${m.h}</div>`).join('') : `<div class="wd-msg a">${tk ? L2('I can help with ', 'يمكنني المساعدة في ') + esc(tk.id) + '.' : L2('Hi ', 'مرحباً ') + esc(nm(S.me).split(' ')[0]) + L2(' — ask about your tasks, team or clients.', ' — اسأل عن مهامك أو فريقك أو عملائك.')}</div><div class="wd-starters">${starters.map(([k2, l]) => `<button class="wd-starter" data-cop="${k2}">${ic('sparkle', 16)}${esc(l)}</button>`).join('')}</div>`}</div>
      <div class="pa-ai-note">${L2('AI-generated content may be incorrect.', 'قد يحتوي المحتوى المُنشأ بالذكاء الاصطناعي على أخطاء.')}</div></div>
    <div class="ff"><div class="pa-input" style="flex:1"><input id="copin" placeholder="${L2('Ask about your data', 'اسأل عن بياناتك')}"></div><button class="pa-btn primary icon" data-copsend aria-label="Send">${ic('send', 16, 'flip')}</button></div></aside>`;
}
function copAnswer(kind, tk, q) {
  const L = visible();
  if (!tk) {
    if (kind === 'risk') { const R = sortUrg(L.filter(x => ['risk', 'late'].includes(slaOf(x).c))).slice(0, 5); return R.length ? (isAr() ? 'المهام المعرضة للتأخير:' : 'At risk this week:') + '<br>' + R.map(x => `• <span class="lk" data-open="${x.id}">${x.id}</span> — ${esc(ttl(x))} (${esc(slaOf(x).l)})`).join('<br>') : L2('No tasks at risk.', 'لا مهام معرضة للتأخير.'); }
    if (kind === 'load') { const ids = role() === 'tl' ? teamOf(S.me) : Object.keys(PEOPLE).filter(k => PEOPLE[k].role === 'officer' && (role() === 'officer' ? k === S.me : PEOPLE[k].dept === me().dept)); return ids.map(id => ({ id, l: loadOf(id), c: PEOPLE[id].cap || 5 })).sort((a, b) => a.l / a.c - b.l / b.c).slice(0, 4).map(o => `• ${esc(nm(o.id))} — ${o.l}/${o.c} ${L2('open', 'مفتوحة')} · ${esc(freeFrom(o.id))}`).join('<br>'); }
    const R = sortUrg(L.filter(canAct)).slice(0, 3); return (isAr() ? 'خطة اليوم:' : 'Plan for today:') + '<br>' + (R.length ? R.map((x, i) => `${i + 1}. <span class="lk" data-open="${x.id}">${x.id}</span> — ${esc(nextAction(x))}`).join('<br>') : L2('Nothing is waiting on you. Review team risks instead.', 'لا شيء بانتظارك. راجع مخاطر الفريق.'));
  }
  const c = CLIENTS[tk.client];
  if (kind === 'summary') return `${esc(tyl(tk.type))} — ${esc(cn(tk))} (${esc(c.sector)}, ${esc(c.city)}).<br>${L2('Stage', 'المرحلة')}: <b>${esc(stageName(tk))}</b> ${L2('with', 'لدى')} ${esc(nm(owner(tk)))} · ${esc(slaOf(tk).l)}.<br>${L2('Financing', 'التمويل')} SAR ${c.loan}M (${c.la}) · ${tk.checklist.filter(x => !x.done).length} ${L2('checklist items open', 'بنود مفتوحة')}.`;
  if (kind === 'next') return L2('Next step: ', 'الخطوة التالية: ') + esc(nextAction(tk));
  if (kind === 'similar') return similarOf(tk).map(x => `• ${esc(x.type)} — ${esc(x.title)} (${x.year}) · ${x.rel}%`).join('<br>');
  if (kind === 'validate') return L2('Submission completeness:<br>✓ Feasibility study (v3)<br>✓ Capex quotations (v2)<br>✓ Land lease — MODON<br>⚠ Machinery quotations older than 90 days<br>✗ Environmental permit (NCEC) missing', 'اكتمال الملف:<br>✓ دراسة الجدوى (الإصدار 3)<br>✓ عروض أسعار التكاليف (الإصدار 2)<br>✓ عقد الإيجار — مدن<br>⚠ عروض أسعار أقدم من 90 يوماً<br>✗ التصريح البيئي غير موجود');
  return L2('From Dataverse: ', 'من Dataverse: ') + esc(tk.id) + ' · ' + esc(stageName(tk)) + ' · ' + esc(slaOf(tk).l) + (q ? '<br>' + L2('For “', 'بخصوص «') + esc(q.slice(0, 80)) + L2('”: ', '»: ') + esc(nextAction(tk)) : '');
}
function nextAction(tk) {
  if (tk.status === 'returned') return L2('address the reviewer comments in Word, then resubmit.', 'عالج تعليقات المراجع في Word ثم أعد الإرسال.');
  if (tk.status === 'onhold') return L2('chase the requester for the missing input; the SLA is paused.', 'تابع مع مقدم الطلب؛ مستوى الخدمة موقوف.');
  if (tk.stage === 1) return L2('assign a Team Lead (lightest load suggested).', 'أسند لقائد فريق (يُقترح الأقل عبئاً).');
  if (tk.stage === 2) return L2('assign an officer with matching skills.', 'أسند لأخصائي بمهارات مطابقة.');
  if (tk.stage === 3) { const o = tk.checklist.find(x => !x.done); return !tk.version ? L2('prepare the report from the SIDF template.', 'أعدّ التقرير من قالب SIDF.') : o ? L2('complete “', 'أكمل «') + o.t + L2('” in Word.', '» في Word.') : L2('submit for review.', 'أرسل للمراجعة.'); }
  if (tk.stage >= 4 && tk.stage <= 6) return L2('review the report in Word, then approve or request changes.', 'راجع التقرير في Word ثم اعتمد أو اطلب تعديلات.');
  return L2('no action — the record is final.', 'لا إجراء — السجل نهائي.');
}
function similarOf(tk) { const c = CLIENTS[tk.client]; return LIB.concat(S.libX).filter(x => x.task !== tk.id).map(x => ({ ...x, rel: Math.min(97, Math.round(x.rel * 0.5 + (x.sector === c.sector ? 25 : 0) + (x.type === TYPES[tk.type].short ? 15 : 0) + (x.client === tk.client ? 10 : 4))) })).sort((a, b) => b.rel - a.rel).slice(0, 3); }

/* ---------- global search (Dataverse search) ---------- */
function searchAll(q) {
  q = normQ(q.trim()); if (!q) return null;
  const T = TASKS.filter(x => !x.archived && normQ([x.id, ttl(x), CLIENTS[x.client].en, CLIENTS[x.client].ar, TYPES[x.type].en].join(' ')).includes(q)).slice(0, 6);
  const C = CLIENTS.map((c, i) => ({ c, i })).filter(o => normQ(o.c.en + ' ' + o.c.ar + ' ' + o.c.sector + ' ' + o.c.la).includes(q)).slice(0, 4);
  const R = LIB.concat(S.libX).filter(x => normQ(x.title + ' ' + x.type + ' ' + x.sector).includes(q)).slice(0, 4);
  return { T, C, R };
}

/* ---------- render ---------- */
function render() {
  const r = route(); curRoute = r;
  document.documentElement.lang = S.lang; document.documentElement.dir = isAr() ? 'rtl' : 'ltr';
  const pg = PAGES[r.name] || PAGES.home;
  const open = $$('.md-fly.open').map(f => f.id);
  const navCol = $('.md-nav') && $('.md-nav').classList.contains('col');
  $('#app').innerHTML = shellHTML(r);
  if (navCol) $('.md-nav').classList.add('col');
  const el = $('#page');
  try { el.innerHTML = pg.render(r); pg.after && pg.after(el, r); }
  catch (e) { console.error(e); el.innerHTML = `<div class="pa-mbar bad">${ic('error_circle', 20, 'st')}<div class="msg">${esc(e.message)}</div></div>`; }
  PA.init(document);
  open.forEach(id => { const f = document.getElementById(id); if (f && id !== 'qc') f.classList.add('open'); });
  document.title = (pg.title ? pg.title(r) + ' · ' : '') + L2('Studies Platform', 'منصة الدراسات');
}
window.addEventListener('hashchange', () => { $$('.md-fly.open').forEach(f => f.classList.remove('open')); render(); const m = $('#page'); m && (m.scrollTop = 0); });

/* ---------- global events ---------- */
document.addEventListener('click', async e => {
  const g = e.target.closest('[data-go]'); if (g && !e.target.closest('.pa-pop .pa-opt[data-go]')) { e.preventDefault(); go(g.dataset.go); return; }
  const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); const sw = o.dataset.switch; if (sw) switchUser(sw); go('task/' + o.dataset.open); o.closest('.pa-mbar') && o.closest('.pa-mbar').remove(); return; }
  const f = e.target.closest('[data-fly]'); if (f) { PA.fly(f.dataset.fly); if (f.dataset.fly === 'ntf') setTimeout(() => { S.notifs.forEach(n => { if (n.to === S.me) n.un = false; }); save(); const b = $('[data-fly=ntf] .pa-badge'); b && b.remove(); }, 1200); return; }
  if (e.target.closest('[data-new]')) { PA.fly('qc'); return; }
  const sg = e.target.closest('[data-spgrp]'); if (sg) { S.spOpen = S.spOpen || {}; S.spOpen[sg.dataset.spgrp] = (S.spOpen[sg.dataset.spgrp] === false); render(); return; }
  const sp = e.target.closest('[data-space]'); if (sp) { e.preventDefault(); const [d, k] = sp.dataset.space.split(':'); S.f = { type: k === 'all' ? [] : [k], prio: [], owner: [], sla: [], dept: role() === 'director' ? [d] : [], from: '', to: '' }; S.q = ''; S.pill = 'all'; S.mine = false; S.spaceSel = d + ':' + k; go('tasks'); return; }
  if (e.target.closest('[data-newspace]')) { newSpace(); return; }
  if (e.target.closest('[data-reset]')) { $('#pmenu').classList.remove('open'); if (await PA.confirm(L2('Reset prototype data?', 'إعادة تعيين بيانات النموذج؟'), L2('All changes made in this browser are removed.', 'ستُحذف كل التغييرات في هذا المتصفح.'), L2('Reset', 'إعادة تعيين'))) resetDemo(); return; }
  if (e.target.closest('[data-qcsave]')) { createTask(); return; }
  if (e.target.closest('[data-lang]')) { setLang(isAr() ? 'en' : 'ar'); return; }
  const pm = $('#pmenu');
  if (e.target.closest('[data-pmenu]')) { pm.classList.toggle('open'); return; }
  const as = e.target.closest('[data-as]'); if (as) { pm.classList.remove('open'); switchUser(as.dataset.as); PA.notify(`${L2('You are now acting as', 'أنت الآن تعمل بصفة')} <b>${esc(nm(as.dataset.as))}</b> · ${esc(ptitle(as.dataset.as))}`, 'info', 3000); return; }
  if (pm && pm.classList.contains('open') && !e.target.closest('#pmenu')) pm.classList.remove('open');
  if (e.target.closest('[data-ntfall]')) { S.notifs = S.notifs.filter(n => n.to !== S.me); save(); render(); PA.fly('ntf'); return; }
  const no = e.target.closest('[data-ntfopen]'); if (no) { const n = S.notifs.find(x => x.id === no.dataset.ntfopen); if (n) { n.un = false; save(); PA.fly('ntf'); go('task/' + n.task); } return; }
  const cp = e.target.closest('[data-cop]'); if (cp) { const r = route(), tk = r.name === 'task' ? byId(r.id) : null, k = tk ? tk.id : 'home'; (S.chats[k] = S.chats[k] || []).push({ u: 1, h: esc(cp.textContent) }, { h: copAnswer(cp.dataset.cop, tk) }); render(); $('#copilot').classList.add('open'); return; }
  if (e.target.closest('[data-copsend]')) { copSend(); return; }
  const gs = e.target.closest('[data-gs]'); if (gs) { $('#gpop').classList.remove('open'); go(gs.dataset.gs); return; }
});
function copSend() { const i = $('#copin'); if (!i || !i.value.trim()) return; const r = route(), tk = r.name === 'task' ? byId(r.id) : null, k = tk ? tk.id : 'home'; const q = i.value.trim(); const kind = /risk|late|خطر|تأخ/i.test(q) ? 'risk' : /capacity|load|سعة|عبء/i.test(q) ? 'load' : /similar|مشابه/i.test(q) ? 'similar' : /next|التالي/i.test(q) ? 'next' : /summar|لخص/i.test(q) ? 'summary' : tk ? 'chat' : 'plan'; (S.chats[k] = S.chats[k] || []).push({ u: 1, h: esc(q) }, { h: copAnswer(kind, tk, q) }); render(); $('#copilot').classList.add('open'); const ci = $('#copin'); ci && ci.focus(); }
document.addEventListener('keydown', e => {
  if (e.target.id === 'copin' && e.key === 'Enter') copSend();
  if (e.target.id === 'gq' && e.key === 'Enter' && e.target.value.trim()) { const f = $('#gpop [data-gs]'); $('#gpop').classList.remove('open'); f && go(f.dataset.gs); }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'gq') return;
  const res = searchAll(e.target.value), pop = $('#gpop'); if (!res) { pop.classList.remove('open'); return; }
  const n = res.T.length + res.C.length + res.R.length;
  pop.innerHTML = n ? (res.T.length ? `<div class="srch-grp">${L2('Tasks', 'المهام')}</div>` + res.T.map(x => `<div class="pa-opt" data-gs="task/${x.id}">${ic('task_list_square_ltr', 16)}<span class="ell"><b>${x.id}</b> · ${esc(ttl(x))}</span></div>`).join('') : '')
    + (res.C.length ? `<div class="srch-grp">${L2('Clients', 'العملاء')}</div>` + res.C.map(o => `<div class="pa-opt" data-gs="task/${(TASKS.filter(x => x.client === o.i && !x.archived).sort((a, b) => a.received < b.received ? 1 : -1)[0] || {}).id}/client">${ic('building', 16)}<span class="ell">${esc(isAr() ? o.c.ar : o.c.en)}</span></div>`).join('') : '')
    + (res.R.length ? `<div class="srch-grp">${L2('Reports', 'التقارير')}</div>` + res.R.map(x => `<div class="pa-opt" data-gs="library/${x.id}">${ic('document_text', 16)}<span class="ell">${esc(x.title)}</span></div>`).join('') : '')
    : `<div class="pa-opt muted">${L2('No results', 'لا نتائج')}</div>`;
  pop.classList.add('open');
});
