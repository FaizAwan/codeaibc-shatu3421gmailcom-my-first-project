/* Data layer: listings, agents, and localStorage-backed visit requests.
   Replace the arrays here (or later, a REST API) and the UI keeps working. */
const MEDIA = {
  House:{cls:'ph-house', icon:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9z'},
  Apartment:{cls:'ph-apartment', icon:'M4 3h10v18M6 7h3M6 11h3M6 15h3M17 9h3v12M18 12h1M18 16h1'},
  Plot:{cls:'ph-plot', icon:'M3 3h18v18H3zM3 9h18M9 3v18'},
  Villa:{cls:'ph-villa', icon:'M2 12l6-6 4 4 4-4 6 6v8H2zM9 20v-5h4v5'}
};

const PROPERTIES = [
  {id:1, title:'4-bed family house in DHA Phase 5', type:'House', city:'Lahore', area:'DHA Phase 5', price:32500000, beds:4, baths:3, size:1, sizeUnit:'Kanal', year:2021, features:['Double storey','Servant quarter','Solar panels','Landscaped garden'], agentId:1, desc:'A bright, modern family home on a wide boulevard. Open-plan kitchen, imported fittings and a peaceful street with a park nearby.'},
  {id:2, title:'Modern 2-bed apartment, Clifton', type:'Apartment', city:'Karachi', area:'Clifton Block 5', price:14500000, beds:2, baths:2, size:1450, sizeUnit:'sq ft', year:2019, features:['Sea-facing balcony','Backup generator','Gym & pool','Covered parking'], agentId:2, desc:'Sea-view apartment in a secure gated building with 24/7 maintenance, walking distance from restaurants and the seaside promenade.'},
  {id:3, title:'1-Kanal plot in Bahria Town', type:'Plot', city:'Lahore', area:'Bahria Town Sector C', price:9800000, beds:0, baths:0, size:1, sizeUnit:'Kanal', year:0, features:['Corner plot','Boundary wall','Utilities on site','Near main boulevard'], agentId:1, desc:'Level, ready-to-build corner plot in a developed block. Possession available immediately; ideal for a custom family home.'},
  {id:4, title:'Luxury 5-bed villa, F-7', type:'Villa', city:'Islamabad', area:'F-7/2', price:85000000, beds:5, baths:6, size:2, sizeUnit:'Kanal', year:2023, features:['Swimming pool','Home theatre','Elevator','Smart home system'], agentId:3, desc:'An architect-designed villa with Margalla views, imported finishes throughout, and a private pool in a mature garden.'},
  {id:5, title:'3-bed apartment in Gulberg', type:'Apartment', city:'Lahore', area:'Gulberg III', price:11500000, beds:3, baths:2, size:1750, sizeUnit:'sq ft', year:2016, features:['Two balconies','Lift','Security staff','Near MM Alam Road'], agentId:1, desc:'Spacious corner-unit apartment in the heart of Gulberg. Renovated kitchen, ample light and easy access to dining and retail.'},
  {id:6, title:'Affordable 3-bed house, Scheme 33', type:'House', city:'Karachi', area:'Scheme 33', price:8200000, beds:3, baths:2, size:120, sizeUnit:'sq yd', year:2014, features:['Ground+1','Water tank','Gated street','School nearby'], agentId:2, desc:'Well-kept family house on a quiet gated street. Great starter home with room to extend on the first floor.'},
  {id:7, title:'10-marla plot, DHA Phase 8', type:'Plot', city:'Karachi', area:'DHA Phase 8', price:16500000, beds:0, baths:0, size:10, sizeUnit:'Marla', year:0, features:['Park-facing','Clear documents','Possession ready'], agentId:2, desc:'Park-facing plot in a fast-developing phase. Clear transfer history and immediate possession.'},
  {id:8, title:'4-bed villa with lawn, Bani Gala', type:'Villa', city:'Islamabad', area:'Bani Gala', price:46000000, beds:4, baths:4, size:1, sizeUnit:'Kanal', year:2020, features:['Lake view','Fruit trees','Two-car porch','Guest suite'], agentId:3, desc:'Peaceful lakeside villa with a mature garden, fruit trees and a large covered porch — perfect for family weekends year-round.'}
];

const AGENTS = [
  {id:1, name:'Sana Malik', city:'Lahore', phone:'0300-1234567', email:'sana@terraandkey.pk', sales:34},
  {id:2, name:'Bilal Raza', city:'Karachi', phone:'0301-7654321', email:'bilal@terraandkey.pk', sales:27},
  {id:3, name:'Hina Farooq', city:'Islamabad', phone:'0302-5558899', email:'hina@terraandkey.pk', sales:41}
];

/* ---- helpers ---- */
function money(n){ return 'PKR ' + Number(n).toLocaleString('en-PK'); }
function getProperty(id){ return PROPERTIES.find(p => p.id === Number(id)); }
function getAgent(id){ return AGENTS.find(a => a.id === Number(id)); }
function initials(name){ return name.split(' ').map(w => w[0]).join('').slice(0,2); }

/* ---- visit requests: browser-only demo persistence ---- */
const VISITS_KEY = 'tk_visits_v1';
function saveVisit(data){
  const all = loadVisits();
  all.push(Object.assign({id: all.length ? Math.max(...all.map(v=>v.id))+1 : 1,
    created:new Date().toISOString()}, data));
  try{ localStorage.setItem(VISITS_KEY, JSON.stringify(all)); }
  catch(e){ throw new Error('Storage is full or unavailable'); }
}
function loadVisits(){
  try{ return JSON.parse(localStorage.getItem(VISITS_KEY)) || []; }catch(e){ return []; }
}