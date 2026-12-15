/**
 * Frontend Controller (`nav-controller.js`)
 * Minimalist corner navigation, right-edge page rail, live counter, and
 * Gooey Plus (+) liquid icon reveal menu with hover blob sync.
 */
(function () {
  const gooeyNav = document.getElementById('gooey-nav');
  const menuBtn = document.getElementById('menu-toggle');
  const gooeyItems = Array.from(document.querySelectorAll('.gooey-item'));
  const gooeyPageItems = Array.from(document.querySelectorAll('.gooey-item[data-page-index]'));
  const railButtons = Array.from(document.querySelectorAll('.rail-tick'));
  const counterNum = document.getElementById('counter-num');
  const counterLabel = document.getElementById('counter-label');
  const scrollHint = document.getElementById('corner-scroll-hint');

  const blobMap = new Map();
  document.querySelectorAll('.gooey-sat-blob[data-blob]').forEach((blob) => {
    blobMap.set(blob.dataset.blob, blob);
  });

  let isOpen = false;

  function clearBlobHovers() {
    blobMap.forEach((b) => b.classList.remove('is-hovered'));
  }

  function openMenu() {
    if (!gooeyNav || isOpen) return;
    isOpen = true;
    gooeyNav.classList.add('is-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    gooeyItems.forEach((item) => item.setAttribute('tabindex', '0'));
  }

  function closeMenu() {
    if (!gooeyNav || !isOpen) return;
    isOpen = false;
    gooeyNav.classList.remove('is-open');
    clearBlobHovers();
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    gooeyItems.forEach((item) => item.setAttribute('tabindex', '-1'));
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isOpen) closeMenu();
      else openMenu();
    });

    menuBtn.addEventListener('mouseenter', () => gooeyNav && gooeyNav.classList.add('is-hub-hovered'));
    menuBtn.addEventListener('mouseleave', () => gooeyNav && gooeyNav.classList.remove('is-hub-hovered'));
  }

  // Synchronize crisp icon hover/focus with its underlying SVG-filtered liquid blob
  gooeyItems.forEach((item) => {
    const blob = blobMap.get(item.dataset.blob);
    if (blob) {
      const enter = () => blob.classList.add('is-hovered');
      const leave = () => blob.classList.remove('is-hovered');
      item.addEventListener('mouseenter', enter);
      item.addEventListener('mouseleave', leave);
      item.addEventListener('focus', enter);
      item.addEventListener('blur', leave);
    }

    item.addEventListener('click', (e) => {
      const rawIdx = item.dataset.pageIndex;
      closeMenu();
      if (rawIdx !== undefined && window.JMPager) {
        const idx = Number(rawIdx);
        if (!Number.isNaN(idx)) {
          e.preventDefault();
          window.JMPager.go(idx);
        }
      }
    });
  });

  // Click anywhere outside the gooey orbs closes cleanly
  document.addEventListener('click', (e) => {
    if (!isOpen || !gooeyNav) return;
    const hitTrigger = menuBtn && menuBtn.contains(e.target);
    const hitItem = gooeyItems.some((el) => el.contains(e.target));
    if (!hitTrigger && !hitItem) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closeMenu();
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

    gooeyPageItems.forEach((link) => {
      const active = Number(link.dataset.pageIndex) === index;
      link.classList.toggle('is-active', active);
      link.setAttribute('aria-current', active ? 'page' : 'false');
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
    closeMenu();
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
