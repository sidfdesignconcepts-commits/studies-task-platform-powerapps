/* Studies Platform — Power Apps kit runtime
   Behaviours for the standard controls only (no custom components). */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rtl=()=>document.documentElement.dir==='rtl';
const PA=window.PA={$, $$, esc};

/* ---------- People (Avatar / Persona via Office 365 Users) ---------- */
PA.people={
  khalid:{n:'Khalid Al-Harbi',r:'Team Lead · MSD',img:'khalid'},
  sara:{n:'Sara Al-Qahtani',r:'Study Officer · MSD',img:'sara'},
  fahad:{n:'Fahad Al-Otaibi',r:'Division Manager',img:'fahad'},
  noura:{n:'Noura Al-Shehri',r:'Study Officer · PSD',img:'noura'},
  omar:{n:'Omar Al-Zahrani',r:'Study Officer · MSD',img:'omar'},
  lama:{n:'Lama Al-Dosari',r:'Reviewer',img:'lama'},
  majed:{n:'Majed Al-Ghamdi',r:'Director',img:'majed'},
  reem:{n:'Reem Al-Mutairi',r:'Study Officer · PSD',img:'reem'}
};
PA.ini=n=>n.split(/\s+/).filter(Boolean).map(w=>w.replace(/^Al-/,'')[0]).slice(0,2).join('').toUpperCase();
PA.av=(id,size,opt={})=>{const p=PA.people[id]||{n:id};const s=size?' s'+size:'';
  return `<span class="pa-av${s}" title="${esc(p.n)}">${p.img?`<img src="img/av/${p.img}.jpg" alt="">`:esc(PA.ini(p.n))}${opt.pres?'<i class="pres"></i>':''}</span>`;};
PA.persona=(id,size=32,sec)=>{const p=PA.people[id]||{n:id,r:''};
  return `<span class="pa-persona">${PA.av(id,size)}<span style="min-width:0"><div class="nm">${esc(p.n)}</div><div class="sec">${esc(sec==null?p.r:sec)}</div></span></span>`;};
PA.avg=(ids,size=24,max=3)=>`<span class="pa-avg">${ids.slice(0,max).map(i=>PA.av(i,size)).join('')}${ids.length>max?`<span class="pa-av s${size} more">+${ids.length-max}</span>`:''}</span>`;

/* ---------- Notify(message, NotificationType) ---------- */
PA.notify=(msg,type='ok',ms=4000)=>{
  let host=$('.pa-notify-host'); if(!host){host=document.createElement('div');host.className='pa-notify-host';document.body.appendChild(host);}
  const icn={ok:'checkmark_circle',warn:'warning',bad:'error_circle',info:'info'}[type]||'info';
  const el=document.createElement('div'); el.className='pa-mbar '+type; el.setAttribute('role','status');
  el.innerHTML=`${ic(icn,20,'st')}<div class="msg">${msg}</div><button class="x" aria-label="Dismiss">${ic('dismiss',16)}</button>`;
  host.appendChild(el); el.querySelector('.x').onclick=()=>el.remove(); if(ms) setTimeout(()=>el.remove(),ms); return el;
};

/* ---------- Dialog / Confirm() ---------- */
PA.dialog=({title,body,actions=[{t:'Close'}],w})=>new Promise(res=>{
  const sc=document.createElement('div'); sc.className='pa-scrim open';
  sc.innerHTML=`<div class="pa-dlg" role="dialog" aria-modal="true" aria-label="${esc(title)}" ${w?`style="width:min(${w}px,100%)"`:''}>
    <div class="pa-dlg-hd"><h2>${esc(title)}</h2><button class="pa-btn subtle icon" data-x aria-label="Close">${ic('dismiss')}</button></div>
    <div class="pa-dlg-bd">${body||''}</div>
    <div class="pa-dlg-ft">${actions.map((a,i)=>`<button class="pa-btn ${a.p?'primary':''}" data-i="${i}">${esc(a.t)}</button>`).join('')}</div></div>`;
  document.body.appendChild(sc); PA.init(sc);
  const close=v=>{sc.remove();document.removeEventListener('keydown',k);res(v);};
  const k=e=>{if(e.key==='Escape')close(null);};
  document.addEventListener('keydown',k);
  sc.addEventListener('click',e=>{ if(e.target===sc||e.target.closest('[data-x]')) return close(null);
    const b=e.target.closest('[data-i]'); if(b){const a=actions[+b.dataset.i]; close(a.v!==undefined?a.v:(a.t)); }});
  setTimeout(()=>{const f=sc.querySelector('input,textarea,.pa-btn.primary'); f&&f.focus();},30);
});
PA.confirm=(title,msg,ok='Confirm')=>PA.dialog({title,body:`<div>${msg}</div>`,actions:[{t:ok,p:1,v:true},{t:'Cancel',v:false}],w:440});

