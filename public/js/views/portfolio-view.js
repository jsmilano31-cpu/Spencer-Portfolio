/**
 * Frontend View (`PortfolioView`)
 * Pure DOM rendering for all 6 portfolio screens and modals.
 */
(function () {
  const BRAND_ICONS = {
    email: `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3.5 6 8.5 6.5L20.5 6"/></svg>`,
    github: `<svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5ZM3 9.75h4v11.5H3V9.75Zm6.75 0h3.83v1.57h.05c.53-1.01 1.84-2.07 3.79-2.07 4.05 0 4.8 2.67 4.8 6.14v5.86h-4v-5.2c0-1.24-.02-2.83-1.73-2.83-1.73 0-1.99 1.35-1.99 2.74v5.29h-4V9.75Z"/></svg>`,
    facebook: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.91 1.45 5.51 3.72 7.21V22l3.4-1.87c.91.25 1.88.39 2.88.39 5.52 0 10-4.14 10-9.27S17.52 2 12 2Zm1 12.46-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72L13 14.46Z"/></svg>`,
  };

  const CRAFT_ICONS = {
    code: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    server: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="6.5" rx="1.5"/><rect x="2.5" y="14" width="19" height="6.5" rx="1.5"/><circle cx="6.5" cy="6.8" r="0.9" fill="currentColor"/><circle cx="6.5" cy="17.2" r="0.9" fill="currentColor"/><line x1="11" y1="6.8" x2="18" y2="6.8"/><line x1="11" y1="17.2" x2="18" y2="17.2"/></svg>`,
    prism: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 21 19 3 19 12 3"/><line x1="12" y1="3" x2="12" y2="19"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    cube: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
    rocket: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z"/></svg>`,
    gauge: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
  };

  const TECH_LOGOS = {
    python: {
      label: 'Python',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#3776AB" d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9v2h4.3v.6H6s-3-.3-3 4.4c0 4.7 2.6 4.5 2.6 4.5h1.6v-2.2s-.1-2.6 2.6-2.6h4.4s2.5 0 2.5-2.4V4.5S17.1 2 11.9 2Zm-2.4 1.5a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"/><path fill="#FFD43B" d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9v-2H12v-.6h6s3 .3 3-4.4c0-4.7-2.6-4.5-2.6-4.5h-1.6v2.2s.1 2.6-2.6 2.6H9.8s-2.5 0-2.5 2.4v3.7S6.9 22 12.1 22Zm2.4-1.5a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"/></svg>`,
    },
    fastapi: {
      label: 'FastAPI',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#009688"/><path fill="#fff" d="M13 5.5 7.6 13h4.1l-1 5.5 5.7-7.5h-4.1l.7-5.5Z"/></svg>`,
    },
    javascript: {
      label: 'JavaScript',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="#F7DF1E"/><path fill="#141312" d="M10.4 16.7c0 1.4-.8 2.1-2.2 2.1-1 0-1.7-.5-2.1-1.2l1.2-.7c.2.4.5.7 1 .7.5 0 .8-.2.8-1v-5.2h1.3v5.3Zm4.8 2.1c-1.4 0-2.3-.7-2.8-1.6l1.2-.7c.3.5.8 1 1.6 1 .7 0 1.1-.3 1.1-.8 0-.6-.5-.8-1.3-1.1l-.4-.2c-1.3-.5-2.1-1.2-2.1-2.5 0-1.3 1-2.2 2.4-2.2 1.1 0 1.9.4 2.4 1.3l-1.2.7c-.3-.5-.6-.7-1.2-.7-.5 0-.9.3-.9.8 0 .5.4.7 1.2 1.1l.4.2c1.5.6 2.3 1.3 2.3 2.6 0 1.5-1.1 2.3-2.7 2.3Z"/></svg>`,
    },
    php: {
      label: 'PHP',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="10" ry="6.5" fill="#777BB4"/><text x="12" y="14.5" text-anchor="middle" fill="#fff" font-size="7.5" font-weight="700" font-family="monospace">php</text></svg>`,
    },
    kotlin: {
      label: 'Kotlin',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#7F52FF" d="M3 3h18L12 12l9 9H3V3Z"/><path fill="#E44857" d="M3 21 21 3h-9L3 12v9Z"/></svg>`,
    },
    html5: {
      label: 'HTML5',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#E34F26" d="M3.5 3h17l-1.5 16.5L12 21.5l-7-2L3.5 3Z"/><path fill="#fff" d="M7.8 8.3h8.4l-.2 2.1H10l.2 2.1h5.6l-.5 5.1-3.3.9-3.3-.9-.2-2.5h2.1l.1 1.1 1.3.4 1.3-.4.2-1.8H8.3l-.5-6.1Z"/></svg>`,
    },
    css3: {
      label: 'CSS3',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#264DE4" d="M3.5 3h17l-1.5 16.5L12 21.5l-7-2L3.5 3Z"/><path fill="#fff" d="M7.6 8.2h8.8l-.2 2.1h-6.4l.2 2h6l-.5 5.2-3.5 1-3.5-1-.2-2.4h2.1l.1 1.1 1.5.4 1.5-.4.2-1.9H8.2l-.6-6.1Z"/></svg>`,
    },
    webgl: {
      label: 'WebGL / GLSL',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2.5 21 7.5 21 16.5 12 21.5 3 16.5 3 7.5" fill="none" stroke="#E06158" stroke-width="2"/><polygon points="12 6.5 17.5 9.6 17.5 15.4 12 18.5 6.5 15.4 6.5 9.6" fill="#9A1C16"/></svg>`,
    },
    firebase: {
      label: 'Firebase',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFA000" d="M5.5 18.5 8 4.2c.1-.7 1.1-.8 1.4-.2l2.7 5.2 2.9-3.2c.4-.5 1.2-.2 1.3.4L18.5 18.5 12 22l-6.5-3.5Z"/><path fill="#FFCA28" d="M5.5 18.5 15.4 8.6l3.1 9.9L12 22l-6.5-3.5Z"/></svg>`,
    },
    github: {
      label: 'GitHub',
      svg: `<svg viewBox="0 0 24 24" fill="#f4efe6" aria-hidden="true"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"/></svg>`,
    },
    vercel: {
      label: 'Vercel',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 4 21 20 3 20" fill="#ffffff"/></svg>`,
    },
    hostinger: {
      label: 'Hostinger',
      svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#673DE6"/><path fill="#fff" d="M8 7h2.5v4h3V7H16v10h-2.5v-4h-3v4H8V7Z"/></svg>`,
    },
  };

  function esc(str) {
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

  function getBrandIcon(social) {
    const key = String(social.icon || social.label || '').toLowerCase();
    if (key.includes('mail') || key.includes('gmail')) return BRAND_ICONS.email;
    if (key.includes('github')) return BRAND_ICONS.github;
    if (key.includes('linkedin')) return BRAND_ICONS.linkedin;
    if (key.includes('facebook') || key.includes('messenger')) return BRAND_ICONS.facebook;
    return BRAND_ICONS.email;
  }

  function formatWindowDomain(project) {
    const raw = project.liveUrl || (!project.privateRepo ? project.repoUrl : '');
    if (!raw) return 'private-repository · live-showcase';
    try {
      const parsed = new URL(raw);
      const cleanPath = parsed.pathname.replace(/\/+$/, '');
      return cleanPath && cleanPath !== '/' ? `${parsed.host}${cleanPath}` : parsed.host;
    } catch {
      return raw.replace(/^https?:\/\//, '');
    }
  }

  function scrollStripHorizontally(strip, btn) {
    if (!strip || !btn) return;
    const targetLeft = btn.offsetLeft - strip.clientWidth * 0.5 + btn.offsetWidth * 0.5;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }

  window.PortfolioView = {
    renderIdentity(data) {
      const id = data?.identity;
      if (!id) return;

      const setText = (elId, value) => {
        const el = document.getElementById(elId);
        if (el && value != null) el.textContent = value;
      };

      setText('hero-eyebrow', id.eyebrow || id.role);
      setText('card-full-name', id.fullName.toUpperCase());
      setText('card-role', id.role.toUpperCase());
      setText('footer-year', id.year);
      setText('menu-year', `${id.monogram}. / ${id.year}`);
      setText('availability-text', id.availability);

      const bioEl = document.getElementById('hero-bio');
      if (bioEl && id.heroBio && id.shortName) {
        bioEl.innerHTML = esc(id.heroBio).replace(
          esc(id.shortName),
          `<span class="bio-highlight">${esc(id.shortName)}</span>`
        );
      }

      if (id.email) {
        const emailLink = document.getElementById('contact-email-link');
        const mailtoBtn = document.getElementById('email-mailto-btn');
        const gmailBtn = document.getElementById('email-gmail-btn');
        if (emailLink) {
          emailLink.textContent = id.email;
          emailLink.href = `mailto:${id.email}`;
        }
        if (mailtoBtn) mailtoBtn.href = `mailto:${id.email}`;
        if (gmailBtn) {
          gmailBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(id.email)}`;
        }
      }

      const socialsWrap = document.getElementById('contact-socials');
      if (socialsWrap && Array.isArray(id.socials)) {
        socialsWrap.innerHTML = id.socials
          .map((s, idx) => {
            const isExternal = !String(s.url || '').startsWith('mailto:');
            const attrs = isExternal ? 'target="_blank" rel="noopener noreferrer"' : '';
            const num = String(idx + 1).padStart(2, '0');
            return `
              <a href="${esc(s.url)}" ${attrs} class="social-tile paper-sheet">
                <div class="social-tile-top">
                  <span class="social-icon-badge">${getBrandIcon(s)}</span>
                  <div class="social-tile-meta">
                    <span>${num}</span>
                    <span class="social-tile-arrow" aria-hidden="true">↗</span>
                  </div>
                </div>
                <div>
                  <span class="social-tile-sub">${esc(s.sublabel || 'Connect')}</span>
                  <span class="social-tile-name">${esc(s.label)}</span>
                  <span class="social-tile-handle">${esc(s.handle)}</span>
                </div>
              </a>
            `;
          })
          .join('');
      }
    },

    renderAboutAndExperience(data) {
      const about = data?.about;
      if (about) {
        const summaryEl = document.getElementById('about-summary');
        if (summaryEl) summaryEl.textContent = about.summary;

        const principlesEl = document.getElementById('about-principles');
        if (principlesEl) {
          const cards = Array.isArray(about.principleCards) && about.principleCards.length
            ? about.principleCards
            : (about.principles || []).map((p, idx) => ({
                index: String(idx + 1).padStart(2, '0'),
                icon: ['prism', 'bolt', 'cube'][idx % 3],
                title: `Principle ${idx + 1}`,
                detail: p,
              }));
          principlesEl.innerHTML = cards
            .map(
              (card) => `
              <article class="principle-card paper-sheet">
                <div class="principle-card-top">
                  <span class="principle-icon">${CRAFT_ICONS[card.icon] || CRAFT_ICONS.prism}</span>
                  <span class="principle-num">${esc(card.index)}</span>
                </div>
                <h3 class="principle-title">${esc(card.title)}</h3>
                <p class="principle-detail">${esc(card.detail)}</p>
              </article>
            `
            )
            .join('');
        }

        const statsEl = document.getElementById('about-stats');
        if (statsEl && Array.isArray(about.stats)) {
          statsEl.innerHTML = about.stats
            .map(
              (st, idx) => `
              <div class="stat-card paper-sheet">
                <div class="stat-card-top">
                  <span class="stat-value">${esc(st.value)}</span>
                  <span class="stat-icon">${CRAFT_ICONS[st.icon] || CRAFT_ICONS[['clock', 'rocket', 'gauge'][idx % 3]]}</span>
                </div>
                <span class="stat-label">${esc(st.label)}</span>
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
            <div class="discipline-mini-head">
              <span class="discipline-mini-icon">${CRAFT_ICONS[d.icon] || CRAFT_ICONS.code}</span>
              <strong><span>${esc(d.index)} /</span>${esc(d.title)}</strong>
            </div>
            <p>${esc(d.description)}</p>
          </div>
        `
        )
        .join('');

      const skillsDisc = document.getElementById('discipline-cards');
      if (skillsDisc) skillsDisc.innerHTML = discHtml;

      const expTimeline = document.getElementById('exp-timeline');
      if (expTimeline) {
        expTimeline.innerHTML = (data.experience || [])
          .map(
            (e) => `
            <article class="timeline-item">
              <span class="timeline-period">${esc(e.period)}</span>
              <h3 class="timeline-role">${esc(e.role)}</h3>
              <p class="timeline-org">${esc(e.organization)} · ${esc(e.location)}</p>
              <p class="timeline-summary">${esc(e.summary)}</p>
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
              <span class="timeline-period">${esc(ed.period)}</span>
              <h3 class="timeline-role">${esc(ed.degree)}</h3>
              <p class="timeline-org">${esc(ed.institution)} · ${esc(ed.location)}</p>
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
              <span>${esc(c.title)}</span>
              <span class="cert-year">${esc(c.year)}</span>
            </div>
          `
          )
          .join('');
      }
    },

    renderCraftBlueprint(disciplines, activeIdx, onSelect) {
      const nodesWrap = document.getElementById('blueprint-nodes');
      const readoutWrap = document.getElementById('blueprint-readout');
      if (!nodesWrap || !readoutWrap || !Array.isArray(disciplines) || !disciplines.length) return;

      const safeIdx = Math.max(0, Math.min(disciplines.length - 1, activeIdx || 0));
      const active = disciplines[safeIdx];

      nodesWrap.innerHTML = disciplines
        .map((d, idx) => {
          const isActive = idx === safeIdx;
          return `
            <button
              type="button"
              class="bp-node ${isActive ? 'is-active' : ''}"
              data-bp-idx="${idx}"
              role="tab"
              aria-selected="${isActive ? 'true' : 'false'}"
            >
              <div class="bp-node-top">
                <span class="bp-node-icon">${CRAFT_ICONS[d.icon] || CRAFT_ICONS.code}</span>
                <span class="bp-node-num">${esc(d.index)}</span>
              </div>
              <span class="bp-node-label">${esc(d.shortTitle || d.title)}</span>
              <span class="bp-node-sub">${esc(d.tagline || '')}</span>
            </button>
          `;
        })
        .join('');

      nodesWrap.querySelectorAll('.bp-node').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof onSelect === 'function') onSelect(Number(btn.dataset.bpIdx) || 0);
        });
      });

      const toolChips = (active.tools || [])
        .map((key) => {
          const logo = TECH_LOGOS[key];
          if (!logo) return `<span class="tech-logo-chip">${esc(key)}</span>`;
          return `<span class="tech-logo-chip">${logo.svg}<span>${esc(logo.label)}</span></span>`;
        })
        .join('');

      const meterBars = (active.metrics || [])
        .map(
          (m) => `
          <div class="meter-item">
            <div class="meter-top">
              <span>${esc(m.label)}</span>
              <span class="meter-val">${esc(m.value)}%</span>
            </div>
            <div class="meter-bar">
              <span class="meter-fill" style="width:${Number(m.value) || 0}%"></span>
            </div>
          </div>
        `
        )
        .join('');

      readoutWrap.innerHTML = `
        <div class="readout-head">
          <span class="readout-emblem">${CRAFT_ICONS[active.icon] || CRAFT_ICONS.code}</span>
          <div>
            <h3 class="readout-title">${esc(active.index)} / ${esc(active.title)}</h3>
            <p class="readout-desc">${esc(active.description)}</p>
          </div>
        </div>
        <div class="blueprint-tools-wrap">
          <span class="blueprint-mini-label">POWERED BY</span>
          <div class="blueprint-tools">${toolChips}</div>
        </div>
        ${meterBars ? `<div class="blueprint-meters">${meterBars}</div>` : ''}
      `;
    },

    renderSkills(data) {
      const matrixEl = document.getElementById('skills-matrix');
      if (!matrixEl || !Array.isArray(data?.skills)) return;
      matrixEl.innerHTML = data.skills
        .map(
          (group) => `
          <article class="skill-group-card paper-sheet">
            <div class="skill-group-head">
              <span class="skill-group-num">${esc(group.index)} /</span>
              <h3 class="skill-group-title">${esc(group.group)}</h3>
            </div>
            <div class="tag-row">
              ${(group.items || []).map((item) => `<span class="tech-tag">${esc(item)}</span>`).join('')}
            </div>
          </article>
        `
        )
        .join('');
    },

    renderProjectStrip(projects, activeIdx, onSelect) {
      const strip = document.getElementById('project-strip');
      if (!strip) return;
      strip.innerHTML = projects
        .map(
          (p, idx) => `
          <button
            type="button"
            class="strip-item ${idx === activeIdx ? 'is-active' : ''}"
            data-strip-idx="${idx}"
            role="tab"
            aria-selected="${idx === activeIdx ? 'true' : 'false'}"
          >
            <span class="strip-idx">${esc(p.index)}</span>
            <span>${esc(p.title.split('—')[0].trim())}</span>
            ${p.liveUrl ? '<span class="strip-dot" title="Live deployment"></span>' : ''}
          </button>
        `
        )
        .join('');

      strip.querySelectorAll('.strip-item').forEach((btn) => {
        btn.addEventListener('click', () => onSelect(Number(btn.dataset.stripIdx) || 0));
      });
    },

    renderActiveProject(project, activeIdx, total, { userInitiated = false, onZoom } = {}) {
      const stage = document.getElementById('project-stage');
      const counter = document.getElementById('deck-counter');
      const strip = document.getElementById('project-strip');
      if (!stage || !project) return;

      const pad = (n) => String(n).padStart(2, '0');
      if (counter) counter.textContent = `${pad(activeIdx + 1)} / ${pad(total)}`;

      const host = project.host || (project.liveUrl ? 'LIVE' : 'CODE');
      const domainLabel = formatWindowDomain(project);
      const mediaHtml = project.thumbnail
        ? `<button type="button" class="stage-media-btn" data-expand-project aria-label="Expand preview of ${esc(project.title)}">
             <img src="${esc(project.thumbnail)}" alt="Screenshot of ${esc(project.title)}" loading="eager" />
           </button>`
        : `<div class="stage-cover-typo">
             <div class="typo-big-idx">${esc(project.index)}</div>
             <div>
               <div class="typo-cover-title">${esc(project.title)}</div>
               <div class="typo-cover-sub">${esc(project.niche || project.categoryLabel)} · ${esc((project.stack || []).slice(0, 3).join(' · '))}</div>
             </div>
           </div>`;

      const steps = (project.howItWorks?.length ? project.howItWorks : project.highlights || []).slice(0, 3);
      const actions = [];
      if (project.liveUrl) {
        actions.push(
          `<a href="${esc(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary">VISIT LIVE DEPLOYMENT ↗</a>`
        );
      }
      if (!project.privateRepo && project.repoUrl) {
        actions.push(
          `<a href="${esc(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="${project.liveUrl ? 'btn-outline' : 'btn-primary'}">VIEW SOURCE CODE ↗</a>`
        );
      } else if (project.privateRepo) {
        actions.push(`<span class="private-badge" style="padding:9px 12px;text-align:center;">🔒 SOURCE CODE PRIVATE</span>`);
      }

      stage.innerHTML = `
        <div class="stage-window">
          <div class="stage-window-bar">
            <div class="window-bar-left">
              <span class="host-badge ${hostBadgeClass(host)}">${esc(host)}</span>
              <span class="window-domain">${esc(domainLabel)}</span>
            </div>
            <div class="window-bar-right">
              ${project.privateRepo ? '<span class="private-badge">🔒 PRIVATE REPO</span>' : ''}
              <button type="button" class="window-expand-btn" data-expand-project aria-label="Expand details of ${esc(project.title)}">
                ${project.thumbnail ? 'EXPAND ↗' : 'DETAILS ↗'}
              </button>
            </div>
          </div>
          <div class="stage-media-canvas">${mediaHtml}</div>
        </div>
        <article class="stage-brief paper-sheet">
          <div>
            <div class="brief-top-meta">
              <span class="niche-pill">${esc(project.niche || project.categoryLabel)}</span>
              <span class="brief-year">/ ${esc(project.index)} · ${esc(project.year)}</span>
            </div>
            <h3 class="brief-title">${esc(project.title)}</h3>
            <p class="brief-tagline">${esc(project.tagline)}</p>
          </div>
          <div class="how-block">
            <span class="how-label">HOW IT WORKS</span>
            <ul class="how-list">
              ${steps
                .map(
                  (s, i) => `
                  <li>
                    <span class="how-step-num">${pad(i + 1)}</span>
                    <span>${esc(s)}</span>
                  </li>`
                )
                .join('')}
            </ul>
          </div>
          <div class="tag-row">
            ${(project.stack || []).map((t) => `<span class="tech-tag">${esc(t)}</span>`).join('')}
          </div>
          <div class="brief-actions">
            <div class="brief-spec-strip">
              <span>${esc(host)} · ${esc(project.categoryLabel || 'PROJECT')}</span>
              ${project.liveUrl ? '<span class="brief-spec-live">LIVE DEPLOYMENT</span>' : '<span>SOURCE REPO</span>'}
            </div>
            ${actions.join('')}
          </div>
        </article>
      `;

      if (typeof onZoom === 'function') {
        stage.querySelectorAll('[data-expand-project]').forEach((btn) => {
          btn.addEventListener('click', () => onZoom(project.id));
        });
      }

      if (strip) {
        strip.querySelectorAll('.strip-item').forEach((btn, idx) => {
          const active = idx === activeIdx;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
          if (active && userInitiated) scrollStripHorizontally(strip, btn);
        });
      }
    },

    renderResumeModal(data) {
      const body = document.getElementById('resume-modal-body');
      const title = document.getElementById('resume-modal-title');
      if (!body || !data) return;
      if (title && data.identity) title.textContent = data.identity.fullName.toUpperCase();

      const topSkills = (data.skills || []).flatMap((g) => g.items.slice(0, 3)).slice(0, 12);
      body.innerHTML = `
        <div class="cv-mini-section">
          <h4>01 / Profile Summary</h4>
          <p>${esc(data.about?.summary || '')}</p>
        </div>
        <div class="cv-mini-section">
          <h4>02 / Core Stack</h4>
          <div class="tag-row">${topSkills.map((s) => `<span class="tech-tag">${esc(s)}</span>`).join('')}</div>
        </div>
        <div class="cv-mini-section">
          <h4>03 / Experience Highlights</h4>
          <ul class="cv-mini-list">
            ${(data.experience || []).map((e) => `<li><strong>${esc(e.role)}</strong> — ${esc(e.organization)} <em>(${esc(e.period)})</em></li>`).join('')}
          </ul>
        </div>
        <div class="cv-mini-section">
          <h4>04 / Education</h4>
          <ul class="cv-mini-list">
            ${(data.education || []).map((ed) => `<li><strong>${esc(ed.degree)}</strong> — ${esc(ed.institution)} <em>(${esc(ed.period)})</em></li>`).join('')}
          </ul>
        </div>
      `;
    },

    renderProjectModal(project) {
      const kicker = document.getElementById('project-modal-kicker');
      const title = document.getElementById('project-modal-title');
      const body = document.getElementById('project-modal-body');
      if (!project || !body) return;

      const host = project.host || 'CODE';
      if (kicker) kicker.textContent = `/ ${project.index} ${project.niche || project.categoryLabel} · ${host} · ${project.year}`;
      if (title) title.textContent = project.title;

      const actionBtns = [];
      if (project.liveUrl) {
        actionBtns.push(
          `<a href="${esc(project.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn-primary">VISIT LIVE DEPLOYMENT ↗</a>`
        );
      }
      if (!project.privateRepo && project.repoUrl) {
        actionBtns.push(
          `<a href="${esc(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline">VIEW SOURCE CODE ↗</a>`
        );
      } else if (project.privateRepo) {
        actionBtns.push(`<span class="private-badge" style="padding:8px 12px;">🔒 PRIVATE REPOSITORY</span>`);
      }

      const steps = project.howItWorks?.length ? project.howItWorks : project.highlights || [];
      body.innerHTML = `
        ${project.thumbnail ? `<img src="${esc(project.thumbnail)}" alt="${esc(project.title)} screenshot" style="width:100%;border-radius:6px;border:1px solid var(--rule-strong);" />` : ''}
        <p style="margin:0;color:var(--ink-muted);font-size:0.9rem;">${esc(project.summary)}</p>
        <div>
          <strong style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.12em;color:var(--accent);">HOW IT WORKS</strong>
          <ul style="margin-top:8px;">${steps.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
        </div>
        <div class="tag-row">${(project.stack || []).map((t) => `<span class="tech-tag">${esc(t)}</span>`).join('')}</div>
        <div class="modal-actions-bar" style="margin-bottom:0;padding-top:6px;align-items:center;">${actionBtns.join('')}</div>
      `;
    },
  };
})();
