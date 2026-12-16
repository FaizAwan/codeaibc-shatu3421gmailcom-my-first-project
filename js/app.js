/* App shell: sidebar, dashboard, role switcher, export/import */
document.addEventListener('DOMContentLoaded', () => {
  buildSidebar();
  document.getElementById('roleSelect').addEventListener('change', e => {
    sessionStorage.setItem('sms_role', e.target.value);
    toast('Viewing as ' + e.target.value);
  });
  document.getElementById('exportBtn').addEventListener('click', exportJSON);
  document.getElementById('importFile').addEventListener('change', importJSON);
  showDashboard();
});

function money(n){ return 'PKR ' + Number(n).toLocaleString('en-PK'); }

function buildSidebar(){
  const nav = document.getElementById('sidebarNav');
  const groups = {};
  Object.entries(MODULES).forEach(([key,m]) => {
    (groups[m.group] = groups[m.group] || []).push([key,m]);
  });
  nav.innerHTML = '';
  Object.entries(groups).forEach(([g, items]) => {
    const h = el('h3',{text:g});
    nav.append(h);
    items.forEach(([key,m]) => {
      const a = el('a',{href:'#', text:m.title, 'data-module':key, onclick:e=>{e.preventDefault(); activate(key);}});
      nav.append(a);
    });
  });
  renderSidebarCounts();
}

function renderSidebarCounts(){
  document.querySelectorAll('#sidebarNav a').forEach(a=>{
    const count = Store.list(a.dataset.module).length;
    a.textContent = MODULES[a.dataset.module].title + ' (' + count + ')';
  });
}

function activate(key){
  document.querySelectorAll('#sidebarNav a').forEach(a=>a.classList.toggle('active', a.dataset.module===key));
  document.getElementById('screenTitle').textContent = MODULES[key].title;
  renderModule(key);
}

function showDashboard(){
  document.getElementById('screenTitle').textContent = 'Dashboard';
  const students = Store.list('students');
  const attendance = Store.list('studentAttendance');
  const present = attendance.filter(a=>a.status==='Present').length;
  const attPct = attendance.length ? Math.round(present/attendance.length*100) : 0;
  const challans = Store.list('feeChallans');
  const billed = challans.reduce((s,c)=>s+Number(c.amount||0),0);
  const paid = Store.list('feePayments').filter(p=>p.status==='Active').reduce((s,p)=>s+Number(p.amount||0),0);
  const avgMark = (()=>{ const m=Store.list('marks'); return m.length ? Math.round(m.reduce((s,x)=>s+Number(x.obtained)/Number(x.total)*100,0)/m.length) : 0; })();
  const main = document.getElementById('screen');
  main.innerHTML = '';
  const banner = el('div',{class:'banner', role:'region','aria-label':'Upgrade notice'},[
    el('p',{text:'Do you want to make this DYNAMIC? All data currently lives only in this browser (localStorage).'}),
    el('a',{class:'btn btn-primary', href:'dynamic.html', text:'See the upgrade path'})
  ]);
  const kpis = el('div',{class:'kpi-grid'});
  [['Students', students.length],['Attendance rate', attPct+'%'],['Fees billed', money(billed)],['Fees collected', money(paid)],['Average exam score', avgMark+'%'],['Teachers', Store.list('teachers').length]].forEach(([label,val])=>{
    kpis.append(el('div',{class:'card kpi'},[el('p',{class:'kpi-label',text:label}), el('p',{class:'kpi-value',text:String(val)})]));
  });
  const recent = el('div',{class:'card'},[el('h3',{text:'Recent activity'}), el('ul',{class:'audit-list'})]);
  Store.list('auditLog').slice(-8).reverse().forEach(a=>{
    recent.querySelector('ul').append(el('li',{text:a.date+' — '+a.action+' in '+a.module+' ('+a.detail+')'}));
  });
  main.append(banner, kpis, recent);
}

function exportJSON(){
  const blob = new Blob([Store.exportJSON()], {type:'application/json'});
  const a = el('a',{href:URL.createObjectURL(blob), download:'school-data.json'});
  a.click(); toast('Backup downloaded');
}

function importJSON(e){
  const file = e.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try{ Store.importJSON(reader.result); toast('Data imported'); showDashboard(); renderSidebarCounts(); }
    catch(err){ toast('Import failed: '+err.message, true); }
  };
  reader.readAsText(file);
}