/* ---------- Model-driven in-app toast ---------- */
PA.toast=(title,sub,icn='alert')=>{const t=document.createElement('div');t.className='md-toast';
  t.innerHTML=`${ic(icn,20,'st')}<div class="c"><b>${esc(title)}</b><span>${esc(sub||'')}</span></div><button class="pa-btn subtle icon sm" aria-label="Dismiss">${ic('dismiss',16)}</button>`;
  document.body.appendChild(t); t.querySelector('button').onclick=()=>t.remove(); setTimeout(()=>t.remove(),5000);};

/* ---------- Flyout panes (quick create, notifications, Copilot) ---------- */
PA.fly=id=>{const f=document.getElementById(id); if(!f) return; const open=!f.classList.contains('open');
  $$('.md-fly.open').forEach(x=>x.classList.remove('open')); if(open) f.classList.add('open');};

/* ---------- Popups (combobox, dropdown, date picker, menus, info) ---------- */
function closePops(except){ $$('.pa-pop.open,.pa-popover.open,.md-colmenu.open,.md-stgfly.open').forEach(p=>{ if(p!==except && !p.contains(except)) {p.classList.remove('open'); const o=p.closest('.pa-combo'); o&&o.querySelector('[aria-expanded]')?.setAttribute('aria-expanded','false');} }); }
PA.closePops=closePops;
document.addEventListener('click',e=>{ if(!e.target.closest('.pa-combo,.pa-date,.pa-pop,.pa-info,.md-colmenu,.md-stgfly,[data-menu],.md-stg,[data-colmenu]')) closePops(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closePops(); });

/* Combobox (single / multi) — data-opts="a|b|c" data-multi data-ph */
function initCombo(c){
  if(c._i) return; c._i=1;
  const multi=c.hasAttribute('data-multi'), opts=(c.dataset.opts||'').split('|').filter(Boolean);
  let sel=(c.dataset.sel||'').split('|').filter(Boolean);
  const ph=c.dataset.ph||'Select', grp=c.dataset.search!=null;
  c.innerHTML=`<div class="pa-input" role="combobox" tabindex="0" aria-expanded="false" aria-haspopup="listbox">
      <span class="tags"></span>${grp?`<input placeholder="${esc(ph)}" aria-label="${esc(ph)}">`:`<span class="ph fg4" style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>`}${ic('chevron_down',16)}</div>
    <div class="pa-pop" role="listbox" ${multi?'aria-multiselectable="true"':''}></div>`;
  const box=c.firstElementChild, pop=c.lastElementChild, inp=box.querySelector('input');
  const paint=()=>{
    const tags=box.querySelector('.tags'), phs=box.querySelector('.ph');
    if(multi){ tags.innerHTML=sel.map(s=>`<span class="pa-tag">${esc(s)}<button data-rm="${esc(s)}" aria-label="Remove ${esc(s)}">${ic('dismiss',12)}</button></span>`).join(''); if(phs){phs.textContent=sel.length?'':ph;} }
    else { tags.innerHTML=''; if(phs){phs.textContent=sel[0]||ph; phs.classList.toggle('fg4',!sel[0]);} else if(inp&&sel[0]) inp.value=sel[0]; }
    const q=(inp&&!(!multi&&sel[0]===inp.value)?inp.value:'').toLowerCase();
    pop.innerHTML=opts.filter(o=>!q||o.toLowerCase().includes(q)).map(o=>`<div class="pa-opt" role="option" data-v="${esc(o)}" aria-selected="${sel.includes(o)}">${multi?`<span class="chk">${ic('checkmark',12)}</span>`:`<span class="tick">${ic('checkmark',16)}</span>`}<span>${esc(o)}</span></div>`).join('')||'<div class="pa-opt fg3">No results</div>';
    c.dataset.sel=sel.join('|');
  };
  const open=v=>{ if(v){closePops(pop);} pop.classList.toggle('open',v); box.setAttribute('aria-expanded',v); };
  box.addEventListener('click',e=>{ const rm=e.target.closest('[data-rm]'); if(rm){ sel=sel.filter(s=>s!==rm.dataset.rm); paint(); c.dispatchEvent(new CustomEvent('change',{detail:sel})); e.stopPropagation(); return;} open(!pop.classList.contains('open')||e.target===inp); });
  box.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key==='ArrowDown'){ if(e.target!==inp||e.key==='ArrowDown'){e.preventDefault();open(true);} } });
  inp&&inp.addEventListener('input',()=>{ open(true); paint(); });
  pop.addEventListener('click',e=>{ const o=e.target.closest('[data-v]'); if(!o) return; const v=o.dataset.v;
    if(multi){ sel=sel.includes(v)?sel.filter(s=>s!==v):[...sel,v]; } else { sel=[v]; open(false); if(inp) inp.value=v; }
    paint(); c.dispatchEvent(new CustomEvent('change',{detail:sel})); });
  paint();
}
/* Date picker — data-val="2026-12-24" */
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
PA.MON=MON;
PA.ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
PA.fmt=d=>`${MON[d.getMonth()].slice(0,3)} ${d.getDate()}, ${d.getFullYear()}`;
function initDate(c){
  if(c._i) return; c._i=1;
  let val=c.dataset.val?new Date(c.dataset.val+'T00:00'):null; let view=new Date(val||PA.today);
  c.innerHTML=`<div class="pa-input" tabindex="0" role="combobox" aria-expanded="false"><span class="dv" style="flex:1"></span>${ic('calendar_ltr',16)}</div><div class="pa-pop pa-cal"></div>`;
  const box=c.firstElementChild, pop=c.lastElementChild;
  const paint=()=>{ box.querySelector('.dv').innerHTML=val?esc(PA.fmt(val)):`<span class="fg4">${esc(c.dataset.ph||'Select a date')}</span>`;
    const y=view.getFullYear(), m=view.getMonth(), first=new Date(y,m,1), start=new Date(y,m,1-((first.getDay()+7)%7));
    let g=''; for(let i=0;i<42;i++){ const d=new Date(start); d.setDate(start.getDate()+i);
      const cls=[d.getMonth()!==m?'out':'', +d===+PA.today?'today':'', val&&+d===+val?'sel':''].join(' ');
      g+=`<button class="${cls}" data-d="${PA.ymd(d)}">${d.getDate()}</button>`; }
    pop.innerHTML=`<div class="pa-cal-hd"><button class="pa-btn subtle icon sm" data-m="-1" aria-label="Previous month">${ic('chevron_left',16,'flip')}</button><span>${MON[m]} ${y}</span><button class="pa-btn subtle icon sm" data-m="1" aria-label="Next month">${ic('chevron_right',16,'flip')}</button></div>
      <div class="pa-cal-g">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>`<span>${d}</span>`).join('')}${g}</div>`; };
  box.addEventListener('click',()=>{ const o=!pop.classList.contains('open'); closePops(pop); pop.classList.toggle('open',o); });
  pop.addEventListener('click',e=>{ e.stopPropagation(); const mb=e.target.closest('[data-m]'); if(mb){ view.setMonth(view.getMonth()+ +mb.dataset.m); paint(); return;}
    const d=e.target.closest('[data-d]'); if(d){ val=new Date(d.dataset.d+'T00:00'); c.dataset.val=d.dataset.d; pop.classList.remove('open'); paint(); c.dispatchEvent(new CustomEvent('change',{detail:val})); }});
  paint();
}
PA.today=(()=>{const d=new Date(2026,11,20);return d;})();

