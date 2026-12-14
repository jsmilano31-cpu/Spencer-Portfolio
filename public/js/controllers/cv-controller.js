/**
 * Frontend Controller (`cv-controller.js`)
 * Coordinates PortfolioModel <-> CVView for `/cv`.
 */
(function () {
  const Model = window.PortfolioModel;
  const View = window.CVView;
  if (!Model || !View) return;

  const themeBtn = document.getElementById('cv-theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('jm-theme', next);
    });
  }

  const printBtn = document.getElementById('cv-print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  Model.load()
    .then((data) => View.render(data))
    .catch((err) => console.error('Failed to load CV:', err));
})();
