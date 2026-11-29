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

document.getElementById('startWorkflow').addEventListener('click', async () => {
  const prompt = 'ENZO AI CREATIVE LAB START\nSaya ingin memulai Short Drama Studio. Gunakan Skill ENZO AI CREATIVE LAB. Jika Skill belum dipilih, jangan jalankan workflow dulu; saya akan memilih Skill ENZO secara manual.';
  const button = document.getElementById('startWorkflow');
  const original = button.textContent;
  let copied = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(prompt);
      copied = true;
    }
  } catch (error) {
    copied = false;
  }
  window.open('https://chatgpt.com/', '_blank', 'noopener');
  button.textContent = copied ? 'Perintah disalin ✓' : 'ChatGPT dibuka — salin perintah di bawah';
  const status = document.getElementById('handoffStatus');
  if (status) status.textContent = copied
    ? 'Perintah sudah disalin. Di ChatGPT, pilih Skill ENZO AI CREATIVE LAB, lalu tempel perintah tersebut.'
    : 'Di ChatGPT, pilih Skill ENZO AI CREATIVE LAB, lalu kirim: ENZO AI CREATIVE LAB START.';
  window.setTimeout(() => { button.textContent = original; }, 5000);
});
