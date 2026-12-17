/* Listings page: filters, cards, agents, visit-request form.
   el, elNS, toast and todayISO come from ui.js. */
function propMedia(p, extraClass){
  const m = MEDIA[p.type];
  return el('div',{class:'prop-media ' + m.cls + (extraClass ? ' '+extraClass : ''), 'aria-hidden':'true'},[
    el('span',{class:'badge', text:p.city}),
    elNS('svg',{viewBox:'0 0 24 24', fill:'none', stroke:'#fff', 'stroke-width':'1.6'},
      [elNS('path',{d:m.icon})])
  ]);
}

function propCard(p){
  const card = el('article',{class:'card prop'},
    [propMedia(p),
     el('div',{class:'prop-body'},[
       el('p',{class:'prop-price', text:money(p.price)}),
       el('h3',{class:'prop-title'},[el('a',{href:'property.html?id='+p.id, text:p.title})]),
       el('p',{class:'prop-meta'},[
         el('span',{text:p.area + ', ' + p.city}),
         p.beds ? el('span',{text:p.beds + ' bed · ' + p.baths + ' bath'}) : el('span',{text:'Vacant land'}),
         el('span',{text:p.size + ' ' + p.sizeUnit})
       ]),
       el('div',{class:'prop-actions'},[
         el('a',{class:'btn btn-primary', href:'property.html?id='+p.id, text:'View details'}),
         el('a',{class:'btn btn-ghost', href:'#contact', text:'Book visit', onclick:()=>{ preselectProperty(p.id); }})
       ])
     ])]);
  return card;
}

function filtered(){
  const q = document.getElementById('f-search').value.trim().toLowerCase();
  const city = document.getElementById('f-city').value;
  const type = document.getElementById('f-type').value;
  const beds = Number(document.getElementById('f-beds').value || 0);
  const max = Number(document.getElementById('f-max').value || 0);
  return PROPERTIES.filter(p =>
    (!q || (p.title + ' ' + p.area + ' ' + p.city + ' ' + p.desc).toLowerCase().includes(q)) &&
    (!city || p.city === city) &&
    (!type || p.type === type) &&
    (!beds || p.beds >= beds) &&
    (!max || p.price <= max)
  );
}

function renderListings(){
  const grid = document.getElementById('listings');
  const rows = filtered();
  document.getElementById('result-count').textContent =
    rows.length + (rows.length === 1 ? ' property found' : ' properties found');
  grid.innerHTML = '';
  if(!rows.length){
    grid.append(el('div',{class:'card'},[el('p',{class:'empty', text:'No properties match your filters. Try resetting them.'})]));
    return;
  }
  rows.forEach(p => grid.append(propCard(p)));
}

function renderAgents(){
  const grid = document.getElementById('agent-grid');
  grid.innerHTML = '';
  AGENTS.forEach(a => {
    grid.append(el('div',{class:'card agent-card'},[
      el('div',{class:'agent-avatar','aria-hidden':'true'},[document.createTextNode(initials(a.name))]),
      el('div',{},[
        el('h3',{text:a.name}),
        el('p',{class:'muted', text:a.city + ' · ' + a.sales + ' homes sold'}),
        el('p',{class:'small'},[
          el('a',{href:'tel:'+a.phone.replace(/-/g,''), text:a.phone}), document.createTextNode(' · '),
          el('a',{href:'mailto:'+a.email, text:a.email})
        ])
      ])
    ]));
  });
}

function fillCityOptions(){
  const sel = document.getElementById('f-city');
  [...new Set(PROPERTIES.map(p => p.city))].forEach(c =>
    sel.append(el('option',{value:c, text:c})));
}

function fillPropertySelect(){
  const sel = document.getElementById('v-prop');
  PROPERTIES.forEach(p => sel.append(el('option',{value:p.id, text:p.title})));
}

function preselectProperty(id){
  const sel = document.getElementById('v-prop');
  if(sel) sel.value = String(id);
}

document.addEventListener('DOMContentLoaded', () => {
  fillCityOptions();
  fillPropertySelect();
  renderAgents();
  ['f-search','f-city','f-type','f-beds','f-max'].forEach(id =>
    document.getElementById(id).addEventListener('input', renderListings));
  document.getElementById('f-reset').addEventListener('click', () => {
    ['f-search','f-city','f-type','f-beds','f-max'].forEach(id => document.getElementById(id).value='');
    renderListings();
  });
  renderListings();

  document.getElementById('v-date').min = todayISO();

  document.getElementById('visitForm').addEventListener('submit', e => {
    e.preventDefault();
    const err = document.getElementById('v-error');
    const get = id => document.getElementById(id).value.trim();
    const name = get('v-name'), email = get('v-email'), phone = get('v-phone'), date = get('v-date');
    err.hidden = true;
    if(!name || !email || !phone || !date){
      err.textContent = 'Please fill in name, email, phone and a visit date.';
      err.hidden = false; toast('Please complete the form', true); return;
    }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
      err.textContent = 'Please enter a valid email address.';
      err.hidden = false; toast('Invalid email', true); return;
    }
    if(date < todayISO()){
      err.textContent = 'Please choose today or a future date.';
      err.hidden = false; toast('Visit date is in the past', true); return;
    }
    try{
      saveVisit({name, email, phone, propertyId:Number(get('v-prop')), date, message:get('v-msg'), status:'Requested'});
      e.target.reset();
      toast('Visit request saved — the agent will confirm soon.');
    }catch(ex){
      err.textContent = 'Could not save your request: ' + ex.message;
      err.hidden = false; toast('Save failed', true);
    }
  });
});