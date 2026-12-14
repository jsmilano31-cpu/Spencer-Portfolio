/**
 * JM. Editorial Paper & Film-Grain WebGL1 Shader (L0 — Warm Light Paper Only)
 * Renders procedural paper fibers, organic mottle, faint warm stains, edge
 * vignette, subtle cursor light, and gentle 24fps film grain.
 */
(function () {
  const canvas = document.getElementById('paper-canvas');
  if (!canvas) return;

  window.JMPointer = window.JMPointer || { x: 0.5, y: 0.5, active: false };

  const gl =
    canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    }) || canvas.getContext('experimental-webgl');

  function fallback() {
    document.documentElement.classList.add('no-webgl');
    canvas.remove();
  }

  if (!gl) {
    fallback();
    return;
  }

  const VERT_SRC = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision mediump float;

    uniform vec2  u_res;
    uniform vec2  u_mouse;
    uniform float u_mouse_strength;
    uniform float u_scroll;
    uniform float u_grain_seed;

    float hash(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 4; i++) {
        v += amp * vnoise(p);
        p = rot * p * 2.02 + vec2(17.1, 31.7);
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res;
      vec2 p = (gl_FragCoord.xy + vec2(0.0, -u_scroll * 0.35)) / 920.0;

      float fibers = fbm(p * vec2(34.0, 7.5)) * 0.68 + fbm(p * vec2(9.0, 28.0) + 6.4) * 0.32;
      float mottle = fbm(p * 2.15 + 1.3);
      float stains = smoothstep(0.58, 0.79, fbm(p * 1.25 + 4.7));

      vec2 d = (uv - 0.5) * vec2(1.22, 1.38);
      float vig = smoothstep(1.08, 0.24, length(d));

      vec2 mpos = vec2(u_mouse.x, 1.0 - u_mouse.y);
      vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
      vec2 diff = (uv - mpos) * aspect;
      float light = exp(-dot(diff, diff) * 3.8) * u_mouse_strength;

      float grain = hash(gl_FragCoord.xy + vec2(u_grain_seed * 13.7, u_grain_seed * 29.3)) - 0.5;

      vec3 col = vec3(0.918, 0.898, 0.863); // Warm editorial paper #EAE5DC
      col *= (0.925 + 0.085 * mottle) * (1.0 - 0.055 * fibers);
      col -= stains * vec3(0.048, 0.056, 0.072);
      col *= mix(0.84, 1.0, vig);
      col += light * vec3(0.045, 0.036, 0.020);
      col += grain * 0.044;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    fallback();
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    fallback();
    return;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const locPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(locPos);
  gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
  const uMouseStrength = gl.getUniformLocation(prog, 'u_mouse_strength');
  const uScroll = gl.getUniformLocation(prog, 'u_scroll');
  const uGrainSeed = gl.getUniformLocation(prog, 'u_grain_seed');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    mx: 0.5,
    my: 0.5,
    mStrength: 0.0,
    lastFrame: 0,
    grainSeed: 1.0,
    scroll: window.scrollY || 0,
    rafId: null,
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function drawFrame() {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, state.mx, state.my);
    gl.uniform1f(uMouseStrength, prefersReducedMotion ? 0.0 : state.mStrength);
    gl.uniform1f(uScroll, state.scroll);
    gl.uniform1f(uGrainSeed, state.grainSeed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function tick(now) {
    state.rafId = null;
    if (document.hidden) return;

    const dt = now - state.lastFrame;
    if (dt < 1000 / 24) {
      state.rafId = requestAnimationFrame(tick);
      return;
    }
    state.lastFrame = now;

    const ptr = window.JMPointer;
    state.mx += (ptr.x - state.mx) * 0.14;
    state.my += (ptr.y - state.my) * 0.14;
    const goalStrength = ptr.active ? 1.0 : 0.25;
    state.mStrength += (goalStrength - state.mStrength) * 0.08;

    state.scroll = window.scrollY || 0;
    state.grainSeed = (state.grainSeed + 1.0) % 240.0;

    drawFrame();
    state.rafId = requestAnimationFrame(tick);
  }

  function start() {
    resize();
    if (prefersReducedMotion) {
      drawFrame();
      return;
    }
    if (!state.rafId) state.rafId = requestAnimationFrame(tick);
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      window.JMPointer.x = e.clientX / Math.max(window.innerWidth, 1);
      window.JMPointer.y = e.clientY / Math.max(window.innerHeight, 1);
      window.JMPointer.active = true;
    },
    { passive: true }
  );
  window.addEventListener('pointerleave', () => {
    window.JMPointer.active = false;
  });

  window.addEventListener('resize', () => {
    resize();
    if (prefersReducedMotion) drawFrame();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !prefersReducedMotion && !state.rafId) {
      state.lastFrame = 0;
      state.rafId = requestAnimationFrame(tick);
    }
  });

  start();
})();
