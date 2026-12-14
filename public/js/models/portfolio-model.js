/**
 * Frontend Model (`PortfolioModel`)
 * Fetches single-source portfolio data from `/data/portfolio.json` (Vercel CDN)
 * with `/api/portfolio` fallback, and manages project filtering & selection state.
 */
(function () {
  const state = {
    data: null,
    filter: 'all',
    filteredProjects: [],
    activeProjectIdx: 0,
  };

  function applyFilter(filter) {
    state.filter = filter || 'all';
    const all = state.data?.projects || [];
    if (state.filter === 'all') {
      state.filteredProjects = all;
    } else if (state.filter === 'live') {
      state.filteredProjects = all.filter((p) => Boolean(p.liveUrl));
    } else {
      state.filteredProjects = all.filter((p) => p.category === state.filter);
    }
    state.activeProjectIdx = 0;
    return state.filteredProjects;
  }

  window.PortfolioModel = {
    async load() {
      let res = await fetch('/data/portfolio.json');
      if (!res.ok) res = await fetch('/api/portfolio');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.data = await res.json();
      applyFilter('all');
      return state.data;
    },

    getData() {
      return state.data;
    },

    setFilter(filter) {
      return applyFilter(filter);
    },

    getFilteredProjects() {
      return state.filteredProjects;
    },

    getActiveProjectIndex() {
      return state.activeProjectIdx;
    },

    getActiveProject() {
      return state.filteredProjects[state.activeProjectIdx] || state.filteredProjects[0] || null;
    },

    setActiveProjectIndex(idx) {
      if (!state.filteredProjects.length) return null;
      const len = state.filteredProjects.length;
      state.activeProjectIdx = ((idx % len) + len) % len;
      return this.getActiveProject();
    },

    stepProject(delta) {
      return this.setActiveProjectIndex(state.activeProjectIdx + delta);
    },

    findProjectById(id) {
      return (state.data?.projects || []).find((p) => p.id === id) || null;
    },
  };
})();
