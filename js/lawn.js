// DoctorLawn: the living lawn.
// A field of instanced grass blades in plain WebGL2 (no library). It starts tired and
// straw-coloured, gets mown lane by lane into green stripes, moves in the wind, parts
// under the pointer, and a tap sends a ring of wind through it.
//
// One renderer serves the whole page. The canvas moves to whichever [data-lawn] host is
// near the screen, and nothing is drawn while no host is visible or the tab is hidden.

const DEPTH_NEAR = 1.35;        // world units from the camera
const DEPTH_FAR = 34;
const FOCAL = 1.62;
const CAM_HIGH = 1.32;          // eye height at rest...
const CAM_LOW = 0.74;           // ...and once the hero has scrolled away
const MOW_SECONDS = 3.1;

// The press map: a small CPU grid of flattened grass, uploaded as a texture.
const MAP = 160;
const MAP_X = 9;                // covers x in [-9, 9]
const MAP_D = 15;               // covers depth in [DEPTH_NEAR, DEPTH_NEAR + 15]

const COMMON = /* glsl */`#version 300 es
precision highp float;
uniform float uTime, uAspect, uHorizon, uCam, uMow, uLane, uDusk;
const float NEAR = ${DEPTH_NEAR.toFixed(3)};
const float FAR = ${DEPTH_FAR.toFixed(3)};
const float FOCAL = ${FOCAL.toFixed(3)};

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// Lens-shift projection: the camera looks level, and the horizon sits wherever the layout wants it.
vec4 project(vec3 p) {          // p = (x, height, depth)
  float zc = (FAR * 1.4 + 0.3) / (FAR * 1.4 - 0.3) * p.z - 2.0 * FAR * 1.4 * 0.3 / (FAR * 1.4 - 0.3);
  return vec4(FOCAL / uAspect * p.x, uHorizon * p.z + FOCAL * (p.y - uCam), zc, p.z);
}
// Mowing: lanes are cut left to right, alternating away from and toward the viewer.
float laneOf(float x) { return floor(x / uLane + 0.5); }
float laneDir(float lane) { return mod(lane, 2.0) * 2.0 - 1.0; }
float laneFront(float lane) { return clamp((uMow - clamp((lane + 5.0) / 10.0, 0.0, 1.0) * 0.58) / 0.42, 0.0, 1.0); }
float mown(float x, float d) {
  float lane = laneOf(x);
  float v = log(d / NEAR) / log(FAR / NEAR);
  float q = laneFront(lane) * 1.08;
  return laneDir(lane) > 0.0 ? smoothstep(v - 0.012, v + 0.03, q) : smoothstep(1.0 - v - 0.012, 1.0 - v + 0.03, q);
}
float gust(vec2 p) { return noise(p * vec2(0.34, 0.26) + vec2(-uTime * 0.62, uTime * 0.2)); }

vec3 skyColor(float x, float up) {   // up = ndc above the horizon
  vec3 top = mix(vec3(0.047, 0.055, 0.047), vec3(0.040, 0.047, 0.044), uDusk);
  vec3 mid = mix(vec3(0.075, 0.125, 0.055), vec3(0.055, 0.090, 0.060), uDusk);
  vec3 low = mix(vec3(0.365, 0.505, 0.200), vec3(0.170, 0.275, 0.130), uDusk);
  float glow = exp(-pow((x - 0.42) * 0.72, 2.0));
  vec3 c = mix(mid, top, smoothstep(0.10, 0.85, up));
  return mix(c, low, exp(-up * 6.5) * (0.30 + 0.70 * glow));
}
vec3 grassColor(float t, float m, float dir, float x, float d, float r, float g) {
  float patchy = noise(vec2(x, d) * 0.55 + 3.1);
  vec3 tiredLo = vec3(0.105, 0.095, 0.040), tiredHi = mix(vec3(0.520, 0.455, 0.215), vec3(0.330, 0.365, 0.130), patchy);
  vec3 lushLo = vec3(0.018, 0.070, 0.012),  lushHi = mix(vec3(0.235, 0.415, 0.065), vec3(0.330, 0.520, 0.095), r);
  vec3 c = mix(mix(tiredLo, tiredHi, t), mix(lushLo, lushHi, t * (0.55 + 0.45 * t)), m);
  // Real stripes: blades bent away from you catch the light, blades bent toward you show shade.
  c *= mix(1.0, dir > 0.0 ? 1.34 : 0.60, m);
  // Low sun behind the lawn: tips glow, strongest under the light.
  float sun = exp(-pow((x / d * FOCAL / uAspect - 0.42) * 0.95, 2.0));
  c += mix(vec3(0.30, 0.25, 0.07), vec3(0.30, 0.42, 0.06), m) * t * t * t * sun * 0.62;
  c *= 1.0 + (g - 0.5) * 0.55 * t;
  return c * mix(vec3(1.0), vec3(0.50, 0.62, 0.62), uDusk);
}
vec3 haze(vec3 c, float x, float d) {
  float f = 1.0 - exp(-pow(d / (FAR * 0.78), 1.6));
  return mix(c, skyColor(x / d * FOCAL / uAspect, 0.0) * 0.92, f);
}
`;

