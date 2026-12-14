/**
 * JM. Full-Screen 6-Page Snap Pager (`pager.js`)
 * Transforms `#page-track` cleanly one viewport (`100dvh`) per scroll gesture,
 * swipe, or key press — with trackpad momentum suppression, inner-scroll
 * respect, hash routing, short-screen fallback (< 560px height), and
 * `?fitcheck=1` automated overflow telemetry.
 */
(function () {
  const viewport = document.getElementById('page-viewport');
  const track = document.getElementById('page-track');
  if (!viewport || !track) return;

  const pages = Array.from(track.querySelectorAll(':scope > .page'));
  if (!pages.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = prefersReducedMotion ? 0 : 860;
  const WHEEL_THRESHOLD = 42;
  const COOLDOWN_QUIET_MS = 180;
  const SWIPE_THRESHOLD = 50;

  let index = 0;
  let locked = false;
  let cooldown = false;
  let wheelAcc = 0;
  let quietTimer = null;
  let freeScrollMode = false;

  const isOverlayOpen = () =>
    document.documentElement.classList.contains('has-overlay-open') ||
    Array.from(document.querySelectorAll('.modal-backdrop')).some((m) => !m.hidden);

  function checkFreeScrollMode() {
    const shouldFree = window.innerHeight < 560;
    if (shouldFree !== freeScrollMode) {
      freeScrollMode = shouldFree;
      document.documentElement.classList.toggle('is-free-scroll', freeScrollMode);
      if (freeScrollMode) {
        track.style.transform = 'none';
      } else {
        applyTransform(index, true);
      }
    }
  }

  function applyTransform(i, instant) {
    if (freeScrollMode) return;
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
    if (instant || prefersReducedMotion) {
      track.classList.add('is-instant');
      track.style.transform = `translate3d(0, ${-i * 100}dvh, 0)`;
      void track.offsetHeight;
      track.classList.remove('is-instant');
    } else {
      track.style.transform = `translate3d(0, ${-i * 100}dvh, 0)`;
    }
  }

  function announcePage(i) {
    const page = pages[i];
    pages.forEach((p, k) => {
      const active = k === i;
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-hidden', active || freeScrollMode ? 'false' : 'true');
    });

    if (page.id && location.hash !== `#${page.id}`) {
      try {
        history.replaceState(null, '', `#${page.id}`);
      } catch {
        // Ignore restricted history contexts
      }
    }

    document.dispatchEvent(
      new CustomEvent('pagechange', {
        detail: {
          index: i,
          total: pages.length,
          id: page.id,
          label: page.dataset.label || page.id.toUpperCase(),
        },
      })
    );
  }

  function go(targetIndex, opts = {}) {
    const nextIdx = Math.max(0, Math.min(pages.length - 1, targetIndex));
    if (freeScrollMode) {
      index = nextIdx;
      pages[nextIdx].scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      announcePage(nextIdx);
      return;
    }

    if (nextIdx === index && !opts.force) return;
    if (locked && !opts.force) return;

    locked = !opts.instant && DURATION > 0;
    index = nextIdx;
    wheelAcc = 0;

    applyTransform(index, Boolean(opts.instant));
    announcePage(index);

    if (locked) {
      setTimeout(() => {
        locked = false;
        cooldown = true;
        clearTimeout(quietTimer);
        quietTimer = setTimeout(() => {
          cooldown = false;
          wheelAcc = 0;
        }, COOLDOWN_QUIET_MS);
      }, DURATION);
    }
  }

  function goById(id, opts = {}) {
    const clean = String(id || '').replace(/^#/, '');
    const found = pages.findIndex((p) => p.id === clean);
    if (found !== -1) go(found, opts);
  }

  function canInnerScroll(target, deltaY) {
    let el = target;
    while (el && el !== document.body && el !== viewport) {
      if (el instanceof HTMLElement) {
        const style = getComputedStyle(el);
        const overflowY = style.overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
          if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 2) return true;
          if (deltaY < 0 && el.scrollTop > 2) return true;
        }
      }
      el = el.parentElement;
    }
    return false;
  }

  // Wheel gesture with trackpad inertia suppression
  window.addEventListener(
    'wheel',
    (e) => {
      if (freeScrollMode || isOverlayOpen()) return;

      // Let horizontal gestures (e.g., Projects deck trackpad scroll) work naturally
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15) return;

      // Let inner scrollable controls (textarea, etc.) scroll until boundary
      if (canInnerScroll(e.target, e.deltaY)) return;

      e.preventDefault();

      if (locked) return;

      if (cooldown) {
        clearTimeout(quietTimer);
        quietTimer = setTimeout(() => {
          cooldown = false;
          wheelAcc = 0;
        }, COOLDOWN_QUIET_MS);
        return;
      }

      wheelAcc += e.deltaY;
      clearTimeout(quietTimer);
      quietTimer = setTimeout(() => {
        wheelAcc = 0;
      }, 140);

      if (wheelAcc >= WHEEL_THRESHOLD) {
        go(index + 1);
      } else if (wheelAcc <= -WHEEL_THRESHOLD) {
        go(index - 1);
      }
    },
    { passive: false }
  );

  // Touch vertical swipe handling (leaves horizontal swipes for Projects deck)
  let touchStartX = 0;
  let touchStartY = 0;
  let touchActive = false;

  viewport.addEventListener(
    'touchstart',
    (e) => {
      if (freeScrollMode || isOverlayOpen() || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchActive = true;
    },
    { passive: true }
  );

  viewport.addEventListener(
    'touchend',
    (e) => {
      if (!touchActive || freeScrollMode || isOverlayOpen()) return;
      touchActive = false;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      // Only snap on clear vertical swipes
      if (Math.abs(dy) >= SWIPE_THRESHOLD && Math.abs(dy) > Math.abs(dx) * 1.25) {
        if (canInnerScroll(e.target, -dy)) return;
        if (dy < 0) go(index + 1);
        else go(index - 1);
      }
    },
    { passive: true }
  );

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (freeScrollMode || isOverlayOpen()) return;
    const tag = (e.target && e.target.tagName) || '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;
    if (isTyping) return;

    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey && tag !== 'BUTTON' && tag !== 'A')) {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      go(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      go(pages.length - 1);
    }
  });

  // Tabbing into an element on another page navigates cleanly to that page
  document.addEventListener('focusin', (e) => {
    if (freeScrollMode || isOverlayOpen()) return;
    const targetPage = e.target instanceof Element ? e.target.closest('.page') : null;
    if (!targetPage) return;
    const targetIdx = pages.indexOf(targetPage);
    if (targetIdx !== -1 && targetIdx !== index) {
      go(targetIdx);
    }
  });

  // Intercept internal #page anchor clicks anywhere on the page
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const targetId = hash.slice(1);
    const found = pages.findIndex((p) => p.id === targetId);
    if (found !== -1) {
      e.preventDefault();
      go(found);
    }
  });

  window.addEventListener('hashchange', () => {
    if (location.hash) goById(location.hash);
  });

  // Never allow accidental native scroll on the fixed snap container
  viewport.addEventListener(
    'scroll',
    () => {
      if (!freeScrollMode && (viewport.scrollTop !== 0 || viewport.scrollLeft !== 0)) {
        viewport.scrollTop = 0;
        viewport.scrollLeft = 0;
      }
    },
    { passive: true }
  );

  // Update active indicator when scrolling in short-screen fallback mode
  window.addEventListener(
    'scroll',
    () => {
      if (!freeScrollMode) {
        if (window.scrollY !== 0) window.scrollTo(0, 0);
        return;
      }
      const mid = window.scrollY + window.innerHeight * 0.45;
      let best = 0;
      pages.forEach((p, i) => {
        if (p.offsetTop <= mid) best = i;
      });
      if (best !== index) {
        index = best;
        announcePage(best);
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    checkFreeScrollMode();
    if (!freeScrollMode) applyTransform(index, true);
  });

  // Expose public pager API
  window.JMPager = {
    go,
    goById,
    next: () => go(index + 1),
    prev: () => go(index - 1),
    getIndex: () => index,
    getCount: () => pages.length,
    getPages: () => pages,
  };

  // Optional automated fitcheck telemetry (?fitcheck=1)
  function runFitCheck() {
    if (!new URLSearchParams(location.search).has('fitcheck')) return;
    const report = pages.map((p) => {
      const inner = p.querySelector('.page-inner, .page-inner-wide') || p;
      const rect = p.getBoundingClientRect();
      const overflowY = Math.round(inner.scrollHeight - rect.height);
      const overflowX = Math.round(inner.scrollWidth - rect.width);
      return {
        id: p.id,
        viewportH: Math.round(rect.height),
        contentH: Math.round(inner.scrollHeight),
        overflowY,
        overflowX,
        ok: overflowY <= 4 && overflowX <= 2,
      };
    });
    document.documentElement.dataset.fitcheck = JSON.stringify(report);
    console.log('FITCHECK:', JSON.stringify(report));
  }

  // Initial boot
  checkFreeScrollMode();
  const initialHash = location.hash ? location.hash.slice(1) : '';
  const startIdx = initialHash ? Math.max(0, pages.findIndex((p) => p.id === initialHash)) : 0;
  index = startIdx;
  applyTransform(index, true);
  announcePage(index);

  window.addEventListener('load', () => {
    setTimeout(runFitCheck, 350);
  });
})();