/* Tabs or tab list */
function initTabs(t){
  if(t._i) return; t._i=1;
  t.setAttribute('role','tablist');
  t.addEventListener('click',e=>{ const b=e.target.closest('.pa-tab'); if(!b||!t.contains(b)) return;
    $$('.pa-tab',t).forEach(x=>x.setAttribute('aria-selected',x===b));
    const tgt=t.dataset.panels; if(tgt){ $$(tgt).forEach(p=>p.hidden=p.dataset.tab!==b.dataset.tab); }
    t.dispatchEvent(new CustomEvent('change',{detail:b.dataset.tab})); });
  t.addEventListener('keydown',e=>{ if(!['ArrowLeft','ArrowRight'].includes(e.key)) return; const tabs=$$('.pa-tab',t); let i=tabs.indexOf(document.activeElement); if(i<0) return;
    const dir=(e.key==='ArrowRight')!==rtl()?1:-1; i=(i+dir+tabs.length)%tabs.length; tabs[i].focus(); tabs[i].click(); });
  $$('.pa-tab',t).forEach(b=>{b.setAttribute('role','tab'); if(!b.hasAttribute('aria-selected')) b.setAttribute('aria-selected','false');});
}
/* Info button */
function initInfo(b){ if(b._i) return; b._i=1; b.addEventListener('click',e=>{ e.stopPropagation(); const p=b.querySelector('.pa-popover'); const o=!p.classList.contains('open'); closePops(); p.classList.toggle('open',o); }); }
/* Tooltip (classic Tooltip property) */
let tipEl; document.addEventListener('mouseover',e=>{ const h=e.target.closest('[data-tip]'); if(!h){ tipEl&&tipEl.classList.remove('on'); return; }
  if(!tipEl){tipEl=document.createElement('div');tipEl.className='pa-tip';document.body.appendChild(tipEl);}
  tipEl.textContent=h.dataset.tip; const r=h.getBoundingClientRect(); tipEl.classList.add('on');
  const w=tipEl.offsetWidth; tipEl.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px'; tipEl.style.top=(r.top-tipEl.offsetHeight-8<4?r.bottom+8:r.top-tipEl.offsetHeight-8)+'px'; });
/* Attachments */
function initAttach(a){ if(a._i) return; a._i=1; const drop=$('.pa-drop',a), list=$('.files',a);
  const add=name=>{ const ext=(name.split('.').pop()||'').toLowerCase(); const k=ext==='pdf'?'pdf':ext==='xlsx'?'xlsx':/png|jpe?g/.test(ext)?'img':'docx';
    list.insertAdjacentHTML('beforeend',`<div class="pa-file"><span class="fi ${k}">${k==='img'?'IMG':ext.toUpperCase().slice(0,4)}</span><span class="nm">${esc(name)}</span><span class="sz">${(Math.random()*2+.2).toFixed(1)} MB</span><button class="pa-btn subtle icon sm" aria-label="Remove">${ic('dismiss',14)}</button></div>`); };
  list.addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) b.closest('.pa-file').remove(); });
  drop.addEventListener('click',()=>add(['Site visit photos.jpg','Audited financials 2025.pdf','Market survey.xlsx'][list.children.length%3]));
  drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('over');}); drop.addEventListener('dragleave',()=>drop.classList.remove('over'));
  drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over'); [...(e.dataTransfer.files||[])].forEach(f=>add(f.name)); });
}
/* Model-driven site map collapse */
function initNav(n){ if(n._i) return; n._i=1; const t=$('[data-navtg]',n); t&&t.addEventListener('click',()=>n.classList.toggle('col'));
  n.addEventListener('click',e=>{ const i=e.target.closest('.md-ni[data-go]'); if(!i) return; $$('.md-ni',n).forEach(x=>x.removeAttribute('aria-current')); i.setAttribute('aria-current','page'); n.dispatchEvent(new CustomEvent('nav',{detail:i.dataset.go,bubbles:true})); }); }

