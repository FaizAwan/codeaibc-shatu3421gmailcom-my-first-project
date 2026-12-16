/* Public site: contact form saves into the contactMessages module */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('c-name').value.trim();
    const email = document.getElementById('c-email').value.trim();
    const message = document.getElementById('c-msg').value.trim();
    if(!name || !email || !message){ showToast('Please fill in all fields', true); return; }
    Store.create('contactMessages', {name, email, subject:'Website message', message, date:new Date().toISOString().slice(0,10), status:'New'});
    form.reset();
    showToast('Message saved. Thank you!');
  });
});
function showToast(msg, isError){
  let t = document.querySelector('.toast');
  if(!t){ t = document.createElement('div'); t.className='toast'; document.body.append(t); }
  t.textContent = msg; t.classList.toggle('error', !!isError);
  setTimeout(()=> t.remove(), 3200);
}