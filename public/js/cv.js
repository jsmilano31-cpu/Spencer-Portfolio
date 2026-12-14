/**
 * Interactive Web CV Renderer (`/cv`)
 * Fetches the single source of truth from `/api/portfolio`.
 */
(function () {
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const themeBtn = document.getElementById('cv-theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('jm-theme', next);
    });
  }

  const printBtn = document.getElementById('cv-print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  async function initCV() {
    try {
      let res = await fetch('/data/portfolio.json');
      if (!res.ok) res = await fetch('/api/portfolio');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const id = data.identity || {};

      document.title = `CV — ${id.fullName || 'Developer'}`;
      document.getElementById('cv-name').textContent = (id.fullName || '').toUpperCase();
      document.getElementById('cv-role').textContent = `${(id.role || '').toUpperCase()} · ${id.location || ''}`;

      const contactMeta = document.getElementById('cv-contact-meta');
      const socialLinks = (id.socials || [])
        .slice(0, 2)
        .map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}: ${esc(s.handle)}</a>`)
        .join('');
      contactMeta.innerHTML = `
        <a href="mailto:${esc(id.email)}">${esc(id.email)}</a>
        <span>${esc(id.phone)}</span>
        ${socialLinks}
      `;

      document.getElementById('cv-summary').textContent = data.about?.summary || id.heroBio || '';

      document.getElementById('cv-skills').innerHTML = (data.skills || [])
        .map(
          (g) => `
          <div class="cv-skill-row">
            <strong>${esc(g.group)}</strong>
            <span>${esc((g.items || []).join(', '))}</span>
          </div>
        `
        )
        .join('');

      document.getElementById('cv-experience').innerHTML = (data.experience || [])
        .map(
          (exp) => `
          <div class="cv-entry">
            <div class="cv-entry-head">
              <h3 class="cv-entry-title">${esc(exp.role)}</h3>
              <span class="cv-entry-period">${esc(exp.period)}</span>
            </div>
            <p class="cv-entry-sub">${esc(exp.organization)} — ${esc(exp.location)}</p>
            <ul class="cv-bullets">
              ${(exp.bullets || []).map((b) => `<li>${esc(b)}</li>`).join('')}
            </ul>
          </div>
        `
        )
        .join('');

      const cvProjects = (data.projects || []).filter((p) => p.featured).slice(0, 5);
      document.getElementById('cv-projects').innerHTML = (cvProjects.length ? cvProjects : (data.projects || []).slice(0, 4))
        .map(
          (p) => `
          <div class="cv-entry">
            <div class="cv-entry-head">
              <h3 class="cv-entry-title">${esc(p.title)}${p.liveUrl ? ` — <a href="${esc(p.liveUrl)}" target="_blank" rel="noopener" style="font-size:0.78rem;color:var(--accent);font-weight:500;">${esc(p.liveUrl.replace(/^https?:\/\//, ''))} ↗</a>` : ''}</h3>
              <span class="cv-entry-period">${esc(p.year)} · ${esc(p.host || p.categoryLabel)}</span>
            </div>
            <p class="cv-entry-sub">${esc(p.tagline)} — Stack: ${esc((p.stack || []).join(', '))}</p>
            <ul class="cv-bullets">
              <li>${esc(p.summary)}</li>
              ${p.impact ? `<li><strong>Impact:</strong> ${esc(p.impact)}</li>` : ''}
            </ul>
          </div>
        `
        )
        .join('');

      document.getElementById('cv-education').innerHTML = (data.education || [])
        .map(
          (ed) => `
          <div class="cv-entry">
            <div class="cv-entry-head">
              <h3 class="cv-entry-title">${esc(ed.degree)}</h3>
              <span class="cv-entry-period">${esc(ed.period)}</span>
            </div>
            <p class="cv-entry-sub">${esc(ed.institution)} — ${esc(ed.location)}</p>
            <p class="cv-summary-text" style="font-size:0.88rem;">${esc(ed.details)}</p>
          </div>
        `
        )
        .join('');

      document.getElementById('cv-certifications').innerHTML = (data.certifications || [])
        .map(
          (c) => `
          <div class="cv-entry">
            <div class="cv-entry-head">
              <h3 class="cv-entry-title">${esc(c.title)}</h3>
              <span class="cv-entry-period">${esc(c.year)}</span>
            </div>
            <p class="cv-entry-sub">${esc(c.issuer)}</p>
          </div>
        `
        )
        .join('');
    } catch (err) {
      console.error('Failed to render CV:', err);
    }
  }

  initCV();
})();
