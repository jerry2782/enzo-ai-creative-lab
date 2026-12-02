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
    ,
    'animation': {
      "title": "Animation Studio",
      "description": "Rancang karakter animasi, dunia cerita, storyboard, dan prompt produksi animasi.",
      "skill": "ENZO AI CREATIVE LAB — Animation Studio",
      "query": "Mulai Animation Studio menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya sesuai workflow resmi.",
      "tutorialTitle": "Video tutorial Animation Studio",
      "tutorialUrl": ""
    },
    'video-pro': {
      "title": "Video Pro Studio",
      "description": "Rancang konsep video sinematik, daftar shot, storyboard, dan prompt produksi.",
      "skill": "ENZO AI CREATIVE LAB — Video Pro Studio",
      "query": "Mulai Video Pro Studio menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya sesuai workflow resmi.",
      "tutorialTitle": "Video tutorial Video Pro Studio",
      "tutorialUrl": ""
    },
    'music-lab': {
      "title": "Music Lab",
      "description": "Kembangkan konsep musik, lirik, aransemen, dan prompt produksi audio.",
      "skill": "ENZO AI CREATIVE LAB — Music Lab",
      "query": "Mulai Music Lab menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya sesuai workflow resmi.",
      "tutorialTitle": "Video tutorial Music Lab",
      "tutorialUrl": ""
    },
    'podcast': {
      "title": "Podcast Studio",
      "description": "Rancang format podcast, naskah episode, dialog, dan produksi suara.",
      "skill": "ENZO AI CREATIVE LAB — Podcast Studio",
      "query": "Mulai Podcast Studio menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya sesuai workflow resmi.",
      "tutorialTitle": "Video tutorial Podcast Studio",
      "tutorialUrl": ""
    },
    'vlog': {
      "title": "Vlog Studio",
      "description": "Susun konsep vlog, narasi, daftar shot, dan alur produksi video.",
      "skill": "ENZO AI CREATIVE LAB — Vlog Studio",
      "query": "Mulai Vlog Studio menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya sesuai workflow resmi.",
      "tutorialTitle": "Video tutorial Vlog Studio",
      "tutorialUrl": ""
    },
    'content': {
      "title": "Content Factory",
      "description": "Rancang konten media sosial, konsep kampanye, dan paket publikasi.",
      "skill": "ENZO AI CREATIVE LAB — Content Factory",
      "query": "Mulai Content Factory menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya sesuai workflow resmi.",
      "tutorialTitle": "Video tutorial Content Factory",
      "tutorialUrl": ""
    },
    'dreamcore': {
      "title": "Dreamscape Studio",
      "description": "Bangun dunia mimpi, konsep surealis, storyboard, dan prompt visual per shot.",
      "skill": "ENZO AI CREATIVE LAB — Dreamscape Studio",
      "query": "Mulai Dreamscape Studio menggunakan Skill ENZO AI CREATIVE LAB. Tampilkan menu utama dan pandu saya sesuai workflow resmi.",
      "tutorialTitle": "Video tutorial Dreamscape Studio",
      "tutorialUrl": ""
    }
  };
  const learningPaths = {
    'ai-foundation': {
      title:'Dasar AI & Prompt Engineering',
      intro:'AI generatif membantu mengolah instruksi menjadi teks, gambar, ide, atau rancangan. Hasil yang baik dimulai dari tujuan yang jelas dan konteks yang cukup.',
      lessons:[
        ['01 — Mengenal AI generatif',[
          'AI generatif menghasilkan keluaran baru berdasarkan pola yang dipelajari dari data. AI dapat membantu menyusun ide, merangkum, menulis, dan merancang prompt.',
          'AI bukan sumber kebenaran otomatis. Periksa fakta penting, nama, angka, hak penggunaan, serta kesesuaian hasil sebelum dipakai.'
        ]],
        ['02 — Struktur prompt yang jelas',[
          'Gunakan urutan: PERAN, TUJUAN, KONTEKS, INPUT, BATASAN, FORMAT OUTPUT.',
          'Sebutkan siapa atau apa yang dikerjakan, hasil yang diinginkan, target audiens, gaya, panjang, bahasa, dan hal yang harus dihindari.'
        ]],
        ['03 — Iterasi dan evaluasi',[
          'Jangan mengubah semua hal sekaligus. Beri umpan balik spesifik: bagian mana yang kurang, apa yang harus dipertahankan, dan perubahan apa yang diminta.',
          'Nilai hasil berdasarkan akurasi, relevansi, kelengkapan, konsistensi, dan apakah formatnya sesuai kebutuhan.'
        ]]
      ],
      practice:'Buat prompt untuk meminta AI menyusun 3 ide video promosi berdurasi 30 detik untuk sebuah produk lokal. Tentukan target penonton, gaya bahasa, pesan utama, dan format tabel.'
    },
    'character-dna': {
      title:'Character DNA & Visual Consistency',
      intro:'Character DNA adalah spesifikasi identitas visual karakter yang menjadi acuan berulang agar karakter tetap dikenali dari satu gambar atau adegan ke adegan berikutnya.',
      lessons:[
        ['01 — Permanent Character DNA',[
          'Catat ciri identitas yang relatif tetap: rentang usia karakter, bentuk wajah, warna kulit, mata, rambut, postur, dan ciri pembeda yang memang diperlukan.',
          'Gunakan deskripsi yang konkret dan konsisten. Hindari mengganti ciri inti hanya karena kebutuhan satu adegan.'
        ]],
        ['02 — Outfit DNA dan variasi adegan',[
          'Pisahkan identitas karakter dari pakaian. Outfit DNA menyimpan kostum yang dapat digunakan ulang.',
          'Ekspresi, pose, usia cerita, kondisi fisik, pencahayaan, dan lokasi merupakan variasi adegan; jangan menimpa Permanent Character DNA.'
        ]],
        ['03 — Referensi dan pemeriksaan konsistensi',[
          'Gunakan foto referensi yang diizinkan dan lembar karakter dari beberapa sudut bila tersedia.',
          'Periksa wajah, rambut, proporsi, warna, pakaian yang diminta, serta detail yang harus tetap. Catat penyimpangan untuk revisi.'
        ]]
      ],
      practice:'Pilih satu karakter. Tulis 5 ciri wajah/rambut yang permanen, 1 Outfit DNA, lalu buat variasi adegan dengan ekspresi berbeda tanpa mengubah identitasnya.'
    },
    'tools-skills': {
      title:'Tools & Instalasi Skill ENZO',
      intro:'Bagian ini membantu member menyiapkan lingkungan kerja. Ketersediaan fitur, nama menu, dan cara instalasi dapat berbeda menurut perangkat, paket akun, serta pembaruan layanan.',
      lessons:[
        ['01 — Siapkan lingkungan kerja',[
          'Gunakan akun ChatGPT yang dapat mengakses Skill atau fitur yang diperlukan. Pastikan aplikasi atau browser sudah diperbarui dan kamu masuk ke akun yang benar.',
          'Simpan file Skill dari sumber resmi ENZO. Jangan memasang file yang tidak dikenal atau membagikan kredensial akun.'
        ]],
        ['02 — Memilih dan menjalankan Skill',[
          'Dari percakapan ChatGPT, ketik karakter @ untuk membuka pemilih aplikasi atau Skill yang tersedia pada akun.',
          'Pilih Skill ENZO yang sesuai dengan pekerjaan, lalu ikuti instruksi dan tahapan workflow yang ditampilkan Skill tersebut.'
        ]],
        ['03 — Troubleshooting dasar',[
          'Jika Skill tidak muncul, periksa apakah Skill sudah tersedia/diaktifkan pada akun dan apakah kamu menggunakan akun yang tepat.',
          'Jika tombol dashboard hanya membuka ChatGPT, itu adalah perpindahan aplikasi; pemilihan dan eksekusi Skill berlangsung di ChatGPT.'
        ]]
      ],
      practice:'Buka ChatGPT, ketik @, lalu periksa apakah Skill ENZO yang sudah kamu pasang muncul. Pilih Skill yang sesuai dan mulai dengan brief sederhana.'
    },
    'production-workflow': {
      title:'Production Workflow',
      intro:'Workflow produksi membantu mengubah ide menjadi aset yang siap dipublikasikan. Setiap studio memiliki detail langkah sendiri, tetapi prinsip perencanaan dan pemeriksaan kualitasnya serupa.',
      lessons:[
        ['01 — Brief dan tujuan',[
          'Tentukan tujuan konten, audiens, platform, pesan utama, durasi, format, dan ajakan bertindak.',
          'Kumpulkan bahan yang relevan: deskripsi produk, referensi karakter, lokasi, batasan merek, dan contoh gaya.'
        ]],
        ['02 — Rencana kreatif dan produksi',[
          'Kembangkan konsep, naskah atau storyboard, karakter, lokasi, shot, serta kebutuhan gambar dan video.',
          'Pastikan kesinambungan cerita, karakter, produk, properti, dan suasana antaradegan.'
        ]],
        ['03 — QC dan publikasi',[
          'Periksa visual, audio, teks, ejaan, klaim produk, hak penggunaan aset, format rasio, dan durasi.',
          'Siapkan judul, deskripsi, tagar, thumbnail, serta jadwal publikasi sesuai platform.'
        ]]
      ],
      practice:'Buat brief satu halaman untuk video 30 detik: tujuan, audiens, pesan utama, konsep, urutan tiga adegan, kebutuhan aset, dan checklist QC.'
    }
  };
  function showLearningPath(key){
    const path=learningPaths[key];
    if(!path)return;
    const view=$('#learningLessonView'), grid=$('.inline-learning-grid'), content=$('#learningLessonContent');
    if(!view||!grid||!content)return;
    content.innerHTML='<div class="section-kicker">ENZO LEARNING CENTER / LESSON</div><h3>'+path.title+'</h3><p>'+path.intro+'</p>'+path.lessons.map(item=>'<section><h4>'+item[0]+'</h4><ul>'+item[1].map(line=>'<li>'+line+'</li>').join('')+'</ul></section>').join('')+'<div class="lesson-callout"><h4>LATIHAN PRAKTIK</h4><p>'+path.practice+'</p></div>';
    grid.hidden=true;
    view.hidden=false;
    view.scrollIntoView({behavior:'smooth',block:'start'});
  }
  document.querySelectorAll('[data-learning-path]').forEach(el=>el.addEventListener('click',()=>showLearningPath(el.dataset.learningPath)));
  $('#learningBackToPaths')?.addEventListener('click',()=>{
    $('#learningLessonView').hidden=true;
    $('.inline-learning-grid').hidden=false;
    $('.inline-learning-grid').scrollIntoView({behavior:'smooth',block:'start'});
  });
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
  document.querySelectorAll('#moduleGrid [data-open]').forEach(el=>el.addEventListener('click',e=>{
    e.preventDefault();
    const key=el.dataset.open, cfg=descriptions[key];
    if(!cfg||!window.enzoRequireModuleAccess)return;
    window.enzoRequireModuleAccess(key).then(ok=>{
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
      $('#launchStudioSkill').href='https://chatgpt.com/?q=%40';
      const command=$('#studioStartCommand');
      if(command)command.textContent=cfg.query;
      openPanel('studio');
    });
  }));
  document.querySelectorAll('[data-back-dashboard]').forEach(el=>el.addEventListener('click',hidePanels));
  $('#copyStudioStartCommand')?.addEventListener('click',async()=>{
    const command=$('#studioStartCommand')?.textContent;
    const status=$('#studioCommandStatus');
    if(!command)return;
    try{await navigator.clipboard.writeText(command);if(status)status.textContent='Perintah disalin.';}
    catch{if(status)status.textContent='Salin teks perintah secara manual.';}
  });
  $('#watchStudioTutorial')?.addEventListener('click',()=>{
    const url=$('#watchStudioTutorial').dataset.videoUrl;
    if(url)window.open(url,'_blank','noopener');
  });
  window.enzoShowDashboardModules=()=>{if(modules)modules.hidden=false;};
  window.enzoHideDashboardModules=()=>{if(modules)modules.hidden=true;};
})();
