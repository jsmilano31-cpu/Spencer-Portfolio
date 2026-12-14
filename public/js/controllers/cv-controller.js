/**
 * Frontend Controller (`cv-controller.js`)
 * Coordinates PortfolioModel <-> CVView for `/cv`.
 */
(function () {
  const Model = window.PortfolioModel;
  const View = window.CVView;
  if (!Model || !View) return;

  const printBtn = document.getElementById('cv-print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  Model.load()
    .then((data) => View.render(data))
    .catch((err) => console.error('Failed to load CV:', err));
})();
