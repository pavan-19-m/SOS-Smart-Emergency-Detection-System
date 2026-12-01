const canvas = document.querySelector('#safety-globe');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) document.documentElement.classList.add('js-motion');

const vertexSource = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const fragmentSource = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_time;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 uv = v_uv;
  vec2 p = (uv - 0.5) * 2.0;
  p.x *= u_resolution.x / u_resolution.y;
  float radius = 0.82;
  vec3 color = vec3(0.027, 0.075, 0.12);
  float halo = exp(-abs(length(p) - 0.9) * 10.0);
  color += vec3(0.025, 0.19, 0.23) * halo * 0.48;
  float star = step(0.997, hash(floor(uv * u_resolution * 0.22)));
  color += vec3(0.22, 0.56, 0.64) * star * (0.45 + 0.4 * sin(u_time + uv.x * 9.0));
  vec2 sphereP = p / radius;
  float rr = dot(sphereP, sphereP);
  if (rr <= 1.0) {
    vec3 n = normalize(vec3(sphereP, sqrt(max(0.0, 1.0 - rr))));
    float angle = u_time * 0.105 + u_pointer.x * 0.36;
    float ca = cos(angle), sa = sin(angle);
    n.xz = mat2(ca, -sa, sa, ca) * n.xz;
    float tilt = u_pointer.y * 0.24;
    float ct = cos(tilt), st = sin(tilt);
    n.yz = mat2(ct, -st, st, ct) * n.yz;
    float latitude = asin(clamp(n.y, -1.0, 1.0));
    float longitude = atan(n.z, n.x);
    float latGrid = 1.0 - smoothstep(0.016, 0.034, abs(sin(latitude * 15.0)));
    float lonGrid = 1.0 - smoothstep(0.018, 0.038, abs(sin(longitude * 24.0)));
    float grid = max(latGrid * 0.62, lonGrid * 0.42);
    vec3 lightDir = normalize(vec3(-0.55, 0.45, 0.72));
    float light = max(dot(n, lightDir), 0.0);
    float rim = pow(1.0 - max(n.z, 0.0), 2.2);
    vec3 globe = mix(vec3(0.025, 0.10, 0.16), vec3(0.055, 0.24, 0.31), light);
    globe += vec3(0.03, 0.33, 0.39) * grid * (0.35 + light * 0.55);
    globe += vec3(0.035, 0.24, 0.32) * rim;
    vec2 nodeA = vec2(-0.38, 0.33), nodeB = vec2(0.45, 0.18), nodeC = vec2(0.04, -0.52);
    float a = length(n.xy - nodeA), b = length(n.xy - nodeB), c = length(n.xy - nodeC);
    float link = min(length(n.xy - mix(nodeA, nodeB, clamp((n.x + 0.38) / 0.83, 0.0, 1.0))),
                     length(n.xy - mix(nodeB, nodeC, clamp((n.x - 0.04) / 0.41, 0.0, 1.0))));
    float network = 1.0 - smoothstep(0.008, 0.019, link);
    float nodes = max(max(1.0 - smoothstep(0.025, 0.055, a), 1.0 - smoothstep(0.025, 0.055, b)), 1.0 - smoothstep(0.025, 0.055, c));
    globe += vec3(0.05, 0.48, 0.53) * network * 0.38 + vec3(0.18, 0.86, 0.77) * nodes;
    float edge = smoothstep(0.0, 0.045, 1.0 - rr);
    color = mix(color, globe, edge);
    color += vec3(0.025, 0.33, 0.36) * (1.0 - edge) * 0.35;
  }
  gl_FragColor = vec4(color, 1.0);
}`;

function fallback() {
  canvas.classList.add('globe-fallback');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const render = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, rect.width * dpr); canvas.height = Math.max(1, rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const r = Math.min(rect.width, rect.height) * 0.39, x = rect.width * 0.5, y = rect.height * 0.5;
    const gradient = ctx.createRadialGradient(x - r * .32, y - r * .35, r * .08, x, y, r);
    gradient.addColorStop(0, '#287d86'); gradient.addColorStop(.62, '#0f3e53'); gradient.addColorStop(1, '#0a1b2a');
    ctx.clearRect(0, 0, rect.width, rect.height); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = gradient; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = 'rgba(94,224,218,.35)'; ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(x, y, r * Math.sqrt(Math.max(.08, 1 - i * i * .11)), r * .15, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  };
  render(); addEventListener('resize', render, { passive: true });
}

function initGlobe() {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'low-power' });
  if (!gl) { fallback(); return; }
  const compile = (type, source) => {
    const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  };
  try {
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'a_position'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, 'u_resolution');
    const pointer = gl.getUniformLocation(program, 'u_pointer');
    const time = gl.getUniformLocation(program, 'u_time');
    const mouse = { x: 0, y: 0 };
    const hero = canvas.closest('.hero-visual');
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect(); mouse.x = (event.clientX - rect.left) / rect.width * 2 - 1; mouse.y = 1 - (event.clientY - rect.top) / rect.height * 2;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { mouse.x = 0; mouse.y = 0; }, { passive: true });
    const staticFrame = () => {
      const rect = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.6);
      const w = Math.max(1, Math.floor(rect.width * dpr)), h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.uniform2f(resolution, w, h); gl.uniform2f(pointer, mouse.x, mouse.y);
      gl.uniform1f(time, reducedMotion ? 0 : performance.now() / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    let frame;
    const draw = () => { staticFrame(); if (!reducedMotion && !document.hidden) frame = requestAnimationFrame(draw); };
    const start = () => { cancelAnimationFrame(frame); draw(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(frame); else start(); });
    new ResizeObserver(staticFrame).observe(canvas);
    start();
    if (reducedMotion) addEventListener('pointermove', staticFrame, { passive: true });
    canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); fallback(); }, { once: true });
  } catch (_) { fallback(); }
}

initGlobe();

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting);
}, { threshold: 0.16 });
document.querySelectorAll('.flow-step,.capability-card,.intro-grid,.section-heading,.intelligence-grid,.privacy-band').forEach((node) => observer.observe(node));
