/**
 * Hero Shadow & Card-Face Lighting WebGL1 Shaders
 *
 * 1. Cast Shadow Canvas (`#hero-shadow-canvas`):
 *    Sits ABOVE the crimson circle, torn sheets, and ink bars, and BELOW the Joker card.
 *    Uses an analytical rounded-box SDF (3 physical layers: tight contact shadow,
 *    primary directional down-left cast shadow, wide ambient falloff) driven by
 *    window.JMCard geometry + 3D tilt, darkening whatever hero layer it falls over.
 *
 * 2. Card-Face Light & Paper-Relief Canvas (`#card-light-canvas`):
 *    Sits inside `.jc-face` blended with `overlay` / `soft-light`. Computes micro
 *    paper-grain surface normals, directional top-right studio lighting coupled to
 *    card tilt, aged darkened outer edges, and a recessed inner frame shadow.
 *
 * Both canvases pause automatically when the Hero is inactive or the card is idle,
 * render a single static frame under `prefers-reduced-motion`, and degrade cleanly
 * to the CSS shadow fallback if WebGL is unavailable.
 */
(function () {
  const shadowCanvas = document.getElementById('hero-shadow-canvas');
  const lightCanvas = document.getElementById('card-light-canvas');
  const cardEl = document.getElementById('joker-card');
  const heroEl = document.getElementById('home');
  if (!shadowCanvas || !lightCanvas || !cardEl || !heroEl) return;

  window.JMCard = window.JMCard || {
    cx: 0,
    cy: 0,
    w: 360,
    h: 520,
    rot: (8.5 * Math.PI) / 180,
    rx: 0,
    ry: 0,
    lift: 18,
    radius: 20,
    dirty: true,
    active: true,
  };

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
    uniform vec2  u_tilt;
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
      // Top-right light casts shadow down (+Y) and left (-X); tilt shifts projection
      vec2 off = vec2(-u_light.x * 1.2, u_light.y * 0.95) * h + vec2(-u_tilt.y * 1.15, u_tilt.x * 1.15) * h * 1.2;
      // GLSL mat2 is column-major: rot2(u_rot) performs inverse clockwise CSS rotation
      vec2 p = rot2(u_rot) * (px - (u_center + off));
      float d = sdRoundBox(p, u_size * 0.5 + spread, u_radius + spread);
      return 1.0 - smoothstep(-blur, blur, d);
    }

    void main() {
      // Convert WebGL bottom-left gl_FragCoord to CSS top-left pixel coordinates
      vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
      float h = max(u_height, 14.0);

      // 1. Tight contact edge tucked directly under the card rim
      float contact = shadowLayer(px, h * 0.22, 6.0, 0.0);
      // 2. Heavy directional mid cast shadow falling down-left across circle & bars
      float primary = shadowLayer(px, h * 1.28, h * 1.45, 2.0);
      // 3. Broad soft ambient penumbra
      float ambient = shadowLayer(px, h * 2.25, h * 2.9, 12.0);

      float s = 0.58 * contact + 0.54 * primary + 0.28 * ambient;
      float alpha = clamp(s, 0.0, mix(0.84, 0.94, u_dark));

      // Warm dark umber ink shadow in light mode; deep obsidian in dark mode
      vec3 tint = mix(vec3(0.09, 0.055, 0.03), vec3(0.015, 0.012, 0.01), u_dark);
      gl_FragColor = vec4(tint * alpha, alpha);
    }
  `;

  // Card-face procedural paper relief, directional studio lighting, aged border & inner frame shade
  const LIGHT_FRAG = `
    precision mediump float;

    uniform vec2  u_res;
    uniform vec2  u_tilt;
    uniform float u_hover;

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
      // Top-left CSS coordinates
      vec2 uvTop = vec2(uv.x, 1.0 - uv.y);

      // Paper-grain relief bump normal via finite differences
      vec2 e = vec2(1.4 / u_res.x, 1.4 / u_res.y);
      float h0 = paperHeight(uvTop);
      float hx = paperHeight(uvTop + vec2(e.x, 0.0));
      float hy = paperHeight(uvTop + vec2(0.0, e.y));
      vec3 n = normalize(vec3((h0 - hx) * 1.45, (h0 - hy) * 1.45, 1.0));

      // Directional studio light from top-right, shifting naturally with card tilt
      vec3 ldir = normalize(vec3(0.55 - u_tilt.y * 1.6, -0.58 - u_tilt.x * 1.6, 0.85));
      float diff = dot(n, ldir);

      // Broad top-right-to-bottom-left studio falloff across the card plane
      float planeGrad = dot(uvTop - 0.5, normalize(vec2(0.65, -0.75))) * 0.22;

      // Soft aged outer edge darkening + worn corners
      float edgeDist = min(min(uvTop.x, 1.0 - uvTop.x), min(uvTop.y, 1.0 - uvTop.y));
      float edgeShade = (1.0 - smoothstep(0.0, 0.095, edgeDist)) * 0.26;
      float cornerDist = length(max(abs(uvTop - 0.5) - vec2(0.36, 0.38), 0.0));
      float cornerShade = smoothstep(0.0, 0.19, cornerDist) * 0.18;

      // Subtle shadow tucked right along the inner hairline card border
      vec2 frameD = abs(abs(uvTop - 0.5) - vec2(0.455, 0.468));
      float innerFrameShade = (1.0 - smoothstep(0.0, 0.018, min(frameD.x, frameD.y))) * 0.075;

      // Hover specular highlight sweep
      vec2 specPos = vec2(0.62 - u_tilt.y * 0.75, 0.26 + u_tilt.x * 0.75);
      float spec = exp(-dot(uvTop - specPos, uvTop - specPos) * 5.5) * (0.14 + 0.16 * u_hover);

      // Neutral 0.5 grey = zero change in CSS overlay blend mode
      float lum = 0.50 + (diff - 0.62) * 0.34 + planeGrad + spec - edgeShade - cornerShade - innerFrameShade;
      vec3 col = vec3(clamp(lum, 0.12, 0.88));
      // Slight warm paper patina in highlights and umber tint in edges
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
        console.warn('Hero shader error:', gl.getShaderInfoLog(sh));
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

  // Signal CSS that WebGL hero shadow is active (reduces redundant static CSS box-shadow)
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
    tilt: sGL.getUniformLocation(sP, 'u_tilt'),
    dark: sGL.getUniformLocation(sP, 'u_dark'),
  };

  const lGL = lightCtx.gl;
  const lP = lightCtx.prog;
  const lUni = {
    res: lGL.getUniformLocation(lP, 'u_res'),
    tilt: lGL.getUniformLocation(lP, 'u_tilt'),
    hover: lGL.getUniformLocation(lP, 'u_hover'),
  };

  let heroActive = true;
  let rafId = null;

  function measureGeometry() {
    const heroRect = heroEl.getBoundingClientRect();
    const stageRect = cardEl.parentElement.getBoundingClientRect();
    const w = cardEl.offsetWidth || 360;
    const h = cardEl.offsetHeight || 520;
    const cx = stageRect.left - heroRect.left + stageRect.width * 0.5;
    const cy = stageRect.top - heroRect.top + stageRect.height * 0.5;

    // Shadow canvas capped at DPR 1 (it is blurred shadow)
    const sw = Math.max(1, Math.round(heroRect.width));
    const sh = Math.max(1, Math.round(heroRect.height));
    if (shadowCanvas.width !== sw || shadowCanvas.height !== sh) {
      shadowCanvas.width = sw;
      shadowCanvas.height = sh;
      sGL.viewport(0, 0, sw, sh);
    }

    // Card light canvas capped at DPR 1.5
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const lw = Math.max(1, Math.round(w * dpr));
    const lh = Math.max(1, Math.round(h * dpr));
    if (lightCanvas.width !== lw || lightCanvas.height !== lh) {
      lightCanvas.width = lw;
      lightCanvas.height = lh;
      lGL.viewport(0, 0, lw, lh);
    }

    window.JMCard.cx = cx;
    window.JMCard.cy = cy;
    window.JMCard.w = w;
    window.JMCard.h = h;
    window.JMCard.dirty = true;
  }

  function renderFrame() {
    const c = window.JMCard;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark' ? 1.0 : 0.0;

    // 1. Render directional SDF cast shadow
    sGL.clearColor(0, 0, 0, 0);
    sGL.clear(sGL.COLOR_BUFFER_BIT);
    sGL.uniform2f(sUni.res, shadowCanvas.width, shadowCanvas.height);
    sGL.uniform2f(sUni.center, c.cx, c.cy);
    sGL.uniform2f(sUni.size, c.w, c.h);
    // Light source positioned upper-right -> casts heavy shadow down & left like reference
    sGL.uniform2f(sUni.light, 0.92, 0.88);
    sGL.uniform1f(sUni.rot, c.rot);
    sGL.uniform1f(sUni.radius, c.radius || 20);
    sGL.uniform1f(sUni.height, c.lift || 22);
    sGL.uniform2f(sUni.tilt, c.rx || 0, c.ry || 0);
    sGL.uniform1f(sUni.dark, isDark);
    sGL.drawArrays(sGL.TRIANGLES, 0, 3);

    // 2. Render card-face relief & studio lighting
    lGL.clearColor(0.5, 0.5, 0.5, 0.0);
    lGL.clear(lGL.COLOR_BUFFER_BIT);
    lGL.uniform2f(lUni.res, lightCanvas.width, lightCanvas.height);
    lGL.uniform2f(lUni.tilt, c.rx || 0, c.ry || 0);
    lGL.uniform1f(lUni.hover, cardEl.classList.contains('is-interacting') ? 1.0 : 0.0);
    lGL.drawArrays(lGL.TRIANGLES, 0, 3);

    c.dirty = false;
  }

  function loop() {
    rafId = null;
    if (!heroActive || document.hidden) return;
    if (window.JMCard.dirty) {
      renderFrame();
    }
    // Keep ticking while card3d.js is actively animating tilt; otherwise go idle
    if (window.JMCard.animating) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function requestRender() {
    window.JMCard.dirty = true;
    if (heroActive && !rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }

  window.JMHeroLight = {
    refresh() {
      measureGeometry();
      requestRender();
    },
    tick: requestRender,
  };

  window.addEventListener('resize', () => {
    measureGeometry();
    requestRender();
  });

  document.addEventListener('pagechange', (e) => {
    heroActive = e.detail?.id === 'home';
    if (heroActive) {
      measureGeometry();
      requestRender();
    }
  });

  const themeObs = new MutationObserver(() => requestRender());
  themeObs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureGeometry();
      requestRender();
    });
  }

  measureGeometry();
  renderFrame();
})();
