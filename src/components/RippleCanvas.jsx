import React, { useEffect, useRef } from 'react';

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// WebGL Cloth-Ripple Shader + Cursor-Tracked Editorial Spotlight + Day-to-Night Lighting Grading + Split Compare
const FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uFrom;
  uniform sampler2D uTo;
  uniform vec2 uPoint;
  uniform float uR;
  uniform float uSeed;
  uniform float uLive;
  uniform vec3 uTint;
  uniform vec3 uAmbient;
  uniform float uAspect;
  uniform float uCompareMode;
  uniform float uSplitX;
  uniform vec2 uLightPos;
  uniform float uNightMode;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  vec3 applyStudioLighting(vec3 rgb, float alpha, vec2 uv) {
    vec3 outCol = rgb * uAmbient;

    // Cursor-tracked editorial key-light spotlight strictly on her silhouette
    vec2 lightDiff = (uv - uLightPos) * vec2(uAspect, 1.0);
    float spot = exp(-dot(lightDiff, lightDiff) * 3.2);
    float spotStrength = mix(0.055, 0.16, uNightMode);
    outCol += alpha * spot * spotStrength * vec3(1.0, 0.98, 0.94);

    // Day-to-Night evening contrast & subtle warm-cool rim grade in Runway Noir / Twilight
    if (uNightMode > 0.01) {
      float luma = dot(outCol, vec3(0.299, 0.587, 0.114));
      vec3 evening = mix(outCol * 0.86, pow(max(outCol, vec3(0.0)), vec3(1.08)) * vec3(0.95, 0.97, 1.05), 0.55);
      // Subtle specular edge lift on dark leather & metallic hardware
      float spec = smoothstep(0.45, 0.92, luma) * spot * 0.18;
      evening += spec * vec3(1.0, 0.94, 0.85);
      outCol = mix(outCol, evening, uNightMode);
    }

    return outCol;
  }

  void main() {
    if (uCompareMode > 0.5) {
      vec4 leftCol = texture2D(uFrom, vUv);
      vec4 rightCol = texture2D(uTo, vUv);
      vec4 col = vUv.x < uSplitX ? leftCol : rightCol;
      col.rgb = applyStudioLighting(col.rgb, col.a, vUv);
      float divDist = abs(vUv.x - uSplitX);
      float divGlow = exp(-divDist * divDist / 0.000018) * col.a;
      col.rgb += divGlow * uTint * 0.9;
      gl_FragColor = col;
      return;
    }

    vec2 aspectScale = vec2(uAspect, 1.0);
    vec2 diff = (vUv - uPoint) * aspectScale;
    float dist = length(diff);
    vec2 dir = dist > 0.0001 ? normalize(diff) : vec2(0.0, 1.0);

    float n = fbm(vUv * vec2(4.5, 6.8) + uSeed);
    float e = dist + (n - 0.5) * 0.16 - uR;

    float mask = 1.0 - smoothstep(-0.022, 0.022, e);
    float band = exp(-e * e / 0.0012) * uLive;
    float core = exp(-e * e / 0.00016) * uLive;
    float trail = smoothstep(-0.14, 0.0, e) * (1.0 - smoothstep(0.0, 0.015, e)) * uLive;
    float lines = 0.5 + 0.5 * sin(vUv.y * 260.0 - uR * 48.0);

    vec2 push = dir * band * 0.022;
    vec4 a = texture2D(uFrom, clamp(vUv - push, 0.0, 1.0));
    vec4 b = texture2D(uTo, clamp(vUv + push * 0.5, 0.0, 1.0));

    vec4 col = mix(a, b, mask);
    float body = max(a.a, b.a);
    col.rgb = applyStudioLighting(col.rgb, body, vUv);
    col.rgb += body * (uTint * (band * 0.42 + trail * lines * 0.16) + vec3(core * 0.62));

    gl_FragColor = col;
  }
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('Shader compile error:', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createTexture(gl, img) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return tex;
}