const BLADE_VS = COMMON + /* glsl */`
layout(location = 0) in vec2 aVert;      // side (-1..1), height along the blade (0..1)
layout(location = 1) in vec4 aSeed;      // x fraction, depth fraction, random, random
layout(location = 2) in vec4 aTrait;     // turn, height, lean x, lean depth
uniform sampler2D uPress;
uniform float uPxWidth;
uniform vec3 uRings[3];                   // x, depth, age in seconds
out vec3 vColor; out float vSide;
void main() {
  float t = aVert.y;
  float d = NEAR * pow(FAR / NEAR, aSeed.y);
  float x = aSeed.x * (uAspect / FOCAL * d * 1.12 + 0.5);
  float m = mown(x, d), dir = laneDir(laneOf(x));
  float patchy = noise(vec2(x, d) * 0.55 + 3.1);

  float tall = mix(0.18, 0.62, patchy) * (0.55 + aTrait.y * 0.75);
  float neat = 0.27 + aTrait.y * 0.075;
  float h = mix(tall, neat, m);

  // Lean: every which way before, combed along the lane after.
  vec2 bend = mix(vec2(aTrait.z, aTrait.w) * 0.42, vec2(aTrait.z * 0.10, dir * 0.19 + aTrait.w * 0.05), m);
  float g = gust(vec2(x, d));
  float sway = sin(uTime * (1.7 + aSeed.z) + aSeed.w * 6.283 + x * 0.8) * 0.018;
  bend += vec2(0.20, -0.05) * (g - 0.32) * mix(1.25, 0.62, m) + vec2(sway, sway * 0.4);

  vec4 press = texture(uPress, vec2(x / ${(MAP_X * 2).toFixed(1)} + 0.5, (d - NEAR) / ${MAP_D.toFixed(1)}));
  bend += (press.gb * 2.0 - 1.0) * press.r * 0.42;
  h *= 1.0 - press.r * 0.72;

  float wave = 0.0;                        // rings of wind from a tap
  for (int i = 0; i < 3; i++) {
    vec2 away = vec2(x, d) - uRings[i].xy; float age = uRings[i].z, r = length(away);
    float w = exp(-pow((r - age * 5.2) * 1.5, 2.0)) * exp(-age * 1.5);
    bend += away / (r + 0.05) * w * 0.75; wave += w;
  }
  h *= 1.0 - min(wave, 1.0) * 0.28;

  float w = (0.0105 + aSeed.z * 0.0065) * (1.0 - t * t * 0.96);
  w = max(w, uPxWidth * d * (1.0 - t * 0.65));      // never thinner than ~1 device pixel
  float turn = aTrait.x;
  vec3 p = vec3(x + bend.x * t * t + aVert.x * w * cos(turn), h * (t - 0.18 * dot(bend, bend) * t * t * 4.0), d + bend.y * t * t + aVert.x * w * sin(turn));
  gl_Position = project(p);

  vec3 c = grassColor(t, m, dir, x, d, aSeed.w, g);
  c *= 1.0 - press.r * 0.34;
  c += vec3(0.16, 0.24, 0.05) * wave * t;
  // The fresh cut: a bright edge right behind the mower.
  float edge = m * (1.0 - m) * 4.0;
  c += vec3(0.42, 0.66, 0.10) * edge * t;
  vColor = haze(c, x, d);
  vSide = aVert.x;
}`;
const BLADE_FS = `#version 300 es
precision mediump float;
in vec3 vColor; in float vSide; out vec4 o;
void main() { o = vec4(vColor * (1.0 + 0.16 * sign(vSide)), 1.0); }`;

