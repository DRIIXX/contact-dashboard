const form=document.getElementById('contactForm');
const statusEl=document.getElementById('status');
const tbody=document.querySelector('#msgTable tbody');
const refreshBtn=document.getElementById('refreshBtn');

async function load(){
  const res=await fetch('/api/messages');
  const data=await res.json();
  render(data);
}
function render(list){
  tbody.innerHTML='';
  list.slice().reverse().forEach(m=>{
    const tr=document.createElement('tr');
    const date=new Date(m.createdAt).toLocaleString();
    tr.innerHTML=`<td>${m.id}</td>
      <td>${escapeHtml(m.name)}</td>
      <td><a href="mailto:${escapeHtml(m.email)}">${escapeHtml(m.email)}</a></td>
      <td>${escapeHtml(m.subject)}</td>
      <td>${date}</td>
      <td><button class="btn" onclick="del(${m.id})">Удалить</button></td>`;
    tbody.appendChild(tr);
  });
}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

form.addEventListener('submit',async e=>{
  e.preventDefault();
  statusEl.textContent='Отправка…';
  const payload=Object.fromEntries(new FormData(form).entries());
  try{
    const res=await fetch('/api/messages',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    });
    if(!res.ok) throw new Error('Ошибка отправки');
    statusEl.textContent='Отправлено';
    form.reset();
    await load();
  }catch(err){
    statusEl.textContent='Ошибка: '+err.message;
  }finally{
    setTimeout(()=>statusEl.textContent='',2000);
  }
});

async function del(id){
  if(!confirm('Удалить сообщение?')) return;
  await fetch('/api/messages/'+id,{method:'DELETE'});
  await load();
}

refreshBtn.addEventListener('click',load);
load();