PA.init=(root=document)=>{
  $$('.pa-combo',root).forEach(initCombo); $$('.pa-date',root).forEach(initDate); $$('.pa-tabs',root).forEach(initTabs);
  $$('.pa-info',root).forEach(initInfo); $$('.pa-attach',root).forEach(initAttach); $$('.md-nav',root).forEach(initNav);
};

/* =========================================================================
   Power Apps grid (model-driven) — sort, column filter, group, select, inline edit
   ========================================================================= */
PA.grid=(host,cfg)=>{
  const st={sort:cfg.sort||null,dir:1,filters:{},sel:new Set(),q:'',group:cfg.group||null,page:0};
  const menu=document.createElement('div'); menu.className='md-colmenu'; document.body.appendChild(menu);
  const rows=()=>{ let r=cfg.rows.slice();
    if(st.q){const q=st.q.toLowerCase(); r=r.filter(x=>cfg.cols.some(c=>String(x[c.k]??'').toLowerCase().includes(q)));}
    Object.entries(st.filters).forEach(([k,v])=>{ if(v&&v.length) r=r.filter(x=>v.includes(String(x[k]))); });
    if(st.sort){ const c=cfg.cols.find(c=>c.k===st.sort); r.sort((a,b)=>{const A=c.sv?c.sv(a):a[c.k],B=c.sv?c.sv(b):b[c.k];return (A>B?1:A<B?-1:0)*st.dir;}); }
    return r; };
  const cell=(c,x)=>c.r?c.r(x):esc(x[c.k]);
  const paint=()=>{
    const r=rows(); const cols=cfg.cols;
    const head=`<tr><th class="ck"><label class="pa-check"><input type="checkbox" data-all ${r.length&&r.every(x=>st.sel.has(x.id))?'checked':''}><span class="box">${ic('checkmark',12)}</span><span class="vh">Select all</span></label></th>${cols.map(c=>`<th class="${c.num?'num':''}" style="${c.w?`width:${c.w}px`:''}"><button class="hb" data-colmenu="${c.k}">${esc(c.t)}${st.sort===c.k?ic(st.dir>0?'arrow_sort_up':'arrow_sort_down',16):''}${st.filters[c.k]&&st.filters[c.k].length?ic('filter',16):''}${ic('chevron_down',12)}</button></th>`).join('')}</tr>`;
    let body='';
    const rowHtml=x=>`<tr data-id="${esc(x.id)}" class="${st.sel.has(x.id)?'sel':''}"><td class="ck"><label class="pa-check"><input type="checkbox" data-sel="${esc(x.id)}" ${st.sel.has(x.id)?'checked':''}><span class="box">${ic('checkmark',12)}</span><span class="vh">Select</span></label></td>${cols.map(c=>`<td class="${c.num?'num ':''}${c.ed?'edit':''}" data-k="${c.k}">${cell(c,x)}</td>`).join('')}</tr>`;
    if(st.group){ const gs={}; r.forEach(x=>{(gs[x[st.group]]=gs[x[st.group]]||[]).push(x);});
      Object.entries(gs).forEach(([g,xs])=>{ body+=`<tr class="grp"><td colspan="${cols.length+1}">${ic('chevron_down',12)} ${esc(cfg.cols.find(c=>c.k===st.group).t)}: ${esc(g)} (${xs.length})</td></tr>`+xs.map(rowHtml).join(''); });
    } else body=r.map(rowHtml).join('');
    host.innerHTML=`<div class="scr"><table><thead>${head}</thead><tbody>${body||`<tr><td colspan="${cols.length+1}" style="text-align:center;height:120px;color:var(--fg3)">We didn't find anything to show here</td></tr>`}</tbody></table></div>
      <div class="ft"><span>Rows: ${r.length}</span>${st.sel.size?`<span>Selected: ${st.sel.size}</span>`:''}<span class="sp"></span><button class="pa-btn subtle icon sm" disabled aria-label="First page">${ic('chevron_left',14,'flip')}</button><span>Page 1</span><button class="pa-btn subtle icon sm" disabled aria-label="Next page">${ic('chevron_right',14,'flip')}</button></div>`;
    cfg.onSel&&cfg.onSel([...st.sel]);
  };
  host.addEventListener('change',e=>{ const a=e.target.closest('[data-all]'); if(a){ const r=rows(); a.checked?r.forEach(x=>st.sel.add(x.id)):st.sel.clear(); paint(); return; }
    const s=e.target.closest('[data-sel]'); if(s){ s.checked?st.sel.add(s.dataset.sel):st.sel.delete(s.dataset.sel); paint(); } });
  host.addEventListener('click',e=>{
    const hb=e.target.closest('[data-colmenu]'); if(hb){ e.stopPropagation(); const k=hb.dataset.colmenu, c=cfg.cols.find(c=>c.k===k); const vals=[...new Set(cfg.rows.map(x=>String(x[k])))].sort(); const f=st.filters[k]||[];
      menu.innerHTML=`<div class="pa-opt" data-a="asc">${ic('arrow_sort_up',16)}${c.num?'Smaller to larger':'A to Z'}</div><div class="pa-opt" data-a="desc">${ic('arrow_sort_down',16)}${c.num?'Larger to smaller':'Z to A'}</div><hr>
        ${vals.length<=8&&!c.nofilter?`<div class="pa-optgrp">Filter by</div>${vals.map(v=>`<div class="pa-opt" data-f="${esc(v)}" aria-selected="${f.includes(v)}"><span class="chk">${ic('checkmark',12)}</span>${esc(v)}</div>`).join('')}<hr>`:''}
        ${f.length?`<div class="pa-opt" data-a="clear">${ic('dismiss',16)}Clear filter</div>`:''}${c.grp?`<div class="pa-opt" data-a="group">${ic('text_bullet_list_ltr',16)}${st.group===k?'Ungroup':'Group by'}</div>`:''}`;
      const r=hb.getBoundingClientRect(); menu.style.top=(r.bottom+4)+'px'; menu.style.left=(rtl()?r.right-220:r.left)+'px'; closePops(menu); menu.classList.add('open'); menu.dataset.k=k; return; }
    const td=e.target.closest('td.edit'); if(td && !td.classList.contains('editing')){ const id=td.parentElement.dataset.id, k=td.dataset.k, c=cfg.cols.find(c=>c.k===k), x=cfg.rows.find(x=>x.id===id);
      td.classList.add('editing'); td.innerHTML=c.ed==='select'?`<select>${c.opts.map(o=>`<option ${o===x[k]?'selected':''}>${esc(o)}</option>`).join('')}</select>`:`<input value="${esc(x[k])}">`;
      const inp=td.firstChild; inp.focus(); const done=save=>{ if(done.d) return; done.d=1; if(save){ x[k]=inp.value; if(cfg.onEdit){ if(cfg.onEdit(x,k,inp.value)===false) return; } else PA.notify(`<b>Saved.</b> ${esc(c.t)} updated for ${esc(x[cfg.cols[0].k])}.`,'ok',2500);} paint(); };
      inp.addEventListener('keydown',ev=>{ if(ev.key==='Enter') done(true); if(ev.key==='Escape') done(false); }); inp.addEventListener('blur',()=>done(inp.value!==String(x[k])));
      if(c.ed==='select') inp.addEventListener('change',()=>inp.blur()); return; }
    const lk=e.target.closest('[data-open]'); if(lk){ cfg.onOpen&&cfg.onOpen(lk.dataset.open); }
  });
  menu.addEventListener('click',e=>{ e.stopPropagation(); const k=menu.dataset.k; const o=e.target.closest('[data-a],[data-f]'); if(!o) return;
    if(o.dataset.f!=null){ const f=st.filters[k]||[]; const v=o.dataset.f; st.filters[k]=f.includes(v)?f.filter(x=>x!==v):[...f,v]; o.setAttribute('aria-selected',st.filters[k].includes(v)); paint(); return; }
    const a=o.dataset.a; if(a==='asc'||a==='desc'){st.sort=k;st.dir=a==='asc'?1:-1;} if(a==='clear') delete st.filters[k]; if(a==='group') st.group=st.group===k?null:k;
    menu.classList.remove('open'); paint(); });
  paint();
  return {search(q){st.q=q;paint();}, sel:()=>[...st.sel], clearSel(){st.sel.clear();paint();}, paint, st};
};

/* =========================================================================
   Calendar control (v2) — month view
   ========================================================================= */
PA.calendar=(host,cfg)=>{
  let view=new Date(cfg.month||PA.today); view.setDate(1);
  const paint=()=>{ const y=view.getFullYear(), m=view.getMonth(); const first=new Date(y,m,1); const start=new Date(y,m,1-first.getDay());
    let d=''; for(let i=0;i<42;i++){ const dt=new Date(start); dt.setDate(start.getDate()+i);       const evs=cfg.events.filter(e=>e.d===PA.ymd(dt));
      d+=`<div class="d ${dt.getMonth()!==m?'out':''} ${+dt===+PA.today?'today':''}"><span class="n">${dt.getDate()}</span>${evs.slice(0,3).map(e=>`<button class="md-ev ${e.c||''}" data-ev="${esc(e.id)}" data-tip="${esc(e.t)}">${esc(e.t)}</button>`).join('')}${evs.length>3?`<button class="more">+${evs.length-3} more</button>`:''}</div>`; }
    host.innerHTML=`<div class="hd"><button class="pa-btn sm" data-today>Today</button><button class="pa-btn subtle icon sm" data-m="-1" aria-label="Previous">${ic('chevron_left',16,'flip')}</button><button class="pa-btn subtle icon sm" data-m="1" aria-label="Next">${ic('chevron_right',16,'flip')}</button><span class="mo">${MON[m]} ${y}</span><span class="sp"></span>
      <div class="pa-tabs sm subtle-pill"><button class="pa-tab" aria-selected="false">Day</button><button class="pa-tab" aria-selected="false">Week</button><button class="pa-tab" aria-selected="true">Month</button></div></div>
      <div class="dows">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<span>${x}</span>`).join('')}</div><div class="days">${d}</div>`;
    PA.init(host); };
  host.addEventListener('click',e=>{ const mb=e.target.closest('[data-m]'); if(mb){view.setMonth(view.getMonth()+ +mb.dataset.m);paint();}
    if(e.target.closest('[data-today]')){view=new Date(PA.today);view.setDate(1);paint();}
    const ev=e.target.closest('[data-ev]'); if(ev) cfg.onOpen&&cfg.onOpen(ev.dataset.ev); });
  paint(); return {paint, go(d){view=new Date(d);view.setDate(1);paint();}};
};

