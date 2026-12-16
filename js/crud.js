/* Generic CRUD screen: list + search + sort + pagination + detail + form + delete/cancel */
const PAGE_SIZE = 5;
const state = { module:null, search:'', sortKey:'id', sortDir:1, page:1 };

function el(tag, attrs={}, children=[]){
  const n = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=>{
    if(k==='class') n.className=v;
    else if(k==='text') n.textContent=v;
    else if(k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  });
  children.forEach(c => n.append(c));
  return n;
}

function lookupLabel(field, id){
  const def = MODULES[state.module].fields.find(f=>f[0]===field);
  if(!def) return id;
  const opts = LOOKUPS[def[1]] ? LOOKUPS[def[1]]() : [];
  const hit = opts.find(o=>o.value===Number(id));
  return hit ? hit.label : id;
}

function toast(msg, isError){
  let t = document.querySelector('.toast');
  if(!t){ t = el('div',{class:'toast',role:'status'}); document.body.append(t); }
  t.textContent = msg; t.classList.toggle('error', !!isError);
  clearTimeout(t._h); t._h = setTimeout(()=> t.remove(), 3200);
}

function renderModule(key){
  state.module = key; state.page = 1; state.search=''; state.sortKey='id'; state.sortDir=1;
  renderScreen();
}

function filteredRows(){
  const rows = Store.list(state.module);
  const q = state.search.trim().toLowerCase();
  let out = q ? rows.filter(r => Object.values(r).join(' ').toLowerCase().includes(q)) : rows.slice();
  out.sort((a,b)=>{
    const x=a[state.sortKey], y=b[state.sortKey];
    return (x>y?1:x<y?-1:0)*state.sortDir;
  });
  return out;
}

function renderScreen(){
  const main = document.getElementById('screen');
  const mod = MODULES[state.module];
  main.innerHTML = '';
  main.append(buildToolbar(mod), buildTable(mod), buildPagination());
}

function buildToolbar(mod){
  const bar = el('div',{class:'toolbar'});
  bar.append(
    el('h2',{text: mod.title}),
    el('input',{'aria-label':'Search', placeholder:'Search…', value: state.search, oninput:e=>{state.search=e.target.value; state.page=1; renderScreen();}})
  );
  if(state.module!=='auditLog'){
    bar.append(el('button',{class:'btn btn-primary', text:'New record', onclick:()=>openForm(null)}));
  }
  return bar;
}

function buildTable(mod){
  const rows = filteredRows();
  const wrap = el('div',{class:'table-wrap'});
  if(rows.length===0){
    return el('div',{class:'empty card', text:'No records yet. ' + (state.module==='auditLog' ? 'Actions you take will appear here.' : 'Use “New record” to add the first one.')});
  }
  const cols = mod.fields.map(f=>f[0]);
  const pageRows = rows.slice((state.page-1)*PAGE_SIZE, state.page*PAGE_SIZE);
  const table = el('table',{class:'data'});
  const thead = el('thead');
  const headRow = el('tr');
  headRow.append(el('th',{text:'#'}));
  cols.forEach(c=>{
    headRow.append(el('th',{text:c, role:'button', tabindex:0, onclick:()=>{state.sortKey=c; state.sortDir*=-1; renderScreen();}}));
  });
  headRow.append(el('th',{text:'Actions'}));
  thead.append(headRow); table.append(thead);
  const tbody = el('tbody');
  pageRows.forEach(r=>{
    const tr = el('tr',{tabindex:0, onclick:()=>openDetail(r), onkeydown:e=>{if(e.key==='Enter')openDetail(r);}});
    tr.append(el('td',{text:String(r.id)}));
    cols.forEach(c=> tr.append(el('td',{text: String(cellValue(r,c))})));
    const actions = el('td');
    actions.append(el('button',{class:'btn btn-ghost', text:'View', onclick:e=>{e.stopPropagation(); openDetail(r);}}));
    if(state.module!=='auditLog'){
      actions.append(el('button',{class:'btn btn-ghost', text:'Edit', onclick:e=>{e.stopPropagation(); openForm(r);}}));
      actions.append(el('button',{class:'btn btn-ghost', text: mod.protected ? 'Cancel/Reverse' : 'Delete',
        onclick:e=>{e.stopPropagation(); mod.protected ? cancelRecord(r) : confirmDelete(r);}}));
    }
    tr.append(actions); tbody.append(tr);
  });
  table.append(tbody); wrap.append(table);
  return wrap;
}

function cellValue(row, col){
  const v = row[col];
  const def = MODULES[state.module].fields.find(f=>f[0]===col);
  if(def && LOOKUPS[def[1]]) return lookupLabel(col, v);
  return v===undefined||v===null||v==='' ? '—' : v;
}

function buildPagination(){
  const total = filteredRows().length;
  const pages = Math.max(1, Math.ceil(total/PAGE_SIZE));
  if(state.page>pages) state.page=pages;
  const nav = el('div',{class:'pager', role:'navigation','aria-label':'Pagination'});
  nav.append(
    el('button',{class:'btn btn-ghost', text:'Prev', disabled: state.page<=1, onclick:()=>{state.page--; renderScreen();}}),
    el('span',{text:'Page '+state.page+' of '+pages}),
    el('button',{class:'btn btn-ghost', text:'Next', disabled: state.page>=pages, onclick:()=>{state.page++; renderScreen();}})
  );
  return nav;
}

