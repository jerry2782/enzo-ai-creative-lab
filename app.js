const grid = document.getElementById('moduleGrid');
const workspace = document.getElementById('workspace');
const modules = document.querySelector('.modules');
const back = document.getElementById('backModules');
function openDrama(){
  modules.hidden = true;
  workspace.hidden = false;
  workspace.scrollIntoView({behavior:'smooth',block:'start'});
}
document.querySelectorAll('[data-open="short-drama"]').forEach(b=>b.addEventListener('click',openDrama));
back.addEventListener('click',()=>{
  workspace.hidden = true;
  modules.hidden = false;
  modules.scrollIntoView({behavior:'smooth',block:'start'});
});
document.getElementById('startWorkflow').addEventListener('click',()=>{
  const q = 'Mulai ENZO AI CREATIVE LAB — Short Drama Studio. Pertahankan workflow Short Drama yang sudah terpasang. Buka STEP 1 dan pandu saya dalam Bahasa Indonesia; production prompt dalam English.';
  const url = 'https://chatgpt.com/?q=' + encodeURIComponent(q);
  window.open(url,'_blank','noopener');
});
