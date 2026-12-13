/**
 * JM. Portfolio Interactive Controller
 * Hydrates content from `/api/portfolio`, handles theme toggling, scroll-spy,
 * project filtering, modals, resume preview, and `/api/contact` form submissions.
 */
(function () {
  let portfolioData = null;
  let activeFilter = 'all';

  const els = {
    header: document.getElementById('site-header'),
    themeToggle: document.getElementById('theme-toggle'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mobileNav: document.getElementById('mobile-nav'),
    openResumeBtn: document.getElementById('open-resume-modal'),
    resumeModal: document.getElementById('resume-modal'),
    resumeModalBody: document.getElementById('resume-modal-body'),
    resumeModalTitle: document.getElementById('resume-modal-title'),
    projectModal: document.getElementById('project-modal'),
    projectModalKicker: document.getElementById('project-modal-kicker'),
    projectModalTitle: document.getElementById('project-modal-title'),
    projectModalBody: document.getElementById('project-modal-body'),
    projectsGrid: document.getElementById('projects-grid'),
    projectFilters: document.getElementById('project-filters'),
    contactForm: document.getElementById('contact-form'),
    contactStatus: document.getElementById('contact-status'),
    contactSubmitBtn: document.getElementById('contact-submit-btn'),
    copyEmailBtn: document.getElementById('copy-email-btn'),
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ========================================================================
     Theme Toggle (Light Warm Paper <-> Obsidian Editorial Dark)
     ======================================================================== */
  function initTheme() {
    if (!els.themeToggle) return;
    els.themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('jm-theme', next);
    });
  }

  /* ========================================================================
     Measure --nav-right so the top-right dark close-up panel & tall bar
     always begin cleanly to the right of `05 CONTACT` (zero contrast overlap)
     ======================================================================== */
  function syncNavBoundary() {
    const nav = document.getElementById('main-nav');
    if (!nav || window.innerWidth <= 1120) return;
    const rect = nav.getBoundingClientRect();
    if (rect.width > 0) {
      document.documentElement.style.setProperty('--nav-right', `${Math.ceil(rect.right)}px`);
    }
  }

  /* ========================================================================
     Header Scroll State, Scroll-Spy & Mobile Drawer
     ======================================================================== */
  function initNavigation() {
    syncNavBoundary();
    window.addEventListener('resize', syncNavBoundary, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncNavBoundary);
    }
    const navLinks = Array.from(document.querySelectorAll('.main-nav .nav-link'));
    const sections = navLinks
      .map((link) => document.getElementById(link.dataset.section))
      .filter(Boolean);

    function onScroll() {
      if (els.header) {
        els.header.classList.toggle('is-scrolled', window.scrollY > 24);
      }

      const scrollPos = window.scrollY + window.innerHeight * 0.34;
      let currentId = 'home';
      for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.section === currentId);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (els.mobileMenuBtn && els.mobileNav) {
      els.mobileMenuBtn.addEventListener('click', () => {
        const isOpen = !els.mobileNav.hidden;
        els.mobileNav.hidden = isOpen;
        els.mobileMenuBtn.setAttribute('aria-expanded', String(!isOpen));
      });

      els.mobileNav.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          els.mobileNav.hidden = true;
          els.mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  /* ========================================================================
     Render Portfolio Sections from `/api/portfolio`
     ======================================================================== */
  function renderIdentity(data) {
    const id = data.identity;
    if (!id) return;

    const eyebrow = document.getElementById('hero-eyebrow');
    if (eyebrow) eyebrow.textContent = id.eyebrow || id.role;

    const cardFullName = document.getElementById('card-full-name');
    if (cardFullName) cardFullName.textContent = id.fullName.toUpperCase();

    const cardRole = document.getElementById('card-role');
    if (cardRole) cardRole.textContent = id.role.toUpperCase();

    const stamp = document.getElementById('hero-stamp-text');
    if (stamp) stamp.textContent = `${id.monogram}. / ${id.year}`;

    const footerYear = document.getElementById('footer-year');
    if (footerYear) footerYear.textContent = id.year;

    const bioEl = document.getElementById('hero-bio');
    if (bioEl && id.heroBio && id.shortName) {
      const safeBio = escapeHtml(id.heroBio);
      const safeName = escapeHtml(id.shortName);
      bioEl.innerHTML = safeBio.replace(
        safeName,
        `<span class="bio-highlight">${safeName}</span>`
      );
    }

    const avail = document.getElementById('availability-text');
    if (avail && id.availability) avail.textContent = id.availability;

    const emailLink = document.getElementById('contact-email-link');
    if (emailLink && id.email) {
      emailLink.textContent = id.email;
      emailLink.href = `mailto:${id.email}`;
    }

    const socialsWrap = document.getElementById('contact-socials');
    if (socialsWrap && Array.isArray(id.socials)) {
      socialsWrap.innerHTML = id.socials
        .map(
          (s) => `
          <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" class="social-row paper-sheet">
            <span class="social-row-label">${escapeHtml(s.label)}</span>
            <span class="social-row-handle">${escapeHtml(s.handle)} ↗</span>
          </a>
        `
        )
        .join('');
    }
  }

  function renderAbout(data) {
    const about = data.about;
    if (!about) return;

    const summaryEl = document.getElementById('about-summary');
    if (summaryEl) summaryEl.textContent = about.summary;

    const extEl = document.getElementById('about-extended');
    if (extEl) extEl.textContent = about.extended;

    const principlesEl = document.getElementById('about-principles');
    if (principlesEl && Array.isArray(about.principles)) {
      principlesEl.innerHTML = about.principles
        .map((p) => `<li>${escapeHtml(p)}</li>`)
        .join('');
    }

    const statsEl = document.getElementById('about-stats');
    if (statsEl && Array.isArray(about.stats)) {
      statsEl.innerHTML = about.stats
        .map(
          (st) => `
          <div class="stat-box">
            <span class="stat-value">${escapeHtml(st.value)}</span>
            <span class="stat-label">${escapeHtml(st.label)}</span>
          </div>
        `
        )
        .join('');
    }

    const timelineEl = document.getElementById('about-timeline');
    if (timelineEl) {
      const expItems = (data.experience || []).slice(0, 2).map((e) => ({
        period: e.period,
        title: e.role,
        org: `${e.organization} · ${e.location}`,
        summary: e.summary,
      }));
      const eduItems = (data.education || []).slice(0, 1).map((ed) => ({
        period: ed.period,
        title: ed.degree,
        org: `${ed.institution} · ${ed.location}`,
        summary: ed.details,
      }));
      timelineEl.innerHTML = [...expItems, ...eduItems]
        .map(
          (item) => `
          <article class="timeline-item">
            <span class="timeline-period">${escapeHtml(item.period)}</span>
            <h3 class="timeline-role">${escapeHtml(item.title)}</h3>
            <p class="timeline-org">${escapeHtml(item.org)}</p>
            <p class="timeline-summary">${escapeHtml(item.summary)}</p>
          </article>
        `
        )
        .join('');
    }
  }

  function renderProjects(filter = 'all') {
    if (!portfolioData || !els.projectsGrid) return;
    const allProjects = portfolioData.projects || [];
    const list =
      filter === 'all'
        ? allProjects
        : allProjects.filter((p) => p.category === filter);

    els.projectsGrid.innerHTML = list
      .map(
        (p) => `
        <article class="project-card paper-sheet" data-project-id="${escapeHtml(p.id)}">
          <div class="project-card-top">
            <span class="project-idx">/ ${escapeHtml(p.index)}</span>
            <span class="project-meta-tag">${escapeHtml(p.categoryLabel)} · ${escapeHtml(p.year)}</span>
          </div>
          <h3 class="project-title">${escapeHtml(p.title)}</h3>
          <p class="project-tagline">${escapeHtml(p.tagline)}</p>
          <p class="project-summary">${escapeHtml(p.summary)}</p>
          <p class="project-impact">${escapeHtml(p.impact)}</p>
          <div class="tag-row">
            ${(p.stack || []).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="project-card-actions">
            <button type="button" class="project-detail-btn" data-open-project="${escapeHtml(p.id)}">
              READ CASE STUDY →
            </button>
            <div class="project-ext-links">
              <a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">CODE ↗</a>
              <a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">LIVE ↗</a>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    els.projectsGrid.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.dataset.openProject));
    });
  }

  function renderSkills(data) {
    const discWrap = document.getElementById('discipline-cards');
    if (discWrap && Array.isArray(data.disciplines)) {
      discWrap.innerHTML = data.disciplines
        .map(
          (d) => `
          <div class="discipline-mini-card paper-sheet">
            <strong><span>${escapeHtml(d.index)} /</span>${escapeHtml(d.title)}</strong>
            <p>${escapeHtml(d.description)}</p>
          </div>
        `
        )
        .join('');
    }

    const matrixEl = document.getElementById('skills-matrix');
    if (matrixEl && Array.isArray(data.skills)) {
      matrixEl.innerHTML = data.skills
        .map(
          (group) => `
          <article class="skill-group-card paper-sheet">
            <div class="skill-group-head">
              <span class="skill-group-num">${escapeHtml(group.index)} /</span>
              <h3 class="skill-group-title">${escapeHtml(group.group)}</h3>
            </div>
            <div class="tag-row">
              ${(group.items || []).map((item) => `<span class="tech-tag">${escapeHtml(item)}</span>`).join('')}
            </div>
          </article>
        `
        )
        .join('');
    }
  }

  function renderResumeModal(data) {
    if (!els.resumeModalBody || !data) return;
    if (els.resumeModalTitle && data.identity) {
      els.resumeModalTitle.textContent = data.identity.fullName.toUpperCase();
    }

    const topSkills = (data.skills || [])
      .flatMap((g) => g.items.slice(0, 3))
      .slice(0, 12);

    els.resumeModalBody.innerHTML = `
      <div class="cv-mini-section">
        <h4>01 / Profile Summary</h4>
        <p>${escapeHtml(data.about?.summary || '')}</p>
      </div>
      <div class="cv-mini-section">
        <h4>02 / Core Stack</h4>
        <div class="tag-row">
          ${topSkills.map((s) => `<span class="tech-tag">${escapeHtml(s)}</span>`).join('')}
        </div>
      </div>
      <div class="cv-mini-section">
        <h4>03 / Experience Highlights</h4>
        <ul class="cv-mini-list">
          ${(data.experience || [])
            .map(
              (e) => `
              <li>
                <strong>${escapeHtml(e.role)}</strong> — ${escapeHtml(e.organization)}
                <em>(${escapeHtml(e.period)})</em>
              </li>
            `
            )
            .join('')}
        </ul>
      </div>
      <div class="cv-mini-section">
        <h4>04 / Education</h4>
        <ul class="cv-mini-list">
          ${(data.education || [])
            .map(
              (ed) => `
              <li>
                <strong>${escapeHtml(ed.degree)}</strong> — ${escapeHtml(ed.institution)}
                <em>(${escapeHtml(ed.period)})</em>
              </li>
            `
            )
            .join('')}
        </ul>
      </div>
    `;
  }

  /* ========================================================================
     Modals & Filters
     ======================================================================== */
  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    [els.resumeModal, els.projectModal].forEach((m) => {
      if (m) m.hidden = true;
    });
    document.body.style.overflow = '';
  }

  function openProjectModal(projectId) {
    if (!portfolioData || !els.projectModal) return;
    const project = (portfolioData.projects || []).find((p) => p.id === projectId);
    if (!project) return;

    els.projectModalKicker.textContent = `/ ${project.index} ${project.categoryLabel} · ${project.year}`;
    els.projectModalTitle.textContent = project.title;
    els.projectModalBody.innerHTML = `
      <p class="project-tagline">${escapeHtml(project.tagline)}</p>
      <p class="project-summary">${escapeHtml(project.summary)}</p>
      <p class="project-impact">${escapeHtml(project.impact)}</p>
      <div>
        <strong style="font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.12em;color:var(--accent);">KEY ENGINEERING HIGHLIGHTS</strong>
        <ul style="margin-top:10px;">
          ${(project.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
      </div>
      <div class="tag-row">
        ${(project.stack || []).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
      </div>
      <div class="modal-actions-bar" style="margin-bottom:0;padding-top:8px;">
        <a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary">LAUNCH LIVE DEMO ↗</a>
        <a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">VIEW SOURCE CODE ↗</a>
      </div>
    `;
    openModal(els.projectModal);
  }

  function initModalsAndFilters() {
    if (els.openResumeBtn) {
      els.openResumeBtn.addEventListener('click', () => openModal(els.resumeModal));
    }

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeAllModals);
    });

    [els.resumeModal, els.projectModal].forEach((backdrop) => {
      if (!backdrop) return;
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });

    if (els.projectFilters) {
      els.projectFilters.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.filter || 'all';
          els.projectFilters.querySelectorAll('.filter-btn').forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', String(active));
          });
          renderProjects(activeFilter);
        });
      });
    }
  }

  /* ========================================================================
     Contact Form & Copy Email
     ======================================================================== */
  function initContact() {
    if (els.copyEmailBtn) {
      els.copyEmailBtn.addEventListener('click', async () => {
        const email = portfolioData?.identity?.email || 'johnspencer.milano@example.com';
        try {
          await navigator.clipboard.writeText(email);
          els.copyEmailBtn.textContent = 'COPIED ✓';
          setTimeout(() => {
            els.copyEmailBtn.textContent = 'COPY';
          }, 1800);
        } catch {
          els.copyEmailBtn.textContent = 'SELECT EMAIL';
        }
      });
    }

    if (!els.contactForm) return;
    els.contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(els.contactForm);
      const payload = {
        name: String(fd.get('name') || '').trim(),
        email: String(fd.get('email') || '').trim(),
        subject: String(fd.get('subject') || '').trim() || 'Portfolio Inquiry',
        message: String(fd.get('message') || '').trim(),
      };

      if (payload.name.length < 2 || payload.message.length < 10) {
        els.contactStatus.textContent = 'Please provide your name and a message of at least 10 characters.';
        els.contactStatus.className = 'form-status is-error';
        return;
      }

      els.contactSubmitBtn.disabled = true;
      els.contactStatus.textContent = 'Sending message...';
      els.contactStatus.className = 'form-status';

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const body = await res.json();
        if (!res.ok) {
          throw new Error(body.detail || 'Could not send message. Please check your inputs.');
        }
        els.contactStatus.textContent = body.message || 'Message received!';
        els.contactStatus.className = 'form-status is-success';
        els.contactForm.reset();
      } catch (err) {
        els.contactStatus.textContent = err.message || 'Network error while sending message.';
        els.contactStatus.className = 'form-status is-error';
      } finally {
        els.contactSubmitBtn.disabled = false;
      }
    });
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  async function loadPortfolio() {
    try {
      const res = await fetch('/api/portfolio');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      portfolioData = await res.json();
      renderIdentity(portfolioData);
      renderAbout(portfolioData);
      renderProjects(activeFilter);
      renderSkills(portfolioData);
      renderResumeModal(portfolioData);
    } catch (err) {
      console.error('Failed to load /api/portfolio:', err);
    }
  }

  initTheme();
  initNavigation();
  initModalsAndFilters();
  initContact();
  loadPortfolio();
})();
