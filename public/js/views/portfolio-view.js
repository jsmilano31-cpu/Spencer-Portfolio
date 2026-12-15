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
    code: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 2.5 7.5 12 12.5 21.5 7.5 12 2.5"/><polyline points="2.5 17 12 22 21.5 17"/><polyline points="2.5 12.2 12 17.2 21.5 12.2"/></svg>`,
    server: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3.5" width="18" height="6.5" rx="1.5"/><rect x="3" y="14" width="18" height="6.5" rx="1.5"/><circle cx="7" cy="6.8" r="0.8" fill="currentColor"/><circle cx="7" cy="17.2" r="0.8" fill="currentColor"/><line x1="11" y1="6.8" x2="17.5" y2="6.8"/><line x1="11" y1="17.2" x2="17.5" y2="17.2"/></svg>`,
  };

  /* Uniform monochrome fine-line ink icons (blends naturally onto archival paper) */
  const MONO_TOOL_ICONS = [
    {
      label: 'PYTHON',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c-3.2 0-3.5 1.4-3.5 3v2h5v1H6.5C4.5 9 3 10.3 3 12.5S4.3 16 6.2 16H8v-2c0-1.6 1.2-2.8 2.8-2.8h4.2c1.4 0 2.5-1.1 2.5-2.5V6c0-1.6-1.3-3-5.5-3Z"/><path d="M12 21c3.2 0 3.5-1.4 3.5-3v-2h-5v-1h7c2 0 3.5-1.3 3.5-3.5S19.7 8 17.8 8H16v2c0 1.6-1.2 2.8-2.8 2.8H9c-1.4 0-2.5 1.1-2.5 2.5V18c0 1.6 1.3 3 5.5 3Z"/><circle cx="10.2" cy="5.6" r="0.7" fill="currentColor" stroke="none"/><circle cx="13.8" cy="18.4" r="0.7" fill="currentColor" stroke="none"/></svg>`,
    },
    {
      label: 'JAVASCRIPT',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M10.5 10.5v5a1.5 1.5 0 0 1-3 0"/><path d="M17 11.4a1.6 1.6 0 0 0-3 .6c0 1.6 3.2 1.2 3.2 3a1.8 1.8 0 0 1-3.4.7"/></svg>`,
    },
    {
      label: 'FASTAPI',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="13 6 8 13 12 13 11 18 16 11 12 11 13 6"/></svg>`,
    },
    {
      label: 'PHP',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="12" rx="9.5" ry="6"/><path d="M7.5 14v-4h1.6a1.1 1.1 0 0 1 0 2.2H7.5"/><path d="M11.6 10v4M11.6 12h1.8a1 1 0 0 1 1 1v1"/><path d="M16.2 14v-4h1.5a1.1 1.1 0 0 1 0 2.2h-1.5"/></svg>`,
    },
    {
      label: 'KOTLIN',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="4 4 20 4 12 12 20 20 4 20 4 4"/><line x1="4" y1="12" x2="12" y2="4"/></svg>`,
    },
    {
      label: 'WEBGL',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 20.5 7.8 20.5 16.2 12 21 3.5 16.2 3.5 7.8 12 3"/><polyline points="3.5 7.8 12 12.6 20.5 7.8"/><line x1="12" y1="12.6" x2="12" y2="21"/></svg>`,
    },
    {
      label: 'VERCEL',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 4.5 21 19.5 3 19.5"/></svg>`,
    },
    {
      label: 'GITHUB',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4.5 1.4-4.5-2.3-6.5-2.8m13 5.3v-3.5a3 3 0 0 0-.8-2.4c2.8-.3 5.8-1.4 5.8-6.2a4.8 4.8 0 0 0-1.3-3.4 4.5 4.5 0 0 0-.1-3.4s-1.1-.3-3.5 1.3a12.1 12.1 0 0 0-6.4 0C6.8 2.3 5.7 2.6 5.7 2.6a4.5 4.5 0 0 0-.1 3.4 4.8 4.8 0 0 0-1.3 3.4c0 4.8 3 5.9 5.8 6.2a3 3 0 0 0-.8 2.4V21.5"/></svg>`,
    },
  ];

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
      const id = data?.identity || {};
      if (about) {
        const summaryEl = document.getElementById('about-summary');
        if (summaryEl) summaryEl.textContent = about.summary;
      }

      const dossierEl = document.getElementById('about-dossier-rows');
      if (dossierEl) {
        const years = about?.stats?.[0]?.value || '03+';
        const shipped = about?.stats?.[1]?.value || '10+';
        dossierEl.innerHTML = `
          <div class="dossier-row">
            <dt class="dossier-key">BASE</dt>
            <dd class="dossier-val">${esc(id.location || 'Philippines')} (GMT+8)</dd>
          </div>
          <div class="dossier-row">
            <dt class="dossier-key">FOCUS</dt>
            <dd class="dossier-val">Full-Stack &amp; Creative Dev</dd>
          </div>
          <div class="dossier-row">
            <dt class="dossier-key">EXPERIENCE</dt>
            <dd class="dossier-val">${esc(years)} Years · ${esc(shipped)} Shipped</dd>
          </div>
          <div class="dossier-row">
            <dt class="dossier-key">STATUS</dt>
            <dd class="dossier-val">
              <span class="dossier-status">
                <span class="dossier-status-dot" aria-hidden="true"></span>
                <span>Available for Roles</span>
              </span>
            </dd>
          </div>
        `;
      }

      const toolStripEl = document.getElementById('about-tool-icons');
      if (toolStripEl) {
        toolStripEl.innerHTML = MONO_TOOL_ICONS.map(
          (t) => `
            <span class="mono-tool" tabindex="0" aria-label="${esc(t.label)}">
              ${t.svg}
              <span class="mono-tool-tip">${esc(t.label)}</span>
            </span>
          `
        ).join('');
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

    renderAboutAccordion(disciplines, initialOpenIdx, onToggle) {
      const wrap = document.getElementById('about-accordion');
      if (!wrap || !Array.isArray(disciplines) || !disciplines.length) return;

      wrap.innerHTML = disciplines
        .map((d, idx) => {
          const isOpen = idx === initialOpenIdx;
          const stackText = Array.isArray(d.stackLine) ? d.stackLine.join(' · ') : '';
          return `
            <article class="accordion-row ${isOpen ? 'is-open' : ''}" data-acc-idx="${idx}">
              <button
                type="button"
                class="accordion-trigger"
                aria-expanded="${isOpen ? 'true' : 'false'}"
                aria-controls="acc-panel-${idx}"
              >
                <span class="accordion-num">${esc(d.index)}</span>
                <span class="accordion-icon">${CRAFT_ICONS[d.icon] || CRAFT_ICONS.code}</span>
                <span class="accordion-title">${esc(d.title)}</span>
                <span class="accordion-sign" aria-hidden="true"></span>
              </button>
              <div class="accordion-panel" id="acc-panel-${idx}">
                <div class="accordion-panel-inner">
                  <div class="accordion-body">
                    <p class="accordion-desc">${esc(d.description)}</p>
                    ${d.principle ? `<p class="accordion-principle">${esc(d.principle)}</p>` : ''}
                    ${stackText ? `<span class="accordion-stack">${esc(stackText)}</span>` : ''}
                  </div>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      wrap.querySelectorAll('.accordion-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
          const row = btn.closest('.accordion-row');
          if (!row) return;
          const clickedIdx = Number(row.dataset.accIdx) || 0;
          const alreadyOpen = row.classList.contains('is-open');

          wrap.querySelectorAll('.accordion-row').forEach((r) => {
            const open = !alreadyOpen && Number(r.dataset.accIdx) === clickedIdx;
            r.classList.toggle('is-open', open);
            const t = r.querySelector('.accordion-trigger');
            if (t) t.setAttribute('aria-expanded', String(open));
          });

          if (!alreadyOpen && typeof onToggle === 'function') {
            onToggle(disciplines[clickedIdx]);
          }
        });
      });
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
