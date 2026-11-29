const workspace = document.getElementById('workspace');
const modules = document.querySelector('.modules');
const back = document.getElementById('backModules');

function openDrama(){
  modules.hidden = true;
  workspace.hidden = false;
  workspace.scrollIntoView({behavior:'smooth',block:'start'});
}
document.querySelectorAll('[data-open="short-drama"]').forEach(button => {
  button.addEventListener('click', openDrama);
});
back.addEventListener('click', () => {
  workspace.hidden = true;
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
  // Experimental handoff: prefill only @ so ChatGPT can expose its Skill picker.
  window.open('https://chatgpt.com/?q=%40', '_blank', 'noopener');
  const button = document.getElementById('startWorkflow');
  const original = button.textContent;
  button.textContent = 'Pemilih Skill dibuka ↗';
  const status = document.getElementById('handoffStatus');
  if (status) status.textContent = 'Uji coba: jika tanda @ muncul di kolom pesan, pilih Skill ENZO AI CREATIVE LAB dari daftar. Setelah Skill terpilih, kirim START. Jika daftar tidak muncul, ketuk kolom pesan dan ketik @ secara manual.';
  window.setTimeout(() => { button.textContent = original; }, 5000);
});
