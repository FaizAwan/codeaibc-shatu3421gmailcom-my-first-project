/* Property detail page: reads ?id=, renders gallery, specs, agent, booking form.
   el, elNS, toast and todayISO come from ui.js. */
function mediaBlock(p, extraClass){
  const m = MEDIA[p.type];
  return el('div',{class:'prop-media ' + m.cls + (extraClass ? ' '+extraClass : ''), 'aria-hidden':'true'},[
    el('span',{class:'badge', text:p.type}),
    elNS('svg',{viewBox:'0 0 24 24', fill:'none', stroke:'#fff','stroke-width':'1.6'},[elNS('path',{d:m.icon})])
  ]);
}

document.addEventListener('DOMContentLoaded', () => {
  const id = new URLSearchParams(location.search).get('id');
  const p = getProperty(id);
  const content = document.getElementById('content');
  document.title = p ? (p.title + ' — Terra & Key') : 'Property not found — Terra & Key';

  if(!p){
    content.innerHTML = '';
    content.append(el('div',{class:'card'},[
      el('h1',{text:'Property not found'}),
      el('p',{class:'empty', text:'This listing may have been removed. Browse all our properties instead.'}),
      el('a',{class:'btn btn-primary', href:'index.html', text:'Back to listings'})
    ]));
    return;
  }

  const agent = getAgent(p.agentId);
  const specs = [
    ['Price', money(p.price)], ['Type', p.type], ['City', p.city], ['Area', p.area],
    ['Size', p.size + ' ' + p.sizeUnit],
    ['Bedrooms', p.beds || '—'], ['Bathrooms', p.baths || '—'],
    ['Year built', p.year || '—']
  ];

  content.innerHTML = '';
  const head = el('div',{class:'detail-head'},[
    el('div',{},[
      el('h1',{text:p.title}),
      el('p',{class:'muted', text:p.area + ', ' + p.city})
    ]),
    el('p',{class:'prop-price', text:money(p.price)})
  ]);

  /* Second tile is a labelled "more photos" placeholder, not a duplicate */
  const gallery = el('div',{class:'gallery'},[
    mediaBlock(p),
    el('div',{class:'prop-media ph-more','aria-hidden':'true'},[
      el('span',{class:'badge', text:'More photos coming soon'})
    ])
  ]);

  const specList = el('ul',{class:'spec-list'});
  specs.forEach(([k,v]) => specList.append(el('li',{},[el('span',{class:'k',text:k}), el('span',{class:'v',text:String(v)})])));

  const feats = el('ul',{class:'features'});
  p.features.forEach(f => feats.append(el('li',{text:f})));

  const left = el('div',{},[
    el('h2',{text:'Overview'}),
    el('p',{text:p.desc}),
    el('h3',{text:'Key specifications'}),
    specList,
    el('h3',{text:'Features'}),
    feats
  ]);

  const agentCard = el('aside',{class:'card'},[
    el('h3',{text:'Listed by'}),
    el('div',{class:'agent-card'},[
      el('div',{class:'agent-avatar','aria-hidden':'true'},[document.createTextNode(initials(agent.name))]),
      el('div',{},[
        el('p',{class:'prop-title', text:agent.name}),
        el('p',{class:'muted small', text:agent.city + ' · ' + agent.sales + ' homes sold'})
      ])
    ]),
    el('p',{},[
      el('a',{class:'btn btn-ghost', href:'tel:'+agent.phone.replace(/-/g,''), text:'Call ' + agent.phone}),
      document.createTextNode(' '),
      el('a',{class:'btn btn-ghost', href:'mailto:'+agent.email+'?subject='+encodeURIComponent('Enquiry: '+p.title), text:'Email agent'})
    ]),
    el('h3',{text:'Book a visit'}),
    el('form',{id:'visitForm', novalidate:'novalidate'},[
      el('div',{class:'field'},[el('label',{for:'v-name',text:'Full name'}), el('input',{id:'v-name', required:'required', autocomplete:'name'})]),
      el('div',{class:'field'},[el('label',{for:'v-email',text:'Email'}), el('input',{id:'v-email', type:'email', required:'required', autocomplete:'email'})]),
      el('div',{class:'field'},[el('label',{for:'v-phone',text:'Phone'}), el('input',{id:'v-phone', type:'tel', required:'required', autocomplete:'tel'})]),
      el('div',{class:'field'},[el('label',{for:'v-date',text:'Visit date'}), el('input',{id:'v-date', type:'date', required:'required', min:todayISO()})]),
      el('p',{class:'error-text', id:'v-error', hidden:'hidden'}),
      el('button',{class:'btn btn-primary', type:'submit', text:'Request visit'}),
      el('p',{class:'muted small', text:'Demo — saved in this browser only.'})
    ])
  ]);

  content.append(head, gallery, el('div',{class:'detail-cols'},[left, agentCard]));

  agentCard.querySelector('#visitForm').addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    const val = id2 => form.querySelector('#'+id2).value.trim();
    const err = form.querySelector('#v-error');
    const name = val('v-name'), email = val('v-email'), phone = val('v-phone'), date = val('v-date');
    err.hidden = true;
    if(!name || !email || !phone || !date){
      err.textContent = 'Please fill in name, email, phone and a visit date.'; err.hidden = false;
      toast('Please complete the form', true); return;
    }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
      err.textContent = 'Please enter a valid email.'; err.hidden = false;
      toast('Invalid email', true); return;
    }
    if(date < todayISO()){
      err.textContent = 'Please choose today or a future date.'; err.hidden = false;
      toast('Visit date is in the past', true); return;
    }
    try{
      saveVisit({name, email, phone, propertyId:p.id, date, message:'Requested from property page', status:'Requested'});
      form.reset();
      toast('Visit request saved — ' + agent.name + ' will confirm soon.');
    }catch(ex){
      err.textContent = 'Could not save: ' + ex.message; err.hidden = false;
      toast('Save failed', true);
    }
  });
});