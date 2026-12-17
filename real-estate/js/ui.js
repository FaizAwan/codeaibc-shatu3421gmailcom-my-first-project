/* Shared UI helpers for the Terra & Key pages */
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

function elNS(tag, attrs={}, children=[]){
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k,v])=> n.setAttribute(k,v));
  children.forEach(c => n.append(c));
  return n;
}

function toast(msg, isError){
  let t = document.querySelector('.toast');
  if(!t){ t = el('div',{class:'toast',role:'status'}); document.body.append(t); }
  t.textContent = msg; t.classList.toggle('error', !!isError);
  clearTimeout(t._h); t._h = setTimeout(()=> t.remove(), 3200);
}

/* Today's date as YYYY-MM-DD, for date-input min attributes */
function todayISO(){ return new Date().toISOString().split('T')[0]; }