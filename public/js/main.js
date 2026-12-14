/**
 * JM. Portfolio Interactive Controller
 * Loads data statically from `/data/portfolio.json` (Vercel CDN, zero 404 risk)
 * with fallback to `/api/portfolio`, renders the Editorial Split Stage Projects
 * Showcase (large static screenshot + Niche + How It Works + Live Link + bottom
 * selector strip), theme toggle, modals, email copy, and `/api/contact`.
 */
(function () {
  let portfolioData = null;
  let activeFilter = 'all';
  let filteredProjects = [];
  let activeProjectIdx = 0;

  const els = {
    themeToggle: document.getElementById('theme-toggle'),
    openResumeBtn: document.getElementById('open-resume-modal'),
    resumeModal: document.getElementById('resume-modal'),
    resumeModalBody: document.getElementById('resume-modal-body'),
    resumeModalTitle: document.getElementById('resume-modal-title'),
    projectModal: document.getElementById('project-modal'),
    projectModalKicker: document.getElementById('project-modal-kicker'),
    projectModalTitle: document.getElementById('project-modal-title'),
    projectModalBody: document.getElementById('project-modal-body'),
    projectStage: document.getElementById('project-stage'),
    projectStrip: document.getElementById('project-strip'),
    projectFilters: document.getElementById('project-filters'),
    deckPrev: document.getElementById('deck-prev'),
    deckNext: document.getElementById('deck-next'),
    deckCounter: document.getElementById('deck-counter'),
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

  function hostBadgeClass(host) {
    const h = String(host || '').toLowerCase();
    if (h.includes('hostinger')) return 'is-hostinger';
    if (h.includes('vercel')) return 'is-vercel';
    if (h.includes('github')) return 'is-github-pages';
    return '';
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
     Hydrate Identity, About, Experience/CV, Skills & Menu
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

    const footerYear = document.getElementById('footer-year');
    if (footerYear) footerYear.textContent = id.year;

    const menuYear = document.getElementById('menu-year');
    if (menuYear) menuYear.textContent = `${id.monogram}. / ${id.year}`;

    const bioEl = document.getElementById('hero-bio');
    if (bioEl && id.heroBio && id.shortName) {
      const safeBio = escapeHtml(id.heroBio);
      const safeName = escapeHtml(id.shortName);
      bioEl.innerHTML = safeBio.replace(safeName, `<span class="bio-highlight">${safeName}</span>`);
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

    const menuMeta = document.getElementById('menu-meta-links');
    if (menuMeta && Array.isArray(id.socials)) {
      menuMeta.innerHTML = [
        `<a href="mailto:${escapeHtml(id.email)}">${escapeHtml(id.email)}</a>`,
        ...id.socials.map(
          (s) =>
            `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} — ${escapeHtml(s.handle)} ↗</a>`
        ),
      ].join('');
    }
  }

  function renderAboutAndExperience(data) {
    const about = data.about;
    if (about) {
      const summaryEl = document.getElementById('about-summary');
      if (summaryEl) summaryEl.textContent = about.summary;

      const extEl = document.getElementById('about-extended');
      if (extEl) extEl.textContent = about.extended;

      const principlesEl = document.getElementById('about-principles');
      if (principlesEl && Array.isArray(about.principles)) {
        principlesEl.innerHTML = about.principles.map((p) => `<li>${escapeHtml(p)}</li>`).join('');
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
    }

    const discHtml = (data.disciplines || [])
      .map(
        (d) => `
        <div class="discipline-mini-card paper-sheet">
          <strong><span>${escapeHtml(d.index)} /</span>${escapeHtml(d.title)}</strong>
          <p>${escapeHtml(d.description)}</p>
        </div>
      `
      )
      .join('');

    const aboutDisc = document.getElementById('about-disciplines');
    if (aboutDisc) aboutDisc.innerHTML = discHtml;

    const skillsDisc = document.getElementById('discipline-cards');
    if (skillsDisc) skillsDisc.innerHTML = discHtml;

    const expTimeline = document.getElementById('exp-timeline');
    if (expTimeline) {
      expTimeline.innerHTML = (data.experience || [])
        .map(
          (e) => `
          <article class="timeline-item">
            <span class="timeline-period">${escapeHtml(e.period)}</span>
            <h3 class="timeline-role">${escapeHtml(e.role)}</h3>
            <p class="timeline-org">${escapeHtml(e.organization)} · ${escapeHtml(e.location)}</p>
            <p class="timeline-summary">${escapeHtml(e.summary)}</p>
          </article>
        `
        )
        .join('');
    }

    const expEdu = document.getElementById('exp-education');
    if (expEdu) {
      expEdu.innerHTML = (data.education || [])
        .map(
          (ed) => `
          <article class="timeline-item">
            <span class="timeline-period">${escapeHtml(ed.period)}</span>
            <h3 class="timeline-role">${escapeHtml(ed.degree)}</h3>
            <p class="timeline-org">${escapeHtml(ed.institution)} · ${escapeHtml(ed.location)}</p>
          </article>
        `
        )
        .join('');
    }

    const expCerts = document.getElementById('exp-certifications');
    if (expCerts) {
      expCerts.innerHTML = (data.certifications || [])
        .map(
          (c) => `
          <div class="cert-item">
            <span>${escapeHtml(c.title)}</span>
            <span class="cert-year">${escapeHtml(c.year)}</span>
          </div>
        `
        )
        .join('');
    }
  }

  /* ========================================================================
     Page 04: Editorial Split Stage + Bottom Selector Strip
     ======================================================================== */
  function scrollStripButtonIntoView(btn) {
    if (!els.projectStrip || !btn) return;
    const strip = els.projectStrip;
    const targetLeft = btn.offsetLeft - strip.clientWidth * 0.5 + btn.offsetWidth * 0.5;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }

  function renderActiveProject(userInitiated = false) {
    if (!els.projectStage || !filteredProjects.length) return;
    const p = filteredProjects[activeProjectIdx] || filteredProjects[0];
    const pad = (n) => String(n).padStart(2, '0');

    if (els.deckCounter) {
      els.deckCounter.textContent = `${pad(activeProjectIdx + 1)} / ${pad(filteredProjects.length)}`;
    }

    const host = p.host || (p.liveUrl ? 'LIVE' : 'CODE');
    const hasShot = Boolean(p.thumbnail);

    const mediaHtml = hasShot
      ? `<button type="button" class="stage-media-btn" id="stage-zoom-btn" aria-label="Expand preview of ${escapeHtml(p.title)}">
           <img src="${escapeHtml(p.thumbnail)}" alt="Screenshot of ${escapeHtml(p.title)}" loading="eager" />
           <div class="cover-badges">
             <span class="host-badge ${hostBadgeClass(host)}">${escapeHtml(host)}</span>
             ${p.privateRepo ? '<span class="private-badge">🔒 PRIVATE REPO</span>' : ''}
           </div>
           <span class="stage-zoom-hint">CLICK TO EXPAND ↗</span>
         </button>`
      : `<div class="stage-cover-typo">
           <div class="cover-badges" style="position:static;">
             <span class="host-badge">${escapeHtml(host)}</span>
             ${p.privateRepo ? '<span class="private-badge">🔒 PRIVATE REPO</span>' : ''}
           </div>
           <div class="typo-big-idx">${escapeHtml(p.index)}</div>
           <div>
             <div class="typo-cover-title">${escapeHtml(p.title)}</div>
             <div class="typo-cover-sub">${escapeHtml(p.niche || p.categoryLabel)} · ${escapeHtml((p.stack || []).slice(0, 3).join(' · '))}</div>
           </div>
         </div>`;

    const steps = (p.howItWorks && p.howItWorks.length ? p.howItWorks : p.highlights || []).slice(0, 3);

    const actions = [];
    if (p.liveUrl) {
      actions.push(
        `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary">VISIT LIVE DEPLOYMENT ↗</a>`
      );
    }
    if (!p.privateRepo && p.repoUrl) {
      actions.push(
        `<a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="${p.liveUrl ? 'btn-outline' : 'btn-primary'}">VIEW SOURCE CODE ↗</a>`
      );
    } else if (p.privateRepo) {
      actions.push(`<span class="private-badge" style="padding:8px 11px;">🔒 SOURCE CODE PRIVATE</span>`);
    }

    els.projectStage.innerHTML = `
      <div class="stage-media">${mediaHtml}</div>
      <article class="stage-brief paper-sheet">
        <div>
          <div class="brief-top-meta">
            <span class="niche-pill">${escapeHtml(p.niche || p.categoryLabel)}</span>
            <span class="brief-year">/ ${escapeHtml(p.index)} · ${escapeHtml(p.year)}</span>
          </div>
          <h3 class="brief-title" style="margin-top:8px;">${escapeHtml(p.title)}</h3>
          <p class="brief-tagline" style="margin-top:4px;">${escapeHtml(p.tagline)}</p>
        </div>

        <div class="how-block">
          <span class="how-label">HOW IT WORKS</span>
          <ul class="how-list">
            ${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
        </div>

        <div class="tag-row">
          ${(p.stack || []).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
        </div>

        <div class="brief-actions">${actions.join('')}</div>
      </article>
    `;

    const zoomBtn = document.getElementById('stage-zoom-btn');
    if (zoomBtn) {
      zoomBtn.addEventListener('click', () => openProjectModal(p.id));
    }

    // Highlight active item in bottom strip (horizontal-only scroll on user interaction)
    if (els.projectStrip) {
      els.projectStrip.querySelectorAll('.strip-item').forEach((btn, idx) => {
        const active = idx === activeProjectIdx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
        if (active && userInitiated) {
          scrollStripButtonIntoView(btn);
        }
      });
    }
  }

  function renderProjectStrip() {
    if (!els.projectStrip) return;
    els.projectStrip.innerHTML = filteredProjects
      .map(
        (p, idx) => `
        <button
          type="button"
          class="strip-item ${idx === activeProjectIdx ? 'is-active' : ''}"
          data-strip-idx="${idx}"
          role="tab"
          aria-selected="${idx === activeProjectIdx ? 'true' : 'false'}"
        >
          <span class="strip-idx">${escapeHtml(p.index)}</span>
          <span>${escapeHtml(p.title.split('—')[0].trim())}</span>
          ${p.liveUrl ? '<span class="strip-dot" title="Live deployment"></span>' : ''}
        </button>
      `
      )
      .join('');

    els.projectStrip.querySelectorAll('.strip-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeProjectIdx = Number(btn.dataset.stripIdx) || 0;
        renderActiveProject(true);
      });
    });
  }

  function renderProjects(filter = 'all') {
    if (!portfolioData) return;
    const allProjects = portfolioData.projects || [];
    if (filter === 'all') {
      filteredProjects = allProjects;
    } else if (filter === 'live') {
      filteredProjects = allProjects.filter((p) => Boolean(p.liveUrl));
    } else {
      filteredProjects = allProjects.filter((p) => p.category === filter);
    }
    activeProjectIdx = 0;
    renderProjectStrip();
    renderActiveProject(false);
  }

  function stepProject(delta) {
    if (!filteredProjects.length) return;
    activeProjectIdx = (activeProjectIdx + delta + filteredProjects.length) % filteredProjects.length;
    renderActiveProject(true);
  }

  function initProjectsShowcase() {
    if (els.deckPrev) els.deckPrev.addEventListener('click', () => stepProject(-1));
    if (els.deckNext) els.deckNext.addEventListener('click', () => stepProject(1));

    // Left / Right arrow keys step through projects while on Page 04
    window.addEventListener('keydown', (e) => {
      if (!window.JMPager || window.JMPager.getIndex() !== 3) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepProject(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepProject(-1);
      }
    });
  }

  function renderSkills(data) {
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
  }

  function closeAllModals() {
    [els.resumeModal, els.projectModal].forEach((m) => {
      if (m) m.hidden = true;
    });
  }

  function openProjectModal(projectId) {
    if (!portfolioData || !els.projectModal) return;
    const project = (portfolioData.projects || []).find((p) => p.id === projectId);
    if (!project) return;

    const host = project.host || 'CODE';
    els.projectModalKicker.textContent = `/ ${project.index} ${project.niche || project.categoryLabel} · ${host} · ${project.year}`;
    els.projectModalTitle.textContent = project.title;

    const actionBtns = [];
    if (project.liveUrl) {
      actionBtns.push(
        `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary">VISIT LIVE DEPLOYMENT ↗</a>`
      );
    }
    if (!project.privateRepo && project.repoUrl) {
      actionBtns.push(
        `<a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">VIEW SOURCE CODE ↗</a>`
      );
    } else if (project.privateRepo) {
      actionBtns.push(`<span class="private-badge" style="padding:8px 12px;">🔒 PRIVATE REPOSITORY</span>`);
    }

    const steps = project.howItWorks && project.howItWorks.length ? project.howItWorks : project.highlights || [];

    els.projectModalBody.innerHTML = `
      ${
        project.thumbnail
          ? `<img src="${escapeHtml(project.thumbnail)}" alt="${escapeHtml(project.title)} screenshot" style="width:100%;border-radius:6px;border:1px solid var(--rule-strong);" />`
          : ''
      }
      <p style="margin:0;color:var(--ink-muted);font-size:0.9rem;">${escapeHtml(project.summary)}</p>
      <div>
        <strong style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.12em;color:var(--accent);">HOW IT WORKS</strong>
        <ul style="margin-top:8px;">
          ${steps.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
      </div>
      <div class="tag-row">
        ${(project.stack || []).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
      </div>
      <div class="modal-actions-bar" style="margin-bottom:0;padding-top:6px;align-items:center;">
        ${actionBtns.join('')}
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
        els.contactStatus.textContent = 'Please enter your name and a message of at least 10 characters.';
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
     Bootstrap — Static CDN `/data/portfolio.json` first, API fallback
     ======================================================================== */
  async function loadPortfolio() {
    try {
      let res = await fetch('/data/portfolio.json');
      if (!res.ok) {
        res = await fetch('/api/portfolio');
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      portfolioData = await res.json();
      renderIdentity(portfolioData);
      renderAboutAndExperience(portfolioData);
      renderProjects(activeFilter);
      renderSkills(portfolioData);
      renderResumeModal(portfolioData);
    } catch (err) {
      console.error('Failed to load portfolio data:', err);
    }
  }

  initTheme();
  initModalsAndFilters();
  initProjectsShowcase();
  initContact();
  loadPortfolio();
})();
