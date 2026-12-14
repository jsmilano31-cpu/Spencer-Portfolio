/**
 * Frontend Controller (`portfolio-controller.js`)
 * Coordinates PortfolioModel <-> PortfolioView, user events, theme toggle,
 * modals, clipboard copy, and Vercel Web Analytics custom events.
 */
(function () {
  const Model = window.PortfolioModel;
  const View = window.PortfolioView;
  if (!Model || !View) return;

  const resumeModal = document.getElementById('resume-modal');
  const projectModal = document.getElementById('project-modal');
  const themeToggle = document.getElementById('theme-toggle');
  const openResumeBtn = document.getElementById('open-resume-modal');
  const projectFilters = document.getElementById('project-filters');
  const deckPrev = document.getElementById('deck-prev');
  const deckNext = document.getElementById('deck-next');
  const copyEmailBtn = document.getElementById('copy-email-btn');

  function track(name, props) {
    if (typeof window.va === 'function') {
      try {
        window.va('event', { name, ...props });
      } catch {
        // Ignore analytics queue errors locally
      }
    }
  }

  function openModal(el) {
    if (el) el.hidden = false;
  }

  function closeAllModals() {
    [resumeModal, projectModal].forEach((m) => {
      if (m) m.hidden = true;
    });
  }

  function handleOpenProject(projectId) {
    const project = Model.findProjectById(projectId);
    if (!project) return;
    View.renderProjectModal(project);
    openModal(projectModal);
    track('project_expand', { project: project.id });
  }

  function syncActiveProject(userInitiated) {
    const project = Model.getActiveProject();
    const list = Model.getFilteredProjects();
    View.renderActiveProject(project, Model.getActiveProjectIndex(), list.length, {
      userInitiated,
      onZoom: handleOpenProject,
    });
  }

  function applyProjectFilter(filter) {
    const list = Model.setFilter(filter);
    View.renderProjectStrip(list, Model.getActiveProjectIndex(), (idx) => {
      const picked = Model.setActiveProjectIndex(idx);
      syncActiveProject(true);
      if (picked) track('project_select', { project: picked.id });
    });
    syncActiveProject(false);
  }

  function bindEvents() {
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'light';
        const next = cur === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('jm-theme', next);
        track('theme_toggle', { theme: next });
      });
    }

    if (openResumeBtn) {
      openResumeBtn.addEventListener('click', () => {
        openModal(resumeModal);
        track('resume_preview_open', {});
      });
    }

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeAllModals);
    });

    [resumeModal, projectModal].forEach((backdrop) => {
      if (!backdrop) return;
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });

    if (projectFilters) {
      projectFilters.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const filter = btn.dataset.filter || 'all';
          projectFilters.querySelectorAll('.filter-btn').forEach((b) => {
            const active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', String(active));
          });
          applyProjectFilter(filter);
        });
      });
    }

    if (deckPrev) {
      deckPrev.addEventListener('click', () => {
        Model.stepProject(-1);
        syncActiveProject(true);
      });
    }

    if (deckNext) {
      deckNext.addEventListener('click', () => {
        Model.stepProject(1);
        syncActiveProject(true);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!window.JMPager || window.JMPager.getIndex() !== 3) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        Model.stepProject(1);
        syncActiveProject(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        Model.stepProject(-1);
        syncActiveProject(true);
      }
    });

    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', async () => {
        const email = Model.getData()?.identity?.email || 'jsmilano31@gmail.com';
        try {
          await navigator.clipboard.writeText(email);
          copyEmailBtn.textContent = 'COPIED ✓';
          track('email_copy', {});
          setTimeout(() => {
            copyEmailBtn.textContent = 'COPY';
          }, 1800);
        } catch {
          copyEmailBtn.textContent = 'SELECT EMAIL';
        }
      });
    }

    document.addEventListener('pagechange', (e) => {
      if (e.detail?.id) track('page_view', { page: e.detail.id });
    });
  }

  async function init() {
    bindEvents();
    try {
      const data = await Model.load();
      View.renderIdentity(data);
      View.renderAboutAndExperience(data);
      View.renderSkills(data);
      View.renderResumeModal(data);
      applyProjectFilter('all');
    } catch (err) {
      console.error('Failed to bootstrap portfolio:', err);
    }
  }

  init();
})();
