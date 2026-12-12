// SPU ICT Portfolio Main Application Logic
// Single-Page Web Portfolio for ICT Student, Sripatum University

document.addEventListener('DOMContentLoaded', async () => {
  // Application State
  const state = {
    lang: localStorage.getItem('spu_port_lang') || 'th',
    theme: localStorage.getItem('spu_port_theme') || 'dark',
    profile: null,
    education: INITIAL_DATA.education,
    skills: INITIAL_DATA.skills,
    experience: INITIAL_DATA.experience,
    projects: [],
    certifications: [],
    currentProjectFilter: 'All',
    targetCertForQuickPdf: null
  };

  // ----------------------------------------------------
  // 1. DATA INITIALIZATION & INDEXEDDB SYNC
  // ----------------------------------------------------
  async function loadInitialData() {
    // Load Profile
    const savedProfile = await dbStorage.get('profile_data');
    state.profile = savedProfile || INITIAL_DATA.profile;

    // Load Projects
    const savedProjects = await dbStorage.get('projects_data');
    state.projects = savedProjects || INITIAL_DATA.projects;

    // Load Certifications
    const savedCerts = await dbStorage.get('certs_data');
    state.certifications = savedCerts || INITIAL_DATA.certifications;

    // Pre-populate sample certificates with generated sample PDF if empty
    state.certifications.forEach((cert) => {
      if (!cert.pdfUrl) {
        const titleStr = typeof cert.title === 'object' ? (cert.title.en || cert.title.th) : cert.title;
        const issuerStr = typeof cert.issuer === 'object' ? (cert.issuer.en || cert.issuer.th) : cert.issuer;
        const recipientName = typeof state.profile.name === 'object' ? state.profile.name.en : state.profile.name;
        cert.pdfUrl = PortfolioStorage.generateSampleCertificatePDF(titleStr, issuerStr, recipientName, cert.issueDate);
      }
    });

    applyTheme(state.theme);
    renderAll();
    setupEventListeners();
    setupScrollSpy();
  }

  // ----------------------------------------------------
  // 2. THEME ENGINE (DARK / LIGHT)
  // ----------------------------------------------------
  function applyTheme(theme) {
    state.theme = theme;
    localStorage.setItem('spu_port_theme', theme);
    const htmlEl = document.documentElement;
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');
    const mobileThemeIcon = document.querySelector('#mobileThemeToggle i');

    if (theme === 'light') {
      htmlEl.classList.remove('dark');
      htmlEl.classList.add('light');
      if (themeIcon) themeIcon.className = 'fa-solid fa-sun';
      if (mobileThemeIcon) mobileThemeIcon.className = 'fa-solid fa-sun';
      if (themeText) themeText.textContent = state.lang === 'th' ? 'โหมดสว่าง' : 'Light Mode';
    } else {
      htmlEl.classList.remove('light');
      htmlEl.classList.add('dark');
      if (themeIcon) themeIcon.className = 'fa-solid fa-moon';
      if (mobileThemeIcon) mobileThemeIcon.className = 'fa-solid fa-moon';
      if (themeText) themeText.textContent = state.lang === 'th' ? 'โหมดมืด' : 'Dark Mode';
    }
  }

  function toggleTheme() {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    showToast(
      state.lang === 'th'
        ? `สลับไปยัง${nextTheme === 'dark' ? 'โหมดมืด' : 'โหมดสว่าง'}`
        : `Switched to ${nextTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}`,
      'info'
    );
  }

  // ----------------------------------------------------
  // 3. LANGUAGE SWITCHER [TH / EN]
  // ----------------------------------------------------
  function switchLanguage(lang) {
    state.lang = lang;
    localStorage.setItem('spu_port_lang', lang);

    // Update Language Button States
    const thBtn = document.getElementById('langThBtn');
    const enBtn = document.getElementById('langEnBtn');
    const mobileLangLabel = document.querySelector('.lang-label');

    if (thBtn && enBtn) {
      if (lang === 'th') {
        thBtn.className = 'px-3 py-1 text-xs font-bold rounded-lg transition-all bg-gradient-to-r from-brand-500 to-teal-500 text-slate-950 shadow';
        enBtn.className = 'px-3 py-1 text-xs font-semibold rounded-lg transition-all text-slate-400 light:text-slate-600 hover:text-white';
      } else {
        enBtn.className = 'px-3 py-1 text-xs font-bold rounded-lg transition-all bg-gradient-to-r from-brand-500 to-teal-500 text-slate-950 shadow';
        thBtn.className = 'px-3 py-1 text-xs font-semibold rounded-lg transition-all text-slate-400 light:text-slate-600 hover:text-white';
      }
    }
    if (mobileLangLabel) {
      mobileLangLabel.textContent = lang.toUpperCase();
    }

    // Apply Static UI Translations
    const t = INITIAL_DATA.translations[lang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (t[key]) {
        el.textContent = t[key];
      }
    });

    document.getElementById('pageTitle').textContent = t.siteTitle;

    // Re-render Dynamic Sections with translated contents
    renderProfile();
    renderEducation();
    renderExperience();
    renderProjects();
    renderCertifications();

    showToast(lang === 'th' ? 'เปลี่ยนภาษาเป็น: ภาษาไทย' : 'Switched language to: English', 'info');
  }

  function getI18nText(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] || obj['th'] || obj['en'] || '';
  }

  // ----------------------------------------------------
  // 4. TOAST NOTIFICATION ENGINE
  // ----------------------------------------------------
  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    const iconMap = {
      success: 'fa-circle-check text-teal-400',
      error: 'fa-circle-exclamation text-rose-400',
      info: 'fa-circle-info text-brand-400'
    };

    toast.className = 'pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl glass-card border border-brand-500/30 text-xs text-white shadow-xl shadow-black/40 transform translate-y-4 opacity-0 transition-all duration-300 max-w-sm';
    toast.innerHTML = `
      <i class="fa-solid ${iconMap[type] || iconMap.success} text-base shrink-0"></i>
      <span class="font-medium text-slate-100">${message}</span>
    `;

    container.appendChild(toast);

    // Animate in
    setTimeout(() => {
      toast.classList.remove('translate-y-4', 'opacity-0');
    }, 10);

    // Auto dismiss
    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-x-6');
      setTimeout(() => toast.remove(), 300);
    }, 3800);
  }

  // ----------------------------------------------------
  // 5. RENDER FUNCTIONS FOR ALL 6 SECTIONS
  // ----------------------------------------------------

  // Section 1: ข้อมูลส่วนตัว (Personal Details & Hero Section)
  function renderProfile() {
    const p = state.profile;
    if (!p) return;

    const name = getI18nText(p.name);
    const title = getI18nText(p.title);
    const faculty = getI18nText(p.faculty);
    const bio = getI18nText(p.bio);
    const location = getI18nText(p.location);

    // Sidebar
    document.getElementById('sidebarName').textContent = name;
    document.getElementById('sidebarAvatarImg').src = p.avatar;

    // Hero Section
    document.getElementById('heroName').textContent = name;
    document.getElementById('heroTitle').textContent = title;
    document.getElementById('heroFaculty').textContent = faculty;
    document.getElementById('heroBio').textContent = bio;
    document.getElementById('heroGpax').textContent = p.gpax;
    document.getElementById('heroEmail').textContent = p.email;
    document.getElementById('heroEmailLink').href = `mailto:${p.email}`;
    document.getElementById('heroPhone').textContent = p.phone;
    document.getElementById('heroPhoneLink').href = `tel:${p.phone}`;
    document.getElementById('heroLocation').textContent = location;
    document.getElementById('heroAvatarImg').src = p.avatar;
    document.getElementById('heroGithub').href = p.github;
    document.getElementById('heroLinkedin').href = p.linkedin;
    document.getElementById('heroContactBtn').href = `mailto:${p.email}`;
  }

  // Section 2: ประวัติการศึกษา (Education)
  function renderEducation() {
    const list = document.getElementById('educationList');
    if (!list) return;

    list.innerHTML = state.education.map((edu) => {
      const degree = getI18nText(edu.degree);
      const university = getI18nText(edu.university);
      const status = getI18nText(edu.status);
      const badge = getI18nText(edu.badge);
      const highlights = edu.highlights[state.lang] || edu.highlights['th'] || [];

      return `
        <div class="glass-card glass-card-hover rounded-3xl p-6 sm:p-8 border border-brand-500/20 relative overflow-hidden">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/15 border border-brand-500/30 text-brand-300 mb-2">
                <i class="fa-solid fa-graduation-cap text-brand-400"></i>
                <span>${badge} &bull; GPAX ${edu.gpax}</span>
              </div>
              <h3 class="text-xl sm:text-2xl font-bold text-white light:text-slate-900">${degree}</h3>
              <p class="text-sm text-brand-400 font-semibold mt-0.5">${university}</p>
            </div>
            <div class="text-right sm:text-right">
              <span class="inline-block px-3 py-1 rounded-xl text-xs font-bold bg-slate-900/90 light:bg-slate-200 border border-slate-700 light:border-slate-300 text-teal-400">
                ${edu.period}
              </span>
              <p class="text-[11px] text-slate-400 mt-1">${status}</p>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-800/80 light:border-slate-200 space-y-2.5">
            <h4 class="text-xs font-bold text-slate-300 light:text-slate-700 uppercase tracking-wider">
              ${state.lang === 'th' ? 'ผลงานดีเด่นและกิจกรรมเด่น' : 'Key Honors & Coursework'}
            </h4>
            <ul class="space-y-2 text-xs sm:text-sm text-slate-300 light:text-slate-600">
              ${highlights.map(h => `
                <li class="flex items-start gap-2.5">
                  <i class="fa-solid fa-circle-check text-brand-400 text-xs mt-1 shrink-0"></i>
                  <span>${h}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      `;
    }).join('');
  }

  // Section 3: ทักษะ (Skills - 4 Categories)
  function renderSkills() {
    const renderSkillItems = (items) => {
      return items.map(skill => `
        <div>
          <div class="flex justify-between items-center text-xs font-medium mb-1.5">
            <span class="text-slate-200 light:text-slate-800">${skill.name}</span>
            <span class="text-brand-400 font-bold">${skill.level}%</span>
          </div>
          <div class="w-full bg-slate-800/80 light:bg-slate-200 h-2 rounded-full overflow-hidden p-0.5">
            <div class="bg-gradient-to-r from-brand-500 to-teal-400 h-full rounded-full transition-all duration-1000" style="width: ${skill.level}%"></div>
          </div>
        </div>
      `).join('');
    };

    document.getElementById('skillGroupProgramming').innerHTML = renderSkillItems(state.skills.programming);
    document.getElementById('skillGroupFrontend').innerHTML = renderSkillItems(state.skills.frontend);
    document.getElementById('skillGroupBackend').innerHTML = renderSkillItems(state.skills.backend);
    document.getElementById('skillGroupTools').innerHTML = renderSkillItems(state.skills.tools);
  }

  // Section 4: ประสบการณ์ทำงาน (Work Experience Timeline)
  function renderExperience() {
    const container = document.getElementById('experienceTimeline');
    if (!container) return;

    container.innerHTML = state.experience.map((item, idx) => {
      const role = getI18nText(item.role);
      const company = getI18nText(item.company);
      const period = getI18nText(item.period);
      const type = getI18nText(item.type);
      const details = item.details[state.lang] || item.details['th'] || [];

      return `
        <div class="relative group">
          <!-- Timeline glowing dot -->
          <div class="absolute -left-[31px] sm:-left-[39px] top-1.5 w-4 h-4 rounded-full bg-brand-400 ring-4 ring-slate-950 timeline-dot"></div>

          <div class="glass-card glass-card-hover rounded-3xl p-6 sm:p-7 border border-brand-500/20">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-500/15 border border-brand-500/30 text-brand-300 mb-1">
                  ${type}
                </span>
                <h3 class="text-lg sm:text-xl font-bold text-white light:text-slate-900">${role}</h3>
                <p class="text-xs sm:text-sm text-brand-400 font-semibold">${company}</p>
              </div>
              <span class="inline-block px-3 py-1 rounded-xl text-xs font-semibold bg-slate-900/80 light:bg-slate-200 border border-slate-700 light:border-slate-300 text-slate-300 light:text-slate-700 shrink-0 self-start sm:self-auto">
                <i class="fa-regular fa-calendar-days mr-1.5 text-brand-400"></i>${period}
              </span>
            </div>

            <ul class="space-y-2 mt-4 text-xs sm:text-sm text-slate-300 light:text-slate-600 border-t border-slate-800/80 light:border-slate-200 pt-3">
              ${details.map(d => `
                <li class="flex items-start gap-2.5">
                  <i class="fa-solid fa-angle-right text-brand-400 text-xs mt-1 shrink-0"></i>
                  <span>${d}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </div>
      `;
    }).join('');
  }

  // Section 5: ผลงานของฉัน (My Projects - Dynamic Grid & CRUD)
  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;

    const filtered = state.currentProjectFilter === 'All'
      ? state.projects
      : state.projects.filter(p => p.category === state.currentProjectFilter);

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full text-center py-12 glass-card rounded-3xl p-8 border border-brand-500/20">
          <i class="fa-solid fa-folder-open text-4xl text-slate-600 mb-3"></i>
          <p class="text-sm text-slate-400">${state.lang === 'th' ? 'ไม่พบโครงงานในหมวดหมู่นี้' : 'No projects found in this category'}</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map((proj) => {
      const title = getI18nText(proj.title);
      const desc = getI18nText(proj.description);

      return `
        <div class="glass-card glass-card-hover rounded-3xl overflow-hidden border border-brand-500/20 flex flex-col group" data-project-id="${proj.id}">
          
          <!-- Project Cover Image with Hover Change Tool -->
          <div class="relative h-48 overflow-hidden bg-slate-900">
            <img src="${proj.image}" alt="${title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" onerror="this.src='https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80'">
            
            <!-- Category Badge -->
            <span class="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-slate-950/80 backdrop-blur-md text-brand-300 border border-brand-500/30">
              ${proj.category}
            </span>

            <!-- Quick Change Image Button -->
            <button class="btn-change-proj-img absolute bottom-3 right-3 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-slate-950/80 backdrop-blur-md text-brand-300 border border-brand-500/30 hover:bg-brand-500 hover:text-slate-950 transition flex items-center gap-1.5" data-id="${proj.id}">
              <i class="fa-solid fa-camera"></i>
              <span data-i18n="btnChangeImage">${state.lang === 'th' ? 'ใส่/เปลี่ยนรูปภาพ' : 'Upload Image'}</span>
            </button>
          </div>

          <!-- Project Details -->
          <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div>
              <h3 class="text-lg font-bold text-white light:text-slate-900 group-hover:text-brand-400 transition leading-snug">
                ${title}
              </h3>
              <p class="text-xs text-slate-300 light:text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                ${desc}
              </p>
            </div>

            <!-- Tech Tags -->
            <div class="flex flex-wrap gap-1.5">
              ${(proj.tags || []).map(t => `
                <span class="px-2 py-0.5 rounded-lg text-[10px] font-medium bg-brand-500/10 text-brand-300 border border-brand-500/20">
                  ${t}
                </span>
              `).join('')}
            </div>

            <!-- Action Controls: Demo, GitHub & CRUD -->
            <div class="pt-4 border-t border-slate-800/80 light:border-slate-200 flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                ${proj.demoUrl ? `
                  <a href="${proj.demoUrl}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-brand-500/20 hover:bg-brand-500 hover:text-slate-950 text-brand-300 border border-brand-500/30 transition flex items-center gap-1">
                    <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                    <span>Demo</span>
                  </a>
                ` : ''}
                ${proj.githubUrl ? `
                  <a href="${proj.githubUrl}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 light:bg-slate-200 light:hover:bg-slate-300 text-slate-300 light:text-slate-800 transition flex items-center gap-1">
                    <i class="fa-brands fa-github text-[11px]"></i>
                    <span>GitHub</span>
                  </a>
                ` : ''}
              </div>

              <!-- CRUD: Edit & Delete -->
              <div class="flex items-center gap-1">
                <button class="btn-edit-proj p-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition" data-id="${proj.id}" title="แก้ไขผลงาน">
                  <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button class="btn-delete-proj p-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition" data-id="${proj.id}" title="ลบผลงาน">
                  <i class="fa-regular fa-trash-can"></i>
                </button>
              </div>
            </div>

          </div>
        </div>
      `;
    }).join('');

    // Attach CRUD Event Listeners to newly rendered project cards
    grid.querySelectorAll('.btn-edit-proj').forEach(btn => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.id));
    });
    grid.querySelectorAll('.btn-delete-proj').forEach(btn => {
      btn.addEventListener('click', () => deleteProject(btn.dataset.id));
    });
    grid.querySelectorAll('.btn-change-proj-img').forEach(btn => {
      btn.addEventListener('click', () => quickUploadProjectImage(btn.dataset.id));
    });
  }

  // Section 6: การฝึกอบรม (Training & Certifications - PDF Attachment CRUD)
  function renderCertifications() {
    const grid = document.getElementById('certsGrid');
    if (!grid) return;

    if (state.certifications.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full text-center py-12 glass-card rounded-3xl p-8 border border-brand-500/20">
          <i class="fa-solid fa-award text-4xl text-slate-600 mb-3"></i>
          <p class="text-sm text-slate-400">${state.lang === 'th' ? 'ยังไม่มีรายการใบรับรอง' : 'No certificates available'}</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = state.certifications.map((cert) => {
      const title = getI18nText(cert.title);
      const issuer = getI18nText(cert.issuer);

      return `
        <div class="glass-card glass-card-hover rounded-3xl p-6 border border-brand-500/20 flex flex-col justify-between relative group" data-cert-id="${cert.id}">
          
          <div>
            <!-- Header Icon & Year -->
            <div class="flex items-center justify-between mb-4">
              <div class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-500/20 to-teal-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center text-xl shadow">
                <i class="fa-solid fa-award"></i>
              </div>
              <span class="px-3 py-1 rounded-xl text-xs font-bold bg-slate-900/80 light:bg-slate-200 border border-slate-700 light:border-slate-300 text-teal-400">
                ${cert.issueDate}
              </span>
            </div>

            <h3 class="text-base sm:text-lg font-bold text-white light:text-slate-900 leading-snug">
              ${title}
            </h3>
            <p class="text-xs sm:text-sm text-brand-400 font-semibold mt-1">
              ${issuer}
            </p>

            ${cert.credentialId ? `
              <p class="text-[11px] text-slate-400 mt-2 font-mono flex items-center gap-1.5">
                <i class="fa-solid fa-fingerprint text-brand-400"></i>
                <span>ID: ${cert.credentialId}</span>
              </p>
            ` : ''}

            <!-- Verified Skills Badges -->
            ${(cert.skills && cert.skills.length > 0) ? `
              <div class="flex flex-wrap gap-1.5 mt-3">
                ${cert.skills.map(s => `
                  <span class="px-2 py-0.5 rounded-lg text-[10px] bg-slate-800/80 light:bg-slate-200 text-slate-300 light:text-slate-700">
                    ${s}
                  </span>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <!-- Bottom Action Buttons: [📄 เปิดดู PDF], [📎 แนบไฟล์ PDF], [✏️], [🗑️] -->
          <div class="pt-5 mt-5 border-t border-slate-800/80 light:border-slate-200 flex flex-wrap items-center justify-between gap-2">
            
            <div class="flex items-center gap-2">
              <!-- View PDF Button -->
              <button class="btn-view-pdf px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-brand-500 to-teal-400 text-slate-950 shadow-md hover:scale-105 transition flex items-center gap-1.5" data-id="${cert.id}">
                <i class="fa-solid fa-file-pdf"></i>
                <span data-i18n="btnViewPdf">${state.lang === 'th' ? 'เปิดดู PDF' : 'View PDF'}</span>
              </button>

              <!-- Quick Attach PDF Button -->
              <button class="btn-attach-pdf px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 light:bg-slate-200 hover:bg-brand-500/20 text-brand-300 border border-brand-500/30 transition flex items-center gap-1.5" data-id="${cert.id}" title="แนบไฟล์ PDF จากเครื่อง">
                <i class="fa-solid fa-paperclip"></i>
                <span data-i18n="btnAttachPdf">${state.lang === 'th' ? 'แนบไฟล์ PDF' : 'Attach PDF'}</span>
              </button>
            </div>

            <!-- Edit & Delete CRUD Buttons -->
            <div class="flex items-center gap-1">
              <button class="btn-edit-cert p-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition" data-id="${cert.id}" title="แก้ไขใบรับรอง">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button class="btn-delete-cert p-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition" data-id="${cert.id}" title="ลบใบรับรอง">
                <i class="fa-regular fa-trash-can"></i>
              </button>
            </div>

          </div>

        </div>
      `;
    }).join('');

    // Attach event listeners
    grid.querySelectorAll('.btn-view-pdf').forEach(btn => {
      btn.addEventListener('click', () => viewCertificatePDF(btn.dataset.id));
    });
    grid.querySelectorAll('.btn-attach-pdf').forEach(btn => {
      btn.addEventListener('click', () => triggerQuickPdfUpload(btn.dataset.id));
    });
    grid.querySelectorAll('.btn-edit-cert').forEach(btn => {
      btn.addEventListener('click', () => openCertModal(btn.dataset.id));
    });
    grid.querySelectorAll('.btn-delete-cert').forEach(btn => {
      btn.addEventListener('click', () => deleteCertificate(btn.dataset.id));
    });
  }

  function renderAll() {
    renderProfile();
    renderEducation();
    renderSkills();
    renderExperience();
    renderProjects();
    renderCertifications();
  }

  // ----------------------------------------------------
  // 6. EVENT LISTENERS SETUP
  // ----------------------------------------------------
  function setupEventListeners() {
    // Theme toggle buttons
    const btnThemeToggle = document.getElementById('btnThemeToggle');
    if (btnThemeToggle) btnThemeToggle.addEventListener('click', toggleTheme);
    const mobileThemeToggle = document.getElementById('mobileThemeToggle');
    if (mobileThemeToggle) mobileThemeToggle.addEventListener('click', toggleTheme);

    // Language toggle buttons
    const langThBtn = document.getElementById('langThBtn');
    const langEnBtn = document.getElementById('langEnBtn');
    const mobileLangToggle = document.getElementById('mobileLangToggle');
    if (langThBtn) langThBtn.addEventListener('click', () => switchLanguage('th'));
    if (langEnBtn) langEnBtn.addEventListener('click', () => switchLanguage('en'));
    if (mobileLangToggle) {
      mobileLangToggle.addEventListener('click', () => {
        switchLanguage(state.lang === 'th' ? 'en' : 'th');
      });
    }

    // Profile photo upload
    const profilePhotoInput = document.getElementById('profilePhotoInput');
    if (profilePhotoInput) {
      profilePhotoInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
          try {
            const dataUrl = await PortfolioStorage.readFileAsDataURL(file);
            state.profile.avatar = dataUrl;
            await dbStorage.set('profile_data', state.profile);
            renderProfile();
            showToast(INITIAL_DATA.translations[state.lang].toastImageSuccess, 'success');
          } catch (err) {
            console.error(err);
            showToast(INITIAL_DATA.translations[state.lang].toastError, 'error');
          }
        }
      });
    }

    // Mobile Sidebar Drawer Toggle
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const closeSidebarBtn = document.getElementById('closeSidebarBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    function openSidebar() {
      sidebar.classList.remove('-translate-x-full');
      sidebarOverlay.classList.remove('hidden');
    }
    function closeSidebar() {
      sidebar.classList.add('-translate-x-full');
      sidebarOverlay.classList.add('hidden');
    }

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openSidebar);
    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSidebar);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

    // Close mobile sidebar on link click
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth < 1024) closeSidebar();
      });
    });

    // Project Category Filtering
    document.querySelectorAll('.project-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.project-filter-btn').forEach(b => {
          b.className = 'project-filter-btn px-4 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 light:bg-slate-200 border border-brand-500/20 text-slate-300 light:text-slate-700 hover:text-brand-400 transition';
        });
        btn.className = 'project-filter-btn px-4 py-1.5 rounded-xl text-xs font-semibold bg-brand-500 text-slate-950 shadow-md transition';
        state.currentProjectFilter = btn.dataset.filter;
        renderProjects();
      });
    });

    // Project Modal Open / Close
    const btnOpenAddProjectModal = document.getElementById('btnOpenAddProjectModal');
    const btnCloseProjectModal = document.getElementById('btnCloseProjectModal');
    const btnCancelProjectModal = document.getElementById('btnCancelProjectModal');
    const projectModal = document.getElementById('projectModal');

    if (btnOpenAddProjectModal) btnOpenAddProjectModal.addEventListener('click', () => openProjectModal());
    if (btnCloseProjectModal) btnCloseProjectModal.addEventListener('click', closeProjectModal);
    if (btnCancelProjectModal) btnCancelProjectModal.addEventListener('click', closeProjectModal);

    // Project Form Submit
    const projectForm = document.getElementById('projectForm');
    if (projectForm) projectForm.addEventListener('submit', handleProjectFormSubmit);

    // Project Image File change preview in modal
    const projImageFile = document.getElementById('projImageFile');
    if (projImageFile) {
      projImageFile.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
          const dataUrl = await PortfolioStorage.readFileAsDataURL(file);
          const previewImg = document.getElementById('projImagePreview');
          const previewContainer = document.getElementById('projImagePreviewContainer');
          previewImg.src = dataUrl;
          previewContainer.classList.remove('hidden');
        }
      });
    }

    // Certificate Modal Open / Close
    const btnOpenAddCertModal = document.getElementById('btnOpenAddCertModal');
    const btnCloseCertModal = document.getElementById('btnCloseCertModal');
    const btnCancelCertModal = document.getElementById('btnCancelCertModal');

    if (btnOpenAddCertModal) btnOpenAddCertModal.addEventListener('click', () => openCertModal());
    if (btnCloseCertModal) btnCloseCertModal.addEventListener('click', closeCertModal);
    if (btnCancelCertModal) btnCancelCertModal.addEventListener('click', closeCertModal);

    // Certificate Form Submit
    const certForm = document.getElementById('certForm');
    if (certForm) certForm.addEventListener('submit', handleCertFormSubmit);

    // Quick PDF Uploader for cards
    const quickPdfUploader = document.getElementById('quickPdfUploader');
    if (quickPdfUploader) {
      quickPdfUploader.addEventListener('change', handleQuickPdfFileSelected);
    }

    // PDF Viewer Modal Close
    const btnClosePdfViewer = document.getElementById('btnClosePdfViewer');
    if (btnClosePdfViewer) {
      btnClosePdfViewer.addEventListener('click', () => {
        document.getElementById('pdfViewerModal').classList.add('hidden');
      });
    }
  }

  // ----------------------------------------------------
  // 7. PROJECTS CRUD OPERATIONS
  // ----------------------------------------------------
  function openProjectModal(projectId = null) {
    const modal = document.getElementById('projectModal');
    const form = document.getElementById('projectForm');
    const titleEl = document.getElementById('projectModalTitle');
    const t = INITIAL_DATA.translations[state.lang];

    form.reset();
    document.getElementById('projImagePreviewContainer').classList.add('hidden');

    if (projectId) {
      const proj = state.projects.find(p => p.id === projectId);
      if (!proj) return;

      titleEl.innerHTML = `<i class="fa-solid fa-pen-to-square text-brand-400"></i> <span>${t.modalProjectTitleEdit}</span>`;
      document.getElementById('projId').value = proj.id;
      document.getElementById('projTitle').value = typeof proj.title === 'object' ? (proj.title.th || proj.title.en) : proj.title;
      document.getElementById('projCategory').value = proj.category;
      document.getElementById('projTags').value = (proj.tags || []).join(', ');
      document.getElementById('projDesc').value = typeof proj.description === 'object' ? (proj.description.th || proj.description.en) : proj.description;
      document.getElementById('projDemo').value = proj.demoUrl || '';
      document.getElementById('projGithub').value = proj.githubUrl || '';

      if (proj.image) {
        const previewImg = document.getElementById('projImagePreview');
        const previewContainer = document.getElementById('projImagePreviewContainer');
        previewImg.src = proj.image;
        previewContainer.classList.remove('hidden');
      }
    } else {
      titleEl.innerHTML = `<i class="fa-solid fa-cubes text-brand-400"></i> <span>${t.modalProjectTitleAdd}</span>`;
      document.getElementById('projId').value = '';
    }

    modal.classList.remove('hidden');
  }

  function closeProjectModal() {
    document.getElementById('projectModal').classList.add('hidden');
  }

  async function handleProjectFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('projId').value;
    const titleVal = document.getElementById('projTitle').value.trim();
    const category = document.getElementById('projCategory').value;
    const tagsVal = document.getElementById('projTags').value.split(',').map(s => s.trim()).filter(Boolean);
    const descVal = document.getElementById('projDesc').value.trim();
    const demoUrl = document.getElementById('projDemo').value.trim();
    const githubUrl = document.getElementById('projGithub').value.trim();
    const fileInput = document.getElementById('projImageFile');

    let imageUri = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80';

    if (id) {
      const existing = state.projects.find(p => p.id === id);
      if (existing) imageUri = existing.image;
    }

    if (fileInput.files && fileInput.files[0]) {
      imageUri = await PortfolioStorage.readFileAsDataURL(fileInput.files[0]);
    }

    if (id) {
      // Update
      const index = state.projects.findIndex(p => p.id === id);
      if (index !== -1) {
        state.projects[index] = {
          ...state.projects[index],
          title: { th: titleVal, en: titleVal },
          category,
          tags: tagsVal,
          description: { th: descVal, en: descVal },
          demoUrl,
          githubUrl,
          image: imageUri
        };
      }
    } else {
      // Create
      const newProj = {
        id: `proj-${Date.now()}`,
        title: { th: titleVal, en: titleVal },
        category,
        tags: tagsVal,
        description: { th: descVal, en: descVal },
        demoUrl,
        githubUrl,
        image: imageUri
      };
      state.projects.unshift(newProj);
    }

    await dbStorage.set('projects_data', state.projects);
    renderProjects();
    closeProjectModal();
    showToast(INITIAL_DATA.translations[state.lang].toastSaveSuccess, 'success');
  }

  async function deleteProject(projectId) {
    const t = INITIAL_DATA.translations[state.lang];
    if (confirm(t.confirmDeleteProject)) {
      state.projects = state.projects.filter(p => p.id !== projectId);
      await dbStorage.set('projects_data', state.projects);
      renderProjects();
      showToast(t.toastDeleteSuccess, 'success');
    }
  }

  function quickUploadProjectImage(projectId) {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        const dataUrl = await PortfolioStorage.readFileAsDataURL(file);
        const proj = state.projects.find(p => p.id === projectId);
        if (proj) {
          proj.image = dataUrl;
          await dbStorage.set('projects_data', state.projects);
          renderProjects();
          showToast(INITIAL_DATA.translations[state.lang].toastImageSuccess, 'success');
        }
      }
    };
    fileInput.click();
  }

  // ----------------------------------------------------
  // 8. CERTIFICATES CRUD & PDF ATTACHMENT
  // ----------------------------------------------------
  function openCertModal(certId = null) {
    const modal = document.getElementById('certModal');
    const form = document.getElementById('certForm');
    const titleEl = document.getElementById('certModalTitle');
    const statusText = document.getElementById('certPdfStatusText');
    const t = INITIAL_DATA.translations[state.lang];

    form.reset();
    statusText.classList.add('hidden');

    if (certId) {
      const cert = state.certifications.find(c => c.id === certId);
      if (!cert) return;

      titleEl.innerHTML = `<i class="fa-solid fa-pen-to-square text-brand-400"></i> <span>${t.modalCertTitleEdit}</span>`;
      document.getElementById('certId').value = cert.id;
      document.getElementById('certTitle').value = typeof cert.title === 'object' ? (cert.title.th || cert.title.en) : cert.title;
      document.getElementById('certIssuer').value = typeof cert.issuer === 'object' ? (cert.issuer.th || cert.issuer.en) : cert.issuer;
      document.getElementById('certDate').value = cert.issueDate;
      document.getElementById('certCredId').value = cert.credentialId || '';

      if (cert.pdfUrl) {
        statusText.classList.remove('hidden');
      }
    } else {
      titleEl.innerHTML = `<i class="fa-solid fa-award text-brand-400"></i> <span>${t.modalCertTitleAdd}</span>`;
      document.getElementById('certId').value = '';
    }

    modal.classList.remove('hidden');
  }

  function closeCertModal() {
    document.getElementById('certModal').classList.add('hidden');
  }

  async function handleCertFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('certId').value;
    const titleVal = document.getElementById('certTitle').value.trim();
    const issuerVal = document.getElementById('certIssuer').value.trim();
    const dateVal = document.getElementById('certDate').value.trim();
    const credIdVal = document.getElementById('certCredId').value.trim();
    const fileInput = document.getElementById('certPdfFile');

    let pdfUri = '';

    if (id) {
      const existing = state.certifications.find(c => c.id === id);
      if (existing) pdfUri = existing.pdfUrl;
    }

    if (fileInput.files && fileInput.files[0]) {
      pdfUri = await PortfolioStorage.readFileAsDataURL(fileInput.files[0]);
    } else if (!pdfUri) {
      // Generate sample verifiable digital certificate
      const recipientName = typeof state.profile.name === 'object' ? state.profile.name.en : state.profile.name;
      pdfUri = PortfolioStorage.generateSampleCertificatePDF(titleVal, issuerVal, recipientName, dateVal);
    }

    if (id) {
      // Update
      const index = state.certifications.findIndex(c => c.id === id);
      if (index !== -1) {
        state.certifications[index] = {
          ...state.certifications[index],
          title: { th: titleVal, en: titleVal },
          issuer: { th: issuerVal, en: issuerVal },
          issueDate: dateVal,
          credentialId: credIdVal,
          pdfUrl: pdfUri
        };
      }
    } else {
      // Create
      const newCert = {
        id: `cert-${Date.now()}`,
        title: { th: titleVal, en: titleVal },
        issuer: { th: issuerVal, en: issuerVal },
        issueDate: dateVal,
        credentialId: credIdVal,
        pdfUrl: pdfUri,
        skills: ["Verified Credential"]
      };
      state.certifications.unshift(newCert);
    }

    await dbStorage.set('certs_data', state.certifications);
    renderCertifications();
    closeCertModal();
    showToast(INITIAL_DATA.translations[state.lang].toastSaveSuccess, 'success');
  }

  async function deleteCertificate(certId) {
    const t = INITIAL_DATA.translations[state.lang];
    if (confirm(t.confirmDeleteCert)) {
      state.certifications = state.certifications.filter(c => c.id !== certId);
      await dbStorage.set('certs_data', state.certifications);
      renderCertifications();
      showToast(t.toastDeleteSuccess, 'success');
    }
  }

  // Quick PDF attachment directly from certificate card
  function triggerQuickPdfUpload(certId) {
    state.targetCertForQuickPdf = certId;
    const input = document.getElementById('quickPdfUploader');
    input.value = '';
    input.click();
  }

  async function handleQuickPdfFileSelected(e) {
    const file = e.target.files[0];
    if (!file || !state.targetCertForQuickPdf) return;

    try {
      const dataUrl = await PortfolioStorage.readFileAsDataURL(file);
      const cert = state.certifications.find(c => c.id === state.targetCertForQuickPdf);
      if (cert) {
        cert.pdfUrl = dataUrl;
        await dbStorage.set('certs_data', state.certifications);
        renderCertifications();
        showToast(INITIAL_DATA.translations[state.lang].toastPdfSuccess, 'success');
      }
    } catch (err) {
      console.error(err);
      showToast(INITIAL_DATA.translations[state.lang].toastError, 'error');
    }
  }

  // View PDF in Modal / New Tab
  function viewCertificatePDF(certId) {
    const cert = state.certifications.find(c => c.id === certId);
    if (!cert) return;

    let pdfUri = cert.pdfUrl;
    if (!pdfUri) {
      const titleStr = typeof cert.title === 'object' ? (cert.title.en || cert.title.th) : cert.title;
      const issuerStr = typeof cert.issuer === 'object' ? (cert.issuer.en || cert.issuer.th) : cert.issuer;
      const recipientName = typeof state.profile.name === 'object' ? state.profile.name.en : state.profile.name;
      pdfUri = PortfolioStorage.generateSampleCertificatePDF(titleStr, issuerStr, recipientName, cert.issueDate);
      cert.pdfUrl = pdfUri;
    }

    const modal = document.getElementById('pdfViewerModal');
    const iframe = document.getElementById('pdfIframe');
    const docTitle = document.getElementById('pdfViewerDocTitle');
    const newTabBtn = document.getElementById('pdfOpenNewTabBtn');

    docTitle.textContent = getI18nText(cert.title);
    iframe.src = pdfUri;
    newTabBtn.href = pdfUri;

    modal.classList.remove('hidden');
  }

  // ----------------------------------------------------
  // 9. SCROLL-SPY ACTIVE NAVIGATION
  // ----------------------------------------------------
  function setupScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
      let currentSectionId = '';
      const scrollPosition = window.scrollY + 200;

      sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollPosition >= top && scrollPosition < top + height) {
          currentSectionId = section.getAttribute('id');
        }
      });

      if (currentSectionId) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${currentSectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  // Start the Application
  await loadInitialData();
});