/* ---------- Business process flow ---------- */
PA.bpf=(host,cfg)=>{
  const fly=document.createElement('div'); fly.className='md-stgfly'; document.body.appendChild(fly);
  const paint=()=>{ host.innerHTML=`<div class="nm"><b>${esc(cfg.name)}</b><span>${document.documentElement.dir === 'rtl' ? 'نشطة منذ ' : 'Active for '}${esc(cfg.age)}</span></div><div class="stages">${cfg.stages.map((s,i)=>`<button class="md-stg ${i<cfg.cur?'done':i===cfg.cur?'act':''}" data-s="${i}"><span class="c">${i<cfg.cur?ic('checkmark',14):i+1}</span><span>${esc(s.n)}${i===cfg.cur?`<div class="d">${esc(s.d||'')}</div>`:''}</span></button>`).join('')}</div><div class="nav"><button class="pa-btn subtle icon" aria-label="Previous stage">${ic('chevron_left',16,'flip')}</button><button class="pa-btn subtle icon" aria-label="Next stage">${ic('chevron_right',16,'flip')}</button></div>`; };
  host.addEventListener('click',e=>{ const b=e.target.closest('[data-s]'); if(!b) return; e.stopPropagation(); const i=+b.dataset.s, s=cfg.stages[i];
    fly.innerHTML=`<div style="display:flex;align-items:center;gap:8px"><b style="flex:1">${esc(s.n)}</b><span class="pa-badge ${i<cfg.cur?'ok tint':i===cfg.cur?'warn tint':'neutral tint'}">${i<cfg.cur?'Completed':i===cfg.cur?'Active':'Not started'}</span></div>
      ${(s.f||[]).map(f=>`<div class="md-fld stack"><span class="k ${f.r?'req':''}">${esc(f.k)}</span><span class="v ed">${esc(f.v)}</span></div>`).join('')}
      ${i===cfg.cur&&cfg.next?`<div style="display:flex;gap:8px;justify-content:flex-end"><button class="pa-btn primary" data-next>${esc(cfg.next)}</button></div>`:''}`;
    const r=b.getBoundingClientRect(); fly.style.top=(r.bottom+scrollY+6)+'px'; fly.style.left=Math.max(8,Math.min(innerWidth-330,r.left))+'px'; closePops(fly); fly.classList.add('open'); });
  fly.addEventListener('click',e=>{ e.stopPropagation(); if(e.target.closest('[data-next]')){ fly.classList.remove('open'); cfg.onNext&&cfg.onNext(); } });
  paint(); return {paint, set(c){cfg.cur=c;paint();}};
};

