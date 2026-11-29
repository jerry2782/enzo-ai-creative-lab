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
  const prompt = 'Mulai ENZO AI CREATIVE LAB — Short Drama Studio. Gunakan workflow resmi Skill Short Drama V1.1 yang sudah terpasang. Mulai dari STEP 1, lalu pandu saya berurutan melalui STEP 1B, STEP 2, PHASE 1, PHASE 2, DNA Quality Control, PHASE 3, dan PHASE 4. Jangan melompati checkpoint atau mengubah keputusan yang sudah disetujui. Komunikasi dalam Bahasa Indonesia dan production prompt dalam English.';
  window.open('https://chatgpt.com/?q=' + encodeURIComponent(prompt), '_blank', 'noopener');
});
