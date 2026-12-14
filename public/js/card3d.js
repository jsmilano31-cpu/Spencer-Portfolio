/**
 * Interactive 3D Tilt & Layered Parallax for the Vintage Joker Playing Card.
 * Shares live geometry, rotation, tilt & lift on `window.JMCard` so
 * `hero-light.js` can project an exact directional WebGL shadow onto the
 * crimson circle, bars, and paper behind the card, and pauses cleanly when
 * the Hero page is not active.
 */
(function () {
  const scene = document.getElementById('joker-card-scene');
  const card = document.getElementById('joker-card');
  if (!scene || !card) return;

  window.JMPointer = window.JMPointer || { x: 0.5, y: 0.5, active: false };
  window.JMCard = window.JMCard || {
    cx: 0,
    cy: 0,
    w: 360,
    h: 520,
    rot: (8.5 * Math.PI) / 180,
    rx: 0,
    ry: 0,
    lift: 22,
    radius: 20,
    dirty: true,
    animating: false,
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shadowLayer = document.getElementById('joker-card-shadow');
  const portraitLayer = document.getElementById('joker-portrait-layer');
  const signatureLayer = document.getElementById('joker-signature');
  const crimsonCircle = document.getElementById('parallax-crimson');
  const compassStar = document.getElementById('parallax-star');

  const isMobileViewport = () => window.innerWidth <= 900;
  const baseRotateZ = () => (isMobileViewport() ? 4.0 : 8.5);
  const degToRad = (d) => (d * Math.PI) / 180;

  let heroActive = true;

  if (prefersReducedMotion) {
    window.JMCard.rot = degToRad(baseRotateZ());
    return;
  }

  const state = {
    targetRX: 0,
    targetRY: 0,
    currentRX: 0,
    currentRY: 0,
    targetPX: 0,
    targetPY: 0,
    currentPX: 0,
    currentPY: 0,
    hovering: false,
    rafId: null,
  };

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function startLoop() {
    if (!heroActive || state.rafId !== null) return;
    window.JMCard.animating = true;
    state.rafId = requestAnimationFrame(tick);
  }

  function syncShaderState(rzDeg, liftPx) {
    window.JMCard.rot = degToRad(rzDeg);
    window.JMCard.rx = degToRad(state.currentRX);
    window.JMCard.ry = degToRad(state.currentRY);
    window.JMCard.lift = 22 + Math.abs(liftPx) * 1.4;
    window.JMCard.dirty = true;
    if (window.JMHeroLight) window.JMHeroLight.tick();
  }

  function tick() {
    if (!heroActive) {
      state.rafId = null;
      window.JMCard.animating = false;
      return;
    }

    const ease = state.hovering ? 0.14 : 0.08;
    state.currentRX += (state.targetRX - state.currentRX) * ease;
    state.currentRY += (state.targetRY - state.currentRY) * ease;
    state.currentPX += (state.targetPX - state.currentPX) * ease;
    state.currentPY += (state.targetPY - state.currentPY) * ease;

    const rz = baseRotateZ() - state.currentRY * 0.12;
    const lift = state.hovering ? -8 : 0;

    card.style.transform =
      `translate3d(0, ${lift.toFixed(2)}px, 0) ` +
      `rotateZ(${rz.toFixed(2)}deg) ` +
      `rotateX(${state.currentRX.toFixed(2)}deg) ` +
      `rotateY(${state.currentRY.toFixed(2)}deg)`;

    card.style.setProperty('--ry', state.currentRY.toFixed(2));
    syncShaderState(rz, lift);

    // Fallback CSS shadow movement when WebGL hero shader is absent
    if (shadowLayer) {
      const sx = -20 - state.currentRY * 2.2;
      const sy = 26 + state.currentRX * 2.2 + (state.hovering ? 10 : 0);
      shadowLayer.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, -36px) scale(0.98)`;
    }

    if (portraitLayer) {
      portraitLayer.style.transform =
        `translate3d(${(state.currentPX * 6).toFixed(2)}px, ${(state.currentPY * 4.5).toFixed(2)}px, 14px)`;
    }

    if (signatureLayer) {
      signatureLayer.style.transform =
        `translate3d(${(state.currentPX * 12).toFixed(2)}px, ${(state.currentPY * 8).toFixed(2)}px, 28px) rotate(-4deg)`;
    }

    if (crimsonCircle) {
      crimsonCircle.style.transform =
        `translate3d(${(-state.currentPX * 14).toFixed(2)}px, ${(-state.currentPY * 12).toFixed(2)}px, 0)`;
    }

    if (compassStar) {
      compassStar.setAttribute(
        'transform',
        `translate(${(592 - state.currentPX * 9).toFixed(1)} ${(312 - state.currentPY * 9).toFixed(1)})`
      );
    }

    const settled =
      !state.hovering &&
      Math.abs(state.currentRX) < 0.04 &&
      Math.abs(state.currentRY) < 0.04 &&
      Math.abs(state.currentPX) < 0.01 &&
      Math.abs(state.currentPY) < 0.01;

    if (settled) {
      state.currentRX = 0;
      state.currentRY = 0;
      state.currentPX = 0;
      state.currentPY = 0;
      card.style.transform = `rotateZ(${baseRotateZ()}deg)`;
      card.style.setProperty('--ry', '0');
      syncShaderState(baseRotateZ(), 0);
      window.JMCard.animating = false;
      state.rafId = null;
      return;
    }

    state.rafId = requestAnimationFrame(tick);
  }

  function updateGlobalPointer(e) {
    window.JMPointer.x = e.clientX / Math.max(window.innerWidth, 1);
    window.JMPointer.y = e.clientY / Math.max(window.innerHeight, 1);
    window.JMPointer.active = true;
  }

  function handlePointerMove(e) {
    if (!heroActive) return;
    updateGlobalPointer(e);
    const rect = card.getBoundingClientRect();
    const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);

    state.hovering = true;
    state.targetRY = nx * 12;
    state.targetRX = -ny * 10;
    state.targetPX = nx;
    state.targetPY = ny;

    card.classList.add('is-interacting');
    card.style.setProperty('--lx', `${((nx + 1) * 50).toFixed(1)}%`);
    card.style.setProperty('--ly', `${((ny + 1) * 50).toFixed(1)}%`);
    startLoop();
  }

  function handlePointerLeave() {
    state.hovering = false;
    state.targetRX = 0;
    state.targetRY = 0;
    state.targetPX = 0;
    state.targetPY = 0;
    card.classList.remove('is-interacting');
    startLoop();
  }

  scene.addEventListener('pointermove', handlePointerMove);
  scene.addEventListener('pointerleave', handlePointerLeave);

  const hero = document.getElementById('home');
  if (hero) {
    hero.addEventListener('pointermove', (e) => {
      if (!heroActive) return;
      updateGlobalPointer(e);
      if (state.hovering) return;
      const rect = hero.getBoundingClientRect();
      const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      state.targetRY = nx * 3.5;
      state.targetRX = -ny * 3.0;
      state.targetPX = nx * 0.45;
      state.targetPY = ny * 0.45;
      startLoop();
    });

    hero.addEventListener('pointerleave', handlePointerLeave);
  }

  document.addEventListener('pagechange', (e) => {
    heroActive = e.detail?.id === 'home';
    if (!heroActive && state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
      window.JMCard.animating = false;
    }
  });

  window.addEventListener('resize', () => {
    if (!state.hovering) {
      card.style.transform = `rotateZ(${baseRotateZ()}deg)`;
      syncShaderState(baseRotateZ(), 0);
    }
  });
})();