// Sky, tree line and the ground the blades stand on.
const BACK_VS = `#version 300 es
layout(location = 0) in vec2 aVert; out vec2 vPos;
void main() { vPos = aVert; gl_Position = vec4(aVert, 0.99999, 1.0); }`;
const BACK_FS = COMMON + /* glsl */`
in vec2 vPos; out vec4 o;
void main() {
  float up = vPos.y - uHorizon;
  vec3 c;
  if (up > 0.0) {
    c = skyColor(vPos.x, up);
    float px = vPos.x * uAspect;
    // Downriver is flat: just a distant wood line, a little taller in places.
    float leaf = 0.55 * noise(vec2(px * 46.0, 1.0)) + 0.45 * noise(vec2(px * 97.0, up * 60.0));
    float far = 0.022 + 0.018 * noise(vec2(px * 9.0, 2.0)) + 0.014 * leaf;
    float near = 0.004 + 0.026 * smoothstep(0.35, 0.85, noise(vec2(px * 4.0 + 4.0, 4.0))) * (0.6 + 0.4 * noise(vec2(px * 23.0, 8.0))) + 0.012 * leaf;
    vec3 trees = skyColor(vPos.x, 0.0);
    c = mix(c, trees * 0.55, smoothstep(0.004, -0.004, up - far));
    c = mix(c, trees * 0.34, smoothstep(0.004, -0.004, up - near));
  } else {
    float d = FOCAL * uCam / max(-up, 0.0005);
    float x = vPos.x * uAspect / FOCAL * d;
    d = min(d, FAR * 3.0);
    float m = mown(x, min(d, FAR)), lane = laneOf(x);
    float far = smoothstep(5.0, 20.0, d);
    c = grassColor(mix(0.10, 0.66, far), m, laneDir(lane), x, d, 0.5, 0.5);
    c = haze(c, x, d);
  }
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;       // dither: no banding in the dark sky
  o = vec4(c, 1.0);
}`;

// Points: dew glints at dawn, fireflies at dusk, and clippings thrown by the mower.
const SPARK_VS = COMMON + /* glsl */`
layout(location = 1) in vec4 aSeed;
layout(location = 2) in vec4 aTrait;
uniform float uDpr; uniform int uKind;
out vec3 vColor; out float vAlpha; flat out int vKind;
void main() {
  vKind = uKind;
  float d = NEAR * 1.25 * pow(FAR * 0.42 / NEAR, aSeed.y);
  float x = aSeed.x * (uAspect / FOCAL * d * 1.05 + 0.3);
  float m = mown(x, d), y = 0.27 + aTrait.y * 0.06, size = 0.0, a = 0.0;
  if (uKind == 0) {
    float tw = pow(max(0.0, sin(uTime * (0.5 + aSeed.z * 0.9) + aSeed.w * 6.283)), 26.0);
    size = (13.0 + aSeed.z * 20.0) / sqrt(d); a = tw * m * 0.95;
    vColor = vec3(0.93, 1.0, 0.76);
  } else if (uKind == 1) {
    float ph = aSeed.w * 6.283;
    x += sin(uTime * 0.31 + ph) * 0.55 + sin(uTime * 0.83 + ph * 3.0) * 0.12;
    d += cos(uTime * 0.27 + ph) * 0.4;
    y = 0.45 + aSeed.z * 0.95 + sin(uTime * 0.6 + ph * 2.0) * 0.14;
    a = smoothstep(0.15, 0.9, sin(uTime * (0.7 + aSeed.z * 0.5) + ph)) * 0.9;
    size = 26.0 / sqrt(d);
    vColor = vec3(0.80, 0.95, 0.32);
  } else {
    // Born when its lane's front passes; everything after that is ballistic.
    float lane = laneOf(x), v = log(d / NEAR) / log(FAR / NEAR);
    float need = laneDir(lane) > 0.0 ? v : 1.0 - v;
    float born = (need / 1.08) * 0.42 + clamp((lane + 5.0) / 10.0, 0.0, 1.0) * 0.58;
    float age = (uMow - born) * ${MOW_SECONDS.toFixed(2)};
    if (age > 0.0 && age < 0.95) {
      x += aTrait.z * age * 0.9; y = 0.20 + (1.0 + aSeed.z * 1.5) * age - 2.5 * age * age;
      a = (1.0 - smoothstep(0.55, 0.95, age)) * step(0.0, y); size = (5.0 + aSeed.w * 8.0) / sqrt(d);
    }
    vColor = mix(vec3(0.62, 0.58, 0.26), vec3(0.50, 0.78, 0.17), aSeed.w);
  }
  gl_Position = project(vec3(x, y, d));
  gl_PointSize = max(size * uDpr, 1.0);
  vAlpha = a;
  if (a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const SPARK_FS = `#version 300 es