/* ---- detail view ---- */
function openDetail(row){
  const dlg = openModal('Record #'+row.id);
  const list = el('dl',{class:'detail'});
  MODULES[state.module].fields.forEach(f=>{
    list.append(el('dt',{text:f[0]}), el('dd',{text:String(cellValue(row,f[0]))}));
  });
  dlg.body.append(list);
}

/* ---- create / edit form ---- */
function openForm(row){
  const mod = MODULES[state.module];
  const dlg = openModal(row ? 'Edit record #'+row.id : 'New record');
  const form = el('form',{novalidate:'novalidate'});
  mod.fields.forEach(f=>{
    const [name,type] = f;
    const wrap = el('div',{class:'field'});
    const input = makeInput(name, type, row ? row[name] : '');
    wrap.append(el('label',{for:'f-'+name, text:name}), input, el('div',{class:'error-text', id:'err-'+name}));
    form.append(wrap);
  });
  form.append(el('button',{class:'btn btn-primary', type:'submit', text:'Save'}));
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const data = {}; let ok = true;
    mod.fields.forEach(f=>{
      const input = form.querySelector('#f-'+f[0]);
      const err = document.getElementById('err-'+f[0]);
      const v = input.value.trim();
      if(!v){ ok=false; err.textContent='This field is required'; input.setAttribute('aria-invalid','true'); }
      else { err.textContent=''; data[f[0]] = typeof LOOKUPS[f[1]]==='function' || f[1]==='number' ? Number(v) : v; }
    });
    if(!ok){ toast('Please fill all required fields', true); return; }
    try{
      if(row) Store.update(state.module, row.id, data); else Store.create(state.module, data);
      toast('Saved successfully'); dlg.close(); renderScreen(); renderSidebarCounts();
    }catch(err){ toast('Save failed: '+err.message, true); }
  });
  dlg.body.append(form);
}

function makeInput(name, type, value){
  if(Array.isArray(type) || LOOKUPS[type]){
    const sel = el('select',{id:'f-'+name});
    const opts = Array.isArray(type) ? type.map(v=>({value:v,label:v})) : LOOKUPS[type]();
    opts.forEach(o=> sel.append(el('option',{value:String(o.value), text:o.label})));
    if(value!=='' && value!==undefined) sel.value = String(value);
    return sel;
  }
  if(type==='textarea') return el('textarea',{id:'f-'+name, rows:4}, [document.createTextNode(value||'')]);
  return el('input',{id:'f-'+name, type: type==='email'?'email':type==='date'?'date':type==='number'?'number':'text', value: value===undefined?'':String(value)});
}

/* ---- delete vs cancel/reverse ---- */
function confirmDelete(row){
  const dlg = openModal('Delete record #'+row.id+'?');
  dlg.body.append(
    el('p',{text:'This permanently removes the record. This cannot be undone.'}),
    el('div',{class:'modal-actions'},[
      el('button',{class:'btn btn-danger', text:'Delete', onclick:()=>{ Store.remove(state.module,row.id); toast('Record deleted'); dlg.close(); renderScreen(); renderSidebarCounts();}}),
      el('button',{class:'btn btn-ghost', text:'Keep record', onclick:()=>dlg.close()})
    ])
  );
}

function cancelRecord(row){
  const dlg = openModal('Cancel or reverse record #'+row.id+'?');
  const reason = el('input',{'aria-label':'Reason', placeholder:'Reason (required)'});
  dlg.body.append(
    el('p',{text:'Financial and log records are never deleted. Provide a reason to cancel or reverse this record.'}),
    el('div',{class:'field'},[el('label',{for:'cancel-reason',text:'Reason'}), reason]),
    el('div',{class:'modal-actions'},[
      el('button',{class:'btn btn-primary', text:'Confirm cancel/reverse', onclick:()=>{
        if(!reason.value.trim()){ toast('A reason is required', true); return; }
        const patch = {status: /Reversed/.test(row.status||'') ? 'Reversed' : 'Cancelled', cancelReason: reason.value.trim()};
        Store.update(state.module, row.id, patch);
        toast('Record cancelled/reversed'); dlg.close(); renderScreen();
      }}),
      el('button',{class:'btn btn-ghost', text:'Back', onclick:()=>dlg.close()})
    ])
  );
}

/* ---- modal helper ---- */
function openModal(title){
  const backdrop = el('div',{class:'modal-backdrop', role:'dialog','aria-modal':'true','aria-label':title});
  const box = el('div',{class:'modal'});
  const body = el('div',{class:'modal-body'});
  const close = ()=>{ backdrop.remove(); document.removeEventListener('keydown', esc); };
  const esc = e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown', esc);
  box.append(el('div',{class:'modal-head'},[el('h3',{text:title}), el('button',{class:'btn btn-ghost','aria-label':'Close', text:'×', onclick:close})]), body);
  backdrop.append(box);
  backdrop.addEventListener('click', e=>{ if(e.target===backdrop) close(); });
  document.body.append(backdrop);
  return {body, close};
}