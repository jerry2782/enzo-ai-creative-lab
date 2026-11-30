const affiliateWorkspace = document.getElementById('affiliateWorkspace');
const affiliateBack = document.getElementById('backAffiliate');
const dramaWorkspace = document.getElementById('workspace');
const modules = document.querySelector('.modules');
const back = document.getElementById('backModules');

function showWorkspace(which){
  modules.hidden = true;
  dramaWorkspace.hidden = which !== 'short-drama';
  affiliateWorkspace.hidden = which !== 'affiliate-agent';
  const target = which === 'affiliate-agent' ? affiliateWorkspace : dramaWorkspace;
  target.scrollIntoView({behavior:'smooth',block:'start'});
}
document.querySelectorAll('[data-open="short-drama"]').forEach(button => {
  button.addEventListener('click', () => showWorkspace('short-drama'));
});
document.querySelectorAll('[data-open="affiliate-agent"]').forEach(button => {
  button.addEventListener('click', () => showWorkspace('affiliate-agent'));
});
back.addEventListener('click', () => {
  dramaWorkspace.hidden = true;
  affiliateWorkspace.hidden = true;
  modules.hidden = false;
  modules.scrollIntoView({behavior:'smooth',block:'start'});
});
affiliateBack.addEventListener('click', () => {
  dramaWorkspace.hidden = true;
  affiliateWorkspace.hidden = true;
  modules.hidden = false;
  modules.scrollIntoView({behavior:'smooth',block:'start'});
});

const tutorialPlayer = document.getElementById('tutorialPlayer');
const tutorialFrame = document.getElementById('tutorialFrame');
const tutorialTitle = document.getElementById('tutorialPlayerTitle');
document.querySelectorAll('[data-video]').forEach(button => {
  button.addEventListener('click', () => {
    const videoId = button.dataset.video;
    tutorialTitle.textContent = button.dataset.title || 'Video tutorial';
    tutorialFrame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
    tutorialPlayer.hidden = false;
    tutorialPlayer.scrollIntoView({behavior:'smooth',block:'center'});
  });
});
document.getElementById('closeTutorialPlayer').addEventListener('click', () => {
  tutorialFrame.src = '';
  tutorialPlayer.hidden = true;
});

document.getElementById('startWorkflow').addEventListener('click', () => {
  window.open('https://chatgpt.com/?q=%40', '_blank', 'noopener');
  const button = document.getElementById('startWorkflow');
  const original = button.textContent;
  button.textContent = 'Pemilih Skill dibuka ↗';
  const status = document.getElementById('handoffStatus');
  if (status) status.textContent = 'Pilih Skill ENZO AI CREATIVE LAB dari daftar, lalu kirim START. Website tidak dapat memilih Skill secara otomatis.';
  window.setTimeout(() => { button.textContent = original; }, 5000);
});
