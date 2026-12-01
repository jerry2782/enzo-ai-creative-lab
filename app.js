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
      steps: ['STEP 1 — Content Brief','STEP 2 — Story Development','STEP 3 — Character & Environment DNA','STEP 4 — Storyboard & Scene Breakdown','STEP 5 — Image dan Video Production Prompts']
    },
    'affiliate-agent': {
      title: 'Affiliate Agent Studio',
      description: 'Susun product brief, storyboard, karakter, prompt video, dan materi publikasi affiliate.',
      skill: 'ENZO AI CREATIVE LAB — Affiliate Agent Studio',
      query: 'Mulai Affiliate Agent Studio menggunakan Skill ENZO AI CREATIVE LAB. Mulai dari STEP 1 Content Brief.',
      steps: ['STEP 1 — Product & Content Brief','STEP 2 — Audience and Creative Angle','STEP 3 — Storyboard','STEP 4 — Image & Video Prompts','STEP 5 — Publishing Assets']
    },
    'ai-influencer': {
      title: 'AI Influencer Studio',
      description: 'Bangun identitas AI influencer, Permanent Character DNA, Outfit DNA, dan konten visual konsisten.',
      skill: 'ENZO AI CREATIVE LAB — AI Influencer Studio',
      query: 'Buka AI Influencer Studio menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya.',
      steps: ['STEP 1 — Influencer Brief','STEP 2 — Permanent Character DNA','STEP 3 — Outfit & Variation DNA','STEP 4 — Visual Content Production','STEP 5 — Publishing']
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
      $('#studioWorkflowSteps').innerHTML=cfg.steps.map((step,i)=>'<div class="workflow-step"><span>'+(i+1).toString().padStart(2,'0')+'</span><b>'+step+'</b></div>').join('');
      $('#launchStudioSkill').href='https://chatgpt.com/?q='+encodeURIComponent(cfg.query);
      openPanel('studio');
    });
  }));
  document.querySelectorAll('[data-back-dashboard]').forEach(el=>el.addEventListener('click',hidePanels));
  window.enzoShowDashboardModules=()=>{if(modules)modules.hidden=false;};
  window.enzoHideDashboardModules=()=>{if(modules)modules.hidden=true;};
})();