precision mediump float;
in vec3 vColor; in float vAlpha; flat in int vKind; out vec4 o;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p), a;
  if (vKind == 0) {                       // four-point glint
    a = max(0.0, 1.0 - r) * 0.35 + smoothstep(0.30, 0.0, r);
    a += max(0.0, 1.0 - abs(p.x) * 13.0) * max(0.0, 1.0 - abs(p.y)) + max(0.0, 1.0 - abs(p.y) * 13.0) * max(0.0, 1.0 - abs(p.x));
  } else if (vKind == 1) a = smoothstep(0.24, 0.10, r) + pow(max(0.0, 1.0 - r), 2.6) * 0.55;
  else a = smoothstep(0.42, 0.18, abs(p.x * 0.8 + p.y * 0.6)) * step(r, 0.95);   // a snipped blade
  a = min(a, 1.0) * vAlpha;
  o = vec4(vColor * a, vKind == 2 ? a : 0.0);   // premultiplied; glints and fireflies add light
}`;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createLawn({ still = false } = {}) {
  const hosts = [...document.querySelectorAll('[data-lawn]')];
  if (!hosts.length) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'lawn-canvas';
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) throw new Error('WebGL2 unavailable');

  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };
  const back = program(BACK_VS, BACK_FS);
  const blade = program(BLADE_VS, BLADE_FS);
  const spark = program(SPARK_VS, SPARK_FS);

  // ── Geometry ────────────────────────────────────────────
  const small = Math.min(innerWidth, innerHeight) < 600;
  const maxBlades = still ? 42000 : small ? 17000 : 52000;
  let blades = maxBlades;
  const SPARKS = 900;

  // Seeded, so the lawn is the same lawn on every visit.
  let seed = 4874949;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const inst = new Float32Array(maxBlades * 8);
  for (let i = 0; i < maxBlades; i++) {
    inst.set([rnd() * 2 - 1, Math.pow(rnd(), 0.92), rnd(), rnd(), (rnd() - 0.5) * 1.9, rnd(), rnd() * 2 - 1, rnd() * 2 - 1], i * 8);
  }
  const strip = new Float32Array([-1, 0, 1, 0, -1, .34, 1, .34, -1, .68, 1, .68, 0, 1]);
  const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);

  const buffer = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const instBuf = buffer(inst);
  const vao = (vertBuf, divisor) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    if (vertBuf) { gl.bindBuffer(gl.ARRAY_BUFFER, vertBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
    if (divisor !== null) {
      gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
      for (const [loc, off] of [[1, 0], [2, 16]]) {
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 32, off); gl.vertexAttribDivisor(loc, divisor);
      }
    }
    return v;
  };
  const backVao = vao(buffer(quad), null);
  const bladeVao = vao(buffer(strip), 1);
  const sparkVao = vao(null, 0);

  // ── Press map ───────────────────────────────────────────
  const press = new Float32Array(MAP * MAP * 3);     // amount, push x, push depth
  const bytes = new Uint8Array(MAP * MAP * 4).fill(127);
  for (let i = 0; i < bytes.length; i += 4) bytes[i] = 0;
  let pressLive = false;
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, MAP, MAP, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  const cellX = x => (x / (MAP_X * 2) + 0.5) * MAP;
  const cellD = d => (d - DEPTH_NEAR) / MAP_D * MAP;
  // Flatten an ellipse of grass; blades lean away from its centre plus any drag direction.
  function stamp(x, d, rx, rd, amount, dragX = 0, dragD = 0) {
    const sx = MAP / (MAP_X * 2), sd = MAP / MAP_D, cx = cellX(x), cd = cellD(d);
    const x0 = Math.max(0, Math.floor(cx - rx * sx)), x1 = Math.min(MAP - 1, Math.ceil(cx + rx * sx));
    const d0 = Math.max(0, Math.floor(cd - rd * sd)), d1 = Math.min(MAP - 1, Math.ceil(cd + rd * sd));
    for (let j = d0; j <= d1; j++) for (let i = x0; i <= x1; i++) {
      const nx = (i - cx) / (rx * sx), nd = (j - cd) / (rd * sd), r = nx * nx + nd * nd;
      if (r >= 1) continue;
      const k = (j * MAP + i) * 3, a = amount * Math.min(1, (1 - r) * 1.7);
      if (a <= press[k]) continue;
      press[k] = a; press[k + 1] = clamp(nx * 0.7 + dragX, -1, 1); press[k + 2] = clamp(nd * 0.7 + dragD, -1, 1);
    }
    pressLive = true;
  }
  function relax(dt) {
    if (!pressLive) return;
    const keep = Math.exp(-dt * 0.55), drop = dt * 0.035;   // springs back over a few seconds
    let any = false;
    for (let i = 0, b = 0; i < press.length; i += 3, b += 4) {
      const a = press[i] = Math.max(0, press[i] * keep - drop);
      if (a > 0) any = true;
      bytes[b] = a * 255; bytes[b + 1] = press[i + 1] * 127 + 128; bytes[b + 2] = press[i + 2] * 127 + 128;
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MAP, MAP, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    pressLive = any;
  }

  // ── Layout ──────────────────────────────────────────────
  let host = null, aspect = 1, horizon = 0, dpr = 1, dprCap = small ? 1.6 : 1.5, height = 1;
  function resize() {
    if (!host) return;
    const box = host.getBoundingClientRect();
    if (!box.width || !box.height) return;
    dpr = Math.min(devicePixelRatio || 1, dprCap);
    canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
    aspect = box.width / box.height; height = box.height;
    // The horizon sits just under the copy, wherever the copy ends at this size.
    const copy = host.parentElement.querySelector('[data-lawn-clear]');
    const y = copy ? copy.getBoundingClientRect().bottom - box.top + clamp(box.height * 0.035, 18, 44) : box.height * 0.5;
    horizon = 1 - 2 * clamp(y / box.height, 0.2, 0.82);
  }

  // Screen point -> spot on the ground (or null above the horizon).
  function ground(clientX, clientY) {
    const box = canvas.getBoundingClientRect();
    const nx = (clientX - box.left) / box.width * 2 - 1, ny = 1 - (clientY - box.top) / box.height * 2;
    if (ny > horizon - 0.03 || ny < -1.05 || Math.abs(nx) > 1) return null;
    const d = FOCAL * cam / (horizon - ny);
    return { x: nx * aspect / FOCAL * d, d };
  }

  // ── Frame ───────────────────────────────────────────────
  const rings = new Float32Array(9).fill(99);
  let ring = 0;
  let time = 0, mow = 0, mowing = false, cam = CAM_HIGH, dusk = 0;
  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const lane = clamp(0.62 + aspect * 0.42, 0.8, 1.5);
    const use = ({ p, u }) => {
      gl.useProgram(p);
      gl.uniform1f(u.uTime, time); gl.uniform1f(u.uAspect, aspect); gl.uniform1f(u.uHorizon, horizon);
      gl.uniform1f(u.uCam, cam); gl.uniform1f(u.uMow, mow); gl.uniform1f(u.uLane, lane); gl.uniform1f(u.uDusk, dusk);
      return u;
    };
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    let u = use(blade);
    gl.uniform1f(u.uPxWidth, 0.62 * aspect / FOCAL / canvas.width * 2 * 0.5);
    gl.uniform3fv(u['uRings[0]'], rings);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.bindVertexArray(bladeVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 7, blades);
    gl.depthFunc(gl.LEQUAL);
    use(back); gl.bindVertexArray(backVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    u = use(spark); gl.uniform1f(u.uDpr, dpr); gl.bindVertexArray(sparkVao);
    const points = (kind, n) => { gl.uniform1i(u.uKind, kind); gl.drawArrays(gl.POINTS, 0, n); };
    if (mowing) points(2, SPARKS);
    if (!still) points(dusk > 0.5 ? 1 : 0, dusk > 0.5 ? (small ? 22 : 46) : (small ? 130 : 340));
  }

  // Quality governor: if the first second runs slow, draw fewer blades and pixels.
  let slow = 0, samples = 0, tier = 0;
  function govern(dt) {
    if (tier > 2 || dt > 0.25) return;
    samples++; slow += dt;
    if (samples < 45) return;
    const avg = slow / samples; samples = 0; slow = 0;
    if (avg < 0.021) return;
    tier++; blades = Math.round(blades * 0.6); dprCap = Math.max(1, dprCap - 0.3); resize();
  }

  let raf = 0, last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const real = (now - last) / 1000; last = now;
    const dt = Math.min(real, 0.05);
    time += dt;
    if (mowing) {
      mow = Math.min(1.35, mow + dt / MOW_SECONDS);
      if (mow >= 1.35) mowing = false;
    }
    // As the host scrolls off the top, the eye sinks into the grass.
    const top = host.getBoundingClientRect().top;
    const target = CAM_HIGH + (dusk ? 0 : (CAM_LOW - CAM_HIGH) * clamp(-top / height, 0, 1));
    cam += (target - cam) * Math.min(1, dt * 9);
    for (let i = 2; i < 9; i += 3) rings[i] += dt;
    relax(dt); draw(); govern(real);
  }
  const start = () => { if (!raf && !still && host && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  // ── Hosts ───────────────────────────────────────────────
  const visits = new WeakSet();
  function mount(next) {
    if (host !== next) {
      host = next;
      host.append(canvas);
      dusk = host.dataset.lawn === 'dusk' ? 1 : 0;
      cam = CAM_HIGH; rings.fill(99); press.fill(0); pressLive = true;
      if (dusk || still || visits.has(host)) { mow = 1.35; mowing = false; } else mow = 0;
    }
    resize(); relax(0); draw();
    canvas.classList.add('is-live');
    if (!visits.has(host)) {
      visits.add(host);
      if (!still && !dusk) setTimeout(() => { mowing = true; }, 420);
    }
    start();
  }

  const seen = new Map();
  const watcher = new IntersectionObserver(entries => {
    for (const e of entries) seen.set(e.target, e.isIntersecting ? e.intersectionRatio + 0.001 : 0);
    const [best, share] = [...seen].sort((a, b) => b[1] - a[1])[0];
    if (!share) stop();
    else if (host !== best || !raf) mount(best);
  }, { rootMargin: '80px 0px', threshold: [0, 0.25, 0.5] });
  hosts.forEach(h => watcher.observe(h));

  const sizer = new ResizeObserver(() => { if (host) { resize(); draw(); } });
  hosts.forEach(h => sizer.observe(h));
  document.fonts?.ready.then(() => { if (host) { resize(); draw(); } });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : host && seen.get(host) && start()));
  canvas.addEventListener('webglcontextlost', () => { stop(); document.documentElement.classList.add('no-gl'); });

  // ── Pointer: brush through the grass, tap for a ring of wind ──
  if (!still) {
    let prev = null;
    addEventListener('pointermove', e => {
      if (!raf) return;
      const g = ground(e.clientX, e.clientY);
      if (g && prev) {
        const dx = g.x - prev.x, dd = g.d - prev.d, len = Math.hypot(dx, dd);
        const n = Math.min(8, Math.ceil(len / 0.18)), r = 0.16 + g.d * 0.045;
        for (let i = 1; i <= n; i++) stamp(prev.x + dx * i / n, prev.d + dd * i / n, r, r * 1.25, 0.62, clamp(dx / (len + 0.01), -1, 1) * 0.7, clamp(dd / (len + 0.01), -1, 1) * 0.7);
      }
      prev = g;
    }, { passive: true });
    addEventListener('click', e => {
      if (!raf || e.target.closest('a, button')) return;
      const g = ground(e.clientX, e.clientY);
      if (g) { rings.set([g.x, g.d, 0], ring * 3); ring = (ring + 1) % 3; }
    });
  }

  return { canvas, info: () => ({ blades, tier, dpr, mow, aspect, horizon }) };
}
