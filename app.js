const influencerWorkspace = document.getElementById('influencerWorkspace');
const influencerBack = document.getElementById('backInfluencer');
const affiliateWorkspace = document.getElementById('affiliateWorkspace');
const affiliateBack = document.getElementById('backAffiliate');
const dramaWorkspace = document.getElementById('workspace');
const modules = document.querySelector('.modules');
const back = document.getElementById('backModules');

function showWorkspace(which){
  modules.hidden = true;
  dramaWorkspace.hidden = which !== 'short-drama';
  affiliateWorkspace.hidden = which !== 'affiliate-agent';
  influencerWorkspace.hidden = which !== 'ai-influencer';
  const target = which === 'affiliate-agent' ? affiliateWorkspace : (which === 'ai-influencer' ? influencerWorkspace : dramaWorkspace);
  target.scrollIntoView({behavior:'smooth',block:'start'});
}
document.querySelectorAll('[data-open="short-drama"]').forEach(button => {
  button.addEventListener('click', () => showWorkspace('short-drama'));
});
document.querySelectorAll('[data-open="affiliate-agent"]').forEach(button => {
  button.addEventListener('click', () => showWorkspace('affiliate-agent'));
});
document.querySelectorAll('[data-open="ai-influencer"]').forEach(button => {
  button.addEventListener('click', () => showWorkspace('ai-influencer'));
});
back.addEventListener('click', () => {
  dramaWorkspace.hidden = true;
  affiliateWorkspace.hidden = true;
  influencerWorkspace.hidden = true;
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
    const isInfluencer = Boolean(button.closest('#influencerWorkspace'));
    const isAffiliate = Boolean(button.closest('#affiliateWorkspace'));
    const player = isInfluencer ? document.getElementById('influencerTutorialPlayer') : (isAffiliate ? document.getElementById('affiliateTutorialPlayer') : tutorialPlayer);
    const frame = isInfluencer ? document.getElementById('influencerTutorialFrame') : (isAffiliate ? document.getElementById('affiliateTutorialFrame') : tutorialFrame);
    const title = isInfluencer ? document.getElementById('influencerTutorialPlayerTitle') : (isAffiliate ? document.getElementById('affiliateTutorialPlayerTitle') : tutorialTitle);
    title.textContent = button.dataset.title || 'Video tutorial';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
    player.hidden = false;
    player.scrollIntoView({behavior:'smooth',block:'center'});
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

document.getElementById('closeAffiliateTutorialPlayer').addEventListener('click', () => {
  document.getElementById('affiliateTutorialFrame').src = '';
  document.getElementById('affiliateTutorialPlayer').hidden = true;
});

document.getElementById('startAffiliateWorkflow').addEventListener('click', () => {
  const prompt = 'Saya ingin memulai Affiliate Agent Studio di ENZO AI CREATIVE LAB. Pilih dan gunakan Skill Affiliate Agent Studio. Jika Skill belum tersedia, beri tahu saya dan jangan menjalankan workflow dengan Skill Short Drama. Jika Skill tersedia, mulai STEP 1 — CONTENT BRIEF dan pandu saya sesuai urutan resmi.';
  window.open('https://chatgpt.com/?q=' + encodeURIComponent(prompt), '_blank', 'noopener');
  const status = document.getElementById('affiliateHandoffStatus');
  if (status) status.textContent = 'ChatGPT terbuka. Pastikan Skill Affiliate Agent Studio yang dipilih, bukan Short Drama Studio.';
});

influencerBack.addEventListener('click', () => {
  dramaWorkspace.hidden = true;
  affiliateWorkspace.hidden = true;
  influencerWorkspace.hidden = true;
  modules.hidden = false;
  modules.scrollIntoView({behavior:'smooth',block:'start'});
});

document.getElementById('startInfluencerWorkflow').addEventListener('click', () => {
  const prompt = 'Saya ingin memulai AI Influencer Studio di ENZO AI CREATIVE LAB. Gunakan Skill ai-influencer-studio. Jika Skill belum tersedia, beri tahu saya dan jangan jalankan workflow dari Skill lain. Tampilkan menu utama: 1. Create AI Influencer, 2. Create Character DNA Sheet, 3. Create Photo or Video AI Influencer.';
  window.open('https://chatgpt.com/?q=' + encodeURIComponent(prompt), '_blank', 'noopener');
  const status = document.getElementById('influencerHandoffStatus');
  if (status) status.textContent = 'ChatGPT terbuka. Pilih Skill AI Influencer Studio secara manual jika belum aktif.';
});

document.getElementById('closeInfluencerTutorialPlayer').addEventListener('click', () => {
  document.getElementById('influencerTutorialFrame').src = '';
  document.getElementById('influencerTutorialPlayer').hidden = true;
});
