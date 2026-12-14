/**
 * Static Hero Shadow & Card-Face Lighting WebGL1 Shaders
 *
 * Keeps the SPENCER / MILANO playing card 100% still and rock-solid — zero 3D
 * tilt, zero hover lift, zero pointer wobble — while projecting an authentic
 * directional down-left SDF cast shadow onto the crimson circle, bars, and paper,
 * plus subtle paper-grain relief & top-right studio falloff on the card face.
 *
 * Renders once on load, resize, font load, and theme switch (zero continuous CPU/GPU draw).
 */
(function () {
  const shadowCanvas = document.getElementById('hero-shadow-canvas');
  const lightCanvas = document.getElementById('card-light-canvas');
  const cardEl = document.getElementById('joker-card');
  const heroEl = document.getElementById('home');
  if (!shadowCanvas || !lightCanvas || !cardEl || !heroEl) return;

  const VERT_SRC = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Analytical 3-tier directional SDF cast shadow (top-right light -> down-left shadow)
  const SHADOW_FRAG = `
    precision mediump float;

    uniform vec2  u_res;
    uniform vec2  u_center;
    uniform vec2  u_size;
    uniform vec2  u_light;
    uniform float u_rot;
    uniform float u_radius;
    uniform float u_height;
    uniform float u_dark;

    float sdRoundBox(vec2 p, vec2 b, float r) {
      vec2 q = abs(p) - b + r;
      return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    }

    mat2 rot2(float a) {
      float c = cos(a), s = sin(a);
      return mat2(c, -s, s, c);
    }

    float shadowLayer(vec2 px, float h, float blur, float spread) {
      vec2 off = vec2(-u_light.x * 1.2, u_light.y * 0.95) * h;
      // GLSL mat2 is column-major: rot2(u_rot) performs inverse clockwise CSS rotation
      vec2 p = rot2(u_rot) * (px - (u_center + off));
      float d = sdRoundBox(p, u_size * 0.5 + spread, u_radius + spread);
      return 1.0 - smoothstep(-blur, blur, d);
    }

    void main() {
      vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
      float h = max(u_height, 14.0);

      float contact = shadowLayer(px, h * 0.22, 6.0, 0.0);
      float primary = shadowLayer(px, h * 1.28, h * 1.45, 2.0);
      float ambient = shadowLayer(px, h * 2.25, h * 2.9, 12.0);

      float s = 0.58 * contact + 0.54 * primary + 0.28 * ambient;
      float alpha = clamp(s, 0.0, mix(0.84, 0.94, u_dark));

      vec3 tint = mix(vec3(0.09, 0.055, 0.03), vec3(0.015, 0.012, 0.01), u_dark);
      gl_FragColor = vec4(tint * alpha, alpha);
    }
  `;

  // Static card-face procedural paper relief, top-right lighting, aged border & inner frame shade
  const LIGHT_FRAG = `
    precision mediump float;

    uniform vec2 u_res;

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

    float paperHeight(vec2 p) {
      return vnoise(p * 140.0) * 0.55 + vnoise(p * 42.0) * 0.30 + vnoise(p * 14.0) * 0.15;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res;
      vec2 uvTop = vec2(uv.x, 1.0 - uv.y);

      vec2 e = vec2(1.4 / u_res.x, 1.4 / u_res.y);
      float h0 = paperHeight(uvTop);
      float hx = paperHeight(uvTop + vec2(e.x, 0.0));
      float hy = paperHeight(uvTop + vec2(0.0, e.y));
      vec3 n = normalize(vec3((h0 - hx) * 1.45, (h0 - hy) * 1.45, 1.0));

      vec3 ldir = normalize(vec3(0.55, -0.58, 0.85));
      float diff = dot(n, ldir);

      float planeGrad = dot(uvTop - 0.5, normalize(vec2(0.65, -0.75))) * 0.22;

      float edgeDist = min(min(uvTop.x, 1.0 - uvTop.x), min(uvTop.y, 1.0 - uvTop.y));
      float edgeShade = (1.0 - smoothstep(0.0, 0.095, edgeDist)) * 0.26;
      float cornerDist = length(max(abs(uvTop - 0.5) - vec2(0.36, 0.38), 0.0));
      float cornerShade = smoothstep(0.0, 0.19, cornerDist) * 0.18;

      vec2 frameD = abs(abs(uvTop - 0.5) - vec2(0.455, 0.468));
      float innerFrameShade = (1.0 - smoothstep(0.0, 0.018, min(frameD.x, frameD.y))) * 0.075;

      vec2 specPos = vec2(0.64, 0.24);
      float spec = exp(-dot(uvTop - specPos, uvTop - specPos) * 5.5) * 0.14;

      float lum = 0.50 + (diff - 0.62) * 0.34 + planeGrad + spec - edgeShade - cornerShade - innerFrameShade;
      vec3 col = vec3(clamp(lum, 0.12, 0.88));
      col += vec3(0.018, 0.008, -0.012) * (spec + planeGrad);
      gl_FragColor = vec4(col, 0.88);
    }
  `;

  function initProgram(canvas, fragSrc, premultipliedAlpha) {
    const gl =
      canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha,
        powerPreference: 'low-power',
      }) || canvas.getContext('experimental-webgl');
    if (!gl) return null;

    function makeShader(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    const vs = makeShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = makeShader(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    return { gl, prog };
  }

  const shadowCtx = initProgram(shadowCanvas, SHADOW_FRAG, true);
  const lightCtx = initProgram(lightCanvas, LIGHT_FRAG, false);
  if (!shadowCtx || !lightCtx) {
    shadowCanvas.remove();
    lightCanvas.remove();
    return;
  }

  document.documentElement.classList.add('has-hero-shader');

  const sGL = shadowCtx.gl;
  const sP = shadowCtx.prog;
  const sUni = {
    res: sGL.getUniformLocation(sP, 'u_res'),
    center: sGL.getUniformLocation(sP, 'u_center'),
    size: sGL.getUniformLocation(sP, 'u_size'),
    light: sGL.getUniformLocation(sP, 'u_light'),
    rot: sGL.getUniformLocation(sP, 'u_rot'),
    radius: sGL.getUniformLocation(sP, 'u_radius'),
    height: sGL.getUniformLocation(sP, 'u_height'),
    dark: sGL.getUniformLocation(sP, 'u_dark'),
  };

  const lGL = lightCtx.gl;
  const lUniRes = lGL.getUniformLocation(lightCtx.prog, 'u_res');

  function getStaticRotRad() {
    const w = window.innerWidth;
    const deg = w <= 560 ? 3.2 : w <= 900 ? 4.0 : 8.5;
    return (deg * Math.PI) / 180;
  }

  function renderStatic() {
    const heroRect = heroEl.getBoundingClientRect();
    const stageRect = cardEl.parentElement.getBoundingClientRect();
    const w = cardEl.offsetWidth || 360;
    const h = cardEl.offsetHeight || 520;
    const cx = stageRect.left - heroRect.left + stageRect.width * 0.5;
    const cy = stageRect.top - heroRect.top + stageRect.height * 0.5;

    const sw = Math.max(1, Math.round(heroRect.width));
    const sh = Math.max(1, Math.round(heroRect.height));
    if (shadowCanvas.width !== sw || shadowCanvas.height !== sh) {
      shadowCanvas.width = sw;
      shadowCanvas.height = sh;
      sGL.viewport(0, 0, sw, sh);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const lw = Math.max(1, Math.round(w * dpr));
    const lh = Math.max(1, Math.round(h * dpr));
    if (lightCanvas.width !== lw || lightCanvas.height !== lh) {
      lightCanvas.width = lw;
      lightCanvas.height = lh;
      lGL.viewport(0, 0, lw, lh);
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark' ? 1.0 : 0.0;

    sGL.clearColor(0, 0, 0, 0);
    sGL.clear(sGL.COLOR_BUFFER_BIT);
    sGL.uniform2f(sUni.res, shadowCanvas.width, shadowCanvas.height);
    sGL.uniform2f(sUni.center, cx, cy);
    sGL.uniform2f(sUni.size, w, h);
    sGL.uniform2f(sUni.light, 0.92, 0.88);
    sGL.uniform1f(sUni.rot, getStaticRotRad());
    sGL.uniform1f(sUni.radius, 20);
    sGL.uniform1f(sUni.height, 22);
    sGL.uniform1f(sUni.dark, isDark);
    sGL.drawArrays(sGL.TRIANGLES, 0, 3);

    lGL.clearColor(0.5, 0.5, 0.5, 0.0);
    lGL.clear(lGL.COLOR_BUFFER_BIT);
    lGL.uniform2f(lUniRes, lightCanvas.width, lightCanvas.height);
    lGL.drawArrays(lGL.TRIANGLES, 0, 3);
  }

  window.addEventListener('resize', renderStatic, { passive: true });
  document.addEventListener('pagechange', (e) => {
    if (e.detail?.id === 'home') renderStatic();
  });

  const themeObs = new MutationObserver(renderStatic);
  themeObs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(renderStatic);
  }

  renderStatic();
})();