/* ---------- Classic column chart / line chart (SVG) ---------- */
PA.columns=(host,{labels,series,h=180,stacked=false})=>{
  const W=520,H=h,pl=30,pb=22,pt=8; const n=labels.length; const max=stacked?Math.max(...labels.map((_,i)=>series.reduce((s,x)=>s+x.v[i],0))):Math.max(...series.flatMap(s=>s.v));
  const top=Math.ceil(max/4)*4||4, bw=(W-pl)/n, gw=stacked?bw*.5:bw*.7/series.length;
  let g=''; for(let t=0;t<=4;t++){ const y=pt+(H-pt-pb)*(1-t/4); g+=`<line class="ax" x1="${pl}" x2="${W}" y1="${y}" y2="${y}"/><text x="${pl-6}" y="${y+4}" text-anchor="end">${Math.round(top*t/4)}</text>`; }
  labels.forEach((l,i)=>{ let acc=0; series.forEach((s,j)=>{ const v=s.v[i], hh=(H-pt-pb)*v/top; const x=stacked?pl+bw*i+(bw-gw)/2:pl+bw*i+bw*.15+gw*j; const y=stacked?H-pb-acc-hh:H-pb-hh; acc+=stacked?hh:0;
      g+=`<rect x="${x}" y="${y}" width="${gw-2}" height="${Math.max(0,hh)}" rx="2" fill="${s.c}"><title>${esc(s.n)} · ${esc(l)}: ${v}</title></rect>`; });
    g+=`<text x="${pl+bw*i+bw/2}" y="${H-6}" text-anchor="middle">${esc(l)}</text>`; });
  host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Column chart">${g}</svg>${series.length>1?`<div class="pa-legend" style="margin-top:6px">${series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`:''}`;
};
PA.line=(host,{labels,series,h=160})=>{
  const W=520,H=h,pl=30,pb=22,pt=8,max=Math.max(...series.flatMap(s=>s.v)),top=Math.ceil(max/4)*4||4,n=labels.length,dx=(W-pl-10)/(n-1);
  let g=''; for(let t=0;t<=4;t++){const y=pt+(H-pt-pb)*(1-t/4); g+=`<line class="ax" x1="${pl}" x2="${W}" y1="${y}" y2="${y}"/><text x="${pl-6}" y="${y+4}" text-anchor="end">${Math.round(top*t/4)}</text>`;}
  series.forEach(s=>{ const pts=s.v.map((v,i)=>[pl+5+dx*i,H-pb-(H-pt-pb)*v/top]); g+=`<polyline fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" points="${pts.map(p=>p.join(',')).join(' ')}"/>`+pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${s.c}" stroke="#fff" stroke-width="2"><title>${esc(s.n)} · ${esc(labels[i])}: ${s.v[i]}</title></circle>`).join(''); });
  labels.forEach((l,i)=>g+=`<text x="${pl+5+dx*i}" y="${H-6}" text-anchor="middle">${esc(l)}</text>`);
  host.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart">${g}</svg>${series.length>1?`<div class="pa-legend" style="margin-top:6px">${series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`:''}`;
};

/* Planner board drag (Planner's own UI — not a Power Apps control) */
PA.planner=host=>{ let drag; host.addEventListener('dragstart',e=>{drag=e.target.closest('.pl-card'); drag&&drag.classList.add('drag');});
  host.addEventListener('dragend',()=>{drag&&drag.classList.remove('drag'); $$('.pl-col.over',host).forEach(c=>c.classList.remove('over'));});
  host.addEventListener('dragover',e=>{const c=e.target.closest('.pl-col'); if(c&&drag){e.preventDefault(); $$('.pl-col.over',host).forEach(x=>x!==c&&x.classList.remove('over')); c.classList.add('over');}});
  host.addEventListener('drop',e=>{const c=e.target.closest('.pl-col'); if(c&&drag){e.preventDefault(); c.appendChild(drag); c.classList.remove('over');}}); };

document.addEventListener('DOMContentLoaded',()=>PA.init());
})();
