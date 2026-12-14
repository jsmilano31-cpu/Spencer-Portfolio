/**
 * JM. Minimalist Corner Navigation, Right-Edge Page Rail, Counter & Menu Overlay
 */
(function () {
  const menuBtn = document.getElementById('menu-toggle');
  const menuOverlay = document.getElementById('menu-overlay');
  const menuClose = document.getElementById('menu-close');
  const railButtons = Array.from(document.querySelectorAll('.rail-tick'));
  const menuLinks = Array.from(document.querySelectorAll('.menu-page-link'));
  const counterNum = document.getElementById('counter-num');
  const counterLabel = document.getElementById('counter-label');
  const scrollHint = document.getElementById('corner-scroll-hint');

  let lastFocused = null;

  function openMenu() {
    if (!menuOverlay) return;
    lastFocused = document.activeElement;
    menuOverlay.hidden = false;
    requestAnimationFrame(() => menuOverlay.classList.add('is-open'));
    document.documentElement.classList.add('has-overlay-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    if (menuClose) menuClose.focus();
  }

  function closeMenu() {
    if (!menuOverlay || menuOverlay.hidden) return;
    menuOverlay.classList.remove('is-open');
    document.documentElement.classList.remove('has-overlay-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      menuOverlay.hidden = true;
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }, 260);
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      if (menuOverlay && !menuOverlay.hidden) closeMenu();
      else openMenu();
    });
  }

  if (menuClose) {
    menuClose.addEventListener('click', closeMenu);
  }

  if (menuOverlay) {
    menuOverlay.addEventListener('click', (e) => {
      if (e.target === menuOverlay) closeMenu();
    });

    // Focus trap inside menu overlay
    menuOverlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = Array.from(
        menuOverlay.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  // Right-edge rail click navigation
  railButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.pageIndex);
      if (!Number.isNaN(idx) && window.JMPager) {
        window.JMPager.go(idx);
      }
    });
  });

  // Menu page links close overlay & snap to page
  menuLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const idx = Number(link.dataset.pageIndex);
      closeMenu();
      if (!Number.isNaN(idx) && window.JMPager) {
        e.preventDefault();
        window.JMPager.go(idx);
      }
    });
  });

  // Bottom-left scroll/next cue
  if (scrollHint) {
    scrollHint.addEventListener('click', (e) => {
      e.preventDefault();
      if (!window.JMPager) return;
      if (window.JMPager.getIndex() >= window.JMPager.getCount() - 1) {
        window.JMPager.go(0);
      } else {
        window.JMPager.next();
      }
    });
  }

  function syncNavState(index, total, label) {
    const pad = (n) => String(n).padStart(2, '0');

    if (counterNum) counterNum.textContent = `${pad(index + 1)} / ${pad(total)}`;
    if (counterLabel) counterLabel.textContent = label;

    railButtons.forEach((btn, i) => {
      const active = i === index;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });

    menuLinks.forEach((link, i) => {
      link.classList.toggle('is-active', i === index);
    });

    if (scrollHint) {
      const labelEl = scrollHint.querySelector('.scroll-label');
      if (labelEl) {
        if (index === 0) labelEl.textContent = 'SCROLL TO EXPLORE';
        else if (index === total - 1) labelEl.textContent = 'BACK TO TOP ↑';
        else labelEl.textContent = 'NEXT PAGE ↓';
      }
    }
  }

  // Sync rail, counter, menu active link, and corner scroll hint on pagechange
  document.addEventListener('pagechange', (e) => {
    const { index, total, label } = e.detail;
    syncNavState(index, total, label);
  });

  // Immediate sync in case pager.js already booted before nav.js ran
  if (window.JMPager) {
    const idx = window.JMPager.getIndex();
    const pages = window.JMPager.getPages();
    const cur = pages[idx];
    if (cur) {
      syncNavState(idx, pages.length, cur.dataset.label || cur.id.toUpperCase());
    }
  }
})();
