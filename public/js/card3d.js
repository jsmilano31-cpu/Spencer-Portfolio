/**
 * Interactive 3D Tilt & Layered Parallax for the Vintage Joker Playing Card.
 * Preserves the signature ~8.5deg editorial resting tilt while responding
 * smoothly to pointer coordinates with multi-depth inner parallax.
 */
(function () {
  const scene = document.getElementById('joker-card-scene');
  const card = document.getElementById('joker-card');
  if (!scene || !card) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const portraitLayer = document.getElementById('joker-portrait-layer');
  const signatureLayer = document.getElementById('joker-signature');
  const crimsonCircle = document.getElementById('parallax-crimson');
  const compassStar = document.getElementById('parallax-star');

  const isMobileViewport = () => window.innerWidth <= 900;
  const baseRotateZ = () => (isMobileViewport() ? 4.5 : 8.5);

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
    if (state.rafId !== null) return;
    state.rafId = requestAnimationFrame(tick);
  }

  function tick() {
    const ease = state.hovering ? 0.14 : 0.08;
    state.currentRX += (state.targetRX - state.currentRX) * ease;
    state.currentRY += (state.targetRY - state.currentRY) * ease;
    state.currentPX += (state.targetPX - state.currentPX) * ease;
    state.currentPY += (state.targetPY - state.currentPY) * ease;

    const rz = baseRotateZ() - state.currentRY * 0.12;
    const lift = state.hovering ? -6 : 0;

    card.style.transform =
      `translate3d(0, ${lift.toFixed(2)}px, 0) ` +
      `rotateZ(${rz.toFixed(2)}deg) ` +
      `rotateX(${state.currentRX.toFixed(2)}deg) ` +
      `rotateY(${state.currentRY.toFixed(2)}deg)`;

    if (portraitLayer) {
      portraitLayer.style.transform =
        `translate3d(${(state.currentPX * 8).toFixed(2)}px, ${(state.currentPY * 6).toFixed(2)}px, 14px)`;
    }

    if (signatureLayer) {
      signatureLayer.style.transform =
        `translate3d(${(state.currentPX * 14).toFixed(2)}px, ${(state.currentPY * 10).toFixed(2)}px, 26px)`;
    }

    if (crimsonCircle) {
      crimsonCircle.style.transform =
        `translate3d(${(-state.currentPX * 16).toFixed(2)}px, ${(-state.currentPY * 14).toFixed(2)}px, 0)`;
    }

    if (compassStar) {
      compassStar.setAttribute(
        'transform',
        `translate(${(596 - state.currentPX * 10).toFixed(1)} ${(312 - state.currentPY * 10).toFixed(1)})`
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
      state.rafId = null;
      return;
    }

    state.rafId = requestAnimationFrame(tick);
  }

  function handlePointerMove(e) {
    const rect = card.getBoundingClientRect();
    const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);

    state.hovering = true;
    state.targetRY = nx * 12;
    state.targetRX = -ny * 10;
    state.targetPX = nx;
    state.targetPY = ny;

    card.classList.add('is-interacting');
    card.style.setProperty('--mx', `${((nx + 1) * 50).toFixed(1)}%`);
    card.style.setProperty('--my', `${((ny + 1) * 50).toFixed(1)}%`);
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

  // Subtle ambient hero parallax when moving cursor across the hero section
  const hero = document.getElementById('home');
  if (hero) {
    hero.addEventListener('pointermove', (e) => {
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

  window.addEventListener('resize', () => {
    if (!state.hovering) {
      card.style.transform = `rotateZ(${baseRotateZ()}deg)`;
    }
  });
})();
