// ENZO AI CREATIVE LAB — in-dashboard member workspaces
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const modules = $('#modules');
  const learning = $('#inlineLearning');
  const studio = $('#studioWorkspace');
  const descriptions = {
    'short-drama': {
      title: 'Short Drama Studio',
      description: 'Bangun cerita FTV, screenplay, Character DNA, scene breakdown, dan prompt produksi video.',
      skill: 'ENZO AI CREATIVE LAB — Short Drama Studio',
      query: 'Mulai Short Drama Studio menggunakan Skill ENZO AI CREATIVE LAB. Pandu saya dari STEP 1 sesuai workflow resmi.',
      tutorialTitle: 'Video tutorial Short Drama Studio',
      tutorialUrl: ''
    },
    'affiliate-agent': {
      title: 'Affiliate Agent Studio',
      description: 'Susun product brief, storyboard, karakter, prompt video, dan materi publikasi affiliate.',
      skill: 'ENZO AI CREATIVE LAB — Affiliate Agent Studio',
      query: 'Mulai Affiliate Agent Studio menggunakan Skill ENZO AI CREATIVE LAB. Mulai dari STEP 1 Content Brief.',
      tutorialTitle: 'Video tutorial Affiliate Agent Studio',
      tutorialUrl: ''
    },
    'ai-influencer': {
      title: 'AI Influencer Studio',
      description: 'Bangun identitas AI influencer, Permanent Character DNA, Outfit DNA, dan konten visual konsisten.',
      skill: 'ENZO AI CREATIVE LAB — AI Influencer Studio',
      query: 'Buka AI Influencer Studio menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya.',
      tutorialTitle: 'Video tutorial AI Influencer Studio',
      tutorialUrl: ''
    }
  };
  function hidePanels(){
    if(modules) modules.hidden=false;
    if(learning) learning.hidden=true;
    if(studio) studio.hidden=true;
  }
  function openPanel(panel){
    if(modules) modules.hidden=true;
    if(learning) learning.hidden=panel!=='learning';
    if(studio) studio.hidden=panel!=='studio';
    (panel==='learning'?learning:studio)?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  document.querySelectorAll('[data-open="learning-center"]').forEach(el=>el.addEventListener('click',e=>{
    e.preventDefault();
    if(!window.enzoRequireLifetimeAccess)return;
    window.enzoRequireLifetimeAccess().then(ok=>{if(ok)openPanel('learning');});
  }));
  document.querySelectorAll('[data-open="short-drama"],[data-open="affiliate-agent"],[data-open="ai-influencer"]').forEach(el=>el.addEventListener('click',e=>{
    e.preventDefault();
    const key=el.dataset.open, cfg=descriptions[key];
    if(!cfg||!window.enzoRequireLifetimeAccess)return;
    window.enzoRequireLifetimeAccess().then(ok=>{
      if(!ok)return;
      $('#studioWorkspaceTitle').textContent=cfg.title;
      $('#studioWorkspaceDescription').textContent=cfg.description;
      $('#studioSkillName').textContent=cfg.skill;
      const tutorialTitle=$('#studioTutorialPlaceholder b');
      const tutorialDescription=$('#studioTutorialPlaceholder p');
      if(tutorialTitle)tutorialTitle.textContent=cfg.tutorialTitle;
      if(tutorialDescription)tutorialDescription.textContent='Video panduan untuk '+cfg.title+' akan ditampilkan di area ini setelah tautan video resmi ditambahkan.';
      const watchButton=$('#watchStudioTutorial');
      const linkStatus=$('#studioTutorialLinkStatus');
      if(watchButton){
        watchButton.disabled=!cfg.tutorialUrl;
        watchButton.setAttribute('aria-disabled',String(!cfg.tutorialUrl));
        watchButton.dataset.videoUrl=cfg.tutorialUrl;
      }
      if(linkStatus)linkStatus.textContent=cfg.tutorialUrl?'Video tutorial siap ditonton':'Video segera tersedia';
      $('#launchStudioSkill').href='https://chatgpt.com/?q='+encodeURIComponent(cfg.query);
      openPanel('studio');
    });
  }));
  document.querySelectorAll('[data-back-dashboard]').forEach(el=>el.addEventListener('click',hidePanels));
  $('#watchStudioTutorial')?.addEventListener('click',()=>{
    const url=$('#watchStudioTutorial').dataset.videoUrl;
    if(url)window.open(url,'_blank','noopener');
  });
  window.enzoShowDashboardModules=()=>{if(modules)modules.hidden=false;};
  window.enzoHideDashboardModules=()=>{if(modules)modules.hidden=true;};
})();
