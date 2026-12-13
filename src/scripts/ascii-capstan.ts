function initHeroAscii(): void {
  const canvasEl = document.getElementById('hero-ascii');
  if (!(canvasEl instanceof HTMLCanvasElement)) return;
  const stageEl = canvasEl.parentElement;
  if (!stageEl) return;

  const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const glCtx = canvasEl.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!glCtx) return;

  const canvas: HTMLCanvasElement = canvasEl;
  const stage: HTMLElement = stageEl;
  const gl: WebGL2RenderingContext = glCtx;

  const VS_QUAD = `#version 300 es
  precision highp float;
  const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  out vec2 vUv;
  void main() {
    vec2 p = POS[gl_VertexID];
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }`;

  const FS_SCENE = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform vec2 uBufSize;
  uniform vec2 uAspect;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uCompact;
  uniform float uDark;

  const float PI = 3.14159265359;
  const float TAU = 6.28318530718;

  mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = m * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  float sdCappedCylinder(vec3 p, float r, float h) {
    vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
    return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
  }

  float sdCappedCone(vec3 p, float h, float r1, float r2) {
    vec2 q = vec2(length(p.xz), p.y);
    vec2 k1 = vec2(r2, h);
    vec2 k2 = vec2(r2 - r1, 2.0 * h);
    vec2 ca = vec2(q.x - min(q.x, (q.y < 0.0) ? r1 : r2), abs(q.y) - h);
    vec2 cb = q - k1 + k2 * clamp(dot(k1 - q, k2) / dot(k2, k2), 0.0, 1.0);
    float s = (cb.x < 0.0 && ca.y < 0.0) ? -1.0 : 1.0;
    return s * sqrt(min(dot(ca, ca), dot(cb, cb)));
  }

  float sdBox(vec3 p, vec3 b) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
  }

  float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }

  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * 0.25;
  }

  float barrelRadius(float y) {
    float dy = (y + 0.14) / 0.66;
    return 0.40 + 0.37 * dy * dy;
  }

  vec2 mapCapstan(vec3 p) {
    float rXZ = length(p.xz);
    float ang = atan(p.z, p.x);

    float yc = clamp(p.y, -0.82, 0.44);
    float rb = barrelRadius(yc);
    float flute = 0.042 * smoothstep(-0.6, 0.85, cos(8.0 * ang));
    float dBarrel = length(vec2(max(rXZ - (rb + flute), 0.0), p.y - yc));
    if (rXZ < rb + flute && p.y >= -0.82 && p.y <= 0.44) {
      dBarrel = max(rXZ - (rb + flute), max(-0.82 - p.y, p.y - 0.44));
    }
    dBarrel *= 0.72;

    float dHead = sdCappedCylinder(p - vec3(0.0, 0.66, 0.0), 0.82, 0.20) - 0.035;
    float seg = TAU / 8.0;
    float aMod = mod(ang + seg * 0.5, seg) - seg * 0.5;
    vec3 qSock = vec3(cos(aMod) * rXZ, p.y - 0.66, sin(aMod) * rXZ);
    float dSock = sdBox(qSock - vec3(0.77, 0.0, 0.0), vec3(0.14, 0.075, 0.095));
    dHead = max(dHead, -dSock);

    float dCrown = sdCappedCone(p - vec3(0.0, 0.97, 0.0), 0.10, 0.56, 0.34) - 0.022;

    float pawl = 0.024 * smoothstep(0.2, 0.8, cos(16.0 * ang));
    float dBase = sdCappedCylinder(p - vec3(0.0, -0.96, 0.0), 0.88 + pawl, 0.11) - 0.025;
    float dBaseRing = sdCappedCylinder(p - vec3(0.0, -0.82, 0.0), 0.76, 0.04) - 0.015;
    dBase = min(dBase, dBaseRing);

    vec3 pBar = p;
    pBar.xz = rot(PI / 8.0) * pBar.xz;
    vec2 qBar = abs(pBar.xz);
    if (qBar.y > qBar.x) qBar = qBar.yx;
    vec3 bPos = vec3(qBar.x, pBar.y - 0.66, qBar.y);
    float tBar = clamp((bPos.x - 0.78) / 0.68, 0.0, 1.0);
    float rBar = mix(0.070, 0.044, tBar);
    float dBars = sdCapsule(bPos, vec3(0.76, 0.0, 0.0), vec3(1.48, 0.0, 0.0), rBar);

    float dMetal = smin(dBarrel, dHead, 0.04);
    dMetal = smin(dMetal, dCrown, 0.03);
    dMetal = smin(dMetal, dBase, 0.04);
    dMetal = min(dMetal, dBars);

    float pitch = 0.132;
    float yStart = -0.44;
    float kCenter = (p.y - yStart - (ang / TAU) * pitch) / pitch;
    float k0 = clamp(floor(kCenter + 0.5), 0.0, 4.0);
    float dRope = 1e5;
    for (int i = -1; i <= 1; i++) {
      float k = clamp(k0 + float(i), 0.0, 4.0);
      float yCoil = yStart + (k + ang / TAU) * pitch;
      if (yCoil >= -0.46 && yCoil <= 0.18) {
        float rc = barrelRadius(yCoil) + 0.068;
        float strand = 0.008 * sin(ang * 18.0 + k * 2.0);
        float dTurn = length(vec2(rXZ - rc, p.y - yCoil)) - (0.064 + strand);
        dRope = min(dRope, dTurn);
      }
    }

    if (dRope < dMetal) {
      return vec2(dRope, 2.0);
    }
    return vec2(dMetal, 1.0);
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.0024, -0.0024);
    return normalize(
      e.xyy * mapCapstan(p + e.xyy).x +
      e.yyx * mapCapstan(p + e.yyx).x +
      e.yxy * mapCapstan(p + e.yxy).x +
      e.xxx * mapCapstan(p + e.xxx).x
    );
  }

  float calcSoftShadow(vec3 ro, vec3 rd) {
    float res = 1.0;
    float t = 0.05;
    for (int i = 0; i < 16; i++) {
      float h = mapCapstan(ro + rd * t).x;
      res = min(res, 6.0 * h / t);
      t += clamp(h, 0.04, 0.26);
      if (res < 0.02 || t > 3.2) break;
    }
    return clamp(res, 0.0, 1.0);
  }

  float calcAO(vec3 pos, vec3 nor) {
    float occ = 0.0;
    float sca = 1.0;
    for (int i = 0; i < 4; i++) {
      float h = 0.04 + 0.11 * float(i);
      float d = mapCapstan(pos + h * nor).x;
      occ += (h - d) * sca;
      sca *= 0.68;
    }
    return clamp(1.0 - 2.2 * occ, 0.14, 1.0);
  }

  vec3 sampleSky(vec2 dir2d, float t) {
    float y = clamp(dir2d.y, 0.0, 1.0);
    vec3 zenith = mix(vec3(0.032, 0.046, 0.082), vec3(0.024, 0.025, 0.028), uDark);
    vec3 midSky = mix(vec3(0.068, 0.135, 0.235), vec3(0.052, 0.095, 0.145), uDark);
    vec3 horiz  = mix(vec3(0.125, 0.340, 0.400), vec3(0.110, 0.320, 0.365), uDark);
    vec3 col = mix(horiz, midSky, smoothstep(0.0, 0.38, y));
    col = mix(col, zenith, smoothstep(0.28, 0.94, y));

    float sunGlow = exp(-length((dir2d - vec2(-0.72, 0.06)) * vec2(0.85, 2.8)) * 2.2);
    col += vec3(0.96, 0.68, 0.34) * sunGlow * 0.56;

    float aWave = sin(dir2d.x * 2.1 + t * 0.35 + fbm(vec2(dir2d.x * 1.4, t * 0.16)) * 2.4);
    float band1 = exp(-abs(y - (0.38 + 0.11 * aWave)) * 8.0);
    float band2 = exp(-abs(y - (0.56 - 0.09 * cos(dir2d.x * 1.7 - t * 0.25))) * 10.0);
    float curtain = fbm(vec2(dir2d.x * 3.8 - t * 0.16, y * 2.4 + t * 0.08));
    float aurora = (band1 + band2 * 0.65) * smoothstep(0.24, 0.80, curtain);
    vec3 auroraCol = mix(vec3(0.08, 0.64, 0.60), vec3(0.32, 0.94, 0.86), smoothstep(0.20, 0.68, y));
    col += auroraCol * aurora * 0.88;

    float m1 = 0.075 + 0.115 * fbm(vec2(dir2d.x * 1.8 + 1.3, 1.7));
    float m2 = 0.038 + 0.065 * fbm(vec2(dir2d.x * 3.2 + 7.1, 4.2));
    if (y < m1) {
      col = mix(col, vec3(0.048, 0.085, 0.140), 0.72);
    }
    if (y < m2) {
      col = mix(col, vec3(0.024, 0.040, 0.068), 0.86);
    }

    vec2 starCell = floor((dir2d + vec2(3.0, 0.0)) * vec2(44.0, 34.0));
    float st = hash21(starCell);
    if (st > 0.974 && y > m1 + 0.08) {
      float twinkle = 0.55 + 0.45 * sin(t * 2.2 + st * 90.0);
      col += vec3(0.86, 0.92, 0.96) * twinkle * smoothstep(0.18, 0.65, y) * 0.72;
    }
    return col;
  }

  vec3 shadeCapstan(vec3 pos, vec3 nor, vec3 rd, float mat, mat2 mYaw, float t) {
    vec3 keyDir = normalize(vec3(-0.62, 0.58, 0.54));
    vec3 rimDir = normalize(vec3(0.68, 0.32, -0.58));
    keyDir.xz = mYaw * keyDir.xz;
    rimDir.xz = mYaw * rimDir.xz;

    float diff = max(dot(nor, keyDir), 0.0);
    float sh = diff > 0.01 ? calcSoftShadow(pos + nor * 0.014, keyDir) : 0.0;
    float ao = calcAO(pos, nor);
    vec3 halfVec = normalize(keyDir - rd);
    float spec = pow(max(dot(nor, halfVec), 0.0), 26.0) * sh;
    float rim = pow(1.0 - max(dot(nor, -rd), 0.0), 2.4) * (0.35 + 0.65 * max(dot(nor, rimDir), 0.0));

    vec3 baseCol;
    if (mat > 1.5) {
      float pulse = 0.5 + 0.5 * sin(pos.y * 14.0 - t * 2.6 + atan(pos.z, pos.x) * 2.0);
      baseCol = mix(vec3(0.06, 0.54, 0.52), vec3(0.24, 0.86, 0.84), 0.45 + 0.55 * pulse);
      vec3 lit = baseCol * (0.30 + diff * (0.35 + 0.65 * sh) * 0.95) * ao;
      lit += vec3(0.62, 0.98, 0.94) * (spec * 0.55 + rim * 0.55);
      return lit;
    }

    vec3 ironDark = vec3(0.16, 0.21, 0.29);
    vec3 brassSand = vec3(0.92, 0.86, 0.72);
    baseCol = mix(ironDark, brassSand, smoothstep(-0.2, 0.85, diff * (0.35 + 0.65 * sh)));
    vec3 lit = baseCol * (0.28 + diff * (0.32 + 0.68 * sh) * 0.92) * ao;
    lit += vec3(0.98, 0.84, 0.56) * spec * 0.62;
    lit += vec3(0.22, 0.78, 0.82) * rim * 0.62;
    return lit;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uBufSize;
    float aspect = uAspect.x / max(uAspect.y, 1.0);
    vec2 center = uCompact > 0.5 ? vec2(0.56, 0.52) : vec2(0.73, 0.54);
    vec2 p = (uv - center) * vec2(aspect, 1.0) * 2.0;

    float rotY = uTime * 0.36 + uPointer.x * 0.35;
    float camPitch = 0.15 + uPointer.y * 0.08;
    mat2 mYaw = rot(rotY);
    mat2 mPitch = rot(camPitch);

    float camZ = uCompact > 0.5 ? 5.35 : 4.95;
    vec3 ro = vec3(0.0, 0.24, camZ);
    vec3 rd = normalize(vec3(p.x, p.y - 0.02, -2.65));
    ro.yz = mPitch * ro.yz;
    rd.yz = mPitch * rd.yz;

    vec3 rRo = ro;
    vec3 rRd = rd;
    rRo.xz = mYaw * rRo.xz;
    rRd.xz = mYaw * rRd.xz;

    float waterY = -1.07;
    float tWater = rd.y < -0.002 ? (waterY - ro.y) / rd.y : 1e5;

    float bDot = dot(rRo, rRd);
    float cSph = dot(rRo, rRo) - 1.96 * 1.96;
    float disc = bDot * bDot - cSph;

    float tHit = 1e5;
    float hitMat = 0.0;
    if (disc >= 0.0) {
      float tMin = max(0.1, -bDot - sqrt(disc));
      float tMax = min(-bDot + sqrt(disc), tWater);
      float t = tMin;
      for (int i = 0; i < 64; i++) {
        vec2 res = mapCapstan(rRo + rRd * t);
        if (res.x < 0.0024) {
          tHit = t;
          hitMat = res.y;
          break;
        }
        t += res.x;
        if (t > tMax) break;
      }
    }

    vec3 col;
    float waterHorizon = 0.32;

    if (tHit < tWater && hitMat > 0.0) {
      vec3 pos = rRo + rRd * tHit;
      vec3 nor = calcNormal(pos);
      col = shadeCapstan(pos, nor, rRd, hitMat, mYaw, uTime);
    } else if (uv.y < waterHorizon) {
      float waterDepth = max(0.015, waterHorizon - uv.y);
      float zDist = 0.65 / waterDepth;
      float ripple = sin(zDist * 4.2 - uTime * 2.4 + sin(p.x * 3.8 + uTime * 1.1) * 1.4) * 0.55
                   + sin(zDist * 9.5 + p.x * 2.4 - uTime * 3.2) * 0.28;
      float fade = smoothstep(0.0, waterHorizon, uv.y);
      vec2 reflDir = vec2(p.x + ripple * 0.065 * (0.4 + fade), max(0.01, waterDepth * 2.0 + ripple * 0.025));
      col = sampleSky(reflDir, uTime) * (0.62 + 0.30 * fade);

      float capSpan = exp(-pow((p.x + ripple * 0.08) * 1.55, 2.0));
      float tealRefl = exp(-pow((waterDepth - 0.12) * 8.0, 2.0)) * capSpan;
      float goldRefl = exp(-pow((waterDepth - 0.22) * 6.5, 2.0)) * capSpan;
      col += vec3(0.20, 0.88, 0.86) * tealRefl * (0.65 + 0.45 * abs(ripple));
      col += vec3(0.96, 0.82, 0.52) * goldRefl * (0.46 + 0.38 * abs(ripple));
      float shimmer = smoothstep(0.42, 0.82, ripple) * (0.16 + 0.36 * capSpan);
      col += vec3(0.32, 0.78, 0.84) * shimmer;
      float shoreLine = exp(-waterDepth * 65.0);
      col += vec3(0.26, 0.68, 0.72) * shoreLine * 0.35;
    } else {
      vec2 skyDir = vec2(p.x, max(0.0, (uv.y - waterHorizon) / (1.0 - waterHorizon)));
      col = sampleSky(skyDir, uTime);
      float rimGlow = exp(-length((p - vec2(0.0, 0.02)) * vec2(0.85, 1.05)) * 2.0);
      col += vec3(0.12, 0.48, 0.52) * rimGlow * 0.32;
    }

    col = pow(clamp(col, 0.0, 1.0), vec3(0.90));
    fragColor = vec4(col, 1.0);
  }`;

  const FS_DOTS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform sampler2D uScene;
  uniform vec2 uBufSize;
  uniform vec2 uCellSize;
  uniform float uDark;

  float bayer4(vec2 cell) {
    int x = int(mod(cell.x, 4.0));
    int y = int(mod(cell.y, 4.0));
    int idx = y * 4 + x;
    const float M[16] = float[16](
       0.0,  8.0,  2.0, 10.0,
      12.0,  4.0, 14.0,  6.0,
       3.0, 11.0,  1.0,  9.0,
      15.0,  7.0, 13.0,  5.0
    );
    return M[idx] / 16.0 - 0.46;
  }

  void main() {
    vec2 px = gl_FragCoord.xy;
    vec2 cell = floor(px / uCellSize);
    vec2 local = fract(px / uCellSize);

    vec2 uv = (clamp(cell, vec2(0.0), uBufSize - 1.0) + 0.5) / uBufSize;
    vec3 s = texture(uScene, uv).rgb;
    float lum = dot(s, vec3(0.299, 0.587, 0.114));
    float d = clamp(lum + bayer4(cell) * 0.24, 0.0, 1.0);
    float level = floor(d * 3.999);
    vec3 ground = mix(vec3(0.039, 0.047, 0.067), vec3(0.039, 0.039, 0.035), uDark);
    if (level < 0.5) {
      fragColor = vec4(ground, 1.0);
      return;
    }
    float rad = level < 1.5 ? 0.17 : (level < 2.5 ? 0.30 : 0.42);
    float dist = length(local - 0.5);
    float aa = max(1.0 / min(uCellSize.x, uCellSize.y), 0.05);
    float dotMask = 1.0 - smoothstep(rad - aa, rad + aa, dist);
    vec3 boost = mix(s, s * mix(1.24, 1.18, uDark) + vec3(mix(0.03, 0.015, uDark)), 0.55);
    fragColor = vec4(mix(ground, clamp(boost, 0.0, 1.0), dotMask), 1.0);
  }`;

  function compile(type: number, src: string): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('capstan shader:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function link(vsSrc: string, fsSrc: string): WebGLProgram | null {
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const program = gl.createProgram();
    if (!program) return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('capstan program:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    return program;
  }

  const progScene = link(VS_QUAD, FS_SCENE);
  const progDots = link(VS_QUAD, FS_DOTS);
  if (!progScene || !progDots) return;

  const locScene = {
    bufSize: gl.getUniformLocation(progScene, 'uBufSize'),
    aspect: gl.getUniformLocation(progScene, 'uAspect'),
    time: gl.getUniformLocation(progScene, 'uTime'),
    pointer: gl.getUniformLocation(progScene, 'uPointer'),
    compact: gl.getUniformLocation(progScene, 'uCompact'),
    dark: gl.getUniformLocation(progScene, 'uDark'),
  };
  const locDots = {
    scene: gl.getUniformLocation(progDots, 'uScene'),
    bufSize: gl.getUniformLocation(progDots, 'uBufSize'),
    cellSize: gl.getUniformLocation(progDots, 'uCellSize'),
    dark: gl.getUniformLocation(progDots, 'uDark'),
  };

  let dark = document.documentElement.getAttribute('data-theme') === 'dark' ? 1.0 : 0.0;
  const vao = gl.createVertexArray();
  const sceneTex = gl.createTexture();
  const fbo = gl.createFramebuffer();

  let w = 0;
  let h = 0;
  let dpr = 1;
  let bufW = 1;
  let bufH = 1;
  let cell = 6;
  let visible = true;
  let rafId = 0;
  const startTime = performance.now();
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;

  function resize(): void {
    const rect = stage.getBoundingClientRect();
    w = Math.max(300, Math.floor(rect.width));
    h = Math.max(240, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    cell = w < 640 ? 5.0 : 6.0;
    bufW = Math.max(40, Math.ceil(w / cell));
    bufH = Math.max(24, Math.ceil(h / cell));

    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, bufW, bufH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function render(now: number): void {
    const t = reduced ? 1.15 : (now - startTime) * 0.001;
    smoothX += (pointerX - smoothX) * 0.05;
    smoothY += (pointerY - smoothY) * 0.05;

    gl.bindVertexArray(vao);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, bufW, bufH);
    gl.useProgram(progScene);
    gl.uniform2f(locScene.bufSize, bufW, bufH);
    gl.uniform2f(locScene.aspect, w, h);
    gl.uniform1f(locScene.time, t);
    gl.uniform2f(locScene.pointer, smoothX, smoothY);
    gl.uniform1f(locScene.compact, w < 860 ? 1.0 : 0.0);
    gl.uniform1f(locScene.dark, dark);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(progDots);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.uniform1i(locDots.scene, 0);
    gl.uniform2f(locDots.bufSize, bufW, bufH);
    gl.uniform2f(locDots.cellSize, cell * dpr, cell * dpr);
    gl.uniform1f(locDots.dark, dark);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!reduced && visible) {
      rafId = requestAnimationFrame(render);
    }
  }

  function start(): void {
    if (rafId) cancelAnimationFrame(rafId);
    render(performance.now());
  }

  resize();
  start();

  window.addEventListener(
    'resize',
    () => {
      resize();
      if (reduced || !visible) render(performance.now());
    },
    { passive: true },
  );

  if (!reduced) {
    stage.addEventListener(
      'pointermove',
      (e: PointerEvent) => {
        const rect = stage.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      },
      { passive: true },
    );
    stage.addEventListener(
      'pointerleave',
      () => {
        pointerX = 0;
        pointerY = 0;
      },
      { passive: true },
    );
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible && !reduced) {
          start();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 },
    ).observe(stage);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (visible && !reduced) {
      start();
    }
  });

  if ('MutationObserver' in window) {
    new MutationObserver(() => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 1.0 : 0.0;
      if (next === dark) return;
      dark = next;
      if (reduced || !visible) render(performance.now());
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
}

initHeroAscii();
