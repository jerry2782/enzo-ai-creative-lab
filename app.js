// ENZO AI CREATIVE LAB — stable navigation and workspace handlers
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const modules = $('.modules');
  const workspaces = {
    'short-drama': $('#workspace'),
    'affiliate-agent': $('#affiliateWorkspace'),
    'ai-influencer': $('#influencerWorkspace')
  };

  function closeAllWorkspaces() {
    Object.values(workspaces).forEach(section => { if (section) section.hidden = true; });
  }

  function showWorkspace(name) {
    const target = workspaces[name];
    if (!target || !modules) return;\n    if (window.enzoRequireLifetimeAccess) {\n      window.enzoRequireLifetimeAccess().then(allowed => { if (allowed) { modules.hidden = true; closeAllWorkspaces(); target.hidden = false; target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });\n      return;\n    }
    modules.hidden = true;
    closeAllWorkspaces();
    target.hidden = false;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $$('[data-open="materials-tools"]').forEach(button => {
    button.addEventListener('click', async () => {\n      const allowed = window.enzoRequireLifetimeAccess ? await window.enzoRequireLifetimeAccess() : false;\n      if (allowed) window.location.href = 'materials.html';\n    });
  });
  Object.keys(workspaces).forEach(name => {
    $$('[data-open="' + name + '"]').forEach(button => {
      button.addEventListener('click', () => showWorkspace(name));
    });
  });

  function backToModules(buttonId) {
    const button = $('#' + buttonId);
    if (!button) return;
    button.addEventListener('click', () => {
      closeAllWorkspaces();
      if (modules) {
        modules.hidden = false;
        modules.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
  ['backModules', 'backAffiliate', 'backInfluencer'].forEach(backToModules);

  const players = [
    { scope: '#workspace', player: '#tutorialPlayer', frame: '#tutorialFrame', title: '#tutorialPlayerTitle', close: '#closeTutorialPlayer' },
    { scope: '#affiliateWorkspace', player: '#affiliateTutorialPlayer', frame: '#affiliateTutorialFrame', title: '#affiliateTutorialPlayerTitle', close: '#closeAffiliateTutorialPlayer' },
    { scope: '#influencerWorkspace', player: '#influencerTutorialPlayer', frame: '#influencerTutorialFrame', title: '#influencerTutorialPlayerTitle', close: '#closeInfluencerTutorialPlayer' }
  ];

  $$('[data-video]').forEach(button => {
    button.addEventListener('click', () => {
      const config = players.find(item => button.closest(item.scope));
      if (!config) return;
      const player = $(config.player), frame = $(config.frame), title = $(config.title);
      if (!player || !frame || !title) return;
      title.textContent = button.dataset.title || 'Video tutorial';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(button.dataset.video || '') + '?autoplay=1&rel=0';
      player.hidden = false;
      player.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  players.forEach(config => {
    const close = $(config.close), player = $(config.player), frame = $(config.frame);
    if (close && player && frame) close.addEventListener('click', () => {
      frame.src = '';
      player.hidden = true;
    });
  });

  [
    ['startWorkflow', 'handoffStatus', 'Pilih Skill ENZO AI CREATIVE LAB dari daftar, lalu kirim START. Website tidak dapat memilih Skill secara otomatis.'],
    ['startAffiliateWorkflow', 'affiliateHandoffStatus', 'ChatGPT terbuka — gunakan @ untuk memilih Skill Affiliate Agent Studio.'],
    ['startInfluencerWorkflow', 'influencerHandoffStatus', 'ChatGPT terbuka — gunakan @ untuk memilih Skill AI Influencer Studio.']
  ].forEach(([buttonId, statusId, message]) => {
    const button = $('#' + buttonId);
    if (!button) return;
    button.addEventListener('click', () => {
      window.open('https://chatgpt.com/?q=%40', '_blank', 'noopener');
      const status = $('#' + statusId);
      if (status) status.textContent = message;
    });
  });
})();