export default function RippleCanvas({
  fromUrl,
  toUrl,
  hotspot,
  transitionId,
  slowMotion,
  scanTint,
  ambientTint,
  nightMode = 0,
  lightPos = { x: 0.5, y: 0.35 },
  compareMode,
  splitX,
  reducedMotion,
  loadedImages,
}) {
  const canvasRef = useRef(null);
  const glStateRef = useRef(null);
  const animRef = useRef(null);
  const texturesRef = useRef(new Map());
  const lightPosRef = useRef(lightPos);
  lightPosRef.current = lightPos;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const locPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    glStateRef.current = {
      gl,
      prog,
      uniforms: {
        uFrom: gl.getUniformLocation(prog, 'uFrom'),
        uTo: gl.getUniformLocation(prog, 'uTo'),
        uPoint: gl.getUniformLocation(prog, 'uPoint'),
        uR: gl.getUniformLocation(prog, 'uR'),
        uSeed: gl.getUniformLocation(prog, 'uSeed'),
        uLive: gl.getUniformLocation(prog, 'uLive'),
        uTint: gl.getUniformLocation(prog, 'uTint'),
        uAmbient: gl.getUniformLocation(prog, 'uAmbient'),
        uAspect: gl.getUniformLocation(prog, 'uAspect'),
        uCompareMode: gl.getUniformLocation(prog, 'uCompareMode'),
        uSplitX: gl.getUniformLocation(prog, 'uSplitX'),
        uLightPos: gl.getUniformLocation(prog, 'uLightPos'),
        uNightMode: gl.getUniformLocation(prog, 'uNightMode'),
      },
    };

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      texturesRef.current.forEach((tex) => gl.deleteTexture(tex));
      texturesRef.current.clear();
    };
  }, []);

  const getTex = (url) => {
    const state = glStateRef.current;
    if (!state || !url) return null;
    if (texturesRef.current.has(url)) return texturesRef.current.get(url);
    const img = loadedImages.get(url);
    if (!img || !img.complete || img.naturalWidth === 0) return null;
    const tex = createTexture(state.gl, img);
    texturesRef.current.set(url, tex);
    return tex;
  };

  useEffect(() => {
    const state = glStateRef.current;
    const canvas = canvasRef.current;
    if (!state || !canvas) return;
    const { gl, uniforms } = state;

    const texFrom = getTex(fromUrl) || getTex(toUrl);
    const texTo = getTex(toUrl) || texFrom;
    if (!texFrom || !texTo) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);

    const aspect = w / h;
    const px = hotspot?.x ?? 0.5;
    const py = hotspot?.y ?? 0.6;
    const seed = (transitionId * 1.731) % 50.0;

    const corners = [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ];
    let maxDist = 0;
    for (const [cx, cy] of corners) {
      maxDist = Math.max(maxDist, Math.hypot((cx - px) * aspect, cy - py));
    }
    const endR = maxDist + 0.18;
    const startR = -0.06;

    const drawFrame = (r, live) => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texFrom);
      gl.uniform1i(uniforms.uFrom, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texTo);
      gl.uniform1i(uniforms.uTo, 1);

      gl.uniform2f(uniforms.uPoint, px, py);
      gl.uniform1f(uniforms.uR, r);
      gl.uniform1f(uniforms.uSeed, seed);
      gl.uniform1f(uniforms.uLive, live);
      gl.uniform3f(uniforms.uTint, scanTint[0], scanTint[1], scanTint[2]);
      gl.uniform3f(uniforms.uAmbient, ambientTint[0], ambientTint[1], ambientTint[2]);
      gl.uniform1f(uniforms.uAspect, aspect);
      gl.uniform1f(uniforms.uCompareMode, compareMode ? 1.0 : 0.0);
      gl.uniform1f(uniforms.uSplitX, splitX);
      gl.uniform2f(uniforms.uLightPos, lightPosRef.current.x, lightPosRef.current.y);
      gl.uniform1f(uniforms.uNightMode, nightMode);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    if (animRef.current) cancelAnimationFrame(animRef.current);

    if (compareMode || fromUrl === toUrl || reducedMotion) {
      drawFrame(endR, 0.0);
      return;
    }

    const duration = slowMotion ? 7500 : 1500;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const r = startR + (endR - startR) * ease;
      const live = Math.sin(Math.min(1, t) * Math.PI);
      drawFrame(r, live);

      if (t < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        drawFrame(endR, 0.0);
      }
    };

    animRef.current = requestAnimationFrame(step);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [
    fromUrl,
    toUrl,
    hotspot,
    transitionId,
    slowMotion,
    scanTint,
    ambientTint,
    nightMode,
    lightPos,
    compareMode,
    splitX,
    reducedMotion,
    loadedImages,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className="ripple-canvas"
      aria-label="Interactive model try-on canvas"
    />
  );
}
