/**
 * Frontend Controller (`nav-controller.js`)
 * Minimalist corner navigation, right-edge page rail, live counter, and
 * non-blocking Dark Obsidian Silhouette MENU dropdown.
 */
(function () {
  const menuWrap = document.getElementById('corner-menu-wrap');
  const menuBtn = document.getElementById('menu-toggle');
  const menuDropdown = document.getElementById('menu-dropdown');
  const railButtons = Array.from(document.querySelectorAll('.rail-tick'));
  const menuLinks = Array.from(document.querySelectorAll('.menu-page-link'));
  const counterNum = document.getElementById('counter-num');
  const counterLabel = document.getElementById('counter-label');
  const scrollHint = document.getElementById('corner-scroll-hint');

  let isOpen = false;

  function openDropdown() {
    if (!menuDropdown || isOpen) return;
    isOpen = true;
    menuDropdown.hidden = false;
    requestAnimationFrame(() => menuDropdown.classList.add('is-open'));
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDropdown() {
    if (!menuDropdown || !isOpen) return;
    isOpen = false;
    menuDropdown.classList.remove('is-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => {
      if (!isOpen) menuDropdown.hidden = true;
    }, 220);
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isOpen) closeDropdown();
      else openDropdown();
    });
  }

  // Click anywhere outside the dropdown closes it cleanly
  document.addEventListener('click', (e) => {
    if (!isOpen || !menuWrap) return;
    if (!menuWrap.contains(e.target)) {
      closeDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closeDropdown();
      if (menuBtn) menuBtn.focus();
    }
  });

  // Right-edge rail navigation
  railButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.pageIndex);
      if (!Number.isNaN(idx) && window.JMPager) {
        window.JMPager.go(idx);
      }
    });
  });

  // Dropdown page links snap to target page & close dropdown
  menuLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const idx = Number(link.dataset.pageIndex);
      closeDropdown();
      if (!Number.isNaN(idx) && window.JMPager) {
        e.preventDefault();
        window.JMPager.go(idx);
      }
    });
  });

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

  document.addEventListener('pagechange', (e) => {
    const { index, total, label } = e.detail;
    syncNavState(index, total, label);
    closeDropdown();
  });

  if (window.JMPager) {
    const idx = window.JMPager.getIndex();
    const pages = window.JMPager.getPages();
    const cur = pages[idx];
    if (cur) {
      syncNavState(idx, pages.length, cur.dataset.label || cur.id.toUpperCase());
    }
  }
})();
