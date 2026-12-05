/* ═══════════════════════════════════════════════════════════════════════════
 *  Antigravity Prism v3.2 — Compiled DSH Client Bundle (GPL-3.0-only)
 *  Integrates:
 *   - RMvdesi/obsidian-prism (dual-mascot-rig.js, vial-core.js, ripple-core.js — GPL-3.0)
 *   - Microqian2th/dsh-codex-effort-slider (MIT)
 *   - Woodfish-calibrated Codex Dusk prism palette & frosted glass pull-up
 *  Build: node scripts/build-client.mjs
 * ═══════════════════════════════════════════════════════════════════════════ */
window.__ModuleLoader__.load({
  id: 'dsh-antigravity-prism',
  factory(require) {
    const __vendor = Object.create(null);

    /* ── 1. Vendor: RMvdesi/obsidian-prism/vial-core.js (GPL-3.0) ── */
    (function (globalThis) {
      const module = undefined;
      const exports = undefined;
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.__agVialCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const WAVE_NODES = 24, TUBE_X = 34, TUBE_OUT_R = 21.6, TUBE_IN_R = 19.6, LIP_Y = 18.5;
  const TOP_OUT = 18.5, TOP_IN = 20.5, RC_TOP_OUT = 14.5, RC_TOP_IN = 12.5, HEM_Y = 175.0;
  const FLOOR_OUT = 198.0, FLOOR_IN = 195.0, RC_OUT = 14.5, RC_IN = 12.5;
  const FIXED_DT = 1 / 120, MAX_FRAME_DT = 0.05, MAX_SUBSTEPS = 8, GRAVITY = 460.0, SETTLE_MIN_AGE_SEC = 1.1;

  const clampFillVal = (v) => Math.max(0.06, Math.min(0.95, Number.isFinite(+v) ? +v : 0.46));

  function createWaterVialPhysics(initialOptions = {}) {
    const waveH = new Float32Array(WAVE_NODES), waveV = new Float32Array(WAVE_NODES);
    let fill = clampFillVal(initialOptions.fill ?? 0.46), targetFill = fill, streaming = initialOptions.streaming !== false;
    let tiltAngle = 0, tiltVel = 0, wetLeft = 0, wetRight = 0;
    let pendantProgress = 0, dropCooldown = 0, streamClock = 0, dustCooldown = 0.42, accumulator = 0, tiltAcc = 0;
    const fallingDrops = [], bubbles = [], dropPool = [], bubblePool = [];

    const getSurfaceYNormalized = () => 1 - fill;

    const getSurfacePixelY = () => (HEM_Y + 14) - fill * ((HEM_Y + 14) - (LIP_Y + 8));
    const sampleWaveAt = (nx) => {
      const t = Math.max(0, Math.min(1, (nx + 1) * 0.5)) * (WAVE_NODES - 1), i0 = Math.min(WAVE_NODES - 2, Math.floor(t)), f = t - i0;
      return waveH[i0] * (1 - f) + waveH[i0 + 1] * f;
    };
    const localSurfaceY = (xPx) => getSurfacePixelY() + Math.tan(tiltAngle) * xPx + sampleWaveAt(xPx / TUBE_IN_R);
    const boreHalfWidthAt = (yPx) => {
      if (yPx <= TOP_IN || yPx >= FLOOR_IN) return 0;
      const cyTop = TOP_IN + RC_TOP_IN;
      if (yPx < cyTop) { const dt = cyTop - yPx; return TUBE_IN_R - RC_TOP_IN + Math.sqrt(Math.max(0, RC_TOP_IN * RC_TOP_IN - dt * dt)); }
      const db = yPx - (FLOOR_IN - RC_IN);
      return db <= 0 ? TUBE_IN_R : db >= RC_IN ? TUBE_IN_R - RC_IN : TUBE_IN_R - RC_IN + Math.sqrt(Math.max(0, RC_IN * RC_IN - db * db));
    };
    const spawnSplashBubbles = (normX, count, gentle = false) => {
      const surfY = getSurfacePixelY();
      for (let i = 0; i < count; i++) {
        if (bubbles.length >= 10) bubblePool.push(bubbles.shift());
        const b = bubblePool.pop() || {}, jx = (Math.random() - 0.5) * 8.0;
        b.y = gentle ? Math.min(HEM_Y + 10, Math.max(surfY + 14, FLOOR_IN - 12 - Math.random() * 18)) : Math.min(HEM_Y + 11, surfY + 5 + Math.random() * 14);
        b.r = gentle ? 0.95 + Math.random() * 0.65 : 1.3 + Math.random() * 1.45;
        const maxX = Math.max(2, boreHalfWidthAt(b.y) - b.r - 1.2);
        b.x = Math.max(-maxX, Math.min(maxX, normX * (TUBE_IN_R - 4) + jx));
        b.vx = (Math.random() - 0.5) * (gentle ? 3.5 : 9.0); b.vy = gentle ? -(14 + Math.random() * 9) : -(22 + Math.random() * 24);
        b.phase = Math.random() * Math.PI * 2; b.aspect = 1.0; b.alpha = gentle ? 0.72 : 0.92; b.gentle = gentle;
        bubbles.push(b);
      }
    };
    const injectWaveRange = (cN, wN, aV) => {
      const idxF = Math.max(0, Math.min(WAVE_NODES - 1, ((cN + 1) * 0.5) * (WAVE_NODES - 1)));
      for (let i = 0; i < WAVE_NODES; i++) {
        const d = Math.abs(i - idxF);
        if (d <= wN) waveV[i] = Math.max(-65, Math.min(65, waveV[i] + aV * 0.5 * (1 + Math.cos((d / Math.max(1, wN)) * Math.PI))));
      }
    };
    const injectSlosh = (impulse = 1.6) => {
      const s = Math.max(-3.8, Math.min(3.8, Number(impulse) || 0));
      tiltVel += s * 1.85;
      for (let i = 0; i < WAVE_NODES; i++) { const nm = (i / (WAVE_NODES - 1)) * 2 - 1; waveV[i] += nm * s * 18.0 + Math.sin(nm * 4.2) * Math.abs(s) * 4.2; }
      if (Math.abs(s) > 0.85) spawnSplashBubbles(s > 0 ? 0.25 : -0.25, 2, false);
    };

    const injectTilt = (angleOrImpulse = 0.18) => {
      const s = Math.max(-1.6, Math.min(1.6, Number(angleOrImpulse) || 0));
      tiltAngle = Math.max(-0.48, Math.min(0.48, tiltAngle + s * 0.45)); tiltVel += s * 2.2;
      for (let i = 0; i < WAVE_NODES; i++) waveV[i] += ((i / (WAVE_NODES - 1)) * 2 - 1) * s * 12.0;
    };
    const injectFingerPoke = (normX = 0, normY = 0.5, vx = 0, vy = 0) => {
      const nx = Math.max(-1, Math.min(1, normX)), pushX = Math.max(-2.6, Math.min(2.6, vx * 0.14));
      if (Math.abs(normY - getSurfaceYNormalized()) < 0.22) {
        injectWaveRange(nx, 4.5, -24 + vy * 1.4); tiltVel += pushX * 0.62;
        if (nx < -0.35) wetLeft = Math.min(0.42, wetLeft + 0.16);
        if (nx > 0.35) wetRight = Math.min(0.42, wetRight + 0.16);
        spawnSplashBubbles(nx * 0.7, 2, false);
      } else { injectWaveRange(nx, 3.2, -11.5); tiltVel += (pushX !== 0 ? pushX : nx * 0.4) * 0.44; }
    };
    const spawnDropletNow = () => {
      if (fallingDrops.length >= 4) return;
      pendantProgress = 0; dropCooldown = 0.72;
      const d = dropPool.pop() || {};
      d.x = (Math.random() - 0.5) * 1.8; d.y = LIP_Y + 5.0; d.vx = 0; d.vy = 38.0; d.r = 2.55;
      fallingDrops.push(d);
    };
    const computeEnergy = () => { let e = 0; for (let i = 0; i < WAVE_NODES; i++) e += Math.abs(waveH[i]) + Math.abs(waveV[i]) * 0.05; return e; };

    const subStep = (dt) => {
      const diffFill = targetFill - fill;
      if (Math.abs(diffFill) < 0.00018) {
        fill = targetFill;
      } else {
        fill += diffFill * Math.min(1, dt * 6.0);
      }

      // 1. 精密水平仪高阻尼重力摆
      const omegaT = 7.2;
      const zetaT = 0.40;
      let streamTorque = 0;
      if (streaming) {
        streamClock += dt;
        streamTorque = Math.sin(streamClock * 1.55) * 0.22 + Math.sin(streamClock * 2.7 + 1.1) * 0.09;
      }
      const accT = -2 * zetaT * omegaT * tiltVel - omegaT * omegaT * tiltAngle + streamTorque;
      tiltAcc = accT;
      tiltVel += accT * dt;
      tiltAngle = Math.max(-0.48, Math.min(0.48, tiltAngle + tiltVel * dt));
      if (!streaming && Math.abs(tiltAngle) < 0.00035 && Math.abs(tiltVel) < 0.0012) {
        tiltAngle = 0;
        tiltVel = 0;
        tiltAcc = 0;
      }
      const sinT = Math.sin(tiltAngle);
      const cosT = Math.cos(tiltAngle);

      if (tiltAngle < -0.11) wetLeft = Math.max(wetLeft, Math.min(0.42, (-tiltAngle - 0.08) * 1.15));
      if (tiltAngle > 0.11) wetRight = Math.max(wetRight, Math.min(0.42, (tiltAngle - 0.08) * 1.15));

      // 2. 24 节点 1D 阻尼浅水波
      const c2 = 380.0;
      const damp = 2.65;
      const restore = 26.0;
      const tiltPump = -tiltAcc * 0.30;
      for (let i = 0; i < WAVE_NODES; i++) {
        const hL = i > 0 ? waveH[i - 1] : waveH[0];
        const hR = i < WAVE_NODES - 1 ? waveH[i + 1] : waveH[WAVE_NODES - 1];
        const lap = hL + hR - 2 * waveH[i];
        const norm = (i / (WAVE_NODES - 1)) * 2 - 1;
        const acc = c2 * lap - damp * waveV[i] - restore * waveH[i] + tiltPump * norm;
        waveV[i] += acc * dt;
      }
      let sumH = 0;
      for (let i = 0; i < WAVE_NODES; i++) {
        waveH[i] = Math.max(-10, Math.min(10, waveH[i] + waveV[i] * dt));
        sumH += waveH[i];
      }
      const meanFix = (sumH / WAVE_NODES) * 0.025;
      let restEnergy = 0;
      for (let i = 0; i < WAVE_NODES; i++) {
        waveH[i] -= meanFix;
        restEnergy += Math.abs(waveH[i]) + Math.abs(waveV[i]) * 0.05;
      }
      if (!streaming && tiltAngle === 0 && tiltVel === 0 && restEnergy < 0.05) {
        waveH.fill(0);
        waveV.fill(0);
      }

      const runL = -waveH[0] - 1.2;
      const runR = -waveH[WAVE_NODES - 1] - 1.2;
      if (runL > 0) wetLeft = Math.max(wetLeft, Math.min(0.42, runL * 0.035));
      if (runR > 0) wetRight = Math.max(wetRight, Math.min(0.42, runR * 0.035));
      wetLeft = Math.max(0, wetLeft - dt * 0.14);
      wetRight = Math.max(0, wetRight - dt * 0.14);

      // 3. 流式微粒与下坠液滴/微泡物理
      pendantProgress = Math.max(0, pendantProgress - dt * 2.0);
      if (dropCooldown > 0) dropCooldown = Math.max(0, dropCooldown - dt);
      if (streaming && fill > 0.14 && !fallingDrops.length) {
        dustCooldown -= dt;
        if (dustCooldown <= 0 && bubbles.length < 4) { dustCooldown = 0.62 + Math.random() * 0.45; spawnSplashBubbles((Math.random() - 0.5) * 1.1, 1, true); }
      }
      for (let i = fallingDrops.length - 1; i >= 0; i--) {
        const d = fallingDrops[i];
        d.vx += -GRAVITY * sinT * dt; d.vy += GRAVITY * cosT * dt; d.x += d.vx * dt; d.y += d.vy * dt;
        const limD = Math.max(0, boreHalfWidthAt(d.y) - d.r - 0.6);
        if (d.x < -limD) { d.x = -limD; d.vx = Math.abs(d.vx) * 0.12; wetLeft = Math.max(wetLeft, 0.12); }
        else if (d.x > limD) { d.x = limD; d.vx = -Math.abs(d.vx) * 0.12; wetRight = Math.max(wetRight, 0.12); }
        if (d.y >= localSurfaceY(d.x) - 1.5) {
          const nx = d.x / TUBE_IN_R; injectWaveRange(nx, 4.2, -32.0); spawnSplashBubbles(nx, 3, false);
          dropPool.push(d); fallingDrops.splice(i, 1);
        }
      }
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.phase += dt * (b.gentle ? 3.8 : 5.8 + 2.0 / b.r);
        const rise = b.gentle ? 16 + b.r * 5 : 25 + b.r * 8, relax = Math.min(1, dt * 3.0);
        b.vx += (sinT * rise - b.vx) * relax; b.vy += (-cosT * rise - b.vy) * relax;
        const wob = Math.sin(b.phase) * (b.gentle ? 3.2 : 5.6 + b.r * 2.2);
        b.x += (b.vx + cosT * wob) * dt; b.y += (b.vy + sinT * wob) * dt;
        b.aspect = 1 + (b.gentle ? 0.10 : 0.18) * Math.sin(b.phase * 2 + 0.6);
        const limB = Math.max(0, boreHalfWidthAt(b.y) - b.r - 1.0);
        b.x = Math.max(-limB, Math.min(limB, b.x)); b.y = Math.min(HEM_Y + 11, b.y);
        if (b.y <= localSurfaceY(b.x) + 2.5) { injectWaveRange(b.x / TUBE_IN_R, 2.0, b.gentle ? -0.6 : -4.4); bubblePool.push(b); bubbles.splice(i, 1); }
      }
    };

    const step = (dtRaw) => {
      accumulator += Math.max(0.001, Math.min(MAX_FRAME_DT, Number(dtRaw || 0.016)));
      let n = 0;
      while (accumulator >= FIXED_DT && n < MAX_SUBSTEPS) { subStep(FIXED_DT); accumulator -= FIXED_DT; n++; }
      if (n >= MAX_SUBSTEPS) accumulator = 0;
    };
    const isSettled = () => !streaming && !fallingDrops.length && !bubbles.length && Math.abs(targetFill - fill) < 0.001 && Math.abs(tiltAngle) < 0.005 && Math.abs(tiltVel) < 0.015 && computeEnergy() < 0.24 && wetLeft < 0.06 && wetRight < 0.06;
    const readSnapshotInto = (out) => Object.assign(out, { fill, targetFill, fillError: Math.abs(targetFill - fill), tiltAngle, tiltVel, waveEnergy: computeEnergy(), pendantSize: pendantProgress, fallingCount: fallingDrops.length, bubbleCount: bubbles.length, wetLeft, wetRight, streaming });
    const getSnapshot = () => { const s = readSnapshotInto({}); s.waveEnergy = Number(s.waveEnergy.toFixed(3)); return s; };
    return {
      waveH, fallingDrops, bubbles, readSnapshotInto,
      setTargetFill(next) { targetFill = clampFillVal(next ?? 0.46); },
      snapFillNow(next) { targetFill = fill = clampFillVal(next ?? targetFill); },
      setStreaming(on) { streaming = Boolean(on); },
      injectSlosh, injectTilt, injectFingerPoke, spawnDropletNow, getSurfacePixelY, isSettled, step, getSnapshot,
    };
  }

  // ── WebGL2 Antigravity Prism 512K 光学水试管 Shader（深空电离 + 白昼高硼硅晴空蓝实验室玻璃） ──
  const VERT_SRC = `#version 300 es
    precision highp float;
    in vec2 a_pos;
    out highp vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `#version 300 es
    precision mediump float;
    in highp vec2 v_uv;
    out vec4 outColor;

    uniform highp vec2 u_res;
    uniform highp float u_time;
    uniform float u_dark;
    uniform float u_fill;
    uniform float u_tilt;
    uniform vec3 u_tiltTrig;
    uniform vec3 u_tint;
    uniform float u_camp;
    uniform float u_accent;
    uniform float u_critical;
    uniform float u_pendant;
    uniform float u_wetL;
    uniform float u_wetR;
    uniform float u_hoverSlice;
    uniform sampler2D u_waveTex;
    uniform sampler2D u_scaleTex;
    uniform vec4 u_drops[4];
    uniform vec4 u_bubbles[8];
    uniform vec2 u_bubShape[8];
    uniform vec3 u_ratios;

    const highp float CX = 34.0;
    const highp float R_OUT = 21.6;
    const highp float R_IN = 19.6;
    const highp float TOP_OUT = 18.5;
    const highp float TOP_IN = 20.5;
    const highp float LIP_Y = 18.5;
    const highp float HEM_Y = 175.0;
    const highp float FLOOR_OUT = 198.0;
    const highp float FLOOR_IN = 195.0;
    const highp float RC_OUT = 14.5;
    const highp float RC_IN = 12.5;
    const highp float H_BOX_OUT = 89.75;
    const highp float Y_MID_OUT = 108.25;
    const highp float H_BOX_IN = 87.25;
    const highp float Y_MID_IN = 107.75;

    const vec3 ION_DEEP = vec3(0.059, 0.090, 0.227);
    const vec3 ION_SYS = vec3(0.106, 0.286, 0.698);
    const vec3 ION_CONV = vec3(0.192, 0.525, 1.000);
    const vec3 ION_TOOL = vec3(0.361, 0.776, 0.988);
    const vec3 ION_HAZE = vec3(0.690, 0.875, 1.000);

    const vec3 DAY_AIR = vec3(0.880, 0.920, 0.980);
    const vec3 DAY_RIM_REF = vec3(0.118, 0.251, 0.686);
    const vec3 DAY_ROYAL = vec3(0.114, 0.306, 0.847);
    const vec3 DAY_COBALT = vec3(0.145, 0.388, 0.922);
    const vec3 DAY_SKY = vec3(0.008, 0.518, 0.780);
    const vec3 DAY_CROWN = vec3(0.055, 0.600, 0.885);
    const vec3 DAY_MENISCUS = vec3(0.016, 0.275, 0.635);
    const vec3 DAY_VIOLET = vec3(0.486, 0.227, 0.929);
    const vec3 DAY_AMBER_RED = vec3(0.918, 0.345, 0.047);

    // 阵营色偏参考常量 & 深色临界态琥珀熔金色阶
    const vec3 CLD_CONV = vec3(0.820, 0.490, 0.280);
    const vec3 CAMP_INDIGO = vec3(0.165, 0.275, 0.725);
    const vec3 CAMP_ASTRAL = vec3(0.395, 0.545, 0.980);
    const vec3 CRIT_DEEP = vec3(0.360, 0.145, 0.035);
    const vec3 CRIT_SYS = vec3(0.740, 0.330, 0.075);
    const vec3 CRIT_CONV = vec3(0.945, 0.600, 0.070);
    const vec3 CRIT_TOOL = vec3(0.995, 0.835, 0.310);

    void layerOver(inout vec3 col, inout float alpha, vec3 srcCol, float srcA) {
      float a = clamp(srcA, 0.0, 1.0);
      if (a <= 1e-4) return;
      float outA = a + alpha * (1.0 - a);
      col = (srcCol * a + col * alpha * (1.0 - a)) / max(outA, 1e-4);
      alpha = outA;
    }

    highp float roundedBoxSdf(highp vec2 p, highp vec2 halfExt, highp float r) {
      highp vec2 d = abs(p) - (halfExt - vec2(r));
      return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
    }

    float waveAt(int idx) {
      vec2 rg = texelFetch(u_waveTex, ivec2(idx, 0), 0).rg;
      return (rg.r * 65280.0 + rg.g * 255.0) * (32.0 / 65535.0) - 16.0;
    }

    float sampleWave(float uNorm) {
      float t = clamp((uNorm + 1.0) * 0.5, 0.0, 1.0) * 23.0;
      int i1 = int(clamp(floor(t), 0.0, 22.0));
      float f = t - float(i1);
      float f2 = f * f;
      float p0 = waveAt(max(i1 - 1, 0));
      float p1 = waveAt(i1);
      float p2 = waveAt(i1 + 1);
      float p3 = waveAt(min(i1 + 2, 23));
      return 0.5 * (2.0 * p1 + (-p0 + p2) * f + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f2 + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * f2 * f);
    }

    float fastAsin(float x) {
      float a = abs(x);
      float r = 1.5707963 - sqrt(max(0.0, 1.0 - a)) * (1.5707288 + a * (-0.2121144 + a * (0.0742610 - 0.0187293 * a)));
      return x < 0.0 ? -r : r;
    }

    float hash12(highp vec2 p) {
      highp vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float vNoise(highp vec2 p) {
      highp vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
                 mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    float fbm3(highp vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 3; i++) {
        v += a * vNoise(p);
        p = p * 2.04 + vec2(11.3, 7.9);
        a *= 0.5;
      }
      return v;
    }

    highp float capsuleHalfWidth(highp float yPx, highp float topY, highp float botY, highp float rSide, highp float rc) {
      if (yPx < topY || yPx > botY) return 0.0;
      highp float cyT = topY + rc;
      if (yPx < cyT) {
        highp float dt = cyT - yPx;
        return rSide - rc + sqrt(max(0.0, rc * rc - dt * dt));
      }
      highp float cyB = botY - rc;
      if (yPx > cyB) {
        highp float db = yPx - cyB;
        return rSide - rc + sqrt(max(0.0, rc * rc - db * db));
      }
      return rSide;
    }

    vec3 evalHorizonSpectrum(float hFrac) {
      float h = clamp(hFrac, 0.0, 1.0);
      if (u_dark > 0.5) {
        vec3 crit = mix(CRIT_DEEP, CRIT_SYS, smoothstep(0.0, 0.36, h));
        crit = mix(crit, CRIT_CONV, smoothstep(0.30, 0.76, h));
        crit = mix(crit, CRIT_TOOL, smoothstep(0.68, 1.00, h));
        if (u_accent > 2.5) {
          vec3 monoSea = mix(vec3(0.110, 0.115, 0.128), vec3(0.310, 0.320, 0.345), smoothstep(0.0, 0.40, h));
          monoSea = mix(monoSea, vec3(0.580, 0.595, 0.625), smoothstep(0.34, 0.78, h));
          monoSea = mix(monoSea, vec3(0.865, 0.875, 0.895), smoothstep(0.70, 1.00, h));
          return mix(monoSea, crit, u_critical);
        }
        if (u_accent > 1.5) {
          vec3 ambSea = mix(vec3(0.215, 0.095, 0.025), vec3(0.580, 0.270, 0.055), smoothstep(0.0, 0.40, h));
          ambSea = mix(ambSea, vec3(0.851, 0.467, 0.024), smoothstep(0.34, 0.78, h));
          ambSea = mix(ambSea, vec3(0.984, 0.749, 0.141), smoothstep(0.70, 1.00, h));
          return mix(ambSea, crit, u_critical);
        }
        if (u_accent > 0.5) {
          vec3 irisSea = mix(vec3(0.110, 0.055, 0.255), vec3(0.310, 0.165, 0.720), smoothstep(0.0, 0.40, h));
          irisSea = mix(irisSea, vec3(0.545, 0.361, 0.965), smoothstep(0.34, 0.78, h));
          irisSea = mix(irisSea, vec3(0.768, 0.620, 0.992), smoothstep(0.70, 1.00, h));
          return mix(irisSea, crit, u_critical);
        }
        vec3 sea = mix(ION_DEEP, ION_SYS, smoothstep(0.0, 0.38, h));
        sea = mix(sea, ION_CONV, smoothstep(0.30, 0.78, h));
        sea = mix(sea, ION_TOOL, smoothstep(0.68, 1.00, h));
        vec3 darkCamp = mix(CAMP_INDIGO, CAMP_ASTRAL, smoothstep(0.22, 0.96, h));
        return mix(mix(sea, darkCamp, u_camp * 0.22), crit, u_critical);
      }

      vec3 dayCrit = mix(DAY_VIOLET * 0.86, DAY_VIOLET, smoothstep(0.0, 0.34, h));
      dayCrit = mix(dayCrit, DAY_AMBER_RED, smoothstep(0.28, 0.80, h));
      dayCrit = mix(dayCrit, vec3(0.960, 0.560, 0.065), smoothstep(0.76, 1.00, h));
      if (u_accent > 2.5) {
        vec3 dayMono = mix(vec3(0.153, 0.153, 0.165), vec3(0.322, 0.322, 0.357), smoothstep(0.0, 0.50, h));
        return mix(mix(dayMono, vec3(0.455, 0.455, 0.490), smoothstep(0.45, 1.00, h)), dayCrit, u_critical);
      }
      if (u_accent > 1.5) {
        vec3 dayAmb = mix(vec3(0.706, 0.325, 0.035), vec3(0.851, 0.467, 0.024), smoothstep(0.0, 0.50, h));
        return mix(mix(dayAmb, vec3(0.961, 0.620, 0.043), smoothstep(0.45, 1.00, h)), dayCrit, u_critical);
      }
      if (u_accent > 0.5) {
        vec3 dayIris = mix(vec3(0.357, 0.129, 0.714), vec3(0.486, 0.227, 0.929), smoothstep(0.0, 0.50, h));
        return mix(mix(dayIris, vec3(0.659, 0.333, 0.969), smoothstep(0.45, 1.00, h)), dayCrit, u_critical);
      }
      vec3 daySea = mix(DAY_ROYAL, DAY_COBALT, smoothstep(0.0, 0.48, h));
      daySea = mix(daySea, DAY_SKY, smoothstep(0.42, 0.88, h));
      daySea = mix(daySea, DAY_CROWN, smoothstep(0.82, 1.00, h));
      daySea = mix(daySea, mix(DAY_VIOLET, CLD_CONV, 0.32 * h), u_camp * 0.20);
      float warnShift = smoothstep(0.68, 0.85, u_fill);
      daySea = mix(daySea, mix(DAY_ROYAL, DAY_VIOLET, smoothstep(0.10, 0.78, h)), warnShift * 0.68);
      return mix(daySea, dayCrit, u_critical);
    }

    void drawIonDroplet(inout vec3 col, inout float alpha, highp vec2 px, highp vec2 center, float rad, vec3 dropCol, float darkMode) {
      vec2 p = px - center;
      float rLim = rad * 2.2 + 2.0;
      if (dot(p, p) > rLim * rLim) return;
      vec2 q = vec2(p.x * 1.15, (p.y + 0.35 * rad) * 0.68);
      float rn = length(q) / max(0.7, rad);
      float halo = exp(-rn * rn * 2.4);
      float coreDist = length(vec2(p.x * 1.05, p.y * 0.92)) / max(0.6, rad);
      float core = 1.0 - smoothstep(0.35, 0.88, coreDist);
      vec3 bodyTint = darkMode > 0.5 ? mix(dropCol, ION_HAZE, 0.45) : mix(DAY_ROYAL, DAY_SKY, 0.55);
      layerOver(col, alpha, bodyTint, halo * mix(0.68, 0.62, darkMode));
      if (darkMode <= 0.5) {
        float rim = (1.0 - smoothstep(0.62, 1.02, coreDist)) * smoothstep(0.32, 0.68, coreDist);
        layerOver(col, alpha, DAY_MENISCUS, rim * 0.82);
      }
      layerOver(col, alpha, mix(vec3(0.96, 0.99, 1.0), dropCol, 0.28), core * 0.92);
    }

    void main() {
      highp vec2 scaleUv = vec2(v_uv.x, 1.0 - v_uv.y);
      highp vec2 px = vec2(v_uv.x * 96.0, scaleUv.y * 220.0);
      highp float dx = px.x - CX;

      // 1. 一体封闭式修长圆角高硼硅/暗曜石纯透晶舱精确 SDF
      highp float sdfOut = roundedBoxSdf(vec2(dx, px.y - Y_MID_OUT), vec2(R_OUT, H_BOX_OUT), RC_OUT);
      highp float distOut = -sdfOut;
      if (distOut <= -0.8) {
        outColor = texture(u_scaleTex, scaleUv);
        return;
      }

      highp float sdfIn = roundedBoxSdf(vec2(dx, px.y - Y_MID_IN), vec2(R_IN, H_BOX_IN), RC_IN);
      highp float distIn = -sdfIn;
      highp float rOutAtY = capsuleHalfWidth(px.y, TOP_OUT, FLOOR_OUT, R_OUT, RC_OUT);
      highp float rInAtY = capsuleHalfWidth(px.y, TOP_IN, FLOOR_IN, R_IN, RC_IN);
      bool inInnerBore = distIn > -0.6;

      vec3 col = vec3(0.0);
      float alpha = 0.0;

      // 2. 实时 3D 液位与电离激光弯月面坐标
      highp float topChamber = LIP_Y + 8.0;
      highp float botChamber = HEM_Y + 14.0;
      highp float baseSurfY = botChamber - u_fill * (botChamber - topChamber);
      float uIn = (rInAtY > 0.5) ? clamp(dx / rInAtY, -1.0, 1.0) : clamp(dx / R_IN, -1.0, 1.0);
      float au = abs(uIn);
      float slopeTilt = u_tiltTrig.z * dx;
      float waveDisp = sampleWave(uIn);
      float capillary = -1.55 * (au * au * au);

      highp float surfCenterY = baseSurfY + slopeTilt + waveDisp + capillary;
      float perspAmp = (rInAtY > 0.0) ? (0.205 * rInAtY * sqrt(max(0.0, 1.0 - uIn * uIn))) : 0.0;
      highp float surfBackY = surfCenterY - perspAmp;
      highp float surfFrontY = surfCenterY + perspAmp;

      float sumR = max(1e-3, u_ratios.x + u_ratios.y + u_ratios.z);
      float colH = max(12.0, FLOOR_IN - baseSurfY);
      float hFrac = clamp((FLOOR_IN - (px.y - slopeTilt * 0.72 - waveDisp * 0.45)) / colH, 0.0, 1.0);
      vec3 ionBase = evalHorizonSpectrum(hFrac);
      vec3 surfTint = evalHorizonSpectrum(0.96);

      // 3. 玻璃舱空气底衬与白昼高硼硅深蓝折射侧壁
      float bodyAA = smoothstep(-0.55, 0.45, distOut);
      float uOut = clamp(dx / max(1.0, rOutAtY), -1.0, 1.0);
      float auOut = abs(uOut), auOut2 = auOut * auOut, auOutS = sqrt(auOut);
      float lensCurve = auOut2 * auOutS;
      vec3 airBackCol = u_dark > 0.5 ? vec3(0.045, 0.068, 0.125) : DAY_AIR;
      float airBackA = u_dark > 0.5
        ? 0.11 * (0.30 + 0.70 * (auOut2 * auOut * auOutS))
        : mix(0.26, 0.42, lensCurve);
      layerOver(col, alpha, airBackCol, airBackA * bodyAA);

      if (u_dark <= 0.5) {
        float wallBand = smoothstep(3.4, 0.8, distOut) * bodyAA;
        float sideRefract = smoothstep(0.66, 0.98, auOut) * bodyAA;
        float capArc = (smoothstep(TOP_OUT + 6.5, TOP_OUT + 1.2, px.y) + smoothstep(FLOOR_OUT - 7.5, FLOOR_OUT - 1.2, px.y)) * bodyAA;
        float refractMask = clamp(max(wallBand * 0.85, sideRefract * 0.92) + capArc * 0.42, 0.0, 1.0);
        layerOver(col, alpha, DAY_RIM_REF, refractMask * 0.28);
      }

      if (px.y < TOP_OUT + RC_OUT) {
        float dDy = (px.y - (TOP_OUT + 2.8)) / 2.2, dDx = (dx + 5.0) / 10.5;
        float domeGlow = exp(-dDy * dDy - dDx * dDx) * bodyAA;
        vec3 domeCol = u_dark > 0.5 ? mix(ION_HAZE, vec3(1.0), 0.5) : mix(DAY_COBALT, DAY_SKY, 0.45);
        layerOver(col, alpha, domeCol, domeGlow * mix(0.26, 0.32, u_dark));
      }

      // 4. 连续电离能量柱 + 微米星尘缓升
      if (inInnerBore && px.y >= surfBackY - 0.6) {
        float boreMask = smoothstep(-0.45, 0.55, distIn) * smoothstep(-0.5, 0.5, px.y - surfBackY);
        float depthPx = max(0.0, px.y - surfCenterY);
        float nz = sqrt(max(0.0, 1.0 - uIn * uIn));

        highp vec2 flowUv = vec2(dx / 25.0, (px.y + u_time * 10.5) / 38.0);
        float plasma = fbm3(flowUv + vec2(sin(u_time * 0.38) * 0.22, 0.0));
        float field = smoothstep(0.18, 0.84, plasma) * (0.42 + 0.58 * nz);

        vec3 ionBody;
        if (u_dark > 0.5) {
          vec3 darkEdgeTint = mix(ION_DEEP * 0.84, CRIT_DEEP, u_critical);
          vec3 deepBody = mix(darkEdgeTint, ionBase, 0.28 + 0.66 * nz);
          ionBody = deepBody * (0.72 + 0.26 * nz) * (0.88 + 0.18 * field);
          float horizonCrown = exp(-depthPx / 7.5) * (0.35 + 0.65 * nz);
          ionBody += surfTint * horizonCrown * 0.15;
          float subRim = smoothstep(2.4, 0.35, distIn) * smoothstep(-0.2, 0.5, distIn);
          ionBody = mix(ionBody, mix(surfTint, ION_HAZE, 0.30), subRim * 0.38);
          float bx = dx / 11.0, by = (px.y - (FLOOR_IN - 3.0)) / 3.6;
          ionBody += mix(ION_CONV, CRIT_CONV, u_critical) * exp(-bx * bx - by * by) * 0.16;
        } else {
          vec3 lightEdge = mix(DAY_ROYAL * 0.72, DAY_VIOLET * 0.68, u_critical);
          vec3 richBody = mix(lightEdge, ionBase, 0.32 + 0.68 * nz);
          ionBody = richBody * (0.88 + 0.16 * nz) * (0.92 + 0.14 * field);
          float horizonCrown = exp(-depthPx / 8.5) * (0.40 + 0.60 * nz);
          ionBody = mix(ionBody, mix(surfTint, vec3(0.75, 0.92, 1.0), 0.36), horizonCrown * 0.28);
          float subRim = smoothstep(2.6, 0.35, distIn) * smoothstep(-0.2, 0.5, distIn);
          ionBody = mix(ionBody, mix(DAY_RIM_REF, DAY_MENISCUS, 0.45), subRim * 0.42);
          float bx = dx / 11.5, by = (px.y - (FLOOR_IN - 3.2)) / 3.8;
          ionBody += mix(DAY_COBALT, DAY_AMBER_RED, u_critical) * exp(-bx * bx - by * by) * 0.18;
        }

        layerOver(col, alpha, clamp(ionBody, 0.0, 1.0), boreMask * mix(0.93, 0.91, u_dark));

        // 4b. 失重微米星尘半调点阵（fastAsin 替代 asin）
        if (depthPx > 1.8) {
          float arcX = fastAsin(clamp(uIn, -0.96, 0.96)) * R_IN;
          float waveSyncY = slopeTilt * 0.85 + waveDisp * 0.75;
          highp float pTime = px.y - waveSyncY + u_time * 6.2;
          highp vec2 stardustUv = vec2(arcX / 6.0, pTime / 6.0);
          highp vec2 cellId = floor(stardustUv);
          vec2 cellF = fract(stardustUv) - 0.5;
          float rnd = hash12(cellId + vec2(3.7, 9.1));
          vec2 starOff = cellF - vec2((rnd - 0.5) * 0.28, sin(rnd * 6.283 + u_time * 1.2) * 0.12);
          float dotRad = mix(0.09, 0.20, smoothstep(0.18, 0.95, rnd));
          float dotMask = (1.0 - smoothstep(dotRad - 0.07, dotRad + 0.03, length(starOff)));
          float upperBoost = 0.32 + 0.68 * exp(-depthPx / 54.0);
          float twinkle = 0.65 + 0.35 * sin(u_time * 2.1 + rnd * 12.566);
          float stardustVis = dotMask * step(0.36, rnd) * upperBoost * twinkle * nz * smoothstep(0.6, 2.5, distIn) * boreMask;
          vec3 baseStar = u_dark > 0.5 ? mix(ION_TOOL, ION_HAZE, 0.62) : vec3(0.92, 0.98, 1.0);
          vec3 starCol = mix(mix(baseStar, vec3(0.68, 0.75, 1.0), u_camp * 0.42), CRIT_TOOL, u_critical);
          layerOver(col, alpha, min(starCol * 1.22, 1.0), stardustVis * mix(0.62, 0.70, u_dark));
        }

        // 4c. 缓升 3D 星尘微粒与晶莹气泡描边（u_tiltTrig 提至循环外，0 cos/sin）
        if (px.y >= surfCenterY + 1.0) {
          float ca = u_tiltTrig.x, sa = u_tiltTrig.y;
          for (int i = 0; i < 8; i++) {
            vec4 b = u_bubbles[i];
            if (b.w <= 0.0) continue;
            float bRad = b.z, bLim = bRad * 2.2 + 1.4;
            vec2 bp0 = px - vec2(CX + b.x, b.y);
            if (dot(bp0, bp0) > bLim * bLim) continue;
            vec2 bpr = vec2(ca * bp0.x + sa * bp0.y, -sa * bp0.x + ca * bp0.y);
            float asp = max(0.65, u_bubShape[i].x);
            vec2 bp = vec2(bpr.x / asp, bpr.y * asp);
            float bd = length(bp) / max(0.6, bRad);
            float halo = exp(-bd * bd * 1.55) * b.w * boreMask;
            float sparkCore = (1.0 - smoothstep(0.22, 0.76, bd)) * b.w * boreMask;
            layerOver(col, alpha, mix(surfTint, ION_HAZE, 0.45), halo * 0.40);
            if (u_dark <= 0.5) {
              float bubRim = (1.0 - smoothstep(0.72, 1.08, bd)) * smoothstep(0.42, 0.76, bd) * b.w * boreMask;
              layerOver(col, alpha, mix(DAY_MENISCUS, DAY_VIOLET, u_critical), bubRim * 0.85);
            }
            layerOver(col, alpha, vec3(0.95, 0.99, 1.0), sparkCore * 0.88);
          }
        }
      }

      // 5. 3D 折光椭圆液面 + 高对比度弯月面刀锋（复用单次 wL/wR 斜率与曲率差）
      if (inInnerBore) {
        float boreMask = smoothstep(-0.35, 0.55, distIn);
        float dFront = abs(px.y - surfFrontY);
        bool inDisc = px.y >= surfBackY - 0.5 && px.y <= surfFrontY + 0.5;
        bool needSlope = inDisc || (u_dark > 0.5 && dFront < 5.0);
        float wSlopeAbs = 0.0, wCurvAbs = 0.0;
        if (needSlope) {
          float wR = sampleWave(min(1.0, uIn + 0.06));
          float wL = sampleWave(max(-1.0, uIn - 0.06));
          wSlopeAbs = abs(wR - wL);
          wCurvAbs = abs(wL + wR - 2.0 * waveDisp);
        }

        if (inDisc) {
          float discV = clamp((px.y - surfBackY) / max(0.8, surfFrontY - surfBackY), 0.0, 1.0);
          float excite = smoothstep(0.08, 0.40, wSlopeAbs + wCurvAbs * 0.5 + abs(u_tilt) * 0.6);
          vec3 discCol = u_dark > 0.5
            ? mix(surfTint * 0.78, mix(surfTint, ION_HAZE, 0.42), 0.32 + 0.68 * discV)
            : mix(mix(DAY_ROYAL, DAY_SKY, 0.58), mix(DAY_SKY, vec3(0.76, 0.93, 1.0), 0.52), 0.28 + 0.72 * discV);
          discCol = mix(discCol, vec3(0.90, 0.96, 1.0), excite * 0.28);
          float discMask = smoothstep(-0.45, 0.45, px.y - surfBackY) * smoothstep(-0.45, 0.45, surfFrontY - px.y) * boreMask;
          layerOver(col, alpha, discCol, discMask * mix(0.68, 0.54, u_dark));
        }

        float dBack = abs(px.y - surfBackY);
        float backArc = (1.0 - smoothstep(0.18, 0.82, dBack)) * boreMask;
        vec3 backCol = u_dark > 0.5 ? mix(surfTint, ION_HAZE, 0.55) : mix(DAY_MENISCUS, DAY_SKY, 0.45);
        layerOver(col, alpha, backCol, backArc * mix(0.64, 0.50, u_dark));

        float dUnder = abs(px.y - (surfFrontY + 1.2));
        float underShadow = (1.0 - smoothstep(0.2, 0.92, dUnder)) * boreMask * step(px.y, FLOOR_IN - 0.5);
        layerOver(col, alpha, u_dark > 0.5 ? ION_DEEP : DAY_ROYAL * 0.58, underShadow * mix(0.52, 0.46, u_dark));

        float dfS = dFront / 2.1;
        float laserHalo = exp(-dfS * dfS) * boreMask;
        float laserBlade = (1.0 - smoothstep(0.32, 0.95, dFront)) * boreMask;
        if (u_dark > 0.5) {
          float prismShift = smoothstep(0.05, 0.32, wSlopeAbs + abs(u_tilt) * 0.7);
          vec3 baseBladeCol = mix(mix(ION_TOOL, ION_HAZE, 0.68), vec3(0.74, 0.82, 1.0), u_camp * 0.24);
          vec3 prismBladeCol = mix(ION_CONV, mix(CAMP_ASTRAL, ION_TOOL, 0.5 + 0.5 * uIn), clamp((uIn + 1.0) * 0.5, 0.0, 1.0));
          vec3 laserCol = mix(baseBladeCol, prismBladeCol, prismShift * (1.0 - u_critical) * 0.58);
          if (u_critical > 0.5) laserCol = mix(CRIT_TOOL, vec3(1.0, 0.97, 0.86), 0.48);
          layerOver(col, alpha, laserCol, laserHalo * 0.36);
          layerOver(col, alpha, mix(laserCol, vec3(0.97, 0.99, 1.0), 0.44), laserBlade * 0.92);
        } else {
          vec3 dayBlade = u_critical > 0.5 ? mix(vec3(0.76, 0.25, 0.04), DAY_AMBER_RED, 0.5) : DAY_MENISCUS;
          layerOver(col, alpha, dayBlade, laserHalo * 0.38);
          layerOver(col, alpha, dayBlade, laserBlade * 0.95);
          float specLine = (1.0 - smoothstep(0.15, 0.58, abs(px.y - (surfFrontY - 0.55)))) * boreMask * (1.0 - 0.45 * au);
          layerOver(col, alpha, vec3(0.94, 0.99, 1.0), specLine * 0.72);
        }
      }

      // 6. 空气段内壁残留电离润湿细丝 & 显式下落光滴
      if (inInnerBore && px.y < surfCenterY) {
        float wetSpan = 54.0;
        vec3 wetCol = u_dark > 0.5 ? mix(surfTint, ION_HAZE, 0.48) : mix(DAY_COBALT, DAY_SKY, 0.5);
        if (dx < 0.0 && u_wetL > 0.01 && px.y > surfCenterY - u_wetL * wetSpan) {
          float wRatio = 1.0 - clamp((surfCenterY - px.y) / (u_wetL * wetSpan), 0.0, 1.0);
          float wallMask = smoothstep(2.0, 0.3, distIn) * smoothstep(-0.2, 0.3, distIn);
          layerOver(col, alpha, wetCol, wallMask * wRatio * 0.56);
        }
        if (dx > 0.0 && u_wetR > 0.01 && px.y > surfCenterY - u_wetR * wetSpan) {
          float wRatio = 1.0 - clamp((surfCenterY - px.y) / (u_wetR * wetSpan), 0.0, 1.0);
          float wallMask = smoothstep(2.0, 0.3, distIn) * smoothstep(-0.2, 0.3, distIn);
          layerOver(col, alpha, wetCol, wallMask * wRatio * 0.56);
        }
      }

      for (int i = 0; i < 4; i++) {
        vec4 dr = u_drops[i];
        if (dr.w <= 0.0) continue;
        drawIonDroplet(col, alpha, px, vec2(CX + dr.x, dr.y), dr.z, surfTint, u_dark);
      }

      // 7. 垂直玻璃折射丝
      if (px.y > TOP_OUT + 9.0 && px.y < FLOOR_OUT - 9.0) {
        bool submerged = px.y >= surfCenterY;
        float fineAxisX = CX - R_OUT * 0.72 + (submerged ? 1.0 : 0.0);
        float fineThread = (1.0 - smoothstep(0.18, 0.85, abs(px.x - fineAxisX)))
          * smoothstep(TOP_OUT + 9.0, TOP_OUT + 22.0, px.y)
          * (1.0 - smoothstep(FLOOR_OUT - 22.0, FLOOR_OUT - 9.0, px.y))
          * smoothstep(0.8, 1.8, distOut);
        vec3 threadCol = u_dark > 0.5
          ? vec3(0.78, 0.89, 1.0)
          : (submerged ? vec3(0.95, 0.99, 1.0) : mix(DAY_RIM_REF, DAY_COBALT, 0.42));
        layerOver(col, alpha, threadCol, fineThread * (u_dark > 0.5 ? 0.32 : (submerged ? 0.56 : 0.34)));
      }

      if (u_hoverSlice >= -0.5) {
        float midFrac = u_hoverSlice < 0.5
          ? (u_ratios.x * 0.5) / sumR
          : (u_hoverSlice < 1.5 ? (u_ratios.x + u_ratios.y * 0.5) / sumR : (u_ratios.x + u_ratios.y + u_ratios.z * 0.5) / sumR);
        float sliceY = FLOOR_IN - colH * midFrac;
        float sDist = abs(px.y - (sliceY + 0.14 * max(0.0, rOutAtY - abs(dx))));
        float hRing = (1.0 - smoothstep(0.25, 1.15, sDist)) * bodyAA;
        layerOver(col, alpha, u_dark > 0.5 ? ION_HAZE : vec3(1.0), hRing * 0.84);
      }

      float rimMask = smoothstep(1.65, 0.95, distOut) * smoothstep(-0.35, 0.35, distOut);
      float prismGrad = 0.5 + 0.5 * sin(px.y * 0.032 - u_time * 0.40 + dx * 0.04);
      vec3 darkRimLeft = mix(vec3(0.72, 0.85, 0.98), mix(vec3(0.22, 0.48, 0.92), vec3(0.48, 0.56, 0.92), prismGrad), 0.30);
      vec3 lightRim = mix(DAY_RIM_REF, vec3(0.118, 0.161, 0.231), 0.52 + 0.25 * smoothstep(-0.6, 0.7, uOut));
      vec3 rimCol = u_dark > 0.5 ? mix(darkRimLeft, vec3(0.20, 0.30, 0.46), smoothstep(-0.6, 0.7, uOut)) : lightRim;
      layerOver(col, alpha, rimCol, rimMask * mix(0.82, 0.84, u_dark));

      // 8. Mono 钛银单色纯化 + 抖动 + 刻度小纹理 premultiplied alpha 混合叠加
      if (u_accent > 2.5 && u_critical < 0.5) {
        float monoLum = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col, vec3(monoLum * 0.99, monoLum, monoLum * 1.01), 0.94);
      } else if (u_accent > 0.5 && u_dark <= 0.5 && u_critical < 0.5) {
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 toneTint = u_accent > 1.5 ? vec3(lum * 1.24, lum * 0.88, lum * 0.52) : vec3(lum * 0.96, lum * 0.78, lum * 1.28);
        col = mix(col, clamp(toneTint, 0.0, 1.0), 0.24 * (1.0 - step(surfBackY, px.y)));
      }
      float n1 = hash12(gl_FragCoord.xy + fract(u_time * 7.0) * 31.0);
      float n2 = hash12(gl_FragCoord.xy + vec2(17.31, 41.7));
      float dither = (n1 + n2 - 1.0) / 255.0;
      vec3 vCol = clamp(col + vec3(dither), 0.0, 1.0);
      float vA = clamp(alpha + dither * step(0.01, alpha), 0.0, 1.0);
      vec4 sc = texture(u_scaleTex, scaleUv);
      vec3 pmRgb = sc.rgb + vCol * vA * (1.0 - sc.a);
      float pmA = sc.a + vA * (1.0 - sc.a);
      outColor = clamp(vec4(pmRgb, pmA), 0.0, 1.0);
    }
  `;

  function compileProgram(gl, vSrc, fSrc) {
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh) || 'shader error';
        gl.deleteShader(sh);
        throw new Error(log);
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, vSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fSrc);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'link error');
    }
    return prog;
  }

  function traceClosedCapsule(ctx, cx, rSide, topY, botY, rTop, rBot) {
    const rt = Math.max(0, Math.min(rTop, rSide));
    const rb = Math.max(0, Math.min(rBot, rSide));
    const leftX = cx - rSide;
    const rightX = cx + rSide;
    ctx.beginPath();
    ctx.moveTo(leftX + rt, topY);
    ctx.lineTo(rightX - rt, topY);
    ctx.arcTo(rightX, topY, rightX, topY + rt, rt);
    ctx.lineTo(rightX, botY - rb);
    ctx.arcTo(rightX, botY, rightX - rb, botY, rb);
    ctx.lineTo(leftX + rb, botY);
    ctx.arcTo(leftX, botY, leftX, botY - rb, rb);
    ctx.lineTo(leftX, topY + rt);
    ctx.arcTo(leftX, topY, leftX + rt, topY, rt);
    ctx.closePath();
  }

  function traceCapsuleColumn(ctx, cx, rSide, topLeftY, topRightY, floorY, rCorner) {
    const rc = Math.max(0, Math.min(rCorner, rSide));
    const leftX = cx - rSide;
    const rightX = cx + rSide;
    const cornerStartL = Math.max(topLeftY, floorY - rc);
    const cornerStartR = Math.max(topRightY, floorY - rc);
    ctx.beginPath();
    ctx.moveTo(leftX, topLeftY);
    ctx.lineTo(leftX, cornerStartL);
    ctx.arcTo(leftX, floorY, leftX + rc, floorY, rc);
    ctx.lineTo(rightX - rc, floorY);
    ctx.arcTo(rightX, floorY, rightX, cornerStartR, rc);
    ctx.lineTo(rightX, topRightY);
    ctx.closePath();
  }

  function formatTickTokens(v) {
    if (v >= 1e6) {
      const m = v / 1e6;
      return `${Number.isInteger(m) ? m : m.toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (v >= 1e3) {
      const k = Math.round(v / 100) / 10;
      return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
    }
    return String(Math.round(v));
  }

  /**
   * 挂载 1:1 物理反重力 512K 光学水试管渲染器到指定 <canvas>
   */
  function mountPhysicalWaterVial(canvas, options = {}) {
    const cssW = 96;
    const cssH = 220;
    const reduceMotion = Boolean(options.reduceMotion);
    let ctx2d = null;
    let manualFill = clampFillVal(options.fill ?? 0.46);
    let useManualFill = false;
    let manualDark = options.isDark !== undefined ? Boolean(options.isDark) : true;
    let manualStreaming = options.streaming !== undefined ? Boolean(options.streaming) : false;

    const phys = createWaterVialPhysics({
      fill: manualFill,
      streaming: manualStreaming,
    });

    const userGetState = typeof options.getState === 'function' ? options.getState : null;
    const readExternalState = () =>
      userGetState
        ? userGetState()
        : {
            isDark: manualDark,
            camp: 'gemini',
            critical: manualFill >= 0.85,
            fill: manualFill,
            maxTokens: Number(options.maxTokens) > 0 ? Number(options.maxTokens) : 512000,
            hoveredSlice: -1,
            streaming: manualStreaming,
          };

    let lastExtFill = clampFillVal(readExternalState().fill ?? manualFill);
    const resolveEffectiveState = () => {
      const raw = readExternalState() || {};
      const extFill = clampFillVal(raw.fill ?? manualFill);
      if (Math.abs(extFill - lastExtFill) > 1e-6) {
        lastExtFill = extFill;
        useManualFill = false;
      }
      const effFill = useManualFill ? manualFill : extFill;
      const docEl = typeof document !== 'undefined' ? document.documentElement : null;
      const rawTone = raw.accentTone || docEl?.getAttribute?.('data-ag-cs-accent') || 'follow';
      const rawPal = raw.palette || docEl?.getAttribute?.('data-ag-cs-palette') || 'obsidian';
      const effTone =
        rawTone === 'iris' || rawTone === 'amber' || rawTone === 'mono' || rawTone === 'cobalt'
          ? rawTone
          : rawPal === 'warm'
            ? 'amber'
            : 'cobalt';
      return {
        isDark: raw.isDark !== undefined ? Boolean(raw.isDark) : manualDark,
        lightPreset: raw.lightPreset || 'crystal',
        accentTone: effTone,
        camp: raw.camp === 'claude' ? 'claude' : 'gemini',
        critical: raw.critical !== undefined ? Boolean(raw.critical) : effFill >= 0.85,
        fill: effFill,
        maxTokens: Number(raw.maxTokens) > 0 ? Number(raw.maxTokens) : 512000,
        hoveredSlice: typeof raw.hoveredSlice === 'number' ? raw.hoveredSlice : -1,
        streaming: raw.streaming !== undefined ? Boolean(raw.streaming) : manualStreaming,
        ratios: Array.isArray(raw.ratios) ? raw.ratios : [0.08, 0.27, 0.12],
      };
    };

    let glState = null, glContextLost = false, lastScaleSig = '';
    let scaleCanvas = null, scaleCtx = null;
    const glCanvas = canvas;
    let fbCanvas = null;
    let ptrToggle = null;
    const readVialPerf = () => {
      const rw = typeof globalThis !== 'undefined' && globalThis.__agPrismRippleWorker;
      if (rw && typeof rw.getPerfMode === 'function') return rw.getPerfMode();
      const h = typeof document !== 'undefined' && document.documentElement;
      const raw = (h && ((h.dataset && h.dataset.agCsPerfMode) || (h.getAttribute && h.getAttribute('data-ag-cs-perf-mode')))) || '';
      const v = String(raw).trim().toLowerCase();
      return v === 'performance' || v === 'quality' || v === 'balanced' ? v : 'balanced';
    };
    const glOpts = () => ({ alpha: true, antialias: readVialPerf() === 'quality', premultipliedAlpha: true, preserveDrawingBuffer: false });

    const makeTex = (gl, unit, filter) => {
      if (typeof gl.createTexture !== 'function') return null;
      const tex = gl.createTexture();
      gl.activeTexture?.((gl.TEXTURE0 || 0x84c0) + unit);
      gl.bindTexture?.(gl.TEXTURE_2D || 0x0de1, tex);
      gl.texParameteri?.(gl.TEXTURE_2D || 0x0de1, gl.TEXTURE_MIN_FILTER || 0x2801, filter);
      gl.texParameteri?.(gl.TEXTURE_2D || 0x0de1, gl.TEXTURE_MAG_FILTER || 0x2800, filter);
      gl.texParameteri?.(gl.TEXTURE_2D || 0x0de1, gl.TEXTURE_WRAP_S || 0x2802, gl.CLAMP_TO_EDGE || 0x812f);
      gl.texParameteri?.(gl.TEXTURE_2D || 0x0de1, gl.TEXTURE_WRAP_T || 0x2803, gl.CLAMP_TO_EDGE || 0x812f);
      return tex;
    };

    const buildGlState = (gl) => {
      const prog = compileProgram(gl, VERT_SRC, FRAG_SRC);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const locPos = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);
      gl.useProgram(prog);
      const waveTex = makeTex(gl, 0, gl.NEAREST || 0x2600);
      const scaleTex = makeTex(gl, 1, gl.LINEAR || 0x2601);
      if (waveTex && typeof gl.texImage2D === 'function') {
        gl.activeTexture?.(gl.TEXTURE0 || 0x84c0);
        gl.bindTexture?.(gl.TEXTURE_2D || 0x0de1, waveTex);
        gl.texImage2D(gl.TEXTURE_2D || 0x0de1, 0, gl.RGBA || 0x1908, WAVE_NODES, 1, 0, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, new Uint8Array(WAVE_NODES * 4));
      }
      if (scaleTex && typeof gl.texImage2D === 'function') {
        gl.activeTexture?.((gl.TEXTURE0 || 0x84c0) + 1);
        gl.bindTexture?.(gl.TEXTURE_2D || 0x0de1, scaleTex);
        gl.texImage2D(gl.TEXTURE_2D || 0x0de1, 0, gl.RGBA || 0x1908, 1, 1, 0, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, new Uint8Array(4));
      }
      const ul = (n) => gl.getUniformLocation(prog, n);
      const uWaveTex = ul('u_waveTex'), uScaleTex = ul('u_scaleTex');
      if (uWaveTex != null && typeof gl.uniform1i === 'function') gl.uniform1i(uWaveTex, 0);
      if (uScaleTex != null && typeof gl.uniform1i === 'function') gl.uniform1i(uScaleTex, 1);
      return {
        gl, prog, buf, waveTex, scaleTex,
        u: {
          res: ul('u_res'), time: ul('u_time'), dark: ul('u_dark'), fill: ul('u_fill'), tilt: ul('u_tilt'),
          tiltTrig: ul('u_tiltTrig'), tint: ul('u_tint'), camp: ul('u_camp'), accent: ul('u_accent'),
          critical: ul('u_critical'), pendant: ul('u_pendant'), wetL: ul('u_wetL'), wetR: ul('u_wetR'),
          hoverSlice: ul('u_hoverSlice'), drops: ul('u_drops[0]'), bubbles: ul('u_bubbles[0]'),
          bubShape: ul('u_bubShape[0]'), ratios: ul('u_ratios'),
        },
      };
    };

    const swapCanvasFor2D = () => {
      const docRef = canvas?.ownerDocument || (typeof document !== 'undefined' ? document : null), par = canvas?.parentNode;
      if (!docRef?.createElement || !par?.replaceChild) return null;
      try {
        const cv = docRef.createElement('canvas'), c2 = cv?.getContext?.('2d');
        if (!c2) return null;
        cv.width = canvas.width || 0; cv.height = canvas.height || 0;
        if (typeof canvas.className === 'string') cv.className = canvas.className;
        if (canvas.style && cv.style && typeof canvas.style.cssText === 'string') cv.style.cssText = canvas.style.cssText;
        ptrToggle?.(canvas, false); par.replaceChild(cv, canvas);
        fbCanvas = canvas = cv; cachedCanvasRect = null; cachedCanvasRectAt = 0; ptrToggle?.(canvas, true);
        return c2;
      } catch { return null; }
    };
    const restoreGlCanvas = () => {
      if (!fbCanvas || !glCanvas) return;
      try { ptrToggle?.(fbCanvas, false); fbCanvas.parentNode?.replaceChild?.(glCanvas, fbCanvas); fbCanvas.width = fbCanvas.height = 0; } catch {}
      fbCanvas = ctx2d = null; canvas = glCanvas; cachedCanvasRect = null; cachedCanvasRectAt = 0; ptrToggle?.(canvas, true);
    };
    const ensure2dFallback = () => {
      if (!ctx2d && canvas?.getContext) {
        try { ctx2d = canvas.getContext('2d'); } catch { ctx2d = null; }
        if (!ctx2d && glContextLost) ctx2d = swapCanvasFor2D();
      }
      return ctx2d;
    };

    const onGlLost = (ev) => {
      if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
      glContextLost = true; glState = null; dirtyRender = true; lastScaleSig = '';
      ensure2dFallback();
      if (typeof options.onWake === 'function') { try { options.onWake(); } catch {} }
    };

    const onGlRestored = () => {
      if (!glCanvas) return;
      try {
        const gl = glCanvas.getContext('webgl2', glOpts());
        if (gl) {
          restoreGlCanvas();
          glState = buildGlState(gl); glContextLost = false; dirtyRender = true; lastScaleSig = '';
          if (typeof options.onWake === 'function') { try { options.onWake(); } catch {} }
        }
      } catch { glState = null; }
    };

    if (canvas && typeof canvas.getContext === 'function') {
      try {
        const gl = canvas.getContext('webgl2', glOpts());
        if (gl) {
          glState = buildGlState(gl);
          if (typeof canvas.addEventListener === 'function') {
            canvas.addEventListener('webglcontextlost', onGlLost);
            canvas.addEventListener('webglcontextrestored', onGlRestored);
          }
          const docRef = canvas.ownerDocument || (typeof document !== 'undefined' ? document : null);
          if (docRef && typeof docRef.createElement === 'function') {
            scaleCanvas = docRef.createElement('canvas');
            scaleCtx = scaleCanvas && typeof scaleCanvas.getContext === 'function' ? scaleCanvas.getContext('2d') : null;
          }
        }
      } catch (err) {
        if (typeof console !== 'undefined') console.warn('[vial-core] WebGL2 不可用，降级 2D：', err && err.message);
        glState = null;
      }
      if (!glState) ensure2dFallback();
    }

    const getRendererMode = () => (glState && !glContextLost ? 'webgl2' : '2d');
    let lastPointer = null;
    let elapsedTime = 0;
    let settleClock = 0;
    let dirtyRender = false;
    let renderedSig = '';

    const TINT_HORIZON = new Float32Array([0.192, 0.525, 1.0]);
    const TINT_ASTRAL = new Float32Array([0.325, 0.515, 0.98]);
    const TINT_CRITICAL = new Float32Array([0.96, 0.62, 0.07]);
    const dropArr = new Float32Array(16);
    const bubArr = new Float32Array(32);
    const bubShapeArr = new Float32Array(16);
    const waveTexBuf = new Uint8Array(WAVE_NODES * 4);
    const snapBuf = {};

    const buildVisualSig = (st) =>
      `${st.isDark ? 1 : 0}|${st.lightPreset}|${st.camp}|${st.critical ? 1 : 0}|${st.hoveredSlice}|${st.maxTokens}|${st.fill.toFixed(4)}|${st.accentTone}`;

    const notifyWake = () => {
      dirtyRender = true;
      if (typeof options.onWake === 'function') {
        try {
          options.onWake();
        } catch {}
      }
    };

    let cachedCanvasRect = null;
    let cachedCanvasRectAt = 0;
    const readCanvasRect = (force = false) => {
      const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
      if (!force && cachedCanvasRect && now - cachedCanvasRectAt < 250) {
        return cachedCanvasRect;
      }
      cachedCanvasRect = canvas.getBoundingClientRect();
      cachedCanvasRectAt = now;
      return cachedCanvasRect;
    };

    const onPointerMove = (evt) => {
      const rect = readCanvasRect(false);
      if (!rect || !rect.width || !rect.height) return;
      const rx = evt.clientX - rect.left;
      const ry = evt.clientY - rect.top;
      if (lastPointer) {
        const vx = Math.max(-24, Math.min(24, evt.clientX - lastPointer.cx));
        const vy = Math.max(-24, Math.min(24, evt.clientY - lastPointer.cy));
        const normX = (rx - TUBE_X) / TUBE_IN_R;
        const normY = (ry - (LIP_Y + 8)) / (HEM_Y - LIP_Y + 6);
        phys.injectFingerPoke(normX, normY, vx, vy);
        notifyWake();
      }
      lastPointer = { x: rx, y: ry, cx: evt.clientX, cy: evt.clientY };
    };
    const onPointerDown = (evt) => {
      const rect = readCanvasRect(true);
      if (!rect || !rect.width || !rect.height) return;
      const rx = evt.clientX - rect.left;
      const ry = evt.clientY - rect.top;
      const normX = (rx - TUBE_X) / TUBE_IN_R;
      const normY = (ry - (LIP_Y + 8)) / (HEM_Y - LIP_Y + 6);
      phys.injectFingerPoke(normX, normY, (Math.random() - 0.5) * 8, -4);
      phys.injectSlosh(normX >= 0 ? 1.25 : -1.25);
      notifyWake();
    };
    const onPointerLeave = () => {
      lastPointer = null;
      cachedCanvasRect = null;
      cachedCanvasRectAt = 0;
    };

    ptrToggle = (el, on) => {
      const m = on ? 'addEventListener' : 'removeEventListener';
      if (!el || typeof el[m] !== 'function') return;
      el[m]('pointermove', onPointerMove);
      el[m]('pointerdown', onPointerDown);
      el[m]('pointerleave', onPointerLeave);
    };
    ptrToggle(canvas, true);

    // 右侧 512K 动态激光微刻标尺（浅色加深为清晰石板蓝灰 rgba(30, 41, 59, 0.62)）
    const drawScaleMarks = (ctx, st, curFill) => {
      const isDark = Boolean(st.isDark);
      const maxTok = Number(st.maxTokens) > 0 ? Number(st.maxTokens) : 512000;
      const tickX = TUBE_X + TUBE_OUT_R + 2.4;
      const topChamber = LIP_Y + 8;
      const botChamber = HEM_Y + 14;
      const hChamber = botChamber - topChamber;

      ctx.save();
      ctx.font = '500 9px "JetBrains Mono", "Google Sans Mono", ui-monospace, SFMono-Regular, monospace';
      ctx.textBaseline = 'middle';

      for (const subFrac of [0.125, 0.375, 0.625, 0.875]) {
        const sy = Math.round(botChamber - subFrac * hChamber);
        ctx.fillStyle = isDark ? 'rgba(168, 190, 224, 0.18)' : 'rgba(30, 41, 59, 0.24)';
        ctx.fillRect(tickX, sy - 0.4, 2.0, 0.85);
      }

      const tone = st.accentTone || 'cobalt';
      const activeCols =
        tone === 'mono'
          ? isDark ? ['#71717A', '#A1A1AA', '#E4E4E7'] : ['#3F3F46', '#52525B', '#71717A']
          : tone === 'amber'
            ? isDark ? ['#B45309', '#D97706', '#FBBF24'] : ['#92400E', '#B45309', '#D97706']
            : tone === 'iris'
              ? isDark ? ['#6D28D9', '#8B5CF6', '#C4B5FD'] : ['#5B21B6', '#7C3AED', '#9333EA']
              : [isDark ? '#2A6EE8' : '#1D4ED8', isDark ? '#3186FF' : '#2563EB', isDark ? '#5CC6FC' : '#0284C7'];
      const majorSpecs = [
        { frac: 0.25, label: formatTickTokens(maxTok * 0.25), activeCol: activeCols[0] },
        { frac: 0.5, label: formatTickTokens(maxTok * 0.5), activeCol: activeCols[1] },
        { frac: 0.75, label: formatTickTokens(maxTok * 0.75), activeCol: activeCols[2] },
      ];
      for (const item of majorSpecs) {
        const ty = Math.round(botChamber - item.frac * hChamber);
        const reached = curFill >= item.frac - 0.012;
        const lineCol = reached
          ? st.critical
            ? isDark ? '#F59E0B' : '#EA580C'
            : item.activeCol
          : isDark
            ? 'rgba(172, 194, 228, 0.28)'
            : 'rgba(30, 41, 59, 0.38)';

        if (reached) {
          ctx.fillStyle = st.critical
            ? 'rgba(234, 88, 12, 0.20)'
            : tone === 'mono'
              ? 'rgba(161, 161, 170, 0.20)'
              : tone === 'amber'
                ? 'rgba(217, 119, 6, 0.18)'
                : tone === 'iris'
                  ? 'rgba(139, 92, 246, 0.18)'
                  : isDark
                    ? 'rgba(92, 198, 252, 0.18)'
                    : 'rgba(37, 99, 235, 0.16)';
          ctx.fillRect(tickX - 0.5, ty - 1.1, 4.5, 2.2);
        }
        ctx.fillStyle = lineCol;
        ctx.fillRect(tickX, ty - 0.5, 3.5, 1.0);

        ctx.fillStyle = reached
          ? isDark
            ? 'rgba(222, 236, 252, 0.88)'
            : 'rgba(15, 23, 42, 0.90)'
          : isDark
            ? 'rgba(140, 154, 178, 0.58)'
            : 'rgba(30, 41, 59, 0.62)';
        ctx.fillText(item.label, tickX + 5.6, ty + 0.3);
      }
      ctx.restore();
    };

    // 2D 降级保底：与 WebGL2 视觉一致的白昼高硼硅折射侧壁 + 皇家钴蓝至晴空蔚蓝液柱
    const gradCache = new Map();
    const getIonCylGrad = (ctx, isDark, tone = 'cobalt') => {
      const key = `${isDark ? 'd' : 'l'}:${tone}`;
      let g = gradCache.get(key);
      if (g) return g;
      g = ctx.createLinearGradient(TUBE_X - TUBE_IN_R, 0, TUBE_X + TUBE_IN_R, 0);
      const edgeL =
        tone === 'mono'
          ? 'rgba(63, 63, 70, 0.30)'
          : tone === 'amber'
            ? 'rgba(146, 64, 14, 0.30)'
            : tone === 'iris'
              ? 'rgba(91, 33, 182, 0.30)'
              : 'rgba(30, 64, 175, 0.32)';
      const edgeD = tone === 'mono' ? 'rgba(24, 24, 27, 0.58)' : 'rgba(15, 23, 58, 0.58)';
      g.addColorStop(0.0, isDark ? edgeD : edgeL);
      g.addColorStop(0.24, 'rgba(255, 255, 255, 0.08)');
      g.addColorStop(0.5, isDark ? (tone === 'mono' ? 'rgba(228, 228, 231, 0.14)' : 'rgba(168, 220, 255, 0.14)') : 'rgba(255, 255, 255, 0.22)');
      g.addColorStop(0.82, isDark ? (tone === 'mono' ? 'rgba(24, 24, 27, 0.38)' : 'rgba(15, 23, 58, 0.38)') : (tone === 'cobalt' ? 'rgba(30, 64, 175, 0.20)' : edgeL));
      g.addColorStop(1.0, isDark ? (tone === 'mono' ? 'rgba(24, 24, 27, 0.64)' : 'rgba(15, 23, 58, 0.64)') : (tone === 'cobalt' ? 'rgba(30, 64, 175, 0.34)' : edgeL));
      gradCache.set(key, g);
      return g;
    };

    const getAirGlassGrad2D = (ctx, tone = 'cobalt') => {
      const key = `airL:${tone}`;
      let g = gradCache.get(key);
      if (g) return g;
      g = ctx.createLinearGradient(TUBE_X - TUBE_OUT_R, 0, TUBE_X + TUBE_OUT_R, 0);
      const rim =
        tone === 'mono'
          ? 'rgba(82, 82, 91, 0.28)'
          : tone === 'amber'
            ? 'rgba(146, 64, 14, 0.26)'
            : tone === 'iris'
              ? 'rgba(91, 33, 182, 0.26)'
              : 'rgba(30, 64, 175, 0.28)';
      const mid = tone === 'mono' ? 'rgba(244, 244, 245, 0.34)' : tone === 'amber' ? 'rgba(254, 243, 199, 0.32)' : 'rgba(224, 235, 250, 0.36)';
      g.addColorStop(0.0, rim);
      g.addColorStop(0.14, mid);
      g.addColorStop(0.5, tone === 'mono' ? 'rgba(244, 244, 245, 0.26)' : 'rgba(224, 235, 250, 0.28)');
      g.addColorStop(0.86, mid);
      g.addColorStop(1.0, rim);
      gradCache.set(key, g);
      return g;
    };

    const drawFallback2D = (ctx, st) => {
      const isDark = Boolean(st.isDark);
      const tone = st.accentTone || 'cobalt';
      const snap = phys.readSnapshotInto(snapBuf);
      const surfY = phys.getSurfacePixelY();
      const tilt = snap.tiltAngle;
      const slope = Math.tan(tilt) * TUBE_IN_R;
      const isClaude = st.camp === 'claude';
      const isCrit = Boolean(st.critical);
      const tCol = (m, a, i, c) => (tone === 'mono' ? m : tone === 'amber' ? a : tone === 'iris' ? i : c);
      const bladeCol = isCrit ? (isDark ? 'rgba(255, 236, 168, 0.94)' : 'rgba(234, 88, 12, 0.96)') : tCol(isDark ? 'rgba(244, 244, 245, 0.94)' : 'rgba(39, 39, 42, 0.96)', isDark ? 'rgba(253, 224, 71, 0.94)' : 'rgba(180, 83, 9, 0.96)', isDark ? 'rgba(221, 214, 254, 0.94)' : 'rgba(109, 40, 217, 0.96)', isDark ? 'rgba(176, 224, 255, 0.94)' : 'rgba(3, 105, 161, 0.96)');

      ctx.save();

      // 1. 高硼硅/暗曜石对称胶囊空气腔背衬与折射侧壁
      traceClosedCapsule(ctx, TUBE_X, TUBE_OUT_R, TOP_OUT, FLOOR_OUT, RC_OUT, RC_OUT);
      ctx.fillStyle = isDark ? (tone === 'mono' ? 'rgba(24, 24, 27, 0.14)' : 'rgba(11, 16, 30, 0.12)') : getAirGlassGrad2D(ctx, tone);
      ctx.fill();

      // 2. 连续电离能量柱
      if (surfY < FLOOR_IN - 0.5) {
        const liqGrad = ctx.createLinearGradient(TUBE_X, FLOOR_IN, TUBE_X, Math.min(FLOOR_IN - 6, surfY));
        const stops = isCrit
          ? (isDark ? [[0, 'rgba(92, 37, 9, 0.92)'], [0.38, 'rgba(189, 84, 19, 0.90)'], [0.75, 'rgba(241, 153, 18, 0.90)'], [1, 'rgba(254, 213, 79, 0.90)']] : [[0, 'rgba(124, 58, 237, 0.94)'], [0.52, 'rgba(234, 88, 12, 0.93)'], [1, 'rgba(245, 158, 11, 0.94)']])
          : tone === 'mono'
            ? (isDark ? [[0, 'rgba(24, 24, 27, 0.92)'], [0.45, 'rgba(82, 82, 91, 0.90)'], [1, 'rgba(212, 212, 216, 0.90)']] : [[0, 'rgba(39, 39, 42, 0.94)'], [0.52, 'rgba(82, 82, 91, 0.93)'], [1, 'rgba(113, 113, 122, 0.94)']])
            : tone === 'amber'
              ? (isDark ? [[0, 'rgba(69, 26, 3, 0.92)'], [0.45, 'rgba(180, 83, 9, 0.90)'], [1, 'rgba(251, 191, 36, 0.90)']] : [[0, 'rgba(146, 64, 14, 0.94)'], [0.52, 'rgba(217, 119, 6, 0.93)'], [1, 'rgba(245, 158, 11, 0.94)']])
              : tone === 'iris'
                ? (isDark ? [[0, 'rgba(46, 16, 101, 0.92)'], [0.45, 'rgba(109, 40, 217, 0.90)'], [1, 'rgba(196, 181, 253, 0.90)']] : [[0, 'rgba(91, 33, 182, 0.94)'], [0.52, 'rgba(124, 58, 237, 0.93)'], [1, 'rgba(168, 85, 247, 0.94)']])
                : isDark
                  ? [[0, 'rgba(15, 23, 58, 0.92)'], [0.36, isClaude ? 'rgba(32, 72, 180, 0.90)' : 'rgba(27, 73, 178, 0.90)'], [0.74, isClaude ? 'rgba(64, 132, 252, 0.90)' : 'rgba(49, 134, 255, 0.90)'], [1, 'rgba(92, 198, 252, 0.90)']]
                  : snap.fill >= 0.72
                    ? [[0, '#1D4ED8'], [0.55, '#4F46E5'], [1, '#7C3AED']]
                    : [[0, 'rgba(29, 78, 216, 0.94)'], [0.52, isClaude ? 'rgba(59, 102, 228, 0.93)' : 'rgba(37, 99, 235, 0.93)'], [1, 'rgba(2, 132, 199, 0.94)']];
        for (const [o, c] of stops) liqGrad.addColorStop(o, c);
        traceCapsuleColumn(ctx, TUBE_X, TUBE_IN_R, surfY - slope, surfY + slope, FLOOR_IN, RC_IN);
        ctx.fillStyle = liqGrad; ctx.fill();
        traceCapsuleColumn(ctx, TUBE_X, TUBE_IN_R, surfY - slope, surfY + slope, FLOOR_IN, RC_IN);
        ctx.fillStyle = getIonCylGrad(ctx, isDark, tone); ctx.fill();
      }

      // 3. 失重微米星尘点阵与晶莹气泡描边
      ctx.fillStyle = isDark
        ? isClaude
          ? 'rgba(182, 198, 255, 0.50)'
          : 'rgba(176, 224, 255, 0.50)'
        : 'rgba(255, 255, 255, 0.68)';
      for (let sy = surfY + 7; sy < FLOOR_IN - 6; sy += 7.5) {
        const half = Math.max(4, Math.min(TUBE_IN_R - 4, TUBE_IN_R - 3));
        for (let sx = -half + 3; sx <= half - 3; sx += 6.2) {
          if (((Math.round(sx + sy) * 37) & 3) === 0) continue;
          ctx.beginPath();
          ctx.ellipse(TUBE_X + sx, sy, 0.7, 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = 0; i < Math.min(8, phys.bubbles.length); i++) {
        const b = phys.bubbles[i];
        if (b.y <= surfY + 2) continue;
        const br = Math.max(0.85, b.r * 0.7);
        ctx.fillStyle = isDark ? 'rgba(220, 242, 255, 0.84)' : 'rgba(240, 249, 255, 0.92)';
        ctx.beginPath();
        ctx.ellipse(TUBE_X + b.x, b.y, br, br, 0, 0, Math.PI * 2);
        ctx.fill();
        if (!isDark) {
          ctx.strokeStyle = isCrit
            ? 'rgba(194, 65, 12, 0.72)'
            : tone === 'mono'
              ? 'rgba(63, 63, 70, 0.68)'
              : tone === 'amber'
                ? 'rgba(180, 83, 9, 0.68)'
                : tone === 'iris'
                  ? 'rgba(109, 40, 217, 0.68)'
                  : 'rgba(29, 78, 216, 0.68)';
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }
      }
      for (let i = 0; i < Math.min(4, phys.fallingDrops.length); i++) {
        const d = phys.fallingDrops[i];
        ctx.fillStyle = bladeCol;
        ctx.beginPath();
        ctx.ellipse(TUBE_X + d.x, d.y, d.r * 0.75, d.r * 1.15, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. 3D 弯月面与色调一致的折射刀锋
      ctx.save();
      ctx.translate(TUBE_X, surfY); ctx.rotate(tilt);
      ctx.fillStyle = isCrit ? 'rgba(234, 88, 12, 0.44)' : tCol(isDark ? 'rgba(212, 212, 216, 0.32)' : 'rgba(82, 82, 91, 0.48)', isDark ? 'rgba(251, 191, 36, 0.36)' : 'rgba(217, 119, 6, 0.50)', isDark ? 'rgba(196, 181, 253, 0.36)' : 'rgba(124, 58, 237, 0.50)', isDark ? 'rgba(92, 198, 252, 0.36)' : 'rgba(2, 132, 199, 0.56)');
      ctx.beginPath(); ctx.ellipse(0, 0, TUBE_IN_R - 0.3, 4.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = tCol(isDark ? 'rgba(228, 228, 231, 0.42)' : 'rgba(63, 63, 70, 0.56)', isDark ? 'rgba(253, 224, 71, 0.42)' : 'rgba(180, 83, 9, 0.56)', isDark ? 'rgba(221, 214, 254, 0.44)' : 'rgba(109, 40, 217, 0.56)', isDark ? 'rgba(176, 224, 255, 0.44)' : 'rgba(29, 78, 216, 0.58)');
      ctx.lineWidth = 0.75; ctx.beginPath(); ctx.ellipse(0, 0, TUBE_IN_R - 0.3, 4.0, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = bladeCol; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.ellipse(0, 0, TUBE_IN_R - 0.3, 4.0, 0, 0, Math.PI); ctx.stroke();
      ctx.restore();

      // 4b. 悬停切片图例时的 1px 光学聚焦环（2D 保底与 WebGL2 一致）
      if (typeof st.hoveredSlice === 'number' && st.hoveredSlice >= 0 && surfY < FLOOR_IN - 2) {
        const rt = Array.isArray(st.ratios) ? st.ratios : [0.08, 0.27, 0.12];
        const sumR = Math.max(1e-3, (Number(rt[0]) || 0) + (Number(rt[1]) || 0) + (Number(rt[2]) || 0));
        const midFrac =
          st.hoveredSlice < 0.5
            ? ((Number(rt[0]) || 0) * 0.5) / sumR
            : st.hoveredSlice < 1.5
              ? ((Number(rt[0]) || 0) + (Number(rt[1]) || 0) * 0.5) / sumR
              : ((Number(rt[0]) || 0) + (Number(rt[1]) || 0) + (Number(rt[2]) || 0) * 0.5) / sumR;
        const colH = Math.max(12, FLOOR_IN - surfY);
        const sliceY = FLOOR_IN - colH * midFrac;
        ctx.save();
        ctx.strokeStyle = isDark ? 'rgba(176, 224, 255, 0.85)' : 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(TUBE_X, sliceY, TUBE_IN_R - 0.8, 2.8, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // 5. 垂直折射丝（浅色空气段冷蓝折射丝 + 水柱段晶白高光丝）与外轮廓描边
      const threadX = TUBE_X - TUBE_OUT_R * 0.72;
      const topThreadY = TOP_OUT + 16;
      const botThreadY = FLOOR_OUT - 16;
      if (isDark) {
        ctx.fillStyle = 'rgba(200, 226, 255, 0.32)';
        ctx.fillRect(threadX, topThreadY, 0.8, botThreadY - topThreadY);
      } else {
        const splitY = Math.max(topThreadY, Math.min(botThreadY, surfY));
        if (splitY > topThreadY) {
          ctx.fillStyle =
            tone === 'mono'
              ? 'rgba(82, 82, 91, 0.34)'
              : tone === 'amber'
                ? 'rgba(180, 83, 9, 0.32)'
                : tone === 'iris'
                  ? 'rgba(109, 40, 217, 0.32)'
                  : 'rgba(30, 64, 175, 0.34)';
          ctx.fillRect(threadX, topThreadY, 0.85, splitY - topThreadY);
        }
        if (botThreadY > splitY) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
          ctx.fillRect(threadX + 1.0, splitY, 0.85, botThreadY - splitY);
        }
      }

      traceClosedCapsule(ctx, TUBE_X, TUBE_OUT_R, TOP_OUT, FLOOR_OUT, RC_OUT, RC_OUT);
      ctx.strokeStyle = tCol(isDark ? 'rgba(212, 212, 216, 0.68)' : 'rgba(82, 82, 91, 0.68)', isDark ? 'rgba(251, 191, 36, 0.62)' : 'rgba(146, 64, 14, 0.68)', isDark ? 'rgba(196, 181, 253, 0.64)' : 'rgba(91, 33, 182, 0.68)', isDark ? 'rgba(172, 204, 248, 0.68)' : 'rgba(30, 64, 175, 0.68)');
      ctx.lineWidth = isDark ? 1.0 : 1.15; ctx.stroke(); ctx.restore();
    };

    const stepInternal = (dtSec, isInitBoot) => {
      if (!glState && !ctx2d) return;
      const dt = Math.max(0.001, Math.min(MAX_FRAME_DT, Number(dtSec || 0.016)));
      const st = resolveEffectiveState();
      phys.setStreaming(Boolean(st.streaming));
      if (reduceMotion) {
        phys.snapFillNow(st.fill);
      } else {
        phys.setTargetFill(st.fill);
        if (!isInitBoot) {
          elapsedTime += dt;
          settleClock += dt;
          phys.step(dt);
        }
      }

      const pm = readVialPerf();
      const maxDpr = pm === 'performance' ? 1 : pm === 'quality' ? 2 : 1.5;
      const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, maxDpr);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        lastScaleSig = '';
      }

      const snap = phys.readSnapshotInto(snapBuf);

      const glAlive =
        Boolean(glState && !glContextLost) &&
        (typeof glState.gl.isContextLost !== 'function' || !glState.gl.isContextLost());
      if (glState && !glAlive) {
        glContextLost = true;
        glState = null;
        lastScaleSig = '';
        ensure2dFallback();
      }

      if (glAlive && glState) {
        const { gl, prog, u, waveTex, scaleTex } = glState;
        gl.viewport(0, 0, targetW, targetH);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);

        const tintVec = st.critical ? TINT_CRITICAL : st.camp === 'claude' ? TINT_ASTRAL : TINT_HORIZON;
        dropArr.fill(0);
        for (let i = 0; i < Math.min(4, phys.fallingDrops.length); i++) {
          const d = phys.fallingDrops[i];
          dropArr[i * 4] = d.x; dropArr[i * 4 + 1] = d.y; dropArr[i * 4 + 2] = d.r; dropArr[i * 4 + 3] = 1.0;
        }
        bubArr.fill(0);
        for (let i = 0; i < Math.min(8, phys.bubbles.length); i++) {
          const b = phys.bubbles[i];
          bubArr[i * 4] = b.x; bubArr[i * 4 + 1] = b.y; bubArr[i * 4 + 2] = b.r; bubArr[i * 4 + 3] = b.alpha;
          bubShapeArr[i * 2] = b.aspect || 1.0; bubShapeArr[i * 2 + 1] = 0;
        }
        for (let j = 0; j < WAVE_NODES; j++) {
          const norm = Math.max(0, Math.min(1, (phys.waveH[j] + 16) * (1 / 32)));
          const q = (norm * 65535 + 0.5) | 0;
          const o = j << 2;
          waveTexBuf[o] = (q >> 8) & 255;
          waveTexBuf[o + 1] = q & 255;
          waveTexBuf[o + 2] = 0;
          waveTexBuf[o + 3] = 255;
        }
        if (waveTex) {
          gl.activeTexture?.(gl.TEXTURE0 || 0x84c0);
          gl.bindTexture?.(gl.TEXTURE_2D || 0x0de1, waveTex);
          if (typeof gl.texSubImage2D === 'function') {
            gl.texSubImage2D(gl.TEXTURE_2D || 0x0de1, 0, 0, 0, WAVE_NODES, 1, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, waveTexBuf);
          } else if (typeof gl.texImage2D === 'function') {
            gl.texImage2D(gl.TEXTURE_2D || 0x0de1, 0, gl.RGBA || 0x1908, WAVE_NODES, 1, 0, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, waveTexBuf);
          }
        }
        const sSig = `${st.isDark ? 1 : 0}|${st.accentTone}|${st.critical ? 1 : 0}|${st.maxTokens}|${snap.fill >= 0.238 ? 1 : 0}${snap.fill >= 0.488 ? 1 : 0}${snap.fill >= 0.738 ? 1 : 0}|${targetW}x${targetH}`;
        if (sSig !== lastScaleSig && scaleTex && scaleCanvas && scaleCtx) {
          if (scaleCanvas.width !== targetW || scaleCanvas.height !== targetH) {
            scaleCanvas.width = targetW;
            scaleCanvas.height = targetH;
          }
          scaleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          scaleCtx.clearRect(0, 0, cssW, cssH);
          drawScaleMarks(scaleCtx, st, snap.fill);
          gl.activeTexture?.((gl.TEXTURE0 || 0x84c0) + 1);
          gl.bindTexture?.(gl.TEXTURE_2D || 0x0de1, scaleTex);
          gl.pixelStorei?.(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL || 0x9241, true);
          gl.texImage2D?.(gl.TEXTURE_2D || 0x0de1, 0, gl.RGBA || 0x1908, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, scaleCanvas);
          gl.pixelStorei?.(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL || 0x9241, false);
          lastScaleSig = sSig;
        }

        gl.uniform2f(u.res, targetW, targetH);
        gl.uniform1f(u.time, elapsedTime);
        gl.uniform1f(u.dark, st.isDark ? 1.0 : 0.0);
        gl.uniform1f(u.fill, snap.fill);
        gl.uniform1f(u.tilt, snap.tiltAngle);
        if (u.tiltTrig != null) gl.uniform3f(u.tiltTrig, Math.cos(snap.tiltAngle), Math.sin(snap.tiltAngle), Math.tan(snap.tiltAngle));
        gl.uniform3fv(u.tint, tintVec);
        gl.uniform1f(u.camp, st.camp === 'claude' ? 1.0 : 0.0);
        const accentNum = st.accentTone === 'mono' ? 3.0 : st.accentTone === 'amber' ? 2.0 : st.accentTone === 'iris' ? 1.0 : 0.0;
        if (u.accent !== null && u.accent !== undefined) gl.uniform1f(u.accent, accentNum);
        gl.uniform1f(u.critical, st.critical ? 1.0 : 0.0);
        gl.uniform1f(u.pendant, snap.streaming ? snap.pendantSize : 0.0);
        const rt = st.ratios;
        gl.uniform3f(u.ratios, Number(rt[0]) || 0, Number(rt[1]) || 0, Number(rt[2]) || 0);
        gl.uniform1f(u.wetL, snap.wetLeft);
        gl.uniform1f(u.wetR, snap.wetRight);
        gl.uniform1f(u.hoverSlice, st.hoveredSlice);
        gl.uniform4fv(u.drops, dropArr);
        gl.uniform4fv(u.bubbles, bubArr);
        gl.uniform2fv(u.bubShape, bubShapeArr);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (ctx2d) {
        lastScaleSig = '';
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, cssW, cssH);
        drawFallback2D(ctx2d, st);
        drawScaleMarks(ctx2d, st, snap.fill);
      }

      renderedSig = buildVisualSig(st);
      dirtyRender = false;
    };

    const step = (dtSec) => stepInternal(dtSec, false);

    const isSettled = () => {
      if (dirtyRender) return false;
      const st = resolveEffectiveState();
      if (buildVisualSig(st) !== renderedSig) return false;
      if (reduceMotion) return true;
      if (st.streaming) return false;
      if (settleClock < SETTLE_MIN_AGE_SEC) return false;
      const snap = phys.readSnapshotInto(snapBuf);
      if (Math.abs(st.fill - snap.fill) >= 0.001) return false;
      return phys.isSettled();
    };

    stepInternal(0.016, true);

    return {
      step,
      isSettled,
      setLevel(nextFill) {
        manualFill = clampFillVal(nextFill);
        useManualFill = true;
        phys.setTargetFill(manualFill);
        notifyWake();
      },
      agitate(strength = 1.6) {
        phys.injectSlosh(strength);
        notifyWake();
      },
      impulse(strength = 1.6) {
        phys.injectSlosh(strength);
        notifyWake();
      },
      tilt(angleOrImpulse = 0.18) {
        phys.injectTilt(angleOrImpulse);
        notifyWake();
      },
      setTheme(isDark) {
        manualDark = Boolean(isDark);
        notifyWake();
      },
      wake() {
        notifyWake();
      },
      spawnDroplet() {
        phys.spawnDropletNow();
        notifyWake();
      },
      getDebugState() {
        return {
          rendererMode: getRendererMode(),
          zeroCopy: Boolean(glState && !glContextLost),
          singleCanvas: true,
          settled: isSettled(),
          settleClock: Number(settleClock.toFixed(3)),
          ...phys.getSnapshot(),
        };
      },
      dispose() {
        if (ptrToggle) {
          ptrToggle(canvas, false);
          if (glCanvas && glCanvas !== canvas) ptrToggle(glCanvas, false);
        }
        if (glCanvas && glCanvas.removeEventListener) {
          glCanvas.removeEventListener('webglcontextlost', onGlLost);
          glCanvas.removeEventListener('webglcontextrestored', onGlRestored);
        }
        if (fbCanvas) {
          try { fbCanvas.width = fbCanvas.height = 0; } catch {}
          fbCanvas = null;
        }
        if (glState) {
          const { gl, prog, buf, waveTex, scaleTex } = glState;
          try {
            if (waveTex) gl.deleteTexture?.(waveTex);
            if (scaleTex) gl.deleteTexture?.(scaleTex);
            gl.deleteProgram(prog);
            gl.deleteBuffer(buf);
            const ext = gl.getExtension('WEBGL_lose_context');
            if (ext) ext.loseContext();
          } catch {}
          glState = null;
        }
        if (scaleCanvas) {
          try { scaleCanvas.width = scaleCanvas.height = 0; } catch {}
          scaleCanvas = scaleCtx = null;
        }
        ctx2d = null;
      },
    };
  }

  return {
    WAVE_NODES,
    RC_OUT,
    RC_IN,
    SETTLE_MIN_AGE_SEC,
    createWaterVialPhysics,
    mountPhysicalWaterVial,
  };
});

    })(__vendor);

    /* ── 2. Vendor: RMvdesi/obsidian-prism/ripple-core.js (GPL-3.0) ── */
    (function (globalThis) {
      const module = undefined;
      const exports = undefined;
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.__agCsRippleCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  const M = Math;
  const RIPPLE = {
    fontSize: 10,
    cellWidth: 7,
    cellHeight: 15,
    changeRate: 2,
    digitRatio: 0.3,
    cloudScale: 100,
    cloudCoverage: 1,
    cloudSoftness: 0.1,
    cloudDrift: 8,
    idleAlphaLight: 0.172,
    idleAlphaDark: 0.13,
    speedNear: 1100,
    speedFar: 80,
    speedFalloff: 240,
    damping: 1,
    borderCells: 6,
    turbulence: 0.45,
    turbulenceScale: 180,
    sourceFrequency: 6,
    sourceRadius: 36,
    sourceAmplitude: 1.4,
    waveGain: 3.5,
    glowDecay: 1.2,
    glowAlpha: 0.3,
    waveAlpha: 0.85,
    patchScale: 60,
    patchFloor: 0.3,
    edgeFeather: 0.05,
    breathPeriod: 10.5,
    breathDepth: 0.24,
    breathScale: 280,
    calmAlpha: 0.45,
    calmFeather: 36,
    lightAlphaScale: 0.72,
    lightInkCool: [74, 90, 118],
    lightWaveCool: [37, 99, 235],
    lightCoolMix: 0.68,
    waveAlphaCap: 0.7,
    injectSoftness: 0.8,
    injectLoadDecay: 0.9,
    heightKnee: 0.9,
    heightCap: 1.6,

    auraTint: 0.48,
    auraLift: 0.78,
    prismTint: 0.68,
    prismCap: 0.74,
    prismBands: 3,
    prismSlopeScale: 60,
    prismThreshold: 0.20,
    nebulaTint: 0.58,
    nebulaLift: 1.08,
    nebulaFrameMs: 28,
    idleUploadMs: 500,
    nebulaPeriods: [8.4, 10.8, 12.8],
  };
  const WAVE_STEP = 1 / 600;
  const MAX_ADVANCE = 0.05;
  const REST_HEIGHT = 0.003;
  const DIGITS = '0123456789';
  const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const GLYPHS = DIGITS + LETTERS;
  const COVERAGE_TO_THRESHOLD = 0.39;
  const INVISIBLE_ALPHA = 0.01;
  const TAU = M.PI * 2;
  const SPECTRUM = [
    [66, 133, 244],
    [155, 114, 203],
    [234, 67, 53],
    [251, 188, 4],
  ];
  // 白昼高饱和宝石四色（Royal Cobalt #2563EB / Iris #7C3AED / Coral #EA4335 / Amber #D97706）
  const SPECTRUM_LIGHT = [
    [37, 99, 235],
    [124, 58, 237],
    [234, 67, 53],
    [217, 119, 6],
  ];
  const PRISM_LEVELS = 7;
  const HUE_LEVELS = 32;
  function hash(a, b) {
    let h = (a * 374761393 + b * 668265263) | 0;
    h = M.imul(h ^ (h >>> 13), 1274126177) | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const x0 = M.floor(x);
    const y0 = M.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const top = hash(x0, y0) + (hash(x0 + 1, y0) - hash(x0, y0)) * sx;
    const bottom = hash(x0, y0 + 1) + (hash(x0 + 1, y0 + 1) - hash(x0, y0 + 1)) * sx;
    return top + (bottom - top) * sy;
  }
  function fractalNoise(x, y) {
    return (valueNoise(x, y) * 4 + valueNoise(x * 2.1 + 7, y * 2.1 + 3) * 2 + valueNoise(x * 4.3 + 13, y * 4.3 + 11)) / 7;
  }
  function glyphIndex(column, row, tick) {
    const digit = hash(column * 7 + tick * 13, row * 11 + tick * 3) < RIPPLE.digitRatio;
    const pick = hash(column * 131 + tick, row * 197 + tick * 7);
    return digit ? M.floor(pick * DIGITS.length) : DIGITS.length + M.floor(pick * LETTERS.length);
  }
  function smooth(value) {
    const clamped = M.max(0, M.min(1, value));
    return clamped * clamped * (3 - 2 * clamped);
  }
  function cloudClear(x, y) {
    const noise = fractalNoise(x / RIPPLE.cloudScale, y / RIPPLE.cloudScale);
    const threshold = 0.5 + (RIPPLE.cloudCoverage - 0.5) * COVERAGE_TO_THRESHOLD;
    const cloud = smooth((noise - threshold + RIPPLE.cloudSoftness) / (2 * RIPPLE.cloudSoftness));
    return 0.22 + 0.78 * cloud;
  }
  function patchClear(x, y) {
    const noise = fractalNoise(x / RIPPLE.patchScale + 31, y / RIPPLE.patchScale + 17);
    return RIPPLE.patchFloor + (1 - RIPPLE.patchFloor) * smooth((noise - 0.35) / 0.3);
  }
  const GLYPH_SPECTRA_DARK = {
    0: SPECTRUM,
    1: [[148, 74, 52], [217, 119, 87], [238, 155, 122], [246, 189, 96]],
    2: [[27, 73, 178], [49, 134, 255], [92, 198, 252], [140, 224, 255]],
    3: [[91, 33, 182], [139, 92, 246], [165, 138, 248], [221, 214, 254]],
    4: [[146, 64, 14], [217, 119, 6], [242, 184, 75], [253, 230, 138]],
    5: [[100, 116, 139], [148, 163, 184], [203, 213, 225], [241, 245, 249]],
  };
  const GLYPH_SPECTRA_LIGHT = {
    0: SPECTRUM_LIGHT,
    1: [[154, 52, 18], [194, 89, 52], [217, 119, 87], [217, 119, 6]],
    2: [[29, 78, 216], [37, 99, 235], [2, 132, 199], [56, 189, 248]],
    3: [[76, 29, 149], [109, 40, 217], [124, 58, 237], [147, 51, 234]],
    4: [[120, 53, 15], [180, 83, 9], [217, 119, 6], [234, 88, 12]],
    5: [[30, 41, 59], [51, 65, 85], [71, 85, 105], [100, 116, 139]],
  };
  function spectrumRgb(t, out, dark = true, spectrumCode = 0) {
    const bank = dark === false ? GLYPH_SPECTRA_LIGHT : GLYPH_SPECTRA_DARK;
    const stops = bank[spectrumCode] || (dark === false ? SPECTRUM_LIGHT : SPECTRUM);
    let f = (t - M.floor(t)) * 4;
    const i = M.min(3, M.floor(f));
    f -= i;
    const a = stops[i];
    const b = stops[(i + 1) & 3];
    out[0] = a[0] + (b[0] - a[0]) * f;
    out[1] = a[1] + (b[1] - a[1]) * f;
    out[2] = a[2] + (b[2] - a[2]) * f;
    return out;
  }
  const HORIZON_SPECTRUM = [[15, 23, 58], [49, 134, 255], [92, 198, 252], [187, 226, 255]];
  const NEBULA_PHASES = [0.35, 2.45, 4.55], NEBULA_ANGLES = [2.85, 0.52, 4.62], NEBULA_HUES = [0.04, 0.54, 0.80];
  function computeNebulaLobes(seconds, width, height, still, out) {
    const t = still ? 2.4 : seconds;
    const w = M.max(1, width);
    const h = M.max(1, height);
    const diag = M.sqrt(w * w + h * h);
    const periods = RIPPLE.nebulaPeriods || [8.4, 10.8, 12.8];
    for (let i = 0; i < 3; i++) {
      const period = M.max(1, Number(periods[i]) || 10);
      const rawSin = 0.5 + 0.5 * M.sin((TAU * t) / period + NEBULA_PHASES[i]);
      const env = rawSin * rawSin * (3 - 2 * rawSin);
      const strength = still ? 0.28 : 0.04 + 0.96 * M.pow(env, 1.3);
      const dir = i === 1 ? -1 : 1;
      const ang = NEBULA_ANGLES[i] + 0.52 * M.sin(t * (0.13 + i * 0.023) + i * 1.7) + dir * t * (0.045 + i * 0.006);
      const ringR = 0.34 + 0.045 * M.cos(t * (0.11 + i * 0.019) + i * 1.1);
      const lobe = out[i];
      lobe.x = (0.5 + ringR * 1.06 * M.cos(ang)) * w;
      lobe.y = (0.5 + ringR * 0.92 * M.sin(ang)) * h;
      lobe.radius = diag * (0.29 + 0.06 * strength);
      lobe.strength = strength;
      const hue = NEBULA_HUES[i] + 0.14 * M.sin(t * 0.09 + i * 2.1);
      lobe.hue = hue - M.floor(hue);
    }
    return out;
  }
  function clampDim(n) { return n > 0 && Number.isFinite(n) ? M.floor(n) : 0; }
  function createWaveField(columns, rows, random = M.random) {
    columns = clampDim(columns);
    rows = clampDim(rows);
    const cells = columns * rows;
    const height = new Float32Array(cells);
    const velocity = new Float32Array(cells);
    const speedSquared = new Float32Array(cells);
    const speedFactor = new Float32Array(cells);
    const damping = new Float32Array(cells);
    const seed = random() * 1000;
    const { cellWidth, cellHeight } = RIPPLE;
    const widthSquared = cellWidth * cellWidth;
    const heightSquared = cellHeight * cellHeight;
    const invW2 = 1 / widthSquared;
    const invH2 = 1 / heightSquared;
    const loadDecay = M.exp(-WAVE_STEP / RIPPLE.injectLoadDecay);
    const wakeLoadDecay = M.exp(-WAVE_STEP / 0.2);
    const knee = RIPPLE.heightKnee;
    const span = M.max(0.01, RIPPLE.heightCap - RIPPLE.heightKnee);
    const sources = [];
    let moving = false;
    let behind = 0;
    let load = 0;
    let wakeLoad = 0;
    let baseSpeedPrimed = false;
    let actC0 = columns;
    let actC1 = -1;
    let actR0 = rows, actR1 = -1, rExp = new Float64Array(32), cExp = new Float64Array(64);
    const setCell = (cell, col, row, noise) => {
      speedFactor[cell] = M.min(1.4, M.max(0.3, 1 + RIPPLE.turbulence * (noise - 0.5) * 3.2));
      const edge = M.min(col, row, columns - 1 - col, rows - 1 - row);
      const border = M.max(0, 1 - edge / RIPPLE.borderCells);
      damping[cell] = RIPPLE.damping + border * border * 12;
    };
    if (columns >= 32 && rows >= 16) {
      const gCols = M.ceil(columns / 2) + 1;
      const gRows = M.ceil(rows / 2) + 1;
      const coarse = new Float32Array(gCols * gRows);
      for (let gr = 0; gr < gRows; gr++) {
        const r = M.min(rows - 1, gr * 2);
        const ny = (r * cellHeight) / RIPPLE.turbulenceScale + seed;
        for (let gc = 0; gc < gCols; gc++) {
          const c = M.min(columns - 1, gc * 2);
          coarse[gr * gCols + gc] = fractalNoise((c * cellWidth) / RIPPLE.turbulenceScale + seed, ny);
        }
      }
      for (let row = 0; row < rows; row++) {
        const gr = row >> 1;
        const ty = (row & 1) * 0.5;
        const rowOff0 = gr * gCols;
        const rowOff1 = M.min(gRows - 1, gr + 1) * gCols;
        for (let column = 0; column < columns; column++) {
          const gc = column >> 1;
          const gc1 = M.min(gCols - 1, gc + 1);
          const tx = (column & 1) * 0.5;
          const n0 = coarse[rowOff0 + gc] + (coarse[rowOff0 + gc1] - coarse[rowOff0 + gc]) * tx;
          const n1 = coarse[rowOff1 + gc] + (coarse[rowOff1 + gc1] - coarse[rowOff1 + gc]) * tx;
          setCell(row * columns + column, column, row, n0 + (n1 - n0) * ty);
        }
      }
    } else {
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          setCell(
            row * columns + column,
            column,
            row,
            fractalNoise((column * cellWidth) / RIPPLE.turbulenceScale + seed, (row * cellHeight) / RIPPLE.turbulenceScale + seed)
          );
        }
      }
    }
    function primeFarBaseline() {
      if (baseSpeedPrimed) return;
      const far = RIPPLE.speedFar;
      for (let i = 0; i < cells; i++) {
        const s = far * speedFactor[i];
        const sq = s * s;
        if (sq > speedSquared[i]) speedSquared[i] = sq;
      }
      baseSpeedPrimed = true;
    }
    function boostSpeeds(column, row, reachPx, boost, falloff) {
      primeFarBaseline();
      const maxSq = reachPx * reachPx, rC = M.ceil(reachPx / cellWidth), rR = M.ceil(reachPx / cellHeight);
      const r0 = M.max(0, row - rR), r1 = M.min(rows - 1, row + rR), c0 = M.max(0, column - rC), c1 = M.min(columns - 1, column + rC);
      for (let r = r0; r <= r1; r++) {
        const dy = (r - row) * cellHeight, dy2 = dy * dy, rB = r * columns;
        for (let c = c0; c <= c1; c++) {
          const dx = (c - column) * cellWidth, d2 = dx * dx + dy2;
          if (d2 > maxSq) continue;
          const cell = rB + c, sp = (RIPPLE.speedFar + boost * M.exp(-M.sqrt(d2) / falloff)) * speedFactor[cell], sq = sp * sp;
          if (sq > speedSquared[cell]) speedSquared[cell] = sq;
        }
      }
    }
    const raiseSpeeds = (c, r) => boostSpeeds(c, r, RIPPLE.speedFalloff * 4.6, RIPPLE.speedNear - RIPPLE.speedFar, RIPPLE.speedFalloff);
    const raiseWakeSpeeds = (c, r, sn) => boostSpeeds(c, r, RIPPLE.speedFalloff * 0.65, (RIPPLE.speedNear - RIPPLE.speedFar) * (0.14 + 0.14 * sn), RIPPLE.speedFalloff * 0.55);
    const softGain = (k, ld) => { const n = 1 + ld; return M.tanh(k * n) / (M.tanh(k) * n); };
    const injectGain = () => softGain(RIPPLE.injectSoftness, load);
    const skimmerGain = () => softGain(0.85, wakeLoad);
    function drive() {
      let keep = 0;
      for (let s = 0; s < sources.length; s++) {
        const source = sources[s];
        if (source.delay > 0) {
          source.delay -= WAVE_STEP;
          sources[keep++] = source;
          continue;
        }
        const freq = source.frequency || RIPPLE.sourceFrequency;
        const envelope = M.sin((M.PI * source.time) / source.duration);
        const rate = M.cos(TAU * freq * source.time) * TAU * RIPPLE.sourceFrequency;
        const radius = RIPPLE.sourceRadius * source.radiusScale;
        const inv2r2 = 1 / (2 * radius * radius);
        const gain = RIPPLE.sourceAmplitude * source.amplitudeScale * envelope * rate * WAVE_STEP;
        const reachColumns = M.ceil((radius * 3) / cellWidth);
        const reachRows = M.ceil((radius * 3) / cellHeight);
        const r0 = M.max(0, source.row - reachRows);
        const r1 = M.min(rows - 1, source.row + reachRows);
        const c0 = M.max(0, source.column - reachColumns);
        const c1 = M.min(columns - 1, source.column + reachColumns);
        if (r0 < actR0) actR0 = r0;
        if (r1 > actR1) actR1 = r1;
        if (c0 < actC0) actC0 = c0;
        if (c1 > actC1) actC1 = c1;
        const rL = r1 - r0 + 1, cL = c1 - c0 + 1;
        if (rL > rExp.length) rExp = new Float64Array(rL);
        if (cL > cExp.length) cExp = new Float64Array(cL);
        for (let r = r0; r <= r1; r++) { const dy = (r - source.row) * cellHeight; rExp[r - r0] = M.exp(-(dy * dy) * inv2r2); }
        for (let c = c0; c <= c1; c++) { const dx = (c - source.column) * cellWidth; cExp[c - c0] = M.exp(-(dx * dx) * inv2r2); }
        for (let r = r0; r <= r1; r++) {
          const rG = gain * rExp[r - r0], rB = r * columns;
          for (let c = c0; c <= c1; c++) {
            const i = rB + c; let v = height[i] + rG * cExp[c - c0], av = v < 0 ? -v : v;
            if (av > knee) v = (v < 0 ? -1 : 1) * (knee + span * M.tanh((av - knee) / span));
            height[i] = v;
          }
        }
        source.time += WAVE_STEP;
        if (source.time < source.duration) sources[keep++] = source;
      }
      sources.length = keep;
    }
    function step() {
      let peak = 0;
      if (actC0 <= actC1 && actR0 <= actR1) {
        const rStart = M.max(0, actR0 - 1);
        const rEnd = M.min(rows - 1, actR1 + 1);
        const cStart = M.max(0, actC0 - 1);
        const cEnd = M.min(columns - 1, actC1 + 1);
        const decayMul = 1 - 0.35 * WAVE_STEP;
        for (let r = rStart; r <= rEnd; r++) {
          const rowBase = r * columns;
          const hasAbove = r > 0;
          const hasBelow = r < rows - 1;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = rowBase + c;
            const here = height[cell];
            const left = c > 0 ? height[cell - 1] : here;
            const right = c < columns - 1 ? height[cell + 1] : here;
            const above = hasAbove ? height[cell - columns] : here;
            const below = hasBelow ? height[cell + columns] : here;
            const laplacian = (left + right - 2 * here) * invW2 + (above + below - 2 * here) * invH2;
            velocity[cell] += (speedSquared[cell] * laplacian - damping[cell] * velocity[cell]) * WAVE_STEP;
          }
        }
        let nC0 = columns;
        let nC1 = -1;
        let nR0 = rows;
        let nR1 = -1;
        for (let r = rStart; r <= rEnd; r++) {
          const rowBase = r * columns;
          for (let c = cStart; c <= cEnd; c++) {
            const cell = rowBase + c;
            const vel = velocity[cell];
            let h = (height[cell] + vel * WAVE_STEP) * decayMul;
            const a = h < 0 ? -h : h;
            const av = vel < 0 ? -vel : vel;
            if (a > peak) peak = a;
            if (a > 1e-5 || av > 5e-5) {
              height[cell] = h;
              if (c < nC0) nC0 = c;
              if (c > nC1) nC1 = c;
              if (r < nR0) nR0 = r;
              if (r > nR1) nR1 = r;
            } else if (h !== 0 || vel !== 0) {
              height[cell] = 0;
              velocity[cell] = 0;
            }
          }
        }
        actC0 = nC0;
        actC1 = nC1;
        actR0 = nR0;
        actR1 = nR1;
      }
      drive();
      if (peak === 0 && actC0 <= actC1) {
        for (let r = actR0; r <= actR1; r++) {
          const rowBase = r * columns;
          for (let c = actC0; c <= actC1; c++) {
            const a = M.abs(height[rowBase + c]);
            if (a > peak) peak = a;
          }
        }
      }
      load *= loadDecay;
      wakeLoad *= wakeLoadDecay;
      moving = sources.length > 0 || peak > REST_HEIGHT;
      if (!moving) {
        if (actC0 <= actC1 && actR0 <= actR1) {
          for (let r = actR0; r <= actR1; r++) {
            const s = r * columns + actC0;
            const e = r * columns + actC1 + 1;
            height.fill(0, s, e);
            velocity.fill(0, s, e);
          }
        } else {
          height.fill(0);
          velocity.fill(0);
        }
        speedSquared.fill(0);
        load = 0;
        wakeLoad = 0;
        baseSpeedPrimed = false;
        actC0 = columns;
        actC1 = -1;
        actR0 = rows;
        actR1 = -1;
      }
    }
    return {
      height,
      active: () => moving,
      disturb(column, row, opts) {
        if (columns <= 0 || rows <= 0) return;
        if (!Number.isFinite(column) || !Number.isFinite(row)) return;
        const c = M.max(0, M.min(columns - 1, M.floor(column)));
        const r = M.max(0, M.min(rows - 1, M.floor(row)));
        const o = opts && typeof opts === 'object' ? opts : null;
        if (o?.wake) {
          raiseWakeSpeeds(c, r, Number.isFinite(o.speedNorm) ? M.max(0, M.min(1, o.speedNorm)) : 0.5);
        } else {
          raiseSpeeds(c, r);
        }
        const nP = (v, fb) => (Number.isFinite(v) && v > 0 ? v : fb);
        const nZ = (v, fb) => (Number.isFinite(v) ? M.max(0, v) : fb);
        const duration = nP(o?.duration, (2 + M.floor(random() * 2)) / RIPPLE.sourceFrequency);
        const radiusScale = nP(o?.radiusScale, 0.78 + random() * 0.92);
        const baseAmp = nZ(o?.amplitudeScale, 0.78 + random() * 0.72);
        const frequency = nP(o?.frequency, RIPPLE.sourceFrequency);
        const loadWeight = nZ(o?.loadWeight, 1);
        const delay = nP(o?.delay, 0);
        sources.push({
          column: c,
          row: r,
          time: 0,
          delay,
          duration,
          radiusScale,
          amplitudeScale: baseAmp * injectGain(),
          frequency,
          skimmer: false,
        });
        load += loadWeight;
        moving = true;
      },
      skimmer(column, row, speedNorm = 0.5) {
        if (columns <= 0 || rows <= 0) return;
        if (!Number.isFinite(column) || !Number.isFinite(row)) return;
        const c = M.max(0, M.min(columns - 1, M.floor(column)));
        const r = M.max(0, M.min(rows - 1, M.floor(row)));
        const s = Number.isFinite(Number(speedNorm)) ? M.max(0, M.min(1, Number(speedNorm))) : 0.5;
        raiseWakeSpeeds(c, r, s);
        const amp = (0.048 + 0.088 * s) * skimmerGain();
        const last = sources.length > 0 ? sources[sources.length - 1] : null;
        if (last && last.skimmer && M.abs(last.column - c) <= 2 && M.abs(last.row - r) <= 2 && last.time < 0.036) {
          last.column = c;
          last.row = r;
          last.amplitudeScale = M.min(0.145, M.max(last.amplitudeScale, amp));
          moving = true;
          return;
        }
        if (sources.length >= 24) {
          const dropIdx = sources.findIndex((src) => src.skimmer);
          if (dropIdx >= 0) sources.splice(dropIdx, 1);
        }
        const duration = 0.105;
        sources.push({
          column: c,
          row: r,
          time: 0,
          duration,
          radiusScale: 0.52,
          amplitudeScale: amp,
          frequency: 1.5 / duration,
          skimmer: true,
        });
        wakeLoad = M.min(2.4, wakeLoad + 0.28);
        moving = true;
      },
      advance(s, m = 0) { const d = M.min(s, MAX_ADVANCE); behind = m > 0 ? M.min(behind + d, MAX_ADVANCE * 2) : behind + d; let n = 0; while (behind >= WAVE_STEP && (!(m > 0) || n < m)) { step(); behind -= WAVE_STEP; n += 1; } },
    };
  }
  function parseCssColorToRgb(cssColor) {
    const s = String(cssColor || '').trim();
    if (!s) return null;
    if (s[0] === '#') {
      const hex = s.slice(1);
      if (hex.length === 3) {
        return [parseInt(hex[0] + hex[0], 16), parseInt(hex[1] + hex[1], 16), parseInt(hex[2] + hex[2], 16)];
      }
      if (hex.length >= 6) {
        return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
      }
    }
    const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
    if (m) return [M.round(Number(m[1])), M.round(Number(m[2])), M.round(Number(m[3]))];
    return null;
  }
  const VERTEX_SHADER = `#version 300 es
void main() {
vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform sampler2D cells;
uniform sampler2D atlas;
uniform highp vec2 size;
uniform vec2 grid;
uniform highp vec2 cellPixels;
uniform highp vec2 atlasCell;
uniform float glyphCount;
uniform vec3 ink;
uniform vec3 wave;
uniform highp vec4 aura;
uniform vec4 optics;
uniform float auraLift;
uniform float auraPhase;
uniform float lightMode;
uniform highp vec4 neb0;
uniform highp vec4 neb1;
uniform highp vec4 neb2;
uniform vec4 nebOpt;
uniform float nebulaLift;
uniform float spectrumMode;
uniform vec3 uSpec0;
uniform vec3 uSpec1;
uniform vec3 uSpec2;
uniform vec3 uSpec3;
uniform highp vec4 uIdleParams;
uniform highp vec4 uIdleMetrics;
out vec4 color;
vec3 spectrum(float t) {
float f = fract(t) * 4.0;
vec3 a = mix(uSpec0, uSpec1, clamp(f, 0.0, 1.0));
vec3 b = mix(a, uSpec2, clamp(f - 1.0, 0.0, 1.0));
vec3 c = mix(b, uSpec3, clamp(f - 2.0, 0.0, 1.0));
return mix(c, uSpec0, clamp(f - 3.0, 0.0, 1.0));
}
float fastAtan2Turns(vec2 v) {
float ax = abs(v.x), ay = abs(v.y);
float mn = min(ax, ay), mx = max(ax, ay) + 1e-6;
float a = mn / mx;
float s = a * a;
float r = ((-0.04649647 * s + 0.15931422) * s - 0.32762276) * s * a + a;
if (ay > ax) r = 1.5707963 - r;
if (v.x < 0.0) r = 3.1415927 - r;
if (v.y < 0.0) r = -r;
return r * 0.15915494;
}
float hash2Gpu(highp vec2 p) {
highp vec2 q = fract(p * vec2(0.1031, 0.1030));
q += dot(q, q.yx + 33.33);
return fract((q.x + q.y) * q.x);
}
float vNoiseGpu(highp vec2 p) {
highp vec2 i = floor(p);
vec2 f = fract(p);
vec2 u = f * f * (3.0 - 2.0 * f);
return mix(mix(hash2Gpu(i), hash2Gpu(i + vec2(1.0, 0.0)), u.x),
mix(hash2Gpu(i + vec2(0.0, 1.0)), hash2Gpu(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fNoiseGpu(highp vec2 p) {
return (vNoiseGpu(p) * 4.0 + vNoiseGpu(p * 2.1 + vec2(7.0, 3.0)) * 2.0 + vNoiseGpu(p * 4.3 + vec2(13.0, 11.0))) * (1.0 / 7.0);
}
void main() {
highp vec2 position = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
highp vec2 cell = min(floor(position / cellPixels), grid - 1.0);
vec4 data = texelFetch(cells, ivec2(cell), 0);
if (data.g <= 0.0) { color = vec4(0.0); return; }
highp vec2 local = position - cell * cellPixels;
float glyph = floor(data.r * 255.0 + 0.5);
highp vec2 inAtlas = vec2(glyph * atlasCell.x + local.x * atlasCell.x / cellPixels.x, local.y * atlasCell.y / cellPixels.y);
float coverage = texture(atlas, inAtlas / vec2(glyphCount * atlasCell.x, atlasCell.y)).a;
if (coverage <= 0.001) { color = vec4(0.0); return; }
vec3 rgb = mix(ink, wave, data.b);
float alpha = data.g;
if (uIdleParams.w > 0.5 && data.b <= 0.001) {
highp vec2 cssPos = (cell + 0.5) * uIdleMetrics.xy;
float cNoise = fNoiseGpu(vec2((cssPos.x + uIdleParams.x) * uIdleMetrics.z, cssPos.y * uIdleMetrics.z));
float cCloud = 0.22 + 0.78 * smoothstep(0.595, 0.795, cNoise);
float bPhase = fNoiseGpu(cssPos * uIdleMetrics.w + vec2(53.0, 71.0)) * 10.681415;
float breath = 1.0 - 0.12 * (1.0 + uIdleParams.y * cos(bPhase) + uIdleParams.z * sin(bPhase));
alpha *= cCloud * breath;
if (alpha < 0.01) { color = vec4(0.0); return; }
}
float packed = floor(data.a * 255.0 + 0.5);
float level = floor(packed / 32.0);
float prismAmt = level / 7.0;
float hue = (packed - level * 32.0) / 32.0;
float wAura = 0.0;
vec3 auraRgb = uSpec0;
if (aura.w > 0.001) {
vec2 rel = position - aura.xy;
float ar = max(1.0, aura.z);
if (abs(rel.x) < ar && abs(rel.y) < ar) {
float d2 = dot(rel, rel);
if (d2 < ar * ar) {
float invD = inversesqrt(max(d2, 1e-6));
float rNorm = (d2 * invD) / ar;
float u = 1.0 - rNorm;
float s = u * u * (3.0 - 2.0 * u);
wAura = s * (0.35 + 0.65 * s);
float ang = fastAtan2Turns(rel) + 0.5;
auraRgb = spectrum(ang - rNorm * 0.45 + auraPhase);
}
}
}
float wNeb = 0.0;
vec3 nebAcc = vec3(0.0);
for (int i = 0; i < 3; i++) {
vec4 nb = i == 0 ? neb0 : (i == 1 ? neb1 : neb2);
float nh = i == 0 ? nebOpt.x : (i == 1 ? nebOpt.y : nebOpt.z);
if (nb.w > 0.001) {
vec2 nr = position - nb.xy;
float rad = max(1.0, nb.z);
if (abs(nr.x) < rad && abs(nr.y) < rad) {
float nd2 = dot(nr, nr);
if (nd2 < rad * rad) {
float invNd = inversesqrt(max(nd2, 1e-6));
float rn = (nd2 * invNd) / rad;
float u = 1.0 - rn;
float s = u * u * (3.0 - 2.0 * u);
float wi = s * (0.30 + 0.70 * s) * nb.w;
float nang = fastAtan2Turns(nr);
wNeb += wi;
nebAcc += spectrum(nh + nang * 0.22 - rn * 0.26) * wi;
}
}
}
}
vec3 nebRgb = wNeb > 0.0001 ? nebAcc / wNeb : uSpec0;
float wNebC = min(1.0, wNeb);
float nebT = wNebC * nebOpt.w;
float auraT = wAura * optics.x * aura.w;
float prismT = prismAmt * optics.y * optics.w * (0.88 + 0.12 * wAura);
float total = auraT + prismT + nebT;
if (lightMode > 0.5) {
alpha = min(0.88, alpha * (1.0 + (auraLift + 0.72) * wAura * aura.w + prismT * 0.62 + nebulaLift * 0.66 * wNebC));
} else if (wAura > 0.0 || wNebC > 0.0) {
alpha = min(1.0, alpha * (1.0 + auraLift * wAura * aura.w + nebulaLift * wNebC));
}
if (total > 0.0001) {
float capped = min(optics.z, total);
float mixAmt = mix(capped, min(0.96, capped * 1.36), lightMode);
vec3 tintRgb = (auraRgb * auraT + spectrum(hue) * prismT + nebRgb * nebT) / total;
rgb = mix(rgb, tintRgb, mixAmt);
}
float a = alpha * coverage;
color = vec4(rgb * a, a);
}`;
  function getGlyphSpectrumStops(dark, specCode) {
    const bank = dark === false ? GLYPH_SPECTRA_LIGHT : GLYPH_SPECTRA_DARK;
    return bank[specCode] || (dark === false ? SPECTRUM_LIGHT : SPECTRUM);
  }
  function readAura(palette) {
    const cfg = palette.aura && palette.aura.active ? palette.aura : null;
    return {
      x: cfg ? Number(cfg.x || 0) : 0,
      y: cfg ? Number(cfg.y || 0) : 0,
      radius: cfg ? M.max(1, Number(cfg.radius || 230)) : 230,
      strength: cfg ? M.max(0, M.min(1, Number(cfg.strength ?? 1))) : 0,
    };
  }
  function packFieldDrawParams(pal, rd) {
    const amb = clampFinite(pal.ambientIntensity, 1, 0, 1), sc = Number(pal.spectrumCode ?? 0);
    const st = getGlyphSpectrumStops(pal.dark, sc), au = pal.aura?.active ? pal.aura : null;
    const neb = pal.nebula, nL = pal.nebulaLiftScale ?? 1;
    const mkN = (b) => (b ? [b.x * rd, b.y * rd, b.radius * rd, b.strength * amb] : [0, 0, 1, 0]);
    const n255 = (c) => [c[0] / 255, c[1] / 255, c[2] / 255];
    return {
      font: pal.fontFamily || 'monospace', dpr: rd, lightMode: pal.dark === false ? 1 : 0, ink: n255(pal.ink), wave: n255(pal.wave),
      aura: au ? [Number(au.x || 0) * rd, Number(au.y || 0) * rd, M.max(1, Number(au.radius || 230)) * rd, clampFinite(au.strength, 1, 0, 1) * amb] : [0, 0, 230 * rd, 0],
      optics: [RIPPLE.auraTint * (sc === 5 ? 0.55 : 1), RIPPLE.prismTint * (sc === 5 ? 0.45 : 1), RIPPLE.prismCap, pal.prismStrength],
      auraLift: RIPPLE.auraLift * amb * (pal.auraLiftScale ?? 1), auraPhase: pal.auraPhase || 0,
      sp0: n255(st[0]), sp1: n255(st[1]), sp2: n255(st[2]), sp3: n255(st[3]),
      idle: [pal.cloudDriftPx || 0, pal.breathSinW || 0, pal.breathCosW ?? 1, 1],
      n0: mkN(neb?.[0]), n1: mkN(neb?.[1]), n2: mkN(neb?.[2]),
      nOpt: [neb?.[0]?.hue || 0, neb?.[1]?.hue || 0, neb?.[2]?.hue || 0, RIPPLE.nebulaTint * amb * (sc === 5 ? 0.45 : 1) * (0.35 + 0.65 * nL)],
      nLift: RIPPLE.nebulaLift * amb * nL,
    };
  }
  function linkGlProgram(gl, vsSrc, fsSrc, uniformNames) {
    const comp = (t, s) => {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { const l = gl.getShaderInfoLog(sh) || 'shader err'; gl.deleteShader?.(sh); throw new Error(l); }
      return sh;
    };
    const vs = comp(gl.VERTEX_SHADER, vsSrc), fs = comp(gl.FRAGMENT_SHADER, fsSrc), prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    gl.deleteShader?.(vs); gl.deleteShader?.(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link err');
    gl.useProgram(prog);
    const u = {};
    for (const n of uniformNames) u[n] = gl.getUniformLocation(prog, n);
    return { prog, u };
  }
  function createWebGL2Renderer(canvas, columns, rows) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl || gl.isContextLost?.()) return null;
    const atlasCanvas = canvas.ownerDocument.createElement('canvas'), atlasContext = atlasCanvas.getContext('2d');
    if (!atlasContext) return null;
    let cols = columns, rowsN = rows, data = new Uint8Array(cols * rowsN * 4);
    let program, cellTexture, atlasTexture, uniforms, atlasKey = '';
    const createTex = (unit, filter) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return tex;
    };
    const allocCellTex = () => { if (cellTexture) gl.deleteTexture(cellTexture); cellTexture = createTex(0, gl.NEAREST); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, cols, rowsN); };
    const free = () => { if (program) gl.deleteProgram(program); if (cellTexture) gl.deleteTexture(cellTexture); if (atlasTexture) gl.deleteTexture(atlasTexture); program = cellTexture = atlasTexture = null; };
    function build() {
      free();
      const built = linkGlProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER, 'cells,atlas,size,grid,cellPixels,atlasCell,glyphCount,ink,wave,aura,optics,auraLift,auraPhase,lightMode,neb0,neb1,neb2,nebOpt,nebulaLift,uSpec0,uSpec1,uSpec2,uSpec3,uIdleParams,uIdleMetrics'.split(','));
      program = built.prog; uniforms = built.u;
      allocCellTex(); atlasTexture = createTex(1, gl.LINEAR);
      gl.uniform1i(uniforms.cells, 0); gl.uniform1i(uniforms.atlas, 1);
      if (uniforms.uIdleMetrics) gl.uniform4f(uniforms.uIdleMetrics, RIPPLE.cellWidth, RIPPLE.cellHeight, 1 / RIPPLE.cloudScale, 1 / RIPPLE.breathScale);
      atlasKey = '';
    }
    function buildAtlas(font, dpr) {
      const key = font + '|' + dpr;
      if (key === atlasKey) return;
      const w = M.ceil(RIPPLE.cellWidth * dpr), h = M.ceil(RIPPLE.cellHeight * dpr);
      atlasCanvas.width = w * GLYPHS.length; atlasCanvas.height = h;
      atlasContext.setTransform(w / RIPPLE.cellWidth, 0, 0, h / RIPPLE.cellHeight, 0, 0);
      atlasContext.clearRect(0, 0, RIPPLE.cellWidth * GLYPHS.length, RIPPLE.cellHeight);
      atlasContext.font = `${RIPPLE.fontSize}px ${font}`; atlasContext.textBaseline = 'middle'; atlasContext.textAlign = 'center'; atlasContext.fillStyle = '#fff';
      for (let i = 0; i < GLYPHS.length; i++) atlasContext.fillText(GLYPHS[i], i * RIPPLE.cellWidth + RIPPLE.cellWidth / 2, RIPPLE.cellHeight / 2);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
      gl.uniform2f(uniforms.atlasCell, w, h); gl.uniform1f(uniforms.glyphCount, GLYPHS.length);
      atlasKey = key;
    }
    try { build(); } catch { try { free(); } catch {} return null; }
    const u3 = (l, v) => { if (l) gl.uniform3f(l, v[0], v[1], v[2]); }, u4 = (l, v) => { if (l) gl.uniform4f(l, v[0], v[1], v[2], v[3]); };
    const api = {
      mode: 'webgl2', gpuIdleMod: true, data, build,
      resize(nc, nr) {
        if (!program || gl.isContextLost?.() || nc <= 0 || nr <= 0) return false;
        cols = nc; rowsN = nr; data = new Uint8Array(cols * rowsN * 4); api.data = data; allocCellTex(); return true;
      },
      isContextLost: () => Boolean(gl.isContextLost?.()),
      draw(palette, dpr, uploadCells = true) {
        if (!program || gl.isContextLost?.()) return;
        const p = packFieldDrawParams(palette, dpr);
        buildAtlas(p.font, dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.size, canvas.width, canvas.height);
        gl.uniform2f(uniforms.grid, cols, rowsN);
        gl.uniform2f(uniforms.cellPixels, RIPPLE.cellWidth * dpr, RIPPLE.cellHeight * dpr);
        u3(uniforms.ink, p.ink); u3(uniforms.wave, p.wave);
        u4(uniforms.aura, p.aura); u4(uniforms.optics, p.optics);
        gl.uniform1f(uniforms.auraLift, p.auraLift); gl.uniform1f(uniforms.auraPhase, p.auraPhase); gl.uniform1f(uniforms.lightMode, p.lightMode);
        u3(uniforms.uSpec0, p.sp0); u3(uniforms.uSpec1, p.sp1); u3(uniforms.uSpec2, p.sp2); u3(uniforms.uSpec3, p.sp3);
        u4(uniforms.uIdleParams, p.idle); u4(uniforms.neb0, p.n0); u4(uniforms.neb1, p.n1); u4(uniforms.neb2, p.n2);
        u4(uniforms.nebOpt, p.nOpt); gl.uniform1f(uniforms.nebulaLift, p.nLift);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cellTexture);
        if (uploadCells !== false) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rowsN, gl.RGBA, gl.UNSIGNED_BYTE, data);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose(keep) { free(); if (!keep) try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {} },
    };
    return api;
  }
  const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
  function create2DRenderer(canvas, columns, rows) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const doc = canvas.ownerDocument;
    const atlas = doc && doc.createElement ? doc.createElement('canvas') : null;
    const atlasCtx = atlas ? atlas.getContext('2d', { willReadFrequently: true }) : null;
    if (!atlasCtx) return null;
    let cols = columns, rowsN = rows, data = new Uint8Array(cols * rowsN * 4);
    const auraTintRgb = [0, 0, 0], prismTintRgb = [0, 0, 0], nebSampleRgb = [0, 0, 0];
    const nebLobeScaled = [
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
      { x: 0, y: 0, r: 1, r2: 1, s: 0, hue: 0 },
    ];
    let mask = null, atlasKey = '', gw = 1, gh = 1, image = null, pixels = null;
    function buildAtlas(font, dpr) {
      const key = font + '|' + dpr;
      if (key === atlasKey && mask) return;
      const { cellWidth, cellHeight } = RIPPLE;
      gw = M.max(1, M.ceil(cellWidth * dpr));
      gh = M.max(1, M.ceil(cellHeight * dpr));
      atlas.width = gw * GLYPHS.length;
      atlas.height = gh;
      atlasCtx.setTransform(gw / cellWidth, 0, 0, gh / cellHeight, 0, 0);
      atlasCtx.clearRect(0, 0, cellWidth * GLYPHS.length, cellHeight);
      atlasCtx.font = `${RIPPLE.fontSize}px ${font}`;
      atlasCtx.textBaseline = 'middle';
      atlasCtx.textAlign = 'center';
      atlasCtx.fillStyle = '#fff';
      for (let i = 0; i < GLYPHS.length; i++) {
        atlasCtx.fillText(GLYPHS[i], i * cellWidth + cellWidth / 2, cellHeight / 2);
      }
      const src = atlasCtx.getImageData(0, 0, atlas.width, gh).data;
      const stride = atlas.width;
      mask = new Uint8Array(GLYPHS.length * gw * gh);
      for (let g = 0; g < GLYPHS.length; g++) {
        for (let y = 0; y < gh; y++) {
          for (let x = 0; x < gw; x++) {
            mask[(g * gh + y) * gw + x] = src[(y * stride + g * gw + x) * 4 + 3];
          }
        }
      }
      atlasKey = key;
    }
    function ensureImage() {
      if (!image || image.width !== canvas.width || image.height !== canvas.height) {
        image = ctx.createImageData(M.max(1, canvas.width), M.max(1, canvas.height));
        pixels = new Uint32Array(image.data.buffer);
      }
    }
    const api2d = {
      mode: '2d',
      data,
      build() { atlasKey = ''; },
      resize(nc, nr) {
        if (nc <= 0 || nr <= 0) return false;
        cols = nc; rowsN = nr;
        data = new Uint8Array(cols * rowsN * 4);
        api2d.data = data;
        return true;
      },
      draw(palette, dpr) {
        buildAtlas(palette.fontFamily, dpr);
        ensureImage();
        pixels.fill(0);
        const W = image.width;
        const H = image.height;
        const ink = palette.ink;
        const wave = palette.wave;
        const isLight = palette.dark === false;
        const amb = Number.isFinite(Number(palette.ambientIntensity)) ? M.max(0, M.min(1, Number(palette.ambientIntensity))) : 1;
        const specCode = Number(palette.spectrumCode ?? 0);
        const aura = readAura(palette);
        const auraStrength = aura.strength * amb;
        const auraOn = auraStrength > 0.001;
        const auraPhase = palette.auraPhase || 0;
        const ax = aura.x * dpr;
        const ay = aura.y * dpr;
        const ar = aura.radius * dpr;
        const ar2 = ar * ar;
        const nebSrc = amb > 0.001 ? palette.nebula : null;
        let nebActiveCount = 0;
        for (let i = 0; i < 3; i++) {
          const srcLobe = nebSrc && nebSrc[i];
          const dstLobe = nebLobeScaled[i];
          if (srcLobe && srcLobe.strength * amb > 0.001) {
            dstLobe.x = srcLobe.x * dpr;
            dstLobe.y = srcLobe.y * dpr;
            dstLobe.r = M.max(1, srcLobe.radius * dpr);
            dstLobe.r2 = dstLobe.r * dstLobe.r;
            dstLobe.s = srcLobe.strength * amb;
            dstLobe.hue = srcLobe.hue;
            nebActiveCount++;
          } else {
            dstLobe.s = 0;
          }
        }
        const auraTintScale = RIPPLE.auraTint * (specCode === 5 ? 0.55 : 1);
        const auraLiftScale = RIPPLE.auraLift * (palette.auraLiftScale ?? 1);
        const nebL = palette.nebulaLiftScale ?? 1;
        const nebTintScale = RIPPLE.nebulaTint * amb * (specCode === 5 ? 0.45 : 1) * (0.35 + 0.65 * nebL);
        const nebLiftScale = RIPPLE.nebulaLift * amb * nebL;
        const prismGain = RIPPLE.prismTint * palette.prismStrength * (specCode === 5 ? 0.45 : 1);
        const stepX = RIPPLE.cellWidth * dpr;
        const stepY = RIPPLE.cellHeight * dpr;
        const cellArea = gw * gh;
        for (let r = 0; r < rowsN; r++) {
          const dy0 = M.round(r * stepY);
          if (dy0 >= H) break;
          const hRows = M.min(gh, H - dy0);
          const cyPx = r * stepY + stepY / 2;
          const py = cyPx - ay;
          const py2 = py * py;
          const ndy0 = cyPx - nebLobeScaled[0].y;
          const ndy1 = cyPx - nebLobeScaled[1].y;
          const ndy2 = cyPx - nebLobeScaled[2].y;
          const ndy02 = ndy0 * ndy0;
          const ndy12 = ndy1 * ndy1;
          const ndy22 = ndy2 * ndy2;
          for (let c = 0; c < cols; c++) {
            const at = (r * cols + c) * 4;
            let alpha = data[at + 1] / 255;
            if (alpha <= 0) continue;
            const mixT = data[at + 2] / 255;
            let cr = ink[0] + (wave[0] - ink[0]) * mixT;
            let cg = ink[1] + (wave[1] - ink[1]) * mixT;
            let cb = ink[2] + (wave[2] - ink[2]) * mixT;
            const packed = data[at + 3];
            const cxPx = c * stepX + stepX / 2;
            let wAura = 0;
            let auraT = 0;
            let auraHue = 0;
            if (auraOn) {
              const px = cxPx - ax;
              const d2 = px * px + py2;
              if (d2 < ar2) {
                const rNorm = M.sqrt(d2) / ar;
                const u = 1 - rNorm;
                const s = u * u * (3 - 2 * u);
                wAura = s * (0.35 + 0.65 * s);
                auraT = wAura * auraTintScale * auraStrength;
                const ang = M.atan2(py, px + 1e-5) / TAU + 0.5;
                auraHue = ang - rNorm * 0.45 + auraPhase;
              }
            }
            let wNeb = 0;
            let nebR = 0;
            let nebG = 0;
            let nebB = 0;
            if (nebActiveCount > 0) {
              for (let i = 0; i < 3; i++) {
                const lb = nebLobeScaled[i];
                if (lb.s <= 0) continue;
                const ndx = cxPx - lb.x;
                const ndy = i === 0 ? ndy0 : (i === 1 ? ndy1 : ndy2);
                const nd2 = ndx * ndx + (i === 0 ? ndy02 : (i === 1 ? ndy12 : ndy22));
                if (nd2 < lb.r2) {
                  const rn = M.sqrt(nd2) / lb.r;
                  const u = 1 - rn;
                  const s = u * u * (3 - 2 * u);
                  const wi = s * (0.30 + 0.70 * s) * lb.s;
                  const nang = M.atan2(ndy, ndx + 1e-5) / TAU;
                  spectrumRgb(lb.hue + nang * 0.22 - rn * 0.26, nebSampleRgb, !isLight, specCode);
                  wNeb += wi;
                  nebR += nebSampleRgb[0] * wi;
                  nebG += nebSampleRgb[1] * wi;
                  nebB += nebSampleRgb[2] * wi;
                }
              }
            }
            const wNebC = wNeb > 1 ? 1 : wNeb;
            const nebT = wNebC * nebTintScale;
            const prismT = packed > 31 ? ((packed >> 5) / PRISM_LEVELS) * prismGain * (0.88 + 0.12 * wAura) : 0;
            if (isLight) {
              alpha = M.min(0.88, alpha * (1 + (auraLiftScale + 0.72) * wAura * auraStrength + prismT * 0.62 + nebLiftScale * 0.66 * wNebC));
            } else if (wAura > 0 || wNebC > 0) {
              alpha = M.min(1, alpha * (1 + auraLiftScale * wAura * auraStrength + nebLiftScale * wNebC));
            }
            const total = auraT + prismT + nebT;
            if (total > 0.0001) {
              const capped = M.min(RIPPLE.prismCap, total);
              const mixAmt = isLight ? M.min(0.96, capped * 1.36) : capped;
              if (auraT > 0) spectrumRgb(auraHue, auraTintRgb, !isLight, specCode);
              if (prismT > 0) spectrumRgb((packed & 31) / HUE_LEVELS, prismTintRgb, !isLight, specCode);
              const nr = wNeb > 0.0001 ? nebR / wNeb : 0;
              const ng = wNeb > 0.0001 ? nebG / wNeb : 0;
              const nb = wNeb > 0.0001 ? nebB / wNeb : 0;
              const tr = (auraTintRgb[0] * auraT + prismTintRgb[0] * prismT + nr * nebT) / total;
              const tg = (auraTintRgb[1] * auraT + prismTintRgb[1] * prismT + ng * nebT) / total;
              const tb = (auraTintRgb[2] * auraT + prismTintRgb[2] * prismT + nb * nebT) / total;
              cr += (tr - cr) * mixAmt;
              cg += (tg - cg) * mixAmt;
              cb += (tb - cb) * mixAmt;
            }
            const a8 = M.round(alpha * 256);
            const R = M.round(cr) & 255;
            const G = M.round(cg) & 255;
            const B = M.round(cb) & 255;
            const rgb = LITTLE_ENDIAN ? (B << 16) | (G << 8) | R : (R << 24) | (G << 16) | (B << 8);
            const dx0 = M.round(c * stepX);
            if (dx0 >= W) continue;
            const wCols = M.min(gw, W - dx0);
            const m0 = (data[at] % GLYPHS.length) * cellArea;
            let o = dy0 * W + dx0;
            for (let y = 0, m = m0; y < hRows; y++, m += gw, o += W) {
              for (let x = 0; x < wCols; x++) {
                const v = mask[m + x];
                if (v === 0) continue;
                const av = (v * a8) >> 8;
                pixels[o + x] = LITTLE_ENDIAN ? ((av << 24) | rgb) >>> 0 : (rgb | av) >>> 0;
              }
            }
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
    return api2d;
  }
  function normalizeZones(zones) {
    if (!Array.isArray(zones)) return [];
    const out = [];
    for (const z of zones) {
      if (!z) continue;
      const x = Number(z.x);
      const y = Number(z.y);
      const w = Number(z.w ?? z.width);
      const h = Number(z.h ?? z.height);
      if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) continue;
      out.push({
        x,
        y,
        w,
        h,
        alpha: Number.isFinite(Number(z.alpha)) ? M.max(0, M.min(1, Number(z.alpha))) : RIPPLE.calmAlpha,
        feather: Number.isFinite(Number(z.feather)) ? M.max(1, Number(z.feather)) : RIPPLE.calmFeather,
      });
    }
    return out;
  }
  function zonesKey(list) {
    let key = '';
    for (const z of list) key += `${Math.round(z.x)},${Math.round(z.y)},${Math.round(z.w)},${Math.round(z.h)},${z.alpha},${z.feather};`;
    return key;
  }
  function clampFinite(val, fallback, min, max) {
    const n = Number(val);
    return Number.isFinite(n) ? M.max(min, M.min(max, n)) : fallback;
  }
  function isCanvasDocHidden(canvas) {
    const owner = canvas && canvas.ownerDocument;
    if (owner && typeof owner.hidden === 'boolean') return owner.hidden;
    return typeof document !== 'undefined' && Boolean(document && document.hidden === true);
  }
  const readPerfMode = (m) => {
    if (typeof m === 'string') return m.trim().toLowerCase();
    const h = m?.documentElement || m?.ownerDocument?.documentElement || (typeof document !== 'undefined' ? document.documentElement : null);
    return String(h?.dataset?.agCsPerfMode || h?.getAttribute?.('data-ag-cs-perf-mode') || '').trim().toLowerCase();
  };
  const pickRen = (cv, o, glFn, c2dFn) => {
    if (o?.externalRenderer) return o.externalRenderer;
    const h2 = Boolean(o?.force2D) || (typeof globalThis !== 'undefined' && globalThis.__agRippleForce2D === true);
    const m = readPerfMode(cv);
    return (h2 || o?.prefer2D ? null : glFn()) || (!h2 && (o?.no2DFallback || m === 'performance' || m === 'eco') ? null : c2dFn());
  };
  function createGlyphField(canvas, columns, rows, waves, options) {
    columns = clampDim(columns);
    rows = clampDim(rows);
    const renderer = (columns > 0 && rows > 0)
      ? pickRen(canvas, options, () => createWebGL2Renderer(canvas, columns, rows), () => create2DRenderer(canvas, columns, rows))
      : null;
    const isGpuMod = Boolean(renderer && (renderer.gpuIdleMod || renderer.mode === 'webgl2' || renderer.mode === 'worker-webgl2'));
    const { cellWidth, cellHeight } = RIPPLE;
    let cells = 0, glow, patch, glyphs, edge, mask, breathSin, breathCos, wasLit, colClouds;
    let lastIdleRefreshMs = -Infinity, lastIdleDark = null, lastIdleAlphaScale = -1;
    const cloudColumns = new Map();
    const nebulaState = [
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
      { x: 0, y: 0, radius: 1, strength: 0, hue: 0 },
    ];
    const effective = { dark: true, ink: [0, 0, 0], wave: [0, 0, 0], fontFamily: 'monospace', aura: null, nebula: nebulaState, prismStrength: 1, auraPhase: 0, ambientIntensity: 1, spectrumCode: 0, alphaScale: 1, nebulaLiftScale: 1, auraLiftScale: 1, cloudDriftPx: 0, breathSinW: 0, breathCosW: 1 };
    let lastNebulaEnabled = true, instanceZones = normalizeZones(options && options.calmZones);
    let appliedKey = null, lastZonesRef = null, lastZonesNormalized = [];
    let lastTick = -1, lastDraw = -Infinity, glowing = false, prismBurst = 0, stale = true;
    function initGrid(cN, rN) {
      columns = clampDim(cN); rows = clampDim(rN); cells = columns * rows;
      glow = new Float32Array(cells); patch = new Float32Array(cells); glyphs = new Uint8Array(cells);
      edge = new Float32Array(cells); mask = new Float32Array(cells);
      breathSin = new Float32Array(cells); breathCos = new Float32Array(cells); wasLit = new Uint8Array(cells);
      colClouds = new Array(M.max(0, columns));
      cloudColumns.clear();
      appliedKey = null; lastTick = -1; lastIdleRefreshMs = -Infinity; glowing = false; stale = true;
      const featherCols = M.max(1, columns * RIPPLE.edgeFeather), featherRows = M.max(1, rows * RIPPLE.edgeFeather);
      for (let row = 0; row < rows; row++) {
        const y = row * cellHeight + cellHeight / 2;
        const ey = smooth((M.min(row, rows - 1 - row) + 0.5) / featherRows);
        const rowBase = row * columns;
        for (let column = 0; column < columns; column++) {
          const cell = rowBase + column, x = column * cellWidth + cellWidth / 2;
          patch[cell] = patchClear(x, y);
          const ex = smooth((M.min(column, columns - 1 - column) + 0.5) / featherCols);
          edge[cell] = mask[cell] = ex * ey;
          const phase = fractalNoise(x / RIPPLE.breathScale + 53, y / RIPPLE.breathScale + 71) * TAU * 1.7;
          breathSin[cell] = M.sin(phase); breathCos[cell] = M.cos(phase);
        }
      }
    }
    initGrid(columns, rows);
    function applyZones(list) {
      const key = zonesKey(list);
      if (key === appliedKey) return;
      appliedKey = key;
      for (let row = 0; row < rows; row++) {
        const y = row * cellHeight + cellHeight / 2;
        for (let column = 0; column < columns; column++) {
          const cell = row * columns + column;
          const x = column * cellWidth + cellWidth / 2;
          let calm = 1;
          for (let i = 0; i < list.length; i++) {
            const z = list[i];
            const dx = M.max(z.x - x, 0, x - (z.x + z.w));
            const dy = M.max(z.y - y, 0, y - (z.y + z.h));
            const signed = dx > 0 || dy > 0
              ? M.sqrt(dx * dx + dy * dy)
              : -M.min(x - z.x, z.x + z.w - x, y - z.y, z.y + z.h - y);
            if (signed >= z.feather) continue;
            const inset = z.feather * 0.35;
            const t = smooth((signed + inset) / (z.feather + inset));
            const f = z.alpha + (1 - z.alpha) * t;
            if (f < calm) calm = f;
          }
          mask[cell] = edge[cell] * calm;
        }
      }
      stale = true;
    }
    function resolveZones(palette) {
      const source = palette && Array.isArray(palette.calmZones) ? palette.calmZones : null;
      if (!source) return instanceZones;
      if (source !== lastZonesRef) {
        lastZonesRef = source;
        lastZonesNormalized = normalizeZones(source);
      }
      return lastZonesNormalized;
    }
    const onContextLost = (e) => { e?.preventDefault?.(); try { options?.onContextLost?.(e); } catch {} };
    const onContextRestored = () => { try { renderer?.build?.(); } catch {} stale = true; };
    const ctxEv = (m) => { if (canvas?.[m]) { canvas[m]('webglcontextlost', onContextLost); canvas[m]('webglcontextrestored', onContextRestored); } };
    ctxEv('addEventListener');
    function tickAt(now, still) {
      return still ? 0 : M.floor((now / 1000) * RIPPLE.changeRate);
    }
    function cloudColumn(absolute) {
      let col = cloudColumns.get(absolute);
      if (!col) {
        col = new Float32Array(rows);
        for (let row = 0; row < rows; row++) {
          col[row] = cloudClear(absolute * cellWidth + cellWidth / 2, row * cellHeight + cellHeight / 2);
        }
        cloudColumns.set(absolute, col);
      }
      return col;
    }
    function prepareEffective(palette, seconds, still) {
      const dark = palette.dark !== false;
      const rawSpec = palette.spectrum ?? palette.accentTone ?? palette.accent;
      const specCode =
        rawSpec !== undefined && rawSpec !== null
          ? resolveHorizonSpectrumCode(rawSpec)
          : detectHostSpectrumCode(canvas, dark);
      const cl01 = (v, d) => (v !== undefined ? clampFinite(v, 1, 0, 1) : d);
      const ambient = cl01(palette.ambientIntensity, 1);
      const ink = palette.ink || [146, 148, 156];
      const wave = palette.wave || [214, 218, 228];
      const useCoolLightMix = !dark && (specCode === 0 || specCode === 2);
      const mix = useCoolLightMix ? RIPPLE.lightCoolMix : 0;
      for (let i = 0; i < 3; i++) {
        effective.ink[i] = M.round(ink[i] + (RIPPLE.lightInkCool[i] - ink[i]) * mix);
        effective.wave[i] = M.round(wave[i] + (RIPPLE.lightWaveCool[i] - wave[i]) * mix * 0.65);
      }
      const c = palette.conv === true;
      effective.dark = dark;
      effective.fontFamily = palette.fontFamily || 'monospace';
      effective.aura = ambient <= 0.001 ? null : (palette.aura || null);
      effective.ambientIntensity = ambient;
      effective.spectrumCode = specCode;
      effective.alphaScale = cl01(palette.alphaScale, c ? (ambient <= 0.001 ? 0 : 0.85) : 1);
      effective.nebulaLiftScale = cl01(palette.nebulaLiftScale, c ? 0.75 : 1);
      effective.auraLiftScale = cl01(palette.auraLiftScale, c ? 0.75 : 1);
      if (palette.nebula === false || ambient <= 0.001) {
        effective.nebula = null;
        lastNebulaEnabled = false;
      } else {
        effective.nebula = computeNebulaLobes(seconds, columns * cellWidth, rows * cellHeight, Boolean(still), nebulaState);
        lastNebulaEnabled = true;
      }
      const ps = Number(palette.prismStrength ?? (palette.aura && palette.aura.active ? palette.aura.strength : 1));
      effective.prismStrength = (Number.isFinite(ps) ? M.max(0, M.min(1, ps)) : 1) * ambient;
      const ph = Number.isFinite(Number(palette.auraPhase)) ? Number(palette.auraPhase) : seconds * 0.12;
      effective.auraPhase = ph - M.floor(ph);
      return effective;
    }
    function isFieldBusy() {
      return Boolean(waves && waves.active()) || glowing || prismBurst > 0;
    }
    return {
      mode: renderer ? renderer.mode : 'none',
      isContextLost: () => Boolean(renderer && renderer.isContextLost && renderer.isContextLost()),
      getBufferSize: () => (renderer && renderer.getBufferSize ? renderer.getBufferSize() : { width: canvas?.width || 0, height: canvas?.height || 0 }),
      releaseBackingStore() { renderer?.releaseBackingStore?.(); },
      invalidate() { stale = true; },
      resize(nextCols, nextRows, nextWaves, nextDpr) {
        if (nextWaves) waves = nextWaves;
        const nc = clampDim(nextCols), nr = clampDim(nextRows);
        if (!renderer || typeof renderer.resize !== 'function' || nc <= 0 || nr <= 0) return false;
        if (nc === columns && nr === rows) {
          if (renderer.mode === 'worker-webgl2' && nextDpr) renderer.resize(nc, nr, nextDpr);
          stale = true;
          return true;
        }
        if (!renderer.resize(nc, nr, nextDpr)) return false;
        initGrid(nc, nr);
        return true;
      },
      setCalmZones(zones) {
        instanceZones = normalizeZones(zones);
        stale = true;
      },
      busy: isFieldBusy,
      isSettled: () => !isFieldBusy(),
      triggerLiftoffBurst(normX = 0.5, normY = 0.62) {
        if (!waves || typeof waves.disturb !== 'function' || columns <= 0 || rows <= 0) return false;
        const nx = clampFinite(normX, 0.5, 0, 1);
        const ny = clampFinite(normY, 0.62, 0, 1);
        const col = M.max(0, M.min(columns - 1, M.round(nx * (columns - 1))));
        const row = M.max(0, M.min(rows - 1, M.round(ny * (rows - 1))));
        waves.disturb(col, row, {
          amplitudeScale: 1.55,
          radiusScale: 1.45,
          duration: 0.42,
          frequency: 6.4,
          loadWeight: 0.22,
        });
        waves.disturb(col, M.max(0, row - 1), {
          amplitudeScale: 1.28,
          radiusScale: 2.35,
          duration: 0.56,
          frequency: 4.5,
          delay: 0.035,
          loadWeight: 0.22,
        });
        prismBurst = 1;
        stale = true;
        return true;
      },
      triggerTideSwell() {
        if (!waves || typeof waves.disturb !== 'function' || columns <= 0 || rows <= 0) return false;
        const baseRow = M.max(0, rows - 1 - M.min(2, M.floor(rows * 0.06)));
        for (const [nx, delay, amplitudeScale, radiusScale, duration, frequency] of [
          [0.5, 0, 0.78, 1.32, 0.62, 3.2],
          [0.22, 0.07, 0.66, 1.18, 0.6, 3.1],
          [0.78, 0.14, 0.66, 1.18, 0.6, 3.1],
        ]) {
          waves.disturb(M.max(0, M.min(columns - 1, M.round(nx * (columns - 1)))), baseRow, {
            amplitudeScale, radiusScale, duration, frequency, delay, loadWeight: 0.16,
          });
        }
        stale = true;
        return true;
      },
      needsDraw(now, still) {
        if (isCanvasDocHidden(canvas)) return false;
        if (stale || isFieldBusy() || tickAt(now, still) !== lastTick) return true;
        if (still || !lastNebulaEnabled) return false;
        return M.abs(now - lastDraw) >= RIPPLE.nebulaFrameMs;
      },
      draw(now, palette, still) {
        if (columns <= 0 || rows <= 0 || isCanvasDocHidden(canvas)) return;
        const rawDt = lastDraw > -Infinity ? M.max(0, (now - lastDraw) / 1000) : 0;
        if (!renderer) {
          // 无渲染上下文时依然准确推进尾迹与爆发增益衰减，防止 busy() 永久卡 true
          if (!waves.active()) {
            glowing = false;
            prismBurst = 0;
          } else if (prismBurst > 0) {
            prismBurst = still ? 0 : prismBurst * M.exp(-M.max(0.016, rawDt) / 0.38);
            if (prismBurst < 0.015) prismBurst = 0;
          }
          lastDraw = now;
          stale = false;
          return;
        }
        applyZones(resolveZones(palette || {}));
        const seconds = still ? 0 : now / 1000;
        const eff = prepareEffective(palette || {}, seconds, still);
        const burst = prismBurst;
        if (burst > 0) {
          eff.prismStrength = M.min(1.35, M.max(eff.prismStrength, 0.96) + 0.34 * burst);
        }
        const tick = tickAt(now, still);
        const waveActive = waves.active();
        const omega = (TAU / RIPPLE.breathPeriod) * seconds;
        const bs = M.sin(omega);
        const bc = M.cos(omega);
        eff.cloudDriftPx = seconds * RIPPLE.cloudDrift;
        eff.breathSinW = bs;
        eff.breathCosW = bc;
        const idleUploadGap = isGpuMod ? (RIPPLE.idleUploadMs || 500) : RIPPLE.nebulaFrameMs;
        const needIdleRefresh =
          stale ||
          tick !== lastTick ||
          eff.dark !== lastIdleDark ||
          eff.alphaScale !== lastIdleAlphaScale ||
          !isGpuMod ||
          M.abs(now - lastIdleRefreshMs) >= idleUploadGap;
        const curDpr = renderer.mode === 'worker-webgl2'
          ? (renderer.getBufferSize?.().dpr || 1)
          : canvas.width / (columns * cellWidth);

        if (isGpuMod && !needIdleRefresh && !waveActive && !glowing && burst <= 0) {
          renderer.draw(eff, curDpr, false);
          lastDraw = now;
          return;
        }

        if (tick !== lastTick) {
          for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
              glyphs[row * columns + column] = glyphIndex(column, row, tick);
            }
          }
        }
        const needCpuCloud = !isGpuMod || waveActive || glowing || burst > 0;
        const drift = needCpuCloud ? M.floor((seconds * RIPPLE.cloudDrift) / cellWidth) : 0;
        if (needIdleRefresh) {
          if (needCpuCloud) for (const abs of cloudColumns.keys()) if (abs < drift) cloudColumns.delete(abs);
          lastIdleRefreshMs = now;
          lastIdleDark = eff.dark;
          lastIdleAlphaScale = eff.alphaScale;
        }
        const decay = still
          ? 0
          : (rawDt > 0 ? M.exp(-rawDt / RIPPLE.glowDecay) : (waveActive ? 1 : 0.88));
        const idleAlpha = eff.dark ? RIPPLE.idleAlphaDark : RIPPLE.idleAlphaLight;
        const themeScale = (eff.dark ? 1 : RIPPLE.lightAlphaScale) * eff.alphaScale;
        const breathHalf = RIPPLE.breathDepth * 0.5;
        const cap = RIPPLE.waveAlphaCap;
        const slopeScale = RIPPLE.prismSlopeScale;
        const prismThreshold = M.min(0.95, M.max(0, RIPPLE.prismThreshold * (1 - 0.38 * burst)));
        const crestScale = 0.78 + 0.34 * burst;
        const bandScale = RIPPLE.prismBands / TAU;
        const invCap = 1 / cap;
        const inv2CellW = 1 / (2 * cellWidth);
        const inv2CellH = 1 / (2 * cellHeight);
        const invPrismSpan = 1 / M.max(1e-4, 1 - prismThreshold);
        const idleThemeScale = idleAlpha * themeScale;
        const height = waves.height;
        const { data } = renderer;
        if (needCpuCloud) {
          for (let c = 0; c < columns; c++) {
            colClouds[c] = cloudColumn(c + drift);
          }
        }
        let brightest = 0;
        const qA = (a, t) => (a < t ? 0 : a >= 1 ? 255 : (a * 255 + 0.5) | 0);
        for (let row = 0; row < rows; row++) {
          const rowBase = row * columns;
          const hasAbove = row > 0;
          const hasBelow = row < rows - 1;
          for (let column = 0; column < columns; column++) {
            const cell = rowBase + column;
            const here = height[cell];
            const prevG = glow[cell];
            if (here === 0 && prevG === 0) {
              if (!needIdleRefresh && wasLit[cell] === 0) continue;
              wasLit[cell] = 0;
              let alpha;
              if (isGpuMod) {
                alpha = idleThemeScale * mask[cell];
              } else {
                const breath = 1 - breathHalf * (1 + bs * breathCos[cell] + bc * breathSin[cell]);
                alpha = idleThemeScale * colClouds[column][row] * breath * mask[cell];
              }
              const at = cell << 2;
              data[at] = glyphs[cell];
              data[at + 1] = qA(alpha, isGpuMod ? 0.001 : INVISIBLE_ALPHA);
              data[at + 2] = 0;
              data[at + 3] = 0;
              continue;
            }
            const breath = 1 - breathHalf * (1 + bs * breathCos[cell] + bc * breathSin[cell]);
            const strength = M.tanh(RIPPLE.waveGain * (here < 0 ? -here : here));
            const decayed = prevG * decay;
            const shown = decayed > strength ? decayed : strength;
            const lit = shown < 0.01 ? 0 : shown;
            glow[cell] = lit;
            wasLit[cell] = lit > 0 ? 1 : 0;
            let alpha = isGpuMod && lit === 0 ? idleAlpha : idleAlpha * colClouds[column][row] * breath;
            let packed = 0;
            let waveMix = strength;
            if (lit > 0) {
              if (lit > brightest) brightest = lit;
              const rawRatio = (patch[cell] * (lit * RIPPLE.glowAlpha + strength * RIPPLE.waveAlpha)) * invCap;
              alpha += cap * M.tanh(rawRatio);
              const sBoost = strength * 1.15;
              const lBoost = lit * 0.42;
              const mixRaw = sBoost > lBoost ? sBoost : lBoost;
              waveMix = mixRaw > 1 ? 1 : mixRaw;
              const left = column > 0 ? height[cell - 1] : here;
              const right = column < columns - 1 ? height[cell + 1] : here;
              const above = hasAbove ? height[cell - columns] : here;
              const below = hasBelow ? height[cell + columns] : here;
              const gx = (right - left) * inv2CellW;
              const gy = (below - above) * inv2CellH;
              const slopeG = M.sqrt(gx * gx + gy * gy) * slopeScale;
              const crestG = strength * crestScale;
              const g = slopeG > crestG ? slopeG : crestG;
              if (g > prismThreshold) {
                const amt = smooth((g - prismThreshold) * invPrismSpan);
                const level = M.round(amt * PRISM_LEVELS);
                if (level > 0) {
                  let hue = M.atan2(gy, gx + 1e-6) * bandScale + M.tanh(here * 2.4) * 0.3;
                  hue -= M.floor(hue);
                  packed = (level << 5) | (M.floor(hue * HUE_LEVELS) & 31);
                }
              }
            }
            alpha *= mask[cell] * themeScale;
            const at = cell << 2;
            data[at] = glyphs[cell];
            data[at + 1] = qA(alpha, isGpuMod && lit === 0 ? 0.001 : INVISIBLE_ALPHA);
            data[at + 2] = lit > 0 ? M.max(1, (waveMix * 255 + 0.5) | 0) : 0;
            data[at + 3] = packed;
          }
        }
        renderer.draw(eff, curDpr, true);
        if (burst > 0) {
          prismBurst = still ? 0 : burst * M.exp(-M.max(0.016, rawDt) / 0.38);
          if (prismBurst < 0.015) prismBurst = 0;
        }
        glowing = brightest > 0;
        if (!glowing && !waves.active()) {
          glow.fill(0);
          prismBurst = 0;
        }
        lastTick = tick;
        lastDraw = now;
        stale = false;
      },
      dispose(keep) {
        ctxEv('removeEventListener');
        if (renderer) renderer.dispose(keep);
      },
    };
  }
  const DEFAULT_HORIZON_AURA = Object.freeze({
    reach: 0.47,
    prism: 0,
    surge: 0,
    speed: 1,
  });

  const HORIZON_SPECTRUM_MODES = Object.freeze({
    default: 0,
    follow: 0,
    warm: 1,
    alabaster: 1,
    claude: 1,
    cobalt: 2,
    iris: 3,
    amber: 4,
    mono: 5,
    graphite: 5,
    neon: 6,
  });

  const HORIZON_SEMANTIC_MODES = Object.freeze({
    none: 0,
    'awaiting-decision': 1,
    decision: 1,
    'error-halted': 2,
    error: 2,
    'long-task-complete': 3,
    'complete-jade': 3,
  });

  const resolveCode = (v, tbl, max) => {
    if (typeof v === 'number' && Number.isFinite(v)) return M.max(0, M.min(max, M.round(v)));
    const key = String(v || '').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(tbl, key) ? tbl[key] : 0;
  };
  const resolveHorizonSpectrumCode = (m) => resolveCode(m, HORIZON_SPECTRUM_MODES, 6);
  const resolveHorizonSemanticCode = (s) => resolveCode(s, HORIZON_SEMANTIC_MODES, 3);

  function resolveHorizonDpr(devicePixelRatio = 1, baseScale = 0.72, modeOrDoc) {
    const nRaw = Number(devicePixelRatio), raw = Number.isFinite(nRaw) && nRaw > 0 ? nRaw : 1;
    const mode = readPerfMode(modeOrDoc), r3 = (x) => +x.toFixed(3);
    if (mode === 'performance') return M.max(0.5, M.min(0.95, r3(raw * 0.55)));
    if (mode === 'quality') return M.max(0.75, M.min(2.0, r3(raw)));
    if (mode === 'balanced') return raw <= 1 ? M.max(0.5, r3(raw * 0.7)) : M.max(0.7, M.min(1.25, r3(raw * 0.63)));
    const nSc = Number(baseScale), sc = Number.isFinite(nSc) && nSc > 0 ? nSc : 0.72;
    return raw <= 1 ? M.max(0.5, r3(raw * sc)) : M.max(0.72, M.min(1.35, r3(raw * M.min(0.68, sc * 0.9))));
  }

  function detectHostSpectrumCode(canvas, dark = true) {
    try {
      const doc = (canvas && canvas.ownerDocument) || (typeof document !== 'undefined' ? document : null);
      const html = doc && doc.documentElement;
      if (!html || typeof html.getAttribute !== 'function') return 0;
      const ga = (k) => html.getAttribute(k), ac = resolveHorizonSpectrumCode(ga('data-ag-cs-accent'));
      if (ac) return ac;
      const pal = String(ga('data-ag-cs-palette') || '').trim().toLowerCase();
      if (pal === 'warm' || pal === 'claude') return 1;
      if (!dark && String(ga('data-ag-cs-light-preset') || '').trim().toLowerCase() === 'alabaster') return 1;
      if (dark && ga('data-ag-cs-dark-aura-style') === 'neon') return 6;
    } catch {}
    return 0;
  }

  const HORIZON_PRISM_STOPS = [[66, 133, 244], [155, 114, 203], [234, 67, 53], [251, 188, 4], [92, 198, 252]];
  const HORIZON_NEON_STOPS = [[86, 196, 248], [142, 108, 235], [220, 92, 224], [67, 130, 246]];
  const HORIZON_DAYLIGHT_STOPS = [[37, 99, 235], [124, 58, 237], [234, 67, 53], [217, 119, 6], [2, 132, 199]];
  const _HP_IDX = [0, 1, 2, 3, 2, 1, 4];
  function horizonPrismRgb(t, out, dark = true) {
    const stops = dark === 2 ? HORIZON_NEON_STOPS : dark === false ? HORIZON_DAYLIGHT_STOPS : HORIZON_PRISM_STOPS;
    const idx = dark && dark !== 2 ? _HP_IDX : 0;
    const n = idx ? 7 : stops.length;
    let f = (t - M.floor(t)) * n;
    const i = M.min(n - 1, M.floor(f));
    f = smooth(f - i);
    const a = stops[idx ? idx[i] : i];
    const b = stops[idx ? idx[(i + 1) % n] : (i + 1) % n];
    for (let k = 0; k < 3; k++) out[k] = a[k] + (b[k] - a[k]) * f;
    return out;
  }
  const GLOW_VERT_SHADER = `#version 300 es
void main() {
vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;
  const HORIZON_FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform highp vec2 uRes;
uniform float uDpr;
uniform highp float uTime;
uniform float uDark;
uniform float uReach;
uniform float uIntensity;
uniform float uPresence;
uniform float uPrism;
uniform float uSurge;
uniform float uSpeed;
uniform float uSpectrum;
uniform float uSemantic;
uniform vec4 uPre0;
uniform vec4 uPre1;
uniform vec4 uSpecModes;
uniform vec3 uBaseA;
uniform vec3 uBaseB;
uniform vec3 uPrismA;
uniform vec3 uPrismB;
uniform vec3 uLightA;
uniform vec3 uLightB;
uniform vec3 uSurgeLead;
uniform vec3 uChimeLead;
uniform vec3 uHotAnchor;
uniform vec3 uSemA;
uniform vec3 uSemB;
out vec4 outColor;

float hash(highp vec2 p) {
p = fract(p * vec2(123.34, 456.21));
p += dot(p, p + 45.32);
return fract(p.x * p.y);
}
float ign(highp vec2 p) {
return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}
float noise(highp vec2 p) {
highp vec2 i = floor(p);
vec2 f = fract(p);
vec2 u = f * f * (3.0 - 2.0 * f);
return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(highp vec2 p) {
float v = 0.0, a = 0.5;
for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
return v;
}
float fbm3(highp vec2 p) {
float v = 0.0625, a = 0.5;
for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
return v;
}
float halftone(highp vec2 px, highp vec2 res, float y, highp float t, float cell, float msk) {
float persp = 1.0 / (0.55 + y);
highp vec2 g = vec2((px.x - res.x * 0.5) * persp, res.y * log(0.55 + y));
g.y += 10.0 * sin(g.x * 0.007 + t * 0.42) + 3.2 * sin(g.x * 0.019 - t * 0.28) - t * 1.5;
vec2 c = fract(g / cell) - 0.5;
float dist = length(c);
float aa = clamp(fwidth(dist) * 1.15, 0.035, 0.14);
float r = 0.08 + 0.16 * msk;
return (1.0 - smoothstep(r - aa, r + aa * 0.35, dist)) * msk;
}
const float INV_FIELD_NORM = 1.1304178;
const vec3 DEEP_SPACE_BLUE = vec3(0.059, 0.090, 0.227);
const vec3 ZENITH_BLUE = vec3(0.192, 0.525, 1.000);
const vec3 SKY_BLUE = vec3(0.361, 0.776, 0.988);
const vec3 HAZE_BLUE = vec3(0.733, 0.886, 1.000);
const vec3 PRISM_COBALT = vec3(0.259, 0.522, 0.957);
const vec3 PRISM_IRIS = vec3(0.608, 0.447, 0.796);
const vec3 DAY_COBALT = vec3(0.145, 0.388, 0.922);
const vec3 DAY_IRIS = vec3(0.486, 0.227, 0.929);
const vec3 DAY_CORAL = vec3(0.918, 0.263, 0.208);
const vec3 DAY_AMBER = vec3(0.851, 0.467, 0.024);
const vec3 DAY_CERULEAN = vec3(0.008, 0.518, 0.780);
const vec3 DAY_TERRACOTTA = vec3(0.761, 0.349, 0.204);
const vec3 DAY_SIENNA = vec3(0.635, 0.247, 0.141);
const vec3 ICE_MIST = vec3(0.839, 0.933, 1.000);
const vec3 WARM_DARK_B = vec3(0.851, 0.467, 0.341);
const vec3 MONO_DARK_HI = vec3(0.847, 0.878, 0.929);
float sf(float t){return smoothstep(0.,1.,fract(t));}
vec3 blueLoop(float x){
float t=fract(x)*4.,f=sf(t);
vec3 i=mix(DEEP_SPACE_BLUE,ZENITH_BLUE,.84),c=mix(SKY_BLUE,HAZE_BLUE,.35);
return t<1.?mix(ZENITH_BLUE,i,f):t<2.?mix(i,SKY_BLUE,f):t<3.?mix(SKY_BLUE,c,f):mix(c,ZENITH_BLUE,f);
}
vec3 prismLoop(float x){
float t=fract(x)*7.,f=sf(t);
vec3 cr=vec3(.94,.4,.48),am=vec3(.95,.64,.32);
return t<1.?mix(PRISM_COBALT,PRISM_IRIS,f):t<2.?mix(PRISM_IRIS,cr,f):t<3.?mix(cr,am,f):t<4.?mix(am,cr,f):t<5.?mix(cr,PRISM_IRIS,f):t<6.?mix(PRISM_IRIS,SKY_BLUE,f):mix(SKY_BLUE,PRISM_COBALT,f);
}
vec3 neonLoop(float x){
float t=fract(x)*4.,f=sf(t);
vec3 m=vec3(.863,.361,.878);
return t<1.?mix(SKY_BLUE,PRISM_IRIS,f):t<2.?mix(PRISM_IRIS,m,f):t<3.?mix(m,PRISM_COBALT,f):mix(PRISM_COBALT,SKY_BLUE,f);
}
vec3 daylightInkLoop(float x){
float t=fract(x)*5.,f=sf(t);
return t<1.?mix(DAY_COBALT,DAY_IRIS,f):t<2.?mix(DAY_IRIS,DAY_CORAL,f):t<3.?mix(DAY_CORAL,DAY_AMBER,f):t<4.?mix(DAY_AMBER,DAY_CERULEAN,f):mix(DAY_CERULEAN,DAY_COBALT,f);
}
vec3 evalBaseDark(float ph){
return uSpecModes.x>.5?mix(uBaseA,uBaseB,.5+.5*sin(ph*6.2831853)):blueLoop(ph);
}
vec3 evalPrismDark(float ph){
if(uSpecModes.y>.5)return uSpecModes.y>1.5?neonLoop(ph):mix(uPrismA,uPrismB,.5+.5*sin(ph*6.2831853+1.1));
return prismLoop(ph);
}
vec3 evalInkLight(float ph,float washPh){
float m=uSpecModes.z;
if(m<.5)return daylightInkLoop(ph);
float w=.5+.5*sin(ph*6.2831853),sw=.5+.5*sin(washPh);
if(m<1.5)return mix(uLightA,uLightB,w);
if(m<2.5)return mix(DAY_TERRACOTTA,mix(DAY_AMBER,DAY_SIENNA,sw),.45+.45*w);
if(m<3.5)return mix(uLightA,uLightB,sw);
return mix(uLightA,uLightB,.5*(w+sw));
}
vec3 sm(vec3 a,float p){return uPre1.y>.001?mix(a,mix(uSemA,uSemB,.5+.5*sin(p*6.2831853)),uPre1.y):a;}
void main() {
highp vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
float reach = max(uReach, 0.01);
float stretch = uPre1.w;
float surgeUp = max(uSurge, 0.0);
float y = uv.y / reach;
float yCut = y - 0.25 * stretch;
if (yCut > 1.6 + 0.22 * surgeUp) { outColor = vec4(0.0); return; }
float topFeather = 1.0 - smoothstep(1.15 + 0.14 * surgeUp, 1.58 + 0.22 * surgeUp, yCut);
highp float t = uTime;
float waveA = sin(uv.x * 5.2 - t * 0.68);
float waveB = sin(uv.x * 8.6 + t * 0.46 + 1.4);
float curtain = 0.5 + 0.32 * waveA + 0.18 * waveB;
float xEdge = mix(0.35, 1.0, smoothstep(0.0, 0.3, uv.x) * (1.0 - smoothstep(0.7, 1.0, uv.x)));
float jutWave = (waveA * 0.65 + waveB * 0.35) * 0.24;
float hMin = max(y + stretch * (0.36 * (-0.2975 + jutWave) - 0.048125), 0.0);
float glowUpper = exp(-hMin * hMin * 4.0) * (0.76 + 0.42 * curtain) * xEdge;
if (glowUpper * topFeather < 0.0008 && abs(uSurge) < 0.0001) { outColor = vec4(0.0); return; }
highp vec2 px = gl_FragCoord.xy / max(uDpr, 0.5);
highp vec2 res = uRes / max(uDpr, 0.5);
highp vec2 p = (px - res * 0.5) / max(res.y, 1.0);
highp vec2 q = p + 0.09 * vec2(fbm3(p * 2.0 + vec2(t * 0.16, 0.0)), fbm3(p * 2.0 + vec2(3.1, -t * 0.13))) - 0.045;
float jut = (fbm3(vec2(px.x / 220.0 + t * 0.18, t * 0.11)) - 0.5) * 0.68 + jutWave;
float h = max(y + stretch * (0.36 * jut + 0.11 * (fbm3(vec2(px.x / 90.0 - t * 0.21, t * 0.14 + 3.0)) - 0.5)), 0.0);
float glow = exp(-h * h * 4.0) * (0.76 + 0.42 * curtain) * xEdge;
if (glow * topFeather < 0.0008 && abs(uSurge) < 0.0001) { outColor = vec4(0.0); return; }
float basePhase = px.x / max(res.x, 1.0) * 0.9 + t * 0.15 + 0.22 * fbm3(q * 1.5);
float semW = uPre1.y;
vec3 base = sm(evalBaseDark(basePhase), basePhase);
float n = fbm(q * 3.0 + t * 0.16);
float field = (1.0 - exp(-1.8 * glow * (0.75 + 0.45 * n))) * INV_FIELD_NORM;
float effPrism = uPre1.z;
float pPhase = 0.0;
if (uDark <= 0.5 || effPrism > 0.0001 || abs(uSurge) > 0.0001) {
pPhase = uv.x * 1.18 - t * 0.18 + 0.28 * fbm3(q * 2.1 + vec2(0.0, t * 0.12)) + 0.14 * y;
}
vec3 dotPrismTint = vec3(0.0);
float dotPrismMix = 0.0, dotBoost = 0.0, surgeArc = 0.0, surgeDy = 0.0, chimeWave = 0.0, chimePhase = 0.0;
if (effPrism > 0.0001 || abs(uSurge) > 0.0001) {
vec3 pCol = sm(evalPrismDark(pPhase), pPhase);
if (effPrism > 0.0001) {
float wing=smoothstep(.04,.34,field)*(1.-.18*smoothstep(.76,.99,field)),caustics=.62+.38*smoothstep(-.24,.26,jut);
base = mix(base, pCol, clamp(effPrism * 1.45, 0.0, 1.0)) * (0.86 + 0.28 * wing * caustics);
dotPrismTint=pCol;dotPrismMix=clamp(effPrism*1.25*(.45+.55*caustics),0.,.78);
}
if (uSurge > 0.0001) {
float sp = clamp(uSurge, 0.0, 1.0), xRel = (uv.x - 0.5) * 2.0, xSpan = smoothstep(0.0, 0.22, uv.x) * (1.0 - smoothstep(0.78, 1.0, uv.x)), frontY = uPre0.y - 0.15 * xRel * xRel + 0.06 * jut, dy = y - frontY, arc = (dy >= 0.0 ? exp(-dy * dy * 24.0) : exp(-dy * dy * 5.2)) * uPre0.x * xSpan;
surgeArc = arc; surgeDy = dy - sp * 0.35;
vec3 surgeLead = sm(uSurgeLead, pPhase + 0.2), surgeTrail = sm(evalPrismDark(pPhase + surgeDy * 1.3), pPhase + surgeDy * 1.3), surgeCol = mix(surgeLead, surgeTrail, 0.62);
field = clamp(field + arc * 0.52, 0.0, 1.0);
base = mix(base, surgeCol, clamp(arc * 0.78, 0.0, 0.85));
dotBoost += arc * 0.58; dotPrismTint = mix(dotPrismTint, surgeCol, clamp(arc * 0.85, 0.0, 1.0)); dotPrismMix = max(dotPrismMix, clamp(arc * 0.82, 0.0, 0.85));
} else if (uSurge < -0.0001) {
float cp = clamp(-uSurge, 0.0, 1.0), rx = abs(uv.x - 0.5), dr = (rx - uPre0.y) / 0.135, hRip = exp(-dr * dr) + 0.32 * (1.0 - cp) * exp(-rx * rx * 18.0), dsy = y - uPre0.z, vSet = exp(-dsy * dsy * 13.5) * (1.0 - smoothstep(1.05, 1.35, y)), chime = hRip * vSet * uPre0.x;
chimeWave = chime; chimePhase = uv.x * 1.5 + rx * 2.0 - cp * 0.35;
vec3 chimeLead = sm(uChimeLead, chimePhase), chimeCol = mix(mix(chimeLead, evalPrismDark(chimePhase), 0.22), chimeLead, semW);
field = clamp(field + chime * 0.46, 0.0, 1.0);
base = mix(base, chimeCol, clamp(chime * 0.82, 0.0, 0.88));
dotBoost += chime * 0.42; dotPrismTint = mix(dotPrismTint, chimeCol, clamp(chime * 0.8, 0.0, 1.0)); dotPrismMix = max(dotPrismMix, clamp(chime * 0.75, 0.0, 0.82));
}
}
float hot = 0.75 * smoothstep(0.65, 1.0, field);
field *= topFeather;
dotBoost *= topFeather;
float band = smoothstep(0.3, 0.55, field) * (1.0 - smoothstep(0.7, 0.98, field));
float dotMsk = clamp(band * 0.8 * smoothstep(0.12, 0.32, -jut) + dotBoost, 0.0, 1.0);
float dA = dotMsk > 0.001 ? halftone(px, res, uv.y, t, 7.0, dotMsk) : 0.0;
float grain=hash(px+fract(t*7.)*91.)-.5;
vec3 c,dc;float a,da;
if(uDark>.5){
vec3 fill=base*(1.+.28*hot)*mix(.92,1.24,uIntensity);
c=fill+grain*.024;dc=min(fill*1.6,1.);
if(dotPrismMix>.0001)dc=mix(dc,min(dotPrismTint*1.22+.08,1.),dotPrismMix);
float breathMod=mix(.68,1.24,clamp(uIntensity,0.,1.));
a=clamp(field*.56*breathMod*uPresence,0.,1.);
da=clamp(dA*sqrt(a)*.78,0.,1.);
}else{
float washPh = uv.x * 3.1 + t * 0.48 + 1.3 * n;
vec3 prismInk = sm(evalInkLight(pPhase, washPh), pPhase);
vec3 washBase = sm(uSpecModes.w > 0.5 ? mix(DAY_COBALT, DAY_CERULEAN, 0.5 + 0.5 * sin(washPh)) : evalInkLight(basePhase, washPh), basePhase);
float causticsL = 0.48 + 0.52 * smoothstep(-0.24, 0.26, jut);
float dichroicW = clamp((0.48 + 0.46 * effPrism) * (0.58 + 0.42 * causticsL), 0.0, 0.94);
vec3 inkRgb = mix(washBase, prismInk, dichroicW);
if (surgeArc > 0.0001) {
vec3 surgeInk = sm(mix(washBase, evalInkLight(pPhase + surgeDy * 1.3, washPh), 0.68), pPhase + surgeDy * 1.3);
inkRgb = mix(inkRgb, surgeInk, clamp(surgeArc * 0.85, 0.0, 0.90));
} else if (chimeWave > 0.0001) {
vec3 chimeInk = sm(mix(washBase, evalInkLight(chimePhase, washPh), 0.45), chimePhase);
inkRgb = mix(inkRgb, chimeInk, clamp(chimeWave * 0.86, 0.0, 0.90));
}
vec3 hotAnchor = mix(uHotAnchor, washBase * 0.88, semW);
inkRgb = mix(inkRgb, hotAnchor, hot * 0.24);
c = clamp(inkRgb + grain * 0.022, 0.0, 1.0);
dc = clamp(mix(washBase * 0.86, prismInk * 0.92, clamp(0.26 + dotPrismMix * 0.68, 0.0, 0.90)), 0.0, 1.0);
float effPres = uPre0.w;
float washGain = mix(1.02, 1.62, clamp(uIntensity, 0.0, 1.0));
a = clamp(field * 0.66 * washGain * effPres, 0.0, 0.84);
da = clamp(dA * (0.52 + 0.44 * sqrt(a)) * effPres, 0.0, 0.88);
}
float outAlpha = clamp(a + da * (1.0 - a), 0.0, 1.0);
vec3 premulRgb = clamp(c, 0.0, 1.0) * a * (1.0 - da) + clamp(dc, 0.0, 1.0) * da;
if (outAlpha > 0.0015) {
highp vec2 dp = gl_FragCoord.xy + fract(t * 3.0) * vec2(37.0, 19.0);
float tpdf = ign(dp) - ign(dp.yx + vec2(11.3, 27.1));
premulRgb += (tpdf / 255.0) * min(1.0, outAlpha * 2.5);
outAlpha = clamp(outAlpha + tpdf * (0.5 / 255.0), 0.0, 1.0);
}
outColor = clamp(vec4(premulRgb, outAlpha), 0.0, 1.0);
}`;
  const GLOW_FRAG_SHADER = HORIZON_FRAGMENT_SHADER;
  const _H_BASE_D = [
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.67485, 0.35195, 0.25195], [0.851, 0.467, 0.341]],
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.44, 0.36, 0.82], [0.608, 0.447, 0.796]],
    [1, [0.82, 0.545, 0.2], [0.949, 0.722, 0.294]],
    [1, [0.62, 0.659, 0.725], [0.847, 0.878, 0.929]],
    [0, [0, 0, 0], [0, 0, 0]],
  ];
  const _H_PRISM_D = [
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.851, 0.467, 0.341], [0.933, 0.682, 0.365]],
    [1, [0.259, 0.522, 0.957], [0.361, 0.776, 0.988]],
    [1, [0.608, 0.447, 0.796], [0.71, 0.56, 0.96]],
    [1, [0.949, 0.722, 0.294], [0.933, 0.682, 0.365]],
    [1, [0.62, 0.659, 0.725], [0.847, 0.878, 0.929]],
    [2, [0, 0, 0], [0, 0, 0]],
  ];
  const _H_LIGHT = [
    [0, [0.145, 0.388, 0.922], [0.008, 0.518, 0.78]],
    [2, [0.761, 0.349, 0.204], [0.635, 0.247, 0.141]],
    [3, [0.145, 0.388, 0.922], [0.008, 0.518, 0.78]],
    [1, [0.486, 0.227, 0.929], [0.31, 0.275, 0.898]],
    [1, [0.851, 0.467, 0.024], [0.706, 0.325, 0.035]],
    [4, [0.267, 0.318, 0.4], [0.416, 0.475, 0.569]],
    [1, [0.851, 0.467, 0.024], [0.706, 0.325, 0.035]],
  ];
  const _H_SEM_D = {
    1: [[0.949, 0.722, 0.294], [0.95985, 0.76155, 0.3591]],
    2: [[0.851, 0.345, 0.365], [0.7866, 0.301, 0.325]],
    3: [[0.314, 0.745, 0.576], [0.33186, 0.75678, 0.73256]],
  };
  const _H_SEM_L = {
    1: [[0.851, 0.467, 0.024], [0.793, 0.4102, 0.0284]],
    2: [[0.863, 0.149, 0.149], [0.77795, 0.13535, 0.13885]],
    3: [[0.02, 0.588, 0.412], [0.01496, 0.5586, 0.56656]],
  };
  const _HSL = { 0: [.361, .776, .988], 1: [.933, .682, .365], 5: [.847, .878, .929] };
  const _HCL = { 0: [.839, .933, 1], 1: _HSL[1], 5: _HSL[5] };
  const _HHA = { 0: [.19956, .36224, .92312], 1: [.635, .247, .141], 5: [.267, .318, .4] };
  const _HG3 = 'baseA,baseB,prismA,prismB,lightA,lightB,surgeLead,chimeLead,hotAnchor,semA,semB'.split(',');
  const _uCap = (k) => 'u' + k[0].toUpperCase() + k.slice(1);
  function computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode) {
    const sp = surge > 1e-4 ? M.min(1, M.max(0, surge)) : 0, cp = surge < -1e-4 ? M.min(1, M.max(0, -surge)) : 0;
    const p1m = sp > 0 ? M.pow(1 - sp, 1.45) : cp > 0 ? M.pow(1 - cp, 1.35) : 1;
    const sc = M.max(0, M.min(6, M.round(Number(spectrumCode) || 0))), semId = M.floor((Number(semanticCode) || 0) + .001);
    const bd = _H_BASE_D[sc] || _H_BASE_D[0], pd = _H_PRISM_D[sc] || _H_PRISM_D[0], ld = _H_LIGHT[sc] || _H_LIGHT[0];
    const semPair = (dark ? _H_SEM_D : _H_SEM_L)[semId < 1.5 ? 1 : semId < 2.5 ? 2 : 3];
    return {
      pre0: [sp > 0 ? M.sin(sp * M.PI) * (1 - .32 * sp) : cp > 0 ? M.sin(cp * M.PI) * (1 - .28 * cp) : 0, sp > 0 ? 1.15 * (1 - p1m) : cp > 0 ? .04 + .43 * (1 - p1m) : 0, cp > 0 ? .7 * p1m + .04 : 0, M.pow(M.max(0, M.min(1, presence)), .68)],
      pre1: [semId, semId > .5 ? M.max(0, M.min(1, 1 - (semanticCode - semId) / .98)) : 0, sc === 5 ? prism * .28 : prism, .6 * (1 + .08 * (speed - 1))],
      modes: [bd[0], pd[0], ld[0], sc === 0 ? 1 : 0],
      baseA: bd[1], baseB: bd[2], prismA: pd[1], prismB: pd[2], lightA: ld[1], lightB: ld[2],
      surgeLead: _HSL[sc] || _HSL[0], chimeLead: _HCL[sc] || _HCL[0], hotAnchor: _HHA[sc] || _HHA[0],
      semA: semPair[0], semB: semPair[1],
    };
  }
  function createBrandHorizonGLRenderer(canvas) {
    const gl = canvas?.getContext?.('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false }) || null;
    if (!gl || gl.isContextLost?.()) return null;
    let prog = null, u = {};
    const free = () => { if (prog) gl.deleteProgram(prog); prog = null; };
    function build() {
      free();
      const built = linkGlProgram(gl, GLOW_VERT_SHADER, HORIZON_FRAGMENT_SHADER, 'uRes,uDpr,uTime,uDark,uReach,uIntensity,uPresence,uPrism,uSurge,uSpeed,uSpectrum,uSemantic,uPre0,uPre1,uSpecModes'.split(',').concat(_HG3.map(_uCap)));
      prog = built.prog; u = built.u;
    }
    try { build(); } catch { try { free(); } catch {} return null; }
    const u1 = (loc, v) => { if (loc) gl.uniform1f(loc, v); };
    const u3 = (loc, v) => { if (loc && typeof gl.uniform3f === 'function') gl.uniform3f(loc, v[0], v[1], v[2]); };
    const u4 = (loc, v) => { if (loc && typeof gl.uniform4f === 'function') gl.uniform4f(loc, v[0], v[1], v[2], v[3]); };
    return {
      mode: 'webgl2', build, isContextLost: () => Boolean(gl.isContextLost?.()),
      clear() { if (!prog || gl.isContextLost?.()) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0) {
        if (!prog || gl.isContextLost?.()) return;
        const hu = computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode);
        gl.viewport(0, 0, w, h); gl.useProgram(prog);
        gl.uniform2f(u.uRes, w, h); u1(u.uDpr, dpr); u1(u.uTime, timeSec);
        u1(u.uDark, dark ? 1 : 0); u1(u.uReach, reach); u1(u.uIntensity, intensity);
        u1(u.uPresence, presence); u1(u.uPrism, prism); u1(u.uSurge, surge);
        u1(u.uSpeed, speed); u1(u.uSpectrum, spectrumCode); u1(u.uSemantic, semanticCode);
        u4(u.uPre0, hu.pre0); u4(u.uPre1, hu.pre1); u4(u.uSpecModes, hu.modes);
        for (const k of _HG3) u3(u[_uCap(k)], hu[k]);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose(keep) { free(); if (!keep) try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {} },
    };
  }
  function sampleHorizonTone2D(spectrumCode, semanticCode, dark, phase, out) {
    const w = 0.5 + 0.5 * M.sin(phase * TAU);
    const s = (r, g, b) => { out[0] = r; out[1] = g; out[2] = b; return out; };
    if (semanticCode === 1) return dark ? s(242 + 8 * w, 184 + 28 * w, 75 + 47 * w) : s(217 - 37 * w, 119 - 36 * w, 6 + 3 * w);
    if (semanticCode === 2) return dark ? s(217 - 41 * w, 88 - 28 * w, 93 - 25 * w) : s(220 - 62 * w, 38 - 10 * w, 38 - 8 * w);
    if (semanticCode >= 3) return dark ? s(80 + 12 * w, 190 + 8 * w, 147 + 105 * w) : s(5 - 3 * w, 150 - 18 * w, 105 + 94 * w);
    if (spectrumCode === 6) return horizonPrismRgb(phase, out, 2);
    if (spectrumCode === 5) return dark ? s(158 + 58 * w, 168 + 56 * w, 185 + 52 * w) : s(68 + 38 * w, 81 + 40 * w, 102 + 43 * w);
    if (spectrumCode === 4) return dark ? s(209 + 33 * w, 139 + 45 * w, 51 + 24 * w) : s(217 - 37 * w, 119 - 36 * w, 6 + 3 * w);
    if (spectrumCode === 3) return dark ? s(112 + 69 * w, 92 + 51 * w, 209 + 36 * w) : s(124 - 45 * w, 58 + 12 * w, 237 - 8 * w);
    if (spectrumCode === 2) return dark ? s(49 + 43 * w, 134 + 64 * w, 255 - 3 * w) : s(37 - 35 * w, 99 + 33 * w, 235 - 36 * w);
    if (spectrumCode === 1) return dark ? s(168 + 64 * w, 86 + 72 * w, 58 + 35 * w) : s(194 - 28 * w, 89 + 16 * w, 52 - 22 * w);
    return horizonPrismRgb(phase, out, dark);
  }
  function createBrandHorizon2DRenderer(canvas) {
    const ctx = canvas?.getContext?.('2d') || null;
    if (!ctx) return null;
    let image = null, pixels = null;
    const prismRgb = [0, 0, 0], surgeRgb = [0, 0, 0], toneRgb = [0, 0, 0];
    const ensureImage = (w, h) => { if (!image || image.width !== w || image.height !== h) { image = ctx.createImageData(w, h); pixels = new Uint32Array(image.data.buffer); } };
    return {
      mode: '2d', build() {},
      clear() {
        if (typeof ctx.clearRect === 'function') ctx.clearRect(0, 0, canvas.width || 0, canvas.height || 0);
        else if (canvas.width > 0 && canvas.height > 0) { ensureImage(canvas.width, canvas.height); pixels.fill(0); ctx.putImageData(image, 0, 0); }
      },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0) {
        if (!w || !h) return;
        ensureImage(w, h); pixels.fill(0);
        const { max, min, sin, exp, pow, round, abs, floor, sqrt, log } = M;
        const cl01 = (v) => max(0, min(1, v)), cl255 = (v) => round(min(255, max(0, v))) & 255;
        const sTone = (dk, ph, out) => sampleHorizonTone2D(spectrumCode, semanticCode, dk, ph, out);
        const rEff = max(0.01, reach), stretchScale = 1 + 0.08 * (speed - 1), surgeUp = max(0, surge);
        const effPrism = spectrumCode === 5 ? prism * 0.28 : prism, hasPrism = effPrism > 0.0001, hasSurge = abs(surge) > 0.0001, customMode = spectrumCode > 0 || semanticCode > 0;
        const dprS = max(0.5, dpr), cssW = w / dprS, cssH = h / dprS, step = max(1, round(dpr));
        const effPresL = dark ? presence : pow(cl01(presence), 0.68), washGainL = dark ? 1 : (1.02 + 0.6 * cl01(intensity)), darkBreathMod = dark ? (0.68 + 0.56 * cl01(intensity)) : 1;
        const sp0 = surge > 0.0001 ? min(1, surge) : 0, cp0 = surge < -0.0001 ? min(1, -surge) : 0;
        const sEnv = sp0 ? sin(sp0 * M.PI) * (1 - 0.32 * sp0) : 0, fY0 = sp0 ? 1.15 * (1 - pow(1 - sp0, 1.45)) : 0;
        const cEnv = cp0 ? sin(cp0 * M.PI) * (1 - 0.28 * cp0) : 0, p1c = cp0 ? pow(1 - cp0, 1.35) : 1, rR0 = 0.04 + 0.43 * (1 - p1c), sY0 = 0.7 * p1c + 0.04;
        for (let py = 0; py < h; py += step) {
          const uvY = 1 - py / h, yNorm = uvY / rEff;
          if (yNorm > 1.48 + 0.25 * surgeUp) continue;
          const persp = 1 / (0.55 + uvY), gyBase = cssH * log(0.55 + uvY);
          for (let px = 0; px < w; px += step) {
            const uvX = px / w, cssX = px / dprS, waveA = sin(uvX * 5.2 - timeSec * 0.68), waveB = sin(uvX * 8.6 + timeSec * 0.46 + 1.4);
            const curtain = 0.5 + 0.32 * waveA + 0.18 * waveB, jut = (valueNoise(cssX / 220 + timeSec * 0.18, timeSec * 0.11) - 0.5) * 0.68 + (waveA * 0.65 + waveB * 0.35) * 0.24;
            const hJut = max(0, yNorm + 0.25 * stretchScale * jut), edgeFade = uvX < 0.3 ? 0.35 + 0.65 * smooth(uvX / 0.3) : uvX > 0.7 ? 0.35 + 0.65 * smooth((1 - uvX) / 0.3) : 1;
            const gVal = exp(-hJut * hJut * 4) * (0.76 + 0.42 * curtain) * edgeFade;
            let field = dark ? min(1, gVal * 1.12 * darkBreathMod * presence) : min(1, gVal * 1.12);
            if (!hasSurge && (dark ? field < 0.008 : field * effPresL < 0.008)) continue;
            const mixSky = 0.5 + 0.5 * sin(uvX * 3.2 + timeSec * 0.48), pPhase = uvX * 1.18 - timeSec * 0.18 + 0.28 * valueNoise(uvX * 3.1 + 1.7, yNorm * 1.6 - timeSec * 0.12) + 0.14 * yNorm;
            let baseR, baseG, baseB, dotR = 0, dotG = 0, dotB = 0;
            if (dark) {
              if (customMode) { sTone(true, uvX * 0.8 + timeSec * 0.12, toneRgb); baseR = toneRgb[0]; baseG = toneRgb[1]; baseB = toneRgb[2]; }
              else { baseR = 49 + 43 * mixSky; baseG = 134 + 64 * mixSky; baseB = 255 - 3 * mixSky; }
            } else {
              if (customMode) { sTone(false, pPhase, prismRgb); sTone(false, uvX * 0.5 + timeSec * 0.08, toneRgb); }
              else { horizonPrismRgb(pPhase, prismRgb, false); toneRgb[0] = 37 - 35 * mixSky; toneRgb[1] = 99 + 33 * mixSky; toneRgb[2] = 235 - 36 * mixSky; }
              const causticsL = 0.48 + 0.52 * smooth((jut + 0.24) / 0.5), ep2 = customMode ? effPrism : prism, dW = min(0.94, (0.48 + 0.46 * ep2) * (0.58 + 0.42 * causticsL));
              baseR = toneRgb[0] + (prismRgb[0] - toneRgb[0]) * dW; baseG = toneRgb[1] + (prismRgb[1] - toneRgb[1]) * dW; baseB = toneRgb[2] + (prismRgb[2] - toneRgb[2]) * dW;
              const dm = min(0.9, 0.26 + ep2 * 0.64);
              dotR = (customMode ? toneRgb[0] * 0.86 : 32) * (1 - dm) + prismRgb[0] * 0.92 * dm;
              dotG = (customMode ? toneRgb[1] * 0.86 : 85) * (1 - dm) + prismRgb[1] * 0.92 * dm;
              dotB = (customMode ? toneRgb[2] * 0.86 : 202) * (1 - dm) + prismRgb[2] * 0.92 * dm;
            }
            let dotBoost = 0;
            if (hasPrism || hasSurge) {
              if (dark && hasPrism) {
                sTone(true, pPhase + 0.18, prismRgb);
                const wP = min(0.92, (0.35 + 0.65 * effPrism) * smooth((field - 0.04) / 0.32) * (1 - 0.18 * smooth((field - 0.72) / 0.27)) * (0.62 + 0.38 * smooth((jut + 0.24) / 0.5)));
                baseR += (prismRgb[0] - baseR) * wP; baseG += (prismRgb[1] - baseG) * wP; baseB += (prismRgb[2] - baseB) * wP;
              }
              if (sp0) {
                const xRel = (uvX - 0.5) * 2, xSpan = smooth(uvX / 0.22) * (1 - smooth((uvX - 0.78) / 0.22)), dy = yNorm - (fY0 - 0.15 * xRel * xRel + 0.06 * jut);
                const arc = (dy >= 0 ? exp(-dy * dy * 24) : exp(-dy * dy * 5.2)) * sEnv * xSpan;
                field = min(1, field + arc * 0.52 * (dark ? presence : 1));
                sTone(dark, pPhase + dy * 1.3 - sp0 * 0.35, surgeRgb);
                const wA = min(0.88, arc * 0.82);
                baseR += ((customMode ? surgeRgb[0] : dark ? 92 : 37) * 0.34 + surgeRgb[0] * 0.66 - baseR) * wA;
                baseG += ((customMode ? surgeRgb[1] : dark ? 198 : 99) * 0.34 + surgeRgb[1] * 0.66 - baseG) * wA;
                baseB += ((customMode ? surgeRgb[2] : dark ? 252 : 235) * 0.34 + surgeRgb[2] * 0.66 - baseB) * wA;
                dotBoost += arc * 0.58 * (dark ? presence : 1);
              } else if (cp0) {
                const rx = abs(uvX - 0.5), dr = (rx - rR0) / 0.135, dsy = yNorm - sY0;
                const chime = (exp(-dr * dr) + 0.32 * (1 - cp0) * expClamp(rx * rx * 18)) * exp(-dsy * dsy * 13.5) * (1 - smooth((yNorm - 1.05) / 0.3)) * cEnv;
                field = min(1, field + chime * 0.46 * (dark ? presence : 1));
                sTone(dark, uvX * 1.5 + rx * 2 - cp0 * 0.35, surgeRgb);
                const wC = min(0.88, chime * 0.84);
                baseR += ((customMode ? surgeRgb[0] : dark ? 214 * 0.78 + surgeRgb[0] * 0.22 : 2 * 0.55 + surgeRgb[0] * 0.45) - baseR) * wC;
                baseG += ((customMode ? surgeRgb[1] : dark ? 238 * 0.78 + surgeRgb[1] * 0.22 : 132 * 0.55 + surgeRgb[1] * 0.45) - baseG) * wC;
                baseB += ((customMode ? surgeRgb[2] : dark ? 255 * 0.78 + surgeRgb[2] * 0.22 : 199 * 0.55 + surgeRgb[2] * 0.45) - baseB) * wC;
                dotBoost += chime * 0.42 * (dark ? presence : 1);
              }
            }
            if (dark ? field < 0.008 : field * effPresL < 0.008) continue;
            const gx = (cssX - cssW * 0.5) * persp, gy = gyBase + 10 * sin(gx * 0.007 + timeSec * 0.42) - timeSec * 1.4;
            const cX = gx / 7 - floor(gx / 7) - 0.5, cY = gy / 7 - floor(gy / 7) - 0.5, dist = sqrt(cX * cX + cY * cY);
            const band = min(1, smooth((field - 0.25) / 0.25) * (1 - smooth((field - 0.72) / 0.26)) + dotBoost);
            let fillA, dotA, R, G, B;
            if (dark) {
              dotA = dist < 0.26 ? (1 - smooth((dist - 0.12) / 0.14)) * band * 0.65 : 0; fillA = field * 0.48;
              const dL = spectrumCode === 5 ? 36 : 56;
              R = cl255(baseR + dotA * (spectrumCode === 5 ? 36 : 72)); G = cl255(baseG + dotA * dL); B = cl255(baseB + dotA * (spectrumCode === 5 ? 38 : 24));
            } else {
              fillA = min(0.84, field * 0.66 * washGainL * effPresL);
              dotA = dist < 0.24 ? min(0.88, (1 - smooth((dist - 0.14) / 0.1)) * band * (0.52 + 0.44 * sqrt(fillA)) * effPresL) : 0;
              const hL = 0.24 * smooth((field - 0.65) / 0.35), compA = fillA + dotA * (1 - fillA);
              if (compA <= 0.002) continue;
              const wF = (fillA * (1 - dotA)) / compA, wD = dotA / compA;
              R = cl255((baseR * (1 - hL) + (customMode ? baseR * 0.85 : 46) * hL) * wF + dotR * wD);
              G = cl255((baseG * (1 - hL) + (customMode ? baseG * 0.85 : 92) * hL) * wF + dotG * wD);
              B = cl255((baseB * (1 - hL) + (customMode ? baseB * 0.85 : 235) * hL) * wF + dotB * wD);
            }
            const A = round(cl01(fillA + dotA * (1 - fillA)) * 255) & 255;
            if (A === 0) continue;
            const packed = LITTLE_ENDIAN ? ((A << 24) | (B << 16) | (G << 8) | R) >>> 0 : ((R << 24) | (G << 16) | (B << 8) | A) >>> 0;
            for (let sy = 0; sy < step && py + sy < h; sy++) for (let sx = 0, ro = (py + sy) * w + px; sx < step && px + sx < w; sx++) pixels[ro + sx] = packed;
          }
        }
        ctx.putImageData(image, 0, 0);
      },
      dispose() {},
    };
  }
  const expClamp = (v) => (v > 40 ? 0 : M.exp(-v));
  function parseAmbientScale(raw) {
    if (raw === null || raw === undefined || raw === '') return 1;
    const n = Number(raw);
    return !Number.isFinite(n) ? 1 : n <= 0 ? 0 : M.max(0, M.min(1, n > 1 ? n / 100 : n));
  }

  function mountBrandHorizonGlow(canvas, opts = {}) {
    if (!canvas) {
      return {
        mode: 'none', resize() {}, invalidate() {}, clear() {}, draw() {}, dispose() {},
        setAuraParams: () => ({ ...DEFAULT_HORIZON_AURA }), getAuraParams: () => ({ ...DEFAULT_HORIZON_AURA }),
        getExtendedState: () => ({ ...DEFAULT_HORIZON_AURA, spectrum: 'default', semantic: 'none', ambientIntensity: 1, sleeping: true }),
        drawStaticSnapshot: () => false, isSleeping: () => true, isContextLost: () => false,
      };
    }
    const extRen = opts.externalRenderer || null;
    const ren = pickRen(canvas, opts, () => createBrandHorizonGLRenderer(canvas), () => createBrandHorizon2DRenderer(canvas));
    let cssW = M.max(0, Number(opts.width ?? canvas.clientWidth ?? 0)), cssH = M.max(0, Number(opts.height ?? canvas.clientHeight ?? 0));
    const maxDpr = extRen ? 2 : 1.75;
    let dpr = M.max(0.5, M.min(maxDpr, Number(opts.dpr || 1)));
    const bAura = {
      reach: clampFinite(opts.reach, DEFAULT_HORIZON_AURA.reach, 0.05, 1),
      prism: clampFinite(opts.prism, DEFAULT_HORIZON_AURA.prism, 0, 1),
      surge: clampFinite(opts.surge, DEFAULT_HORIZON_AURA.surge, -1, 1),
      speed: clampFinite(opts.speed, DEFAULT_HORIZON_AURA.speed, 0, 3),
    };
    const aAura = { ...bAura };
    let bSpec = opts.spectrum !== undefined ? String(opts.spectrum) : (opts.accent !== undefined ? String(opts.accent) : null);
    let bSem = opts.semantic !== undefined ? String(opts.semantic) : 'none', bAmb = clampFinite(opts.ambientIntensity, 1, 0, 1);
    let aSpec = bSpec || 'default', aSem = bSem, aAmb = bAmb;
    let hasCust = Boolean(extRen) || opts.reach !== undefined || opts.prism !== undefined || opts.surge !== undefined || opts.speed !== undefined;
    let startMs = null, lastClk = null, lastRaw = null, flowSec = 0, lastDraw = -Infinity;
    let lDark = null, lStr = -1, lReach = -1, lPrism = -1, lSurge = -9, lSpeed = -1;
    let lSpec = -1, lSem = -1, semMix = 0, holdSem = 0, clrZ = false, stale = true, slp = false;
    const onCL = (e) => { e?.preventDefault?.(); try { opts?.onContextLost?.(e); } catch {} };
    const onCR = () => { try { ren?.build?.(); } catch {} stale = true; };
    if (!extRen && canvas.addEventListener) { canvas.addEventListener('webglcontextlost', onCL); canvas.addEventListener('webglcontextrestored', onCR); }
    function syncSize(w, h, ndIn) {
      const nw = M.max(0, M.round(Number(w || 0))), nh = M.max(0, M.round(Number(h || 0)));
      const nd = M.max(0.5, M.min(maxDpr, Number(ndIn || dpr || 1)));
      if (extRen) {
        if (extRen.resize(nw, nh, nd)) { cssW = nw; cssH = nh; dpr = nd; clrZ = false; stale = true; }
        return;
      }
      const pw = M.max(1, M.round(nw * nd)), ph = M.max(1, M.round(nh * nd));
      if (nw !== cssW || nh !== cssH || nd !== dpr || canvas.width !== pw || canvas.height !== ph) {
        cssW = nw; cssH = nh; dpr = nd;
        if (nw > 0 && nh > 0) { canvas.width = pw; canvas.height = ph; }
        clrZ = false; stale = true;
      }
    }
    if (!extRen && cssW > 0 && cssH > 0 && (!canvas.width || !canvas.height)) syncSize(cssW, cssH, dpr);
    function setAuraParams(ex) {
      if (!ex || typeof ex !== 'object') {
        Object.assign(bAura, DEFAULT_HORIZON_AURA);
        bSpec = null; bSem = aSem = 'none'; bAmb = aAmb = 1; aSpec = 'default'; hasCust = Boolean(extRen);
      } else {
        if (ex.reach !== undefined) bAura.reach = clampFinite(ex.reach, bAura.reach, 0.05, 1);
        if (ex.prism !== undefined) bAura.prism = clampFinite(ex.prism, bAura.prism, 0, 1);
        if (ex.surge !== undefined) bAura.surge = clampFinite(ex.surge, bAura.surge, -1, 1);
        if (ex.speed !== undefined) bAura.speed = clampFinite(ex.speed, bAura.speed, 0, 3);
        if (ex.spectrum !== undefined || ex.accent !== undefined) bSpec = aSpec = String(ex.spectrum ?? ex.accent);
        if (ex.semantic !== undefined) bSem = aSem = String(ex.semantic);
        if (ex.ambientIntensity !== undefined) bAmb = aAmb = clampFinite(ex.ambientIntensity, bAmb, 0, 1);
        hasCust = true;
      }
      Object.assign(aAura, bAura); stale = true;
      return { ...aAura };
    }
    const clearCv = () => { ren?.clear?.(); clrZ = true; slp = true; };
    function renderIn(nowIn, arg1 = {}, sArg, exArg, fStatic = false) {
      if (!ren) return false;
      if (extRen) { if (!extRen.canDraw()) return false; }
      else if (canvas.width <= 0 || canvas.height <= 0 || isCanvasDocHidden(canvas)) return false;
      if (fStatic && nowIn && typeof nowIn === 'object') { exArg = sArg; sArg = arg1; arg1 = nowIn; nowIn = 0; }
      const isObj = typeof arg1 === 'object' && arg1 !== null;
      let still = fStatic, dark = true, rawS = 1, ex = null;
      if (isObj) {
        still = fStatic || Boolean(arg1.still || arg1.staticSnapshot);
        dark = arg1.dark !== false; rawS = arg1.strength ?? arg1.prismStrength ?? 1;
        const nest = sArg && typeof sArg === 'object' ? sArg : (arg1.extra && typeof arg1.extra === 'object' ? arg1.extra : null);
        if (nest || arg1.reach !== undefined || arg1.prism !== undefined || arg1.surge !== undefined || arg1.speed !== undefined || arg1.spectrum !== undefined || arg1.accent !== undefined || arg1.semantic !== undefined || arg1.ambientIntensity !== undefined || arg1.continuous !== undefined) {
          ex = nest ? { ...arg1, ...nest } : arg1;
        }
      } else {
        dark = arg1 !== false; rawS = sArg ?? 1; ex = exArg && typeof exArg === 'object' ? exArg : null;
        still = fStatic || Boolean(ex && (ex.still || ex.staticSnapshot));
      }
      const amb = ex && ex.ambientIntensity !== undefined ? clampFinite(ex.ambientIntensity, bAmb, 0, 1) : bAmb;
      aAmb = amb;
      const str = clampFinite(rawS, 1, 0, 1) * amb;
      if (amb <= 0 || (fStatic && str <= 0)) { if (!clrZ) clearCv(); else slp = true; return false; }
      const reach = ex?.reach !== undefined ? clampFinite(ex.reach, bAura.reach, 0.05, 1) : bAura.reach;
      const prism = ex?.prism !== undefined ? clampFinite(ex.prism, bAura.prism, 0, 1) : bAura.prism;
      const surge = ex?.surge !== undefined ? clampFinite(ex.surge, bAura.surge, -1, 1) : bAura.surge;
      const speed = ex?.speed !== undefined ? clampFinite(ex.speed, bAura.speed, 0, 3) : bAura.speed;
      const rawSp = ex && (ex.spectrum !== undefined || ex.accent !== undefined) ? (ex.spectrum ?? ex.accent) : bSpec;
      const specC = rawSp != null ? resolveHorizonSpectrumCode(rawSp) : detectHostSpectrumCode(canvas, dark);
      const rawSem = ex?.semantic !== undefined ? ex.semantic : bSem, semC = resolveHorizonSemanticCode(rawSem);
      aAura.reach = reach; aAura.prism = prism; aAura.surge = surge; aAura.speed = speed;
      aSpec = rawSp || (specC === 1 ? 'warm' : 'default'); aSem = String(rawSem || 'none');

      const rawNow = Number(nowIn || 0);
      const inSec = !extRen && (Boolean(ex?.timeUnit === 'sec') || (!isObj && lastRaw !== null && rawNow > 0 && rawNow < 1e4 && M.abs(rawNow - lastRaw) > 0 && M.abs(rawNow - lastRaw) < 0.5));
      lastRaw = rawNow;
      const nowMs = inSec ? rawNow * 1000 : rawNow;
      if (startMs === null) startMs = nowMs;
      const ext = Boolean(ex) || hasCust, realSec = still ? 0 : M.max(0, (nowMs - startMs) / 1000);
      const ramp = still || fStatic || ext ? 1 : -(M.cos(M.PI * M.min(1, M.max(0, realSec / 1.4))) - 1) * 0.5;
      const baseP = M.max(0.22, ramp);
      const dirty = fStatic || dark !== lDark || specC !== lSpec || semC !== lSem || M.abs((semC > 0 ? 1 : 0) - semMix) > 0.005 || M.abs(str - lStr) >= 0.005 || M.abs(reach - lReach) >= 0.002 || M.abs(prism - lPrism) >= 0.002 || M.abs(surge - lSurge) >= 0.001 || M.abs(speed - lSpeed) >= 0.005;
      const gap = ren.mode === 'webgl2' || extRen ? 0 : ext ? 14 : baseP < 1 ? 33 : 42;
      if (!extRen && !stale && !dirty && (still || (gap > 0 && M.abs(nowMs - lastDraw) < gap))) { if (fStatic) slp = true; return false; }
      let dt = 0;
      if (fStatic) { if (flowSec === 0) flowSec = 2.4; lastClk = nowMs; slp = true; }
      else if (still) { lastClk = nowMs; slp = true; }
      else {
        slp = false;
        if (lastClk === null || nowMs < lastClk) { if (lastClk === null && !extRen) flowSec = M.min(2.4, realSec * speed); lastClk = nowMs; }
        else { dt = M.min(0.35, M.max(0, (nowMs - lastClk) / 1000)); lastClk = nowMs; flowSec += dt * speed; }
      }
      if (semC > 0) holdSem = semC;
      if (fStatic || still) semMix = semC > 0 ? 1 : 0;
      else { const tgt = semC > 0 ? 1 : 0; semMix += (tgt - semMix) * M.min(1, M.max(0.04, dt / 0.45)); if (M.abs(tgt - semMix) < 0.01) semMix = tgt; }
      const effSem = holdSem > 0 && semMix > 0.005 ? holdSem + (1 - semMix) * 0.98 : 0;
      const breath = fStatic ? 0.64 : still ? 0.58 : 0.46 + 0.24 * M.sin(flowSec * 1.15) + 0.06 * M.sin(flowSec * 2.05 + 0.9);
      const inten = !ext && str >= 0.999 ? breath * (0.2 + 0.8 * str) : breath * (0.55 + 0.45 * str);
      const pres = baseP * (str <= 0 ? 0 : str >= 0.999 ? 1 : M.pow(str, 0.78));
      ren.draw(canvas.width || 0, canvas.height || 0, dpr, 12 + flowSec, dark, inten, pres, reach, prism, surge, speed, specC, effSem, { still: Boolean(still), continuous: Boolean(ex?.continuous) });
      clrZ = stale = false;
      lastDraw = nowMs; lDark = dark; lStr = str; lReach = reach; lPrism = prism; lSurge = surge; lSpeed = speed; lSpec = specC; lSem = semC;
      return true;
    }
    return {
      mode: ren ? ren.mode : 'none', isContextLost: () => Boolean(ren?.isContextLost?.()),
      getBufferSize: () => (ren?.getBufferSize ? ren.getBufferSize() : { width: canvas.width || 0, height: canvas.height || 0, dpr }),
      releaseBackingStore() { stale = true; slp = true; ren?.releaseBackingStore?.(); },
      resize: syncSize, invalidate() { stale = true; }, clear: clearCv, setAuraParams,
      getAuraParams: () => ({ ...aAura }),
      getExtendedState: () => ({ ...aAura, spectrum: aSpec, semantic: aSem, ambientIntensity: aAmb, sleeping: slp || Boolean(ren?.isSleeping?.()) }),
      isSleeping: () => slp || Boolean(ren?.isSleeping?.()),
      draw: (n, a = {}, s, e) => renderIn(n, a, s, e, false),
      drawStaticSnapshot: (n, a = {}, s, e) => { stale = true; return renderIn(n, a, s, e, true); },
      dispose(keep) {
        slp = true;
        if (!extRen && canvas.removeEventListener) { canvas.removeEventListener('webglcontextlost', onCL); canvas.removeEventListener('webglcontextrestored', onCR); }
        ren?.dispose(keep);
      },
    };
  }
  const WORKER_SHADERS = Object.freeze({ glowVs: GLOW_VERT_SHADER, glowFs: HORIZON_FRAGMENT_SHADER, fieldVs: VERTEX_SHADER, fieldFs: FRAGMENT_SHADER });
  return {
    RIPPLE, SPECTRUM, SPECTRUM_LIGHT, HORIZON_SPECTRUM, HORIZON_PRISM_STOPS, HORIZON_DAYLIGHT_STOPS,
    HORIZON_SPECTRUM_MODES, HORIZON_SEMANTIC_MODES, HORIZON_FRAGMENT_SHADER, GLOW_VERT_SHADER, GLOW_FRAG_SHADER,
    VERTEX_SHADER, FRAGMENT_SHADER, WORKER_SHADERS, getGlyphSpectrumStops, computeHorizonUniforms, packFieldDrawParams, detectHostSpectrumCode,
    DEFAULT_HORIZON_AURA, GLYPHS, hash, valueNoise, fractalNoise, glyphIndex, cloudClear, patchClear,
    spectrumRgb, horizonPrismRgb, resolveHorizonSpectrumCode, resolveHorizonSemanticCode, resolveHorizonDpr,
    computeNebulaLobes, createWaveField, parseCssColorToRgb, parseAmbientScale, createGlyphField, mountBrandHorizonGlow,
  };
});

    })(__vendor);

    /* ── 3. Vendor: RMvdesi/obsidian-prism/dual-mascot-rig.js (GPL-3.0) ── */
    (function (globalThis) {
      const module = undefined;
      const exports = undefined;
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.__agDualMascotRig = api;
    root.__agPrismMascotArt = api.mascotArt;
    if (typeof window !== 'undefined' && window && window !== root) {
      window.__agPrismMascotArt = api.mascotArt;
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  /**
   * 双宠像素骨架与物理引擎（Aligned to Official Claude Clawd Pixel Grammar）
   * - 主宠栅格 PX = 3 (每格 3 CSS px), 离散动画节拍 TICK = 100ms
   * - 主体与腿爪耳尾零黑描边、零眼高光噪点、纯方块几何、暗部色 's'、1x2 竖瞳 'o'
   * - 动作道具采用同色系柔和中间调渲染
   */
  const PX = 3;
  const TICK = 100;
  const { max, min, round, abs, floor, random, sin, cos, PI } = Math;
  const clamp = (v, lo, hi) => max(lo, min(hi, v));
  const isFin = Number.isFinite;
  const isFn = (v) => typeof v === 'function';
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const nowMs = () => performance.now();

  const OFFICIAL_OPEN_REF = [
    '..############..',
    '..############..',
    '..##o######o##..',
    '..##o######o##..',
    '..############..',
    '################',
    '################',
    '..############..',
    '...#.#....#.#...',
    '...#.#....#.#...',
  ];

  const decodePal = (s, base) => {
    const o = base ? { ...base } : {};
    for (const p of s.split(';')) o[p[0]] = p[1] === 'r' ? p.slice(1) : '#' + p.slice(1);
    return o;
  };
  const SHARED_PROP_PALETTE = decodePal(
    'k9c958c;wfbf8f1;cecdfc6;ga8a194;B5b8fb9;bcfe3ee;rcc4f45;ye8b64a;hrgba(20, 20, 19, 0.20);d9a8e80;D6f8ca6;pef9aa6;n8b5e3c;l6a6158;e78716a;F9e3324;fc9642a;Ye0a23c;Vfff1dc;mrgba(120, 112, 104, 0.55);G7dff9b;trgba(125, 255, 155, 0.38);Nff6bd6;urgba(255, 107, 214, 0.38);Weffff3;Z232120;z756f69;A3d8bff;Ed6e8ff;C2753a8;irgba(80, 150, 255, 0.78);Irgba(80, 150, 255, 0.32);Lff3b30;Hffd6d2;xb3312a;jrgba(255, 80, 60, 0.78);Jrgba(255, 80, 60, 0.32);Pd87e64;Mded6cc;Rff3b4f;ac6d9f7;v788eac;K9b72f2;S3f7f5c'
  );
  const PALETTES = {};
  for (const row of (
    'clawd:1:#d97757;sbf684c;o141413;Od97757;qe8a88e;Qf1cbbb|' +
    'cat:1:#947fd6;s735eb5;o141413;ka89fc4;B6a8fd6;O947fd6;qb6a7e6;Qd9cff6|' +
    'dragon:1:#d7dfef;s95a1c2;o1e1936;Oc6cce6;qbfbde6;Qe2e1f7;Uedf1fc;Ta3a5d6;X818ab2|' +
    'whale:1:#4e6fff;s3450cf;o141413;O4e6fff;q86a2ff;Qc7d6ff;Ue5f0ff;Ta8cbff;X38bdf8|' +
    'cowboy:0:#d97757;sbf684c;o141413;H8b5e3c;Ra6744e;hrgba(20, 20, 19, 0.18)|' +
    'shades:0:#e0896b;sc16f53;o141413;G141413;g6d778a;wffffff;hrgba(20, 20, 19, 0.18)|' +
    'wizard:0:#8a74cf;s6a56aa;o141413;M5c4b9e;ye8b64a;bcfe3ee;hrgba(20, 20, 19, 0.18)'
  ).split('|')) {
    const [name, sh, spec] = row.split(':');
    PALETTES[name] = decodePal(spec, sh === '1' ? SHARED_PROP_PALETTE : null);
  }

  const RIM_PALS = Object.fromEntries(
    'default:164,208,255;155,114,203;37,99,235;124,58,237|warm:255,220,176;240,163,126;194,89,52;217,119,6|cobalt:148,228,255;66,133,244;29,78,216;2,132,199|iris:221,214,254;165,138,248;91,33,182;139,92,246|amber:253,230,138;242,184,75;180,83,9;245,158,11|mono:236,242,248;148,163,184;51,65,85;100,116,139'
      .split('|').map((s) => { const [k, v] = s.split(':'); return [k, v.split(';')]; })
  );
  const HABITAT_LIGHT_STYLE_ID = 'ag-prism-habitat-light-css';
  const HABITAT_MODES = Object.freeze('lamp,lantern,candle,campfire,crystal,starjar,cactus,hourglass,coffee,books,vinyl'.split(','));
  const HABITAT_LIGHT_KIND = Object.freeze({ lamp: 'warm', lantern: 'warm', candle: 'warm', campfire: 'warm', crystal: 'prism', starjar: 'prism' });
  const HABITAT_POOLS = Object.freeze({
    night: HABITAT_MODES.slice(0, 6),
    morning: ['coffee', 'cactus', 'books'],
    afternoon: ['cactus', 'coffee', 'books', 'vinyl', 'crystal'],
    evening: ['lantern', 'lamp', 'starjar', 'candle', 'vinyl'],
  });
  const resolveHabitatModeForTime = (nowMsVal = Date.now(), seed = 0, scheduleUntil = 0) => {
    const t = isFin(nowMsVal) ? nowMsVal : Date.now();
    if (t < scheduleUntil) return 'hourglass';
    const h = new Date(t).getHours();
    const pool = h >= 21 || h < 6 ? HABITAT_POOLS.night : h < 11 ? HABITAT_POOLS.morning : h < 17 ? HABITAT_POOLS.afternoon : HABITAT_POOLS.evening;
    return pool[abs(floor(t / 864e5) * 7 + h + floor(Number(seed) || 0)) % pool.length];
  };
  const HABITAT_LIGHT_CSS = (() => {
    const H = '.ag-v2-habitat-prop', L = H + '[data-habitat-light]', W = H + '[data-habitat-light="warm"]', P = H + '[data-habitat-light="prism"]';
    const LT = 'html[data-ag-cs-theme="light"]', Z = 'html:is([data-ag-cs-perf-mode="performance"],[data-ag-cs-perf-mode="eco"],[data-ag-cs-motion="off"],[data-ag-cs-win-blur="1"],[data-ag-pp-open="1"])';
    const cv = (k, o = 0) => '--ag-prism-hc0:' + RIM_PALS[k][o] + ';--ag-prism-hc1:' + RIM_PALS[k][o + 1];
    const rg = (c, a) => 'rgba(var(--ag-prism-hc' + c + '),' + (a === 0 ? '0' : 'var(--ag-prism-' + a + ')') + ')';
    return (
      H + '{position:absolute;overflow:visible;pointer-events:none!important}' +
      L + '{--ag-prism-ha0:.32;--ag-prism-ha1:.15;--ag-prism-ha2:.048;--ag-prism-ga0:.26;--ag-prism-ga1:.1;--ag-prism-hd:4.8s}' +
      L + '::before,' + L + '::after{content:"";position:absolute;left:50%;pointer-events:none!important;z-index:-1;will-change:opacity;animation:ag-prism-hab-breath var(--ag-prism-hd) ease-in-out infinite}' +
      L + '::before{top:38%;width:48px;height:46px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle closest-side at 50% 50%,' + rg(0, 'ha0') + ' 0%,' + rg(0, 'ha1') + ' 34%,' + rg(1, 'ha2') + ' 62%,' + rg(1, 0) + ' 90%)}' +
      L + '::after{bottom:3px;width:58px;height:8px;transform:translateX(-50%);background:radial-gradient(ellipse closest-side at 50% 50%,' + rg(0, 'ga0') + ' 0%,' + rg(1, 'ga1') + ' 44%,' + rg(1, 0) + ' 82%)}' +
      W + '{' + cv('amber') + '}' + H + ':is([data-habitat-mode="candle"],[data-habitat-mode="campfire"]){--ag-prism-hd:4.3s}' +
      P + '{' + cv('default') + ';--ag-prism-hd:5.2s}' +
      'cobalt,iris,amber,mono'.split(',').map((k) => 'html[data-ag-cs-accent="' + k + '"] ' + P + '{' + cv(k) + '}' + LT + '[data-ag-cs-accent="' + k + '"] ' + P + '{' + cv(k, 2) + '}').join('') +
      'html:is([data-ag-cs-palette="warm"],[data-ag-cs-palette="claude"]):not([data-ag-cs-accent="cobalt"],[data-ag-cs-accent="iris"],[data-ag-cs-accent="amber"],[data-ag-cs-accent="mono"]) ' + P + '{' + cv('warm') + '}' +
      LT + ' ' + L + '{--ag-prism-ha0:.16;--ag-prism-ha1:.065;--ag-prism-ha2:.02;--ag-prism-ga0:.12;--ag-prism-ga1:.04}' + LT + ' ' + W + '{' + cv('amber', 2) + '}' + LT + ' ' + P + '{' + cv('default', 2) + '}' +
      '@keyframes ag-prism-hab-breath{0%,100%{opacity:.78}50%{opacity:1}}' +
      Z + ' ' + L + '::before,' + Z + ' ' + L + '::after{animation:none!important;opacity:.86}' +
      '@media (prefers-reduced-motion:reduce){html:not([data-ag-cs-ignore-rm="1"]) ' + L + '::before,html:not([data-ag-cs-ignore-rm="1"]) ' + L + '::after{animation:none!important;opacity:.86}}'
    );
  })();
  const habStyleRefs = new WeakMap();
  const rmStyleEl = (el) => { try { if (el) (isFn(el.remove) ? el.remove() : el.parentNode?.removeChild?.(el)); } catch {} };
  const findHabStyle = (d) => { try { return isFn(d?.getElementById) ? d.getElementById(HABITAT_LIGHT_STYLE_ID) : isFn(d?.querySelector) ? d.querySelector('#' + HABITAT_LIGHT_STYLE_ID) : null; } catch { return null; } };
  const ensureHabitatStyle = (d, tok) => {
    if (!d || !isFn(d.createElement)) return null;
    let rec = habStyleRefs.get(d);
    if (!rec) { rec = { toks: new Set(), el: null }; habStyleRefs.set(d, rec); }
    if (tok) rec.toks.add(tok);
    try {
      const ex = findHabStyle(d) || (rec.el && rec.el.parentNode ? rec.el : null);
      if (ex) { if (ex.textContent !== HABITAT_LIGHT_CSS) ex.textContent = HABITAT_LIGHT_CSS; return (rec.el = ex); }
      const st = d.createElement('style');
      st.id = HABITAT_LIGHT_STYLE_ID; st.setAttribute?.('id', HABITAT_LIGHT_STYLE_ID); st.setAttribute?.('data-ag-owned', '1');
      st.textContent = HABITAT_LIGHT_CSS;
      (d.head || d.documentElement || d.body)?.appendChild?.(st);
      return (rec.el = st);
    } catch { return null; }
  };
  const releaseHabitatStyle = (d, tok) => {
    if (!d) return;
    const rec = habStyleRefs.get(d);
    if (rec && tok) rec.toks.delete(tok);
    if (!rec || rec.toks.size === 0) { rmStyleEl(rec?.el); rmStyleEl(findHabStyle(d)); habStyleRefs.delete(d); }
  };
  const disposeHabitatStyle = (d) => {
    const ref = d || (typeof document !== 'undefined' ? document : null);
    if (!ref) return;
    const rec = habStyleRefs.get(ref);
    if (rec) rec.toks.clear();
    releaseHabitatStyle(ref, null);
  };

  const F = (rows, ox = 0, oy = 0, extra = null) =>
    extra ? { rows, ox, oy, ...extra } : { rows, ox, oy };
  const rep = (s, n) => Array(n).fill(s);

  function mirrorFrame(fr, partW) {
    const w = max(...fr.rows.map((r) => r.length));
    const rows = fr.rows.map((r) => r.padEnd(w, '.').split('').reverse().join(''));
    return F(rows, partW - (fr.ox + w), fr.oy, fr.grounded ? { grounded: true } : null);
  }

  function recolorFrame(fr, map) {
    return {
      ...fr,
      rows: fr.rows.map((r) => r.replace(/./g, (ch) => map[ch] || ch)),
    };
  }

  const SPRITE_ATLAS_RAW =
    'c.shadow!w12=2,10,g:12h;w14=1,10,g:14h;w10=3,10,g:10h|c.body!stand=2,0:12#*8;tall=2,-1:12#*9;squash=1,2:.12s./14#*6;squash2=1,4:.12s./14#*4;flat=2,7:12s/12#*2;turnL=2,0:11#s*8;turnR=~turnL;leanR=2,0:.12#*4/12#.*4;leanL=~leanR;peek=2,2:12#*6|c.eyes!open=4,2:o6.o*2;openL=@open,3,2;openR=@open,5,2;half=4,3:o6.o;shut=3,3:oo6.oo;happy=3,2:.o6.o./o.o4.o.o;squint=4,2:o6.o/.o4.o./o6.o;wide=3,2:oo6.oo*2;peekOpen=@open,4,4;peekHalf=@half,4,5;flatEyes=4,8:oo4.oo;blink=3,3:ss6.ss;upL=@open,3,1;up=@open,4,1;upR=@open,5,1|c.mouth!small=6,5:.ss.;yawn=6,5:4s/.ss.|c.legs!stand=2,8:.#.#4.#.#.*2;crouch=2,9:.#.#4.#.#.;tuck=2,8:..#.#..#.#..*2;walkA=2,8:.#.s4.#.s./.#6.#3.;walkB=~walkA;dangle=2,8:.#.#4.#.#./.#.#8.*2;dangle2=~dangle;flailA=2,8:#3.#..#3.#/#10.#;flailB=2,8:..#.#..#.#../4.#..#4.;flailC=2,8:#..#4.#..#/3.#4.#..#|c.clawL!stub=0,5:##*2;front=0,5:ss*2;up=0,-2:##*2/#.;peekGrip=1,7:ss;flatLeft=@peekGrip,0,8;open=0,4:##/.#/##|c.clawR!stub=14,5:##*2;front=14,5:ss*2;up=14,-2:##*2/.#;low=14,8:3#*2;reach1=14,4:3.##/5#;write1=@front,13,6;write2=@front;peekGrip=13,7:ss;flatRight=@peekGrip,14,8;open=14,4:##/#./##;waveOut=14,-1:.##*2/#..|k.ears!stand=2,-1:#10.#/##8.##;nod=@stand,2,0;loaf=@stand,2,2;airplane=0,0:##12.##/3#10.3#;peek=@stand,2,1;flat=1,6:#12.#;twitchL=2,-1:11.#/##8.##;twitchR=~twitchL|k.body!stand=2,1:12#*7;loaf=1,4:.12s./14#*5;stretch=2,0:s11#/12#*2/.11#*2/..10#/12#*2;turnL=2,1:11#s*7;turnR=~turnL;leanR=2,1:.12#*4/12#.*3;leanL=~leanR|k.eyes!loafShut=3,6:oo6.oo;loafHalf=4,6:o6.o|k.paws!none=0,0:;groom1=12,4:ss*2;groom2=@groom1,12,3;cheer=0,2:#14.#*2;up=0,-1:##12.##*2;peekGrip=1,7:ss10.ss;write1=@groom1,13,5;write2=@groom1,14,6;upR=14,0:##*2|' +
    'k.tail!up=14,3:.s/.#*2/##;sway=14,3:.#*2/s#/#.;curl=14,4:##/.#/s#;loaf=14,6:.#*2/s#;puff=14,2:.#/##*2/s#/#.|' +
    'd.ears!stand=1,-1:.T12.T./..XT8.TX..;nod=@stand,1,0;loaf=@stand,1,0;airplane=1,-1:T14.T/.XT10.TX.;peek=@stand,1,1;flat=1,6:.T12.T.;twitchL=1,-1:.E12.T./..XT8.TX..;twitchR=~twitchL,1,-1|' +
    'd.body!stand=2,1:12#*4/3#6U3#/3#6q3#/3#6U3#;squash=1,2:.12s./14#*2/4#6U4#/4#6q4#/4#6U4#;loaf=@squash;stretch=2,0:s11#/12#*2/.11#*2/..3#6U#/3#6q3#/3#6U3#;flat=2,7:12s/12#/3#6U3#;turnL=2,1:11#s*4/##6U3#s/##6q3#s/##6U3#s;turnR=~turnL;leanR=2,1:.12#*4/3#6U3#./3#6q3#./3#6U3#.;leanL=~leanR;peek=2,2:12#*4/3#6U3#/3#6q3#|' +
    'd.legs!stand=2,8:.##6.##.*2;crouch=2,9:.##6.##.;tuck=2,8:..##4.##..*2;walkA=2,8:.##6.ss./.##9.;walkB=~walkA;dangle=2,8:.##6.##./.##9.*2;dangle2=~dangle;flailA=2,8:##8.##*2;flailB=2,8:..##4.##../3.##..##3.;flailC=2,8:##..##4.##/3.##4.##.|' +
    'd.paws!none=0,2:X14.X/Xq12.qX/.X12.X.;cheer=0,0:X14.X/Xq12.qX/.XX10.XX.;up=-1,1:XX14.XX/Xqq12.qqX/.XX12.XX.;upR=0,0:14.XX/13.qX/13.X.;groom1=0,2:X14.X/Xq11.ss/.X11.ss;groom2=@groom1,0,1;write1=0,3:X14./Xq11.ss/.X11.ss;write2=0,3:X14./Xq12.ss/.X12.ss;peekGrip=1,7:ss10.ss;tuck=1,4:X12.X*2|' +
    'd.tail!up=14,4:3.T/..XT/.##./##s.;sway=14,5:3.T/.##T/##s.;curl=14,6:.##T/##s.;loaf=@curl;puff=14,3:3.T/..#T/.##./##s.|' +
    'w.body!stand=2,1:.10#./12#*4/##8U##/#10U#/.#8U#./..8T..;squash=1,3:..10s../.12#./14#*2/##10U##/.#10U#./..10T..;loaf=2,4:.10s./12#*2/##8U##/#10U#/.10T.;stretch=2,0:.s9#./12#*4/##8U##/#10U#/.#8U#./..8T..;flat=2,7:.10s./12#/#10U#;turnL=2,1:.9#s./11#s*4/#8U##s/10U#s/.8U#s./..8T..;turnR=~turnL;leanR=2,1:..10#/.12#*4/.##8U##/#10U#./.#8U#../..8T..;leanL=1,1:.10#../12#.*4/##8U##./.#10U#/..#8U#./..8T..;peek=2,2:.10#./12#*4/##8T##|' +
    'w.paws!none=0,6:.s/ss;flap=0,5:ss/.s;cheer=0,4:ss12.ss/.s12.s.;up=@cheer,0,2;upR=14,4:ss/.s;groom1=0,5:.s11.ss/ss11.ss;groom2=@groom1,0,4;write1=@groom1,0,5;write2=0,6:.s12.ss/ss12.ss;peekGrip=1,7:ss10.ss;tuck=1,7:s|' +
    'w.tail!up=13,1:..#..#/..4#/3.##./..3#./.3#../##s3.;sway=13,2:3.#..#/..4#./..3#../.3#3./##s4.;curl=13,3:..#.#./..3#./.3#../##s3.;loaf=13,5:..#.#./.3#../##s3.;puff=13,0:..#..#/..4#/..3#./.3#../3#3./##s3.|' +
    'p!dragonFlame0=14,4:.f./YVf/.f.;dragonFlame1=14,3:..fF./.YVfF/VYYfF/.fF..;dragonFlame2=14,3:3.fF./.fYVfF/VYYfF./..fF..;whaleSpout0=5,-3:.B..B./..AA../..BA../..AA..;whaleSpout1=4,-5:.B4.B./B.A..A.B/..AB.BA./3.AA3./3.BA3./3.AA3.;whaleSpout2=3,-5:..B4.B../.A6.A./B3.BB3.B/4.AA4./.B..BA..B./4.AA4.;quill1=15,3:..B/.B./k..;quill2=@quill1,16,4;sheet=12,8:6c/ckk3c/6g;mug=13,4:..4D/3DbwD/D.DbbD/3DbbD/..4D;cloth1=13,2:cw../w3c/.cwc/..c.;cloth2=14,3:..cw/3cw/.cwc/..c.;bowl=12,7:5w/DBwBD/.3D.;bowlEmpty=12,8:D3gD/.3D.;chop1=12,4:3.n/..n./.n../n3.;chop2=12,3:3.n/..n./.n../w3.;fishDish=11,7:.PPsPP./7D/.5D.;fishBone=11,7:.M.M.M./7D/.5D.;envS=12,5:6d/ddwwdd/dwddwd/d4wd/6d;envSOpen=12,4:..dd../.dwwd./6d/d4wd*2/6d;letter=14,1:7d/d5cd/d3gccd/d5cd/d4gcd/d5cd/dggccrd/7d;seed=15,8,g:On/nO;p1=16,7,g:O/l*2;p2=16,6,g:O/l*3;p3=14,5,g:..O../..l../O.l.O/.3l./..l..;p4=14,3,g:..O../O.l.O/.3l./O.l.O/.3l./..l..*2;d1=13,0,g:3.O3./O5.O/.O3.O./7./O5.O/7.*2/3.O3.;d2=13,-2,g:.q3.q./3.q3./q5.q/7./.q3.q./7./3.q3.;wilt1=14,3,g:..q../q.l.q/.3l./q.l.q/.3l./..l..*2;wilt2=14,4,g:q4./.q.q./..ll./.q.l./..ll./..l..;wilt3=15,6,g:Q.Q/.l./Ql./.l.;bfUp=13,-4:B3.B/BB.BB/.BkB./..k..;bfDn=13,-4:5.*2/BBkBB/.BkB.;bfLeftUp=@bfUp,1,-5;bfLeftDn=@bfDn,1,-5;bfRest=7,-3:..B../.BB../..k..;stickUp=14,-9:WW/GG*6;stickLT=9,-9:5.tt/WG3.tt/.GG..tt/..GG.tt/3.GGtt/4.GGt/5.GG;stickRT=~stickLT,14,-9;sirenDim=5,-4:..LL../.4x.*2/6l;sirenL=5,-4:..Lx../.HLxx./.LLxx./6l;sirenF=5,-4:..HH../.LHHL./.4L./6l;sirenR=~sirenL;beamL=-1,-7:J5./.j4./..j3./6./J3j../6./.Jjj..;beamF=4,-7:J..JJ..J/.j.jj.j.;micStand=1,4,g:6.ZZ6./6.Zz6./6.ZZ6./6.Z7.*2/5.4Z5.;micSink1=1,6,g:6.ZZ6./6.Zz6./6.ZZ6./5.4Z5.;micSink2=1,8,g:6.ZZ6./5.4Z5.;smoke=6,-4:.m./mm./.mm/.m.;iceCrystal=5,-6:..av../.aavv./3a3v/.aavv./..av..;iceCrystalHi=@iceCrystal,5,-7;laser0=16,7,g:.p./pRp/.p.;laser1=18,8,g:.R./RpR;laser2=15,8,g:pRp/.R.;blueprint=12,2:7B/B4EBB/BE3BEB/B4EBB/BE3BEB/7B;headband=1,1:.12L.L/..10H..L;goalFlame0=4,-7,g:3.Y3./..fYf../.FfYfF./FfYVYfF;goalFlame1=4,-7,g:..Y4./.fYf..Y/FfYVYf./.FfYfF.;goggles=3,0:gAAg..gAAg/gEAg..gEAg;iceCrystalSpin=6,-7:.av./aavv*2/.av.;flag0=14,-6:l4A./lAAyA./l4A./l5.*4;flag1=14,-6:l..3A/lAAyAA/l3A../l5.*4;shadesProp=3,2:4Z..4Z/ZEZZ..ZEZZ;surfboard=1,8,g:..10A../.A10EA.;waveSplash0=-3,6,g:..E./E.A./.AA.;waveSplash1=-3,6,g:E3./.EA./AA..;cloudBig=12,2:..3w../.w3Ew./5wbw/.5b.;cloudMid=13,3:.3w./wEEbw/.3b.;cubeGlow=13,3:.y.y./A3EA/AEyEA/5A;hourglass0=13,1:5n/.byb./..y../.b.b./5n;hourglass1=13,1:5n/.b.b./..y../.byb./5n;pocketWatch=12,4:..y../.ywy./ywnwy/.3y.;micHand=13,2:.ZZ./ZwZZ/.gg./..g.*2;spotlight=5,-9:..VV../.VyyV./V.yy.V;book0=12,4:5B/B3wB/BwgwB/B3wB/5B;book1=12,4:BB.BB/BwBwB/BwgwB/BwBwB/BB.BB;bulbOff=5,-8:..gg../.g..g.*2/..cc..;bulbOn=5,-9:y.yy.y/.yVVy./y4Vy/..yy../..cc..;hotCup0=12,3:.m..m./m..m../5D./D3nDD/D3nD./.3D..;hotCup1=12,3:m..m../.m..m./5D./D3nDD/D3nD./.3D..;donut0=12,4:.3p./pywpp/pp.pn/5n/.3n.;donut1=12,4:.pp../pyw../pp.pn/5n/.3n.;habCactus=0,0,g:3.P3./..lGl../l.lGl../lGlGl.l/..lGlGl/.5n./..3n..;habLamp=0,0,g:3.yy3./..lYYl../.lYVVYl./.l4Vl./..yVVy../3.zy3./3.z4./..zzy3./.l4zl.;habLantern=0,0,g:3.kk3./..k..k../..4y../.l.VV.l./.lbVVbl./.lbYYbl./.l.ff.l./..4y../.nyYYyn./.6n.;habCandle=0,0,g:3.V4./..YV4./..fVf3./..3w3./..wcc3./..wcw3./..wcc.yy/.5y.y/..nyyn..;habCampfire=0,0,g:5.V../3.Y4./..fVY3./.fYVVf../.FfVYFf./.nnFFnn./z6ez/.z4lz.;habCrystal=0,0,g:4.E3./3.EAK../.E.EAK../.AKAAK.E/.AKCAKAK/.CKCCKKC/.z3ZKKz/3Zz4Z/.6Z.;habStarjar=0,0,g:3.nn3./..bnnb../.bEIIEb./.bIVVIb./.bIAEKb./.b.EV.b./.bIiiIb./.bbEEbb./..4b..;habHourglass=0,0,g:.5n./.nbybn./..byb../3.y3./..byb../.nbybn./.5n.;habCoffee=0,0,g:..m.m3./3.m.m../..m.m3./.w3nw../.wccwcww/.wccwc.w/.wccwcww/.g4wg.;habBooks=0,0,g:..rryrr./..r3wr./.BBy4B/.B4wB./4SyySS/S6cS/8S;habVinyl=0,0,g:6.kk/..4Zk./.ZZrrZk./.ZZyZZg./.6Z./8n/3nkkyyn|s!heart=5,-7:.r.r./5r/.3r./..r..;spark=5,-8:..y..*2/5y/..y..*2;z1=10,-6:4k/..k./.k../4k;z2=12,-9:3k/.k./3k;vein=5,-7:.r.r./rr.rr/5./rr.rr/.r.r.;bang=6,-8:.r.*3/3./.r.;q=5,-9:.3k./k3.k/3.k./..k../5./..k..;note=5,-8:..kk./..k.k/..k../3k../kk3.;sweat=13,-4:.B./BbB*2/.B.;tilde=5,-7:.k3./k.k.k/3.k.;dozeZ0=@z2,12,-3;dozeZ1=@z1,13,-7;dozeZ2=14,-12:5k/3.k./..k../.k3./5k;fireSpark0=5,-8:..Y../f3.V/..f..;fireSpark1=5,-9:.V..f/..Y../f4.;fireSpark2=5,-8:f..Y./4.V/.f3.;sleepBubble0=12,4:.b./bEb/.b.;sleepBubble1=12,3:.bb./bEwb/bEEb/.bb.|m!cowboy=0,-2:5.6H5./3.10H3./..12R../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.;shades=0,0:..12#../..4Gg##g4G../..12G../16#/..12#../3.#.#4.#.#3.;wizard=0,-3:7.MM7./6.MyMM6./5.6M5./..12M../..12#../..##o6#o##../16#/..12#../3.#.#4.#.#3.|ma.cowboy!trick=0,-2:4.6H6./..10H4./.12R3./..12#../..##o6#o##../16#/..12#../..#..#4.#..#..|ma.shades!trick=0,0:..12#../..GwGGw##GwGGw../..12G../16#/..12#../3.#.#4.#.#3.|ma.wizard!trick=0,-3:5.y10./4.yMyMM7./5.6M5./..12M../..12#../..##o6#o##../16#/..12#y./3.#.#4.#.#.y.';

  function decodeSpriteAtlas(raw) {
    const out = { c: {}, k: {}, d: {}, w: {}, p: {}, s: {}, m: {}, ma: {} };
    for (const sec of raw.split('|')) {
      const bi = sec.indexOf('!');
      const pk = sec.slice(0, bi).split('.');
      const grp = {};
      for (const item of sec.slice(bi + 1).split(';')) {
        const eq = item.indexOf('=');
        const name = item.slice(0, eq);
        const rhs = item.slice(eq + 1);
        const c0 = rhs[0];
        if (c0 === '@' || c0 === '~') {
          const [ref, ox, oy] = rhs.slice(1).split(',');
          const src = c0 === '~' ? mirrorFrame(grp[ref], 16) : grp[ref];
          grp[name] = ox !== undefined ? { ...src, ox: +ox, oy: +oy } : c0 === '~' ? src : { ...src };
          continue;
        }
        const co = rhs.indexOf(':');
        const [ox, oy, fl] = rhs.slice(0, co).split(',');
        const body = rhs.slice(co + 1);
        const rows = [];
        if (body) {
          for (const seg of body.split('/')) {
            const st = seg.indexOf('*');
            const rRaw = st >= 0 ? seg.slice(0, st) : seg;
            const n = st >= 0 ? +seg.slice(st + 1) : 1;
            const row = rRaw.replace(/(\d+)(.)/g, (_, cnt, ch) => ch.repeat(+cnt));
            for (let i = 0; i < n; i++) rows.push(row);
          }
        }
        grp[name] = fl === 'g' ? { ox: +ox, oy: +oy, grounded: true, rows } : { ox: +ox, oy: +oy, rows };
      }
      if (pk.length === 1) out[pk[0]] = grp;
      else out[pk[0]][pk[1]] = grp;
    }
    return out;
  }

  const _A = decodeSpriteAtlas(SPRITE_ATLAS_RAW);
  const CLAWD_PARTS = _A.c;
  const CAT_PARTS = { shadow: CLAWD_PARTS.shadow, ..._A.k, mouth: CLAWD_PARTS.mouth, legs: CLAWD_PARTS.legs };
  CAT_PARTS.body.squash = CLAWD_PARTS.body.squash;
  CAT_PARTS.body.flat = CLAWD_PARTS.body.flat;
  CAT_PARTS.body.peek = CLAWD_PARTS.body.peek;
  for (const [ek, ef] of Object.entries(CLAWD_PARTS.eyes)) {
    if (ek === 'peekHalf') continue;
    CAT_PARTS.eyes[ek] = ek === 'peekOpen' || ek === 'flatEyes' ? ef : { ...ef, oy: ef.oy + 1 };
  }
  const DRAGON_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.d,
    eyes: CAT_PARTS.eyes,
    mouth: CLAWD_PARTS.mouth,
  };
  const WHALE_PARTS = {
    shadow: CLAWD_PARTS.shadow,
    ..._A.w,
    ears: {},
    legs: {},
    eyes: {
      ...CAT_PARTS.eyes,
      loafShut: { ...CAT_PARTS.eyes.loafShut, oy: 5 },
      loafHalf: { ...CAT_PARTS.eyes.loafHalf, oy: 5 },
    },
    mouth: CLAWD_PARTS.mouth,
  };
  const PROPS = _A.p;
  const SYMS = _A.s;
  const MINI_SPRITES = _A.m;
  const MINI_ANIM_FRAMES = _A.ma;
  for (const id of ['cowboy', 'shades', 'wizard']) {
    const b = MINI_SPRITES[id];
    MINI_ANIM_FRAMES[id].walkB = { ox: b.ox, oy: b.oy, rows: [...b.rows.slice(0, -1), '..s#.#....#.#s..'] };
  }

  ['stickUp', 'stickLT', 'stickRT'].forEach((k) => {
    PROPS[k + 'M'] = recolorFrame(mirrorFrame(PROPS[k], 16), { G: 'N', t: 'u' });
  });
  PROPS.beamR = mirrorFrame(PROPS.beamL, 16);
  ['sirenDim', 'sirenL', 'sirenF', 'sirenR', 'beamL', 'beamR', 'beamF'].forEach((k) => {
    PROPS[k + 'B'] = recolorFrame(PROPS[k], { L: 'A', H: 'E', x: 'C', j: 'i', J: 'I' });
  });

  (() => {
    const sil = new Set();
    for (let y = 0; y <= 7; y++) for (let x = 2; x <= 13; x++) sil.add(`${x},${y}`);
    for (let y = 5; y <= 6; y++) [0, 1, 14, 15].forEach((x) => sil.add(`${x},${y}`));
    for (let y = 8; y <= 9; y++) [3, 5, 10, 12].forEach((x) => sil.add(`${x},${y}`));
    const glow = (x, y) =>
      y <= 9 && !sil.has(`${x},${y}`) && [-1, 0, 1].some((dx) => [-1, 0, 1].some((dy) => sil.has(`${x + dx},${y + dy}`)));
    const X0 = -3;
    const W = 22;
    const TONGUES = [
      [[-1, 15, 3, 3, 1], [3, 2, 3, 3, 0], [7, 10, 2, 3, -1.5], [11, 4, 3, 3, 0], [16, 14, 3, 3, -0.5]],
      [[-1, 14, 3, 3, 1.5], [3, 3, 3, 3, 0], [7, 11, 3, 2, -2], [11, 3, 3, 3, 0], [16, 15, 3, 3, -1]],
    ];
    const base = (x) => (x >= 2 && x <= 13 ? 0 : x >= 0 && x <= 15 ? 5 : 8);
    const mk = (k, f) => {
      const tips = TONGUES[f % 2].map(([cx, h, sl, sr, lean], i) => {
        const by = base(cx);
        return { cx, by, ty: by - round(h * k), sl, sr, h, sw: lean + 2.4 * sin((f * PI) / 2 + i * 1.3) };
      });
      const heat = (x, y) =>
        max(-1, ...tips.map(({ cx, by, ty, sl, sr, sw }) => {
          const rel = max(0, min(1, (by - y) / max(1, by - ty)));
          const c = cx + sw * rel * rel;
          return y - ty - (x < c ? sl : sr) * abs(x - c);
        }));
      const embers = new Set();
      tips.forEach(({ cx, ty, h, sw }, i) => {
        if (i % 3 === f % 3 && h * k >= 4) embers.add(`${round(cx + sw + (i % 2 ? 1 : -1))},${ty - 2}`);
      });
      let y0 = 0;
      for (let y = -16; y <= 9; y++) for (let i = 0; i < W; i++) if (heat(X0 + i, y) >= 0 || embers.has(`${X0 + i},${y}`)) y0 = min(y0, y);
      const cells = [];
      for (let y = y0 - 1; y <= 9; y++) {
        cells.push(Array.from({ length: W }, (_, i) => {
          const x = X0 + i;
          if (sil.has(`${x},${y}`)) return '.';
          if (glow(x, y)) return 'V';
          if (embers.has(`${x},${y}`)) return 'f';
          const e = heat(x, y);
          return e < 0 ? '.' : e < 1 ? 'F' : e < 4 ? 'f' : 'Y';
        }).join(''));
      }
      return F(cells, X0, y0 - 1, { grounded: true });
    };
    [[1, 0.35], [2, 0.7], [3, 1.05]].forEach(([lv, k]) => {
      for (let f = 0; f < 4; f++) PROPS['fire' + lv + f] = mk(k, f);
    });
  })();

  const RIGID_LAYERS = new WeakSet();
  const SYM_LAYERS = new WeakSet();
  Object.values(PROPS).forEach((l) => RIGID_LAYERS.add(l));
  Object.values(SYMS).forEach((l) => {
    RIGID_LAYERS.add(l);
    SYM_LAYERS.add(l);
  });

  const SHIFT_CACHE = new WeakMap();
  function shiftFrame(fr, dx, dy) {
    if (!fr || (!dx && !dy)) return fr;
    let bucket = SHIFT_CACHE.get(fr);
    if (!bucket) {
      bucket = new Map();
      SHIFT_CACHE.set(fr, bucket);
    }
    const key = dx + ',' + dy;
    let out = bucket.get(key);
    if (!out) {
      out = { ...fr, ox: fr.ox + dx, oy: fr.oy + dy };
      bucket.set(key, out);
      if (RIGID_LAYERS.has(fr)) RIGID_LAYERS.add(out);
      if (SYM_LAYERS.has(fr)) SYM_LAYERS.add(out);
    }
    return out;
  }

  function resolveClawdStandGrid() {
    const grid = Array.from({ length: 10 }, () => Array(16).fill('.'));
    const paint = (part) => {
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch !== '.' && ch !== ' ') {
            const x = part.ox + rx;
            const y = part.oy + ry;
            if (y >= 0 && y < 10 && x >= 0 && x < 16) grid[y][x] = ch;
          }
        }
      });
    };
    paint(CLAWD_PARTS.legs.stand);
    paint(CLAWD_PARTS.body.stand);
    paint(CLAWD_PARTS.eyes.open);
    paint(CLAWD_PARTS.clawL.stub);
    paint(CLAWD_PARTS.clawR.stub);
    return grid.map((r) => r.join(''));
  }

  function drawLayerSet(ctx, oxGrid, oyGrid, pxSize, palette, layers, colorResolver = null) {
    let lf = '';
    for (const part of layers) {
      if (!part || !part.rows || !part.rows.length) continue;
      for (let ry = 0; ry < part.rows.length; ry++) {
        const row = part.rows[ry], py = (oyGrid + part.oy + ry) * pxSize, gy = part.oy + ry;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          const gx = part.ox + rx;
          const color = colorResolver ? colorResolver(ch, gx, gy, palette) : palette[ch];
          if (!color) continue;
          let r = 1;
          while (rx + r < row.length) {
            const nc = row[rx + r];
            if (nc === '.' || nc === ' ') break;
            if ((colorResolver ? colorResolver(nc, gx + r, gy, palette) : palette[nc]) !== color) break;
            r++;
          }
          if (color !== lf) ctx.fillStyle = lf = color;
          ctx.fillRect((oxGrid + gx) * pxSize, py, pxSize * r, pxSize);
          rx += r - 1;
        }
      }
    }
  }

  function compositeGrid(layers) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const part of layers) {
      if (!part || !part.rows) continue;
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          const x = part.ox + rx;
          const y = part.oy + ry;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      });
    }
    if (minX === Infinity) return null;
    const W = maxX - minX + 1;
    const H = maxY - minY + 1;
    const g = Array.from({ length: H }, () => Array(W).fill('.'));
    for (const part of layers) {
      if (!part || !part.rows) continue;
      part.rows.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx];
          if (ch === '.' || ch === ' ') continue;
          g[part.oy + ry - minY][part.ox + rx - minX] = ch;
        }
      });
    }
    return { g, minX, minY, W, H };
  }

  function pickSeams(lines, count, remove, protectTail) {
    const n = lines.length;
    if (!count || n < 3) return new Set();
    const center = (n - 1) / 2;
    const cand = [];
    for (let i = 0; i < n; i++) {
      const line = lines[i];
      const blank = !/[^.]/.test(line);
      const pure = !blank && /^[#.]+$/.test(line);
      const same = (i > 0 && lines[i - 1] === line) || (i < n - 1 && lines[i + 1] === line);
      let score = abs(i - center) + (pure ? 0 : same ? 2 : 20);
      if (blank) score += 40;
      if (protectTail && i >= n - protectTail) score += 30;
      if (i === 0 || i === n - 1) score += 8;
      cand.push({ i, score, pure });
    }
    cand.sort((a, b) => a.score - b.score || a.i - b.i);
    const chosen = new Set();
    const limit = min(count, n - 2);
    for (const c of cand) {
      if (chosen.size >= limit) break;
      if (remove && !c.pure) {
        const ok = (j) => j >= 0 && j < n && !chosen.has(j) && lines[j] === lines[c.i];
        if (!ok(c.i - 1) && !ok(c.i + 1)) continue;
      }
      chosen.add(c.i);
    }
    for (const c of cand) {
      if (chosen.size >= limit) break;
      chosen.add(c.i);
    }
    return chosen;
  }

  function buildSeamMap(n, removeSet, dupSet) {
    const map = [];
    for (let i = 0; i < n; i++) {
      if (removeSet.has(i)) continue;
      map.push(i);
      if (dupSet.has(i)) map.push(i);
    }
    return map;
  }

  /**
   * 对弹性部件做整数格挤压，返回 { layer, shiftX(x), shiftY(y) }。
   * sqW / sqH 为整数格增量（正=拉宽/拉高，负=压窄/压扁）。
   */
  function squashLayersToGrid(layers, sqW, sqH) {
    const comp = compositeGrid(layers);
    if (!comp) return null;
    const { g, minX, minY, W, H } = comp;
    const rowsStr = g.map((r) => r.join(''));
    const colsStr = Array.from({ length: W }, (_, x) => g.map((r) => r[x]).join(''));
    const dw = max(-(W - 2), round(sqW || 0));
    const dh = max(-(H - 2), round(sqH || 0));
    const colPick = pickSeams(colsStr, abs(dw), dw < 0, 0);
    const rowPick = pickSeams(rowsStr, abs(dh), dh < 0, 2);
    const colMap = buildSeamMap(W, dw < 0 ? colPick : new Set(), dw > 0 ? colPick : new Set());
    const rowMap = buildSeamMap(H, dh < 0 ? rowPick : new Set(), dh > 0 ? rowPick : new Set());
    const newW = colMap.length;
    const newH = rowMap.length;
    const left = minX + round((W - newW) / 2); // 水平中心锚定
    const top = minY + (H - newH); // 底边锚定
    const rows = rowMap.map((ry) => colMap.map((cx) => g[ry][cx]).join(''));
    const targetOf = (map, src, n) => {
      for (let s = src; s < n; s++) {
        const t = map.indexOf(s);
        if (t >= 0) return t;
      }
      return map.length;
    };
    const shiftY = (y) => {
      if (y > minY + H - 1) return 0;
      const src = max(0, y - minY);
      return top + targetOf(rowMap, src, H) - (minY + src);
    };
    const shiftX = (x) => {
      const src = clamp(x - minX, 0, W - 1);
      return left + targetOf(colMap, src, W) - (minX + src);
    };
    return { layer: { rows, ox: left, oy: top }, shiftX, shiftY };
  }

  const DOZE_TICK = 400;
  const LAYER_SIG_MAP = new WeakMap();

  function computeLayersFrameIdx(layers) {
    let key = '';
    for (let i = 0; i < layers.length; i++) {
      const l = layers[i];
      if (!l) continue;
      let sig = LAYER_SIG_MAP.get(l);
      if (sig === undefined) {
        sig = Array.isArray(l.rows)
          ? `${l.ox || 0},${l.oy || 0},${l.grounded ? 1 : 0}:${l.rows.join('/')}`
          : String(i);
        LAYER_SIG_MAP.set(l, sig);
      }
      key += (key ? '|' : '') + sig;
    }
    return key;
  }

  function renderPixelLayers(canvas, dpr, oxGrid, oyGrid, pxSize, palette, layers, options = {}) {
    const ctx = options.ctx || canvas._ctx || (canvas._ctx = canvas.getContext('2d'));
    if (!ctx) return;
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.imageSmoothingEnabled = false;

    const mirror = !!options.mirror;
    const tyPx = round(Number(options.tyPx || 0) / pxSize) * pxSize;
    const rotDeg = Number(options.rotDeg || 0);
    const clipBottomY = options.clipBottomY;
    const sqW =
      options.sqW !== undefined ? round(options.sqW) : round(16 * (Number(options.sxScale || 1) - 1));
    const sqH =
      options.sqH !== undefined ? round(options.sqH) : round(10 * (Number(options.syScale || 1) - 1));

    const anchorX = (oxGrid + 8) * pxSize;
    const anchorY = (oyGrid + 10) * pxSize;

    const groundedLayers = [];
    const bodyLayers = [];
    const rigidLayers = [];
    for (const layer of layers) {
      if (!layer) continue;
      if (layer.grounded) groundedLayers.push(layer);
      else if (RIGID_LAYERS.has(layer)) rigidLayers.push(layer);
      else bodyLayers.push(layer);
    }

    let elasticLayers;
    if ((sqW || sqH) && bodyLayers.length) {
      const sq = squashLayersToGrid(bodyLayers, sqW, sqH);
      if (sq) {
        elasticLayers = [sq.layer];
        for (const r of rigidLayers) {
          const w = max(1, ...r.rows.map((row) => row.length));
          const dx = round((sq.shiftX(r.ox) + sq.shiftX(r.ox + w - 1)) / 2);
          const dy = sq.shiftY(r.oy + r.rows.length - 1);
          elasticLayers.push(shiftFrame(r, dx, dy));
        }
      }
    }
    if (!elasticLayers) elasticLayers = [...bodyLayers, ...rigidLayers];

    ctx.save();
    if (typeof clipBottomY === 'number' && isFn(ctx.clip)) {
      ctx.beginPath();
      if (isFn(ctx.rect)) ctx.rect(0, 0, cssW, clipBottomY);
      else { ctx.moveTo(0, 0); ctx.lineTo(cssW, 0); ctx.lineTo(cssW, clipBottomY); ctx.lineTo(0, clipBottomY); ctx.closePath(); }
      ctx.clip();
    }
    if (groundedLayers.length) {
      ctx.save();
      if (mirror) { ctx.translate(anchorX, 0); ctx.scale(-1, 1); ctx.translate(-anchorX, 0); }
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, palette, groundedLayers);
      ctx.restore();
    }
    const paintElastic = (c2) => {
      c2.save(); c2.translate(0, tyPx);
      if (mirror) {
        const flipSet = [], symSet = [];
        for (const l of elasticLayers) (SYM_LAYERS.has(l) ? symSet : flipSet).push(l);
        c2.save(); c2.translate(anchorX, 0); c2.scale(-1, 1); c2.translate(-anchorX, 0);
        drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, flipSet, options.colorResolver || null);
        if (isFn(options.overlayPainter)) options.overlayPainter(c2, oxGrid, oyGrid, pxSize);
        c2.restore();
        if (symSet.length) {
          const placed = symSet.map((s) => ({ ...s, ox: 16 - (s.ox + max(1, ...s.rows.map((r) => r.length))) }));
          drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, placed, options.colorResolver || null);
        }
      } else {
        drawLayerSet(c2, oxGrid, oyGrid, pxSize, palette, elasticLayers, options.colorResolver || null);
        if (isFn(options.overlayPainter)) options.overlayPainter(c2, oxGrid, oyGrid, pxSize);
      }
      if (isFn(options.rimPainter)) options.rimPainter(c2, cssW, oxGrid, oyGrid, pxSize);
      c2.restore();
    };
    if (!rotDeg) {
      paintElastic(ctx);
    } else {
      let off = canvas.__agRotOff;
      const docRef = canvas.ownerDocument;
      if (!off && docRef && isFn(docRef.createElement)) off = canvas.__agRotOff = docRef.createElement('canvas');
      const offCtx = off ? off._ctx || (off._ctx = off.getContext('2d')) : null;
      if (!offCtx) {
        ctx.translate(anchorX, anchorY); ctx.rotate((rotDeg * PI) / 180); ctx.translate(-anchorX, -anchorY);
        paintElastic(ctx);
      } else {
        if (off.width !== canvas.width || off.height !== canvas.height) { off.width = canvas.width; off.height = canvas.height; }
        offCtx.setTransform(dpr, 0, 0, dpr, 0, 0); offCtx.clearRect(0, 0, cssW, cssH); offCtx.imageSmoothingEnabled = false;
        paintElastic(offCtx);
        ctx.imageSmoothingEnabled = false;
        ctx.translate(anchorX, anchorY); ctx.rotate((rotDeg * PI) / 180); ctx.translate(-anchorX, -anchorY);
        ctx.drawImage(off, 0, 0, cssW, cssH);
      }
    }
    ctx.restore();
  }

  const BLINKABLE_POSES = new Set(['idle', 'walk', 'lookNod', 'readAlong', 'gaze']);
  const SLOW_TAIL_POSES = new Set(['idle', 'lookNod', 'readAlong', 'gaze']);
  const CRYSTAL_HIDE_POSES = new Set([
    'siren', 'onFire', 'cheerSticks', 'peek', 'flat', 'rickroll', 'carry', 'whaleSpout',
    'slashGoal', 'slashBoost', 'slashSchedule', 'slashGrill', 'slashLearnBulb',
  ]);
  const CRYSTAL_OK_SYMS = new Set([SYMS.sweat, SYMS.z1, SYMS.z2, SYMS.dozeZ0, SYMS.dozeZ1, SYMS.dozeZ2, SYMS.sleepBubble0, SYMS.sleepBubble1]);
  const YAWN_STRETCH_SPLIT = 10;

  const PLANT_STAGES_C = [[5, 'seed'], [9, 'p1'], [13, 'p2'], [17, 'p3'], [23, 'p4'], [27, 'wilt1'], [31, 'wilt2']];
  const PLANT_STAGES_K = [[5, 'seed'], [9, 'p1'], [13, 'p2'], [17, 'p3'], [23, 'p4']];
  const pickStage = (t, v, fb) => { for (const [lim, k] of t) if (v < lim) return k; return fb; };

  const POSE_DSL_RAW =
    'flat:sh=w14,b=flat,e=flatEyes,l=~,C:L=flatLeft,C:R=flatRight,K:a=flat,K:w=~,K:t=curl|' +
    'dangle:sh=~,e=wide,l=dangle/flailA/dangle2/flailB~4,C:b=turnL/turnR~f,C:L=up,C:R=up,K:a=airplane,K:t=puff|' +
    'write:l=crouch,z=1,1=sheet,2=quill1/quill2~f,C:b=stand/turnR~f,C:R=write1/write2~f,K:a=stand/nod~f,K:w=write1/write2~f,K:t=sway/curl~f|' +
    'happy:e=happy,C:b=squash/stand~f,C:l=crouch/stand~f,C:L=up,C:R=up,K:a=nod/stand~f,K:w=cheer,K:t=up/puff~f|' +
    'pet:e=happy,C:b=squash/stand~f,C:l=crouch/stand~f,C:L=up,C:R=up,K:a=nod/stand~f,K:w=cheer,K:t=up/puff~f|' +
    'jiggle:l=flailA/flailB/flailC~3,e=happy,C:L=up,C:R=up,K:a=stand,K:t=puff|' +
    'peek:z=1,N:l=crouch,e=open/open/open/half~4,C:L=front,C:R=front,K:t=curl,W:e=peekOpen/peekOpen/peekOpen/loafHalf~4,W:w=tuck,W:t=loaf|' +
    'angry:b=squash/stand~f,l=walkA/walkB~f,C:e=squint,K:a=airplane,K:e=wide,K:t=puff|' +
    'groom:K:a=nod,K:e=shut,K:w=groom1/groom2~f|' +
    'tilt:b=turnL,e=half,K:a=nod,K:t=curl|' +
    'wow:e=wide,C:b=tall,C:L=up,C:R=up,K:a=stand,K:w=up,K:t=puff|' +
    'sulk:b=turnL,e=squint/shut~c,l=tuck,y=vein,C:L=front,C:R=front,K:a=airplane,K:t=curl|' +
    'polish:b=turnR,e=open/open/happy/open~4,1=mug,2=cloth1/cloth2~c,C:R=front,K:a=stand|' +
    'chaseDot:S:a=airplane,S:b=squash/stretch~c,S:e=wide,S:l=walkA/stand~c,S:t=puff,S:1=laser0/laser1/laser2~l,S:y=spark|' +
    'stretch:e=shut,y=tilde,C:b=tall,C:l=stand,C:L=up,C:R=up,K:a=stand,K:b=stretch,K:t=puff|' +
    'spinHop:b=turnR/stand/turnL/squash~4,e=open/open/open/happy~4,l=tuck/tuck/tuck/crouch~4,K:t=puff|' +
    'cheerSticks:b=squash/stand~f,l=crouch/stand~f,e=happy,1=stickLT/stickUp/stickRT/stickUp~4,2=stickRTM/stickUpM/stickLTM/stickUpM~4,y=note,C:L=up,C:R=up,K:a=stand/nod~c,K:w=up,K:t=puff|' +
    'chatGreet:b=stand/squash~c,e=happy,y=heart/note~c,C:L=up/stub~c,K:a=nod,K:t=up/puff~c|' +
    'balance:e=wide,C:L=open,C:R=open,K:a=airplane,K:w=cheer,K:t=puff|' +
    'worry:e=half/squint~c,l=tuck,y=sweat,C:L=front,C:R=front,K:a=airplane,K:t=curl|' +
    'salute:e=happy,y=spark,C:R=up,K:a=stand,K:w=upR,K:t=up|' +
    'carry:C:e=up,C:L=open,C:R=open|' +
    'eat:C:b=stand/squash~23-,K:b=stand/squash~21-,C:l=stand/crouch~23-,K:l=stand/crouch~21-,C:e=half/open~c,C:e=happy/~23-,K:e=happy/half~21-,C:1=bowlEmpty/bowl~21-,K:1=bowlEmpty/bowl~19-,2=chop2/chop1~c,C:2=~/~21-,K:2=~/~19-,C:Y=heart/~23-,K:Y=heart/~21-,K:a=nod|' +
    'eatFish:b=stand/squash~21-,l=stand/crouch~21-,C:e=half,K:e=half/open~c,e=happy/~21-,1=fishBone/fishDish~19-,Y=heart/~21-,K:a=stand/nod~21-,K:t=sway/up~c|' +
    'catStretch:S:a=loaf/nod~18-,S:b=loaf/stretch~18-,S:e=loafHalf/shut~18-,S:l=~/~18-,S:t=loaf/up~18-,S:Y=z1/tilde~18-|' +
    'dragonFlame:b=turnR,e=happy/happy/happy/happy/squint/squint~l,m=small,1=dragonFlame0/dragonFlame1/dragonFlame2~l,y=fireSpark0/fireSpark1/fireSpark2~l,K:a=airplane,K:w=up/cheer~c,K:t=puff,C:L=up,C:R=front|' +
    'whaleSpout:b=squash/stand~c,N:l=crouch/stand~c,W:l=~,e=happy,1=whaleSpout0/whaleSpout1/whaleSpout2~l,K:a=nod/stand~c,K:w=cheer/up~c,K:t=puff,C:L=up,C:R=up|' +
    'letter:b=turnR,e=open,e=half/~10-19,e=happy/~19-,1=envS/letter~0-6,1=envSOpen/~6-11,Y=heart/~19-,K:a=nod|' +
    'rickroll:b=leanR/squash/leanL/stand~4,e=happy/open~c,1=micStand/micSink1~0-31,1=micSink2/~34-,y=note,K:a=stand/nod~c,K:w=cheer,C:L=up/stub~c,C:R=stub/up~c|' +
    'readAlong:e=open/open/half/half~l,e=open/~0-2,e=open/~14-,z=0/0/1/1~l,z=0/~0-2,z=0/~14-,N:l=stand/stand/crouch/crouch~l,N:l=stand/~0-2,N:l=stand/~14-,C:y=note|' +
    'yawn:e=half,e=shut/~2-9,m=small/~0-2,m=yawn/~2-9,y=tilde/~4-9,K:a=nod/~0-9,K:t=puff/~2-9,K:t=curl/~9-,C:b=tall/~2-9,C:L=up/~2-9,C:R=up/~2-9|' +
    'wave:e=happy,K:a=nod,K:w=upR/upR/none/none~l,K:w=none/~12-,K:y=note,C:R=up/up/waveOut/waveOut~l,C:R=stub/~12-,C:y=note/heart~0-12|' +
    'slashPlan:b=turnR,1=blueprint,e=happy/open~14-,z=1/~8-11,l=crouch/~8-11,y=spark/note~14-,K:a=nod,K:w=write1,K:t=sway,C:R=front|' +
    'slashGoal:0=goalFlame1/goalFlame0~c,b=squash/stand~0-8,l=crouch/stand~0-8,e=happy/squint~14-,1=headband,y=spark,K:a=nod/stand~0-8,K:w=cheer/up~0-8,K:t=puff,C:L=front/up~0-8,C:R=front/up~0-8|' +
    'slashBoost:e=wide,1=goggles,2=iceCrystal/iceCrystalSpin/iceCrystalHi/iceCrystalSpin~4,y=spark,K:a=stand,K:w=up,K:t=puff,C:L=up,C:R=up|' +
    'slashTeam:e=happy,1=flag0/flag1~c,y=spark,C:R=up,K:a=stand,K:w=upR,K:t=puff|' +
    'slashBrowser:0=waveSplash1/waveSplash0~c,b=leanR/turnR~c,1=shadesProp,2=surfboard,y=spark,K:a=airplane,K:t=puff|' +
    'slashCompact:b=squash/leanR~c,b=stand/~16-,l=crouch/stand~c,l=stand/~16-,e=happy/squint~16-,1=cloudBig/cubeGlow~0-9,1=cloudMid/~9-16,y=spark/~16-,K:a=stand/nod~16-,K:w=up/cheer~16-,K:t=puff/sway~16-,C:L=up/front~16-,C:R=up/front~16-|' +
    'slashSchedule:1=hourglass1/hourglass0~c,2=pocketWatch,e=half/open~c,e=happy/~10-14,z=1/~10-14,l=crouch/~10-14,y=note,K:a=nod,K:t=sway,C:R=front|' +
    'slashGrill:e=squint,1=spotlight,2=micHand,y=q,C:R=front,K:a=nod,K:w=write1,K:t=curl|' +
    'slashLearnBook:e=half/open~c,1=book0/book1~c,y=note,C:R=front,K:a=nod,K:w=write1,K:t=sway|' +
    'slashLearnBulb:1=bulbOn/bulbOff~9-,e=happy/half~9-,y=spark/q~9-,K:a=stand/nod~9-,K:t=puff/curl~9-,C:R=up/~9-|' +
    'nightSip:e=half/happy~c,1=hotCup0/hotCup1~c,y=tilde,C:R=front,K:a=nod,K:t=curl|' +
    'feedCoffee:e=happy,1=hotCup0/hotCup1~c,y=heart,C:R=front,K:a=nod/stand~f,K:t=up/puff~f|' +
    'feedDonut:b=squash/stand~c,l=crouch/stand~c,e=happy,1=donut0/donut1~0-10,y=heart,K:a=nod/stand~c,K:t=up/puff~c,C:R=front';

  const DSL_KEY_MAP = { 0: 'backProp', sh: 'shadow', b: 'body', e: 'eyes', l: 'legs', L: 'clawL', R: 'clawR', a: 'ears', w: 'paws', t: 'tail', m: 'mouth', 1: 'prop1', 2: 'prop2', y: 'extraSym', Y: 'forceSym', z: 'sink' };
  const POSE_DSL = Object.create(null);
  for (const seg of POSE_DSL_RAW.split('|')) {
    const idx = seg.indexOf(':');
    POSE_DSL[seg.slice(0, idx)] = seg.slice(idx + 1).split(',').map((kv) => {
      let scope = '';
      let rest = kv;
      if (rest[1] === ':') { scope = rest[0]; rest = rest.slice(2); }
      const eq = rest.indexOf('=');
      const prop = DSL_KEY_MAP[rest.slice(0, eq)];
      const rawV = rest.slice(eq + 1);
      if (rawV === '~') return [scope, prop, 0, null];
      const tIdx = rawV.lastIndexOf('~');
      if (tIdx >= 0) {
        const m = rawV.slice(tIdx + 1);
        const parts = rawV.slice(0, tIdx).split('/').map((x) => (x === '~' ? null : x));
        const di = m.indexOf('-');
        return [scope, prop, di >= 0 ? [+m.slice(0, di), m.slice(di + 1) ? +m.slice(di + 1) : 1e9] : m, parts];
      }
      return [scope, prop, 0, prop === 'sink' ? +rawV : rawV];
    });
  }

  function applyDslPose(s, rules, c) {
    for (const [sc, prop, mode, val] of rules) {
      if (sc && (sc === 'C' ? c.isFelineRig : sc === 'K' ? !c.isFelineRig : sc === 'S' ? !c.isCat : sc === 'W' ? !c.isWhale : c.isWhale)) continue;
      let v = val;
      if (mode) {
        if (Array.isArray(mode)) v = val[c.lt >= mode[0] && c.lt < mode[1] ? 0 : 1];
        else if (mode === 'f') v = val[c.frameMod ? 0 : 1];
        else if (mode === 'c') v = val[c.clipMod ? 0 : 1];
        else if (mode === '4') v = val[c.phase4];
        else if (mode === '3') v = val[c.tickIdx % 3];
        else if (mode === 'l') v = val[c.lt % val.length];
        if (v === '') continue;
      }
      if (prop === 'extraSym') { if (!c.sym) s.extraSym = v; }
      else if (prop === 'forceSym') s.extraSym = v;
      else s[prop] = prop === 'sink' && v !== null ? +v : v;
    }
  }

  const POSE_RECIPES = {
    idle: null,
    squash(s, { isFelineRig, isWhale, p }) {
      s.shadow = 'w14'; s.body = 'squash'; s.legs = isWhale ? null : 'crouch';
      if (isFelineRig) { s.ears = 'nod'; s.eyes = 'half'; if (isWhale) s.paws = 'tuck'; } else s.eyes = shiftFrame(p.eyes.squint, 0, 1);
    },
    loaf(s, { isCat, isWhale, poseKey, tickIdx }) {
      if (!isCat && !isWhale) return;
      s.shadow = 'w14'; s.ears = 'loaf'; s.body = 'loaf'; s.legs = null;
      if (isWhale) s.paws = 'tuck';
      s.eyes = 'loafShut';
      s.tail = poseKey === 'sleep' || isWhale ? 'loaf' : floor(tickIdx / 4) % 2 ? 'loaf' : 'curl';
    },
    sleep(s, c) {
      if (c.isCat || c.isWhale) POSE_RECIPES.loaf(s, c);
      else if (c.isDragon) { s.shadow = 'w14'; s.body = 'squash'; s.ears = 'loaf'; s.eyes = 'shut'; s.legs = 'tuck'; s.paws = 'tuck'; s.tail = 'curl'; }
      else { s.body = 'squash'; s.eyes = 'shut'; s.legs = 'tuck'; }
    },
    walk(s, { isCat, isDragon, isWhale, tickIdx, opts }) {
      const b = floor(tickIdx / 2) % 4;
      if (isWhale) {
        s.legs = null;
        if (b % 2 === 0) s.sink = -1;
        s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
        s.paws = b < 2 ? 'flap' : 'none';
        s.tail = b < 2 ? 'puff' : 'sway';
        return;
      }
      s.legs = ['walkA', 'stand', 'walkB', 'stand'][b];
      if (b % 2 === 0) s.sink = 1;
      if (isCat) s.tail = b < 2 ? 'up' : 'sway';
      else if (isDragon) {
        s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
        s.paws = b % 2 === 0 ? 'cheer' : 'none';
        s.tail = b < 2 ? 'up' : 'sway';
      } else s.body = opts.dir === 'left' ? 'turnL' : 'turnR';
    },
    plant(s, { isFelineRig, lt, sym, p }) {
      s.legs = lt < 8 ? 'crouch' : 'stand';
      if (isFelineRig) {
        s.ears = 'nod'; s.body = lt < 8 ? 'squash' : 'stand'; s.eyes = lt >= 16 && lt <= 24 ? 'happy' : 'open';
        s.prop1 = pickStage(PLANT_STAGES_K, lt, 'wilt2'); s.prop2 = lt >= 17 && lt < 21 ? 'd1' : null;
      } else {
        s.body = lt < 8 ? 'squash2' : 'stand'; s.clawR = lt < 8 ? 'low' : 'stub';
        s.eyes = lt < 8 ? shiftFrame(p.eyes.open, 0, 3) : lt >= 16 && lt <= 24 ? 'happy' : lt > 24 ? 'half' : 'open';
        s.prop1 = pickStage(PLANT_STAGES_C, lt, 'wilt3');
        s.prop2 = lt >= 17 && lt < 21 ? 'd1' : lt >= 21 && lt < 23 ? 'd2' : null;
        s.extraSym = lt > 28 ? SYMS.sweat : sym;
      }
    },
    butterfly(s, { isFelineRig, lt, clipMod, sym }) {
      const lp = lt % 16 >= 8, r = lt >= 24 && lt <= 30;
      s.eyes = r ? 'happy' : lp ? 'openL' : 'openR';
      s.prop1 = r ? 'bfRest' : lp ? (clipMod ? 'bfLeftUp' : 'bfLeftDn') : clipMod ? 'bfUp' : 'bfDn';
      s.extraSym = r ? SYMS.spark : sym;
      if (isFelineRig) { s.ears = r ? 'nod' : 'stand'; s.tail = clipMod ? 'sway' : 'puff'; } else s.clawR = lt % 10 < 5 ? 'reach1' : 'stub';
    },
    onFire(s, { lt }) {
      const cool = lt >= 30;
      s.backProp = cool ? null : 'fire' + (lt < 5 ? 1 : lt < 10 ? 2 : 3) + (lt % 4);
      s.prop1 = 'mug'; s.eyes = 'open'; s.extraSym = cool ? PROPS.smoke : SYMS['fireSpark' + (lt % 3)];
    },
    siren(s, { isFelineRig, lt, clipMod }) {
      const x = floor(lt / 6) % 2 ? 'B' : '', i = lt % 4, bn = ['beamL', 'beamF', 'beamR', null][i];
      s.body = clipMod ? 'squash' : 'stand'; s.eyes = 'wide';
      s.prop1 = ['sirenL', 'sirenF', 'sirenR', 'sirenDim'][i] + x; s.prop2 = bn ? bn + x : null;
      s.extraSym = clipMod ? SYMS.bang : SYMS.sweat; if (isFelineRig) s.ears = 'airplane';
    },
    lookNod(s, { isFelineRig, lt, opts, sym }) {
      const fL = opts.dir === 'left', at = Number(opts.clipParam ?? (isFelineRig ? 9 : 5)), nod = lt >= at && lt < at + 2;
      s.body = fL ? 'turnL' : 'turnR'; s.eyes = nod ? 'happy' : fL ? 'openL' : 'openR';
      if (nod) { s.sink = 1; s.legs = 'crouch'; }
      s.extraSym = sym || (lt >= at + 2 && lt < at + 8 ? (isFelineRig ? SYMS.heart : SYMS.note) : null);
    },
    gaze(s, { isCat, isDragon, opts }) {
      const fL = opts.dir === 'left', up = opts.clipParam === 1;
      s.body = fL ? 'turnL' : 'turnR'; s.eyes = up ? (fL ? 'upL' : 'upR') : fL ? 'openL' : 'openR';
      if ((isCat || isDragon) && (opts.earTwitch === 'L' || opts.earTwitch === 'R')) s.ears = opts.earTwitch === 'L' ? 'twitchL' : 'twitchR';
    },
  };

  const ALL_POSE_KEYS = Array.from(new Set([...Object.keys(POSE_DSL), ...Object.keys(POSE_RECIPES), 'yawnStretch']));

  function resolvePart(dict, val) {
    return typeof val === 'string' ? dict[val] || null : val || null;
  }

  function buildClipLayers(kind, poseKey, tickIdx, opts = {}) {
    if (poseKey === 'yawnStretch') {
      const lt = Number(opts.clipTick ?? tickIdx);
      const first = lt < YAWN_STRETCH_SPLIT;
      return buildClipLayers(kind, first ? 'yawn' : 'stretch', tickIdx, {
        ...opts,
        clipTick: first ? lt : lt - YAWN_STRETCH_SPLIT,
      });
    }
    const isCat = kind === 'cat';
    const isDragon = kind === 'dragon';
    const isWhale = kind === 'whale';
    const isFelineRig = isCat || isDragon || isWhale;
    const p = isCat ? CAT_PARTS : isDragon ? DRAGON_PARTS : isWhale ? WHALE_PARTS : CLAWD_PARTS;
    const frameMod = tickIdx % 2;
    const phase4 = tickIdx % 4;
    const sym = opts.sym ? SYMS[opts.sym] : null;
    const lt = Number(opts.clipTick ?? tickIdx);
    const clipMod = lt % 2;
    const blinkStage = opts.blinkStage || (opts.blink ? 'closed' : null);

    const s = {
      backProp: null,
      shadow: opts.noShadow ? null : 'w12',
      body: 'stand',
      eyes: opts.eyeScan === -1 ? 'openL' : opts.eyeScan === 1 ? 'openR' : 'open',
      legs: isWhale ? null : 'stand',
      mouth: null,
      prop1: null,
      prop2: null,
      extraSym: sym,
      sink: 0,
      clawL: isFelineRig ? null : 'stub',
      clawR: isFelineRig ? null : 'stub',
      ears: isFelineRig ? 'stand' : null,
      paws: isFelineRig ? 'none' : null,
      tail: isFelineRig ? ['up', 'sway', 'curl', 'up'][phase4] : null,
    };

    const ctx = { isCat, isDragon, isWhale, isFelineRig, p, poseKey, tickIdx, lt, frameMod, clipMod, phase4, opts, sym };
    if (hasOwn(POSE_RECIPES, poseKey)) {
      if (POSE_RECIPES[poseKey]) POSE_RECIPES[poseKey](s, ctx);
    } else if (POSE_DSL[poseKey]) {
      applyDslPose(s, POSE_DSL[poseKey], ctx);
    }

    if (isFelineRig && s.body === 'squash' && s.ears === 'stand') s.ears = 'nod';
    if (isDragon && (poseKey === 'happy' || poseKey === 'pet')) s.paws = frameMod ? 'up' : 'cheer';
    if (isDragon && poseKey === 'peek') s.paws = 'tuck';
    if (isWhale && (poseKey === 'happy' || poseKey === 'pet') && !s.prop1) s.prop1 = frameMod ? 'whaleSpout1' : 'whaleSpout0';
    if (isWhale && poseKey === 'flat') s.tail = 'loaf';
    if (isFelineRig && SLOW_TAIL_POSES.has(poseKey)) {
      s.tail = opts.reduced ? 'up' : floor(tickIdx / 3) % 2 ? 'sway' : 'up';
    }
    if (poseKey === 'idle') {
      if (isCat) {
        if (opts.earTwitch === 'L') s.ears = 'twitchL';
        else if (opts.earTwitch === 'R') s.ears = 'twitchR';
      } else if (isDragon) {
        if (opts.earTwitch === 'L') s.ears = 'twitchL';
        else if (opts.earTwitch === 'R') s.ears = 'twitchR';
        if (opts.clawSnap) s.paws = 'cheer';
      } else if (isWhale) {
        if (opts.earTwitch) s.tail = 'puff';
        if (opts.clawSnap) s.paws = 'flap';
      } else {
        if (opts.clawSnap === 'L') s.clawL = 'open';
        else if (opts.clawSnap === 'R') s.clawR = 'open';
      }
      if (opts.breath) {
        s.sink = 1;
        if (!isWhale) s.legs = 'crouch';
        if (s.shadow) s.shadow = 'w14';
      }
    }
    if (isWhale && s.sink > 0) {
      if (s.body === 'stand') s.body = 'squash';
      s.sink = 0;
    }

    let backProp = resolvePart(PROPS, s.backProp);
    let shadow = resolvePart(p.shadow, s.shadow);
    let legs = resolvePart(p.legs, s.legs);
    let body = resolvePart(p.body, s.body);
    let mouth = resolvePart(p.mouth, s.mouth);
    let eyes = resolvePart(p.eyes, s.eyes);
    let prop1 = resolvePart(PROPS, s.prop1);
    let prop2 = resolvePart(PROPS, s.prop2);
    let extraSym = resolvePart(SYMS, s.extraSym) || (typeof s.extraSym === 'object' ? s.extraSym : null);

    if (blinkStage && BLINKABLE_POSES.has(poseKey)) {
      const eyeDx = eyes === p.eyes.open ? 0 : eyes === p.eyes.openL ? -1 : eyes === p.eyes.openR ? 1 : null;
      if (eyeDx !== null) eyes = shiftFrame(blinkStage === 'half' ? p.eyes.half : p.eyes.blink, eyeDx, 0);
    }

    if (!isFelineRig) {
      let clawL = resolvePart(p.clawL, s.clawL);
      let clawR = resolvePart(p.clawR, s.clawR);
      if (s.body === 'squash') {
        if (clawL === p.clawL.up) clawL = shiftFrame(clawL, 0, 2);
        if (clawR === p.clawR.up) clawR = shiftFrame(clawR, 0, 2);
      }
      if (s.sink) {
        body = shiftFrame(body, 0, s.sink);
        eyes = shiftFrame(eyes, 0, s.sink);
        clawL = shiftFrame(clawL, 0, s.sink);
        clawR = shiftFrame(clawR, 0, s.sink);
        mouth = shiftFrame(mouth, 0, s.sink);
      }
      let crystal = null;
      if (opts.crystal && !CRYSTAL_HIDE_POSES.has(poseKey) && !(extraSym && !CRYSTAL_OK_SYMS.has(extraSym))) {
        crystal = opts.crystalBob ? PROPS.iceCrystalHi : PROPS.iceCrystal;
      }
      return [backProp, shadow, legs, body, mouth, eyes, clawL, clawR, prop1, prop2, crystal, extraSym].filter(Boolean);
    }

    let ears = resolvePart(p.ears, s.ears);
    let paws = resolvePart(p.paws, s.paws);
    let tail = resolvePart(p.tail, s.tail);
    if (s.sink) {
      body = shiftFrame(body, 0, s.sink);
      ears = shiftFrame(ears, 0, s.sink);
      eyes = shiftFrame(eyes, 0, s.sink);
      paws = shiftFrame(paws, 0, s.sink);
      tail = shiftFrame(tail, 0, s.sink);
      mouth = shiftFrame(mouth, 0, s.sink);
    }
    return [backProp, shadow, tail, legs, body, mouth, ears, eyes, paws, prop1, prop2, extraSym].filter(Boolean);
  }

  const BLINK_SINGLE = ['half', 'closed', 'half'];
  const BLINK_DOUBLE = ['half', 'closed', 'half', 'closed', 'half'];
  // 迷你蟹眨眼帧缓存：把竖瞳 o 替换为暗面色 s
  const MINI_BLINK_CACHE = new WeakMap();
  function miniBlinkFrame(fr) {
    let out = MINI_BLINK_CACHE.get(fr);
    if (!out) {
      out = recolorFrame(fr, { o: 's' });
      MINI_BLINK_CACHE.set(fr, out);
    }
    return out;
  }

  // ── 纯几何碰撞与擦肩经过判定（供主宠自主散步 / 拖拽 / 单元契约共测） ──
  const CRAB_ENCOUNTER_SEQ = new WeakMap();

  function classifyPairEncounter(opts = {}) {
    const {
      xA = 0,
      yA = 0,
      walkingA = false,
      dirA = 1,
      xB = 0,
      yB = 0,
      walkingB = false,
      dirB = -1,
      contactDist = 42,
      verticalTol = 22,
    } = opts;
    if (abs(yA - yB) > verticalTol) return null;
    const dx = xB - xA;
    if (abs(dx) >= contactDist) return null;
    if (!walkingA && !walkingB) return null;
    const sign = dx >= 0 ? 1 : -1;
    const dA = dirA >= 0 ? 1 : -1;
    const dB = dirB >= 0 ? 1 : -1;

    // 1. 双向相向逼近 → 迎面轻撞 (bump)
    if (walkingA && walkingB && dA * sign > 0 && dB * sign < 0) {
      return { kind: 'bump', sign };
    }
    // 2. 单方朝静止伙伴靠近且尚未完全跨过 → 擦肩经过 (passBy)
    if (walkingA && !walkingB && dA * sign > 0 && abs(dx) >= 10) {
      return { kind: 'passBy', mover: 'A', stationary: 'B', dir: dA };
    }
    if (walkingB && !walkingA && dB * sign < 0 && abs(dx) >= 10) {
      return { kind: 'passBy', mover: 'B', stationary: 'A', dir: dB };
    }
    // 3. 同向行走且后方追上前车 → 超车擦肩经过 (passBy)
    if (walkingA && walkingB && dA === dB && abs(dx) >= 8) {
      const rearIsA = dA > 0 ? xA < xB : xA > xB;
      return {
        kind: 'passBy',
        mover: rearIsA ? 'A' : 'B',
        stationary: rearIsA ? 'B' : 'A',
        dir: dA,
      };
    }
    return null;
  }

  // ── 迷你三蟹舞台走廊漫步与碰钳/翻越经过逻辑 ─────────────────────────────
  function stepMiniCrabCorridor(crabs, opts = {}) {
    const minX = isFin(opts.minX) ? opts.minX : 2;
    const maxX = max(minX + 16, isFin(opts.maxX) ? opts.maxX : 220);
    const contactDist = isFin(opts.contactDist) ? opts.contactDist : 26;
    const nowTick = isFin(opts.nowTick) ? opts.nowTick : 0;
    const events = [];
    if (!Array.isArray(crabs) || crabs.length === 0) return events;

    let pairCounts = CRAB_ENCOUNTER_SEQ.get(crabs);
    if (!pairCounts) {
      pairCounts = new Map();
      CRAB_ENCOUNTER_SEQ.set(crabs, pairCounts);
    }

    // 1. 自由状态下的迷你蟹匀速漫步 + 走廊边界折返
    for (const mc of crabs) {
      if (!mc || mc.act) continue;
      if (!isFin(mc.px)) mc.px = isFin(mc.x) ? mc.x : minX;
      if ((mc.bumpUntilTick || -1) > nowTick) {
        mc.px = clamp(mc.px, minX, maxX);
        continue;
      }
      const spd = isFin(mc.speed) ? mc.speed : 1.0;
      mc.dir = mc.dir >= 0 ? 1 : -1;
      let next = mc.px + mc.dir * spd;
      if (next <= minX) {
        next = minX;
        mc.dir = 1;
      } else if (next >= maxX) {
        next = maxX;
        mc.dir = -1;
      }
      mc.px = next;
    }

    // 2. 两两检测接触：迎面交替触发 crabBump / crabPass；同向追及触发 crabPass
    for (let i = 0; i < crabs.length; i++) {
      const a = crabs[i];
      if (!a || a.act || (a.cooldownTick || -99) > nowTick) continue;
      for (let j = i + 1; j < crabs.length; j++) {
        const b = crabs[j];
        if (!b || b.act || (b.cooldownTick || -99) > nowTick) continue;
        const dx = b.px - a.px;
        if (abs(dx) >= contactDist) continue;
        const sign = dx >= 0 ? 1 : -1;
        const dA = a.dir >= 0 ? 1 : -1;
        const dB = b.dir >= 0 ? 1 : -1;
        const headOn = dA * sign > 0 && dB * sign < 0;
        const sameDirChase = dA === dB && abs(dx) >= 4;
        if (!headOn && !sameDirChase) continue;

        if (headOn) {
          const pairKey = [a.id, b.id].sort().join('-');
          const count = pairCounts.get(pairKey) || 0;
          pairCounts.set(pairKey, count + 1);
          if (count % 2 === 0) {
            a.px = clamp(a.px - sign * 3, minX, maxX);
            b.px = clamp(b.px + sign * 3, minX, maxX);
            a.dir = -sign;
            b.dir = sign;
            a.bumpUntilTick = nowTick + 3;
            b.bumpUntilTick = nowTick + 3;
            a.cooldownTick = nowTick + 8;
            b.cooldownTick = nowTick + 8;
            events.push({ type: 'crabBump', pair: `${a.id}-${b.id}` });
          } else {
            const vaulter = a;
            const yielded = b;
            vaulter.px = clamp(vaulter.px + vaulter.dir * 8, minX, maxX);
            vaulter.passHopUntilTick = nowTick + 4;
            yielded.blinkAt = nowTick;
            a.cooldownTick = nowTick + 9;
            b.cooldownTick = nowTick + 9;
            events.push({ type: 'crabPass', pair: `${vaulter.id}-${yielded.id}` });
          }
        } else {
          const rearIsA = dA > 0 ? a.px < b.px : a.px > b.px;
          const vaulter = rearIsA ? a : b;
          const yielded = rearIsA ? b : a;
          vaulter.px = clamp(vaulter.px + vaulter.dir * 8, minX, maxX);
          vaulter.passHopUntilTick = nowTick + 4;
          yielded.blinkAt = nowTick;
          a.cooldownTick = nowTick + 9;
          b.cooldownTick = nowTick + 9;
          events.push({ type: 'crabPass', pair: `${vaulter.id}-${yielded.id}` });
        }
        break;
      }
    }
    return events;
  }

  // ── Google 四色全息棱镜虹彩光谱插值 & 5 宠一维刚体防重叠 & 遇障决策纯函数 ──────
  const CHROMA_STOPS = [
    [0x42, 0x85, 0xf4], // #4285F4 Cobalt Blue
    [0x9b, 0x72, 0xcb], // #9B72CB Amethyst Iris
    [0xea, 0x43, 0x35], // #EA4335 Coral Red
    [0xfb, 0xbc, 0x04], // #FBBC04 Warm Amber
    [0x5c, 0xc6, 0xfc], // #5CC6FC Sky Cyan
  ];
  const CHROMA_HEX = ['#4285F4', '#9B72CB', '#EA4335', '#FBBC04', '#5CC6FC'];

  const CHROMA_CACHE = Object.create(null);

  function evalChromaColorAt(gx, gy, phase = 0, isShadow = false) {
    const sum = gx + gy;
    const pNorm = ((phase % 1) + 1) % 1;
    const pStep = round(pNorm * 12);
    const cacheable = Number.isInteger(sum) && sum >= -64 && sum <= 128 && abs(pNorm * 12 - pStep) < 1e-5;
    let cKey = 0;
    if (cacheable) {
      cKey = ((pStep % 12) << 9) | ((sum + 64) << 1) | (isShadow ? 1 : 0);
      const hit = CHROMA_CACHE[cKey];
      if (hit) return hit;
    }
    const raw = (sum * 0.068 - (cacheable ? (pStep % 12) / 12 : phase)) % 1;
    const u = (raw < 0 ? raw + 1 : raw) * CHROMA_STOPS.length;
    const i0 = floor(u) % CHROMA_STOPS.length;
    const i1 = (i0 + 1) % CHROMA_STOPS.length;
    const t = u - floor(u);
    const s = t * t * (3 - 2 * t);
    const c0 = CHROMA_STOPS[i0];
    const c1 = CHROMA_STOPS[i1];
    let r = c0[0] + (c1[0] - c0[0]) * s;
    let g = c0[1] + (c1[1] - c0[1]) * s;
    let b = c0[2] + (c1[2] - c0[2]) * s;
    if (isShadow) {
      r = r * 0.68 + 18 * 0.14;
      g = g * 0.68 + 22 * 0.14;
      b = b * 0.72 + 40 * 0.14;
    }
    const hex = (v) => clamp(round(v), 0, 255).toString(16).padStart(2, '0');
    const out = `#${hex(r)}${hex(g)}${hex(b)}`;
    if (cacheable) CHROMA_CACHE[cKey] = out;
    return out;
  }

  /**
   * 一维地面刚体防重叠与向空旷侧推挤分离求解器
   * 输入 bodies: Array<{ id: string, cx: number, halfW: number, locked?: boolean }>
   * 原地更新每个非 locked 角色的 cx，保证净间距 >= minGap（默认 6px）
   */
  function resolveGroundSeparation(bodies, stageMinX = 12, stageMaxX = 708, minGap = 6) {
    if (!Array.isArray(bodies) || bodies.length < 2) {
      if (Array.isArray(bodies) && bodies.length === 1 && !bodies[0].locked) {
        const b = bodies[0];
        b.cx = clamp(b.cx, stageMinX + b.halfW, stageMaxX - b.halfW);
      }
      return bodies;
    }
    const span = max(40, stageMaxX - stageMinX);
    const totalHalfW = bodies.reduce((s, b) => s + b.halfW * 2, 0);
    const maxFeasibleGap = bodies.length > 1 ? max(0, (span - totalHalfW) / (bodies.length - 1)) : minGap;
    const effGap = min(minGap, maxFeasibleGap);

    const ordered = bodies
      .map((b, idx) => ({ b, idx }))
      .sort((a, z) => (abs(a.b.cx - z.b.cx) > 0.01 ? a.b.cx - z.b.cx : a.idx - z.idx))
      .map((x) => x.b);

    for (const b of ordered) {
      if (!b.locked) {
        b.cx = clamp(b.cx, stageMinX + b.halfW, stageMaxX - b.halfW);
      }
    }

    for (let iter = 0; iter < 6; iter++) {
      let moved = false;
      for (let i = 0; i < ordered.length - 1; i++) {
        const left = ordered[i];
        const right = ordered[i + 1];
        const req = left.halfW + right.halfW + effGap;
        const dist = right.cx - left.cx;
        if (dist >= req - 0.01) continue;
        const overlap = req - dist;
        moved = true;
        if (left.locked && right.locked) continue;
        if (left.locked) {
          right.cx += overlap;
        } else if (right.locked) {
          left.cx -= overlap;
        } else {
          const leftRoom = max(0, left.cx - left.halfW - stageMinX);
          const rightRoom = max(0, stageMaxX - (right.cx + right.halfW));
          const sumRoom = leftRoom + rightRoom;
          const wRight = sumRoom > 1 ? rightRoom / sumRoom : 0.5;
          left.cx -= overlap * (1 - wRight);
          right.cx += overlap * wRight;
        }
        if (!left.locked) left.cx = clamp(left.cx, stageMinX + left.halfW, stageMaxX - left.halfW);
        if (!right.locked) right.cx = clamp(right.cx, stageMinX + right.halfW, stageMaxX - right.halfW);
      }
      // 二次单向扫掠消除靠墙挤压残余
      for (let i = 0; i < ordered.length - 1; i++) {
        const l = ordered[i];
        const r = ordered[i + 1];
        const req = l.halfW + r.halfW + effGap;
        if (r.cx - l.cx < req && !r.locked) {
          r.cx = min(stageMaxX - r.halfW, l.cx + req);
        }
      }
      for (let i = ordered.length - 1; i > 0; i--) {
        const l = ordered[i - 1];
        const r = ordered[i];
        const req = l.halfW + r.halfW + effGap;
        if (r.cx - l.cx < req && !l.locked) {
          l.cx = max(stageMinX + l.halfW, r.cx - req);
        }
      }
      if (!moved) break;
    }
    return bodies;
  }

  /**
   * 散步遇障三种灵动越障决策器：
   * - 'leapfrog': 抛物线撑跳越过对方头顶（峰值 ~26px）落到另一侧继续走
   * - 'autoPerch': 顺势轻跳坐上对方（或塔顶）头顶搭便车
   * - 'greetTurn': 驻足眨眼/拉墨镜偷瞄/挥魔杖闪星后礼貌转身
   */
  function chooseObstacleAction(opts = {}) {
    const canLeap = opts.canLeap !== false;
    const canPerch = !!opts.canPerch;
    const roll = isFin(opts.roll) ? opts.roll : random();
    if (canLeap && canPerch) {
      if (roll < 0.42) return 'leapfrog';
      if (roll < 0.74) return 'autoPerch';
      return 'greetTurn';
    }
    if (canLeap) return roll < 0.58 ? 'leapfrog' : 'greetTurn';
    if (canPerch) return roll < 0.52 ? 'autoPerch' : 'greetTurn';
    return 'greetTurn';
  }

  // ── 自由点选桌宠阵容编解码（向后兼容 5 预设 + dual 别名，单物种纯开关 0/1，主宠总数 <= 4，旧多数量自动夹紧）──
  const MASCOT_SPECIES_ORDER = ['c', 'k', 'd', 'w'];
  const MASCOT_MAX_PER_SPECIES = 1;
  const MASCOT_MAX_TOTAL = 4;
  const MASCOT_PRESET_MAP = {
    off: { c: 0, k: 0, d: 0, w: 0, minis: false },
    crab: { c: 1, k: 1, d: 0, w: 0, minis: false },
    dual: { c: 1, k: 1, d: 0, w: 0, minis: false },
    minis: { c: 1, k: 1, d: 0, w: 0, minis: true },
    quad: { c: 1, k: 1, d: 1, w: 1, minis: false },
    'quad-minis': { c: 1, k: 1, d: 1, w: 1, minis: true },
  };

  function parseMascotSpec(raw) {
    if (raw === false) return { c: 0, k: 0, d: 0, w: 0, minis: false };
    if (typeof raw !== 'string') return null;
    if (hasOwn(MASCOT_PRESET_MAP, raw)) return { ...MASCOT_PRESET_MAP[raw] };
    if (!raw.startsWith('r:') || raw.length <= 2) return null;
    const m = /^r:(?:([ckdw][0-4](?:,[ckdw][0-4])*)?(\+m)?)$/.exec(raw);
    if (!m) return null;
    const out = { c: 0, k: 0, d: 0, w: 0, minis: Boolean(m[2]) };
    const seen = new Set();
    let rawTotal = 0;
    let total = 0;
    if (m[1]) {
      for (const tok of m[1].split(',')) {
        const sp = tok[0];
        const cnt = Number(tok.slice(1));
        if (seen.has(sp) || !Number.isInteger(cnt) || cnt < 0 || cnt > 4) return null;
        seen.add(sp);
        rawTotal += cnt;
        const clamped = cnt > 0 ? 1 : 0;
        out[sp] = clamped;
        total += clamped;
      }
    }
    if (rawTotal > 6 || total > MASCOT_MAX_TOTAL) return null;
    return out;
  }

  function encodeMascotSpec(spec) {
    const src = spec && typeof spec === 'object' ? spec : {};
    const counts = { c: 0, k: 0, d: 0, w: 0 };
    let rem = MASCOT_MAX_TOTAL;
    for (const sp of MASCOT_SPECIES_ORDER) {
      const n = clamp(Number(src[sp]) > 0 ? 1 : 0, 0, min(MASCOT_MAX_PER_SPECIES, rem));
      counts[sp] = n;
      rem -= n;
    }
    const minis = Boolean(src.minis);
    const total = counts.c + counts.k + counts.d + counts.w;
    if (total === 0 && !minis) return 'off';
    if (counts.c === 1 && counts.k === 1 && counts.d === 0 && counts.w === 0) return minis ? 'minis' : 'crab';
    if (counts.c === 1 && counts.k === 1 && counts.d === 1 && counts.w === 1) return minis ? 'quad-minis' : 'quad';
    const parts = [];
    for (const sp of MASCOT_SPECIES_ORDER) {
      if (counts[sp] > 0) parts.push(sp + counts[sp]);
    }
    return 'r:' + parts.join(',') + (minis ? '+m' : '');
  }

  function normalizeMascotValue(raw, fallback = 'crab') {
    const parsed = parseMascotSpec(raw);
    return parsed ? encodeMascotSpec(parsed) : fallback;
  }

  function isValidMascotValue(raw) {
    return typeof raw === 'string' && parseMascotSpec(raw) !== null;
  }

  function mountDualMascotStage(hostEl, options = {}) {
    if (!hostEl) return null;
    const doc = hostEl.ownerDocument;
    const win = (doc?.defaultView) || (typeof window !== 'undefined' ? window : null);
    let hostSleep = false;
    let inspectState = null;
    let wb = false;
    const WB = 'data-ag-cs-win-blur';
    const PM = 'data-ag-prism-mode';
    const PP_OPEN = 'data-ag-pp-open';
    const PERF_M = 'data-ag-cs-perf-mode';
    const isDocHidden = () => !!(doc?.hidden);
    const isPerf = () => {
      const r = doc?.documentElement, pm = String(r?.dataset?.agCsPerfMode || r?.getAttribute?.(PERF_M) || '').trim().toLowerCase();
      return pm === 'performance' || pm === 'eco';
    };
    const isPpOpen = () => doc?.documentElement?.getAttribute?.(PP_OPEN) === '1' && isPerf();
    const isAttrB = () => {
      const root = doc?.documentElement;
      if (!root) return false;
      const val = isFn(root.getAttribute) ? root.getAttribute(WB) : null;
      if (val === '1') return true;
      if (val === '0') return false;
      return Boolean(isFn(root.hasAttribute) && root.hasAttribute(WB));
    };
    const isWindowBlurred = () => Boolean(isDocHidden() || isAttrB() || wb);
    const isHostSleeping = () => {
      if (hostSleep) return true;
      const root = doc?.documentElement;
      if (!root) return false;
      return isFn(root.getAttribute) && root.getAttribute(PM) === 'chat';
    };
    const readDpr = () => min((win?.devicePixelRatio) || 1, isPerf() ? 1 : 2);
    let dpr = readDpr();
    const rand = (a, b) => a + random() * (b - a);
    const ticksIn = (minMs, maxMs) => max(1, round(rand(minMs, maxMs) / TICK));

    let tickIdx = 0;
    let disposed = false;
    let parked = false;
    let vramReclaimed = false;
    const isHostDetached = () => !!(hostEl?.isConnected === false);
    const isVramSleepState = () => Boolean(disposed || parked || isDocHidden() || isHostSleeping() || isHostDetached());
    const NO_TR_ATTRS = 'translate=no,data-no-translate=true,data-ag-localization-skip=true,data-agy-no-translate=true,data-antigravity-zh-skip=1,data-ag-no-i18n=,data-ag-owned=1'.split(',').map((s) => s.split('='));
    const markNoTrOwned = (el) => {
      if (el?.setAttribute) for (const [k, v] of NO_TR_ATTRS) el.setAttribute(k, v);
      return el;
    };

    // prefers-reduced-motion（协同 data-ag-cs-ignore-rm 契约；无 matchMedia 安全降级 false）
    const IGN_RM = 'data-ag-cs-ignore-rm', MOT_A = 'data-ag-cs-motion';
    const getHopApi = () => win?.__agPrismMascotHop || G?.__agPrismMascotHop || null;
    const resolveRm = (v) => {
      const r = doc?.documentElement;
      return r?.getAttribute?.(MOT_A) === 'off' ? true : r?.getAttribute?.(IGN_RM) === '1' ? false : !!v;
    };
    let reducedMotion = false, reducedMq = null;
    const onReducedChange = (e) => {
      reducedMotion = resolveRm((e || reducedMq)?.matches);
      if (reducedMotion) freezeMotion(); else lastActivityAt = nowMs();
      syncHeartbeat();
    };
    try {
      if (win && isFn(win.matchMedia)) {
        reducedMq = win.matchMedia('(prefers-reduced-motion: reduce)');
        reducedMotion = resolveRm(reducedMq?.matches);
        if (isFn(reducedMq?.addEventListener)) reducedMq.addEventListener('change', onReducedChange);
        else if (isFn(reducedMq?.addListener)) reducedMq.addListener(onReducedChange);
      }
    } catch { reducedMotion = false; reducedMq = null; }
    if (options.reducedMotion !== undefined) reducedMotion = resolveRm(options.reducedMotion);

    // 统一托管的延时器（剧目分镜 / 起跳预备），dispose 时全部清理
    const pendingTimers = new Set();
    const later = (ms, fn) => {
      const id = setTimeout(() => {
        pendingTimers.delete(id);
        if (!disposed) fn();
      }, ms);
      pendingTimers.add(id);
      return id;
    };

    const fillKeys = (o, keys, val) => { for (const k of keys.split(',')) o[k] = val; return o; };
    const createActorState = (id, kind, label, phaseTicks, phaseOff = 0) => {
      const a = {
        id, kind, label, pose: 'idle', phaseOff,
        nextBlinkTick: phaseTicks + ticksIn(2400, 6000),
        nextBreathTick: phaseTicks + ticksIn(2800, 4200),
        nextTwitchTick: phaseTicks + ticksIn(6000, 10000),
        nextSnapTick: phaseTicks + ticksIn(8000, 12000),
        nextGlanceAt: nowMs() + phaseTicks * TICK + rand(3000, 7000),
        walkStepTick: -1,
        lastRender: fillKeys({ cw: 0, ch: 0 }, 'poseKey,frameIdx,flip,tintState,tyPx,sqW,sqH,lastRot,clipBottomY', null),
      };
      fillKeys(a, 'x,y,vx,vy,rot,overrideUntil,overrideRot,clipStartTick,symUntil,flying,throws,lastThrowAt,pokeCount,lastPokeAt,nodY,nodUntil,eyeScan,seqStartTick,glanceDir,glanceUntil,balRot,passBoostUntil,lastDomRot', 0);
      fillKeys(a, 'sqx,sqy,patrolDir,twitchLen', 1);
      fillKeys(a, 'blinkTick,breathTick,twitchTick,snapTick,forceTwitchStart', -99);
      fillKeys(a, 'overridePose,sym,stackedOn,el,canvas,seq,seqThen,faceDir,clipParam,prevX,lastFx,lastSq,lastDomX,lastDomY,lastDomZ', null);
      fillKeys(a, 'dragging,ballisticActive,mirror,blinkDouble,glanceSecond', false);
      fillKeys(a, 'twitchSide,snapSide,forceTwitchSide', 'R');
      return a;
    };

    // 物种挂载顺序保持 k(cat) -> c(clawd) -> d(dragon) -> w(whale)，100% 兼容原有 ['cat','clawd'] / ['cat','clawd','dragon','whale'] 断言
    const SPECIES_DEF = [
      { key: 'k', kind: 'cat', label: 'Gemini Cat', basePhase: 14 },
      { key: 'c', kind: 'clawd', label: 'Claude Clawd', basePhase: 0 },
      { key: 'd', kind: 'dragon', label: 'GPT Dragon', basePhase: 23 },
      { key: 'w', kind: 'whale', label: 'DeepSeek Whale', basePhase: 31 },
    ];
    const buildRosterSpecs = (r) => {
      const specs = [];
      for (const sd of SPECIES_DEF) {
        if (!(Number(r[sd.key]) > 0)) continue;
        specs.push({
          id: sd.kind,
          kind: sd.kind,
          label: sd.label,
          phaseTicks: sd.basePhase,
          phaseOff: specs.length * 4 + (sd.key === 'k' ? 4 : sd.key === 'd' ? 7 : sd.key === 'w' ? 10 : 0),
        });
      }
      return specs;
    };
    const resolveInitialRoster = (opts) => {
      if (opts.mascot !== undefined) {
        const parsed = parseMascotSpec(opts.mascot);
        if (parsed) return parsed;
      }
      const q = !!opts.quadEnabled;
      return { c: 1, k: 1, d: q ? 1 : 0, w: q ? 1 : 0, minis: !!opts.miniPileEnabled };
    };
    let roster = resolveInitialRoster(options);
    let mascotSpec = encodeMascotSpec(roster);
    const actors = Object.create(null);
    let activeIds = [];
    for (const sp of buildRosterSpecs(roster)) {
      actors[sp.id] = createActorState(sp.id, sp.kind, sp.label, sp.phaseTicks, sp.phaseOff);
      activeIds.push(sp.id);
    }

    const miniCrabs = [
      { id: 'cowboy', x: 16, dir: 1 },
      { id: 'shades', x: 76, dir: -1 },
      { id: 'wizard', x: 136, dir: 1 },
    ];
    miniCrabs.forEach((mc, idx) => {
      mc.kind = 'mini';
      mc.blinkAt = -99;
      mc.nextBlink = ticksIn(1500, 6000);
      mc.lastX = mc.px = mc.x;
      mc.speed = [1.05, 0.86, 1.18][idx] || 1.0;
      fillKeys(mc, 'y,vx,vy,rot,balRot,flying,perchUntil,lastDomRot', 0);
      fillKeys(mc, 'bumpUntilTick,passHopUntilTick,cooldownTick', -1);
      fillKeys(mc, 'dragging,ballisticActive,mirror', false);
      fillKeys(mc, 'stackedOn,leap,act,lastDomX,lastDomY,lastDomZ,lastFrameKey', null);
    });

    const rAF =
      (win && isFn(win.requestAnimationFrame) && win.requestAnimationFrame.bind(win)) ||
      (typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (fn) => later(16, () => fn(nowMs())));

    const CHROMA_STORE_KEY = '__op_chroma_v1';
    const getStorage = () => {
      try {
        return options.storage || (win?.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      } catch {
        return null;
      }
    };
    const readChromaSaved = () => {
      try {
        const st = getStorage();
        return Boolean(st?.getItem(CHROMA_STORE_KEY) === '1');
      } catch {
        return false;
      }
    };
    const writeChromaSaved = (on) => {
      try {
        const st = getStorage();
        if (!st) return;
        if (on) st.setItem(CHROMA_STORE_KEY, '1');
        else if (isFn(st.removeItem)) st.removeItem(CHROMA_STORE_KEY);
        else st.setItem(CHROMA_STORE_KEY, '0');
      } catch {
        /* 忽略存储受限环境 */
      }
    };

    const normalizeCamp = (c) => (c === 'claude' || c === 'gemini' || c === 'gpt' || c === 'deepseek' ? c : 'gemini');
    let camp = normalizeCamp(options.camp);
    let quadEnabled = roster.d > 0 || roster.w > 0;
    const activeMainIds = () => activeIds;
    const activeMainActors = () => activeIds.map((id) => actors[id]).filter(Boolean);
    const CAMP_TO_KIND = { claude: 'clawd', gemini: 'cat', gpt: 'dragon', deepseek: 'whale' };
    const campActors = (targetCamp = camp) => {
      const k = CAMP_TO_KIND[targetCamp] || 'cat';
      return activeMainActors().filter((a) => a.kind === k);
    };
    const workingActors = () => {
      const matched = campActors(camp);
      if (matched.length) return matched;
      const all = activeMainActors();
      return all.length ? [all[0]] : [];
    };
    const isWorkingActor = (a) => Boolean(a && workingActors().includes(a));
    const leaderActor = () => workingActors()[0] || null;
    const partnerActor = () => {
      const list = activeMainActors();
      if (!list.length) return null;
      const ws = workingActors();
      const nonWorker = list.find((a) => !ws.includes(a));
      if (nonWorker) return nonWorker;
      const lead = ws[0] || list[0];
      return list.find((a) => a !== lead) || lead;
    };
    let streaming = !!options.streaming;
    let streamTier = Number(options.streamTier || 2);
    let hasError = !!options.hasError;
    let yieldMode = options.yieldMode || 'none';
    let leapOffsetY = Number(options.leapOffsetY || 0);
    let popoverRightWidth = Number(options.popoverRightWidth || 0);
    let miniPileEnabled = !!roster.minis;
    let orchestrator = !!options.orchestrator;
    let prismaticCoat = readChromaSaved();
    const sharedSessionGates =
      !options.storage && hostEl && typeof hostEl === 'object'
        ? (hostEl.__opChromaGates || (hostEl.__opChromaGates = { tuned: false, forged: false }))
        : { tuned: false, forged: false };
    const chromaGates = sharedSessionGates;
    const chromaTapTimes = [];
    let chromaPhase = 0;
    const chromaSparks = [];
    let fxCanvasCleared = true;

    // 打盹生态：45s（深夜 30s）无用户操作 → 哈欠 → 打盹；任何操作唤醒
    const DOZE_AFTER_MS = 45000;
    const DOZE_AFTER_NIGHT_MS = 30000;
    let dozing = false;
    let lastActivityAt = nowMs();
    let lastHandoffAt = 0;
    let duetUntil = 0;
    let lastCrabStepTick = -1;
    const pairCooldowns = new Map();
    const canTriggerPair = (key, now, cdMs) => {
      const until = pairCooldowns.get(key) || 0;
      if (now < until) return false;
      pairCooldowns.set(key, now + cdMs);
      return true;
    };
    let lastInteraction = { type: null, pair: null, at: 0, tick: -1 };
    const recordInteraction = (type, pair, now = nowMs()) => {
      lastInteraction = { type, pair, at: now, tick: tickIdx };
    };
    let pauseTimer = 0;
    let theaterTimer = 0;
    let theaterCursor = 0;
    let tickTimer = null;
    let currentTickMs = 0;
    let lastMiniDisplay = null;
    const rim = { on: false, x: -9999, s: 0, t: 'default', d: true };
    let rimSig = '0';
    const perfStats = {
      canvasDraws: 0,
      canvasSkips: 0,
      domTransformWrites: 0,
      domTransformSkips: 0,
    };

    const CANVAS_W = 96, CANVAS_H = 84, OX = 8, OY = 17, PEEK_Y = 7, MINI_PEEK_Y = 2;
    if (isFn(hostEl.replaceChildren)) hostEl.replaceChildren();
    else if (isFn(hostEl.removeChild)) { let c; while ((c = hostEl.firstChild || hostEl.children?.[0])) hostEl.removeChild(c); }
    else if (Array.isArray(hostEl.children)) hostEl.children.length = 0;

    const zeroCv = (cv, drop) => {
      if (!cv) return;
      cv.width = cv.height = 0;
      if (drop) {
        cv._ctx = null;
        if (cv.__agRotOff) { zeroCv(cv.__agRotOff, 1); cv.__agRotOff = null; }
      }
    };
    const rmNode = (n) => {
      if (!n) return;
      if (isFn(n.remove)) n.remove();
      else if (n.parentNode?.removeChild) n.parentNode.removeChild(n);
      else if (hostEl?.removeChild) try { hostEl.removeChild(n); } catch {}
    };

    const miniGroupEl = markNoTrOwned(doc.createElement('div'));
    miniGroupEl.className = 'ag-v2-mini-pile';
    if (miniGroupEl.style) miniGroupEl.style.zIndex = 'auto';
    hostEl.appendChild(miniGroupEl);
    const mountMiniDom = (mc) => {
      if (mc.canvas) return;
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-mini-crab-canvas';
      cv.width = round(40 * dpr); cv.height = round(32 * dpr);
      cv.dataset.miniCrab = mc.id;
      if (cv.style) Object.assign(cv.style, { pointerEvents: 'auto', cursor: 'grab', touchAction: 'none', transformOrigin: '20px 26px' });
      miniGroupEl.appendChild(cv);
      mc.canvas = mc.el = cv;
      mc._ctx = isFn(cv.getContext) ? (cv._ctx = cv.getContext('2d')) : null;
      mc.lastFrameKey = null;
    };
    const unmountMiniDom = (mc) => {
      if (!mc.canvas && !mc.el) return;
      if (isFn(mc._pointerCleanup)) {
        const idx = cleanups.indexOf(mc._pointerCleanup);
        if (idx >= 0) cleanups.splice(idx, 1);
        try { mc._pointerCleanup(); } catch {}
        mc._pointerCleanup = null;
      }
      zeroCv(mc.canvas, true); rmNode(mc.canvas || mc.el);
      mc.canvas = mc._ctx = mc.el = mc.lastFrameKey = mc.lastDomX = mc.lastDomY = mc.lastDomZ = null;
      mc.lastDomRot = 0; mc.lastDomDirect = mc.lastDomDrag = undefined;
    };
    const syncMiniDom = (bindPtr = true) => {
      for (const mc of miniCrabs) {
        if (miniPileEnabled) {
          const had = !!mc.canvas;
          mountMiniDom(mc);
          if (!had && (vramReclaimed || isVramSleepState())) zeroCv(mc.canvas);
          if (bindPtr && !mc._pointerCleanup && mc.el) bindEntityPointer(mc);
        } else unmountMiniDom(mc);
      }
    };
    if (miniPileEnabled) miniCrabs.forEach(mountMiniDom);

    const createActorDom = (actor, beforeNode = null) => {
      if (actor.el) return;
      const btn = markNoTrOwned(doc.createElement('div'));
      btn.className = 'ag-v2-mascot-actor';
      for (const [k, v] of [['data-mascot-id', actor.id], ['data-no-press-spring', '1'], ['role', 'button'], ['tabindex', '-1'], ['aria-label', actor.label]]) btn.setAttribute(k, v);
      const cv = markNoTrOwned(doc.createElement('canvas'));
      cv.className = 'ag-v2-mascot-canvas';
      cv.width = round(CANVAS_W * dpr);
      cv.height = round(CANVAS_H * dpr);
      if (cv.style) cv.style.transformOrigin = `${(OX + 8) * PX}px ${(OY + 10) * PX}px`;
      btn.appendChild(cv);
      actor.el = btn;
      actor.canvas = cv;
      actor._ctx = isFn(cv.getContext) ? (cv._ctx = cv.getContext('2d')) : null;
      if (beforeNode?.parentNode === hostEl && isFn(hostEl.insertBefore)) hostEl.insertBefore(btn, beforeNode);
      else hostEl.appendChild(btn);
    };

    for (const a of activeMainActors()) createActorDom(a);

    const fxCanvas = markNoTrOwned(doc.createElement('canvas'));
    fxCanvas.className = 'ag-v2-chroma-fx';
    const releaseFxCanvas = () => {
      fxCanvas.width = fxCanvas.height = 0;
      if (fxCanvas.style) { fxCanvas.style.width = fxCanvas.style.height = '0px'; fxCanvas.style.display = 'none'; }
      fxCanvasCleared = true;
    };
    if (fxCanvas.style) Object.assign(fxCanvas.style, { position: 'absolute', left: '0', bottom: '0', pointerEvents: 'none', zIndex: '42', imageRendering: 'pixelated' });
    releaseFxCanvas();
    hostEl.appendChild(fxCanvas);

    // 右侧角落微缩像素栖息地摆件（11 款 crispEdges SVG + 纯 GPU 三层氛围光，0 Canvas 0 innerHTML）
    const habStyleTok = {};
    ensureHabitatStyle(doc, habStyleTok);
    const habitatEl = markNoTrOwned(doc.createElement('div'));
    habitatEl.className = 'ag-v2-habitat-prop';
    habitatEl.setAttribute('aria-hidden', 'true');
    if (habitatEl.style) Object.assign(habitatEl.style, { position: 'absolute', right: '28px', bottom: '2px', width: '24px', height: '30px', pointerEvents: 'none', overflow: 'visible', zIndex: '14', imageRendering: 'pixelated', backgroundRepeat: 'no-repeat', backgroundSize: '24px 30px' });
    hostEl.appendChild(habitatEl);
    let habitatPreview = 'auto', scheduleWatchUntil = 0, lastHabitatKey = '';
    const habitatSeed = isFin(options.habitatSeed) ? floor(Number(options.habitatSeed)) : floor(random() * 60);
    const getWallNow = isFn(options.getNow) ? options.getNow : () => Date.now();
    const habSvgCache = {};
    const resolveHabitatMode = () => (habitatPreview !== 'auto' ? habitatPreview : resolveHabitatModeForTime(getWallNow(), habitatSeed, scheduleWatchUntil));
    const isLightTheme = () => doc?.documentElement?.getAttribute?.('data-ag-cs-theme') === 'light';
    const resolveHabitatToneKey = (lightKind, dark) => {
      if (lightKind === 'warm') return 'amber';
      const r = doc?.documentElement, acc = r?.getAttribute?.('data-ag-cs-accent') || 'follow';
      if (acc === 'cobalt' || acc === 'iris' || acc === 'amber' || acc === 'mono') return acc;
      const pal = r?.getAttribute?.('data-ag-cs-palette') || 'obsidian';
      return pal === 'warm' || pal === 'claude' || (!dark && pal === 'obsidian' && r?.getAttribute?.('data-ag-cs-light-preset') === 'alabaster') ? 'warm' : 'default';
    };
    const evalActorHabLight = (a, mode = resolveHabitatMode()) => {
      const lightKind = HABITAT_LIGHT_KIND[mode] || null;
      if (!a || !lightKind) return { lv: 0, dir: 0, tone: 'amber', dark: true, strength: 0 };
      const habX = max(24, readStageWidth() - 40), dxH = getEntWorldCx(a) - habX;
      const fy = a.stackedOn ? computeWorldFootY(a) : (a.y || 0);
      const dist = max(0, 1 - abs(dxH) / 240), vert = max(0, 1 - abs(fy) / 56), dark = !isLightTheme();
      const strength = dist * (0.45 + 0.55 * dist) * vert * (dark ? 1 : 0.55);
      const lv = round(strength * 10);
      return { lv, dir: lv > 0 ? clamp(round(-dxH / 42), -2, 2) : 0, tone: resolveHabitatToneKey(lightKind, dark), dark, strength: round(strength * 100) / 100 };
    };
    const buildHabitatSvgUri = (mode) => {
      if (habSvgCache[mode]) return habSvgCache[mode];
      const spr = PROPS[HABITAT_MODES.includes(mode) ? 'hab' + mode[0].toUpperCase() + mode.slice(1) : 'habCactus'];
      if (!spr || !spr.rows) return '';
      const cell = 3, oy = max(0, floor(30 / cell) - spr.rows.length), pal = PALETTES.clawd, rects = [];
      for (let ry = 0; ry < spr.rows.length; ry++) {
        const row = spr.rows[ry], py = (oy + spr.oy + ry) * cell;
        for (let rx = 0; rx < row.length; rx++) {
          const ch = row[rx], col = ch !== '.' && ch !== ' ' ? pal[ch] : '';
          if (!col) continue;
          let r = 1;
          while (rx + r < row.length && row[rx + r] === ch) r++;
          rects.push(`<rect x="${(spr.ox + rx) * cell}" y="${py}" width="${cell * r}" height="${cell}" fill="${col}"/>`);
          rx += r - 1;
        }
      }
      return (habSvgCache[mode] = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="30" viewBox="0 0 24 30" shape-rendering="crispEdges">${rects.join('')}</svg>`)}")`);
    };
    const renderHabitatProp = (force = false) => {
      if (isVramSleepState()) return;
      const mode = resolveHabitatMode();
      if (!force && mode === lastHabitatKey) return;
      lastHabitatKey = mode;
      const uri = buildHabitatSvgUri(mode);
      if (uri && habitatEl.style) habitatEl.style.backgroundImage = uri;
      habitatEl.setAttribute('data-habitat-mode', mode);
      const lk = HABITAT_LIGHT_KIND[mode] || '';
      if (lk) habitatEl.setAttribute('data-habitat-light', lk);
      else habitatEl.removeAttribute?.('data-habitat-light');
    };
    renderHabitatProp(true);

    const resizeStageCvs = () => {
      for (const a of activeMainActors()) {
        if (a?.canvas) { a.canvas.width = round(CANVAS_W * dpr); a.canvas.height = round(CANVAS_H * dpr); }
        if (a?.lastRender) a.lastRender.poseKey = null;
      }
      for (const mc of miniCrabs) {
        if (mc.canvas) { mc.canvas.width = round(40 * dpr); mc.canvas.height = round(32 * dpr); }
        mc.lastFrameKey = null;
      }
    };

    // ── A1 VRAM 0x0 回收与唤醒恢复（document.hidden / park / hostSleep / detached） ──
    const reclaimStageVram = () => {
      if (vramReclaimed) return;
      vramReclaimed = true;
      releaseFxCanvas();
      for (const a of activeMainActors()) {
        zeroCv(a?.canvas);
        if (a?.lastRender) { a.lastRender.poseKey = null; a.lastRender.cw = a.lastRender.ch = 0; }
      }
      for (const mc of miniCrabs) { zeroCv(mc.canvas); mc.lastFrameKey = null; }
    };

    const restoreStageVram = () => {
      const mains = activeMainActors();
      const mainsOk = mains.every((a) => a.canvas && a.canvas.width > 0);
      const minisOk = !miniPileEnabled || miniCrabs.every((mc) => mc.canvas && mc.canvas.width > 0);
      if (!vramReclaimed && mainsOk && minisOk) return false;
      dpr = readDpr();
      vramReclaimed = false;
      resizeStageCvs();
      lastHabitatKey = '';
      return true;
    };

    // ── 多宠统一图腾塔拓扑、抽底重力补位与地面刚体防重叠核心 ─────────────────
    const miniById = new Map(miniCrabs.map((m) => [m.id, m]));
    const getEnt = (id) => (hasOwn(actors, id) ? actors[id] : miniById.get(id) || null);
    const isMiniEnt = (ent) => Boolean(ent?.kind === 'mini');
    const entHalfW = (ent) => (isMiniEnt(ent) ? 13 : 22);
    const mountStepH = (holderId) => (hasOwn(actors, holderId) ? 26 : 16);
    const allActiveEnts = () => (miniPileEnabled ? [...activeMainActors(), ...miniCrabs] : activeMainActors());
    const maxTowerDepthAllowed = () => activeMainActors().length + (miniPileEnabled ? miniCrabs.length : 0);

    const syncStageDpr = () => {
      const nextDpr = readDpr();
      if (nextDpr === dpr) return false;
      dpr = nextDpr;
      resizeStageCvs();
      return true;
    };

    const cleanups = [];
    const MASCOT_DRAG_ATTR = 'data-ag-cs-mascot-drag';
    const RESIZE_ATTR = 'data-ag-cs-resizing';
    let rootMascotDragAttr = false;
    const syncMascotDragRootAttr = () => {
      const anyDragging =
        !disposed &&
        (activeMainActors().some((a) => !!a.dragging) ||
          miniCrabs.some((mc) => !!mc.dragging));
      if (rootMascotDragAttr === anyDragging) return;
      rootMascotDragAttr = anyDragging;
      const htmlEl = doc?.documentElement;
      if (!htmlEl) return;
      try {
        if (anyDragging) htmlEl.setAttribute?.(MASCOT_DRAG_ATTR, '1');
        else htmlEl.removeAttribute?.(MASCOT_DRAG_ATTR);
      } catch {}
    };
    const initHostW = hostEl.clientWidth;
    let hasMeasuredHostWidth = typeof initHostW === 'number' && initHostW > 0;
    let cachedHostWidth = hasMeasuredHostWidth ? initHostW : 0;
    const isMockHostWidth = hasOwn(hostEl, 'clientWidth');
    let pdOn = false, reboundTm = null, resizeRaf = 0, pendPrevW = 0, pendNextW = 0;
    const isStageResizing = () =>
      Boolean(pdOn || (doc?.documentElement && doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1'));
    const snapRot = (deg) => {
      const v = Number(deg) || 0;
      return abs(v) < 0.05 ? 0 : round(v * 100) / 100;
    };
    const applyMiniTransform = (mc, tx, ty, tz, rot = 0) => {
      const dom = mc.canvas || mc.el;
      if (!dom || !dom.style) return;
      const nextRot = snapRot(rot);
      if (mc.lastDomX !== tx || mc.lastDomY !== ty || mc.lastDomRot !== nextRot) {
        mc.lastDomX = tx;
        mc.lastDomY = ty;
        mc.lastDomRot = nextRot;
        dom.style.transform = nextRot
          ? `translate3d(${tx}px, ${ty}px, 0) rotate(${nextRot}deg)`
          : `translate3d(${tx}px, ${ty}px, 0)`;
        perfStats.domTransformWrites += 1;
      } else {
        perfStats.domTransformSkips += 1;
      }
      if (tz != null && mc.lastDomZ !== tz) {
        mc.lastDomZ = tz;
        dom.style.zIndex = tz;
      }
    };
    if (win && isFn(win.addEventListener)) {
      const onPd = () => { pdOn = true; }, onPu = () => { pdOn = false; }, pOpt = { capture: true, passive: true };
      win.addEventListener('pointerdown', onPd, pOpt);
      win.addEventListener('pointerup', onPu, pOpt);
      win.addEventListener('pointercancel', onPu, pOpt);
      win.addEventListener('blur', onPu);
      cleanups.push(() => {
        if (reboundTm) { clearTimeout(reboundTm); pendingTimers.delete(reboundTm); reboundTm = null; }
        if (resizeRaf) { try { win.cancelAnimationFrame?.(resizeRaf); } catch {} resizeRaf = 0; }
        win.removeEventListener('pointerdown', onPd, pOpt);
        win.removeEventListener('pointerup', onPu, pOpt);
        win.removeEventListener('pointercancel', onPu, pOpt);
        win.removeEventListener('blur', onPu);
      });
    }
    const maxXFor = (w) => max(8, max(96, w - 14 - (popoverRightWidth > 0 ? min(w - 150, popoverRightWidth + 16) : 0)) - 80);
    const miniZ = (m) => (yieldMode === 'peek' ? '8' : m.dragging ? '39' : m.stackedOn ? String(25 + getStackDepth(m.id) * 2) : '25');
    const syncTower = (a, now = nowMs()) => {
      if (isMiniEnt(a)) {
        const dom = a.canvas || a.el;
        if (dom) {
          const direct = syncDirectMotionDomAttr(a, dom);
          const tx = snapCoord(isFin(a.px) ? a.px : a.x, direct);
          const ty = snapCoord((a.y || 0) + (yieldMode === 'peek' && !a.dragging ? MINI_PEEK_Y : 0), direct);
          applyMiniTransform(a, tx, ty, miniZ(a), a.dragging || a.ballisticActive ? a.rot : 0);
        }
      } else {
        applyActorTransform(a, now);
      }
      for (const cid of getTowerMembers(a.id)) {
        if (cid === a.id) continue;
        const r = getEnt(cid);
        if (!r) continue;
        if (isMiniEnt(r)) {
          const dom = r.canvas || r.el;
          if (!dom) continue;
          const direct = syncDirectMotionDomAttr(r, dom);
          const tx = snapCoord(getEntWorldCx(a) - 32, direct);
          const ty = snapCoord(computeWorldFootY(r) + (yieldMode === 'peek' && !r.dragging ? PEEK_Y : 0), direct);
          r.px = tx;
          r.lastX = round(tx);
          applyMiniTransform(r, tx, ty, miniZ(r), 0);
        } else {
          applyActorTransform(r, now);
        }
      }
    };
    const freeMain = (a) => !!(a?.el && !a.dragging && !a.stackedOn);
    const applyReboundGlide = (a) => {
      if (reducedMotion) return;
      const now = nowMs();
      for (const cid of getTowerMembers(a.id)) {
        const ent = getEnt(cid);
        if (ent?.el?.style) {
          const seq = (ent.glideSeq = (ent.glideSeq || 0) + 1);
          ent.glideUntil = now + 320;
          ent.el.style.transition = 'transform 320ms cubic-bezier(.22,1,.36,1)';
          later(340, () => {
            if (!disposed && ent.glideSeq === seq && ent.el?.style && !ent.lastDomDirect && ent.el.style.transition.includes('320ms')) {
              ent.el.style.transition = '';
              ent.glideUntil = 0;
            }
          });
        }
      }
    };
    const launchRebound = (a, targetCapX) => {
      if (disposed || !freeMain(a) || !a.sideEdgeSnap || a.sidePushOriginX == null) return;
      const ox = a.sidePushOriginX;
      const fm = maxXFor(max(readStageWidth(), cachedHostWidth));
      const tx = max(8, min(ox, targetCapX, fm));
      const dist = tx - a.x;
      a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = 0; a.sideEdgeDirectUntil = 0;
      if (dist >= 28 && !reducedMotion && !findDirectRider(a.id)) {
        const vy0 = -clamp(4.4 + dist / 220, 4.6, 8.2);
        let svy = vy0, sy = 0, sb = 0, sGain = 0, sMul = 1;
        for (let t = 0; t < 160; t++) {
          svy += 0.44;
          sMul *= 0.988;
          svy *= 0.988;
          sy += svy;
          sGain += sMul;
          if (sy >= 0) {
            sy = 0;
            if (abs(svy) > 2.4 && sb < 2) {
              svy = -svy * 0.36;
              sMul *= 0.82;
              sb += 1;
            } else break;
          }
        }
        const vx0 = dist / max(1, sGain);
        startBallistic(a, vx0, vy0, { noSnap: true, reboundTargetX: tx, reboundNoBump: true });
        renderAllFrames();
      } else if (tx > a.x + 1) {
        a.x = tx;
        syncTower(a);
        applyReboundGlide(a);
      } else {
        syncTower(a);
      }
    };
    const scheduleRebound = () => {
      if (reboundTm) { clearTimeout(reboundTm); pendingTimers.delete(reboundTm); reboundTm = null; }
      reboundTm = later(120, () => {
        reboundTm = null;
        if (isStageResizing()) return;
        const fm = maxXFor(max(readStageWidth(), cachedHostWidth));
        const mains = activeMainActors();
        const list = mains
          .filter((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)
          .sort((u, v) => v.sidePushOriginX - u.sidePushOriginX);
        let capX = fm;
        const targets = list.map((a) => {
          const tx = clamp(capX, 8, a.sidePushOriginX);
          capX = max(8, tx - 56);
          return { a, tx };
        });
        targets.forEach(({ a, tx }, idx) => (idx ? later(55 * idx, () => launchRebound(a, tx)) : launchRebound(a, tx)));
      });
    };
    const onStageResizeReleased = () => {
      if (disposed || isStageResizing()) return;
      const mains = activeMainActors();
      const snapped = mains
        .filter((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)
        .sort((u, v) => v.sidePushOriginX - u.sidePushOriginX);
      if (!snapped.length) return;
      let capX = maxXFor(max(readStageWidth(), cachedHostWidth));
      let needReb = false;
      for (const a of snapped) {
        const tx = clamp(capX, 8, a.sidePushOriginX);
        capX = max(8, tx - 56);
        if (tx > a.x + 2) needReb = true;
      }
      if (needReb) {
        scheduleRebound();
      } else {
        for (const a of snapped) {
          a.sideEdgeDirectUntil = 0;
          syncDirectMotionDomAttr(a, a.el);
        }
      }
    };
    const handleStageWidthResize = (prevW, nw) => {
      if (disposed || !isFin(nw) || nw <= 0 || nw === prevW) return;
      const now = nowMs(), nextMaxX = maxXFor(nw), mains = activeMainActors(), resizingNow = isStageResizing();
      if (nw < prevW) {
        if (reboundTm) { clearTimeout(reboundTm); pendingTimers.delete(reboundTm); reboundTm = null; }
        // 快路径：主角均远离右边界时 0 计算早退
        if (!mains.some((a) => freeMain(a) && a.x >= nextMaxX - 96)) return;
        const beforeX = mains.map((a) => (a ? a.x : 0));
        const order = mains.map((_, idx) => idx).sort((i, j) => beforeX[j] - beforeX[i]);
        let capX = nextMaxX;
        for (const i of order) {
          const a = mains[i];
          if (!freeMain(a)) continue;
          if (a.x > capX) { a.x = capX; capX = max(8, capX - 1); }
          else capX = clamp(a.x - 1, 8, capX);
        }
        enforceGroundSeparation();
        for (let i = 0; i < mains.length; i++) {
          const a = mains[i];
          if (!freeMain(a)) continue;
          if (a.x < beforeX[i] - 0.5 || a.x >= nextMaxX - 4) {
            if (a.sidePushOriginX == null) a.sidePushOriginX = beforeX[i];
            a.sideEdgeSnap = true;
            a.sideEdgeOffset = max(0, nextMaxX - a.x);
            a.sideEdgeDirectUntil = now + (resizingNow ? 220 : 180);
            syncTower(a, now);
          }
        }
        return;
      }
      if (!mains.some((a) => freeMain(a) && a.sideEdgeSnap && a.sidePushOriginX != null)) return;
      let needReb = false;
      const prevMaxX = maxXFor(prevW);
      for (const a of mains) {
        if (!freeMain(a) || !a.sideEdgeSnap || a.sidePushOriginX == null) continue;
        const off = a.sideEdgeOffset || 0;
        if (!reboundTm && a.x < prevMaxX - off - 64) { a.sideEdgeSnap = false; a.sidePushOriginX = null; continue; }
        const tx = clamp(nextMaxX - off, 8, a.sidePushOriginX);
        if (resizingNow) {
          if (reboundTm) { clearTimeout(reboundTm); pendingTimers.delete(reboundTm); reboundTm = null; }
          a.sideEdgeDirectUntil = now + 220;
          a.x = tx;
          syncTower(a, now);
          if (tx >= a.sidePushOriginX - 1) { a.sideEdgeSnap = false; a.sidePushOriginX = null; a.sideEdgeOffset = 0; }
        } else {
          needReb = true;
        }
      }
      if (needReb) {
        scheduleRebound();
      }
    };
    const schedStageResize = (prevW, nw) => {
      if (!pendPrevW) pendPrevW = prevW;
      pendNextW = nw;
      if (resizeRaf) return;
      const flush = () => {
        if (disposed) return;
        resizeRaf = 0;
        const p = pendPrevW, n = pendNextW;
        pendPrevW = pendNextW = 0;
        handleStageWidthResize(p, n);
      };
      if (win && isFn(win.requestAnimationFrame)) resizeRaf = win.requestAnimationFrame(flush);
      else flush();
    };
    if (!isMockHostWidth && typeof ResizeObserver === 'function' && hostEl?.nodeType === 1) {
      try {
        const hostRo = new ResizeObserver((entries) => {
          if (disposed) return;
          const lastEntry = entries?.length ? entries[entries.length - 1] : null;
          const cr = lastEntry?.contentRect;
          // 仅读取 contentRect.width，杜绝折叠/空帧回退读 hostEl.clientWidth 触发同步回流
          const nw = cr && typeof cr.width === 'number' ? round(cr.width) : 0;
          const dprChanged = syncStageDpr();
          if (nw > 0) {
            const prevW = cachedHostWidth || 720;
            hasMeasuredHostWidth = true;
            cachedHostWidth = nw;
            if (nw !== prevW) schedStageResize(prevW, nw);
          }
          if (dprChanged) renderAllFrames();
        });
        hostRo.observe(hostEl);
        cleanups.push(() => hostRo.disconnect());
      } catch {}
    }
    const readStageWidth = () => {
      if (isMockHostWidth) return hostEl.clientWidth || 720;
      if (!hasMeasuredHostWidth) {
        const w = hostEl.clientWidth;
        if (typeof w === 'number' && w > 0) {
          cachedHostWidth = w;
          hasMeasuredHostWidth = true;
        }
      }
      return cachedHostWidth || 720;
    };

    const stageBoundsX = () => {
      const w = readStageWidth();
      const rightReserve = popoverRightWidth > 0 ? min(w - 150, popoverRightWidth + 16) : 0;
      return {
        minX: 14,
        maxX: max(96, w - 14 - rightReserve),
      };
    };

    const clampActorX = (x) => {
      const w = readStageWidth();
      const rightReserve = popoverRightWidth > 0 ? min(w - 150, popoverRightWidth + 16) : 0;
      const maxX = max(24, w - 88 - rightReserve);
      return clamp(x, 8, maxX);
    };

    const getEntWorldCx = (ent) => (isMiniEnt(ent) ? 12 + (isFin(ent.px) ? ent.px : ent.x) + 20 : ent.x + 48);
    const setEntWorldCx = (ent, cx) => {
      const { minX, maxX } = stageBoundsX();
      const hw = entHalfW(ent);
      const clamped = clamp(cx, minX + hw, maxX - hw);
      if (isMiniEnt(ent)) {
        const px = max(2, clamped - 32);
        ent.px = px;
        ent.lastX = round(px);
      } else {
        ent.x = clampActorX(clamped - 48);
      }
    };

    const findDirectRider = (holderId) => {
      for (const e of [...activeMainActors(), ...miniCrabs]) {
        if (e.stackedOn === holderId) return e;
      }
      return null;
    };

    const getStackDepth = (id) => {
      let d = 0;
      let cur = getEnt(id);
      const seen = new Set();
      while (cur?.stackedOn && !seen.has(cur.id)) {
        seen.add(cur.id);
        const base = getEnt(cur.stackedOn);
        if (!base) break;
        d += 1;
        cur = base;
      }
      return d;
    };

    const getTowerRoot = (id) => {
      let cur = getEnt(id);
      const seen = new Set();
      while (cur?.stackedOn && !seen.has(cur.id)) {
        seen.add(cur.id);
        const base = getEnt(cur.stackedOn);
        if (!base) break;
        cur = base;
      }
      return cur;
    };

    const getTowerMembers = (anyId) => {
      const root = getTowerRoot(anyId);
      if (!root) return [];
      const chain = [root.id];
      const seen = new Set(chain);
      let curId = root.id;
      while (true) {
        const next = findDirectRider(curId);
        if (!next || seen.has(next.id)) break;
        seen.add(next.id);
        chain.push(next.id);
        curId = next.id;
      }
      return chain;
    };

    const getStackTop = (anyId) => {
      const chain = getTowerMembers(anyId);
      return chain.length ? getEnt(chain[chain.length - 1]) : getEnt(anyId);
    };

    const listAllTowers = () => {
      const out = [];
      const visited = new Set();
      for (const e of allActiveEnts()) {
        if (visited.has(e.id)) continue;
        const chain = getTowerMembers(e.id);
        chain.forEach((cid) => visited.add(cid));
        if (chain.length >= 2) out.push(chain);
      }
      return out;
    };

    const computeWorldFootY = (ent) => {
      if (!ent) return 0;
      if (ent.stackedOn) {
        const seen = new Set([ent.id]);
        let cur = ent;
        let yAcc = 0;
        while (cur?.stackedOn && !seen.has(cur.stackedOn)) {
          seen.add(cur.stackedOn);
          const base = getEnt(cur.stackedOn);
          if (!base) break;
          yAcc -= mountStepH(base.id);
          cur = base;
        }
        return (cur ? cur.y || 0 : 0) + yAcc;
      }
      return ent.y || 0;
    };

    const syncAllStackedFollowers = () => {
      for (const root of allActiveEnts()) {
        if (root.stackedOn) continue;
        const chain = getTowerMembers(root.id);
        if (chain.length < 2) continue;
        const rootCx = getEntWorldCx(root);
        let yCursor = root.y || 0;
        for (let i = 1; i < chain.length; i++) {
          const prev = getEnt(chain[i - 1]);
          const rider = getEnt(chain[i]);
          if (!rider || rider.dragging) break;
          yCursor -= mountStepH(prev.id);
          setEntWorldCx(rider, rootCx);
          rider.y = yCursor;
        }
      }
    };

    const enforceGroundSeparation = (lockedId = null) => {
      const { minX, maxX } = stageBoundsX();
      const groundList = [];
      for (const e of allActiveEnts()) {
        if (e.stackedOn || e.dragging || e.ballisticActive) continue;
        if ((e.y || 0) < -3 || e.leap) continue;
        if (isMiniEnt(e) && e.act && (e.act.type === 'ride' || e.act.type === 'leap' || e.act.type === 'chase' || e.act.type === 'scatter')) continue;
        groundList.push({
          id: e.id,
          ent: e,
          cx: getEntWorldCx(e),
          halfW: entHalfW(e),
          locked: e.id === lockedId,
        });
      }
      if (groundList.length >= 2) {
        resolveGroundSeparation(groundList, minX, maxX, 6);
        for (const item of groundList) {
          if (!item.locked) setEntWorldCx(item.ent, item.cx);
        }
      }
      syncAllStackedFollowers();
    };

    const spawnChromaBurst = (cx, cy, count = 12, gentle = false) => {
      for (let i = 0; i < count; i++) {
        if (chromaSparks.length >= 48) chromaSparks.shift();
        const ang = gentle
          ? -PI * (0.25 + random() * 0.5)
          : (i / max(1, count)) * PI * 2 + (random() - 0.5) * 0.18;
        const spd = gentle ? 0.6 + random() * 0.9 : 2.2 + (i % 2) * 1.15 + random() * 0.6;
        chromaSparks.push({
          x: cx + (gentle ? (random() - 0.5) * 14 : 0),
          y: cy + (gentle ? -4 - random() * 8 : 0),
          vx: cos(ang) * spd,
          vy: sin(ang) * spd - (gentle ? 0.8 : 1.1),
          life: 0,
          maxLife: gentle ? 6 : 11,
          color: CHROMA_HEX[i % CHROMA_HEX.length],
          size: gentle ? 3 : i % 3 === 0 ? 4 : 3,
        });
      }
    };

    const getRestPositions = () => {
      const mains = activeMainActors();
      const n = mains.length;
      if (n === 0) return {};
      const w = readStageWidth();
      const safeRight = popoverRightWidth > 0 ? max(185, w - popoverRightWidth - 18) : w - 12;
      const leaderX = clampActorX(safeRight - 82);
      if (n === 1) return { [mains[0].id]: leaderX };
      if (n === 2 && roster.c === 1 && roster.k === 1 && !roster.d && !roster.w) {
        const partnerX = clampActorX(leaderX - 66);
        return camp === 'claude' ? { clawd: leaderX, cat: partnerX } : { cat: leaderX, clawd: partnerX };
      }
      const lead = leaderActor() || mains[0];
      const step = min(62, max(34, floor((leaderX - 16) / max(1, n - 1))));
      const restOrder = mains.filter((a) => a !== lead);
      const pos = { [lead.id]: leaderX };
      restOrder.forEach((a, idx) => {
        pos[a.id] = clampActorX(leaderX - step * (idx + 1));
      });
      return pos;
    };

    const resetHomePositions = (animateWalk = false) => {
      const pos = getRestPositions();
      for (const id of activeMainIds()) {
        const a = actors[id];
        if (a.dragging || a.stackedOn) continue;
        a.sideEdgeSnap = false;
        a.sidePushOriginX = null;
        a.sideEdgeOffset = 0;
        a.sideEdgeDirectUntil = 0;
        const target = pos[id];
        if (animateWalk && !reducedMotion && abs(a.x - target) > 6 && a.y === 0) {
          a.overridePose = 'walk';
          a.overrideUntil = nowMs() + 380;
          a.overrideRot = 0;
        }
        a.x = target;
        if (a.y > 0) a.y = 0;
      }
      enforceGroundSeparation();
    };

    resetHomePositions(false);

    // ── 节拍序列：steps = [pose, ticks, sqW, sqH, lift] ───────────────────────
    const playSeq = (actor, steps, then) => {
      actor.seq = steps.map(([pose, ticks, sqW = 0, sqH = 0, lift = 0]) => ({ pose, ticks, sqW, sqH, lift }));
      actor.seqStartTick = tickIdx + 1;
      actor.seqThen = then || null;
    };
    const seqStep = (actor) => {
      if (!actor.seq) return null;
      let k = max(0, tickIdx - actor.seqStartTick);
      for (const st of actor.seq) {
        if (k < st.ticks) return st;
        k -= st.ticks;
      }
      actor.seq = null;
      const then = actor.seqThen;
      actor.seqThen = null;
      if (then) then();
      return null;
    };
    const seqTotalMs = (steps) => steps.reduce((s, st) => s + st[1] * TICK, 0) + TICK;

    const landingSteps = (flatTicks) => [
      ['flat', flatTicks, 2, 0],
      ['idle', 1, -2, 1],
      ['idle', 1, 2, -1],
    ];

    const hopSteps = (airPose) => [
      ['squash', 1, 2, -1, 0],
      [airPose, 1, -1, 1, -2],
      [airPose, 1, 0, 0, -4],
      [airPose, 1, 0, 0, -4],
      [airPose, 1, 0, 0, -2],
      ['idle', 1, 2, -1, 0],
    ];

    const resolvePoseFor = (actor, now) => {
      if (actor.dragging) return 'dangle';
      if (yieldMode === 'peek') return 'peek';
      const st = seqStep(actor);
      if (st) return st.pose;
      if (actor.overridePose && now < actor.overrideUntil) return actor.overridePose;
      if (actor.overridePose && now >= actor.overrideUntil) {
        actor.overridePose = null;
        actor.overrideRot = 0;
        actor.mirror = false;
        actor.faceDir = null;
        actor.clipParam = null;
      }
      const isWorker = isWorkingActor(actor);
      if (hasError && isWorker) return 'angry';
      if (streaming) {
        return isWorker ? 'write' : actor.kind === 'cat' || actor.kind === 'whale' ? 'loaf' : 'sleep';
      }
      if (dozing) return 'sleep';
      if (!isWorker && (actor.kind === 'cat' || actor.kind === 'whale') && floor(now / 9000) % 2 === 1) return 'loaf';
      return actor.pose || 'idle';
    };

    const effectiveRot = (a, now) => {
      if (a.stackedOn && a.balRot && !a.dragging) return a.balRot;
      return now < a.overrideUntil && a.overrideRot ? a.overrideRot : a.rot;
    };

    const isEntDirectMotion = (ent) => {
      if (!ent) return false;
      const now = nowMs();
      const resizingNow = isStageResizing();
      if (
        ent.dragging ||
        ent.ballisticActive ||
        ent.leap ||
        (ent.sideEdgeSnap && resizingNow) ||
        (ent.sideEdgeDirectUntil > 0 && now < ent.sideEdgeDirectUntil) ||
        (!ent.stackedOn && (ent.y || 0) < -0.4)
      ) {
        return true;
      }
      if (ent.stackedOn) {
        const root = getTowerRoot(ent.id);
        if (
          root &&
          root !== ent &&
          (root.dragging ||
            root.ballisticActive ||
            root.leap ||
            (root.sideEdgeSnap && resizingNow) ||
            (root.sideEdgeDirectUntil > 0 && now < root.sideEdgeDirectUntil) ||
            (root.y || 0) < -0.4)
        ) {
          return true;
        }
      }
      return false;
    };

    const syncDirectMotionDomAttr = (ent, domEl) => {
      if (!domEl || !domEl.style) return false;
      const direct = isEntDirectMotion(ent);
      const dragNow = !!(ent?.dragging);
      if (ent.lastDomDirect !== direct) {
        ent.lastDomDirect = direct;
        if (direct) {
          domEl.setAttribute?.('data-direct', '1');
          domEl.style.transition = 'none';
        } else {
          domEl.removeAttribute?.('data-direct');
          domEl.style.transition = '';
        }
      }
      if (ent.lastDomDrag !== dragNow) {
        ent.lastDomDrag = dragNow;
        if (dragNow) {
          domEl.setAttribute?.('data-dragging', '1');
          domEl.style.cursor = 'grabbing';
        } else {
          domEl.removeAttribute?.('data-dragging');
          domEl.style.cursor = 'grab';
        }
      }
      syncMascotDragRootAttr();
      return direct;
    };

    const snapCoord = (v, direct) => (direct ? round(v * 100) / 100 : round(v));

    const applyActorTransform = (actor, now = nowMs()) => {
      if (!actor.el) return;
      let yPx = actor.y;
      if (actor.stackedOn) {
        const root = getTowerRoot(actor.id);
        const worldCx = getEntWorldCx(root || actor);
        actor.x = clampActorX(worldCx - 48);
        yPx = computeWorldFootY(actor) + (yieldMode === 'leap' ? -leapOffsetY : yieldMode === 'peek' && !actor.dragging ? PEEK_Y : 0);
      } else if (yieldMode === 'leap' && !actor.dragging && actor.y === 0) {
        yPx -= leapOffsetY;
      } else if (yieldMode === 'peek' && !actor.dragging) {
        yPx += PEEK_Y;
      }
      const direct = syncDirectMotionDomAttr(actor, actor.el);
      const depth = actor.stackedOn ? getStackDepth(actor.id) : 0;
      const tx = snapCoord(actor.x, direct);
      const ty = snapCoord(yPx + (now < actor.nodUntil ? actor.nodY : 0), direct);
      const tz = yieldMode === 'peek' ? '8' : actor.dragging ? '38' : depth > 0 ? String(24 + depth * 2) : '24';
      if (actor.lastDomX !== tx || actor.lastDomY !== ty) {
        actor.lastDomX = tx;
        actor.lastDomY = ty;
        actor.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        perfStats.domTransformWrites += 1;
      } else {
        perfStats.domTransformSkips += 1;
      }
      // 60fps GPU rot on inner canvas
      const nextRot = snapRot(inspectState ? 0 : effectiveRot(actor, now));
      if (actor.lastDomRot !== nextRot) {
        actor.lastDomRot = nextRot;
        actor.lastRender.lastRot = nextRot;
        if (actor.canvas?.style) actor.canvas.style.transform = nextRot ? `rotate(${nextRot}deg)` : '';
        perfStats.domTransformWrites += 1;
      }
      if (actor.lastDomZ !== tz) {
        actor.lastDomZ = tz;
        actor.el.style.zIndex = tz;
      }
    };

    // ── 待机微动作：随机眨眼 / 呼吸下沉 / 耳尖抖动 / 单钳开合 / 左顾右盼 ──
    const updateIdleFx = (a, pose, now) => {
      // 眨眼计时在任何姿态下推进，仅在可眨眼姿态生效；减少动态时依旧保留
      if (tickIdx >= a.nextBlinkTick) {
        a.blinkTick = tickIdx;
        a.blinkDouble = random() < 0.15;
        a.nextBlinkTick = tickIdx + ticksIn(2400, 6000) + (a.blinkDouble ? 5 : 3);
      }
      const bk = tickIdx - a.blinkTick;
      const blinkSeq = a.blinkDouble ? BLINK_DOUBLE : BLINK_SINGLE;
      const fx = {
        blinkStage: bk >= 0 && bk < blinkSeq.length ? blinkSeq[bk] : null,
        breath: false,
        earTwitch: null,
        clawSnap: null,
        glance: 0,
      };
      const idleNow = pose === 'idle' && !a.seq && !a.dragging;
      if (reducedMotion || !idleNow) {
        // 非待机期间把到期的微动作顺延，避免回到待机瞬间扎堆触发
        if (tickIdx >= a.nextBreathTick) a.nextBreathTick = tickIdx + ticksIn(800, 1800);
        if (tickIdx >= a.nextTwitchTick) a.nextTwitchTick = tickIdx + ticksIn(1500, 4000);
        if (tickIdx >= a.nextSnapTick) a.nextSnapTick = tickIdx + ticksIn(1500, 4000);
        a.glanceDir = 0;
        if (now >= a.nextGlanceAt) a.nextGlanceAt = now + rand(1500, 4000);
        return fx;
      }
      // 呼吸：每 2.8~4.2s 下沉 1 格持续 2 拍
      if (tickIdx >= a.nextBreathTick) {
        a.breathTick = tickIdx;
        a.nextBreathTick = tickIdx + ticksIn(2800, 4200);
      }
      const brk = tickIdx - a.breathTick;
      fx.breath = brk >= 0 && brk < 2;
      if (a.kind === 'cat' || a.kind === 'dragon' || a.kind === 'whale') {
        // 耳尖抖动 / 龙角闪光 / 鲸尾拍浪：6~10s 一次，1~2 拍
        if (tickIdx >= a.nextTwitchTick) {
          a.twitchTick = tickIdx;
          a.twitchLen = random() < 0.5 ? 1 : 2;
          a.twitchSide = random() < 0.5 ? 'L' : 'R';
          a.nextTwitchTick = tickIdx + ticksIn(6000, 10000);
        }
        const tk = tickIdx - a.twitchTick;
        if (tk >= 0 && tk < a.twitchLen) fx.earTwitch = a.twitchSide;
      }
      if (a.kind === 'clawd' || a.kind === 'dragon' || a.kind === 'whale') {
        // 单钳开合 / 龙翼微振 / 鲸鳍轻摆：8~12s 一次，开-合-开-合 共 4 拍
        if (tickIdx >= a.nextSnapTick) {
          a.snapTick = tickIdx;
          a.snapSide = random() < 0.5 ? 'L' : 'R';
          a.nextSnapTick = tickIdx + ticksIn(8000, 12000);
        }
        const sk = tickIdx - a.snapTick;
        if (sk >= 0 && sk < 4 && sk % 2 === 0) fx.clawSnap = a.snapSide;
      }
      // 左顾右盼：随机方向 + 随机驻留，30% 概率回看另一侧
      if (!a.glanceDir && now >= a.nextGlanceAt) {
        a.glanceDir = random() < 0.5 ? -1 : 1;
        a.glanceUntil = now + rand(600, 1800);
        a.glanceSecond = random() < 0.3;
      }
      if (a.glanceDir && now >= a.glanceUntil) {
        if (a.glanceSecond) {
          a.glanceDir = -a.glanceDir;
          a.glanceUntil = now + rand(500, 1400);
          a.glanceSecond = false;
        } else {
          a.glanceDir = 0;
          a.nextGlanceAt = now + rand(4000, 9000);
        }
      }
      fx.glance = a.glanceDir;
      return fx;
    };

    const updateBalance = () => {
      for (const id of activeMainIds()) {
        const top = actors[id], base = top.stackedOn ? getEnt(top.stackedOn) : null;
        const target = base && !reducedMotion && base.prevCx != null ? max(-8, min(8, -(getEntWorldCx(base) - base.prevCx) * 4)) : 0;
        top.balRot = abs(target) >= abs(top.balRot) ? target : top.balRot * 0.55 + target * 0.45;
        if (abs(top.balRot) < 0.4) top.balRot = 0;
      }
      for (const e of allActiveEnts()) e.prevCx = getEntWorldCx(e);
    };
    const dozeSymFor = (a) => {
      const offNight = Number(a.phaseOff) || 0, offDay = (offNight * 2 + (a.kind === 'cat' ? 1 : a.kind === 'whale' ? 3 : 0)) % 18;
      if (isLateNight()) return reducedMotion ? 'sleepBubble0' : (tickIdx + offNight) % 12 < 6 ? 'sleepBubble0' : 'sleepBubble1';
      if (reducedMotion) return 'dozeZ1';
      const ph = (tickIdx + offDay) % 18;
      return ph < 4 ? 'dozeZ0' : ph < 8 ? 'dozeZ1' : ph < 12 ? 'dozeZ2' : null;
    };
    const crabRiding = () => miniPileEnabled && miniCrabs.some((mc) => mc.act && mc.act.type === 'ride' && tickIdx >= mc.act.start);
    const miniActPose = (mc, baseSprite, anim) => {
      const act = mc.act;
      if (!act) return null;
      const t = tickIdx - act.start;
      if (t < 0) return null;
      let k0 = t, segIdx = -1;
      for (let i = 0; i < act.segs.length; i++) {
        if (k0 < act.segs[i].ticks) { segIdx = i; break; }
        k0 -= act.segs[i].ticks;
      }
      if (segIdx < 0 || (act.abort && act.abort(segIdx))) {
        mc.act = null;
        if (segIdx >= 0 && act.onAbort) act.onAbort();
        return null;
      }
      const seg = act.segs[segIdx], k = (k0 + 1) / seg.ticks;
      const x = seg.x0 + (seg.x1 - seg.x0) * k, y = seg.y0 + (seg.y1 - seg.y0) * k - (seg.arc || 0) * sin(PI * k);
      if (seg.x1 !== seg.x0) mc.mirror = seg.x1 < seg.x0;
      else if (seg.face) mc.mirror = seg.face < 0;
      const still = MINI_SPRITES[mc.id], blinking = tickIdx - mc.blinkAt >= 0 && tickIdx - mc.blinkAt < 2;
      let sprite;
      if (seg.sprite === 'walk') sprite = tickIdx % 2 ? anim.walkB : still;
      else if (seg.sprite === 'trick') sprite = anim.trick;
      else if (seg.sprite === 'wave') sprite = reducedMotion || k0 % 4 < 2 ? anim.trick : still;
      else if (seg.sprite === 'sit') sprite = k0 >= 8 && k0 < 14 && k0 % 4 < 2 ? anim.trick : blinking ? miniBlinkFrame(still) : still;
      else sprite = blinking ? miniBlinkFrame(still) : still;
      return { x: round(x), y: round(y / 2) * 2, sprite: sprite || baseSprite, mirror: mc.mirror, hopPx: seg.hop && !reducedMotion && k0 % 4 < 2 ? -2 : 0 };
    };
    const crabHostCenter = (mc) => 12 + mc.lastX + 20;
    const crabSafeX = (x) => min(clampActorX(9999) - 132, max(2, round(x)));
    const crabMaxX = () => max(40, readStageWidth() - 52);
    const nearestFreeCrab = (hx) => miniCrabs.filter((mc) => !mc.act || tickIdx - mc.act.start < 0).sort((m1, m2) => abs(crabHostCenter(m1) - hx) - abs(crabHostCenter(m2) - hx))[0] || null;
    const actorFree = (a, now) => !a.dragging && !a.ballisticActive && !a.stackedOn && !a.seq && a.y === 0 && !(a.overridePose === 'dangle' && now < a.overrideUntil);
    const crabsWave = () => {
      if (!miniPileEnabled) return;
      miniCrabs.forEach((mc, idx) => {
        if (mc.act && mc.act.type === 'ride') return;
        const x = crabSafeX(mc.lastX);
        mc.act = { type: 'wave', start: tickIdx + 1 + idx * 2, segs: [{ ticks: 14, x0: x, x1: x, y0: 0, y1: 0, sprite: 'wave', hop: true }] };
      });
    };
    const scatterCrabsNear = (hx) => {
      if (!miniPileEnabled || reducedMotion) return;
      miniCrabs.forEach((mc, idx) => {
        if (mc.act && mc.act.type === 'ride') return;
        const d = crabHostCenter(mc) - hx;
        if (abs(d) >= 64) return;
        const dir = d >= 0 ? 1 : -1, x0 = crabSafeX(mc.lastX), far = max(0, min(crabMaxX(), x0 + dir * 26));
        mc.act = {
          type: 'scatter', start: tickIdx + (idx % 2),
          segs: [{ ticks: 5, x0, x1: far, y0: 0, y1: 0, arc: 6, sprite: 'walk' }, { ticks: 4, x0: far, x1: far, y0: 0, y1: 0, sprite: 'still', face: -dir }, { ticks: 9, x0: far, x1: x0, y0: 0, y1: 0, sprite: 'walk' }],
        };
      });
    };
    let crabSerial = 0;
    const runCrabChase = (force) => {
      const now = nowMs(), cat = actors.cat || activeMainActors().find((a) => a.kind === 'cat') || activeMainActors()[0];
      if (!cat || !miniPileEnabled || reducedMotion || dozing || !actorFree(cat, now) || (!force && stageBusy())) return false;
      const mc = nearestFreeCrab(cat.x + 48);
      if (!mc) return false;
      const x0 = crabSafeX(mc.lastX), crabLeft = x0 + 32 < cat.x + 48, tx = max(0, min(crabMaxX(), crabLeft ? cat.x - 26 : cat.x + 58)), catDir = crabLeft ? -1 : 1;
      const dist = abs(tx - x0), approach = clamp(round(dist / 7), 3, 36), flee = clamp(round(dist / 10), 4, 28);
      mc.act = {
        type: 'chase', start: tickIdx + 1,
        segs: [{ ticks: approach, x0, x1: tx, y0: 0, y1: 0, sprite: 'walk' }, { ticks: 6, x0: tx, x1: tx, y0: 0, y1: 0, sprite: 'wave', face: -catDir }, { ticks: flee, x0: tx, x1: x0, y0: 0, y1: 0, sprite: 'walk', hop: true }],
      };
      const serial = (crabSerial += 1), t0 = (approach + 1) * TICK;
      const alive = () => serial === crabSerial && !disposed && !reducedMotion && actors[cat.id] === cat && !cat.dragging && !cat.stackedOn && !dozing;
      later(t0, () => { if (alive()) { startClip(cat, 'wow', 500, { sym: 'bang' }); renderAllFrames(); } });
      later(t0 + 500, () => { if (alive()) startClip(cat, 'walk', 1200, { patrolDir: catDir, mirror: catDir > 0, sym: 'spark', symDurationMs: 600 }); });
      later(t0 + 1750, () => { if (alive()) { startClip(cat, 'tilt', 900, { rot: -9, sym: 'q' }); renderAllFrames(); } });
      later(t0 + 2750, () => {
        if (alive() && !stageBusy()) resetHomePositions(true);
      });
      return true;
    };

    // 迷你蟹骑头：走到 Clawd（或任意在场主宠）脚边 → 整格弧线跳上头顶坐一会儿（中途挥手）→ 跳下走回
    const runCrabRide = (force) => {
      const now = nowMs();
      const clawd = actors.clawd || activeMainActors().find((a) => a.kind === 'clawd') || activeMainActors()[0];
      if (!clawd || !miniPileEnabled || reducedMotion || dozing || yieldMode !== 'none') return false;
      if (!actorFree(clawd, now) || findDirectRider(clawd.id)) return false;
      if (!force && stageBusy()) return false;
      const mc = nearestFreeCrab(clawd.x + 48);
      if (!mc) return false;
      const x0 = crabSafeX(mc.lastX);
      const clawdX0 = clawd.x;
      // Clawd 头顶（y=0 行顶边）距宿主底 33px，迷你蟹脚底距宿主底 11px → 上移 22px；水平居中对齐 48px / 20px
      const headX = round(clawd.x + 16);
      const headY = -22;
      const side = x0 + 32 < clawd.x + 48 ? -1 : 1;
      const sideX = max(0, min(crabMaxX(), headX + side * 36));
      const approach = max(1, min(36, round(abs(sideX - x0) / 7)));
      const SIT = 22;
      const act = {
        type: 'ride',
        start: tickIdx + 1,
        segs: [
          { ticks: approach, x0, x1: sideX, y0: 0, y1: 0, sprite: 'walk' },
          { ticks: 4, x0: sideX, x1: headX, y0: 0, y1: headY, arc: 10, sprite: 'trick' },
          { ticks: SIT, x0: headX, x1: headX, y0: headY, y1: headY, sprite: 'sit', face: -side },
          { ticks: 4, x0: headX, x1: sideX, y0: headY, y1: 0, arc: 8, sprite: 'trick' },
          { ticks: max(2, approach), x0: sideX, x1: x0, y0: 0, y1: 0, sprite: 'walk' },
        ],
        // 宿主被拖走 / 移除 / 起飞 / 位移 / 叠叠乐时，蟹立即放弃骑头回到原位
        abort: (segIdx) =>
          segIdx >= 1 &&
          segIdx <= 3 &&
          (actors[clawd.id] !== clawd ||
            clawd.dragging ||
            clawd.stackedOn ||
            findDirectRider(clawd.id) ||
            clawd.y !== 0 ||
            abs(clawd.x - clawdX0) > 2 ||
            yieldMode !== 'none' ||
            dozing),
        onAbort: () => {
          if (clawd.overridePose === 'carry') clawd.overrideUntil = 0;
        },
      };
      mc.act = act;
      const tLand = (1 + approach + 4) * TICK;
      later(tLand, () => {
        if (mc.act !== act || actors[clawd.id] !== clawd) return;
        startClip(clawd, 'carry', SIT * TICK + 60);
        renderAllFrames();
      });
      later(tLand + (SIT + 4) * TICK, () => {
        if (mc.act !== act || actors[clawd.id] !== clawd) return;
        startClip(clawd, 'happy', 700, { sym: 'spark' });
        renderAllFrames();
      });
      return true;
    };

    // 舞台棱镜像素星屑渲染器（无粒子时自动缩回 0×0 释放 GPU 显存纹理，0 常驻开销）
    const stepAndPaintChromaFx = () => {
      if (!chromaSparks.length) {
        if (!fxCanvasCleared || fxCanvas.width || fxCanvas.height) releaseFxCanvas();
        return;
      }
      fxCanvasCleared = false;
      const wCss = max(240, readStageWidth());
      const hCss = 160;
      const tw = round(wCss * dpr);
      const th = round(hCss * dpr);
      if (fxCanvas.style?.display === 'none') fxCanvas.style.display = '';
      if (fxCanvas.width !== tw || fxCanvas.height !== th) {
        fxCanvas.width = tw;
        fxCanvas.height = th;
        if (fxCanvas.style) { fxCanvas.style.width = `${wCss}px`; fxCanvas.style.height = `${hCss}px`; }
      }
      const ctx = fxCanvas._ctx || (fxCanvas._ctx = fxCanvas.getContext('2d'));
      if (!ctx) { chromaSparks.length = 0; releaseFxCanvas(); return; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, wCss, hCss);
      ctx.imageSmoothingEnabled = false;
      for (let i = chromaSparks.length - 1; i >= 0; i--) {
        const sp = chromaSparks[i];
        sp.life += 1;
        if (sp.life > sp.maxLife) { chromaSparks.splice(i, 1); continue; }
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.28;
        ctx.fillStyle = sp.life % 3 === 1 ? '#FFFFFF' : sp.color;
        ctx.fillRect(round(sp.x / PX) * PX, round((hCss - 8 + sp.y) / PX) * PX, sp.size, sp.size);
      }
      if (!chromaSparks.length) releaseFxCanvas();
    };

    let lastChromaStepTick = -1;
    const renderAllFrames = (now = nowMs()) => {
      if (isVramSleepState()) {
        reclaimStageVram();
        return;
      }
      restoreStageVram();
      syncStageDpr();
      renderHabitatProp(false);
      if (prismaticCoat && !reducedMotion && !dozing && lastChromaStepTick !== tickIdx) {
        lastChromaStepTick = tickIdx;
        if (tickIdx % 3 === 0) {
          chromaPhase = (chromaPhase + 1 / 12) % 1;
        }
      }
      syncAllStackedFollowers();

      for (const id of activeMainIds()) {
        const a = actors[id];
        if (!a || !a.canvas) continue;
        let pose = resolvePoseFor(a, now);
        const st = seqStep(a);

        // 待机巡逻位移（每拍定步推进，底下散步时稳稳驮着头顶整串伙伴同步移动）
        if (pose === 'walk' && !a.dragging && !a.stackedOn && !a.leap && now < a.overrideUntil && !reducedMotion && a.walkStepTick !== tickIdx) {
          a.walkStepTick = tickIdx;
          const stepPx = now < a.passBoostUntil ? 1.4 * 1.55 : 1.4;
          a.x = clampActorX(a.x + a.patrolDir * stepPx);
          if (a.x <= 12 || a.x >= clampActorX(9999) - 2) a.patrolDir *= -1;
          syncAllStackedFollowers();
        }

        // 自动搭便车超时后轻巧侧跳落地
        if (a.stackedOn && a.perchUntil > 0 && now >= a.perchUntil && !a.dragging) {
          a.perchUntil = 0;
          const prevY = computeWorldFootY(a);
          const jumpDir = a.kind === 'cat' ? 1 : -1;
          a.stackedOn = null;
          resetActorTransient(a, { keepFly: true });
          a.y = prevY;
          startBallistic(a, jumpDir * 2.8, -3.6, { noSnap: true });
        }

        // 主动抛物线撑跳越过 / 搭便车跃上（Leapfrog / AutoPerch，峰值 ~26px）
        if (a.leap && !a.dragging) {
          const lp = a.leap;
          const k = min(1, (tickIdx - lp.startTick + 1) / max(1, lp.ticks));
          const cx = lp.cx0 + (lp.cx1 - lp.cx0) * k;
          setEntWorldCx(a, cx);
          a.y = -round(lp.peak * sin(PI * k));
          pose = k < 1 ? 'spinHop' : 'idle';
          if (k >= 1) {
            a.leap = null;
            a.y = 0;
            if (lp.landOnto) {
              const holder = getEnt(lp.landOnto);
              if (holder && !holder.dragging && getTowerMembers(holder.id).length < maxTowerDepthAllowed()) {
                a.stackedOn = holder.id;
                a.perchUntil = now + 7600;
                a.sym = 'heart';
                a.symUntil = now + 1000;
                playSeq(a, [['happy', 1, 2, -1, 0]]);
                syncAllStackedFollowers();
              } else {
                playSeq(a, [['idle', 1, 2, -1, 0]]);
                enforceGroundSeparation();
              }
            } else {
              playSeq(a, [['idle', 1, 2, -1, 0]]);
              enforceGroundSeparation();
            }
          }
          syncAllStackedFollowers();
        }

        // 叠叠乐上层失衡：张钳/张爪
        if (a.stackedOn && pose === 'idle' && abs(a.balRot) > 1.5) pose = 'balance';

        const sym =
          inspectState
            ? inspectState.sym || null
            : a.sym && now < a.symUntil
              ? a.sym
              : dozing && pose === 'sleep'
                ? dozeSymFor(a)
                : pose === 'sleep' || pose === 'loaf'
                  ? tickIdx % 8 < 4
                    ? 'z1'
                    : 'z2'
                  : pose === 'angry'
                    ? 'vein'
                    : null;
        const localTick = inspectState
          ? inspectState.tick
          : pose === 'write'
            ? streamTier >= 3
              ? tickIdx
              : floor(tickIdx / 2)
            : tickIdx;
        const fx = updateIdleFx(a, pose, now);
        a.lastFx = fx;
        const hasRider = Boolean(findDirectRider(id));
        const effectivePose = inspectState ? inspectState.pose : hasRider && pose === 'idle' ? 'squash' : pose;
        const sulkJitter = effectivePose === 'sulk' && !reducedMotion && !inspectState ? (tickIdx % 4 < 2 ? 0 : -PX) : 0;
        const liftPx = st?.lift && !reducedMotion ? st.lift * PX : 0;
        const nodOffset = sulkJitter + liftPx;
        let sqW = inspectState ? inspectState.sqW : st ? st.sqW : 0;
        let sqH = inspectState ? inspectState.sqH : st ? st.sqH : 0;
        if (!inspectState && !st && hasRider && pose !== 'idle') sqH = -1;
        a.lastSq = { w: sqW, h: sqH };
        const ftk = tickIdx - a.forceTwitchStart;
        const forcedTwitch = ftk >= 0 && ftk < 4 && ftk !== 2 ? a.forceTwitchSide : null;

        const crystalActive = id === 'clawd' && orchestrator && !hasRider && !crabRiding();
        const layers = buildClipLayers(a.kind, effectivePose, localTick, {
          clipTick: inspectState ? inspectState.tick : max(0, tickIdx - a.clipStartTick),
          sym,
          blinkStage: inspectState ? null : fx.blinkStage,
          breath: inspectState ? false : fx.breath,
          earTwitch: inspectState ? null : forcedTwitch || fx.earTwitch,
          clawSnap: inspectState ? null : fx.clawSnap,
          clipParam: a.clipParam,
          reduced: reducedMotion,
          crystal: crystalActive,
          crystalBob: !reducedMotion && floor(tickIdx / 6) % 2 === 1,
          eyeScan: inspectState ? 0 : a.eyeScan || fx.glance,
          noShadow: a.dragging || a.y < -2 || !!a.stackedOn,
          dir: a.faceDir || (a.vx < 0 || a.patrolDir < 0 ? 'left' : 'right'),
        });

        const isChromaCat = a.kind === 'cat' && prismaticCoat;
        const phaseBucket = isChromaCat ? round(chromaPhase * 12) : 0;
        const earSparkPhase = isChromaCat ? floor(tickIdx / 2) % 10 : -1;
        if (
          isChromaCat &&
          !reducedMotion &&
          (a.dragging || a.leap || a.y < -3 || (st?.lift) || (effectivePose === 'walk' && now < a.overrideUntil))
        ) {
          spawnChromaBurst(getEntWorldCx(a), computeWorldFootY(a) - 6, 1, true);
        }

        const flip = inspectState ? inspectState.mirror : !!a.mirror;
        const rulerOn = !!(inspectState?.ruler);
        let bLv = 0, bDir = 0;
        if (!inspectState && rim.on) {
          const dx = getEntWorldCx(a) - rim.x;
          const fy = a.stackedOn ? computeWorldFootY(a) : (a.y || 0);
          bLv = round(rim.s * max(0, 1 - abs(dx) / 240) * max(0, 1 - abs(fy) / 48) * 12);
          if (bLv > 0) bDir = clamp(round(-dx / 55), -2, 2);
        }
        const hL = inspectState ? null : a.dragging || a.ballisticActive ? (a._habL || null) : (a._habL = evalActorHabLight(a, resolveHabitatMode()));
        const hLv = hL ? hL.lv : 0, hDir = hL ? hL.dir : 0, hTone = hL ? hL.tone : 'amber', hDark = hL ? hL.dark : true;
        const tintState = `${a.kind}:${crystalActive ? 1 : 0}:${rulerOn ? 1 : 0}:${isChromaCat ? `p${phaseBucket}_${earSparkPhase}` : '0'}${bLv ? `:r${bLv}_${bDir}_${rim.t}_${rim.d ? 1 : 0}` : ''}${hLv ? `:h${hLv}_${hDir}_${hTone}_${hDark ? 1 : 0}` : ''}`;
        const snappedTy = round(Number(nodOffset || 0) / PX) * PX;
        const frameIdx = computeLayersFrameIdx(layers);
        const rc = a.lastRender;
        if (rc.poseKey === effectivePose && rc.frameIdx === frameIdx && rc.flip === flip && rc.tintState === tintState && rc.tyPx === snappedTy && rc.sqW === sqW && rc.sqH === sqH && rc.cw === a.canvas.width && rc.ch === a.canvas.height) {
          perfStats.canvasSkips += 1;
        } else {
          rc.poseKey = effectivePose; rc.frameIdx = frameIdx; rc.flip = flip; rc.tintState = tintState;
          rc.tyPx = snappedTy; rc.sqW = sqW; rc.sqH = sqH; rc.cw = a.canvas.width; rc.ch = a.canvas.height;
          const colorResolver = isChromaCat
            ? (ch, gx, gy, pal) => (ch === '#' ? evalChromaColorAt(gx, gy, chromaPhase, false) : ch === 's' ? evalChromaColorAt(gx, gy, chromaPhase, true) : pal[ch])
            : null;
          const overlayPainter =
            rulerOn || (isChromaCat && (earSparkPhase < 3 || (earSparkPhase >= 5 && earSparkPhase < 8)))
              ? (c2, oxG, oyG, pxS) => {
                  if (isChromaCat && (earSparkPhase < 3 || (earSparkPhase >= 5 && earSparkPhase < 8))) {
                    const leftEar = earSparkPhase < 3, sx = (oxG + (leftEar ? 2 : 13)) * pxS, sy = (oyG - 3) * pxS;
                    c2.fillStyle = '#FFFFFF';
                    c2.fillRect(sx, sy, pxS, pxS);
                    if (earSparkPhase === 1 || earSparkPhase === 6) {
                      c2.fillRect(sx - pxS, sy, pxS, pxS); c2.fillRect(sx + pxS, sy, pxS, pxS);
                      c2.fillRect(sx, sy - pxS, pxS, pxS); c2.fillRect(sx, sy + pxS, pxS, pxS);
                    }
                  }
                  if (rulerOn) { c2.fillStyle = 'rgba(234,67,53,0.92)'; c2.fillRect(0, (oyG + 10) * pxS - 1, (oxG + 20) * pxS, 1); }
                }
              : null;
          const rimPainter = bLv > 0 || hLv > 0
            ? (c2, cw, oxG, oyG, pxS) => {
                if (typeof c2.createRadialGradient !== 'function') return;
                const by = (oyG + 10) * pxS;
                c2.save();
                c2.globalCompositeOperation = 'source-atop';
                if (bLv > 0) {
                  const p = RIM_PALS[rim.t] || RIM_PALS.default, o = rim.d ? 0 : 2, lv = (bLv / 12) * (rim.d ? 1 : 0.65), gx = (oxG + 8) * pxS + bDir * 9;
                  const paint = (yy, r, h, s0, s1) => {
                    const g = c2.createRadialGradient(gx, yy, 0, gx, yy, r);
                    g.addColorStop(0, s0);
                    if (s1) g.addColorStop(0.5, s1);
                    g.addColorStop(1, `rgba(${p[o + (s1 ? 1 : 0)]},0)`);
                    c2.fillStyle = g; c2.fillRect(0, max(0, by - h), cw, h);
                  };
                  paint(by + 2, 34, 30, `rgba(${p[o]},${(0.36 * lv).toFixed(3)})`, `rgba(${p[o + 1]},${(0.16 * lv).toFixed(3)})`);
                  paint(by, 26, pxS, `rgba(${p[o]},${(0.3 * lv).toFixed(3)})`, '');
                }
                if (hLv > 0) {
                  const p = RIM_PALS[hTone] || RIM_PALS.amber, o = hDark ? 0 : 2, lv = (hLv / 10) * (bLv > 0 ? 0.85 : 1);
                  const gx = (oxG + 8) * pxS + hDir * 12, gy = (oyG + 6) * pxS;
                  const g = c2.createRadialGradient(gx, gy, 0, gx, gy, 32);
                  g.addColorStop(0, `rgba(${p[o]},${(0.42 * lv).toFixed(3)})`);
                  g.addColorStop(0.52, `rgba(${p[o + 1]},${(0.18 * lv).toFixed(3)})`);
                  g.addColorStop(1, `rgba(${p[o + 1]},0)`);
                  c2.fillStyle = g; c2.fillRect(0, max(0, (oyG - 2) * pxS), cw, 13 * pxS);
                  if (hDir !== 0) {
                    const ex = (oxG + (hDir > 0 ? 14 : 1)) * pxS;
                    const eg = c2.createRadialGradient(ex + pxS * 0.5, gy, 0, ex + pxS * 0.5, gy, 20);
                    eg.addColorStop(0, `rgba(${p[o]},${(0.34 * lv).toFixed(3)})`);
                    eg.addColorStop(1, `rgba(${p[o]},0)`);
                    c2.fillStyle = eg; c2.fillRect(ex - pxS, max(0, (oyG - 1) * pxS), pxS * 3, 11 * pxS);
                  }
                }
                c2.restore();
              }
            : null;
          renderPixelLayers(a.canvas, dpr, OX, OY, PX, PALETTES[a.kind], layers, {
            ctx: a._ctx, mirror: flip, tyPx: snappedTy, sqW, sqH, rotDeg: 0, colorResolver, overlayPainter, rimPainter,
          });
          perfStats.canvasDraws += 1;
        }
      }

      const nextMiniDisplay = miniPileEnabled ? 'flex' : 'none';
      if (lastMiniDisplay !== nextMiniDisplay) {
        lastMiniDisplay = nextMiniDisplay;
        miniGroupEl.style.display = nextMiniDisplay;
      }
      if (miniPileEnabled) {
        syncMiniDom(true);
        const safeRight = max(48, (stageBoundsX().maxX || 680) - 48);
        if (!reducedMotion && !dozing && yieldMode !== 'peek' && lastCrabStepTick !== tickIdx) {
          lastCrabStepTick = tickIdx;
          const freeCorridorCrabs = miniCrabs.filter((mc) => !mc.dragging && !mc.ballisticActive && !mc.stackedOn && !mc.leap && mc.y === 0);
          const crabEvs = stepMiniCrabCorridor(freeCorridorCrabs, {
            minX: 2,
            maxX: safeRight,
            contactDist: 26,
            nowTick: tickIdx,
          });
          if (crabEvs.length) {
            recordInteraction(crabEvs[0].type, crabEvs[0].pair, now);
          }
        }
        syncAllStackedFollowers();
        miniCrabs.forEach((mc, idx) => {
          const anim = MINI_ANIM_FRAMES[mc.id];
          const moving = !reducedMotion && !dozing && yieldMode !== 'peek';

          if (mc.stackedOn && mc.perchUntil > 0 && now >= mc.perchUntil && !mc.dragging) {
            mc.perchUntil = 0; const prevY = computeWorldFootY(mc), jumpDir = idx % 2 === 0 ? -1 : 1;
            mc.stackedOn = null; mc.y = prevY;
            startMiniBallistic(mc, jumpDir * 2.8, -3.6, { noSnap: true });
          }
          if (mc.leap && !mc.dragging) {
            const lp = mc.leap, k = min(1, (tickIdx - lp.startTick + 1) / max(1, lp.ticks));
            setEntWorldCx(mc, lp.cx0 + (lp.cx1 - lp.cx0) * k);
            mc.y = -round(lp.peak * sin(PI * k));
            if (k >= 1) {
              mc.leap = null; mc.y = 0;
              const holder = lp.landOnto ? getEnt(lp.landOnto) : null;
              if (holder && !holder.dragging && getTowerMembers(holder.id).length < maxTowerDepthAllowed()) {
                mc.stackedOn = holder.id; mc.perchUntil = now + 7200; syncAllStackedFollowers();
              } else enforceGroundSeparation();
            }
          }
          const cycle = (tickIdx + idx * 7) % 24, isTrick = moving && !mc.stackedOn && cycle >= 18;
          const inBump = moving && tickIdx < mc.bumpUntilTick, inPassHop = moving && tickIdx < mc.passHopUntilTick;
          let sprite = mc.dragging ? (tickIdx % 2 === 0 ? anim.walkB : MINI_SPRITES[mc.id])
            : mc.leap || inBump || (isTrick && !inPassHop) || (mc.stackedOn && cycle >= 20) ? anim.trick
            : !mc.stackedOn && moving && tickIdx % 4 >= 2 ? anim.walkB : MINI_SPRITES[mc.id];
          if (tickIdx >= mc.nextBlink) { mc.blinkAt = tickIdx; mc.nextBlink = tickIdx + ticksIn(2600, 6500); }
          if (!mc.dragging && tickIdx - mc.blinkAt >= 0 && tickIdx - mc.blinkAt < 2 && !isTrick && !inBump) sprite = miniBlinkFrame(sprite);
          const tc = cycle - 18;
          let hopPx = 0;
          if (!mc.dragging && !mc.stackedOn && !mc.leap) {
            if (inPassHop) { const rem = mc.passHopUntilTick - tickIdx; hopPx = rem === 2 || rem === 3 ? -4 : -2; }
            else if (inBump) hopPx = -2;
            else if (moving) hopPx = (isTrick ? (tc === 1 || tc === 2 ? -1 : 0) : (tickIdx + idx * 3) % 14 === 0 ? -1 : 0) * 2;
          }
          const actPos = !mc.dragging && !mc.stackedOn && !mc.leap ? miniActPose(mc, sprite, anim) : null;
          const targetSprite = actPos ? actPos.sprite : sprite, targetMirror = actPos ? !!actPos.mirror : !!(moving && mc.dir < 0);
          const targetTy = actPos ? actPos.hopPx : hopPx, mcDirect = syncDirectMotionDomAttr(mc, mc.canvas);
          let targetX, targetY;
          if (mc.stackedOn && !mc.dragging) {
            targetX = snapCoord(getEntWorldCx(getTowerRoot(mc.id) || mc) - 32, mcDirect);
            targetY = snapCoord(computeWorldFootY(mc) + (yieldMode === 'peek' ? PEEK_Y : 0), mcDirect);
            mc.px = targetX; mc.lastX = round(targetX);
          } else if (actPos) {
            targetX = actPos.x; targetY = actPos.y;
            if (actPos.y === 0) mc.px = mc.lastX = clamp(actPos.x, 2, safeRight);
          } else {
            const rawX = mc.dragging ? mc.px : clamp(moving ? mc.px : (mc.px ?? mc.x), 2, safeRight);
            targetX = snapCoord(rawX, mcDirect);
            targetY = snapCoord((mc.y || 0) + (yieldMode === 'peek' && !mc.dragging && !mc.stackedOn && !mc.leap ? MINI_PEEK_Y : 0), mcDirect);
            mc.lastX = round(targetX);
          }
          const mz = miniZ(mc);
          if (!mc.canvas) return;
          const mKey = `${computeLayersFrameIdx([targetSprite])}|${targetMirror ? 1 : 0}|${targetTy}|${mc.canvas.width}`;
          if (mc.lastFrameKey !== mKey) {
            mc.lastFrameKey = mKey;
            renderPixelLayers(mc.canvas, dpr, 2, 5, 2, PALETTES[mc.id], [targetSprite], { ctx: mc._ctx, mirror: targetMirror, tyPx: targetTy });
          }
          applyMiniTransform(mc, targetX, targetY, mz, mc.dragging || mc.ballisticActive ? mc.rot : 0);
        });
      } else {
        miniCrabs.forEach((mc) => { mc.act = mc.stackedOn = null; mc.dragging = mc.ballisticActive = false; mc.rot = mc.y = 0; });
        syncMascotDragRootAttr();
      }
      const draggingMain = activeMainActors().find((a) => a.dragging);
      enforceGroundSeparation(draggingMain ? draggingMain.id : (miniCrabs.find((m) => m.dragging) || {}).id || null);
      for (const a of activeMainActors()) applyActorTransform(a, now);
      if (miniPileEnabled) {
        const miniPeekY = yieldMode === 'peek' ? MINI_PEEK_Y : 0;
        for (const mc of miniCrabs) {
          if (!mc.dragging && !mc.ballisticActive && !mc.stackedOn && !mc.act && !mc.leap && mc.y === 0) {
            syncDirectMotionDomAttr(mc, mc.canvas);
            applyMiniTransform(mc, round(mc.px), miniPeekY, null, 0);
          }
        }
      }
      stepAndPaintChromaFx();
    };

    const startClip = (actor, pose, durationMs, opts = {}) => {
      const now = nowMs();
      actor.overridePose = pose;
      actor.overrideUntil = now + durationMs;
      actor.overrideRot = opts.rot || 0;
      actor.mirror = !!opts.mirror;
      actor.faceDir = opts.face || null;
      actor.clipParam = opts.param ?? null;
      actor.clipStartTick = tickIdx;
      if (opts.sym) {
        actor.sym = opts.sym;
        actor.symUntil = now + (opts.symDurationMs || durationMs);
      }
      if (opts.patrolDir) actor.patrolDir = opts.patrolDir;
    };

    // 统一清理角色瞬态姿态/物理状态，根治交叉打断导致的残余旋转/镜像/序列卡死
    const resetActorTransient = (ent, opts = {}) => {
      if (!ent) return;
      if (!opts.keepFly) ent.flying += 1;
      if (!opts.keepBallistic) ent.ballisticActive = false;
      ent.leap = null;
      if (!opts.keepVel) {
        ent.vx = 0;
        ent.vy = 0;
      }
      ent.rot = 0;
      if (isMiniEnt(ent)) {
        if (!opts.keepAct) ent.act = null;
        return;
      }
      if (!opts.keepPose) {
        ent.overridePose = null;
        ent.overrideUntil = 0;
      }
      ent.overrideRot = 0;
      ent.balRot = 0;
      if (!opts.keepMirror) ent.mirror = false;
      ent.faceDir = null;
      ent.clipParam = null;
      if (!opts.keepSeq) {
        ent.seq = null;
        ent.seqThen = null;
      }
    };

    // 减少动态开启：中止抛掷/巡逻/序列与星屑，回到静态待机
    function freezeMotion() {
      chromaSparks.length = 0;
      releaseFxCanvas();
      for (const a of activeMainActors()) {
        const keepPose = a.overridePose && a.overridePose !== 'walk' && a.overridePose !== 'dangle';
        resetActorTransient(a, { keepPose });
        a.passBoostUntil = 0;
        if (!a.stackedOn) a.y = 0;
      }
      miniCrabs.forEach((mc) => {
        resetActorTransient(mc, { keepAct: Boolean(mc.act && mc.act.type === 'wave') });
        mc.bumpUntilTick = -1;
        mc.passHopUntilTick = -1;
        mc.cooldownTick = -1;
        if (!mc.stackedOn) {
          mc.y = 0;
          mc.px = mc.x;
          mc.lastX = mc.x;
        }
      });
      for (const a of activeMainActors()) {
        if (a.overridePose === 'carry') a.overrideUntil = 0;
      }
      resetHomePositions(false);
    }

    const toggleChromaResonance = (now, targetCat = null) => {
      prismaticCoat = !prismaticCoat;
      writeChromaSaved(prismaticCoat);
      const cat = targetCat || actors.cat || activeMainActors().find((a) => a.kind === 'cat') || leaderActor();
      if (!cat) return;
      resetActorTransient(cat);
      const catCx = getEntWorldCx(cat);
      const catFootY = computeWorldFootY(cat);
      if (prismaticCoat) {
        spawnChromaBurst(catCx, catFootY - 18, 12, false);
        playSeq(cat, hopSteps('spinHop'));
        cat.sym = 'spark';
        cat.symUntil = now + 1500;
        recordInteraction('chromaAwaken', cat.id, now);
      } else {
        spawnChromaBurst(catCx, catFootY - 16, 6, true);
        startClip(cat, 'groom', 800, { sym: 'note' });
        recordInteraction('chromaRest', cat.id, now);
      }
    };

    // ── 五段递进戳戳气鼓鼓 + 叠塔连击四下切换隐藏棱彩形态 ────────────────────
    const triggerPoke = (actor, fromPointer) => {
      if (!actor) return;
      const now = nowMs();
      markActivity();

      if (actor.kind === 'cat') {
        const towerLen = getTowerMembers(actor.id).length;
        if (towerLen >= 2 && (prismaticCoat || (chromaGates.tuned && chromaGates.forged))) {
          while (chromaTapTimes.length && now - chromaTapTimes[0] > 2600) chromaTapTimes.shift();
          chromaTapTimes.push(now);
          if (chromaTapTimes.length >= 4) {
            chromaTapTimes.length = 0;
            actor.pokeCount = 0;
            toggleChromaResonance(now, actor);
            renderAllFrames(now);
            return;
          }
          startClip(actor, 'happy', 550, { sym: 'spark' });
          renderAllFrames(now);
          return;
        }
      }

      if (now - actor.lastPokeAt > 4500) actor.pokeCount = 0;
      actor.pokeCount += 1;
      actor.lastPokeAt = now;
      const inTower = getTowerMembers(actor.id).length >= 2;

      if (actor.pokeCount === 1) {
        const firstPose =
          actor.kind === 'cat' && random() < 0.45
            ? 'groom'
            : actor.kind === 'dragon' && random() < 0.55
              ? 'dragonFlame'
              : actor.kind === 'whale' && random() < 0.55
                ? 'whaleSpout'
                : 'happy';
        startClip(actor, firstPose, firstPose === 'dragonFlame' || firstPose === 'whaleSpout' ? 1400 : 750, { sym: 'spark' });
        if (fromPointer && !inTower) startBallistic(actor, 0, -4.4, { anticipate: true });
      } else if (actor.pokeCount === 2) {
        // 作废第 1 击可能挂起的 200ms 延迟弹射，防止 jiggle 被滞后弹飞打断
        actor.flying += 1;
        actor.seq = null;
        startClip(actor, 'jiggle', 950, { sym: 'note' });
      } else if (actor.pokeCount === 3) {
        actor.flying += 1;
        startClip(actor, 'tilt', 1100, { rot: -9, sym: 'q' });
      } else if (actor.pokeCount === 4) {
        startClip(actor, 'wow', 950, { sym: 'bang' });
        if (fromPointer && !inTower) startBallistic(actor, 0, -3.2, { anticipate: true });
      } else {
        actor.flying += 1;
        actor.pokeCount = 0;
        startClip(actor, 'sulk', 3200, { mirror: true, sym: 'vein' });
      }
      renderAllFrames(now);
    };

    // ── 紧凑时间轴剧本表驱动：日常剧场 + 彩蛋 + 合演（Batch 2 Slash 剧场复用此执行器）──
    const DAILY_BASE = 'letter,plant,butterfly,walk'.split(',');
    const DAILY_POOL = {
      clawd: [...'polish,eat,stretch,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      cat: [...'groom,eatFish,chaseDot,catStretch,yawnStretch'.split(','), ...DAILY_BASE],
      dragon: [...'dragonFlame,polish,eat,stretch,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
      whale: [...'whaleSpout,eatFish,spinHop,wave,yawn'.split(','), ...DAILY_BASE],
    };
    const DAILY_WEIGHTS = { wave: 1.3, yawn: 0.6, yawnStretch: 1.1, dragonFlame: 2.2, whaleSpout: 2.2 };
    const NIGHT_BOOST = new Set(['yawn', 'yawnStretch', 'stretch', 'catStretch']);
    const CLIP_MS = { wave: 1500, yawn: 1300, yawnStretch: 2200, dragonFlame: 2400, whaleSpout: 2400 };
    const isLateNight = () => {
      const h = new Date().getHours();
      return h >= 23 || h < 5;
    };
    const pickDaily = (pool) => {
      const night = isLateNight();
      const ws = pool.map((k) => (DAILY_WEIGHTS[k] ?? 1) * (night && NIGHT_BOOST.has(k) ? 3 : 1));
      let r = random() * ws.reduce((s, w) => s + w, 0);
      for (let i = 0; i < pool.length; i++) {
        r -= ws[i];
        if (r < 0) return pool[i];
      }
      return pool[pool.length - 1];
    };
    const EGGS = ['onFire', 'cheerSticks', 'rickroll', 'siren'];
    const DUETS = [['chatGreet', 0.4], ['lookNod', 0.25], ['catRub', 0.2], ['readAlong', 0.15]];
    const pickDuet = () => {
      let r = random();
      for (const [k, w] of DUETS) if ((r -= w) < 0) return k;
      return 'chatGreet';
    };

    const stageBusy = () =>
      streaming ||
      hasError ||
      yieldMode !== 'none' ||
      activeMainActors().some((a) => a.dragging || a.stackedOn) ||
      miniCrabs.some((m) => m.dragging || m.stackedOn);

    let duetSerial = 0;
    const THEATER_SCRIPTS = {
      lookNod: (ctx) => {
        const mains = ctx.mains;
        const steps = [];
        for (let i = 0; i < mains.length; i += 2) {
          const a = mains[i];
          const b = mains[i + 1];
          if (b) {
            const f = faceToward(a, b);
            steps.push([0, a.id, 'lookNod', 2000, { face: f, param: 5 }]);
            steps.push([0, b.id, 'lookNod', 2000, { face: f === 'right' ? 'left' : 'right', param: 9 }]);
          } else {
            steps.push([0, a.id, 'lookNod', 2000, { face: 'left', param: 5 }]);
          }
        }
        return { dur: 2500, steps };
      },
      readAlong: (ctx) => ({
        dur: 2500,
        steps: ctx.mains.map((a, idx) => [0, a.id, 'readAlong', 1600, idx % 2 === 0 ? { sym: 'note' } : {}]),
      }),
      chatGreet: (ctx) => ({
        dur: 2500,
        steps: [
          ...ctx.mains.map((a) =>
            a.kind === 'dragon'
              ? [0, a.id, 'dragonFlame', 2200, { sym: 'spark' }]
              : a.kind === 'whale'
                ? [0, a.id, 'whaleSpout', 2200, { sym: 'heart' }]
                : a.kind === 'cat'
                  ? [0, a.id, 'chatGreet', 2400, { mirror: true, sym: 'note' }]
                  : [0, a.id, 'chatGreet', 2400, { sym: 'heart' }]
          ),
          [0, 'crabsWave'],
        ],
      }),
      catRub: (ctx) => {
        const cat = ctx.mains.find((a) => a.kind === 'cat');
        const buddy = ctx.mains.find((a) => a !== cat && a.kind === 'clawd') || ctx.mains.find((a) => a !== cat);
        if (!cat || !buddy) return THEATER_SCRIPTS.chatGreet(ctx);
        const dir = buddy.x < cat.x ? -1 : 1;
        const wt = min(16, round(max(0, abs(buddy.x - cat.x) - 46) / 1.4));
        const wm = wt * TICK;
        const steps = [];
        if (wt >= 2) steps.push([0, cat.id, 'walk', wm, { patrolDir: dir }]);
        steps.push([wm, cat.id, 'groom', 1600, { mirror: dir < 0 }]);
        steps.push([wm + 400, buddy.id, 'pet', 1300, { sym: 'heart' }]);
        if (wt >= 2) steps.push([wm + 1700, cat.id, 'walk', wm, { patrolDir: -dir }]);
        steps.push([wm * 2 + 1800, 'resetHome']);
        return { dur: wm * 2 + 2000, steps };
      },
    };

    const runDuet = (name) => {
      const now = nowMs();
      const mains = activeMainActors();
      if (!mains.length) {
        if (miniPileEnabled) { crabsWave(); renderAllFrames(now); }
        return;
      }
      const specFn = THEATER_SCRIPTS[name] || THEATER_SCRIPTS.chatGreet;
      const spec = specFn({ mains, now });
      const serial = (duetSerial += 1);
      duetUntil = now + (spec.dur || 2500);
      const alive = () => serial === duetSerial && !disposed && !stageBusy() && !reducedMotion && !isHostSleeping() && !isWindowBlurred();
      const exec = (step) => {
        const [, who, pose, dur, opts] = step;
        if (who === 'crabsWave') crabsWave();
        else if (who === 'resetHome') resetHomePositions(false);
        else if (isFn(who)) who();
        else if (hasOwn(actors, who) && actors[who]) startClip(actors[who], pose, dur, opts || {});
      };
      for (const st of spec.steps) {
        if (!st[0]) exec(st);
        else later(st[0], () => { if (alive()) { exec(st); renderAllFrames(); } });
      }
      renderAllFrames(now);
    };

    const pickNextTheater = () => {
      if (disposed || isHostDetached() || parked) {
        theaterTimer = 0;
        return;
      }
      if (!stageBusy() && !reducedMotion && !dozing && !isHostSleeping() && !isWindowBlurred() && !isPpOpen()) {
        const now = nowMs();
        const mains = activeMainActors();
        const allIdle = mains.every((a) => !a.overridePose || now >= a.overrideUntil);
        const crabBusy = miniCrabs.some((mc) => mc.act);

        if (!mains.length) {
          if (miniPileEnabled && !crabBusy && random() < 0.35) {
            crabsWave();
            renderAllFrames(now);
          }
        } else if (miniPileEnabled && allIdle && !crabBusy && random() < 0.18) {
          const r = random();
          if (r < 0.4 ? runCrabChase(false) : r < 0.8 ? runCrabRide(false) : (crabsWave(), true)) renderAllFrames(now);
        } else if (allIdle && random() < 0.3) {
          runDuet(pickDuet());
        } else {
          const target = mains[theaterCursor % mains.length];
          theaterCursor += 1;
          if (!target.overridePose || now >= target.overrideUntil) {
            if (random() < 0.06) {
              startClip(target, EGGS[floor(random() * EGGS.length)], 3800);
            } else {
              const clip = pickDaily(DAILY_POOL[target.kind] || DAILY_POOL.clawd);
              startClip(target, clip, CLIP_MS[clip] || 3600, { patrolDir: random() < 0.5 ? -1 : 1 });
              if (clip === 'walk') {
                const walker = target;
                const backOk = () => !stageBusy() && !reducedMotion && actors[walker.id] === walker && !walker.seq && walker.y === 0 && !isHostSleeping();
                later(3700, () => { if (backOk()) startClip(walker, 'walk', 3600, { patrolDir: -walker.patrolDir }); });
                later(7400, () => { if (backOk()) resetHomePositions(true); });
              }
            }
            renderAllFrames(now);
          }
        }
      }
      if (!disposed && !dozing && !parked && !isHostDetached() && !isDocHidden() && !isHostSleeping() && !isWindowBlurred() && !isPpOpen()) {
        theaterTimer = setTimeout(pickNextTheater, 4600 + round(random() * 2600));
      } else {
        theaterTimer = 0;
      }
    };
    const scheduleTheater = (delayMs) => {
      clearTimeout(theaterTimer);
      theaterTimer = 0;
      if (disposed || dozing || parked || isHostDetached() || isDocHidden() || isHostSleeping() || isWindowBlurred() || isPpOpen()) return;
      theaterTimer = setTimeout(pickNextTheater, delayMs ?? 4600 + round(random() * 2600));
    };
    scheduleTheater(3800);

    const trySnapOntoTower = (mover, now = nowMs()) => {
      if (!mover || mover.dragging) return false;
      const moverChain = getTowerMembers(mover.id), maxDepth = maxTowerDepthAllowed(), moverCx = getEntWorldCx(mover), moverFootY = mover.y || 0, seenRoots = new Set(moverChain);
      for (const cand of allActiveEnts()) {
        const root = getTowerRoot(cand.id);
        if (!root || seenRoots.has(root.id)) continue;
        seenRoots.add(root.id);
        if (root.dragging || root.ballisticActive || root.leap || (root.y || 0) < -4) continue;
        if (!isMiniEnt(root) && now < root.overrideUntil && ['onFire', 'siren', 'spinHop'].includes(root.overridePose)) continue;
        const baseChain = getTowerMembers(root.id);
        if (baseChain.length + moverChain.length > maxDepth) continue;
        const top = getEnt(baseChain[baseChain.length - 1]);
        if (!top || top.dragging || top.ballisticActive || top.leap || ((top.y || 0) < -2 && !top.stackedOn)) continue;
        const perchY = computeWorldFootY(top) - mountStepH(top.id);
        if (abs(moverCx - getEntWorldCx(top)) <= 28 && moverFootY >= perchY - 24 && moverFootY <= perchY + 20) {
          resetActorTransient(mover, { keepFly: true });
          mover.stackedOn = top.id; mover.y = mover.perchUntil = 0;
          if (!isMiniEnt(mover)) { mover.overridePose = 'happy'; mover.overrideUntil = now + 950; mover.sym = 'heart'; mover.symUntil = now + 1100; playSeq(mover, [['happy', 1, 2, -1]]); }
          syncAllStackedFollowers(); renderAllFrames(now); return true;
        }
      }
      return false;
    };
    const startGravitySettle = (subRoot, targetHolderId) => {
      if (!subRoot) return;
      const subLen = getTowerMembers(subRoot.id).length;
      const landSettle = (holder, playAnim) => {
        subRoot.ballisticActive = false; subRoot.vx = subRoot.vy = subRoot.rot = subRoot.y = 0;
        if (holder) {
          subRoot.stackedOn = holder.id;
          if (playAnim && !isMiniEnt(subRoot)) playSeq(subRoot, [['idle', 1, 2, -1]]);
          syncAllStackedFollowers();
        } else {
          subRoot.stackedOn = null;
          if (playAnim && !isMiniEnt(subRoot)) playSeq(subRoot, landingSteps(1));
          enforceGroundSeparation();
        }
      };
      if (reducedMotion) {
        subRoot.flying += 1;
        const holder = targetHolderId ? getEnt(targetHolderId) : null;
        landSettle(holder && !holder.dragging && getTowerMembers(holder.id).length + subLen <= maxTowerDepthAllowed() ? holder : null, false);
        renderAllFrames(); return;
      }
      const settleId = (subRoot.flying += 1);
      subRoot.ballisticActive = true;
      syncDirectMotionDomAttr(subRoot, isMiniEnt(subRoot) ? subRoot.canvas : subRoot.el);
      let vy = 0.65, prev = nowMs();
      const step = (now) => {
        if (disposed || settleId !== subRoot.flying || subRoot.dragging) { if (disposed || subRoot.dragging) subRoot.ballisticActive = false; return; }
        const k = max(0.5, min(2.5, (now - prev) / 16.6667)); prev = now;
        let holder = targetHolderId ? getEnt(targetHolderId) : null;
        if (holder && (holder.dragging || getTowerMembers(holder.id).includes(subRoot.id) || getTowerMembers(holder.id).length + subLen > maxTowerDepthAllowed())) holder = null;
        const goalY = holder ? computeWorldFootY(holder) - mountStepH(holder.id) : 0;
        if (isDocHidden() || isHostSleeping() || parked) { landSettle(holder, false); syncTower(subRoot, now); reclaimStageVram(); return; }
        if (holder) { const curCx = getEntWorldCx(subRoot); setEntWorldCx(subRoot, curCx + (getEntWorldCx(holder) - curCx) * min(1, 0.35 * k)); }
        vy = min(14, vy + 0.54 * k); subRoot.y += vy * k; subRoot.vy = vy;
        if (subRoot.y >= goalY) { landSettle(holder, true); syncTower(subRoot, now); renderAllFrames(now); return; }
        syncAllStackedFollowers(); syncTower(subRoot, now); rAF(step);
      };
      rAF(step);
    };
    const detachWithGravitySettle = (pulledId) => {
      const pulled = getEnt(pulledId);
      if (!pulled) return;
      const lowerHolderId = pulled.stackedOn || null, upperRider = findDirectRider(pulledId);
      if (upperRider) {
        const riderStartFootY = computeWorldFootY(upperRider), riderStartCx = getEntWorldCx(upperRider);
        upperRider.stackedOn = null; upperRider.perchUntil = 0;
        resetActorTransient(upperRider, { keepFly: true });
        setEntWorldCx(upperRider, riderStartCx); upperRider.y = riderStartFootY;
      }
      pulled.stackedOn = null; pulled.perchUntil = 0;
      if (upperRider) startGravitySettle(upperRider, lowerHolderId);
    };
    const dismountRidersSideHop = (baseId) => {
      const chain = getTowerMembers(baseId), idx = chain.indexOf(baseId);
      if (idx < 0 || idx >= chain.length - 1) return false;
      const snapshots = chain.slice(idx + 1).map((id) => getEnt(id)).filter(Boolean).map((r) => ({ r, footY: computeWorldFootY(r), cx: getEntWorldCx(r) }));
      for (const s of snapshots) { s.r.stackedOn = null; s.r.perchUntil = 0; resetActorTransient(s.r, { keepFly: true }); s.r.y = s.footY; setEntWorldCx(s.r, s.cx); }
      snapshots.forEach((s, i) => {
        const dir = i % 2 === 0 ? -1 : 1;
        if (reducedMotion) { setEntWorldCx(s.r, s.cx + dir * (28 + i * 18)); s.r.y = 0; }
        else { const isM = isMiniEnt(s.r); startEntityBallistic(s.r, dir * ((isM ? 2.6 : 2.8) + i * 0.6), (isM ? -3.5 : -3.8) - i * 0.4, { noSnap: true }); }
      });
      if (reducedMotion) { enforceGroundSeparation(); renderAllFrames(); }
      return true;
    };
    const triggerObstacleEncounter = (moverId, obstacleId, forcedAction = null) => {
      const mover = getEnt(moverId), obs = getEnt(obstacleId);
      if (!mover || !obs || mover.id === obs.id) return null;
      const now = nowMs(), obsRoot = getTowerRoot(obs.id) || obs;
      if (obsRoot.id === mover.id) return null;
      const moverCx = getEntWorldCx(mover), obsCx = getEntWorldCx(obsRoot), dir = moverCx <= obsCx ? 1 : -1;
      const landCx = obsCx + dir * (entHalfW(obsRoot) + entHalfW(mover) + 12), { minX, maxX } = stageBoundsX(), mHw = entHalfW(mover);
      const canLeap = landCx >= minX + mHw + 2 && landCx <= maxX - mHw - 2, obsTowerLen = getTowerMembers(obsRoot.id).length;
      const canPerch = getTowerMembers(mover.id).length === 1 && obsTowerLen < maxTowerDepthAllowed();
      let action = forcedAction || chooseObstacleAction({ canLeap, canPerch });
      if (action === 'autoPerch' && !canPerch) action = canLeap ? 'leapfrog' : 'greetTurn';
      if (action === 'leapfrog' && !canLeap) action = canPerch ? 'autoPerch' : 'greetTurn';
      if (action === 'leapfrog') {
        const peak = min(62, 26 + max(0, obsTowerLen - 1) * 14);
        resetActorTransient(mover, { keepFly: true });
        if (reducedMotion) { setEntWorldCx(mover, landCx); mover.y = 0; enforceGroundSeparation(); }
        else {
          mover.leap = { cx0: moverCx, cx1: landCx, peak, startTick: tickIdx, ticks: 6, landOnto: null };
          if (!isMiniEnt(mover)) { mover.faceDir = dir > 0 ? 'right' : 'left'; mover.sym = 'spark'; mover.symUntil = now + 750; }
        }
      } else if (action === 'autoPerch') {
        const top = getStackTop(obsRoot.id);
        resetActorTransient(mover, { keepFly: true });
        if (reducedMotion) { mover.stackedOn = top.id; mover.y = 0; mover.perchUntil = now + 7200; syncAllStackedFollowers(); }
        else {
          mover.leap = { cx0: moverCx, cx1: getEntWorldCx(top), peak: max(26, abs(computeWorldFootY(top) - mountStepH(top.id)) + 10), startTick: tickIdx, ticks: 5, landOnto: top.id };
          if (!isMiniEnt(obsRoot) && !obsRoot.dragging && !obsRoot.stackedOn) startClip(obsRoot, 'walk', 2800, { patrolDir: dir });
        }
      } else {
        action = 'greetTurn';
        if (isMiniEnt(mover)) { mover.act = null; mover.bumpUntilTick = tickIdx + 6; mover.blinkAt = tickIdx; mover.dir = -dir; setEntWorldCx(mover, moverCx - dir * 4); }
        else {
          mover.nextBlinkTick = tickIdx; mover.patrolDir = -dir;
          startClip(mover, mover.kind === 'clawd' ? 'wave' : 'tilt', 560, { face: dir > 0 ? 'right' : 'left', sym: 'note', rot: mover.kind === 'cat' ? -8 : 0 });
          later(520, () => { if (!disposed && !stageBusy() && !reducedMotion && !dozing && !mover.dragging && !mover.stackedOn) startClip(mover, 'walk', 2000, { patrolDir: -dir }); });
        }
        if (isMiniEnt(obsRoot)) { obsRoot.bumpUntilTick = tickIdx + 5; obsRoot.blinkAt = tickIdx; }
        else { obsRoot.nextBlinkTick = tickIdx; obsRoot.nodY = PX; obsRoot.nodUntil = now + 180; }
      }
      recordInteraction(action, `${mover.id}->${obsRoot.id}`, now); renderAllFrames(now);
      return action;
    };

    // 统一主宠 + 迷你蟹弹道物理循环
    const launchEntity = (ent, vx0, vy0, bopts = {}) => {
      const mini = isMiniEnt(ent), flightId = (ent.flying += 1);
      const hasReboundTarget = !mini && typeof bopts.reboundTargetX === 'number' && isFin(bopts.reboundTargetX);
      const vLim = mini ? 14 : 18, maxVx = hasReboundTarget ? 64 : vLim;
      let vx = clamp(vx0, -maxVx, maxVx), vy = clamp(vy0, -vLim, vLim), bounces = 0, scattered = false;
      resetActorTransient(ent, { keepFly: true, keepVel: true, keepBallistic: true });
      ent.ballisticActive = true;
      if (!mini) { ent.reboundNoBump = !!bopts.reboundNoBump; ent.overridePose = 'dangle'; ent.overrideUntil = nowMs() + 3000; }
      syncDirectMotionDomAttr(ent, mini ? ent.canvas : ent.el);
      let prev = nowMs();
      const step = (now) => {
        if (disposed || flightId !== ent.flying || ent.dragging) { if (disposed || ent.dragging) ent.ballisticActive = false; return; }
        if (isDocHidden() || isHostSleeping() || parked) {
          if (hasReboundTarget) ent.x = max(8, min(maxXFor(readStageWidth()), bopts.reboundTargetX));
          if (!mini) ent.reboundNoBump = false;
          resetActorTransient(ent, { keepFly: true }); ent.y = 0; enforceGroundSeparation();
          if (!mini) applyActorTransform(ent, now); else syncTower(ent, now);
          reclaimStageVram();
          return;
        }
        const k = max(0.5, min(2.5, (now - prev) / 16.6667)); prev = now;
        vy += (mini ? 0.46 : 0.44) * k;
        const drag = Math.pow(mini ? 0.985 : 0.988, k); vx *= drag; vy *= drag;
        let mainMinX = 8, mainMaxX = 40;
        if (mini) {
          const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent);
          let cx = getEntWorldCx(ent) + vx * k;
          if (cx < minX + hw) { cx = minX + hw; vx = -0.45 * vx; }
          else if (cx > maxX - hw) { cx = maxX - hw; vx = -0.45 * vx; }
          setEntWorldCx(ent, cx); ent.y = max(-180, (ent.y || 0) + vy * k);
        } else {
          ent.x += vx * k; ent.y += vy * k; mainMaxX = maxXFor(readStageWidth());
          if (hasReboundTarget) {
            const targetX = clamp(bopts.reboundTargetX, mainMinX, mainMaxX);
            if ((vx >= 0 && ent.x > targetX) || (vx < 0 && ent.x < targetX)) { ent.x = targetX; vx = 0; }
          }
          if (ent.x < mainMinX) { ent.x = mainMinX; vx = -0.45 * vx; }
          else if (ent.x > mainMaxX) { ent.x = mainMaxX; vx = -0.45 * vx; }
          if (ent.y < -180) { ent.y = -180; vy = -0.45 * vy; }
        }
        ent.vx = vx; ent.vy = vy;
        if (!bopts.noSnap && vy >= 0 && trySnapOntoTower(ent, now)) return;
        if (!mini && !bopts.reboundNoBump) {
          for (const other of activeMainActors()) {
            if (other === ent) continue;
            if (!other.reboundNoBump && !other.dragging && !other.stackedOn && !ent.stackedOn && abs(ent.x - other.x) < 42 && abs(ent.y - other.y) < 22 && ((ent.x < other.x && vx > 0.35) || (ent.x >= other.x && vx < -0.35)) && canTriggerPair('ballistic', now, 650)) {
              const sign = ent.x < other.x ? -1 : 1, incomingVx = vx;
              ent.x = clampActorX(other.x + sign * 42);
              vx = -incomingVx * 0.46; if (abs(vx) < 1.6) vx = sign * 1.8;
              ent.sym = 'sweat'; ent.symUntil = now + 750;
              startClip(other, 'wow', 800, { sym: 'bang', face: sign < 0 ? 'left' : 'right' });
              startEntityBallistic(other, clamp(incomingVx * 0.62 || -sign * 2.6, -7.2, 7.2), -2.7);
              recordInteraction('ballisticBump', `${ent.id}->${other.id}`, now);
              renderAllFrames(now);
              break;
            }
          }
        }
        if (ent.y >= 0) {
          ent.y = 0;
          if (!mini && !scattered) { scattered = true; scatterCrabsNear(ent.x + 48); }
          if (abs(vy) > (mini ? 2.6 : 2.4) && bounces < (mini ? 1 : 2)) {
            vy = -vy * (mini ? 0.32 : 0.36); vx *= mini ? 0.78 : 0.82; bounces += 1;
            if (!mini) playSeq(ent, [['flat', 1, 2, 0]]);
          } else {
            const impact = abs(vy);
            if (hasReboundTarget) ent.x = clamp(bopts.reboundTargetX, mainMinX, mainMaxX);
            if (!mini) ent.reboundNoBump = false;
            resetActorTransient(ent, { keepFly: true });
            if (!mini) {
              const steps = landingSteps(impact > 1.2 || bounces > 0 ? 2 : 1);
              playSeq(ent, steps);
              if (ent.throws >= 3) { ent.throws = 0; startClip(ent, 'angry', 1400 + seqTotalMs(steps), { sym: 'vein' }); }
            }
            enforceGroundSeparation();
            if (!mini) applyActorTransform(ent, now); else syncTower(ent, now);
            renderAllFrames(now);
            return;
          }
        }
        ent.rot = clamp(-vx * 0.65, -14, 14); ent.vx = vx; ent.vy = vy;
        syncAllStackedFollowers();
        if (mini) syncTower(ent, now);
        else { applyActorTransform(ent, now); if (resolvePoseFor(ent, now) !== ent.lastRender.poseKey) renderAllFrames(now); }
        rAF(step);
      };
      rAF(step);
    };
    const startEntityBallistic = (ent, vx0, vy0, bopts = {}) => {
      if (!ent) return;
      const mini = isMiniEnt(ent);
      if (!mini && Math.hypot(vx0, vy0) > 2.2) dismountRidersSideHop(ent.id);
      if (reducedMotion) {
        resetActorTransient(ent, { keepPose: !mini && ent.overridePose !== 'dangle' });
        if (!mini && typeof bopts.reboundTargetX === 'number' && isFin(bopts.reboundTargetX)) ent.x = clampActorX(bopts.reboundTargetX);
        if (bopts.noSnap || !trySnapOntoTower(ent, nowMs())) {
          ent.y = 0; enforceGroundSeparation();
          if (!mini) applyActorTransform(ent); else syncTower(ent);
          renderAllFrames();
        }
        return;
      }
      if (!mini && bopts.anticipate && ent.y === 0 && !ent.stackedOn) {
        const prepId = (ent.flying += 1);
        ent.ballisticActive = false;
        playSeq(ent, [['squash', 2, 2, -1]]);
        later(TICK * 2, () => { if (ent.flying === prepId && !ent.dragging) launchEntity(ent, vx0, vy0, bopts); });
        return;
      }
      launchEntity(ent, vx0, vy0, bopts);
    };
    const startBallistic = startEntityBallistic, startMiniBallistic = startEntityBallistic;

    const dragReleaseHooks = [];
    let dragRafPending = false, dragRafId = 0, typeRaf = 0;
    const schedTypeRender = () => { if (!disposed && !typeRaf) typeRaf = rAF(() => { typeRaf = 0; if (!disposed) renderAllFrames(); }); };
    const cAF =
      (win && isFn(win.cancelAnimationFrame) && win.cancelAnimationFrame.bind(win)) ||
      (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : null);
    const scheduleDragRender = () => {
      if (dragRafPending || disposed) return;
      dragRafPending = true;
      dragRafId = rAF((frameNow) => {
        dragRafId = 0;
        dragRafPending = false;
        if (!disposed) renderAllFrames(frameNow);
      });
    };

    // ── 投喂彩蛋（右键=甜甜圈 / Alt+左键=热咖啡）：立即消气清 pokeCount 并解除 sulk ──
    const feedActor = (actor, item = 'donut') => {
      if (!actor || isMiniEnt(actor) || disposed) return false;
      const now = nowMs();
      markActivity();
      actor.pokeCount = 0;
      actor.lastPokeAt = 0;
      if (actor.overridePose === 'sulk' || actor.overridePose === 'angry') {
        resetActorTransient(actor);
      }
      const pose = item === 'coffee' ? 'feedCoffee' : 'feedDonut';
      startClip(actor, pose, 2200, { sym: 'heart' });
      recordInteraction(pose, actor.id, now);
      renderAllFrames(now);
      return true;
    };

    // 统一主宠 + 迷你蟹指针拖拽绑定（主宠附带右键甜甜圈 & Alt+左键热咖啡投喂）
    const bindEntityPointer = (ent) => {
      const mini = isMiniEnt(ent), domNode = mini ? ent.canvas : ent.el, dragThreshold = mini ? 2.5 : 7;
      let downX = 0, downY = 0, startX = 0, startY = 0, cachedA = 720, cachedB = 680;
      let lastMoveX = 0, lastMoveY = 0, lastMoveT = 0, moved = false, petTimer = 0, petTriggered = false;
      const onDown = (evt) => {
        if (yieldMode === 'peek' || evt.button !== 0 || (mini && !miniPileEnabled)) return;
        evt.preventDefault(); evt.stopPropagation();
        if (!mini && evt.altKey) { feedActor(ent, 'coffee'); return; }
        try { ent.el.setPointerCapture?.(evt.pointerId); } catch {}
        const downNow = nowMs();
        if (ent.glideUntil && downNow < ent.glideUntil) {
          ent.glideSeq = (ent.glideSeq || 0) + 1; ent.glideUntil = 0;
          try {
            const er = ent.el?.getBoundingClientRect?.(), hr = hostEl?.getBoundingClientRect?.();
            if (er && hr && isFin(er.left) && isFin(hr.left) && ((isFin(er.width) && er.width > 0) || (isFin(er.right) && er.right > er.left))) {
              if (mini) setEntWorldCx(ent, er.left - hr.left + 20);
              else ent.x = clampActorX(er.left - hr.left);
            }
          } catch {}
          if (mini) { if (ent.el?.style) ent.el.style.transition = ''; }
          else {
            for (const cid of getTowerMembers(ent.id)) {
              const member = getEnt(cid);
              if (!member) continue;
              member.glideSeq = (member.glideSeq || 0) + 1; member.glideUntil = 0;
              if (member.el?.style) member.el.style.transition = '';
            }
            syncTower(ent);
          }
        }
        if (!mini) ent.reboundNoBump = false;
        if (mini) {
          const { minX, maxX } = stageBoundsX(), hw = entHalfW(ent);
          cachedA = minX + hw; cachedB = maxX - hw; startX = getEntWorldCx(ent);
        } else { cachedA = readStageWidth(); startX = ent.x; }
        downX = lastMoveX = evt.clientX; downY = lastMoveY = evt.clientY;
        startY = ent.stackedOn ? computeWorldFootY(ent) : ent.y || 0;
        lastMoveT = downNow; moved = petTriggered = false;
        markActivity(); resetActorTransient(ent);
        if (!mini) {
          clearTimeout(petTimer);
          petTimer = setTimeout(() => { if (!moved && !disposed) { petTriggered = true; startClip(ent, 'pet', 1100, { sym: 'heart' }); renderAllFrames(); } }, 360);
        }
      };
      const onMove = (evt) => {
        if (lastMoveT === 0) return;
        const dxTotal = evt.clientX - downX, dyTotal = evt.clientY - downY;
        let justStarted = false;
        if (!moved && Math.hypot(dxTotal, dyTotal) > dragThreshold) {
          moved = justStarted = true; clearTimeout(petTimer); detachWithGravitySettle(ent.id);
          if (!mini) { ent.sideEdgeSnap = false; ent.sidePushOriginX = null; ent.sideEdgeDirectUntil = 0; }
          ent.ballisticActive = false; ent.dragging = true;
          syncDirectMotionDomAttr(ent, domNode); syncMascotDragRootAttr();
        }
        if (!moved) return;
        evt.stopPropagation?.();
        const now = nowMs(), dt = max(4, now - lastMoveT);
        ent.vx = ent.vx * 0.4 + (((evt.clientX - lastMoveX) / dt) * 16) * 0.6;
        ent.vy = ent.vy * 0.4 + (((evt.clientY - lastMoveY) / dt) * 16) * 0.6;
        ent.rot = clamp(-ent.vx * 0.7, -14, 14);
        lastMoveX = evt.clientX; lastMoveY = evt.clientY; lastMoveT = now;
        const nextY = clamp(startY + dyTotal, -180, 0);
        if (mini) {
          const nextPx = max(2, clamp(startX + dxTotal, cachedA, cachedB) - 32);
          ent.px = nextPx; ent.lastX = round(nextPx); ent.y = nextY;
          applyMiniTransform(ent, snapCoord(nextPx, true), snapCoord(nextY, true), '39', ent.rot);
        } else {
          const rightReserve = popoverRightWidth > 0 ? min(cachedA - 150, popoverRightWidth + 16) : 0;
          ent.x = max(4, min(max(24, cachedA - 88 - rightReserve), startX + dxTotal)); ent.y = nextY;
          applyActorTransform(ent, now);
        }
        if (justStarted) renderAllFrames(now); else scheduleDragRender();
        if (!mini && !reducedMotion && ent.dragging && ent.y > -22) {
          for (const other of activeMainActors()) {
            if (other === ent || other.dragging || other.stackedOn || other.y !== 0 || abs(ent.x - other.x) >= 38) continue;
            if (abs(ent.vx) >= 2.0 && canTriggerPair('dragBump', now, 750)) {
              const pushDir = ent.vx >= 0 ? 1 : -1;
              startClip(other, 'wow', 750, { sym: 'bang', face: pushDir > 0 ? 'left' : 'right' });
              startEntityBallistic(other, pushDir * min(5.2, abs(ent.vx) * 0.58), -2.5);
              recordInteraction('dragBump', `${ent.id}->${other.id}`, now); scheduleDragRender(); break;
            } else if (abs(ent.vx) < 2.0 && canTriggerPair('dragPass', now, 1400)) {
              gaze(other, ent.x < other.x ? 'left' : 'right', 750, false, 'note'); hop(other, 'wave');
              recordInteraction('dragPass', `${ent.id}->${other.id}`, now); scheduleDragRender(); break;
            }
          }
          if (miniPileEnabled && ent.y > -16 && abs(ent.vx) > 1.4 && canTriggerPair('dragCrab', now, 800) && miniCrabs.some((mc) => !mc.act && !mc.stackedOn && abs(crabHostCenter(mc) - (ent.x + 48)) < 32)) {
            scatterCrabsNear(ent.x + 48); recordInteraction('crabScatter', ent.id, now); scheduleDragRender();
          }
        }
      };
      const onUp = (evt) => {
        if (lastMoveT === 0) return;
        clearTimeout(petTimer); ent.el.releasePointerCapture?.(evt.pointerId);
        const prevMoveT = lastMoveT; lastMoveT = 0;
        if (moved) {
          ent.dragging = false; syncMascotDragRootAttr();
          const pNow = nowMs();
          if (pNow - prevMoveT > 35) ent.vx = ent.vy = 0;
          if (Math.hypot(ent.vx, ent.vy) < 4.5 && trySnapOntoTower(ent, pNow)) { syncDirectMotionDomAttr(ent, domNode); moved = false; return; }
          if (!mini) { const wallNow = Date.now(); if (wallNow - ent.lastThrowAt > 8000) ent.throws = 0; ent.throws += 1; ent.lastThrowAt = wallNow; }
          const mul = mini ? 0.78 : 0.85;
          startEntityBallistic(ent, ent.vx * mul, ent.vy * mul); moved = false; return;
        }
        if (mini) { ent.bumpUntilTick = tickIdx + 6; ent.passHopUntilTick = tickIdx + 4; renderAllFrames(); }
        else if (!petTriggered) triggerPoke(ent, true);
      };
      const cancelDragOnBlur = () => {
        if (lastMoveT === 0 && !ent.dragging) return;
        clearTimeout(petTimer); lastMoveT = 0;
        if (moved || ent.dragging) {
          moved = ent.dragging = ent.ballisticActive = false; ent.vx = ent.vy = ent.rot = 0;
          syncMascotDragRootAttr(); syncDirectMotionDomAttr(ent, domNode);
          if (!disposed) startEntityBallistic(ent, 0, 0, { noSnap: true });
        }
      };
      dragReleaseHooks.push(cancelDragOnBlur);
      const onContextMenu = (evt) => { if (!mini && yieldMode !== 'peek') { evt.preventDefault(); evt.stopPropagation(); feedActor(ent, 'donut'); } };
      ent.el.addEventListener('pointerdown', onDown); ent.el.addEventListener('pointermove', onMove);
      ent.el.addEventListener('pointerup', onUp); ent.el.addEventListener('pointercancel', onUp);
      if (!mini) ent.el.addEventListener('contextmenu', onContextMenu);
      const unbind = () => {
        clearTimeout(petTimer);
        const idx = dragReleaseHooks.indexOf(cancelDragOnBlur);
        if (idx >= 0) dragReleaseHooks.splice(idx, 1);
        if (ent.el) {
          ent.el.removeEventListener('pointerdown', onDown); ent.el.removeEventListener('pointermove', onMove);
          ent.el.removeEventListener('pointerup', onUp); ent.el.removeEventListener('pointercancel', onUp);
          if (!mini) ent.el.removeEventListener('contextmenu', onContextMenu);
        }
      };
      ent._pointerCleanup = unbind; cleanups.push(unbind);
    };

    const unmountActorDom = (actor) => {
      if (!actor) return;
      actor.stackedOn = null;
      for (const e of [...Object.values(actors), ...miniCrabs]) {
        if (e?.stackedOn === actor.id) { e.stackedOn = null; e.y = 0; }
      }
      resetActorTransient(actor);
      actor.dragging = false;
      actor.y = 0;
      if (isFn(actor._pointerCleanup)) {
        const idx = cleanups.indexOf(actor._pointerCleanup);
        if (idx >= 0) cleanups.splice(idx, 1);
        try { actor._pointerCleanup(); } catch {}
        actor._pointerCleanup = null;
      }
      zeroCv(actor.canvas, 1);
      rmNode(actor.el);
      actor._ctx = actor.el = actor.canvas = actor.lastDomX = actor.lastDomY = actor.lastDomZ = null;
      actor.lastDomRot = 0;
      actor.lastDomDirect = actor.lastDomDrag = undefined;
      if (actor.lastRender) { actor.lastRender.poseKey = null; actor.lastRender.cw = actor.lastRender.ch = 0; }
    };

    const syncRosterActors = () => {
      const nextSpecs = buildRosterSpecs(roster);
      const nextIds = nextSpecs.map((s) => s.id);
      const nextSet = new Set(nextIds);
      let domChanged = false;
      for (const oldId of activeIds) {
        if (!nextSet.has(oldId)) {
          const oldActor = actors[oldId];
          if (oldActor) unmountActorDom(oldActor);
          delete actors[oldId];
          domChanged = true;
        }
      }
      for (const sp of nextSpecs) {
        let a = actors[sp.id];
        if (!a) {
          a = createActorState(sp.id, sp.kind, sp.label, sp.phaseTicks, sp.phaseOff);
          actors[sp.id] = a;
        }
        if (!a.el) {
          createActorDom(a, fxCanvas);
          if (vramReclaimed || isVramSleepState()) zeroCv(a.canvas);
          bindEntityPointer(a);
          domChanged = true;
        }
      }
      activeIds = nextIds;
      quadEnabled = roster.d > 0 || roster.w > 0;
      miniPileEnabled = !!roster.minis;
      syncMiniDom(true);
      mascotSpec = encodeMascotSpec(roster);
      syncMascotDragRootAttr();
      return domChanged;
    };

    for (const a of activeMainActors()) bindEntityPointer(a);
    if (miniPileEnabled) miniCrabs.forEach((mc) => mc.el && bindEntityPointer(mc));

    const hasDozeTransition = (now) =>
      activeMainActors().some((a) => a.overridePose && now < a.overrideUntil);
    const inTrans = () =>
      [...activeMainActors(), ...miniCrabs].some(
        (e) => e.dragging || e.ballisticActive || e.leap || e.y < -0.4 || abs(e.vy) > 0.01
      ) || !!reboundTm;
    const syncPwr = () => {
      if (disposed) return;
      if (isHostDetached() || parked) {
        syncHeartbeat();
        reclaimStageVram();
        return;
      }
      if (isDocHidden() || isHostSleeping()) {
        syncHeartbeat();
        reclaimStageVram();
        return;
      }
      if (!isAttrB()) {
        wb = false;
        if (dozing && !isDocHidden() && !isHostSleeping()) { wakeUp(); return; }
      }
      syncHeartbeat();
      if (!theaterTimer && currentTickMs > 0 && !dozing && !reducedMotion) scheduleTheater();
      if (!isWindowBlurred() && !isHostSleeping() && !isPpOpen()) renderAllFrames();
    };
    const onWBlur = () => {
      if (disposed) return;
      wb = true;
      for (let i = 0; i < dragReleaseHooks.length; i++) dragReleaseHooks[i]();
      syncHeartbeat();
    };
    const onWFocus = () => { wb = false; syncPwr(); };
    if (win && isFn(win.addEventListener)) {
      win.addEventListener('blur', onWBlur);
      win.addEventListener('focus', onWFocus);
      cleanups.push(() => { win.removeEventListener?.('blur', onWBlur); win.removeEventListener?.('focus', onWFocus); });
    }
    const HAB_THEME_ATTRS = ['data-ag-cs-theme', 'data-ag-cs-accent', 'data-ag-cs-palette', 'data-ag-cs-light-preset'];
    const rootAttrs = [WB, PM, PP_OPEN, PERF_M, RESIZE_ATTR, IGN_RM, MOT_A, ...HAB_THEME_ATTRS];
    if (doc?.documentElement) {
      let wasResizingAttr = Boolean(doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1');
      const onRootMut = (records) => {
        if (disposed) return;
        const nowResizingAttr = Boolean(doc.documentElement.getAttribute?.(RESIZE_ATTR) === '1');
        const resizeEnded = wasResizingAttr && !nowResizingAttr;
        wasResizingAttr = nowResizingAttr;
        if (resizeEnded) onStageResizeReleased();
        if (Array.isArray(records) && records.some((r) => r && (r.attributeName === IGN_RM || r.attributeName === MOT_A))) onReducedChange(reducedMq);
        if (!Array.isArray(records) || records.some((r) => !r || !r.attributeName || r.attributeName === WB || r.attributeName === PM || r.attributeName === PP_OPEN || r.attributeName === PERF_M)) syncPwr();
        else if (records.some((r) => r && HAB_THEME_ATTRS.includes(r.attributeName)) && !isVramSleepState() && !isWindowBlurred() && !isPpOpen()) renderAllFrames();
      };
      const dBus = win && (win.__agDomBus || win.__agPrismDomBus);
      let unBus = null;
      if (dBus?.subscribe) {
        try {
          unBus = dBus.subscribe('dual-mascot-root', onRootMut, {
            priority: 'high', attributes: true, attributeFilter: rootAttrs,
            filter: (m) => m?.type === 'attributes' && m.target === doc.documentElement && rootAttrs.includes(m.attributeName),
            observeOptions: { childList: false, subtree: false, attributes: true, attributeFilter: rootAttrs },
          });
          cleanups.push(unBus);
        } catch { unBus = null; }
      }
      const MO0 = !unBus ? (win?.MutationObserver || (typeof MutationObserver === 'function' ? MutationObserver : null)) : null;
      if (MO0) {
        try {
          const mo = new MO0(onRootMut);
          mo.observe(doc.documentElement, { attributes: true, attributeFilter: rootAttrs });
          cleanups.push(() => mo.disconnect());
        } catch {}
      }
    }

    // ── 生态联动：活动唤醒 / 打盹 / 领衔交接 / 外部事件 notify ───────────────
    const faceToward = (from, to) => (!from || !to || to.x >= from.x ? 'right' : 'left');

    const onHeartbeat = () => {
      if (disposed) return;
      const now = nowMs();
      if (
        isHostDetached() ||
        parked ||
        isDocHidden() ||
        isHostSleeping() ||
        isPpOpen() ||
        (isWindowBlurred() && (dozing || !inTrans())) ||
        (reducedMotion && !inTrans())
      ) {
        syncHeartbeat(now);
        if (isVramSleepState()) reclaimStageVram();
        return;
      }
      tickIdx += 1;
      updateBalance();
      ecoTick(now);
      renderAllFrames(now);
      syncHeartbeat(now);
    };

    function syncHeartbeat(now = nowMs()) {
      let targetMs = TICK;
      if (
        disposed ||
        isHostDetached() ||
        parked ||
        isDocHidden() ||
        isHostSleeping() ||
        isPpOpen() ||
        (isWindowBlurred() && (dozing || !inTrans())) ||
        (reducedMotion && !inTrans())
      ) {
        targetMs = 0;
      } else if (dozing && !stageBusy() && !hasDozeTransition(now)) {
        targetMs = DOZE_TICK;
      }
      if (targetMs === 0 || dozing || reducedMotion) {
        clearTimeout(theaterTimer);
        theaterTimer = 0;
      } else if (!theaterTimer) {
        scheduleTheater();
      }
      if (isVramSleepState()) reclaimStageVram();
      if (targetMs === currentTickMs) return;
      if (tickTimer !== null) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
      currentTickMs = targetMs;
      if (targetMs > 0) {
        tickTimer = setInterval(onHeartbeat, targetMs);
        if (tickTimer && isFn(tickTimer.unref)) tickTimer.unref();
      }
    }

    function wakeUp() {
      if (!dozing) return;
      dozing = false;
      lastActivityAt = nowMs();
      syncHeartbeat();
      // 伸懒腰醒来（复用 stretch 姿态，各宠错峰 2 拍）
      const mains = activeMainActors();
      mains.forEach((a, i) => {
        const go = () => {
          if (!dozing && actors[a.id] === a) {
            startClip(a, a.kind === 'whale' ? 'whaleSpout' : 'stretch', a.kind === 'whale' ? 1200 : 1100);
          }
        };
        if (!i) go(); else later(TICK * 2 * i, go);
      });
      renderAllFrames();
    }

    function markActivity() {
      if (!isAttrB()) wb = false;
      lastActivityAt = nowMs();
      if (dozing && !isHostSleeping() && !isWindowBlurred()) wakeUp();
      else syncHeartbeat();
    }

    // 进入打盹：先打哈欠（错峰 0.4s），哈欠结束后由 resolvePoseFor 接管为 sleep 并拉宽至 400ms
    function startDoze(skipYawn) {
      if (dozing) return;
      dozing = true;
      for (const a of activeMainActors()) {
        if (a.overridePose && a.overridePose !== 'dangle') a.overrideUntil = 0;
        a.eyeScan = 0;
      }
      if (!skipYawn) {
        const prePose = isLateNight() ? 'nightSip' : 'yawn';
        const preMs = isLateNight() ? 1800 : 1200;
        activeMainActors().forEach((a, idx) => {
          if (!idx) startClip(a, prePose, preMs);
          else later(400 * idx, () => { if (dozing) startClip(a, prePose, preMs); });
        });
      }
      const now = nowMs();
      renderAllFrames(now);
      syncHeartbeat(now);
    }

    const bumpSeq = (p) => [['squash', 1, 2, -1, 0], [p, 2, -1, 1, -2], ['idle', 1, 1, -1, 0]];

    // 每拍生态检查：忙碌视为活动；空闲超时则打盹；检测自主散步遇障（撑跳越过 / 搭便车 / 礼貌转身）与伙伴碰撞
    const ecoTick = (now) => {
      if (stageBusy()) {
        lastActivityAt = now;
        if (dozing) wakeUp();
        return;
      }
      if (!dozing && now - lastActivityAt > (isLateNight() ? DOZE_AFTER_NIGHT_MS : DOZE_AFTER_MS)) {
        startDoze(false);
        return;
      }
      if (reducedMotion || dozing || now < duetUntil) return;

      const mains = activeMainActors();
      const freeG = (e) => !e.dragging && !e.ballisticActive && !e.stackedOn && !e.leap && e.y === 0;
      const isWalk = (a) => resolvePoseFor(a, now) === 'walk' && now < a.overrideUntil;
      for (let i = 0; i < mains.length; i++) {
        const a = mains[i];
        if (!freeG(a)) continue;
        const aW = isWalk(a);
        for (let j = i + 1; j < mains.length; j++) {
          const b = mains[j];
          if (!freeG(b)) continue;
          const enc = classifyPairEncounter({
            xA: a.x, yA: a.y, walkingA: aW, dirA: a.patrolDir,
            xB: b.x, yB: b.y, walkingB: isWalk(b), dirB: b.patrolDir,
            contactDist: 46, verticalTol: 22,
          });
          if (enc?.kind === 'bump' && canTriggerPair(`mainWalk:${a.id}:${b.id}`, now, 1200)) {
            a.x = clampActorX(a.x - enc.sign * 5);
            b.x = clampActorX(b.x + enc.sign * 5);
            a.faceDir = enc.sign > 0 ? 'right' : 'left';
            b.faceDir = enc.sign > 0 ? 'left' : 'right';
            a.sym = 'bang'; b.sym = 'spark';
            a.symUntil = b.symUntil = now + 850;
            a.overridePose = b.overridePose = 'idle';
            a.overrideUntil = b.overrideUntil = now + 440;
            playSeq(a, bumpSeq('wow'));
            playSeq(b, bumpSeq('tilt'));
            later(420, () => {
              if (disposed || stageBusy() || reducedMotion || dozing) return;
              startClip(a, 'walk', 2200, { patrolDir: -enc.sign });
              startClip(b, 'walk', 2200, { patrolDir: enc.sign });
            });
            recordInteraction('bump', `${a.id}-${b.id}`, now);
            return;
          }
          if (enc?.kind === 'passBy' && canTriggerPair(`mainPass:${a.id}:${b.id}`, now, 1500)) {
            triggerObstacleEncounter((enc.mover === 'A' ? a : b).id, (enc.mover === 'A' ? b : a).id);
            return;
          }
        }
      }

      // 场景 4 · 散步遇障（主宠与自由迷你蟹相遇时触发撑跳越过 / 自动搭便车 / 驻足眨眼转身）
      if (miniPileEnabled) {
        for (const a of mains) {
          if (!freeG(a)) continue;
          const aWalk = isWalk(a);
          for (const mc of miniCrabs) {
            if (!freeG(mc) || mc.act) continue;
            const d = getEntWorldCx(mc) - getEntWorldCx(a);
            if (abs(d) < 40 && canTriggerPair(`obs:${a.id}:${mc.id}`, now, 1600)) {
              if (aWalk && d * a.patrolDir > 0) { triggerObstacleEncounter(a.id, mc.id); return; }
              if (d * mc.dir < 0) { triggerObstacleEncounter(mc.id, a.id); return; }
            }
          }
        }
      }
    };

    // 原地整格小跳（减少动态 / 拖拽 / 叠叠乐 / 腾空时跳过，直接回调）
    const hop = (a, airPose, then) => {
      const now = nowMs();
      const partnerOnTop = Boolean(findDirectRider(a.id));
      if (reducedMotion || !actorFree(a, now) || partnerOnTop) {
        if (then) then();
        return;
      }
      playSeq(a, hopSteps(airPose), then);
    };

    // 扫视：转身 + 竖瞳偏向；up=true 时抬头
    const gaze = (a, dir, ms, up = false, sym = null) => {
      const now = nowMs();
      if (a.dragging || (a.overridePose === 'dangle' && now < a.overrideUntil)) return;
      startClip(a, 'gaze', ms, { face: dir === 'left' ? 'left' : 'right', param: up ? 1 : 0, sym: sym || undefined });
    };

    // 领衔位交接：新阵营下蹲小跳交换站位；落地后新阵营全员冒 spark、旧阵营点头，三蟹迎宾挥手
    const campHandoff = (prevCamp = null) => {
      const now = nowMs();
      if (now - lastHandoffAt < 700) return;
      lastHandoffAt = now;
      duetUntil = now + 1200;
      const workers = workingActors();
      const leader = workers[0] || null;
      if (!leader) {
        crabsWave();
        renderAllFrames();
        return;
      }
      const prevList = prevCamp ? campActors(prevCamp).filter((a) => !workers.includes(a)) : [];
      const old = prevList[0] || partnerActor();
      const hasOld = Boolean(old && old !== leader);
      const finish = () => {
        if (disposed) return;
        for (const w of workers) startClip(w, 'happy', 900, { sym: 'spark' });
        if (hasOld) startClip(old, 'lookNod', 1300, { face: faceToward(old, leader), param: 2 });
        crabsWave();
        renderAllFrames();
      };
      if (reducedMotion) {
        resetHomePositions(false);
        finish();
        return;
      }
      const jumpers = hasOld ? [...workers, old] : [...workers];
      let pending = jumpers.length;
      const done = () => {
        pending -= 1;
        if (pending === 0) finish();
      };
      for (const a of jumpers) hop(a, 'jiggle', done);
      later(TICK * 2, () => resetHomePositions(false));
    };

    const celebrateDone = () => {
      const mains = activeMainActors();
      if (!mains.length) {
        crabsWave();
        return;
      }
      const workers = workingActors();
      const workerSet = new Set(workers);
      const now = nowMs();
      for (const w of workers) {
        w.sym = 'heart';
        w.symUntil = now + 1500;
      }
      if (reducedMotion) {
        mains.forEach((a) =>
          startClip(
            a,
            workerSet.has(a) ? 'happy' : a.kind === 'whale' ? 'whaleSpout' : 'happy',
            900,
            workerSet.has(a) ? { sym: 'heart' } : {}
          )
        );
        return;
      }
      mains.forEach((a) => hop(a, 'jiggle'));
    };

    // ── 9 大 Slash 指令专属微剧场（2.4~2.8s，演完归零 0fps）──────────────────
    let lastVialWarnAt = 0;
    const SLASH_HANDLERS = {
      plan(workers, partners, fP) {
        for (const w of workers) startClip(w, 'slashPlan', 2600);
        for (const p of partners) {
          startClip(p, 'tilt', 1300, { rot: -8, sym: 'q', face: fP(p) });
          later(1350, () => { if (!disposed && actors[p.id] === p) startClip(p, 'lookNod', 1200, { face: fP(p), param: 2 }); });
        }
      },
      goal(workers, partners) {
        for (const w of workers) startClip(w, 'slashGoal', 2600);
        for (const p of partners) startClip(p, 'salute', 2400, { sym: 'spark' });
      },
      boost(workers, partners) {
        for (const w of workers) {
          startClip(w, 'slashBoost', 2600);
          if (!reducedMotion) { spawnChromaBurst(getEntWorldCx(w), computeWorldFootY(w) - 18, 12, false); hop(w, 'slashBoost'); }
        }
        for (const p of partners) startClip(p, 'wow', 2200, { sym: 'spark' });
      },
      teamwork(workers, partners) {
        for (const w of workers) startClip(w, 'slashTeam', 2800);
        for (const p of partners) startClip(p, 'salute', 2600, { sym: 'spark' });
        if (miniPileEnabled) {
          const mid = round(readStageWidth() * 0.45);
          miniCrabs.forEach((mc, idx) => {
            if (mc.act?.type === 'ride') return;
            const x0 = crabSafeX(mc.lastX), tx = crabSafeX(mid + (idx - 1) * 28);
            mc.act = {
              type: 'wave', start: tickIdx + 1,
              segs: [
                { ticks: 6, x0, x1: tx, y0: 0, y1: 0, sprite: 'walk' },
                { ticks: 14, x0: tx, x1: tx, y0: 0, y1: 0, sprite: 'wave', hop: true },
                { ticks: 6, x0: tx, x1: x0, y0: 0, y1: 0, sprite: 'walk' },
              ],
            };
          });
        }
      },
      browser(workers, partners) {
        for (const w of workers) {
          const startX = w.x, dir = startX > readStageWidth() * 0.5 ? -1 : 1;
          startClip(w, 'slashBrowser', 2600, { mirror: dir < 0 });
          if (!reducedMotion && !w.stackedOn && !w.dragging) {
            w.x = clampActorX(startX + dir * 28);
            later(2200, () => { if (!disposed && actors[w.id] === w && !w.dragging && !w.stackedOn) resetHomePositions(true); });
          }
        }
        for (const p of partners) startClip(p, 'wow', 2200, { sym: 'spark' });
      },
      compact() {
        for (const a of activeMainActors()) startClip(a, 'slashCompact', 2800, a.kind === 'cat' || a.kind === 'whale' ? { mirror: true } : {});
      },
      schedule(workers, partners, fP) {
        scheduleWatchUntil = getWallNow() + 18e5;
        renderHabitatProp(true);
        for (const w of workers) startClip(w, 'slashSchedule', 2600);
        for (const p of partners) startClip(p, 'lookNod', 2200, { face: fP(p), param: 3 });
      },
      'grill-me'(workers, partners, fP) {
        for (const w of workers) startClip(w, 'slashGrill', 2600);
        for (const p of partners) startClip(p, 'lookNod', 2400, { face: fP(p), param: 4 });
      },
      learn() {
        for (const a of activeMainActors()) startClip(a, a.kind === 'cat' || a.kind === 'dragon' ? 'slashLearnBook' : 'slashLearnBulb', 2600);
      },
    };
    const runSlashTheater = (rawCmd) => {
      const cmd = String(rawCmd || '').replace(/^\/+/, '').trim().toLowerCase();
      const norm = cmd === 'swarm' ? 'teamwork' : cmd;
      const fn = cmd && !disposed && hasOwn(SLASH_HANDLERS, norm) ? SLASH_HANDLERS[norm] : null;
      if (!fn) return false;
      const now = nowMs();
      const workers = workingActors();
      const leader = workers[0] || null;
      const partners = activeMainActors().filter((a) => !workers.includes(a));
      duetUntil = now + 2900;
      fn(workers, partners, (p) => faceToward(p, leader));
      recordInteraction('slash:' + norm, leader ? leader.id : 'minis', now);
      return true;
    };

    const NOTIFY = {
      activity() {},
      'slash-cmd'(p) { if (!runSlashTheater(p?.cmd)) NOTIFY.send(); },
      'effort-tier'(p) {
        const tier = String(p?.tier || '').toLowerCase();
        if (tier !== 'high' && tier !== 'xhigh') return;
        const workers = workingActors();
        if (!workers.length) return;
        for (const w of workers) {
          startClip(w, 'slashBoost', 2200, { sym: 'spark' });
          if (!reducedMotion) spawnChromaBurst(getEntWorldCx(w), computeWorldFootY(w) - 16, 6, true);
        }
        recordInteraction('effort-tier:' + tier, workers[0].id, nowMs());
      },
      'vial-high'() {
        const wallNow = Date.now(), mains = activeMainActors();
        if (wallNow - lastVialWarnAt < 600000 || !mains.length) return;
        lastVialWarnAt = wallNow;
        const leftPet = mains.reduce((best, cur) => (cur.x < best.x ? cur : best), mains[0]);
        if (leftPet.dragging || leftPet.stackedOn) return;
        const origX = leftPet.x;
        if (!reducedMotion) leftPet.x = clampActorX(16);
        startClip(leftPet, 'worry', 2200, { face: 'left', mirror: true, sym: 'sweat' });
        recordInteraction('vial-high', leftPet.id, nowMs());
        later(2300, () => {
          if (!disposed && actors[leftPet.id] === leftPet && !leftPet.dragging && !leftPet.stackedOn) {
            leftPet.x = clampActorX(origX); resetHomePositions(true); renderAllFrames();
          }
        });
      },
      'aura-complete'() {
        const now = nowMs(), mains = activeMainActors();
        if (!mains.length) { crabsWave(); recordInteraction('aura-complete', 'minis', now); return; }
        duetUntil = now + 2200;
        const cat = mains.find((a) => a.kind === 'cat'), clawd = mains.find((a) => a.kind === 'clawd');
        for (const a of mains) {
          if (a.kind === 'dragon') startClip(a, 'dragonFlame', 2000, { sym: 'spark' });
          else if (a.kind === 'whale') startClip(a, 'whaleSpout', 2000, { sym: 'heart' });
          else if (a.kind === 'cat') startClip(a, 'happy', 2000, { face: clawd ? faceToward(a, clawd) : 'left', sym: 'spark' });
          else startClip(a, 'happy', 2000, { face: cat ? faceToward(a, cat) : 'right', sym: 'heart' });
        }
        if (!reducedMotion) mains.forEach((a) => hop(a, 'happy'));
        recordInteraction('aura-complete', mains.length > 2 ? 'multi' : 'clawd-cat', now);
      },
      campSwitch() { campHandoff(); },
      'model-shift'() { chromaGates.tuned = true; for (const w of workingActors()) gaze(w, 'left', 800, true, 'spark'); },
      'vial-opened'() { chromaGates.tuned = true; activeMainActors().forEach((a) => gaze(a, 'left', 820, false, 'spark')); },
      'code-copied'() {
        chromaGates.forged = true; const now = nowMs();
        for (const w of workingActors()) { w.nodY = PX; w.nodUntil = now + 180; w.sym = 'note'; w.symUntil = now + 850; }
      },
      'files-changed'() { chromaGates.forged = true; for (const w of workingActors()) startClip(w, 'salute', 780, { sym: 'spark' }); },
      complete() { chromaGates.forged = true; celebrateDone(); },
      orchestrator(p) { orchestrator = !!p.on; if (orchestrator) activeMainActors().forEach((a) => gaze(a, 'left', 900, true, 'spark')); },
      streamDone(p) {
        if (p.error) { activeMainActors().forEach((a) => startClip(a, 'worry', 1500, { sym: 'sweat' })); return; }
        chromaGates.forged = true; celebrateDone();
      },
      ripple(p) {
        const x = Number(p.x);
        if (!isFin(x)) return;
        for (const a of activeMainActors()) {
          const dir = x < a.x + 48 ? 'left' : 'right';
          gaze(a, dir, 700);
          if (a.kind === 'cat' || a.kind === 'dragon') { a.forceTwitchStart = tickIdx; a.forceTwitchSide = dir === 'left' ? 'L' : 'R'; }
        }
      },
      send() {
        const workers = workingActors(), leader = workers[0] || null;
        if (!leader) { crabsWave(); return; }
        for (const w of workers) startClip(w, 'salute', 900, { sym: 'spark' });
        for (const p of activeMainActors()) if (!workers.includes(p)) startClip(p, 'lookNod', 1200, { face: faceToward(p, leader), param: 2 });
      },
      'host-sleep'(p) {
        hostSleep = !!(p?.sleep); syncHeartbeat();
        if (hostSleep || isVramSleepState()) reclaimStageVram();
        else if (!isWindowBlurred()) renderAllFrames();
      },
      'roof-land'() {
        if (reducedMotion || dozing || yieldMode === 'peek' || isVramSleepState()) return;
        for (const a of activeMainActors()) if (!a.dragging && !a.seq) startClip(a, 'squash', 240);
      },
    };
    const handleNotify = (event, payload) => {
      if (disposed) return;
      const fn = hasOwn(NOTIFY, event) ? NOTIFY[event] : null;
      if (!fn) return;
      const pl = payload && typeof payload === 'object' ? payload : {};
      if (event === 'host-sleep' || event === 'roof-land') {
        fn(pl);
        if (event === 'roof-land' && !reducedMotion && !dozing && yieldMode !== 'peek' && !isVramSleepState()) renderAllFrames();
        return;
      }
      const wasDozing = dozing; markActivity();
      if (event === 'activity') { if (wasDozing) renderAllFrames(); return; }
      fn(pl); renderAllFrames();
    };
    const onApproach = () => { if (yieldMode !== 'peek') markActivity(); };
    if (isFn(hostEl.addEventListener)) {
      hostEl.addEventListener('pointerenter', onApproach, { passive: true });
      hostEl.addEventListener('pointermove', onApproach, { passive: true });
      cleanups.push(() => { hostEl.removeEventListener('pointerenter', onApproach); hostEl.removeEventListener('pointermove', onApproach); });
    }
    const onVisibilityChange = () => {
      if (disposed) return;
      syncHeartbeat();
      if (isVramSleepState()) reclaimStageVram(); else if (!isWindowBlurred()) renderAllFrames();
    };
    if (doc && isFn(doc.addEventListener)) {
      doc.addEventListener('visibilitychange', onVisibilityChange);
      cleanups.push(() => { doc.removeEventListener('visibilitychange', onVisibilityChange); });
    }
    const mountOntoStack = (riderId, holderId) => {
      const rider = getEnt(riderId), holder = getEnt(holderId);
      if (!rider || !holder || rider.id === holder.id || (!miniPileEnabled && (isMiniEnt(rider) || isMiniEnt(holder)))) return false;
      const top = getStackTop(holder.id);
      if (!top || getTowerMembers(top.id).includes(rider.id) || getTowerMembers(top.id).length + getTowerMembers(rider.id).length > maxTowerDepthAllowed()) return false;
      if (rider.stackedOn) detachWithGravitySettle(rider.id);
      rider.flying += 1; rider.ballisticActive = false; rider.leap = null;
      if (isMiniEnt(rider)) rider.act = null;
      rider.stackedOn = top.id; rider.y = rider.vx = rider.vy = rider.rot = rider.perchUntil = 0;
      if (!isMiniEnt(rider)) { rider.seq = null; startClip(rider, 'happy', 900, { sym: 'heart' }); }
      syncAllStackedFollowers(); renderAllFrames(); return true;
    };

    const syncPeekInteractivity = () => {
      const isPeek = yieldMode === 'peek';
      if (hostEl) {
        if (isPeek) hostEl.setAttribute?.('data-ag-mascot-peek', '1');
        else hostEl.removeAttribute?.('data-ag-mascot-peek');
        if (hostEl.style) {
          hostEl.style.pointerEvents = isPeek ? 'none' : '';
          hostEl.style.zIndex = isPeek ? '8' : '';
        }
      }
      if (isPeek) {
        dragReleaseHooks.forEach((fn) => { try { fn(); } catch {} });
      }
      for (const a of activeMainActors()) {
        if (!a?.el) continue;
        if (isPeek && !a.dragging) { a.seq = null; a.overridePose = null; a.overrideUntil = 0; }
        a.el.setAttribute?.('tabindex', '-1');
        if (isPeek) a.el.setAttribute?.('aria-hidden', 'true');
        else a.el.removeAttribute?.('aria-hidden');
        if (a.el.style) a.el.style.pointerEvents = isPeek ? 'none' : '';
        applyActorTransform(a, nowMs());
      }
      if (miniGroupEl?.style) miniGroupEl.style.pointerEvents = isPeek ? 'none' : '';
      for (const mc of miniCrabs) {
        if (!mc?.el) continue;
        if (mc.el.style) mc.el.style.pointerEvents = isPeek ? 'none' : 'auto';
        const mz = miniZ(mc);
        if (mc.lastDomZ !== mz) {
          mc.lastDomZ = mz;
          if (mc.el.style) mc.el.style.zIndex = mz;
        }
      }
    };

    syncPeekInteractivity();
    renderAllFrames();
    syncHeartbeat();

    return {
      setState(next = {}) {
        const prev = [popoverRightWidth, camp, streaming, streamTier, hasError, yieldMode, leapOffsetY, miniPileEnabled, quadEnabled, orchestrator, reducedMotion, mascotSpec];
        if (next.camp !== undefined) camp = normalizeCamp(next.camp);
        if (next.streaming !== undefined) streaming = !!next.streaming;
        if (next.streamTier !== undefined) streamTier = Number(next.streamTier || 2);
        if (next.hasError !== undefined) hasError = !!next.hasError;
        if (next.yieldMode !== undefined) yieldMode = next.yieldMode || 'none';
        if (next.leapOffsetY !== undefined) leapOffsetY = Number(next.leapOffsetY || 0);
        if (next.popoverRightWidth !== undefined) popoverRightWidth = Number(next.popoverRightWidth || 0);
        if (next.orchestrator !== undefined) orchestrator = !!next.orchestrator;
        if (next.reducedMotion !== undefined) {
          reducedMotion = resolveRm(next.reducedMotion);
          if (reducedMotion && !prev[10]) freezeMotion();
          else if (!reducedMotion && prev[10]) lastActivityAt = nowMs();
        }
        let nextRoster = { ...roster }, rosterFromSpec = false;
        if (next.mascot !== undefined) {
          const parsed = parseMascotSpec(next.mascot);
          if (parsed) { nextRoster = parsed; rosterFromSpec = true; }
        }
        if (!rosterFromSpec) {
          if (next.quadEnabled !== undefined) {
            if (next.quadEnabled) {
              if (!nextRoster.c && !nextRoster.k && !nextRoster.d && !nextRoster.w) { nextRoster.c = 1; nextRoster.k = 1; }
              nextRoster.d = 1; nextRoster.w = 1;
            } else {
              nextRoster.d = 0; nextRoster.w = 0;
              if (!nextRoster.c && !nextRoster.k) { nextRoster.c = 1; nextRoster.k = 1; }
            }
          }
          if (next.miniPileEnabled !== undefined) nextRoster.minis = !!next.miniPileEnabled;
        }
        roster = nextRoster; mascotSpec = encodeMascotSpec(nextRoster);
        quadEnabled = nextRoster.d > 0 || nextRoster.w > 0; miniPileEnabled = !!nextRoster.minis;
        const cur = [popoverRightWidth, camp, streaming, streamTier, hasError, yieldMode, leapOffsetY, miniPileEnabled, quadEnabled, orchestrator, reducedMotion, mascotSpec];
        if (cur.every((v, i) => v === prev[i])) return;
        if (mascotSpec !== prev[11] || quadEnabled !== prev[8]) {
          if (syncRosterActors()) { resetHomePositions(false); syncPeekInteractivity(); }
        } else if (miniPileEnabled !== prev[7]) {
          syncMiniDom(true);
          syncPeekInteractivity();
        }
        if (camp !== prev[1]) {
          markActivity(); campHandoff(prev[1]);
          if (nowMs() - lastHandoffAt > 50) resetHomePositions(popoverRightWidth !== prev[0]);
        } else if (popoverRightWidth !== prev[0] || miniPileEnabled !== prev[7]) {
          resetHomePositions(popoverRightWidth !== prev[0]);
        }
        if (yieldMode !== prev[5] || leapOffsetY !== prev[6]) syncPeekInteractivity();
        if (reducedMotion !== prev[10] || streaming !== prev[2]) syncHeartbeat();
        renderAllFrames();
      },
      notify(event, payload = {}) {
        handleNotify(event, payload);
      },
      stackOnto(riderId, holderId) {
        return mountOntoStack(riderId, holderId);
      },
      pullFromStack(id, mode = 'settle') {
        const ent = getEnt(id);
        if (!ent) return false;
        if (mode === 'sideHop') {
          return dismountRidersSideHop(ent.id);
        }
        const origCx = getEntWorldCx(ent);
        detachWithGravitySettle(ent.id);
        resetActorTransient(ent);
        ent.y = 0;
        setEntWorldCx(ent, origCx - 64);
        enforceGroundSeparation();
        renderAllFrames();
        return true;
      },
      triggerObstacle(moverId, obstacleId, forcedAction = null) {
        return triggerObstacleEncounter(moverId, obstacleId, forcedAction);
      },
      triggerDemo(kind) {
        const now = nowMs(), leader = leaderActor(), partner = partnerActor();
        inspectState = null;
        const stageObs = (mode) => {
          if (!leader || !partner || leader === partner) return;
          partner.stackedOn = leader.stackedOn = null;
          partner.y = leader.y = 0;
          const mid = round((clampActorX(9999) + 16) * 0.48);
          partner.x = clampActorX(mid);
          leader.x = clampActorX(mid - 50);
          triggerObstacleEncounter(leader.id, partner.id, mode);
        };
        const DEMO = {
          doze: () => startDoze(true),
          wake: markActivity,
          theater: () => { markActivity(); runDuet(pickDuet()); },
          campSwitch: () => {
            markActivity();
            const prevC = camp;
            const presentCamps = ['claude', 'gemini', 'gpt', 'deepseek'].filter((c) => campActors(c).length > 0);
            const order = presentCamps.length >= 2 ? presentCamps : quadEnabled ? ['claude', 'gemini', 'gpt', 'deepseek'] : ['claude', 'gemini'];
            camp = order[(order.indexOf(camp) + 1) % order.length];
            lastHandoffAt = 0;
            campHandoff(prevC);
          },
          streamDone: () => { markActivity(); NOTIFY.streamDone({ error: false }); },
          crabRide: () => { markActivity(); miniPileEnabled = true; roster.minis = true; mascotSpec = encodeMascotSpec(roster); syncMiniDom(true); resetHomePositions(false); runCrabRide(true); },
          bump: () => {
            markActivity();
            const mains = activeMainActors();
            const c = actors.clawd || mains[0];
            const k = (actors.cat && actors.cat !== c ? actors.cat : mains.find((a) => a !== c)) || null;
            if (!c || !k) return;
            const mid = round((clampActorX(9999) + 16) * 0.46);
            c.stackedOn = k.stackedOn = null; c.y = k.y = 0;
            c.x = clampActorX(mid - 20); k.x = clampActorX(mid + 20);
            c.sym = 'bang'; k.sym = 'spark'; c.symUntil = k.symUntil = now + 900;
            playSeq(c, bumpSeq('wow')); playSeq(k, bumpSeq('tilt'));
            recordInteraction('bump', `${c.id}-${k.id}`, now);
          },
          passBy: () => { markActivity(); stageObs('leapfrog'); },
          leapfrog: () => stageObs('leapfrog'),
          autoPerch: () => stageObs('autoPerch'),
          greetTurn: () => stageObs('greetTurn'),
          stack: () => {
            if (partner && leader && partner !== leader) mountOntoStack(partner.id, leader.id);
            else if (miniPileEnabled && miniCrabs.length >= 2) mountOntoStack(miniCrabs[1].id, miniCrabs[0].id);
          },
          unstack: () => {
            for (const e of allActiveEnts()) { e.stackedOn = null; e.perchUntil = 0; resetActorTransient(e); e.y = 0; }
            resetHomePositions(true);
          },
          toss: () => {
            if (!leader) return;
            dismountRidersSideHop(leader.id);
            if (leader.stackedOn) detachWithGravitySettle(leader.id);
            leader.y = -48;
            startBallistic(leader, -3.5, -7.8);
          },
          poke: () => { if (leader) triggerPoke(leader, false); },
          feedDonut: () => { if (leader) feedActor(leader, 'donut'); },
          feedCoffee: () => { if (leader) feedActor(leader, 'coffee'); },
          vialHigh: () => { lastVialWarnAt = 0; NOTIFY['vial-high']({}); },
          auraComplete: () => NOTIFY['aura-complete']({}),
          effortHigh: () => NOTIFY['effort-tier']({ tier: 'xhigh' }),
        };
        if (hasOwn(DEMO, kind)) DEMO[kind]();
        else if (typeof kind === 'string' && /^(?:slash:|\/)/.test(kind)) { markActivity(); runSlashTheater(kind.replace(/^(?:slash:|\/)/, '')); }
        else if (leader) {
          const mapped = { fire: 'onFire', cheer: 'cheerSticks', rickroll: 'rickroll', siren: 'siren' }[kind] || kind;
          if (['onFire', 'siren', 'spinHop'].includes(mapped)) dismountRidersSideHop(leader.id);
          startClip(leader, mapped, 3800);
          if (partner && partner !== leader && ['onFire', 'cheerSticks', 'rickroll', 'siren'].includes(mapped)) {
            startClip(partner, mapped === 'cheerSticks' ? 'cheerSticks' : 'wow', 3600, { sym: mapped === 'siren' ? 'sweat' : 'spark' });
          }
        }
        renderAllFrames(now);
      },
      inspectPose(opts = null) {
        if (!opts || opts.active === false) {
          inspectState = null;
          syncHeartbeat();
          renderAllFrames();
          return null;
        }
        inspectState = {
          pose: opts.pose || 'idle',
          tick: isFin(opts.tick) ? max(0, floor(opts.tick)) : tickIdx,
          mirror: !!opts.mirror,
          sqW: round(Number(opts.sqW || 0)),
          sqH: round(Number(opts.sqH || 0)),
          ruler: !!opts.ruler,
          sym: opts.sym || null,
        };
        tickIdx = inspectState.tick;
        renderAllFrames();
        return { ...inspectState };
      },
      stepTick(delta = 1) {
        const d = round(Number(delta || 1));
        tickIdx = max(0, tickIdx + d);
        if (inspectState) inspectState.tick = tickIdx;
        renderAllFrames();
        return tickIdx;
      },
      listPoses() {
        return ALL_POSE_KEYS.slice();
      },
      poke(id = 'cat') {
        const target = actors[id] || activeMainActors()[0] || null;
        if (target) triggerPoke(target, false);
      },
      feed(id = 'cat', item = 'donut') {
        const target = actors[id] || activeMainActors()[0] || null;
        return target ? feedActor(target, item) : false;
      },
      setHabitatPreview(mode = 'auto') {
        habitatPreview = mode === 'auto' || HABITAT_MODES.includes(mode) ? mode : 'auto';
        renderHabitatProp(true);
        if (!isVramSleepState() && !isWindowBlurred() && !isPpOpen()) renderAllFrames();
        return resolveHabitatMode();
      },
      onUserType(text = '') {
        const now = nowMs();
        markActivity();
        const workers = workingActors();
        if (!workers.length) return;
        const s = typeof text === 'string' ? text : '';
        const tail = (s.length > 16 ? s.slice(-16) : s).trimEnd().slice(-4);
        if (/[?？]$/.test(tail)) {
          for (const w of workers) { startClip(w, 'tilt', 750, { rot: -9, sym: 'q' }); applyActorTransform(w, now); }
        } else if (/[!！]$/.test(tail)) {
          for (const w of workers) { startClip(w, 'wow', 700, { sym: 'bang' }); applyActorTransform(w, now); }
        } else {
          for (const w of workers) { w.nodY = PX; w.nodUntil = now + 140; w.eyeScan = 0; }
          clearTimeout(pauseTimer);
          pauseTimer = setTimeout(() => {
            if (disposed) return;
            for (const w of workingActors()) w.eyeScan = tickIdx % 2 ? -1 : 1;
            schedTypeRender();
            later(500, () => { for (const w of activeMainActors()) w.eyeScan = 0; });
          }, 450);
        }
        schedTypeRender();
      },
      setRimLight(n = null) {
        if (disposed) return;
        const on = Boolean(n?.active && Number(n.strength) > 0.015);
        const x = on ? Number(n.localX) || 0 : -9999;
        const s = on ? max(0, min(1, Number(n.strength) || 0)) : 0;
        const t = on && RIM_PALS[n.toneKey] ? n.toneKey : 'default';
        const d = on ? n.dark !== false : true;
        const sig = on ? `1|${round(x / 6)}|${round(s * 12)}|${t}|${d ? 1 : 0}` : '0';
        if (sig === rimSig) return;
        rimSig = sig;
        rim.on = on;
        rim.x = x;
        rim.s = s;
        rim.t = t;
        rim.d = d;
        if (!isVramSleepState() && !isWindowBlurred() && !isPpOpen()) renderAllFrames();
      },
      getLayoutSnapshot() {
        const now = nowMs();
        const habMode = resolveHabitatMode(), habActor = actors.clawd || activeMainActors()[0] || null;
        const habLight = evalActorHabLight(habActor, habMode);
        return {
          camp, mascot: mascotSpec, roster: { ...roster }, miniPileEnabled, quadEnabled, reducedMotion, yieldMode, dozing, orchestrator,
          rimLight: { active: rim.on, strength: round(rim.s * 100) / 100, toneKey: rim.t },
          habitat: {
            mode: habMode,
            lightKind: HABITAT_LIGHT_KIND[habMode] || null,
            poolSize: HABITAT_MODES.length,
            clawdLightStrength: habLight.strength,
            scheduleActive: getWallNow() < scheduleWatchUntil,
          },
          towers: listAllTowers(),
          chromaResonance: { active: prismaticCoat, tuned: chromaGates.tuned, forged: chromaGates.forged, sparkCount: chromaSparks.length },
          perf: {
            timerIntervalMs: currentTickMs,
            timerPaused: isHostDetached() || parked || isWindowBlurred() || isHostSleeping() || currentTickMs === 0,
            vramReclaimed,
            canvasDraws: perfStats.canvasDraws, canvasSkips: perfStats.canvasSkips,
            domTransformWrites: perfStats.domTransformWrites, domTransformSkips: perfStats.domTransformSkips,
          },
          lastInteraction: { ...lastInteraction },
          minis: miniCrabs.map((mc) => ({
            id: mc.id, act: mc.act && tickIdx >= mc.act.start ? mc.act.type : null, x: round(mc.lastX),
            y: round(mc.stackedOn ? computeWorldFootY(mc) : mc.y || 0), worldCx: round(getEntWorldCx(mc)),
            dir: mc.dir, stackedOn: mc.stackedOn, leap: !!mc.leap,
          })),
          actors: activeMainIds().map((id) => {
            const a = actors[id], rect = a.el ? a.el.getBoundingClientRect() : null, fx = a.lastFx || {};
            return {
              id, x: a.x, y: a.y, footY: round(computeWorldFootY(a)), worldCx: round(getEntWorldCx(a)),
              pose: resolvePoseFor(a, now), sym: a.sym && now < a.symUntil ? a.sym : null, rot: effectiveRot(a, now),
              pokeCount: a.pokeCount, stackedOn: a.stackedOn, leap: !!a.leap,
              rect: rect ? { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom } : null,
              squash: a.lastSq ? { ...a.lastSq } : { w: 0, h: 0 }, blinkStage: fx.blinkStage || null, breath: !!fx.breath,
              earTwitch: fx.earTwitch || null, clawSnap: fx.clawSnap || null, glance: fx.glance || 0, tick: tickIdx,
              renderCache: {
                poseKey: a.lastRender.poseKey, frameIdx: a.lastRender.frameIdx, flip: a.lastRender.flip,
                tintState: a.lastRender.tintState, lastX: a.lastDomX, lastY: a.lastDomY, lastRot: a.lastRender.lastRot,
              },
            };
          }),
        };
      },
      getDebugState() {
        const snap = this.getLayoutSnapshot();
        return { ...snap, habitat: { ...snap.habitat, preview: habitatPreview } };
      },
      park(on = true) {
        if (disposed) return;
        parked = !!on;
        syncHeartbeat();
        if (parked) reclaimStageVram();
        else if (!isVramSleepState() && !isWindowBlurred()) renderAllFrames();
      },
      resume() {
        if (disposed) return;
        parked = false;
        syncHeartbeat();
        if (!isVramSleepState() && !isWindowBlurred() && !isPpOpen()) renderAllFrames();
      },
      syncPowerState: syncPwr,
      getHopBridge: getHopApi,
      destroy() { this.dispose(); },
      dispose() {
        disposed = true;
        rim.on = false; rim.s = 0; rimSig = '0';
        try { getHopApi()?.cancelForStage?.(hostEl); } catch {}
        const liveMains = activeMainActors();
        for (const e of [...liveMains, ...miniCrabs]) if (e) { e.dragging = e.ballisticActive = false; e.rot = 0; }
        syncMascotDragRootAttr();
        if (tickTimer !== null) { clearInterval(tickTimer); tickTimer = null; }
        currentTickMs = 0;
        if (dragRafId && cAF) { try { cAF(dragRafId); } catch {} dragRafId = 0; }
        if (typeRaf && cAF) { try { cAF(typeRaf); } catch {} typeRaf = 0; }
        dragRafPending = false;
        if (resizeRaf && cAF) { try { cAF(resizeRaf); } catch {} resizeRaf = 0; }
        clearTimeout(pauseTimer); clearTimeout(theaterTimer);
        pendingTimers.forEach((t) => clearTimeout(t)); pendingTimers.clear();
        try { reducedMq?.removeEventListener?.('change', onReducedChange) ?? reducedMq?.removeListener?.(onReducedChange); } catch {}
        pairCooldowns.clear();
        try {
          reclaimStageVram(); zeroCv(fxCanvas, 1);
          for (const e of [...liveMains, ...miniCrabs]) if (e) { e._ctx = null; zeroCv(e.canvas, 1); }
        } catch {}
        cleanups.forEach((fn) => fn());
        for (const n of [miniGroupEl, ...liveMains.map((a) => a.el), fxCanvas, habitatEl]) rmNode(n);
        releaseHabitatStyle(doc, habStyleTok);
      },
    };
  }

  const mascotArt = {
    source: 'ch10-rig', PALETTES, MINI_SPRITES, MINI_ANIM_FRAMES, PROPS, SYMS, buildClipLayers, drawLayerSet,
    drawMainActor(ctx, kind, poseKey, tickIdx, oxGrid, oyGrid, pxSize, opts = {}) {
      if (!ctx) return 0;
      const layers = buildClipLayers(kind, poseKey, tickIdx, opts);
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, PALETTES[kind] || PALETTES.clawd, layers);
      return layers.length;
    },
    drawMiniCrab(ctx, id, frameKey, oxGrid, oyGrid, pxSize) {
      if (!ctx) return 0;
      const spr = frameKey && MINI_ANIM_FRAMES[id]?.[frameKey] ? MINI_ANIM_FRAMES[id][frameKey] : MINI_SPRITES[id];
      if (!spr) return 0;
      drawLayerSet(ctx, oxGrid, oyGrid, pxSize, PALETTES[id] || PALETTES.cowboy, [spr]);
      return 1;
    },
  };

  return {
    PX, TICK, DOZE_TICK, OFFICIAL_OPEN_REF, PALETTES, CLAWD_PARTS, CAT_PARTS, DRAGON_PARTS, WHALE_PARTS,
    MINI_SPRITES, MINI_ANIM_FRAMES, PROPS, SYMS, mascotArt, MASCOT_SPECIES_ORDER, MASCOT_MAX_PER_SPECIES, MASCOT_MAX_TOTAL,
    HABITAT_MODES, HABITAT_LIGHT_KIND, HABITAT_LIGHT_STYLE_ID, HABITAT_LIGHT_CSS, resolveHabitatModeForTime,
    parseMascotSpec, encodeMascotSpec, normalizeMascotValue, isValidMascotValue, resolveClawdStandGrid,
    drawLayerSet, renderPixelLayers, buildClipLayers, classifyPairEncounter, stepMiniCrabCorridor,
    evalChromaColorAt, resolveGroundSeparation, chooseObstacleAction, mountDualMascotStage, dispose: disposeHabitatStyle,
  };
});

    })(__vendor);

    /* ── 4. Vendor: Microqian2th/dsh-codex-effort-slider (MIT) ── */
    (function () {
      const __win = typeof window !== 'undefined' ? window : globalThis;
      const __prevLoader = __win.__ModuleLoader__;
      __win.__ModuleLoader__ = {
        load(reg) {
          __vendor.codexEffortFactory = reg && reg.factory;
        },
      };
      try {
/**
 * dsh-codex-effort-slider — 客户端半边
 *
 * 把 DSH 官方模型菜单里的**「推理等级」那一行**改造成 Codex 风格滑条：
 *   · 那一行加高上下内距、允许折行，滑条作为第二行铺满整行宽度
 *   · 拖到最高档时，轨道亮起紫色能量层（流向渐变 + 扫光 + 22 颗星尘粒子），整行描一圈紫边
 *   · 输入框工具行**不加任何东西**（原来的胶囊已撤掉）
 *
 * ── 官方那一行的确切形状（来自 app.asar 源码，本插件用到的锚点）──────────
 *
 *   席（官方 ModelSelect 的 trigger）：
 *     <button aria-haspopup="menu" aria-expanded={open} aria-controls={`${id}-menu`}>
 *   菜单（portal 到 body 的 MenuSurface）：
 *     <… role="menu" id={`${id}-menu`}>                       ← 用 aria-controls + id 定位，比 class 稳
 *       <button role="menuitem"> 模型 … </button>              ← 根面板**只有**两个 menuitem
 *       <button role="menuitem"> 推理等级 <span>High</span> <svg/> </button>   ← 目标行
 *   子面板（模型列表 / 等级列表）用的是 `menuitemradio`，所以
 *   `button[role="menuitem"]` 恰好唯一标识根面板那两行 —— 这是本插件的主锚点。
 *
 * ── 三条纪律 ────────────────────────────────────────────────────────────
 *  1. **只动那一行**：只写 4 个内联样式（height/flex-wrap/padding-block）+ 往行里 append 一个容器；
 *     关菜单或卸载时逐个还原，不碰官方其它 DOM、不碰官方 class。
 *  2. **fail-open**：任何一步找不到（没有 aria-controls、菜单没有两个 menuitem、会话作用域没就绪…）
 *     就什么都不做 —— 官方菜单保持原样，绝不因为本插件而点不开。
 *  3. **绝不注入消息**：不监听 agent/pre-step、不 append 会话事件、不构造消息
 *     （同类插件在这里踩过 V4 会话准入的坑，本插件结构上不存在这条路）。
 */
window.__ModuleLoader__.load({
  id: "dsh-codex-effort-slider",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;

    var React = require("react");
    var ReactDOM = require("react-dom");

    var PACKAGE_ID = "dsh-codex-effort-slider";
    /** 仍然注册一个（不可见的）插槽条目：它是**每会话**拿到 sessionId 与 ctx 的立足点。 */
    var SLOT_NAME = "conversation.input.right";
    var ENTRY_ID = "codex-effort-slider";
    var ENTRY_ORDER = 40;
    /** 「加高那一栏的上下距离」。 */
    var ROW_PADDING_BLOCK = "10px";
    /** 官方那一行的中文/英文文案（形状锚点之一；认不出就按官方固定顺序取第 2 个 menuitem）。 */
    /** 官方及 Codex 订阅菜单的推理等级文案；无法识别时保持宿主原样 (#26)。 */
    var EFFORT_ROW_LABELS = ["推理等级", "Effort", "強度", "推論の強さ", "Esfuerzo", "Effort de raisonnement", "Aufwand", "Усилие", "Интенсивность рассуждений", "Esforço"];
    /** 拖动期间的写回降频窗口（毫秒）。松手一律立即落地。 */
    var COMMIT_THROTTLE_MS = 120;
    /** 提交后等宿主真实回报的上限；超时回滚并提示，不继续假装已生效。 */
    var COMMIT_DEADLINE_MS = 10000;
    /** 目录解析失败时的退避重试序列（毫秒，累计约 9 秒）。 */
    var RETRY_DELAYS = [60, 240, 540, 960, 1500, 3000, 3000];
    var STYLE_MARKER = PACKAGE_ID;

    /* ── 尺寸与速率常量：**必须声明在 CSS 数组之前**，因为样式表要插值它们 ──
       （踩过一次：CSS 数组先于常量求值，样式里写进去的是 `height:undefinedpx`，
       真机上轨道会塌成 0 高。测试里对轨道高/旋钮直径的断言就是为这个加的。） */
    /** 轨道高度（px）。旋钮直径与它相同 —— 一个"管子里的球"，圆永远是完整的圆。 */
    var TRACK_HEIGHT = 28;
    var KNOB_SIZE = TRACK_HEIGHT;
    /** 旋钮半径。圆心在两端各留出这个半径，圆圈才不会顶出轨道被菜单裁掉。 */
    var KNOB_RADIUS = KNOB_SIZE / 2;
    /** 全局速率倍数（用户要求：所有速度 ×4）。粒子时长 = 基准时长 ÷ (本值 × speedFor)。 */
    var BASE_SPEEDUP = 4;
    /**
     * 星空的**基准横穿时长**（秒，越大越慢）与各星时长浮动（± 这个比例）。
     * 基准对应"位置速率最快的那一档"（speedFor 的上限 `MAX_SPEED_FACTOR = 2`）：MAX 档 1.5s，
     * high 档（1×）3s，左端（0.35×）约 8.6s —— 速度随位置变化这条一直保留。
     * 浮动压到 ±8%（速度差 1.16×）：原来用 0.95~2.05s（速度差 2.16×）时快星会追上慢星成团。
     */
    var STARFIELD_DURATION_MEAN = 1.5;
    var STARFIELD_DURATION_SPREAD = 0.08;
    /** MAX 档星空的亮度/大小下限（1 = 现在的大小与亮度，即上限）。 */
    var STARFIELD_MIN = 0.5;
    /** 黄金比：把 22 颗星的高度与相位按低差异序列铺开（见 buildParticles / starDelayFor）。 */
    var GOLDEN_RATIO = 0.6180339887498949;
    /** 位置速率的上限（= speedFor 的封顶值），用来把"最快那一档"和基准时长对齐。 */
    var MAX_SPEED_FACTOR = 2;
    /** 相位相邻的两颗星，高度至少差这么多"槽"（1 槽 = 4% 轨道高）——防止并成一坨。 */
    var MIN_HEIGHT_SLOTS = 3;
    /** 能量段起点：第二档的刻度位置（4 档模型 → 1/3）。这一段以前是纯蓝，之后才渐入紫色。 */
    var ENERGY_START = 1 / 3;
    /** 颜色锚点：紫出现在这里（4 档模型 → high 档）。 */
    var ENERGY_END = 2 / 3;

    /** 蓝 → 紫 → 深紫（"第一档到第二档为蓝色，再往右逐渐变紫变深"）。 */
    var COLOR_BLUE = [77, 147, 248];
    var COLOR_VIOLET = [147, 51, 234];
    var COLOR_DEEP = [76, 29, 149];
    /**
     * 数值文字（"Max"）用的亮紫终点。
     * 文字不能像填充那样收到深紫（`COLOR_DEEP` 在深色底上几乎看不见），所以另给一个亮端；
     * 但也不能太亮 —— 实测 `#c084fc` 在**浅色主题**下对比度只有 2.6:1（发虚），
     * 所以取中档紫罗兰 `#8b5cf6`：对白底 ≈4.2:1、对深色底（#1b1c20）≈4.0:1，两种主题都读得清。
     */
    var COLOR_TEXT_VIOLET = [139, 92, 246];

    /* ════════════════════════════ 样式 ════════════════════════════ */

    /*
     * 颜色一律走 DSH 自己的设计令牌（`--dsw-*`），浅色/深色自动跟随。
     * 蓝色强调色用 `--dsw-alias-state-business-primary`（深色下 = deepseek-400 #7aaaff），
     * 回退到 blue-450 #4d93f8 —— 也就是参考图里那条轨道的蓝。
     */
    var FILL_RADIUS = "border-radius:" + KNOB_RADIUS + "px 0 0 " + KNOB_RADIUS + "px";
    var CSS = [
      /* 注入进官方那一行的容器：折行到第二行并铺满整行 */
      ".ces-inline{--ces-accent:var(--dsw-alias-state-business-primary,var(--dsw-static-blue-450,#4d93f8));box-sizing:border-box;flex-basis:100%;width:100%;min-width:0}",
      ".ces-track{position:relative;box-sizing:border-box;height:" + TRACK_HEIGHT + "px;margin-top:2px;border-radius:999px;background:var(--dsw-alias-border-l1,rgba(15,17,21,.08));cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}",
      ".ces-track:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--ces-accent));outline-offset:2px}",
      ".ces-fill{position:absolute;top:0;bottom:0;left:0;" + FILL_RADIUS + ";pointer-events:none}",
      ".ces-tick{position:absolute;top:50%;width:3px;height:3px;margin:-1.5px 0 0 -1.5px;border-radius:50%;background:rgba(128,128,128,.30);background:color-mix(in srgb,var(--dsw-alias-label-primary,#0f1115) 26%,transparent);pointer-events:none}",
      ".ces-tick[data-on='1']{background:rgba(255,255,255,.5)}",
      /* 旋钮直径 = 轨道高度（"与滑条同宽"）：圆完整地填满管口，不会出现被裁出的平边。 */
      ".ces-knob{position:absolute;top:50%;width:" + KNOB_SIZE + "px;height:" + KNOB_SIZE + "px;margin:" + (-KNOB_RADIUS) + "px 0 0 " + (-KNOB_RADIUS) + "px;border-radius:50%;background:#fff;box-shadow:0 1px 5px rgba(0,0,0,.34),0 0 0 .5px rgba(0,0,0,.06);pointer-events:none}",
      ".ces-error{margin-top:6px;font-size:11px;line-height:16px;color:var(--dsw-alias-state-error-primary,#e5484d)}",
      /* ── 最高档能量层（纯视觉：紫色星云 + 星尘粒子 + 扫光）─────────────────
         强度由 `--ces-energy`(0..1) 一个变量驱动：外层只做 opacity/box-shadow，
         所以"渐入"是浏览器合成的颜色插值，不需要 JS 逐帧改样式。
         关掉时把粒子动画 `animation-play-state: paused`，不让 22 个隐形元素白烧 GPU。 */
      ".ces-inline[data-energy='1'] .ces-track{box-shadow:0 0 calc(var(--ces-energy,0) * 16px) rgba(168,85,247,.5)}",
      ".ces-inline[data-energy='0'] .ces-star,.ces-inline[data-energy='0'] .ces-energy__sweep{animation-play-state:paused}",
      /* 能量层只覆盖**已填充那一段**（宽度与填充相同）：档位右边没到的部分不显示能量条。
         左端从 0 起、宽度由内联样式给（= 到旋钮圆心），所以它跟着旋钮一起长。 */
      ".ces-energy{position:absolute;top:0;bottom:0;left:0;" + FILL_RADIUS + ";overflow:hidden;pointer-events:none;opacity:var(--ces-energy,0);transition:opacity .2s ease;background:linear-gradient(90deg,#3b1178 0%,#6d28d9 30%,#9333ea 62%,#c084fc 100%)}",
      /* 星星单独一层：**不跟着星云淡入**（否则 high 档会被星云的 0.5 透明度压得看不见）。
         几何与星云层相同（贴着已填充段、圆角裁切），透明度由内联样式给。 */
      ".ces-stars{position:absolute;top:0;bottom:0;left:0;" + FILL_RADIUS + ";overflow:hidden;pointer-events:none;transition:opacity .2s ease}",
      /* 星空（**所有出现粒子的档位都用这一套**）：外层是**整轨宽度**的轨道
         （它自己在做 -100% 的连续横穿），内层圆点的亮度/大小由 --ces-b 决定（越亮越大）。
         残影只在两端淡出，而那两端在可视区外，所以看起来粒子"从不消失"。

         ⚠️ 时长与相位**直接内联**写在元素上（见组件的 animationDuration / animationDelay），
         不走 CSS 变量：实测把 `animation-delay:var(--ces-delay)` 写在样式表里时，
         真宿主里负相位不生效 —— 结果是"一打开所有星星挤在起点，十几秒后才靠速度差散开"。
         `--ces-b`（亮度/大小）只是不参与动画计时的普通变量，留着没问题。 */
      ".ces-star{position:absolute;left:0;right:0;height:3px;margin-top:-1.5px;pointer-events:none;animation-name:ces-star-sweep;animation-timing-function:linear;animation-iteration-count:infinite}",
      ".ces-star__dot{position:absolute;left:100%;top:0;width:3px;height:3px;margin-left:-1.5px;border-radius:50%;background:#fff;box-shadow:0 0 4px rgba(255,255,255,.85);opacity:var(--ces-b,1);transform:scale(var(--ces-b,1))}",
      "@keyframes ces-star-sweep{0%{transform:translate3d(0,0,0);opacity:0}6%{opacity:1}94%{opacity:1}100%{transform:translate3d(-100%,0,0);opacity:0}}",
      ".ces-energy__sweep{position:absolute;inset:0;background:linear-gradient(100deg,transparent 18%,rgba(255,255,255,.30) 50%,transparent 82%);transform:translateX(100%);animation:ces-sweep 2.4s linear infinite}",
      "@keyframes ces-sweep{0%{transform:translateX(100%)}100%{transform:translateX(-100%)}}",
      "body[data-ds-dark-theme] .ces-star__dot{background:#f5f3ff;box-shadow:0 0 5px rgba(216,180,254,.95)}",
      /* 系统要求「减少动态效果」时**放缓**而不是冻住：收起扫光。
         注意：星星的时长**不再**按这个放缓 ✗ —— 1.1.6 起时长固定 2s、速度由 `playbackRate` 缩放，
         所以「简洁动画」只改变回弹手感，**不改变粒子速度** ✓。 */
      "@media (prefers-reduced-motion: reduce){.ces-energy{transition:none}.ces-energy__sweep{display:none}}",
      /* 模型按钮「渐变环」：和滑条填充同一套色 ✓（蓝→紫→深紫），mask 挖空中间只留一圈 ✓
         2026-11-17 用户要求：跟滑条周围一模一样、拖动时渐变 ✓ */
      /* 设置面板（挂在 body 上，样式必须是全局的） */
      ".ces-set{position:fixed;z-index:2147483000;min-width:252px;max-width:340px;padding:10px 12px;border-radius:10px;box-sizing:border-box;background:var(--dsw-alias-bg-base,#fff);color:var(--dsw-alias-label-pri,#1b1c20);border:1px solid rgba(127,127,127,.28);box-shadow:0 12px 32px rgba(0,0,0,.24);font:13px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}",
      ".ces-set__title{font-weight:600;margin:0 0 6px 0}",
      ".ces-set__row{font-size:12px;opacity:.72;margin-bottom:8px}",
      ".ces-set__group{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}",
      ".ces-set__group label{display:flex;gap:6px;align-items:center;cursor:pointer}",
      ".ces-set__actions{display:flex;justify-content:space-between;gap:8px}",
      ".ces-set button{cursor:pointer;font:inherit;color:inherit;padding:4px 10px;border-radius:6px;border:1px solid rgba(127,127,127,.35);background:transparent}",
      ".ces-set button:hover{background:rgba(127,127,127,.14)}",
      "body[data-ds-dark-theme] .ces-set{background:var(--dsw-alias-bg-base,#24262c);color:var(--dsw-alias-label-pri,#e8e9ec)}",
      /* 模型按钮彩环：围住"模型名 + 推理强度"那个入口按钮的一圈渐变描边 ✓
         （2026-11-17 用户更正：不是对话栏底部 ✗，是围着这个按钮 ✓） */
      /* 「已到达档位的刻度点」：dim = 与未到达同色；hidden = 隐藏 */
      ".ces-inline[data-reached-ticks='dim'] .ces-tick[data-on='1']{background:rgba(128,128,128,.30);background:color-mix(in srgb,var(--dsw-alias-label-primary,#0f1115) 26%,transparent)}",
      ".ces-inline[data-reached-ticks='hidden'] .ces-tick[data-on='1']{display:none}",
    ].join("\n");

    /** 把样式挂进文档。加载器会把它认领为「本插件产出的 style」（HMR 卸载时一并清理）。 */
    function installStyles() {
      try {
        installSettingsUi();
        if (typeof document === "undefined" || !document.head) return null;
        var existing = document.querySelector('style[data-plugin-css="' + STYLE_MARKER + '"]');
        if (existing) return existing;
        var style = document.createElement("style");
        style.setAttribute("data-plugin-css", STYLE_MARKER);
        style.textContent = CSS;
        document.head.appendChild(style);
        return style;
      } catch (error) {
        /* 样式失败只影响观感，绝不影响功能 */
        return null;
      }
    }

    /* ════════════════ 设置（schema 驱动，加新设置只需加一行）════════════════ *
     *
     * 目标（用户明确要求）：
     *   1. 三种动画：「简洁动画」(quick)、「完整动画」(full)、「快速动画」(fast)
     *   2. **完全不受系统「减少动态效果」影响** —— 三种模式都由插件自己决定
     *   3. 简洁动画 = 我们之前的方案（MOTION_REDUCED 紧参数）
     *   4. 完整动画 = 作者原本的方案（MOTION 松参数）
     *   5. 快速动画 = 复刻 Codex 桌面版（不跟手 + 一档一格 + 约 70~85ms 吸附，见 MOTION_FAST）
     *
     * 设计要点：
     *   · 所有设置都在 SETTINGS_SCHEMA 里声明；面板按 schema 自动渲染/回填/校验
     *   · 加设置 = 加一行表项（若是新控件类型，再加一个 renderKind 分支）
     *
     * ⚠️ 这些函数会被预览生成器**原样抽取**到另一个作用域，所以模块级变量一律
     *    用 `typeof x === "undefined"` 兜底，绝不裸引用。
     */
    /** 诊断用：本模块被加载了几次、每个组件实例的编号（排查"两个实例互相搅乱拖动状态"）。 */
    var __cesInstanceSeq = 0;
    /** 本份模块加载的身份令牌（每次 load 一份新的）。 */
    var __cesOwnerToken = {};
    /** 本份加载是否"已判定过""是否是 owner"——只判定一次，保证实例的 Hook 数量恒定。 */
    var __cesDecided = false;
    var __cesIsOwner = false;

    /**
     * 档位列表的「抗瞬时为空」缓存（键 = 模型身份 `provider\0model`）。
     *
     * 为什么需要：宿主在**模型切换 / 目录刷新 / 模型版本更新**时会瞬时丢掉
     * `model.reasoning.efforts`。实测（2026-10-17，模型更新到 DeepSeek-V4.1-Flash-1017 之后）：
     *   松手那一刻 `levelCount` 变 0 → `release-abort` → 不写回 →
     *   显示交还旧档位 `eff` → 用户看到"点一下顿一下 / 跳一格"。
     * 档位列表是"同一模型的静态配置"，瞬时空一下不该改变用户意图，所以兜一份缓存。
     * 键不匹配（模型真的换了）就不复用缓存，避免拿旧模型的档位去写新模型。
     */
    var __levelsCache = { key: null, levels: [] };
    var __levelsCacheHit = false;
    var SETTINGS_KEY = "dsh-codex-effort-slider.settings";
    var SETTINGS_EVENT = "dsh-codex-effort-slider:settings";
    var SETTINGS_VERSION = 3;

    var SETTINGS_SCHEMA = [
      {
        key: "motion",
        kind: "radio",
        group: "动画效果",
        label: "动画效果",
        default: "full",
        options: [
          { value: "fast", label: "快速动画" },
          { value: "quick", label: "简洁动画" },
          { value: "full", label: "完整动画" },
        ],
      },
      {
        key: "reachedTicks",
        kind: "radio",
        group: "已到达档位的刻度点",
        label: "刻度点",
        default: "hidden",
        options: [
          { value: "highlight", label: "亮白显示" },
          { value: "dim", label: "与未到达同色" },
          { value: "hidden", label: "隐藏" },
        ],
      },
      {
        key: "composerBar",
        kind: "switch",
        group: "模型按钮彩环",
        label: "在模型按钮外描一圈彩边",
        default: true,
      },
    ];

    function schemaDefaults() {
      var schema = (typeof SETTINGS_SCHEMA === "undefined") ? [] : SETTINGS_SCHEMA;
      var out = {};
      for (var i = 0; i < schema.length; i += 1) {
        var item = schema[i];
        if (item.default !== undefined) { out[item.key] = item.default; continue; }
        if (item.kind === "radio") out[item.key] = item.options[0].value;
        else if (item.kind === "switch") out[item.key] = true;
        else if (item.kind === "range") out[item.key] = (item.scale || 1);
        else out[item.key] = null;
      }
      return out;
    }

    /** schema 驱动的校验：非法/缺失值回退默认，永远返回完整设置。 */
    function normalizeSettings(raw) {
      var schema = (typeof SETTINGS_SCHEMA === "undefined") ? [] : SETTINGS_SCHEMA;
      var out = schemaDefaults();
      var source = (raw && typeof raw === "object") ? raw : {};
      for (var i = 0; i < schema.length; i += 1) {
        var item = schema[i];
        var value = source[item.key];
        if (value === undefined) continue;
        if (item.kind === "radio") {
          for (var j = 0; j < item.options.length; j += 1) {
            if (item.options[j].value === value) { out[item.key] = value; break; }
          }
        } else if (item.kind === "switch") {
          if (typeof value === "boolean") out[item.key] = value;
        } else if (item.kind === "range") {
          var n = typeof value === "number" ? value : parseFloat(value);
          var scale = item.scale || 1;
          if (isFinite(n)) {
            var lo = item.min / scale, hi = item.max / scale;
            out[item.key] = n < lo ? lo : (n > hi ? hi : n);
          }
        }
      }
      return out;
    }

    var settingsCache = null;
    var settingsUiState = {
      installed: false, panel: null, longPressTimer: null, longPressOrigin: null,
      anchorEl: null, cacheListenerInstalled: false,
    };

    function settingsKey() { return (typeof SETTINGS_KEY === "undefined") ? "dsh-codex-effort-slider.settings" : SETTINGS_KEY; }
    function settingsEventName() { return (typeof SETTINGS_EVENT === "undefined") ? "dsh-codex-effort-slider:settings" : SETTINGS_EVENT; }
    function cacheGet() { return (typeof settingsCache === "undefined") ? null : settingsCache; }
    function cacheSet(value) { if (typeof settingsCache !== "undefined") settingsCache = value; }

    function readSettings() {
      var cached = cacheGet();
      if (cached !== null) return cached;
      var raw = null;
      try {
        if (typeof localStorage !== "undefined" && localStorage) raw = localStorage.getItem(settingsKey());
      } catch (error) { /* 读不到用默认 */ }
      var parsed = null;
      try { parsed = raw ? JSON.parse(raw) : null; } catch (error) { parsed = null; }
      var expected = (typeof SETTINGS_VERSION === "undefined") ? 3 : SETTINGS_VERSION;
      // 版本不符 → **不丢弃值**，只按当前 schema 规范化（保留仍合法的项）并盖上版本号。
      var out = normalizeSettings(parsed);
      out.v = expected;
      if (parsed && typeof parsed === "object" && parsed.v !== expected) {
        try {
          if (typeof localStorage !== "undefined" && localStorage) localStorage.setItem(settingsKey(), JSON.stringify(out));
        } catch (error) { /* 写盘失败也无妨：值已保住 */ }
      }
      cacheSet(out);
      return out;
    }

    function writeSettings(patch) {
      var cur = readSettings();
      var merged = {};
      for (var k in cur) if (Object.prototype.hasOwnProperty.call(cur, k)) merged[k] = cur[k];
      if (patch && typeof patch === "object") {
        for (var k2 in patch) if (Object.prototype.hasOwnProperty.call(patch, k2)) merged[k2] = patch[k2];
      }
      var next = normalizeSettings(merged);
      next.v = (typeof SETTINGS_VERSION === "undefined") ? 3 : SETTINGS_VERSION;
      cacheSet(next);
      try {
        if (typeof localStorage !== "undefined" && localStorage) localStorage.setItem(settingsKey(), JSON.stringify(next));
      } catch (error) { /* 存不下只影响"下次还记不记得" */ }
      try {
        if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
          window.dispatchEvent(new CustomEvent(settingsEventName()));
        }
      } catch (error) { /* 广播失败无妨 */ }
      return next;
    }

    /** 当前动画模式：'quick' 简洁 / 'full' 完整 / 'fast' 快速（Codex 手感）。**与系统设置无关**。 */
    function motionMode() {
      var mode = readSettings().motion;
      return mode === "quick" || mode === "fast" ? mode : "full";
    }

    /** 当前模式对应的运动参数组（不读取任何系统偏好）。 */
    function motionParamsForMode() {
      var mode = motionMode();
      if (mode === "quick") return MOTION_REDUCED;
      if (mode === "fast") return MOTION_FAST;
      return MOTION;
    }

    /** 系统是否要求「减少动态效果」——**仅用于面板提示**，不影响任何行为。 */
    function systemReducedMotion() {
      try {
        return typeof window !== "undefined" && typeof window.matchMedia === "function" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches === true;
      } catch (error) { return false; }
    }

    /* ───────────── 诊断记录（排查"松手抽搐"这类真机时序问题）───────────── *
     * 推理到极限时的办法：把每一帧的"显示值 / 已生效档位 / 草稿"记下来，
     * 复现后一键复制，就能直接看到**到底是哪一帧、哪个值跳了**。
     */
    var traceBuf = [];
    function tracePush(entry) {
      try {
        traceBuf.push(entry);
        if (traceBuf.length > 400) traceBuf.splice(0, traceBuf.length - 400);
      } catch (error) { /* 诊断失败绝不影响功能 */ }
    }
    function traceClear() {
      try { traceBuf.length = 0; } catch (error) { /* 忽略 */ }
    }
    /** 生成可直接粘贴的诊断文本：突出"单帧跳变"与"松手事件"。 */
    function dumpTrace() {
      try {
        var buf = traceBuf.slice();
        if (buf.length === 0) return "（还没有记录：请先在滑条上拖动/松手几次，再点这里）";
        var samples = buf.filter(function (e) { return e && e.k === "s"; });
        var jumps = [];
        for (var i = 1; i < samples.length; i += 1) {
          var d = Math.abs((samples[i].shown || 0) - (samples[i - 1].shown || 0));
          if (d > 0.02) jumps.push({ at: i, d: Math.round(d * 1000) / 10, from: samples[i - 1], to: samples[i] });
        }
        jumps.sort(function (a, b) { return b.d - a.d; });
        var lines = [];
        lines.push("=== 滑条诊断 " + new Date().toISOString() + " ===");
        lines.push("记录 " + buf.length + " 条（采样 " + samples.length + "）");
        lines.push("动画模式 = " + readSettings().motion + " ; 系统减少动态 = " + systemReducedMotion());
        lines.push("单帧跳变(>2%) 次数: " + jumps.length);
        for (var j = 0; j < Math.min(8, jumps.length); j += 1) {
          var x = jumps[j];
          lines.push("  跳 " + x.d + "%  " + JSON.stringify({ from: x.from, to: x.to }));
        }
        var rel = buf.filter(function (e) { return e && e.k === "release"; });
        lines.push("松手事件 " + rel.length + " 次，最后 3 次:");
        for (var r = Math.max(0, rel.length - 3); r < rel.length; r += 1) lines.push("  " + JSON.stringify(rel[r]));
        // 事件计数：一眼看出 endDrag / settle-clear / release 各发生了几次
        var evCounts = {};
        for (var ci = 0; ci < buf.length; ci += 1) { var kk = buf[ci] && buf[ci].k; if (kk) evCounts[kk] = (evCounts[kk] || 0) + 1; }
        lines.push("事件计数: " + JSON.stringify(evCounts));
        // 每个非采样事件的上下文（前 2 条 + 后 6 条）
        var marks = [];
        for (var mi = 0; mi < buf.length; mi += 1) { if (buf[mi] && buf[mi].k && buf[mi].k !== "s") marks.push(mi); }
        for (var mj = Math.max(0, marks.length - 5); mj < marks.length; mj += 1) {
          var mIdx = marks[mj];
          lines.push("=== 事件 " + JSON.stringify(buf[mIdx]));
          for (var mb = Math.max(0, mIdx - 2); mb < mIdx; mb += 1) lines.push("  前 " + JSON.stringify(buf[mb]));
          for (var ma = mIdx + 1; ma < Math.min(buf.length, mIdx + 7); ma += 1) lines.push("  后 " + JSON.stringify(buf[ma]));
        }
        lines.push("--- 最后 120 条原始记录 ---");
        var tail = buf.slice(-120);
        for (var k = 0; k < tail.length; k += 1) lines.push(JSON.stringify(tail[k]));
        return lines.join("\n");
      } catch (error) {
        return "诊断生成失败: " + String(error && error.message ? error.message : error);
      }
    }

    /* ───────────── 面板：全部由 SETTINGS_SCHEMA 生成 ───────────── */

    function renderKind(item, value, esc) {
      var key = item.key;
      if (item.kind === "radio") {
        var opts = "";
        for (var i = 0; i < item.options.length; i += 1) {
          var o = item.options[i];
          opts += '<label><input type="radio" name="ces-' + esc(key) + '" data-ces-key="' + esc(key) + '" value="' + esc(o.value) + '"' +
            (value === o.value ? " checked" : "") + '> ' + esc(o.label) + '</label>';
        }
        return '<div class="ces-set__group" role="radiogroup" aria-label="' + esc(item.group || item.label) + '">' +
          (item.group ? '<div class="ces-set__row">' + esc(item.group) + '</div>' : "") + opts + '</div>';
      }
      if (item.kind === "switch") {
        return '<div class="ces-set__group"><label><input type="checkbox" data-ces-key="' + esc(key) + '"' +
          (value === true ? " checked" : "") + '> ' + esc(item.label) + '</label></div>';
      }
      if (item.kind === "range") {
        var shown = Math.round((value || 0) * (item.scale || 1));
        return '<div class="ces-set__group"><label class="ces-set__range">' + esc(item.label) +
          ' <input type="range" data-ces-key="' + esc(key) + '" data-ces-scale="' + esc(item.scale || 1) + '"' +
          ' min="' + esc(item.min) + '" max="' + esc(item.max) + '" step="' + esc(item.step || 1) + '" value="' + esc(shown) + '">' +
          ' <span data-ces-val="' + esc(key) + '"></span></label></div>';
      }
      return "";   // 未知 kind：安静跳过（旧版本遇到新控件不崩）
    }

    function disposeSettingsPanel() {
      try {
        if (typeof document === "undefined") return;
        var stale = document.querySelectorAll(".ces-set");
        for (var i = 0; i < stale.length; i += 1) {
          if (stale[i].parentNode) stale[i].parentNode.removeChild(stale[i]);
        }
      } catch (error) { /* 清理失败不致命 */ }
      settingsUiState.panel = null;
    }

    function buildSettingsPanel() {
      disposeSettingsPanel();   // 插件可能被加载多次：每次清掉旧面板再建，保证唯一且最新
      var esc = function (v) {
        return String(v === undefined || v === null ? "" : v)
          .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      };
      var s = readSettings();
      var schema = (typeof SETTINGS_SCHEMA === "undefined") ? [] : SETTINGS_SCHEMA;
      var body = "";
      for (var i = 0; i < schema.length; i += 1) body += renderKind(schema[i], s[schema[i].key], esc);

      var panel = document.createElement("div");
      panel.className = "ces-set";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "推理等级滑条 · 设置");
      panel.setAttribute("tabindex", "-1");
      panel.style.display = "none";
      panel.innerHTML =
        '<div class="ces-set__title">滑条设置</div>' +
        '<div class="ces-set__row" data-ces-system></div>' +
        body +
        '<div class="ces-set__actions">' +
        '<button type="button" data-ces-trace>复制诊断</button>' +
        '<button type="button" data-ces-reset>恢复默认</button>' +
        '<button type="button" data-ces-close>关闭</button>' +
        '</div>';

      // 事件完全由 data-ces-key 驱动：加新设置不用改这里；只监听 input（挂 change 会写两次）
      var applyFromInput = function (input) {
        var key = input.getAttribute("data-ces-key");
        if (!key) return;
        var schema = (typeof SETTINGS_SCHEMA === "undefined") ? [] : SETTINGS_SCHEMA;
        var item = null;
        for (var i = 0; i < schema.length; i += 1) if (schema[i].key === key) { item = schema[i]; break; }
        if (item === null) return;
        var patch = {};
        if (item.kind === "switch") patch[key] = input.checked === true;
        else if (item.kind === "range") patch[key] = parseFloat(input.value) / (item.scale || 1);
        else patch[key] = input.value;
        writeSettings(patch);
        syncSettingsPanel();   // 任何改动都刷新：让依赖联动立刻生效
      };
      panel.addEventListener("input", function (event) { applyFromInput(event.target); });
      panel.addEventListener("click", function (event) {
        var el = event.target;
        if (!el || typeof el.hasAttribute !== "function") return;
        if (el.hasAttribute("data-ces-trace")) {
          var txt = dumpTrace();
          var btn = el;
          try {
            if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(txt);
              btn.textContent = "已复制 ✓";
            } else {
              btn.textContent = "无法复制";
            }
          } catch (error) { btn.textContent = "无法复制"; }
          setTimeout(function () { btn.textContent = "复制诊断"; }, 1500);
        }
        if (el.hasAttribute("data-ces-reset")) { writeSettings(schemaDefaults()); syncSettingsPanel(); }
        if (el.hasAttribute("data-ces-close")) closeSettingsPanel();
      });
      panel.addEventListener("mousedown", function (event) { event.stopPropagation(); });

      document.body.appendChild(panel);
      settingsUiState.panel = panel;
      return panel;
    }

    function syncSettingsPanel() {
      var panel = settingsUiState.panel;
      if (!panel) return;
      var s = readSettings();
      var schema = (typeof SETTINGS_SCHEMA === "undefined") ? [] : SETTINGS_SCHEMA;
      for (var i = 0; i < schema.length; i += 1) {
        var item = schema[i];
        var input = panel.querySelector('[data-ces-key="' + item.key + '"]');
        if (item.kind === "radio") {
          var radios = panel.querySelectorAll('[data-ces-key="' + item.key + '"]');
          for (var r = 0; r < radios.length; r += 1) radios[r].checked = (radios[r].value === s[item.key]);
        } else if (item.kind === "switch" && input) {
          input.checked = s[item.key] === true;
        } else if (item.kind === "range" && input) {
          var shown = String(Math.round((s[item.key] || 0) * (item.scale || 1)));
          if (input.value !== shown) input.value = shown;
          input.disabled = item.dependsOn ? (s[item.dependsOn] !== true) : false;
          var label = panel.querySelector('[data-ces-val="' + item.key + '"]');
          if (label) label.textContent = input.disabled ? "已关闭" : (shown + (item.unit || ""));
        }
      }
      var sys = panel.querySelector("[data-ces-system]");
      if (sys) sys.textContent = "三种动画都不受系统「减少动态效果」影响";
    }

    function closeSettingsPanel() {
      var panel = settingsUiState.panel;
      if (!panel || panel.style.display === "none") return;
      panel.style.display = "none";
      try {
        if (settingsUiState.anchorEl && typeof settingsUiState.anchorEl.focus === "function") settingsUiState.anchorEl.focus();
      } catch (error) { /* 忽略 */ }
    }

    function openSettingsPanel(rect, anchorEl) {
      try {
        if (typeof document === "undefined" || !document.body) return;
        var panel = buildSettingsPanel();
        syncSettingsPanel();
        panel.style.display = "block";
        settingsUiState.anchorEl = anchorEl || null;
        var width = panel.offsetWidth || 280;
        var height = panel.offsetHeight || 200;
        var x = rect ? rect.left : 40;
        var y = rect ? rect.bottom + 6 : 80;
        var maxX = (window.innerWidth || 1024) - width - 8;
        var maxY = (window.innerHeight || 768) - height - 8;
        panel.style.left = Math.max(8, Math.min(x, maxX)) + "px";
        panel.style.top = Math.max(8, Math.min(y, maxY)) + "px";
        try { panel.focus(); } catch (error) { /* 无所谓 */ }
      } catch (error) { /* 面板失败不影响滑条 */ }
    }

    function isOurSlider(node) {
      return !!(node && typeof node.closest === "function" && node.closest(".ces-inline"));
    }

    /** 安装全局交互。分两段：① 每个模块实例都要挂"清缓存"；② 全局交互只装一套。 */
    function installSettingsUi() {
      if (typeof document === "undefined" || !document.addEventListener) return;
      settingsUiState.installed = true;

      if (settingsUiState.cacheListenerInstalled !== true) {
        settingsUiState.cacheListenerInstalled = true;
        try {
          if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
            window.addEventListener(settingsEventName(), function () { cacheSet(null); });
          }
        } catch (error) { /* 忽略 */ }
      }
      if (document.__cesSettingsUiInstalled === true) return;
      document.__cesSettingsUiInstalled = true;

      // 1) 右键
      document.addEventListener("contextmenu", function (event) {
        if (!isOurSlider(event.target)) return;
        event.preventDefault();
        event.stopPropagation();
        var host = event.target.closest(".ces-inline");
        openSettingsPanel(host.getBoundingClientRect(), host);
      }, true);

      // 2) 长按 600ms（必须"按住不动"：拖动时指针一直在动，绝不能弹面板）
      document.addEventListener("pointerdown", function (event) {
        if (!isOurSlider(event.target)) return;
        var host = event.target.closest(".ces-inline");
        clearTimeout(settingsUiState.longPressTimer);
        settingsUiState.longPressOrigin = { x: event.clientX, y: event.clientY };
        settingsUiState.longPressTimer = setTimeout(function () {
          settingsUiState.longPressTimer = null;
          openSettingsPanel(host.getBoundingClientRect(), host);
        }, 600);
      }, true);
      var cancelLongPress = function () {
        if (!settingsUiState.longPressTimer) return;
        clearTimeout(settingsUiState.longPressTimer);
        settingsUiState.longPressTimer = null;
      };
      document.addEventListener("pointermove", function (event) {
        var origin = settingsUiState.longPressOrigin;
        if (!origin) return;
        if (Math.abs((event.clientX || 0) - origin.x) > 6 || Math.abs((event.clientY || 0) - origin.y) > 6) cancelLongPress();
      }, true);
      document.addEventListener("pointerup", cancelLongPress, true);
      document.addEventListener("pointercancel", cancelLongPress, true);

      // 3) 键盘等效键（右键是键盘用户够不到的）
      document.addEventListener("keydown", function (event) {
        var isMenuKey = (event.shiftKey && event.key === "F10") || event.key === "ContextMenu";
        if (!isMenuKey) return;
        var active = document.activeElement;
        if (!isOurSlider(active)) return;
        event.preventDefault();
        openSettingsPanel(active.getBoundingClientRect(), active);
      }, true);

      // 4) Esc / 点外部关闭
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeSettingsPanel();
      }, true);
      document.addEventListener("mousedown", function (event) {
        var panel = settingsUiState.panel;
        if (!panel || panel.style.display === "none") return;
        if (panel.contains(event.target)) return;
        if (isOurSlider(event.target)) return;   // 右键/长按紧接着会重新打开
        closeSettingsPanel();
      }, true);
    }

    /* ════════════════════════ 纯函数（可离线单测）════════════════════════ */

    var EMPTY_SNAPSHOT = Object.freeze({
      current: null,
      groups: [],
      failures: [],
      status: "idle",
      pending: null,
      error: null,
      retainedEffort: undefined,
    });

    /** 在目录快照里找到当前模型条目（groups[].models[]）。 */
    function modelOf(state) {
      var current = state && state.current;
      if (!current || typeof current.provider !== "string" || typeof current.model !== "string") return null;
      var groups = state && Array.isArray(state.groups) ? state.groups : [];
      for (var i = 0; i < groups.length; i += 1) {
        var group = groups[i];
        if (!group || group.id !== current.provider) continue;
        var models = Array.isArray(group.models) ? group.models : [];
        for (var j = 0; j < models.length; j += 1) {
          if (models[j] && models[j].id === current.model) return models[j];
        }
      }
      return null;
    }

    /** 当前模型真实可用的档位列表（官方 id + 官方显示名，按目录顺序）。 */
    function levelsOf(state) {
      var model = modelOf(state);
      var efforts = model && model.reasoning && Array.isArray(model.reasoning.efforts) ? model.reasoning.efforts : [];
      var out = [];
      for (var i = 0; i < efforts.length; i += 1) {
        var effort = efforts[i];
        if (!effort || typeof effort.id !== "string" || effort.id.length === 0) continue;
        out.push({
          id: effort.id,
          name: typeof effort.name === "string" && effort.name.length > 0 ? effort.name : effort.id,
        });
      }
      return out;
    }

    /**
     * 解析"本次渲染真正可用的档位列表"：
     *   活列表非空 → 更新缓存并返回它；
     *   活列表为空 → 若缓存属于同一模型（或身份未知），用缓存兜底；否则返回空。
     * 纯函数 + 显式传入缓存，便于单测（见 test/client.test.mjs 第 49 节）。
     */
    function resolveLevels(liveLevels, liveKey, cache) {
      if (liveLevels.length > 0) {
        cache.key = liveKey;
        cache.levels = liveLevels;
        return liveLevels;
      }
      var sameModel = liveKey === null || cache.key === null || liveKey === cache.key;
      if (cache.levels.length > 0 && sameModel) return cache.levels;
      return liveLevels;
    }

    /**
     * 当前**生效**的档位 id：显式设置优先；没设置过就是模型的默认档
     * （与官方 `syncInputs()` 的 `effort = intended.reasoningEffort ?? reasoning.defaultEffort` 同款）。
     */
    function effectiveEffortId(state) {
      var current = state && state.current;
      if (current && typeof current.reasoningEffort === "string" && current.reasoningEffort.length > 0) {
        return current.reasoningEffort;
      }
      var model = modelOf(state);
      var fallback = model && model.reasoning && model.reasoning.defaultEffort;
      return typeof fallback === "string" && fallback.length > 0 ? fallback : null;
    }

    function indexOfLevel(levels, id) {
      if (typeof id !== "string") return -1;
      for (var i = 0; i < levels.length; i += 1) if (levels[i].id === id) return i;
      return -1;
    }

    function clamp01(value) {
      if (!(value > 0)) return 0; // 同时挡住 NaN
      return value > 1 ? 1 : value;
    }

    /** 百分比 → 最近档位下标（滑条连续，档位离散，所以必须吸附）。 */
    function indexFromPct(pct, count) {
      if (count <= 1) return 0;
      return Math.max(0, Math.min(count - 1, Math.round(clamp01(pct) * (count - 1))));
    }

    /** 档位下标 → 该档位在轨道上的百分比（刻度点与旋钮永远对齐）。 */
    function pctFromIndex(index, count) {
      // ⚠️ 只有一档时**直接拉满**（issue #7）：那一档就是"最大"，不是"最左/off"。
      //    count === 0（档位还没就绪）仍返回 0 —— 否则空列表会把旋钮甩到最右。
      if (count <= 0) return 0;
      if (count === 1) return 1;
      var safe = Math.max(0, Math.min(count - 1, index));
      return safe / (count - 1);
    }

    /** 「一档一格」的判定阈值：向前只越过 1/3 档距，向后要退回 2/3（滞回，防抖）。 */
    var DETENT_THIRD = 1 / 3;

    /**
     * 快速动画（Codex 手感）的档位判定（纯函数，便于单测）：
     *   pos   —— 指针在「档位坐标」上的连续位置，0 … count-1（不是百分比）
     *   cur   —— 当前停在第几格
     *   count —— 档位数
     * 规则：pos ≥ cur + 1/3 才向上（拖得快可一次跨多格）；pos ≤ cur − 2/3 才向下；否则不动。
     */
    function detentTargetIndex(pos, cur, count, third) {
      if (count <= 1) return 0;
      var th = (typeof third === "number" && third > 0 && third < 0.5) ? third : 1 / 3;
      var lo = Math.max(0, Math.min(count - 1, typeof cur === "number" ? cur : 0));
      var p = Math.max(0, Math.min(count - 1, pos));
      if (p >= lo + th) return Math.min(count - 1, Math.max(lo + 1, Math.round(p)));
      if (p <= lo - (1 - th)) return Math.max(0, Math.min(lo - 1, Math.round(p)));
      return lo;
    }

    /* ══════════════ 连续运动引擎（刹车预测 + 速度跟踪）══════════════
     *
     * 核心不变量：**目标可以突变，运动状态（位置 x / 速度 v / 加速度 a）不可以。**
     * 用户操作（按下 / 拖动 / 松手 / 键盘）只改 `m.target`，**绝不碰 x / v / a**。
     *
     * 早先几版都在"时长 + 缓动曲线"里打转（200ms ease-in-out → 80ms ease-out →
     * 追赶窗口），怎么调都不对。根因是：CSS transition 在目标变化时**必然重播
     * 一条固定曲线**，做不到"只换目标、不换运动状态"，于是永远在"取消旧动画 →
     * 播新动画"之间切换，视觉上就是"本来在减速突然又开始加速"的割裂感。
     *
     * ── 运动律：两步 ──
     *
     *   第 1 步：**由位置误差算出"期望速度"**（两个映射取小）
     *       v期望 = sign(e) · min( K·|e| , √(2·A·|e|) , vmax )
     *
     *   第 2 步：**由速度差算出加速度**（连续跟踪，不是 bang-bang）
     *       a = clamp(k · (v期望 − v), ±amax)
     *       v = clamp(v + a·dt, ±vmax);   x = x + v·dt
     *
     * ⚠️ **必须同时有那两项，只留刹车曲线会抖振**（实测定论，别重犯）：
     *   `√(2A|e|)` 是 **bang-bang 的切换曲线**，含义是"在**恒力 A 减速**下还能
     *   刹停的速度上限"，它和 `a = ±A` 是**一对**。一旦力律换成连续的
     *   `a = k(v期望 − v)`，就丢掉了"力恒定为 A"这个前提：
     *     · v期望 自身随 e→0 而下降，v 永远追不上一条持续下降的曲线
     *     · 到目标时仍有残速 → 冲过去 → e 变号 → v期望 反向 → 又冲回来
     *   实测只留 `√(2Ae)` 当速度目标：目标 0.5 时 **v 符号翻转 973 次、永不收敛**。
     *
     *   所以 `K·|e|` 才是**为连续力律设计的**位置→速度映射；`√(2A|e|)` 降级为
     *   **上限**（"别快过刹得住的速度"）。两者取小后实测零抖振、全部精确落点。
     *
     * ── 参数（四个旋钮）──
     *   K    = 位置→速度映射增益（1/s）。决定"离目标多远时想跑多快"。
     *   A    = 刹车斜率，只作速度上限。同时决定反向滑行距离 ≈ v²/(2A)。
     *   k    = 速度跟踪增益（1/s）。越大越接近 bang-bang（力陡），越小越柔和。
     *   vmax = 速度上限。
     *
     * 实测标定（真实事件率 125Hz + 帧 60Hz，行程 = 1.0）—— K=20 A=120 k=40 vmax=6：
     *
     *     指标                        本版      弹簧阻尼版   纯 bang-bang
     *     小幅动 10px 后的"弹"        0.28px    7.11px      0.00px
     *     召唤到 1%                   ~200ms    333ms       217ms
     *     过冲（各距离）              ≤0.2px    0.00px      0.00px
     *     各距离精确落点              全部 ✓    全部 ✓      全部 ✓
     *     抖振（v 符号翻转）          0         0           需要 16 子步抑制
     *
     * ⚠️ 两个实测确认"别加"的东西：
     *   1) **不要加加加速度(jmax)限幅**：会拖慢力对"预测切换时机"的响应，
     *      反而把弹从小到大（在 bang-bang 版上实测 0.32 → 1.40px）。
     *   2) **不要加指针速度前馈**：本律只看 x 与 v；叠前馈会把拖动领先放大
     *      （在 bang-bang 版上实测 1.0 → 4.6px）。
     *
     * ⚠️ 边界处理：位置夹住时必须同时把朝外的速度停住，否则会在端点"顶住"抖动。
     */
    var MOTION = {
      K: 20,       // 位置→速度映射增益（1/s）
      A: 120,      // 刹车斜率（pct/s²）：只作速度上限；反向滑行 ≈ v²/(2A)
      k: 40,       // 速度跟踪增益（1/s）
      amax: 240,   // 加速度上限（pct/s²，安全阀）
      vmax: 6,     // 速度上限（pct/s）
      epsX: 0.0015, // 到位判定：位置误差阈值
      epsV: 0.02,   // 到位判定：速度阈值
    };
    /** 「简洁动画」：比完整更干脆，但**必须稳定**（见下方警告）。 */
    var MOTION_REDUCED = {
      K: 40, A: 300, k: 40, amax: 200, vmax: 7,
      epsX: 0.0015, epsV: 0.02,
    };
    /* ⚠️⚠️ 参数稳定性硬约束（issue #12 的真因，别再犯）：
     *
     *   旧参数 { K:120, A:600, k:200, amax:1200, vmax:20 } 会**自激振荡** ✗：
     *   `amax × 每帧时长 = 1200 ÷ 60 = 20`，**正好等于 vmax** →
     *   速度能在一帧内从 +20 翻到 -20 → 位置每帧摆动 ±20/60 = **±0.333** ✗
     *   → 实测就是 issue #12 里"33.6% 前后跳、215 次单帧跳变" ✓（eff 却恒为 0.5 ✗）。
     *
     *   判据：**`amax × (1/60) ≤ 0.5 × vmax`**（60fps 下速度一帧最多变半档），
     *   否则控制器退化成 bang-bang（全速正反打），小幅调整也会抖。
     *   下面三组都满足：
     *     MOTION        amax 240 / 60 = 4    ≤ 0.5 × 6  = 3   ≈ 临界（够用）
     *     MOTION_REDUCED amax 200 / 60 = 3.3 ≤ 0.5 × 7  = 3.5 ✓
     *     MOTION_FAST   amax 300 / 60 = 5    ≤ 0.5 × 10 = 5   ✓
     */
    /**
     * 「快速动画」(fast) —— 复刻 Codex 桌面版的手感（2026-10-17 从 60fps 录屏逐帧量得）：
     *   · **不跟手**：旋钮停在档位格上，不随指针连续移动（见 moveTo 的 fast 分支）；
     *   · 越过「当前格 + 1/3」才切下一格、越过「当前格 − 2/3」才回上一格（滞回，见 detentTargetIndex）；
     *   · 吸附**很快**：实测半条轨道约 67ms（≈4 帧 @60fps）；
     *   · **无回弹**：落点后只留极小残差（视频实测 ≈±1%）。
     * 参数是手算+测试校出来的：vmax 10 / A 500 的刹车距离刚好覆盖，k·amax 让速度一帧最多变 5，
     * 所以小幅移动（0.2→1/3）3 帧到位、半条轨道 4~5 帧到位，**都不过冲**。
     * ⚠️ 别再把 amax/k 调大：a·dt 会接近 vmax，变成 bang-bang → 小幅移动会来回振荡（实测过）。
     */
    var MOTION_FAST = {
      K: 60, A: 500, k: 60, amax: 300, vmax: 10,
      epsX: 0.0015, epsV: 0.02,
    };
    /** 松手落点外推时长（秒）：带着动量滑向它正要去的档位（"快滑跳过中间点"）。
     *  实测：这是指针速度的**连续函数**（v→0 时外推量→0），所以**不需要任何门槛**；
     *  1489 组样本中外推改变落点时 100% 顺着运动方向。速度抖动用 EMA 平滑即可。 */
    /** 松手外推时长（秒）。
     *  ⚠️ 实测诊断结论（两份 trace）：**任何非零外推都可能把落点推到另一档** ——
     *    指针可以停在档位区间内的任何位置（例如 31.3% 属于档位 1），
     *    而 0.04s × 最大指针速度(6/s) = 0.24，远大于"到区间边界的距离"，
     *    于是 releaseIndexFor 落到**档位 0**：滑条滑到 0% 后再跳回本体的 33.3% = 抽搐。
     *    预览页手感好，正是因为它的 vPtr 基本为 0（= 不外推）。
     *    故置 0（灵敏度关闭）；要重新启用惯性，必须先解决"外推不得跨档"。 */
    var RELEASE_PROJECT_S = 0;
    /** 指针速度 EMA 系数：防抖（松手瞬间鼠标微抖会让 vPtr 跳变）。非门槛。 */
    var POINTER_SPEED_EMA = 0.4;
    /**
     * 指针速度的"保鲜期"（秒）：超过这段时间没有新的 pointermove，就认为指针已停。
     * 2 帧 ≈ 33ms —— 足够容忍 60Hz 的 pointermove 间隔，又能及时判定"停住"。
     */
    var POINTER_STALE_S = 2 / 60;
    /** 指针速度陈旧后的衰减时间常数（秒）。30ms 实测：停住后偏移从 13.33% 降到 0.08%。 */
    var POINTER_SPEED_TAU = 0.03;
    /** 单帧 dt 上限（秒）：切标签/卡顿后回来时不要一帧跳一大段。 */
    var MAX_FRAME_DT = 0.05;

    function clampAbs(value, limit) {
      if (value > limit) return limit;
      return value < -limit ? -limit : value;
    }

    /**
     * 运动引擎单步演化（纯函数，原地修改 m，返回 m）。
     * 抽成纯函数是为了让测试能**注入固定 dt 精确断言**（零过冲/精确落点/收敛），
     * 不依赖真实时钟。
     *
     * @param m  { x, v, a, target } —— a 只是"本帧算出的加速度"，便于断言与调试
     * @param dt 秒
     * @param p  参数组（MOTION / MOTION_REDUCED）
     */
    function motionStep(m, dt, p) {
      // 1) 由**位置误差**算出「期望速度」——两个映射取小：
      //    · K·|e|        ：线性"位置→速度"映射，**这是为连续力律设计的**
      //    · √(2·A·|e|)   ：刹车预测上限（"以当前距离最多还能多快"）
      //    · vmax         ：硬上限
      var e = m.target - m.x;
      var vAbs = p.K * Math.abs(e);
      var brake = Math.sqrt(2 * p.A * Math.abs(e));
      if (brake < vAbs) vAbs = brake;
      if (vAbs > p.vmax) vAbs = p.vmax;
      var vDesired = e > 0 ? vAbs : (e < 0 ? -vAbs : 0);
      // 2) 由**速度差**算出加速度（连续跟踪）
      m.a = clampAbs(p.k * (vDesired - m.v), p.amax);
      // 3) 积分
      m.v = clampAbs(m.v + m.a * dt, p.vmax);
      // 3b) **防过冲**（issue #12 的另一半）：这一帧按速度要走出的位移如果已经 ≥ 剩余距离，
      //     说明目标就在这一帧之内 —— 直接精确落在目标上。
      //     否则帧量化会让人冲到目标外侧再弹回来（实测快速档回弹 3.33%，视频里只有 ±1%）。
      if (e !== 0 && Math.abs(m.v * dt) >= Math.abs(e)) {
        m.x = m.target;
        m.v = 0;
        m.a = 0;
        return m;
      }
      var xRaw = m.x + m.v * dt;
      var xClamped = xRaw < 0 ? 0 : (xRaw > 1 ? 1 : xRaw);
      // 4) 边界：位置夹住时**必须同时停住朝外的速度**，否则会在端点顶住抖动
      if (xClamped !== xRaw && ((xClamped === 0 && m.v < 0) || (xClamped === 1 && m.v > 0))) {
        m.v = 0;
        m.a = 0;
      }
      m.x = xClamped;
      // 5) 收口：到位时对齐目标（消除浮点残差，否则帧循环会为 1e-6 一直转）
      if (motionSettled(m, p)) { m.x = m.target; m.v = 0; m.a = 0; }
      return m;
    }

    /** 是否已到位（位置与速度都足够小）→ 可以停掉帧循环，不空转。 */
    function motionSettled(m, p) {
      return Math.abs(m.target - m.x) < p.epsX && Math.abs(m.v) < p.epsV;
    }

    /**
     * 指针速度的**陈旧衰减**（纯函数）。
     *
     * 为什么还需要它：`vPtr` 只在 `pointermove` 里更新，而**指针停下后不再有事件** ——
     * 它会永久冻结在最后一个速度值上。`vPtr` 现在**不参与运动演化**
     * （本版运动律只看 x 与 v，没有前馈项），但**松手落点外推**仍在用它：
     *
     *     落点 = 松手位置 + vPtr × 0.08s
     *
     * 若 vPtr 陈旧，指针明明已经停住，松手却会按旧速度多推一段（实测残留 vPtr=2
     * 会多推 16% 行程、vPtr=3 多推 24%）—— 4 档模型间距 33%，足以**落错档**。
     *
     * 修法：距上次 pointermove 超过 `staleS` 后按 `tau` 指数衰减到 0。
     *
     * ⚠️ 历史：在更早的"弹簧阻尼 + 前馈"版里，陈旧的 vPtr 危害**大得多** ——
     * 前馈项 `2ζω(vPtr − v)` 会变成一个**恒定的力**，把滑块永久推到鼠标一侧
     * （实测停在右侧 13.33%），而且让到位判定永不成立、帧循环空转烧 CPU
     * （实测 2 万帧仍未收敛）。本版运动律不含前馈项，那一整类问题从机理上消失。
     *
     * @param vPtr    上次算出的指针速度
     * @param sinceS  距上次 pointermove 的秒数
     */
    function decayPointerSpeed(vPtr, sinceS, staleS, tau) {
      if (!(sinceS > staleS)) return vPtr;
      return vPtr * Math.exp(-(sinceS - staleS) / tau);
    }

    /**
     * 松手落点：目标位置 + 指针速度 × 外推时长 → 最近档位。
     * 无门槛 —— 外推量随速度连续趋于 0，慢拖天然不受影响。
     */
    function releaseIndexFor(targetPct, vPtr, count) {
      return indexFromPct(clamp01(targetPct + vPtr * RELEASE_PROJECT_S), count);
    }

    /** rAF 适配：真机走 requestAnimationFrame；测试台/无 rAF 环境降级到 setTimeout。
     *  ⚠️ 降级**必须用裸 setTimeout**：实测测试台的 window 桩里没有 setTimeout
     *  （写 window.setTimeout 会 TypeError）；也不能写裸 requestAnimationFrame
     *  （Node 没有这个全局，直接 ReferenceError 让整包挂掉）。 */
    function scheduleFrame(cb) {
      if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
        return { raf: true, id: window.requestAnimationFrame(cb) };
      }
      return { raf: false, id: setTimeout(function () { cb(nowMs()); }, 16) };
    }
    function cancelFrame(handle) {
      if (!handle) return;
      if (handle.raf) {
        if (typeof window !== "undefined" && typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(handle.id);
        }
      } else {
        clearTimeout(handle.id);
      }
    }
    /** 单调时钟（performance.now 在真机与测试台都可用；退回 Date.now）。 */
    function nowMs() {
      return (typeof performance !== "undefined" && typeof performance.now === "function")
        ? performance.now() : Date.now();
    }

    function errorText(error) {
      if (error === null || error === undefined) return "档位切换失败";
      if (typeof error === "string") return error;
      if (typeof error.message === "string" && error.message.length > 0) return error.message;
      if (typeof error.code === "string" && error.code.length > 0) return error.code;
      return String(error);
    }

    /* ─────────────────── 最高档能量层：参数与强度曲线 ─────────────────── */

    /**
     * 星尘粒子（星星）：**全部由下标算出，不用随机数** —— 每次渲染完全一致、可离线断言。
     *
     * 形态 = 3px 圆点；运动 = 横穿整条轨道（右 → 左），**不消失**、没有上下飘动。
     *
     * 高度与相位**必须用两条互不相关的分配**：
     *   · 相位 = 黄金比低差异序列（任意前缀都铺得开，拖动时逐渐加星也不会挤）；
     *   · 高度 = **随机排列**的等距槽位（哈希排序，确定性），并与相位排名解耦。
     * 早期版本这两者取自同一个数 `frac((i+1)×φ)`，结果"越靠右的星越高"，22 颗排成
     * 一条斜线（用户实测反馈"太规整，再随机一点"；相关系数实测 0.999）。
     * 再挑一个满足最小间隔的盐值：**相位相邻**（会在轨道上一直并排走）的两颗
     * 高度至少差 `MIN_HEIGHT_SLOTS` 槽，避免并成一坨。
     */
    var PARTICLES = (function buildParticles() {
      var count = 22;
      var out = [];
      var i;
      for (i = 0; i < count; i += 1) {
        out.push({ y: 0, phase: (i + 1) * GOLDEN_RATIO % 1 });
      }
      // 相位排名：黄金比序列里排名相邻 = 在轨道上位置相邻
      var byPhase = [];
      for (i = 0; i < count; i += 1) byPhase.push(i);
      byPhase.sort(function (a, b) {
        return out[a].phase - out[b].phase;
      });
      // 高度槽：找一个满足"相位相邻至少差 MIN_HEIGHT_SLOTS 槽"的确定性随机排列
      var slots = null;
      for (var salt = 71; salt < 4000 && slots === null; salt += 1) {
        var candidate = [];
        for (i = 0; i < count; i += 1) candidate.push(i);
        candidate.sort(function (a, b) {
          var ha = starHash01(a, salt);
          var hb = starHash01(b, salt);
          return ha === hb ? a - b : ha - hb;
        });
        var ok = true;
        for (var k = 1; k < count && ok; k += 1) {
          if (Math.abs(candidate[k] - candidate[k - 1]) < MIN_HEIGHT_SLOTS) ok = false;
        }
        if (ok) slots = candidate;
      }
      if (slots === null) {
        // 兜底：步长 5 与 22 互质 → 一定是排列，且相邻槽恒差 5（≥ MIN_HEIGHT_SLOTS）
        slots = [];
        for (i = 0; i < count; i += 1) slots.push(i * 5 % count);
      }
      for (var rank = 0; rank < count; rank += 1) {
        out[byPhase[rank]].y = 8 + (slots[rank] / (count - 1)) * 84;
      }
      return out;
    })();

    /* 颜色常量与 ENERGY_* 都声明在文件上部的「尺寸与速率常量」块里（供 CSS 插值用），
       这里只放纯函数 —— 不要再重复声明，否则会出现"改一处漏一处"的双份真相。 */

    function mixColor(from, to, t) {
      var k = clamp01(t);
      return [
        Math.round(from[0] + (to[0] - from[0]) * k),
        Math.round(from[1] + (to[1] - from[1]) * k),
        Math.round(from[2] + (to[2] - from[2]) * k),
      ];
    }

    function rgbOf(color) {
      return "rgb(" + color[0] + "," + color[1] + "," + color[2] + ")";
    }

    /** 位置 → 填充色（当前点的颜色，也就是渐变右端的颜色）。 */
    function fillColorFor(pct) {
      var t = clamp01(pct);
      if (t <= ENERGY_START) return rgbOf(COLOR_BLUE);
      if (t <= ENERGY_END) return rgbOf(mixColor(COLOR_BLUE, COLOR_VIOLET, (t - ENERGY_START) / (ENERGY_END - ENERGY_START)));
      return rgbOf(mixColor(COLOR_VIOLET, COLOR_DEEP, (t - ENERGY_END) / (1 - ENERGY_END)));
    }

    /**
     * 位置 → 填充层的背景：**左端恒为蓝，右端（旋钮处）是当前位置的颜色**。
     * 于是 high 档自然呈现"左蓝右紫"的渐变，越往右右端越深。
     */
    function fillBackgroundFor(pct) {
      return "linear-gradient(90deg, " + rgbOf(COLOR_BLUE) + ", " + fillColorFor(pct) + ")";
    }

    /**
     * 位置 → **官方那一行数值文字**（"Max"）的颜色。
     *
     * 与能量同源：蓝 → 紫罗兰，越往右越紫（用户要求"Max 的字体颜色能不能改变"）。
     * 刻意**不跟填充末尾的深紫走** —— `COLOR_DEEP` 当文字在深色底上几乎看不见；
     * 文字需要一个亮端，所以终点用 `COLOR_TEXT_VIOLET`。
     *
     * **Off 档返回空串**：不写内联色 = 官方原本的灰（用户要求"off 档两个界面都是灰的"）。
     * 调用方直接 `style.color = valueColorFor(...)`，空串在浏览器里就是"清掉内联色"。
     */
    function valueColorFor(pct, level) {
      if (isOffLevel(level)) return "";
      return rgbOf(mixColor(COLOR_BLUE, COLOR_TEXT_VIOLET, energyFor(pct)));
    }

    /**
     * 是不是"关闭推理"那一档。
     *
     * DeepSeek 的档位表是 id `off` / name `Off`（见 `dsh-llm-deepseek/lib/index.js` 的
     * `REASONING_EFFORTS`），但 id 是 provider 自己的字符串，所以 id 和 name 都认一遍，
     * 并额外接受几个同义写法。认不出就是普通档位（照常着色）。
     */
    function isOffLevel(level) {
      if (!level) return false;
      var candidates = [level.id, level.name];
      for (var i = 0; i < candidates.length; i += 1) {
        if (typeof candidates[i] !== "string") continue;
        var flat = candidates[i].replace(/\s+/g, "").toLowerCase();
        if (flat === "off" || flat === "none" || flat === "关闭" || flat === "无") return true;
      }
      return false;
    }

    /**
     * 位置 → 能量强度 0..1（紫色星云 + 粒子的总强度）。
     * **纯位置驱动，与档位数无关**：第二档以前为 0（保持干净的蓝），之后线性渐入到最高档的 1。
     * 锚点：pct=1/3 → 0；pct=2/3（4 档模型的 high）→ 0.5；pct=1（max）→ 1。
     */
    function energyFor(pct) {
      return clamp01((clamp01(pct) - ENERGY_START) / (1 - ENERGY_START));
    }

    /**
     * 位置 → 粒子速率倍数。
     * 锚点来自实测反馈：**high 档（4 档模型的 2/3 处）= 1×（也就是现在这个速度刚刚好）**，
     * 最高档 = 2×。再往左按同一斜率降速，但设 0.35× 下限，免得左端变成静止。
     */
    function speedFor(pct) {
      // ⚠️ 2026-11-11：下限从 0.35 提到 0.55 ✓ —— 左侧不再"慢得像停住"，最高仍 2× ✓。
      //    （用户反馈"速度偏慢"✓：0.35 时 2s 基准会被拉到 ~5.7s ✗）
      return Math.min(2, Math.max(0.55, 3 * clamp01(pct) - 1));
    }

    /** 位置 → 可见粒子数（"粒子效果逐渐出现、变密集"）。 */
    function particleCountFor(pct) {
      return Math.round(energyFor(pct) * PARTICLES.length);
    }

    /* ── 星空：所有出现粒子的档位都用这一套（统一的动画）────────────────────

       运动模型：外层是一条**整轨宽度**的轨道，自己在做 `translate3d(-100%)` 的连续横穿；
       圆点在最右端出生、向左穿出，残影只在两端淡出（而那两端在可视区外）→ **从不消失**。
       每颗的亮度/大小由确定性伪随机给出（越亮越大，0.5~1），速率随**位置**变化（速度变化保留）。 */

    /** 确定性伪随机 [0,1)：不用 Math.random（可离线断言、重渲染不跳变），但看起来是随机的。 */
    function starHash01(index, salt) {
      var value = (index + 1) * salt * 2654435761 % 4294967296;
      return ((value >>> 8) % 1000) / 1000;
    }

    /** 第 index 颗粒子的亮度/大小系数，落在 [STARFIELD_MIN, 1]（越亮越大）。 */
    function starBrightnessFor(index) {
      return STARFIELD_MIN + (1 - STARFIELD_MIN) * starHash01(index, 61);
    }

    /**
     * 「横穿」动画的**固定时长**（秒）。
     * ⚠️ 2026-11-11 关键结论（用户实测"粒子回退"✗）：
     *   CSS 动画进度 = `(t − delay) / duration` = `t/duration + f` ✓ ——
     *   所以**只要 duration 随位置变**，`t/duration` 这一项就会跳 ✗：
     *     往左拖 → duration 变长 → t/duration 变小 → **粒子往回退** ✗✓
     *   （把 delay 按比例缩放只固定了 `f` ✓，固定不了 `t/duration` ✗。）
     *   → 正确做法：**duration 固定** ✓，速度用 `playbackRate` 缩放 ✓
     *     （playbackRate 是缩放 `t` ✓，不动 delay/duration ✓ → 相位连续 ✓ 绝不回退 ✓）。
     */
    var STARFIELD_DURATION_FIXED = 2;
    function starDurationFor(index, speedFactor) {
      // 各星之间只差 ±8%（错峰，避免整齐划一地一起跑 ✓）
      var spread = 1 - STARFIELD_DURATION_SPREAD + 2 * STARFIELD_DURATION_SPREAD * starHash01(index, 29);
      return STARFIELD_DURATION_FIXED * spread;
    }

    /**
     * 第 index 颗粒子的相位（负延迟，单位 s）。
     *
     * 相位用**黄金比低差异序列**铺开，而且**只跟 index 有关、跟当前显示几颗无关** ——
     * 这一点很关键：如果按 `i / 当前数量` 算，拖动过程中粒子数变化会让每颗已挂载动画的
     * `animation-delay` 被改写，按规范当前进度会按新起始时间重算，整片星空就会抖一下/重排一次。
     * 低差异序列还有个好处：**任意前缀**（前 N 颗）本身就是均匀铺开的。
     */
    function starDelayFor(index, duration) {
      var particle = PARTICLES[index];
      var phase = particle && typeof particle.phase === "number" ? particle.phase : 0;
      var jitter = starHash01(index, 53) * 0.03; // 一点点抖动，避免看起来像整齐的队列
      return -((phase + jitter) % 1) * duration;
    }

    /** 位置 → 可见星星数（"逐渐出现、变密集"）。 */
    function starCountFor(pct) {
      return particleCountFor(pct);
    }

    /**
     * 位置 → **星星层**的不透明度。
     *
     * 星星不能跟着星云一起淡入：星云层的透明度 = 能量强度，high 档只有 0.5，
     * 那么每颗星的实际不透明度会被压到 0.25~0.5，在紫色底上几乎看不见
     * （用户实测反馈："high 档一打开几乎没粒子"）。所以星星层单独给一个下限，
     * 只随能量轻微变化：high 档 0.8、MAX 档 1.0 —— "逐渐出现"交给**粒子数**去表达。
     */
    function starLayerOpacityFor(pct) {
      return 0.6 + 0.4 * energyFor(pct);
    }

    /**
     * 旋钮中心 / 填充终点 / 刻度的水平位置：`半径 + pct × (100% − 直径)`。
     * 这样 pct=0 时圆心正好落在左端圆角内、pct=1 时落在右端圆角内 —— 圆圈永远是完整的圆。
     */
    function knobOffsetOf(pct) {
      var t = Math.round(clamp01(pct) * 10000) / 10000;
      return "calc(" + KNOB_RADIUS + "px + " + t + " * (100% - " + KNOB_RADIUS * 2 + "px))";
    }

    /* ═════════════════ 官方目录访问（每会话一个，永不抛错）═════════════════ */

    /**
     * 每个会话一个访问器。它解决两件真实存在的事：
     *  1. `directoryFor(sessionId)` 在会话作用域/绑定尚未就绪时**按设计抛错**；
     *  2. 目录实例可能被重建（换模型代、连接重置），"抓一次揣着用"会变成永久坏的控件。
     * 所以每次读写都重新解析，解析失败就退避重试；订阅在一次成功解析后建立。
     */
    function createDirectoryAccess(ctx, sessionId, timers) {
      var listeners = new Set();
      var directory = null;
      var unsubscribe = null;
      var last = EMPTY_SNAPSHOT;
      var retryIndex = 0;
      var retryTimer = null;
      var closed = false;
      var lastLoadAt = 0;

      function notify() {
        var current = [];
        listeners.forEach(function (listener) { current.push(listener); });
        for (var i = 0; i < current.length; i += 1) {
          try { current[i](); } catch (error) { /* 单个订阅者抛错不影响其它订阅者 */ }
        }
      }

      function scheduleRetry() {
        if (closed || retryTimer !== null || retryIndex >= RETRY_DELAYS.length) return;
        var delay = RETRY_DELAYS[retryIndex];
        retryIndex += 1;
        retryTimer = timers.set(function () {
          retryTimer = null;
          // 解析成功后要主动通知一次：调用方（uSES）正等着 store 出现。
          if (resolve() !== null) {
            notify();
            return;
          }
          // 还没就绪就继续退避 —— 少了这一句，第一次重试失败后自愈链就永久断掉，
          // 控件会静默失效（这正是要防的那种"一次启动期抖动变成永久坏控件"）。
          scheduleRetry();
        }, delay);
      }

      /** 重新解析一次目录；实例变化时重挂订阅。返回当前目录（可能为 null）。 */
      function resolve() {
        if (closed) return null;
        var fresh = null;
        try {
          fresh = ctx.modelDirectories.directoryFor(sessionId);
        } catch (error) {
          fresh = null;
        }
        if (!fresh || !fresh.store || typeof fresh.store.getSnapshot !== "function") fresh = null;
        if (fresh === directory) return directory;
        if (unsubscribe !== null) {
          try { unsubscribe(); } catch (error) { /* 退订失败不影响新订阅 */ }
          unsubscribe = null;
        }
        directory = fresh;
        if (directory !== null) {
          retryIndex = 0;
          try {
            unsubscribe = typeof directory.store.subscribe === "function" ? directory.store.subscribe(notify) : null;
          } catch (error) {
            unsubscribe = null;
          }
          kickLoad();
        }
        return directory;
      }

      /** 主动拉一次目录（不 load 的话 store 停在 idle，档位列表是空的）。 */
      function kickLoad() {
        if (closed || directory === null || typeof directory.load !== "function") return;
        var now = Date.now();
        if (now - lastLoadAt < 400) return;
        lastLoadAt = now;
        var target = directory;
        try {
          Promise.resolve(target.load()).catch(function () { /* 失败原因由 store 的 error 字段呈现 */ });
        } catch (error) {
          /* load 同步抛：同样交给 store 状态 */
        }
      }

      return {
        getSnapshot: function () {
          if (closed) return EMPTY_SNAPSHOT;
          if (directory === null) {
            resolve();
            if (directory === null) scheduleRetry();
          }
          if (directory !== null) {
            try {
              var value = directory.store.getSnapshot();
              if (value && typeof value === "object") last = value;
            } catch (error) {
              /* 保留上一次快照，绝不把渲染打崩 */
            }
          }
          return last;
        },
        subscribe: function (listener) {
          if (closed) return function () {};
          listeners.add(listener);
          if (directory === null) {
            resolve();
            if (directory === null) scheduleRetry();
          }
          // StrictMode 会订阅/退订各跑一次；退订只清订阅，不永久关闭访问器。
          return function () {
            listeners.delete(listener);
          };
        },
        /** 取当前真正可写的目录（load/select 在调用时重新解析，避免用失效实例）。 */
        directory: function () {
          var fresh = resolve();
          return fresh !== null ? fresh : directory;
        },
        load: kickLoad,
        dispose: function () {
          closed = true;
          listeners.clear();
          if (retryTimer !== null) {
            try { timers.clear(retryTimer); } catch (error) { /* 忽略 */ }
            retryTimer = null;
          }
          if (unsubscribe !== null) {
            try { unsubscribe(); } catch (error) { /* 忽略 */ }
            unsubscribe = null;
          }
          directory = null;
        },
      };
    }

    /* ══════════ 官方菜单那一行的 DOM 桥（只动那一行，fail-open）══════════ */

    function firstSpanText(row) {
      try {
        var spans = row.querySelectorAll("span");
        for (var i = 0; i < spans.length; i += 1) {
          var text = spans[i].textContent;
          if (typeof text === "string" && text.length > 0) return text;
        }
      } catch (error) {
        /* 认不出就算了，调用方会退到结构判定 */
      }
      return "";
    }

    /**
     * 官方那一行右侧的**数值文字**（"Max" / "High"）—— 就是 `.cellValue` 那个 span。
     * 找不到 class 时退到结构：行内最后一个非空文字的 span（数值在标签之后、箭头之前）。
     * 只改它的颜色，文字内容一律不碰。
     */
    function findValueElement(row) {
      if (!row || typeof row.querySelectorAll !== "function") return null;
      try {
        var byClass = row.querySelectorAll("span[class*='cellValue']");
        if (byClass.length > 0) return byClass[byClass.length - 1];
        var spans = row.querySelectorAll("span");
        var found = null;
        for (var i = 0; i < spans.length; i += 1) {
          var text = spans[i].textContent;
          if (typeof text === "string" && text.replace(/\s+/g, "").length > 0) found = spans[i];
        }
        return found;
      } catch (error) {
        return null;
      }
    }

    /**
     * **收起的模型席按钮**（"DeepSeek-V41-Flash  High  ⌄"）里只显示档位名的那一小段文字。
     *
     * 官方渲染它用的是哈希 class（`wq12jW_triggerEffort`，前缀随构建变），靠 class 认迟早会失效，
     * 所以按**文字**认：官方 trigger 里的档位文字就是档位的 `name`，和我们从目录读到的是同一份数据。
     *
     * 传**全部档位名**（而不是只要当前那个）：档位刚切换、官方还没重渲染席按钮时，
     * 文字还是旧档位名 —— 只认当前名字会在那一瞬间"放手"，颜色闪一下。
     * 认不出任何已知档位名就返回 null（fail-open，绝不动别的文字）。
     */
    function findSeatEffort(doc, composer, expectedLabels) {
      if (!doc || !composer || typeof doc.querySelectorAll !== "function") return null;
      var list = typeof expectedLabels === "string" ? [expectedLabels] : expectedLabels;
      if (Object.prototype.toString.call(list) !== "[object Array]") return null;
      var wanted = [];
      for (var n = 0; n < list.length; n += 1) {
        var name = typeof list[n] === "string" ? list[n].replace(/\s+/g, "") : "";
        if (name.length > 0 && wanted.indexOf(name) < 0) wanted.push(name);
      }
      if (wanted.length === 0) return null;
      try {
        var seats = doc.querySelectorAll('button[aria-haspopup="menu"]');
        for (var i = 0; i < seats.length; i += 1) {
          if (!composer.contains(seats[i])) continue;
          var spans = seats[i].querySelectorAll("span");
          for (var j = 0; j < spans.length; j += 1) {
            var text = spans[j].textContent;
            if (typeof text === "string" && wanted.indexOf(text.replace(/\s+/g, "")) >= 0) return spans[j];
          }
        }
      } catch (error) {
        return null;
      }
      return null;
    }

    /**
     * 在自己所属的 composer 里，找到"打开的那颗官方模型席"对应的菜单，再找到推理等级那一行。
     * 全部用官方**语义属性**（aria-haspopup / aria-expanded / aria-controls / role）定位，
     * 不依赖哈希 class —— 官方改样式不会影响这里，改语义才会（那种改动会先在我的测试里炸掉）。
     */
    function findEffortRow(doc, composer) {
      if (!doc || !composer || typeof doc.querySelectorAll !== "function") return null;
      var seats = doc.querySelectorAll('button[aria-haspopup="menu"][aria-expanded="true"]');
      var seat = null;
      for (var i = 0; i < seats.length; i += 1) {
        if (composer.contains(seats[i])) { seat = seats[i]; break; }
      }
      if (seat === null) return null;

      var menuId = typeof seat.getAttribute === "function" ? seat.getAttribute("aria-controls") : null;
      var menu = menuId && typeof doc.getElementById === "function" ? doc.getElementById(menuId) : null;
      if (!menu) return null;

      var items = menu.querySelectorAll('button[role="menuitem"]');
      // Subscription pickers can add speed and verbosity rows. (#26)
      for (var j = 0; j < items.length; j += 1) {
        var label = firstSpanText(items[j]).trim();
        for (var k = 0; k < EFFORT_ROW_LABELS.length; k += 1) {
          if (label === EFFORT_ROW_LABELS[k]) return items[j];
        }
      }
      // Unknown rows must remain untouched (the second row may be Speed). (#26)
      return null;
    }

    /**
     * 监听文档，把滑条容器挂进官方那一行。
     *
     * @param options.doc      宿主 document
     * @param options.win       宿主 window（派发 resize 让官方重测菜单位置）
     * @param options.anchor    () => 本会话在 composer 里的锚点元素（用来判定"哪颗席是我的"）
     * @param options.active    () => boolean，当前是否值得注入（没有档位就不注入，免得白加高）
     * @param options.onChange  (host | null) => void
     */
    function createMenuBridge(options) {
      var doc = options.doc;
      var win = options.win;
      var anchor = options.anchor;
      var active = options.active;
      var onChange = options.onChange;
      if (!doc || typeof doc.createElement !== "function") return null;

      var current = null;
      var seat = null; // 收起态那一行里的档位文字（菜单没打开时也要着色）
      /** 对话栏彩条节点 ✓ + 我们改过的 composer position（退出时还原 ✓） */
      var composerBar = null;
      var composerBarPrevShadow = "";
      var seatColor = ""; // 组件给的当前颜色：重新抓到元素时立刻补上，不必等下一次渲染
      var observer = null;
      var timer = null;
      var disposed = false;
      var seatLabels = options.seatLabels; // () => string[]，全部已知档位名

      /** 本会话的 composer 容器：从锚点往上找官方给 composer 卡片打的标记。 */
      function composerOf() {
        var node = anchor();
        if (!node) return null;
        var el = node;
        while (el && el.nodeType === 1) {
          if (typeof el.getAttribute === "function" && el.getAttribute("data-composer-card") !== null) return el;
          el = el.parentNode;
        }
        return null;
      }

      function detach() {
        if (current === null) return;
        var row = current.row;
        var container = current.container;
        try {
          if (container && container.parentNode) container.parentNode.removeChild(container);
        } catch (error) { /* 行可能已经被官方卸载 */ }
        try {
          var previous = current.previous;
          if (row && row.style) {
            row.style.height = previous.height;
            row.style.flexWrap = previous.flexWrap;
            row.style.paddingTop = previous.paddingTop;
            row.style.paddingBottom = previous.paddingBottom;
            row.style.boxShadow = previous.boxShadow;
          }
          // 数值文字（"Max"）的颜色也是我们改的，退出时一并还原
          if (current.value && current.value.style) current.value.style.color = previous.valueColor;
        } catch (error) { /* 还原失败不影响官方菜单自身 */ }
        current = null;
        onChange(null);
      }

      /** 收起的档位文字：还原本来的颜色并忘掉它。 */
      function releaseSeat() {
        if (seat === null) return;
        try {
          if (seat.el && seat.el.style) seat.el.style.color = seat.previousColor;
        } catch (error) { /* 元素可能已被官方卸载 */ }
        seat = null;
      }

      /**
       * 同步收起态的档位文字。
       * 只在**元素换了**（官方重渲染换了节点）或还没抓到时重新抓 —— 文字变了不换元素，
       * 所以档位切换不会造成"还原→再上色"的闪动。
       */
      function syncSeat() {
        var composer = composerOf();
        if (composer === null || active() !== true) { releaseSeat(); return; }
        if (seat !== null && seat.el && doc.documentElement && doc.documentElement.contains(seat.el)) {
          if (seatColor && seat.el.style) seat.el.style.color = seatColor; // 官方清过内联样式就补回来
          return;
        }
        releaseSeat();
        var wanted = typeof seatLabels === "function" ? seatLabels() : null;
        var el = findSeatEffort(doc, composer, wanted);
        if (el === null || !el.style) return;
        seat = { el: el, previousColor: el.style.color || "" };
        if (seatColor) el.style.color = seatColor;
      }

      function scan() {
        if (disposed) return;
        // ⚠️ #24 原补丁在这里加了个"已挂好就整段跳过"的提前返回 ✗ —— 实测它会**跳过关闭检测**
        //    （`composerOf()` 返回 null 才是"菜单关了"的信号 ✗），导致 10 条还原类断言失败 ✗。
        //    所以只取它的 **rAF 防抖** ✓（真正把 N 次/帧压到 1 次/帧 ✓），不取这个提前返回 ✗。
        // 收起态的档位文字：跟菜单那一行互相独立，任一处失败都不该拖垮另一处
        try { syncSeat(); } catch (error) { /* 忽略 */ }
        try {
          var composer = composerOf();
          if (composer === null || active() !== true) { detach(); return; }

          var row = findEffortRow(doc, composer);
          if (row === null) { detach(); return; }
          // (#26) React 切换子面板时可能复用已连接的行、或移掉我们的容器：
          // 必须同时复核"行是同一行"且"容器还在行里"，否则要重建。
          if (current !== null && current.row === row && row.contains(current.container)) return;
          detach();

          var value = findValueElement(row);
          var previous = {
            // 真实 DOM 里未设置的内联属性读作 ""，这里统一成同样的语义，还原时才不会写回
            // 字面量 "undefined"（那在浏览器里是无效值，会把我们的加高留在原地）。
            height: row.style.height || "",
            flexWrap: row.style.flexWrap || "",
            paddingTop: row.style.paddingTop || "",
            paddingBottom: row.style.paddingBottom || "",
            boxShadow: row.style.boxShadow || "",
            // 数值文字原来的内联颜色（通常没设过，读作 ""）
            valueColor: value && value.style ? value.style.color || "" : "",
          };
          // 「加高那一栏的上下距离」+ 允许折行，让滑条落到第二行并铺满整行宽度。
          row.style.height = "auto";
          row.style.flexWrap = "wrap";
          row.style.paddingTop = ROW_PADDING_BLOCK;
          row.style.paddingBottom = ROW_PADDING_BLOCK;

          var container = doc.createElement("div");
          container.className = "ces-inline";
          container.setAttribute("data-ces-part", "host");
          row.appendChild(container);

          current = { row: row, container: container, value: value, previous: previous };
          onChange(current);

          // (#26) 这里**不要**再派发 `resize` ✗ —— 官方菜单在 resize 上有 dismiss 监听，
          // 派发会让菜单刚打开就关掉（Codex 订阅弹窗尤其明显）。现代宿主用 ResizeObserver 自己重定位。
        } catch (error) {
          try { detach(); } catch (inner) { /* 兜到底 */ }
        }
      }

      function start() {
        scan();
        var MO = win && (win.MutationObserver || (typeof MutationObserver === "function" ? MutationObserver : null));
        if (typeof MO === "function") {
          try {
            // perf (#24)：给 MO 回调加 rAF 防抖 ✓ —— 拖动时每次 React setState 都会触发 MO，
            // 若每次都同步 scan() 就会 querySelectorAll → 强制回流，形成级联布局抖动。
            var scanPending = false;
            observer = new MO(function () {
              if (scanPending) return;
              scanPending = true;
              (typeof win.requestAnimationFrame === "function" ? win.requestAnimationFrame : function (cb) { setTimeout(cb, 16); })(function () {
                scanPending = false;
                if (!disposed) scan();
              });
            });
            observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true });
            return;
          } catch (error) {
            observer = null;
          }
        }
        // 没有 MutationObserver 时退化成低频轮询；反正每轮都很便宜。
        if (win && typeof win.setInterval === "function") timer = win.setInterval(scan, 400);
      }

      return {
        scan: scan,
        start: start,
        /** 组件把当前该用的颜色给进来；桥负责在（重新）抓到元素时立刻应用。 */
        setSeatColor: function (color) {
          seatColor = typeof color === "string" ? color : "";
          if (seat !== null && seat.el && seat.el.style) {
            try { seat.el.style.color = seatColor; } catch (error) { /* 忽略 */ }
          }
        },
        /**
         * 拖动中把「收起态」那行档位文字（模型席上的 "High"）**命令式**改成当前档 ✓
         * （用户 2026-11-17 反馈：菜单里的值文字已实时 ✓，但下面那行只有松手才变 ✗）。
         * 它由宿主渲染、读 store ✗ —— 不写 store 就只能在松手后更新 ✗，所以这里直接改 DOM：
         * 只动那个 `*triggerEffort` 的 span ✓；找不到就什么都不做（fail-open ✓）。
         * 松手提交后宿主重渲染，会自己把真值写回来 ✓（不需要我们还原）。
         */
        setSeatEffort: function (text) {
          if (typeof text !== "string" || text === "") return;
          // ⚠️ 桥里的 `seat.el` **本身就是那个档位文字 span** ✓（见 syncSeat → findSeatEffort），
          //    所以直接写它 ✗ 不要再 querySelector 往下找（会永远找不到 ✗）。
          var el = seat !== null ? seat.el : null;
          if (!el) return;
          if (el.textContent !== text) {
            try { el.textContent = text; } catch (error) { /* 忽略 */ }
          }
        },
        /**
         * 模型按钮「彩环」✓ —— **完全照抄滑条周围那一圈**（用户 2026-11-17 最终规格）：
         *   · 1px 纯色描边：`rgba(168,85,247, 0.16 + 0.34 × energy)` ✓（和官方那一行的紫边公式一致 ✓）
         *   · 外发光：`0 0 energy×16px rgba(168,85,247,.5)` ✓（和滑条轨道的柔光一致 ✓）
         *   → energy 随位置从 0 → 1 ✓，所以**拖动时彩环渐渐显示** ✓；off 档 energy=0 → 完全不显示 ✓。
         * 直接写按钮的 boxShadow ✓（不加节点 ✓、不会被 overflow:hidden 裁 ✓），关闭/卸载时还原 ✓。
         */
        restoreSeatRing: function () {
          if (composerBar === null) return;
          try { composerBar.style.boxShadow = composerBarPrevShadow; } catch (error) { /* 忽略 */ }
          composerBar = null;
          composerBarPrevShadow = "";
        },
        setComposerBar: function (energy) {
          var host = null;
          try {
            // ① 优先：用「收起态档位文字」所在的那个按钮 ✓（syncSeat 已经精确定位 ✓）
            if (seat !== null && seat.el && typeof seat.el.closest === "function") {
              host = seat.el.closest("button");
            }
            // ② 退路：composer 里**文本含已知档位名**的按钮 ✓
            //   ⚠️ 绝不能拿"第一个 aria-haspopup 按钮" ✗ —— 输入栏里还有别的菜单按钮，
            //      会被一起描上紫边（issue #28 实测 ✓）。
            if (!host) {
              var comp = composerOf();
              if (comp && typeof comp.querySelectorAll === "function") {
                var btns = comp.querySelectorAll('button[aria-haspopup="menu"]');
                var wanted = typeof seatLabels === "function" ? seatLabels() : null;
                for (var b = 0; btns && b < btns.length; b += 1) {
                  var txt = btns[b] && typeof btns[b].textContent === "string" ? btns[b].textContent : "";
                  if (!txt) continue;
                  if (Array.isArray(wanted) && wanted.length > 0) {
                    for (var w = 0; w < wanted.length; w += 1) {
                      if (wanted[w] && txt.indexOf(wanted[w]) >= 0) { host = btns[b]; break; }
                    }
                    if (host) break;
                  }
                }
              }
            }
          } catch (error) { host = null; }
          if (host === null || !host.style) return;
          var e = typeof energy === "number" && isFinite(energy) ? Math.max(0, Math.min(1, energy)) : 0;
          // energy=0（off 档 / 开关关掉）→ 不描边 ✓
          if (e <= 0) {
            if (composerBar !== null && composerBar !== host) {
              try { composerBar.style.boxShadow = composerBarPrevShadow; } catch (error) { /* 忽略 */ }
              composerBar = null;
              composerBarPrevShadow = "";
            }
            if (host === composerBar) this.restoreSeatRing();
            return;
          }
          if (composerBar !== host) {
            this.restoreSeatRing();
            composerBar = host;
            composerBarPrevShadow = host.style.boxShadow || "";
          }
          var alpha = (0.16 + 0.34 * e).toFixed(2);
          var glow = Math.round(e * 16);
          var shadow = "inset 0 0 0 1px rgba(168,85,247," + alpha + "), 0 0 " + glow + "px rgba(168,85,247,.5)";
          try { if (host.style.boxShadow !== shadow) host.style.boxShadow = shadow; } catch (error) { /* 忽略 */ }
        },
        dispose: function () {
          disposed = true;
          // 还原模型按钮的 boxShadow ✓
          try { if (composerBar !== null) composerBar.style.boxShadow = composerBarPrevShadow; } catch (error) { /* 忽略 */ }
          composerBar = null;
          composerBarPrevShadow = "";
          if (observer !== null) {
            try { observer.disconnect(); } catch (error) { /* 忽略 */ }
            observer = null;
          }
          if (timer !== null) {
            try { win.clearInterval(timer); } catch (error) { /* 忽略 */ }
            timer = null;
          }
          releaseSeat();
          detach();
        },
        host: function () { return current; },
      };
    }

    /* ════════════════════════════ 组件 ════════════════════════════ */

    /**
     * 单组件设计：锚点 + 桥 + 滑条（portal 进官方那一行）都在同一个函数里，
     * 所有 hook 都在同一个实例上，展开/收起不会改变 hook 顺序。
     */
    function CodexEffortSlider(props) {
      var sessionId = typeof props.sessionId === "string" && props.sessionId.length > 0 ? props.sessionId : null;
      var locked = props.locked === true;
      var ctx = props.__ctx;

      /* ⚠️⚠️ 本插件的三种动画**完全不受系统「减少动态效果」影响**（用户明确要求）。
         所以：reducedMotion 恒为 false —— 作者原本的"减少动态 → jumpTo"分支全部成为死代码；
         动画强度只由设置里的 motion 决定（quick = 简洁 / full = 完整 / fast = 快速·Codex 手感）。 */
      /* ⚠️⚠️ 唯一实例守卫 —— 实测这个插件会被**加载两次**（两份模块、两个滑条组件），
         两份引擎的 draft 会渲染进官方同一行、互相打架 → 视觉上"松手乱跳"，
         而且只在**重启**后出现（热重载时只有一份，所以手感正常）。
         只允许第一份活着的实例渲染；其余返回 null。
         ⚠️ Hooks 顺序：判定只做一次且永不改变（__cesDecided），所以每个实例的 Hook 数量恒定。 */
      var __slotWin = (typeof window !== "undefined") ? window : null;
      if (!__cesDecided && __slotWin) {
        __cesDecided = true;
        if (__slotWin.__cesActiveSliderOwner == null) {
          __slotWin.__cesActiveSliderOwner = __cesOwnerToken;
          __cesIsOwner = true;
        }
      } else if (!__slotWin) {
        __cesDecided = true;
        __cesIsOwner = true;
      }
      if (__cesIsOwner) {
        // 只有 owner 会调用这个 effect（非 owner 在下面直接 return null，不调用任何 Hook）
        React.useEffect(function () {
          return function () {
            if (typeof window !== "undefined" && window.__cesActiveSliderOwner === __cesOwnerToken) {
              window.__cesActiveSliderOwner = null;   // 释放，让后来的一份还能接管
            }
          };
        }, []);
      } else {
        return null;
      }

      /** 本组件实例的编号（诊断）。 */
      var __cesInstanceId = (window.__cesInstanceSeq = (window.__cesInstanceSeq || 0) + 1);
      var reducedMotion = false;
      /** 只用于观感（星尘放缓 / 提示文案 / data-motion），取值来自设置。 */
      var effectiveReducedMotion = motionMode() === "quick";

      var settingsTick = React.useState(0);
      React.useEffect(function () {
        installSettingsUi();
        var bump = function () { settingsTick[1](function (n) { return n + 1; }); };
        if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
          window.addEventListener(settingsEventName(), bump);
        }
        return function () {
          if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
            window.removeEventListener(settingsEventName(), bump);
          }
        };
      }, []);

      /** 拖动安全网用的按键状态（pointerup 只挂在轨道上，轨道外松开时会丢事件）。 */
      var buttonDownRef = React.useRef(false);
      /** 当前渲染下的"已生效档位"百分比（循环闭包要读最新值，不能用闭包变量）。 */
      var effectivePctRef = React.useRef(0);
      /** 吸附完成后为等提交追上而多持有显示的帧数（兜底上限）。 */
      var holdFramesRef = React.useRef(0);
      /** 上一次"已写回宿主"的档位下标：拖动时只在**跨过档位边界**的那一刻写一次。 */
      var lastCommittedIndexRef = React.useRef(-1);
      /** 官方那一行的「值元素」（"Max"/"高"）✓ —— 拖动中命令式改它，避免写 store 引发整树重渲染 ✓ */
      var valueElRef = React.useRef(null);
      /** 松手提交重试的代次：每次按下拖动就 +1，旧重试立即作废（绝不能覆盖新操作）。 */
      var releaseGenRef = React.useRef(0);
      /** 最近一次**有效**档位下标：档位列表暂时为空时的显示兜底（绝不用 0）。 */
      var lastValidIndexRef = React.useRef(0);
      /** 本次渲染解析出的档位列表：`endDrag` 这类"长寿闭包"必须读 ref，不能读闭包变量。 */
      var levelsRef = React.useRef([]);
      /**
       * 最新一版的 `endDrag`。
       * 窗口级 pointerup 安全网只在**挂载时**绑定一次；如果它直接调用闭包里的 `endDrag`，
       * 用的就永远是**首次渲染**的那份闭包 —— 而首渲染时 `levelCount` 还是 0 ✗，
       * 于是每次松手都走 `release-abort` → 不写回 → 显示交还旧档位 = 用户说的"点一下顿一下"。
       * 诊断证据：`{"k":"endDrag-enter","inst":1,…}` 后面紧跟 `release-abort levelCount=0`。
       */
      var endDragRef = React.useRef(null);
      /** 快速动画的"当前停在第几格"（-1 = 还没对齐过）。 */
      var detentIndexRef = React.useRef(-1);
      React.useEffect(function () {
        if (typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;
        var stopDrag = function () {
          buttonDownRef.current = false;
          // ⚠️ 必须调用**最新**的 endDrag：这个监听只绑定一次，闭包里的 endDrag 是首渲染的旧版本。
          if (draggingRef.current && typeof endDragRef.current === "function") endDragRef.current();
        };
        window.addEventListener("pointerup", stopDrag, true);
        window.addEventListener("pointercancel", stopDrag, true);
        return function () {
          window.removeEventListener("pointerup", stopDrag, true);
          window.removeEventListener("pointercancel", stopDrag, true);
        };
      }, []);

      var access = React.useMemo(
        function () {
          if (sessionId === null || !ctx) return null;
          return createDirectoryAccess(ctx, sessionId, {
            set: function (fn, delay) { return setTimeout(fn, delay); },
            clear: function (handle) { clearTimeout(handle); },
          });
        },
        [ctx, sessionId],
      );

      React.useEffect(function () {
        return function () {
          if (access !== null) access.dispose();
        };
      }, [access]);

      var subscribe = React.useCallback(
        function (onChange) { return access === null ? function () {} : access.subscribe(onChange); },
        [access],
      );
      var getSnapshot = React.useCallback(
        function () { return access === null ? EMPTY_SNAPSHOT : access.getSnapshot(); },
        [access],
      );
      var state = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

      var liveLevels = levelsOf(state);
      // 模型身份：缓存的有效性判断（provider + model 变了就不复用缓存）。
      var liveLevelKey = (state && state.current && typeof state.current.provider === "string" && typeof state.current.model === "string")
        ? state.current.provider + "\u0000" + state.current.model
        : null;
      var levels = resolveLevels(liveLevels, liveLevelKey, __levelsCache);
      // 只在"活列表为空、靠缓存兜底"时记一笔（正常渲染不刷屏）
      var levelsCacheUsed = liveLevels.length === 0 && levels.length > 0;
      if (levelsCacheUsed !== __levelsCacheHit) {
        __levelsCacheHit = levelsCacheUsed;
        tracePush({ k: "levels-cache", hit: levelsCacheUsed, n: levels.length, emptyLive: liveLevels.length === 0 });
      }
      var effectiveId = effectiveEffortId(state);
      var committedIndex = indexOfLevel(levels, effectiveId);
      var levelCount = levels.length;

      var draftState = React.useState(null);
      var draft = draftState[0];
      var setDraft = draftState[1];
      var optimisticState = React.useState(null);
      var optimistic = optimisticState[0];
      var setOptimistic = optimisticState[1];
      var errorState = React.useState(null);
      var errorText_ = errorState[0];
      var setError = errorState[1];
      var busyState = React.useState(false);
      var busy = busyState[0];
      var setBusy = busyState[1];
      var hostState = React.useState(null);
      var host = hostState[0];
      var setHost = hostState[1];

      var anchorRef = React.useRef(null);
      var trackRef = React.useRef(null);
      var optimisticIdRef = React.useRef(null);
      /** 拖动的"最新位置"放 ref：React 会把同一 tick 的多次 setState 合并，
       *  松手那一帧若从 state 读位置，可能读到上一次渲染的旧值，从而写错档位。 */
      var draftRef = React.useRef(null);
      var commitRef = React.useRef({ timer: null, inFlight: false, queued: null, safetyTimer: null });
      var draggingRef = React.useRef(false);
      var levelCountRef = React.useRef(0);
      var seatNamesRef = React.useRef([]); // 全部已知档位名（认官方席按钮上的那段文字用）
      var bridgeRef = React.useRef(null);
      levelCountRef.current = levelCount;
      // 每次渲染都把"最新"的档位列表与 endDrag 放进 ref（供窗口安全网等长寿闭包读取）
      levelsRef.current = levels;
      endDragRef.current = endDrag;

      /* 桥：找到官方菜单那一行，把滑条容器挂进去 */
      React.useEffect(function () {
        if (sessionId === null || !ctx) return undefined;
        var bridge = createMenuBridge({
          doc: typeof document === "undefined" ? null : document,
          win: typeof window === "undefined" ? null : window,
          anchor: function () { return anchorRef.current; },
          active: function () { return levelCountRef.current > 0; },
          onChange: function (next) { setHost(next); },
          // 收起态那一行显示的档位名（官方 trigger 里的文字就是它）；给全部名字更抗"官方还没重渲染"
          seatLabels: function () { return seatNamesRef.current; },
        });
        if (bridge === null) return undefined;
        bridgeRef.current = bridge;
        bridge.start();
        return function () {
          bridgeRef.current = null;
          bridge.dispose();
        };
      }, [ctx, sessionId]);

      /**
       * 档位是**后到**的（目录 load 完才有 efforts）。那时 DOM 没有任何变化，
       * MutationObserver 不会响，所以这里在档位数变化时主动重扫一次 ——
       * 少了这一句，"目录晚到"会让滑条永远挂不上去（起步期抖动变永久失效）。
       */
      React.useEffect(function () {
        if (bridgeRef.current !== null) bridgeRef.current.scan();
      }, [levelCount]);

      // 乐观值：提交后先按用户选的那一档显示，直到宿主真实回报（或超时回滚）。
      var optimisticId = optimistic !== null && typeof optimistic.id === "string" ? optimistic.id : null;
      var optimisticIndex = optimisticId === null ? -1 : indexOfLevel(levels, optimisticId);

      // **已生效**的档位（乐观值优先，其次真实值）：收起态那一行显示的是它，不是拖动中的草稿。
      // ⚠️ 兜底**绝不能用 0**：档位列表暂时为空/未就绪时，用"最近一次有效档位"。
      //    用 0 会让显示瞬间跳到最左（实测就是"闪回最左边"那一下）。
      if (committedIndex >= 0) lastValidIndexRef.current = committedIndex;
      // 兜底优先级：①最近一次有效档位（且仍落在当前列表范围内）②当前档位数的正中（issue #6 的约定）。
      // 绝不默认 0（0 = 最左 / off，看起来就是"显示错档位"）。
      var midIndex = Math.max(0, Math.min(Math.max(0, levelCount - 1), Math.floor((levelCount - 1) / 2)));
      var lastIdx = lastValidIndexRef.current;
      var fallbackIndex = (typeof lastIdx === "number" && lastIdx >= 0 && lastIdx < levelCount) ? lastIdx : midIndex;
      var effectiveIndex = committedIndex >= 0 ? committedIndex : fallbackIndex;
      if (optimisticIndex >= 0) effectiveIndex = optimisticIndex;
      var effectivePct = pctFromIndex(effectiveIndex, levelCount);
      effectivePctRef.current = effectivePct;
      var effectiveLevel = levels[effectiveIndex] || null;
      // 席按钮上可能出现的是**任意一个档位名**（档位刚切换时官方还没重渲染）
      var seatNames = [];
      for (var n = 0; n < levels.length; n += 1) {
        if (levels[n] && typeof levels[n].name === "string" && levels[n].name.length > 0) seatNames.push(levels[n].name);
      }
      seatNamesRef.current = seatNames;

      // 显示用的档位：拖动中跟着草稿，否则就是已生效那一档。
      var shownIndex = draft !== null ? draft.index : effectiveIndex;
      var shownPct = draft !== null && typeof draft.pct === "number" ? draft.pct : effectivePct;
      // 诊断：万一出现"松手抽搐"，用它一眼看出哪一帧、哪个值跳了
      // `w` = 轨道实际宽度 ✓（用户反馈"拉动时整个滑条像被拉伸"✗ —— 若 w 在拖动中变化 ✓，
      //        说明官方那一行在重排 ✗（例如右侧数值文字变宽 ✗），这就是"拉伸"的量化证据 ✓）
      var __diagTrackWidth = (function () {
        try {
          var tr = trackRef.current;
          return tr && typeof tr.getBoundingClientRect === "function" ? Math.round(tr.getBoundingClientRect().width) : -1;
        } catch (error) { return -1; }
      })();
      tracePush({ k: "s", inst: __cesInstanceId, t: (typeof performance !== "undefined" ? Math.round(performance.now()) : 0), shown: Math.round(shownPct * 10000) / 10000, eff: Math.round(effectivePct * 10000) / 10000, draft: draft === null ? null : Math.round(draft.pct * 10000) / 10000, w: __diagTrackWidth, mode: motionMode() });
      var shownLevel = levels[shownIndex] || null;

      // 三个由**位置**连续驱动的量：填充色（蓝→紫→深紫）、能量强度（星云+星星渐入）、位置速率。
      var energy = energyFor(shownPct);
      var energyOn = energy > 0;
      var fillBackground = fillBackgroundFor(shownPct);
      var knobOffset = knobOffsetOf(shownPct);

      // perf (#24)：把「紫边」和「数值文字变色」两个高频 effect 合并成一个 layout effect ✓
      //   · useEffect 是**绘制后**执行 → 写 style 会再触发一次回流 ✗
      //   · layout effect 在绘制前同步执行 ✓；合并也少一半 React 提交开销 ✓
      //   ⚠️ 用 `useLayoutEffect || useEffect` 兜底 ✓ —— 测试用的极简 React 没有 useLayoutEffect ✗，
      //      真宿主（React 18/19）一定有 ✓，所以线上只会走 layout effect ✓。
      var useLayoutEffect = React.useLayoutEffect || React.useEffect;
      useLayoutEffect(function () {
        if (host !== null && host.row && host.row.style) {
          host.row.style.boxShadow = energyOn
            ? "inset 0 0 0 1px rgba(168,85,247," + (0.16 + 0.34 * energy).toFixed(2) + ")"
            : "";
        }
        // 数值文字（"Max"）颜色跟着位置走：只改颜色，文字内容一个字都不碰 ✓
        if (host !== null && host.value && host.value.style) {
          host.value.style.color = valueColorFor(shownPct, shownLevel);
        }
        // 记住官方值元素 ✓（拖动中 moveTo 会命令式改它的文字，不写 store ✓）
        valueElRef.current = host !== null && host.value ? host.value : null;
      }, [host, energyOn, energy, shownPct, shownLevel]);

      // **收起态**那一行的档位文字（模型席按钮上的 "High"，菜单没打开时就看得见）也跟着变色。
      // 颜色交给桥保管：官方重渲染换了节点时，桥会在重新抓到的那一刻补上，不必等 React。
      // 注意这里用**已生效**的档位（不是拖动中的草稿）—— 收起态显示的是真实档位。
      React.useEffect(function () {
        if (bridgeRef.current === null) return;
        // 2026-11-17：席上档位的**颜色也跟随拖动** ✓（用户「一起跟吧」）——
        // 原来按已生效档位（避免颜色跳），现在和文字保持一致 ✓。
        bridgeRef.current.setSeatColor(valueColorFor(shownPct, shownLevel));
      }, [levelCount, shownPct, shownLevel]);

      // 对话栏彩条 ✓：开关来自设置（composerBar ✓），颜色跟随当前档位 ✓
      React.useEffect(function () {
        if (bridgeRef.current === null) return;
        var on = readSettings().composerBar !== false;
        // off 档 valueColorFor 返回 ""（官方语义"灰 = 不写色"）→ 彩环也不显示 ✓
        // 彩环强度直接来自 energy ✓（不再看档位色 ✓：和滑条那一圈同一套逻辑 ✓）
        bridgeRef.current.setComposerBar(on ? energyFor(shownPct) : 0);
      }, [shownPct, settingsTick]);

      // 宿主追上乐观值 → 撤掉乐观态（此后以真实目录为准）。
      React.useEffect(function () {
        if (optimisticId !== null && effectiveId === optimisticId) setOptimistic(null);
      }, [effectiveId, optimisticId]);

      // 超时兜底：宿主迟迟不回报就回滚并说明，不继续假装已生效。
      React.useEffect(function () {
        if (optimisticId === null) return undefined;
        var handle = setTimeout(function () {
          if (optimisticIdRef.current === optimisticId) {
            optimisticIdRef.current = null;
            setOptimistic(null);
            setError("档位切换超时，宿主未回报结果（已回滚显示）");
          }
        }, COMMIT_DEADLINE_MS);
        return function () { clearTimeout(handle); };
      }, [optimisticId]);

      // 组件卸载：清掉降频定时器（否则会在卸载后写一次宿主）。
      React.useEffect(function () {
        return function () {
          var pending = commitRef.current;
          if (pending.timer !== null) {
            clearTimeout(pending.timer);
            pending.timer = null;
          }
          pending.queued = null;
        };
      }, []);

      function currentState() {
        return access === null ? EMPTY_SNAPSHOT : access.getSnapshot();
      }

      function flush() {
        var pending = commitRef.current;
        if (pending.timer !== null) {
          clearTimeout(pending.timer);
          pending.timer = null;
        }
        var levelId = pending.queued;
        pending.queued = null;
        if (pending.safetyTimer !== null) { clearTimeout(pending.safetyTimer); pending.safetyTimer = null; }
        tracePush({ k: "flush", id: levelId });
        if (levelId === null || levelId === undefined || access === null) return;

        var snapshot = currentState();
        var current = snapshot && snapshot.current;
        if (!current || typeof current.provider !== "string" || typeof current.model !== "string") {
          setError("模型目录尚未就绪，无法写入档位");
          return;
        }
        // 发送前再判一次：可能宿主已经把这个档位写好了（去重的第二道闸）。
        if (effectiveEffortId(snapshot) === levelId) { tracePush({ k: "flush-skip", id: levelId, why: "dedupe" }); return; }

        var directory = access.directory();
        if (directory === null || typeof directory.select !== "function") {
          setError("模型目录不可用，档位未写入");
          return;
        }

        pending.inFlight = true;
        optimisticIdRef.current = levelId;
        setOptimistic({ id: levelId });
        setError(null);
        setBusy(true);

        var result;
        try {
          result = directory.select({
            provider: current.provider,
            model: current.model,
            reasoningEffort: levelId,
          });
        } catch (error) {
          result = Promise.reject(error);
        }

        Promise.resolve(result).then(
          function (outcome) {
            pending.inFlight = false;
            tracePush({ k: outcome && outcome.ok === false ? "commit-fail" : "commit-ok" });
            if (outcome && outcome.ok === false) {
              optimisticIdRef.current = null;
              setOptimistic(null);
              setError(errorText(outcome.error));
            }
          },
          function (error) {
            pending.inFlight = false;
            optimisticIdRef.current = null;
            setOptimistic(null);
            setError(errorText(error));
          },
        ).then(function () {
          setBusy(false);
          // 在途合并：拖动期间攒下的最新值在这里补发。
          tracePush({ k: "commit-settle", inFlight: pending.inFlight, queued: pending.queued });
          if (pending.queued !== null) flush();
        });
      }

      /** 请求写回某一档：同档位去重 + 在途合并 + 降频；immediate 用于松手/键盘。 */
      function requestCommit(levelId, immediate) {
        if (levelId === null || levelId === undefined) return;
        var pending = commitRef.current;
        var snapshot = currentState();
        if (effectiveEffortId(snapshot) === levelId && pending.queued === null && !pending.inFlight) return;
        pending.queued = levelId;
        tracePush({ k: "req", id: levelId, imm: immediate === true, inFlight: pending.inFlight, queued: pending.queued });
        if (pending.inFlight) {
          // ⚠️ 不能直接 return：那次在途的收尾可能**已经**跑完了（微任务早于本次同步调用），
          //    排队值就会永远躺在 queued 里没人发 —— 实测 eff 长期不更新就是这么来的。
          //    这里加一个**有界轮询**，直到在途结束并把它发出去。
          if (pending.safetyTimer === null) {
            var armSafety = function () {
              pending.safetyTimer = setTimeout(function () {
                pending.safetyTimer = null;
                if (pending.queued === null) return;
                if (pending.inFlight) { armSafety(); return; }
                tracePush({ k: "safety-flush", id: pending.queued });
                flush();
              }, 50);
            };
            armSafety();
          }
          return;
        }
        if (immediate === true) {
          flush();
          return;
        }
        if (pending.timer !== null) return;
        pending.timer = setTimeout(function () {
          pending.timer = null;
          flush();
        }, COMMIT_THROTTLE_MS);
      }

      /*
       * ── 引擎接线 ──
       * 四个入口（按下 / 拖动 / 松手 / 键盘）**只改 m.target 与 m.vPtr**，
       * 绝不写 m.x / m.v / m.a —— 这是整套模型的命门：
       * 一旦谁重置了运动状态，就退化成"取消旧动画播新动画"，割裂感立刻回来。
       */
      var motionRef = React.useRef(null);
      var frameRef = React.useRef(null);
      var lastTsRef = React.useRef(0);
      var lastPtrPctRef = React.useRef(null);
      /**
       * **上次 pointermove 的时刻**。单独用一个 ref，不能复用 lastTsRef ——
       * 后者是"上一帧的时刻"（帧循环每帧都改它），拿它算指针速度会得到错的 dt；
       * 而衰减判定要的正是"距上次真实指针事件过了多久"。
       */
      var lastPointerAtRef = React.useRef(0);
      /** 松手后"决定的档位"：吸附过程中档位标签要冻结在它上面，不能跟着中间位置跳。 */
      var snapIndexRef = React.useRef(null);

      function motionParams() {
        // 只看设置：「quick」= 简洁动画（紧参数）/「full」= 完整动画（他的松参数）
        return motionParamsForMode();
      }

      /** 懒建引擎：以当前显示位置为起点（**不是**从 0 或从档位点）。 */
      function ensureMotion() {
        if (motionRef.current === null) {
          var x0 = (draftRef.current !== null && typeof draftRef.current.pct === "number")
            ? draftRef.current.pct : shownPct;
          motionRef.current = { x: x0, v: 0, a: 0, target: x0, vPtr: 0 };
        }
        return motionRef.current;
      }

      /** 吸附过程中：档位冻结在决定的那个；拖动中：档位跟着位置走。 */
      function draftIndexFor(m) {
        if (draggingRef.current) return indexFromPct(m.x, levelCount);
        return snapIndexRef.current !== null ? snapIndexRef.current : indexFromPct(m.x, levelCount);
      }

      /**
       * 把引擎当前位置交给引擎之外的一切（四层渲染、能量、刻度都读 draft）。
       *
       * ⚠️ **位置没变就不惊动 React**：拖动期间帧循环现在会常驻（见 startFrames 里
       * 那段"为什么必须继续排下一帧"），如果每帧都无条件 setDraft，就变成
       * "指针按住不动也 60 次/秒重渲染整条滑条"（四层 + 22 个星星节点）——
       * 那是拿一种卡顿换另一种卡顿。所以这里先比一下。
       */
      function publishMotion(m) {
        var next = { pct: m.x, index: draftIndexFor(m) };
        var prev = draftRef.current;
        if (prev !== null && prev.pct === next.pct && prev.index === next.index) return;
        draftRef.current = next;
        setDraft(next);
      }

      /**
       * ⚠️ **引擎必须跟随"已生效档位"的变化**（这是一个真实 bug 的修法）。
       *
       * 场景（用户报的"点一下跳到 max"）：
       *   官方模型菜单是 **pane 状态机**（`root` / `model` / `effort`，见
       *   ui-model-selection 的 ModelSelect.tsx）：点进"推理等级"后 `pane='effort'`，
       *   **root 那一整块被替换掉** —— 我们注入的那一行（含滑条）随之不渲染，
       *   用户在那期间**看不到滑条**，也不可能同时拖动。
       *   选完档位回到 root 时，显示的档位已经变了（`effectivePct` 变了）。
       *
       *   而引擎 `x` 只被"滑条自己的操作"更新 —— 它**不知道**官方改了档位。实测：
       *     1) 滑块拖到 max    → 显示 1.0，引擎 x = 1.0
       *     2) 官方菜单选 low  → 显示 1/3（走 effectivePct），**引擎 x 仍是 1.0**
       *     3) 在滑块里点 max  → target=1.0 而 x 已=1.0 → **一帧内 settled**
       *                          → 显示从 1/3 直接跳成 1.0（瞬移，实测跳变 66.67%）
       *   点"显示位置 low"更明显：引擎从错误的 1.0 起点动画，
       *   会**先瞬移回 max 再往下滑**。
       *
       * 修法：**只有在引擎空闲时**（既不在拖动、也不在吸附 → `draftRef.current === null`）
       * 才把引擎对齐到 `effectivePct`。这样：
       *   · 官方改档（引擎空闲）→ 对齐到新档位 → 不再瞬移
       *   · 用户拖动/吸附中 → `draftRef.current !== null` → **不碰引擎**（用户操作优先）
       *
       * ⚠️ 绝不能把这个对齐放进 `ensureMotion()`：`endDrag()` 里也调用 `ensureMotion()`，
       * 而"快速按下即松手"时 `draftRef.current` 还是 null，那时对齐会把
       * `m.target` 改写成当前档位 → 松手算出的落点变成"原地不动" → **写回丢失**
       * （实测：60 次拖动的写回从 ≥1 次变成 0 次）。对齐必须只在"档位真的变了"时发生。
       */
      React.useEffect(function () {
        var m = motionRef.current;
        if (m === null) return;
        if (draftRef.current !== null) return;   // 拖动/吸附中：用户优先
        m.x = effectivePct;
        m.v = 0;
        m.a = 0;
        m.target = effectivePct;
        m.vPtr = 0;
      }, [effectivePct]);

      /**
       * 启动帧循环（幂等：已在跑就直接返回）。
       * dt 用**真实帧间隔**并夹到 MAX_FRAME_DT，避免切标签回来时一帧跳一大段。
       */
      function startFrames() {
        if (frameRef.current !== null) return;
        lastTsRef.current = nowMs();
        var step = function (ts) {
          frameRef.current = null;   // 诊断：能走到这里通常是卸载/重挂载
          var m = motionRef.current;
          if (m === null) return;
          var p = motionParams();
          var dt = Math.min(MAX_FRAME_DT, Math.max(0.001, (ts - lastTsRef.current) / 1000));
          lastTsRef.current = ts;
          // ⚠️ 每帧先让**陈旧的指针速度**衰减（见 decayPointerSpeed 的注释）：
          // 指针停下后不再有 pointermove，vPtr 若不衰减就会冻结成一个恒定的力，
          // 而且让下面的到位判定永远不成立（循环空转）。
          // 注意这里用**距上次 pointermove 的实际时长**（不是帧间隔 dt）——
          // dt 每帧都被重置成 ~16ms，永远跨不过 33ms 的保鲜期，等于没衰减。
          var sincePointer = (ts - lastPointerAtRef.current) / 1000;
          m.vPtr = decayPointerSpeed(m.vPtr, sincePointer, POINTER_STALE_S, POINTER_SPEED_TAU);
          motionStep(m, dt, p);
          if (motionSettled(m, p)) {
            // 到位：精确落到目标（消除浮点残差）
            m.x = m.target;
            m.v = 0;
            m.a = 0;
            if (draggingRef.current) {
              // ⚠️ 拖动中"到位"只意味着**追上了指针**，不是结束：
              // 手指还在按着，位置必须停在指针处，**不能**清掉 draft
              // （清了就会回落到已生效档位，滑块"自己跳回去"）。
              //
              // ⚠️⚠️ 而且**必须继续排下一帧**，不能在这里 return！
              // 早先在这里 return（想省掉空转），造成"拖动时的瞬间卡顿"：
              //   · 指针移动慢/短暂停顿时，滑块很容易追平 → 循环停
              //   · 下一个 pointermove 再 startFrames() → 那里会重置
              //     `lastTsRef.current = nowMs()`，于是**重启后的第一帧
              //     dt ≈ 0**（被夹到 1ms 下限）→ 那一帧位移为 0
              //   · 实测：指针只挪 0.5% 后循环 7 帧就停；重启第 1 帧位移
              //     0.0000%、第 2 帧才 0.2100% —— 视觉上就是"卡一下再动"
              //   · 快速拖动时滑块一直在追、循环不停，所以**偏偏慢拖才卡**
              // 代价：拖动期间即使指针完全不动也保持 ~0.03ms/帧 的空转，
              //       相对 16.7ms 的帧预算可以忽略。
              publishMotion(m);
              frameRef.current = scheduleFrame(step);
              return;
            }
            // 吸附完成：**只有提交回写真正追上了**，才把控制权交回 effectivePct。
            // ⚠️ 无条件交还时，提交还在路上 → 显示瞬间跳回【旧档位】= 抽搐。
            //    预览页没有这套回写管道，所以它从不跳 —— 这里对齐预览页的效果。
            if (Math.abs(effectivePctRef.current - m.target) > 0.001 && holdFramesRef.current < 45) {
              holdFramesRef.current += 1;   // 仅统计用
              draftRef.current = { pct: m.target, index: snapIndexRef.current };
              publishMotion(m);
              frameRef.current = scheduleFrame(step);
              return;   // 继续持有显示，等提交追上（~0.75s 兜底）
            }
            holdFramesRef.current = 0;
            tracePush({ k: "settle-clear", inst: __cesInstanceId, dragging: draggingRef.current, mX: Math.round(m.x * 10000) / 10000, mTarget: Math.round(m.target * 10000) / 10000 });
            draftRef.current = null;
            snapIndexRef.current = null;
            setDraft(null);
            return; // 停循环，不空转（此时确实没事可做了）
          }
          publishMotion(m);
          frameRef.current = scheduleFrame(step);
        };
        frameRef.current = scheduleFrame(step);
      }

      /** 立即到位（「减少动态效果」下的按下 / 松手 / 键盘：不做补间）。 */
      function jumpTo(targetPct) {
        var m = ensureMotion();
        m.target = targetPct;
        m.x = targetPct;
        m.v = 0;
        m.a = 0;
        m.vPtr = 0;
      }

      function pctAt(clientX) {
        var track = trackRef.current;
        if (!track || typeof track.getBoundingClientRect !== "function") return null;
        var rect = track.getBoundingClientRect();
        // 与视觉几何一致：指针落点映射到"旋钮圆心能到的那一段"，所以拖到最左/最右必定命中端点档位。
        var usable = rect.width - KNOB_RADIUS * 2;
        if (!(usable > 0)) return null;
        return clamp01((clientX - rect.left - KNOB_RADIUS) / usable);
      }

      /** 吞掉事件：滑条在官方的 <button> 里，不能让拖动触发那一行的 onClick（会跳进等级列表）。 */
      function swallow(event) {
        if (event && typeof event.stopPropagation === "function") event.stopPropagation();
      }

      /** 拖动落点：只改 target（**不碰 x/v/a**），并按指针速度更新前馈。 */
      function moveTo(clientX) {
        if (levelCount === 0) return;
        var pct = pctAt(clientX);
        if (pct === null) return;
        var m = ensureMotion();
        // 指针速度（EMA 平滑防抖）：用于前馈 + 松手外推。
        // ⚠️ 时间基准必须用**上次 pointermove 的时刻**（lastPointerAtRef），
        // 不能用 lastTsRef —— 后者是帧循环的帧时刻，两次 pointermove 之间可能夹着
        // 若干帧，拿它算 dt 会把速度算错（实测偏低，导致前馈失效）。
        var now = nowMs();
        var dtPtr = (now - lastPointerAtRef.current) / 1000;
        if (lastPtrPctRef.current !== null && dtPtr > 0.001) {
          var raw = (pct - lastPtrPctRef.current) / dtPtr;
          m.vPtr = m.vPtr * (1 - POINTER_SPEED_EMA) + clampAbs(raw, MOTION.vmax) * POINTER_SPEED_EMA;
        }
        lastPtrPctRef.current = pct;
        lastPointerAtRef.current = now; // ← 记录真实事件时刻（衰减判定也用它）
        // 三种模式的分岔点：只有「快速动画」是**不跟手**的（复刻 Codex，实测如此）。
        var fastMode = motionMode() === "fast";
        if (fastMode) {
          // 不跟手：目标永远是"档位格"，指针只在**越过判定线**时才把档位推进一格
          // （前进 1/3、后退 2/3，滞回；见 detentTargetIndex）。
          // 于是观感 = 旋钮停在格子上，一格一格跳，与 Codex 录屏一致。
          var pos = pct * Math.max(1, levelCount - 1);
          var curDetent = detentIndexRef.current;
          if (!(curDetent >= 0)) curDetent = indexFromPct(m.target, levelCount);
          curDetent = detentTargetIndex(pos, curDetent, levelCount, DETENT_THIRD);
          detentIndexRef.current = curDetent;
          m.target = pctFromIndex(curDetent, levelCount);
        } else {
          m.target = pct; // ← 唯一被改的东西
        }
        // ⚠️⚠️ 拖动期间**不写回宿主**（2026-11-17 恢复本意 ✓）：
        //   每次跨档 `directory.select()` 都会更新**全局 store** → **整个 DSH UI 重渲染** ✗
        //   （包括"启用智能体团队协作"开关 ✓）→ 卡顿 + 闪烁，用户形容"像刷新桌面" ✓。
        //   这里改成**命令式改官方那个值元素**（"Max"/"高"）✓ —— 本地实时 ✓、零 store 写入 ✓，
        //   真正的提交只在**松手**时发生一次 ✓（见 endDrag）。
        if (levelCount > 0) {
          var nowIndex = fastMode ? detentIndexRef.current : indexFromPct(pct, levelCount);
          if (nowIndex >= 0 && nowIndex !== lastCommittedIndexRef.current) {
            lastCommittedIndexRef.current = nowIndex;
            var levelName = levels[nowIndex] ? levels[nowIndex].name : "";
            var valueEl = valueElRef.current;
            if (valueEl && levelName && valueEl.textContent !== levelName) valueEl.textContent = levelName;
            // 「收起态」那一行（模型席上的 "High"）也同步 ✓ —— 同样是命令式、不写 store ✓
            if (levelName && bridgeRef.current !== null && typeof bridgeRef.current.setSeatEffort === "function") {
              try { bridgeRef.current.setSeatEffort(levelName); } catch (error) { /* 忽略 */ }
            }
            // 席上那行的**颜色**也一起跟 ✓（用户 2026-11-17：「一起跟吧」）
            if (bridgeRef.current !== null && typeof bridgeRef.current.setSeatColor === "function" && levels[nowIndex]) {
              try { bridgeRef.current.setSeatColor(valueColorFor(pct, levels[nowIndex])); } catch (error) { /* 忽略 */ }
            }
            // 模型按钮彩环的颜色也跟着档位走 ✓（拖动中不重渲染，effect 不会跑 → 这里补一次 ✓）
            if (bridgeRef.current !== null && typeof bridgeRef.current.setComposerBar === "function" && levels[nowIndex]) {
              try {
                var barOn = readSettings().composerBar !== false;
                if (barOn) bridgeRef.current.setComposerBar(energyFor(pct));
              } catch (error) { /* 忽略 */ }
            }
          }
        }
        // ⚠️⚠️ 拖动期间**不写回宿主** —— 逐帧诊断得出的结论，也是唯一能根治"松手抽搐"的做法：
        //   · 拖动期写回会让「已生效档位」在拖动过程中不停变化，而引擎位置是**连续滞后**的，
        //     两者必然不同步；松手把显示交还给 effectivePct 时就会看到一次跳变（实测 10.6% / 66%）。
        //   · 参考实现（Bai-2008 的 1.3.10）把"连续拖动期间写回宿主"降到 **0 次**，原因相同。
        //   · 视觉不依赖写回：拖动中显示的是 draft（引擎位置），"会落到哪一档"由本地纯函数算。
        //   · 写回只发生在真正确定意图的时刻：**松手（endDrag）**、键盘、点击档位。
        // （原实现是 `requestCommit(levels[indexFromPct(pct, levelCount)].id, false)`，
        //   即"每秒约 8 次打宿主"——正是上述不同步的来源。要恢复旧行为把那行加回来即可。）
        if (reducedMotion) {
          // 减少动态：直接到位（仍不发散跳变，因为位置就是目标）
          jumpTo(m.target);
          draftRef.current = { pct: m.target, index: indexFromPct(m.target, levelCount) };
          setDraft(draftRef.current);
          return;
        }
        startFrames();
      }

      function endDrag() {
        tracePush({ k: "endDrag-enter", inst: __cesInstanceId, dragging: draggingRef.current, buttonDown: buttonDownRef.current });
        if (!draggingRef.current) return;
        draggingRef.current = false;
        var m = ensureMotion();
        // ⚠️ 这里**必须**读 ref，不能读闭包变量：
        //    窗口级 pointerup 安全网是"挂载时绑定一次"的长寿闭包，直接读闭包里的
        //    levelCount/levels 会永远停在**首次渲染**（那时 levelCount 还是 0）✗ → 每次松手都
        //    release-abort → 不写回 → 显示交还旧档位 = "点一下顿一下"。
        var levelCountNow = levelCountRef.current;
        var levelsNow = levelsRef.current;
        // 档位列表真的为空（从未就绪）时仍然不能落点：indexFromPct(pct, 0) 恒返回 0。
        if (!(levelCountNow > 0) || !levelsNow || levelsNow.length < levelCountNow) {
          tracePush({ k: "release-abort", why: "levelCount=0", mTarget: Math.round(m.target * 10000) / 10000 });
          return;
        }
        tracePush({ k: "pre-release", mTarget: Math.round(m.target * 10000) / 10000, mX: Math.round(m.x * 10000) / 10000, vPtr: Math.round(m.vPtr * 1000) / 1000, levelCount: levelCountNow, projS: (typeof RELEASE_PROJECT_S === "undefined" ? "undef" : RELEASE_PROJECT_S), idxNow: indexFromPct(m.target, levelCountNow) });
        // 落点决策**与动画无关**：一律按指针速度外推。
        // （曾经让 reduced 分支跳过外推 —— 那是错的：无障碍设置只该改"怎么动"，
        //   不该改"落在哪一档"，否则同一个拖动在两种设置下结果不同。）
        var idx;
        if (motionMode() === "fast") {
          // 快速动画：拖动中目标已经推到格子上，松手不再外推、也不再补一段吸附（与 Codex 一致）。
          idx = detentIndexRef.current >= 0 ? detentIndexRef.current : indexFromPct(m.target, levelCountNow);
          idx = Math.max(0, Math.min(levelCountNow - 1, idx));
          m.vPtr = 0;
          m.target = pctFromIndex(idx, levelCountNow);
        } else {
          idx = releaseIndexFor(m.target, m.vPtr, levelCountNow);
          m.vPtr = 0;
          if (reducedMotion) {
            jumpTo(pctFromIndex(idx, levelCountNow));
          } else {
            // 松手：目标改为档位点，但运动状态（速度）**继承**下来 ——
            // 这样从拖到吸也是连续的，不会重播一段吸附动画。
            m.target = pctFromIndex(idx, levelCountNow);
          }
        }
        snapIndexRef.current = idx;
        // 写回与视觉无关（档位已由指针决定），所以**松手瞬间就发**。
        if (idx >= 0 && idx < levelCountNow) requestCommit(levelsNow[idx].id, true);
        tracePush({ k: "release", idx: idx, x: Math.round(m.x * 10000) / 10000, target: Math.round(m.target * 10000) / 10000, eff: Math.round(effectivePctRef.current * 10000) / 10000, showIdx: snapIndexRef.current });
        if (reducedMotion) {
          draftRef.current = null;
          snapIndexRef.current = null;
          setDraft(null);
          return;
        }
        publishMotion(m);
        startFrames();
      }

      function onTrackPointerDown(event) {
        if (locked || levelCount === 0) return;
        swallow(event);
        draggingRef.current = true;
        buttonDownRef.current = true;
        // 起手时对齐"已写回档位"，避免刚按下就写一次无意义的档位
        lastCommittedIndexRef.current = -1;
        // 快速动画：按下即把"当前格"对齐到指针所在格（点击远处 = 直接跳到那一档）。
        detentIndexRef.current = -1;
        if (motionMode() === "fast") {
          var p0 = pctAt(event.clientX);
          if (p0 !== null && levelCount > 0) detentIndexRef.current = indexFromPct(p0, levelCount);
        }
        holdFramesRef.current = 0;
        releaseGenRef.current += 1;   // 新操作开始：上一次松手的提交重试立即作废
        snapIndexRef.current = null;
        try {
          if (event.currentTarget && typeof event.currentTarget.setPointerCapture === "function" && event.pointerId !== undefined) {
            event.currentTarget.setPointerCapture(event.pointerId);
          }
        } catch (error) { /* 指针捕获失败不影响拖动 */ }
        // 按下 = **召唤**：目标改成指针位置，但 x/v/a 全部保留（不是"抓住滑块"，没有抓取偏移）。
        lastPtrPctRef.current = null;
        moveTo(event.clientX);
      }

      function onTrackPointerMove(event) {
        if (!draggingRef.current) return;
        // 没按着键 ⇒ 不是拖动（松手瞬间的合并事件 / pointerup 丢失的残留状态）。
        // 只忽略、不结束：在这里 endDrag() 会导致"先往左再回正"那种抽搐。
        if (event && event.buttons === 0 && buttonDownRef.current !== true) return;
        swallow(event);
        moveTo(event.clientX);
      }

      function onKeyDown(event) {
        if (locked || levelCount === 0) return;
        var key = event.key;
        var index = draftRef.current !== null ? draftRef.current.index : shownIndex;
        var next = null;
        if (key === "ArrowLeft" || key === "ArrowDown") next = Math.max(0, index - 1);
        else if (key === "ArrowRight" || key === "ArrowUp") next = Math.min(levelCount - 1, index + 1);
        else if (key === "Home") next = 0;
        else if (key === "End") next = levelCount - 1;
        else return; // Escape / Enter / Tab 交给官方菜单自己处理
        swallow(event);
        if (typeof event.preventDefault === "function") event.preventDefault();
        // 键盘改档：同样**只改目标**，运动状态延续（不瞬移）。
        var m = ensureMotion();
        var targetPct = pctFromIndex(next, levelCount);
        if (reducedMotion) {
          jumpTo(targetPct);
          snapIndexRef.current = null;
          draftRef.current = null;
          setDraft(null);
        } else {
          snapIndexRef.current = next;
          m.target = targetPct;
          m.vPtr = 0;
          publishMotion(m);
          startFrames();
        }
        requestCommit(levels[next].id, true);
      }

      // 卸载时必须停掉帧循环，否则组件销毁后还会 setDraft 到已卸载的组件
      // （官方菜单反复开关时就会发生）。
      React.useEffect(function () {
        return function () {
          cancelFrame(frameRef.current);
          frameRef.current = null;
        };
      }, []);

      var trackTitle = "推理等级" + (shownLevel !== null ? "：" + shownLevel.name : "");
      // ⚠️ 不要再追加"（简洁动画：粒子已放缓）"✗ —— 1.1.6 起粒子时长固定 ✓，两档的粒子速度**完全一样** ✓，
      //    加这句就是误导 ✓（用户 2026-11-16 指出 ✓）。

      var tickNodes = [];
      for (var t = 0; t < levelCount; t += 1) {
        tickNodes.push(React.createElement("span", {
          key: "tick-" + levels[t].id,
          className: "ces-tick",
          "data-ces-part": "tick",
          "data-on": t <= shownIndex ? "1" : "0",
          style: { left: knobOffsetOf(pctFromIndex(t, levelCount)) },
        }));
      }

      // ════════ 星空（2026-11-11 用户规格 ✓）════════
      // 1) **22 颗全部预渲染** ✓（不再按档位增减节点 ✗ → 不会因为插入/移除而"跳"✓）
      // 2) 基准 = **第二档** ✓：`starProgress = 0`（第二档）… 1（最右）✓
      //    → 第二档 **0 颗可见** ✓；第三档开始"慢慢出现" ✓
      // 3) **可见度**：每颗有自己的显现阈值（`threshold = i/21` ✓）→
      //    越往右，前面的"逐渐明显"✓（亮度 `glow` 上升 ✓）、后面的"逐渐显现"✓（opacity 淡入 ✓）
      // 4) **速度**：沿用 1.1.4 的 `speedFor(位置)` ✓ —— 因为 `starDelayFor(i,d) = -f_i × d`
      //    （延迟与时长**成比例** ✓），所以改速度时相位比例不变 ✓ → **不会倒退** ✓
      var STAR_TOTAL = PARTICLES.length;
      var starAnchor = levelCount > 1 ? pctFromIndex(1, levelCount) : 0;
      var starSpan = 1 - starAnchor;
      var starProgress = starSpan > 1e-6 ? clamp01((shownPct - starAnchor) / starSpan) : clamp01(shownPct);
      var positionSpeed = speedFor(shownPct);
      var starLayerOpacity = starLayerOpacityFor(shownPct);
      var starGlow = 0.45 + 0.55 * starProgress;   // 「逐渐明显」：已出现的越往右越亮 ✓
      var particleNodes = [];
      for (var s = 0; s < STAR_TOTAL; s += 1) {
        // 显现阈值：第 0 颗最先出现 ✓，最后一颗要拉到最后才完全显现 ✓
        var threshold = s / STAR_TOTAL;   // 最后一颗 = 21/22 ✓，最右时仍有 20% 显现 ✓（不会被卡在 0 ✗）
        var reveal = clamp01((starProgress - threshold) / 0.22);   // 0.22 = 过渡窗宽 ✓
        var starDuration = starDurationFor(s, positionSpeed);
        var starBrightness = starBrightnessFor(s) * starGlow;
        particleNodes.push(React.createElement(
          "span",
          {
            key: "star-" + s,
            className: "ces-star",
            "data-ces-part": "star",
            style: {
              top: PARTICLES[s].y + "%",
              // 速度：改时长 ✓，延迟按同一比例缩放 ✓（相位守恒 ✓，不倒退 ✓）
              animationDuration: starDuration.toFixed(3) + "s",
              animationDelay: starDelayFor(s, starDuration).toFixed(3) + "s",
            },
          },
          React.createElement("span", {
            className: "ces-star__dot",
            "data-ces-part": "particle",
            "data-brightness": starBrightness.toFixed(3),
            style: {
              // 「逐渐明显」(glow ✓) + 「逐渐显现」(opacity ✓)
              "--ces-b": starBrightness.toFixed(3),
              opacity: reveal.toFixed(3),
            },
          }),
        ));
      }

      /**
       * 「越往右越快」：用 **playbackRate** 缩放播放速度 ✓ —— 不动 duration/delay ✗，
       * 所以相位连续 ✓、绝不回退 ✓（见 starDurationFor 上方的推导 ✓）。
       *
       * ⚠️⚠️ 缓存必须**逐个校验元素身份** ✗ 不能只看数量：
       *   菜单关掉再打开时，React 会把 portal 里那 22 颗星**整个换新节点** ✓，
       *   数量仍是 22 → 旧实现（`cache.length !== nodes.length`）判不出变化 ✗
       *   → 之后每帧写 playbackRate 全打在**已销毁的动画**上 ✗
       *   → 表现就是"**有时候粒子速度不变**，有时候正常" ✓（用户 2026-11-17 反馈）。
       *   所以缓存每一项都记 `{ el, anims }` ✓，发现节点换了就整体重建 ✓。
       */
      var starRateCacheRef = React.useRef(null);
      React.useEffect(function () {
        var rate = speedFor(shownPct);
        // 组件里没有 doc 变量 ✓ —— 用轨道节点的 ownerDocument ✓（回退到全局 document ✓）
        var track = trackRef.current;
        var dom = (track && track.ownerDocument) || (typeof document !== "undefined" ? document : null);
        if (!dom) return;
        var nodes = dom.querySelectorAll(".ces-inline .ces-star");
        if (!nodes || nodes.length === 0) return;
        var cache = starRateCacheRef.current;
        var stale = !cache || cache.length !== nodes.length;
        if (!stale) {
          for (var c = 0; c < cache.length; c += 1) {
            var entry = cache[c];
            if (!entry || entry.el !== nodes[c]) { stale = true; break; }
            if (typeof entry.el.isConnected === "boolean" && entry.el.isConnected === false) { stale = true; break; }
            // 新节点刚挂上时 getAnimations() 可能还是空 ✓ → 下帧自愈重建 ✓（否则永远停在 1× ✓）
            if (!entry.anims) { stale = true; break; }
          }
        }
        if (stale) {
          cache = [];
          for (var n = 0; n < nodes.length; n += 1) {
            var el = nodes[n];
            var list = el && typeof el.getAnimations === "function" ? el.getAnimations() : [];
            cache.push({ el: el, anims: list.length > 0 ? list : null });
          }
          starRateCacheRef.current = cache;
        }
        for (var i = 0; i < cache.length; i += 1) {
          var anims = cache[i] ? cache[i].anims : null;
          if (!anims) continue;
          for (var a = 0; a < anims.length; a += 1) {
            try { anims[a].playbackRate = rate; } catch (error) { /* 动画可能已取消 */ }
          }
        }
      }, [shownPct, host]);   // ⚠️ 必须带 host ✓ —— 菜单重开时节点换新但 shownPct 不变 ✗

      var ui = null;
      if (host !== null && host.container && levelCount > 0) {
        ui = ReactDOM.createPortal(
          React.createElement(
            "div",
            {
              className: "ces-inline",
              "data-ces-part": "root",
              "data-energy": energyOn ? "1" : "0",
              "data-motion": effectiveReducedMotion ? "concise" : "full",
              "data-reached-ticks": (cacheGet() || readSettings()).reachedTicks,
              "data-busy": busy ? "1" : "0",
              style: { "--ces-energy": String(energy) },
            },
            React.createElement(
              "div",
              {
                ref: trackRef,
                className: "ces-track",
                "data-ces-part": "track",
                role: "slider",
                tabIndex: locked ? -1 : 0,
                "aria-label": "推理等级",
                "aria-valuemin": 0,
                "aria-valuemax": Math.max(0, levelCount - 1),
                "aria-valuenow": shownIndex,
                "aria-valuetext": shownLevel !== null ? shownLevel.name : "",
                "aria-disabled": locked ? "true" : undefined,
                title: trackTitle,
                onPointerDown: onTrackPointerDown,
                onPointerMove: onTrackPointerMove,
                onPointerUp: endDrag,
                onPointerCancel: endDrag,
                onKeyDown: onKeyDown,
                onClick: swallow,
              },
              React.createElement("div", {
                className: "ces-fill",
                "data-ces-part": "fill",
                // 填充宽度 = 到旋钮圆心为止（不是整条轨道）；背景是"左蓝 → 当前位置颜色"的渐变。
                style: { width: knobOffset, background: fillBackground },
              }),
              // 能力层（星云 + 扫光）：透明度 = 能量强度，负责"通电"的渐入。
              React.createElement(
                "div",
                { className: "ces-energy", "data-ces-part": "energy", style: { width: knobOffset } },
                React.createElement("div", { className: "ces-energy__sweep", "data-ces-part": "sweep" }),
              ),
              // 星星单独一层：不跟星云淡入（否则 high 档星星被星云的 0.5 透明度压得看不见）。
              React.createElement(
                "div",
                {
                  className: "ces-stars",
                  "data-ces-part": "stars",
                  style: { width: knobOffset, opacity: starLayerOpacity.toFixed(3) },
                },
                particleNodes,
              ),
              tickNodes,
              React.createElement("div", {
                className: "ces-knob",
                "data-ces-part": "knob",
                style: { left: knobOffset },
              }),
            ),
            errorText_ !== null
              ? React.createElement("div", { className: "ces-error", "data-ces-part": "error", role: "status" }, errorText_)
              : null,
          ),
          host.container,
        );
      }

      // 锚点：不可见、不占位，只用来(1)拿住插槽给的 sessionId 上下文 (2)反查自己的 composer。
      return React.createElement("span", {
        ref: anchorRef,
        hidden: true,
        "data-ces-part": "anchor",
        "aria-hidden": "true",
      }, ui);
    }

    /* ════════════════════════════ 插件接线 ════════════════════════════ */

    /**
     * 三个服务都是官方客户端插件已经在用的（slots 不必说；sessions 与 modelDirectories
     * 是 client-ui-model-selection / client-ui-workspace 的既有注入面）。
     * 这里刻意**不**注入 locale / theme：多声明一个可能不存在的服务会让 fiber 停在
     * PENDING，代价远大于省下两行文案。
     *
     * ⚠️ 补充 `remote` / `remote.session`（参考实现的事故 #2）：
     *    接管官方那一席之后，本插件成了 `directoryFor()` 的**唯一调用方** —— Cordis 的服务访问
     *    跟着**调用方 ctx** 走，少声明这两个服务时，目录解析会在"会话作用域/绑定尚未就绪"时长期
     *    失败 → `modelDirectories.directoryFor(sessionId)` 拿不到目录 → **档位列表为空**
     *    （实测 `levelCount = 0`）→ 于是：拖动不开始 / 落点算成第 0 档 / 松手写回被放弃
     *    → 显示交还时跳一大截（用户看到的"松手抽搐 / 乱跳"就是这个）。
     *    诊断证据：`{"k":"release-abort","why":"levelCount=0"}` 出现 4 次。
     */
    var inject = ["slots", "sessions", "modelDirectories", "remote", "remote.session"];

    function apply(ctx) {
      installStyles();
      try {
        ctx.slots.inject(SLOT_NAME, function () {
          return ctx.slots.register(
            {
              name: SLOT_NAME,
              id: ENTRY_ID,
              order: ENTRY_ORDER,
              label: function () { return "Reasoning effort"; },
              // 会话 id 的第二条来路（标准 props 一般已经带了；两条都走 props.sessionId）。
              inject: function (sessionId) { return { sessionId: sessionId }; },
            },
            function SlotComponent(props) {
              return React.createElement(CodexEffortSlider, Object.assign({}, props, { __ctx: ctx }));
            },
          );
        });
      } catch (error) {
        // 注册失败只意味着这块控件不出现，绝不能连累宿主输入区。
        try { console.error("[codex-effort-slider] 插槽注册失败，控件不会出现：", error); } catch (e) { /* 忽略 */ }
      }
    }

    installStyles();

    exports.apply = apply;
    exports.inject = inject;
    // 离线测试用的接缝（纯函数 + 桥 + 组件本身）。运行时无副作用。
    exports.__internals = {
      CSS: CSS,
      SLOT_NAME: SLOT_NAME,
      ENTRY_ID: ENTRY_ID,
      PARTICLES: PARTICLES,
      ROW_PADDING_BLOCK: ROW_PADDING_BLOCK,
      EFFORT_ROW_LABELS: EFFORT_ROW_LABELS,
      CodexEffortSlider: CodexEffortSlider,
      createMenuBridge: createMenuBridge,
      findEffortRow: findEffortRow,
      firstSpanText: firstSpanText,
      levelsOf: levelsOf,
      resolveLevels: resolveLevels,
      modelOf: modelOf,
      effectiveEffortId: effectiveEffortId,
      indexOfLevel: indexOfLevel,
      indexFromPct: indexFromPct,
      pctFromIndex: pctFromIndex,
      detentTargetIndex: detentTargetIndex,
      DETENT_THIRD: DETENT_THIRD,
      energyFor: energyFor,
      speedFor: speedFor,
      particleCountFor: particleCountFor,
      starCountFor: starCountFor,
      starLayerOpacityFor: starLayerOpacityFor,
      starBrightnessFor: starBrightnessFor,
      starDurationFor: starDurationFor,
      starDelayFor: starDelayFor,
      starHash01: starHash01,
      STARFIELD_DURATION_MEAN: STARFIELD_DURATION_MEAN,
      STARFIELD_DURATION_FIXED: STARFIELD_DURATION_FIXED,
      STARFIELD_DURATION_SPREAD: STARFIELD_DURATION_SPREAD,
      STARFIELD_MIN: STARFIELD_MIN,
      GOLDEN_RATIO: GOLDEN_RATIO,
      MAX_SPEED_FACTOR: MAX_SPEED_FACTOR,
      readSettings: readSettings,
      writeSettings: writeSettings,
      normalizeSettings: normalizeSettings,
      schemaDefaults: schemaDefaults,
      motionMode: motionMode,
      motionParamsForMode: motionParamsForMode,
      tracePush: tracePush,
      dumpTrace: dumpTrace,
      traceClear: traceClear,
      installSettingsUi: installSettingsUi,
      openSettingsPanel: openSettingsPanel,
      SETTINGS_SCHEMA: SETTINGS_SCHEMA,
      SETTINGS_VERSION: SETTINGS_VERSION,
      SETTINGS_KEY: SETTINGS_KEY,
      SETTINGS_EVENT: SETTINGS_EVENT,
      MIN_HEIGHT_SLOTS: MIN_HEIGHT_SLOTS,
      fillColorFor: fillColorFor,
      fillBackgroundFor: fillBackgroundFor,
      valueColorFor: valueColorFor,
      isOffLevel: isOffLevel,
      findValueElement: findValueElement,
      findSeatEffort: findSeatEffort,
      knobOffsetOf: knobOffsetOf,
      KNOB_RADIUS: KNOB_RADIUS,
      KNOB_SIZE: KNOB_SIZE,
      TRACK_HEIGHT: TRACK_HEIGHT,
      BASE_SPEEDUP: BASE_SPEEDUP,
      ENERGY_START: ENERGY_START,
      ENERGY_END: ENERGY_END,
      clamp01: clamp01,
      installStyles: installStyles,
      // ── 连续运动引擎（导出是为了让测试能注入固定 dt 精确断言）──
      MOTION: MOTION,
      MOTION_REDUCED: MOTION_REDUCED,
      MOTION_FAST: MOTION_FAST,
      RELEASE_PROJECT_S: RELEASE_PROJECT_S,
      POINTER_SPEED_EMA: POINTER_SPEED_EMA,
      POINTER_STALE_S: POINTER_STALE_S,
      POINTER_SPEED_TAU: POINTER_SPEED_TAU,
      motionStep: motionStep,
      motionSettled: motionSettled,
      decayPointerSpeed: decayPointerSpeed,
      releaseIndexFor: releaseIndexFor,
      clampAbs: clampAbs,
    };

    return module.exports;
  },
});

      } finally {
        __win.__ModuleLoader__ = __prevLoader;
      }
    })();

    /* ── 5. Antigravity Prism v3.1 Main Client Entry ── */
    const React = require('react');
    const h = React.createElement;
    let ReactDOM = null;
    try {
      ReactDOM = require('react-dom');
    } catch {
      ReactDOM = null;
    }

    const vialApi = __vendor.__agVialCore || null;
    const rippleCore = __vendor.__agCsRippleCore || null;
    const mascotApi = __vendor.__agDualMascotRig || null;
    const codexEffortFactory = __vendor.codexEffortFactory || null;

    const PLUGIN_ID = 'dsh-antigravity-prism';
    const BOOT_GLOBAL = '__ANTIGRAVITY_PRISM_BOOT__';
    const LOCALE_NS = 'dsh-antigravity-prism';

    const DEFAULTS = Object.freeze({
      enabled: true,
      palette: 'obsidianPrism',
      rainbowMode: 'flow',
      rainbowVibrancy: 'balanced',
      rainbowStrength: 54,
      textGlow: true,
      codeGlow: true,
      codeFold: true,
      frostedGlass: true,
      glassReveal: true,
      pointerReveal: true,
      glassNoise: true,
      glassBlur: 20,
      glassOpacity: 62,
      spectralRing: true,
      ambientAurora: true,
      matrixRipple: true,
      composerPrismRim: true,
      velvetStream: true,
      streamCursor: true,
      flowSpeed: 12,
      gradientAngle: 120,
      glowIntensity: 74,
      showTelemetryHud: true,
      showEffortSwitcher: true,
      petStage: 'aboveComposer',
      petCodex: true,
      petGemini: true,
      petClaude: true,
      petDeepSeek: true,
      userCss: '',
    });

    const PRESETS = {
      obsidianSilk: {
        enabled: true,
        palette: 'obsidianPrism',
        rainbowMode: 'flow',
        rainbowVibrancy: 'balanced',
        rainbowStrength: 54,
        textGlow: true,
        codeGlow: true,
        codeFold: true,
        frostedGlass: true,
        glassReveal: true,
        pointerReveal: true,
        glassNoise: true,
        glassBlur: 20,
        glassOpacity: 62,
        spectralRing: true,
        ambientAurora: true,
        matrixRipple: true,
        composerPrismRim: true,
        velvetStream: true,
        streamCursor: true,
        flowSpeed: 12,
        gradientAngle: 120,
        glowIntensity: 74,
      },
      codexSilk: {
        enabled: true,
        palette: 'codexDusk',
        rainbowMode: 'flow',
        rainbowVibrancy: 'balanced',
        rainbowStrength: 58,
        textGlow: false,
        codeGlow: true,
        codeFold: true,
        frostedGlass: true,
        glassReveal: true,
        pointerReveal: true,
        glassNoise: true,
        glassBlur: 20,
        glassOpacity: 62,
        spectralRing: true,
        ambientAurora: true,
        matrixRipple: true,
        composerPrismRim: true,
        velvetStream: true,
        streamCursor: true,
        flowSpeed: 12,
        gradientAngle: 120,
        glowIntensity: 68,
      },
      prismEditorial: {
        enabled: true,
        palette: 'obsidianPrism',
        rainbowMode: 'headings',
        rainbowVibrancy: 'vivid',
        rainbowStrength: 82,
        textGlow: true,
        codeGlow: true,
        codeFold: true,
        frostedGlass: true,
        glassReveal: true,
        pointerReveal: true,
        glassNoise: true,
        glassBlur: 18,
        glassOpacity: 64,
        spectralRing: true,
        ambientAurora: true,
        matrixRipple: true,
        composerPrismRim: true,
        velvetStream: true,
        streamCursor: true,
        flowSpeed: 12,
        gradientAngle: 120,
        glowIntensity: 80,
      },
      velvetDream: {
        enabled: true,
        palette: 'catppuccinMocha',
        rainbowMode: 'static',
        rainbowVibrancy: 'pastel',
        rainbowStrength: 66,
        textGlow: false,
        codeGlow: true,
        codeFold: true,
        frostedGlass: true,
        glassReveal: true,
        pointerReveal: true,
        glassNoise: true,
        glassBlur: 22,
        glassOpacity: 58,
        spectralRing: true,
        ambientAurora: true,
        matrixRipple: true,
        composerPrismRim: true,
        velvetStream: true,
        streamCursor: true,
        flowSpeed: 16,
        gradientAngle: 135,
        glowIntensity: 64,
      },
    };

    /* ─────────────── Curated Obsidian / Codex Dark Palettes ─────────────── */
    const DARK_PALETTES = {
      obsidianPrism: {
        base: '#0A0B10',
        sidebar: '#07080D',
        layer1: '#12151F',
        layer2: '#181C2A',
        layer3: '#20263A',
        overlay: '#161A26',
        fg: '#EEF2FA',
        fgMuted: '#A1AAC4',
        fgTertiary: '#737C98',
        accent: '#5CC6FC',
        accent2: '#B78AFF',
        accent3: '#669DF6',
        success: '#38DBA0',
        warn: '#F2C96B',
        error: '#F46888',
        codeBg: '#090B12',
        codeBanner: '#101420',
        border1: 'rgba(218, 228, 255, 0.065)',
        border2: 'rgba(218, 228, 255, 0.115)',
        border3: 'rgba(218, 228, 255, 0.165)',
        border4: 'rgba(218, 228, 255, 0.22)',
        shiki: {
          kw: '#C77DFF',
          fn: '#5CC6FC',
          param: '#F4A261',
          const: '#7AA2F7',
          str: '#4ADEA8',
          strExpr: '#5EEAD4',
          comment: '#687299',
          punct: '#9DA7C7',
          link: '#F472B6',
        },
        aurora1: 'rgba(92, 198, 252, 0.085)',
        aurora2: 'rgba(183, 138, 255, 0.08)',
        aurora3: 'rgba(56, 219, 160, 0.045)',
        vialTone: 'cobalt',
        spectrum: 'default',
        rimStops: [
          [0, 'rgba(255, 255, 255, 0.96)'],
          [0.24, '#4285F4'],
          [0.5, '#9B72CB'],
          [0.74, '#EA4335'],
          [0.92, '#FBBC04'],
          [1, 'rgba(251, 188, 4, 0)'],
        ],
      },
      codexDusk: {
        base: '#0E121B',
        sidebar: '#0A0D15',
        layer1: '#151B29',
        layer2: '#1C2436',
        layer3: '#242F47',
        overlay: '#1D2538',
        fg: '#E6ECF8',
        fgMuted: '#9BA6C0',
        fgTertiary: '#707B96',
        accent: '#69C3FF',
        accent2: '#EACD61',
        accent3: '#B78AFF',
        success: '#3CEC85',
        warn: '#EACD61',
        error: '#F06A7E',
        codeBg: '#0B0F18',
        codeBanner: '#121826',
        border1: 'rgba(148, 168, 204, 0.075)',
        border2: 'rgba(148, 168, 204, 0.135)',
        border3: 'rgba(148, 168, 204, 0.19)',
        border4: 'rgba(148, 168, 204, 0.25)',
        shiki: {
          kw: '#EACD61',
          fn: '#69C3FF',
          param: '#F38CEC',
          const: '#FF955C',
          str: '#3CEC85',
          strExpr: '#22ECDB',
          comment: '#5E7299',
          punct: '#8F9BB3',
          link: '#FF738A',
        },
        aurora1: 'rgba(183, 138, 255, 0.085)',
        aurora2: 'rgba(105, 195, 255, 0.075)',
        aurora3: 'rgba(60, 236, 133, 0.045)',
        vialTone: 'cobalt',
        spectrum: 'default',
        rimStops: [
          [0, 'rgba(240, 249, 255, 0.95)'],
          [0.24, '#69C3FF'],
          [0.52, '#B78AFF'],
          [0.78, '#3CEC85'],
          [1, 'rgba(234, 205, 97, 0)'],
        ],
      },
      tokyoNight: {
        base: '#141621',
        sidebar: '#0F101A',
        layer1: '#1B1E2E',
        layer2: '#22263A',
        layer3: '#2A2E47',
        overlay: '#212438',
        fg: '#D5DDF9',
        fgMuted: '#8E97BD',
        fgTertiary: '#666E91',
        accent: '#7AA2F7',
        accent2: '#BB9AF7',
        accent3: '#7DCFFF',
        success: '#9ECE6A',
        warn: '#E0AF68',
        error: '#F7768E',
        codeBg: '#0E1019',
        codeBanner: '#161826',
        border1: 'rgba(169, 177, 214, 0.08)',
        border2: 'rgba(169, 177, 214, 0.14)',
        border3: 'rgba(169, 177, 214, 0.20)',
        border4: 'rgba(169, 177, 214, 0.25)',
        shiki: {
          kw: '#BB9AF7',
          fn: '#7AA2F7',
          param: '#E0AF68',
          const: '#FF9E64',
          str: '#9ECE6A',
          strExpr: '#73DACA',
          comment: '#565F89',
          punct: '#89DDFF',
          link: '#F7768E',
        },
        aurora1: 'rgba(187, 154, 247, 0.08)',
        aurora2: 'rgba(122, 162, 247, 0.07)',
        aurora3: 'rgba(125, 207, 255, 0.05)',
        vialTone: 'iris',
        spectrum: 'iris',
        rimStops: [
          [0, 'rgba(245, 243, 255, 0.95)'],
          [0.26, '#7DCFFF'],
          [0.56, '#7AA2F7'],
          [0.86, '#BB9AF7'],
          [1, 'rgba(187, 154, 247, 0)'],
        ],
      },
      catppuccinMocha: {
        base: '#181825',
        sidebar: '#11111B',
        layer1: '#202032',
        layer2: '#28283F',
        layer3: '#32324D',
        overlay: '#27273D',
        fg: '#DCE3FA',
        fgMuted: '#A6ADC8',
        fgTertiary: '#7F849C',
        accent: '#89B4FA',
        accent2: '#CBA6F7',
        accent3: '#F5C2E7',
        success: '#A6E3A1',
        warn: '#F9E2AF',
        error: '#F38BA8',
        codeBg: '#11111B',
        codeBanner: '#191928',
        border1: 'rgba(205, 214, 244, 0.08)',
        border2: 'rgba(205, 214, 244, 0.14)',
        border3: 'rgba(205, 214, 244, 0.20)',
        border4: 'rgba(205, 214, 244, 0.26)',
        shiki: {
          kw: '#CBA6F7',
          fn: '#89B4FA',
          param: '#EBA0AC',
          const: '#FAB387',
          str: '#A6E3A1',
          strExpr: '#94E2D5',
          comment: '#7F849C',
          punct: '#9399B2',
          link: '#F5C2E7',
        },
        aurora1: 'rgba(203, 166, 247, 0.08)',
        aurora2: 'rgba(137, 180, 250, 0.07)',
        aurora3: 'rgba(245, 194, 231, 0.05)',
        vialTone: 'iris',
        spectrum: 'iris',
        rimStops: [
          [0, 'rgba(245, 243, 255, 0.95)'],
          [0.26, '#F5C2E7'],
          [0.56, '#CBA6F7'],
          [0.86, '#89B4FA'],
          [1, 'rgba(137, 180, 250, 0)'],
        ],
      },
    };

    /* ─────────────── Bilingual Dictionaries ─────────────── */
    const LOCALE_ZH = {
      'nav.title': 'DSH Antigravity Prism',
      'header.title': 'DSH Antigravity Prism 棱镜主题',
      'header.subtitle': 'Codex 柔和配色、WebGL2 地平线极光与矩阵波纹动效、柔光彩虹字、毛玻璃拉起、物理水波上下文试管、菜单变色推理滑条与四只像素萌宠。',
      'status.live': '实时同步',
      'status.saving': '保存中…',
      'status.saved': '已保存',
      'status.error': '保存失败',
      'status.localOnly': '仅当前会话生效',
      'status.retry': '重试保存',
      'actions.resetAll': '恢复默认',
      'preset.title': '审美预设 & 配色方案',
      'preset.desc': '切换主题预设或底色风格，彩虹文字自动柔和融入前景色，久看不刺眼。',
      'preset.obsidianSilk': '黑曜极光 · 柔彩流光',
      'preset.codexSilk': 'Codex 星夜 · 柔光棱镜',
      'preset.prismEditorial': '纯境黑曜 · 标题虹彩',
      'preset.velvetDream': '摩卡丝绒光谱',
      'master.title': '启用 Antigravity Prism',
      'master.desc': '关闭后即刻还原 DeepSeek Harness 原生界面，所有设置均会保留。',
      'palette.label': '主题底色方案',
      'palette.desc': '深色模式下的背景、AI 地平线极光与 Shiki 代码配色基准。',
      'palette.obsidianPrism': '黑曜棱镜',
      'palette.codexDusk': 'Codex 星夜',
      'palette.tokyoNight': '东京夜谱',
      'palette.catppuccinMocha': '摩卡丝绒',
      'section.widgets': '物理试管 · 变色推理滑条 · 四只像素伙伴',
      'section.widgetsDesc': '集成 Obsidian Prism 24 节点水波试管、模型菜单内变色星空滑条与四只可拖拽叠叠乐大像素伙伴。',
      'widgets.telemetry.label': '物理水波上下文试管 & 实时遥测栏',
      'widgets.telemetry.desc': '底部栏显示 tok/s 速度、累计 Token、缓存命中率与迷你水柱，点开呈现 24 节点浅水波物理玻璃试管与切片明细。',
      'widgets.effort.label': '模型菜单变色推理滑条（Codex 星空条）',
      'widgets.effort.desc': '直接在原生模型菜单的「推理等级」行注入变色星空滑条（蓝 → 紫 → 星空流光，右键可调动效），不在输入框额外占位。',
      'widgets.petStage.label': '输入框上方像素伙伴舞台（仅 4 只）',
      'widgets.petStage.desc': '基于 Obsidian Prism 像素引擎：Claude 小蟹、Gemini 紫猫、Codex 白龙、DeepSeek 鲸鱼，支持拖拽甩抛、叠高塔与受光变色。',
      'widgets.petStage.above': '显示在输入框上方',
      'widgets.petStage.off': '隐藏',
      'widgets.petClaude.label': 'Claude Clawd 小蟹',
      'widgets.petClaude.desc': '经典暖陶土色像素 Clawd（Anthropic Claude）。',
      'widgets.petGemini.label': 'Gemini 小紫猫',
      'widgets.petGemini.desc': '薰衣草紫像素小猫，含彩虹极光彩蛋（Google Gemini）。',
      'widgets.petCodex.label': 'Codex / GPT 像素白龙',
      'widgets.petCodex.desc': '银白折光像素小龙（OpenAI / Codex）。',
      'widgets.petDeepSeek.label': 'DeepSeek 像素小鲸鱼',
      'widgets.petDeepSeek.desc': '深海蔚蓝喷水小鲸鱼（DeepSeek）。',
      'section.rainbow': '柔和彩虹字体',
      'section.rainbowDesc': '采用 Woodfish 同款 OKLCH 柔光混色工艺，让彩虹正文温润细腻、不刺眼。',
      'rainbow.mode.label': '彩虹字体模式',
      'rainbow.mode.desc': '控制光谱渐变在回复中的作用范围。',
      'rainbow.mode.flow': '流动光谱',
      'rainbow.mode.static': '静谧虹彩',
      'rainbow.mode.headings': '仅标题折射',
      'rainbow.mode.off': '关闭',
      'rainbow.vibrancy.label': '色标性格',
      'rainbow.vibrancy.desc': '柔光珠贝（最柔和）/ 均衡光感（Codex 推荐）/ 炫彩。',
      'rainbow.vibrancy.pastel': '柔光珠贝',
      'rainbow.vibrancy.balanced': '均衡光感',
      'rainbow.vibrancy.vivid': '炫彩霓虹',
      'rainbow.strength.label': '彩虹混色浓度',
      'rainbow.strength.desc': '数值越低越接近温润前景色，默认 60% 最舒适。',
      'rainbow.textGlow.label': '标题轻柔辉光',
      'rainbow.textGlow.desc': '为大标题添加细腻轮廓光晕。',
      'rainbow.speed.label': '流动周期',
      'rainbow.speed.desc': '彩虹流动一次的秒数（越大越舒缓）。',
      'rainbow.angle.label': '折射倾角',
      'rainbow.angle.desc': '光谱贯穿文字的角度。',
      'section.glass': 'AI 背景动效 · 毛玻璃 · 光学折射',
      'section.glassDesc': 'WebGL2 地平线电离极光、可交互字符矩阵波纹、指针跟随输入框棱镜边与弹簧毛玻璃。',
      'glass.frosted.label': '浮层毛玻璃材质',
      'glass.frosted.desc': '覆写系统菜单、下拉与弹窗的磨砂透明度与背景模糊。',
      'glass.reveal.label': '毛玻璃拉起弹入动效',
      'glass.reveal.desc': '打开菜单、模型下拉与水波试管弹窗时呈现丝滑的弹簧拉起。',
      'glass.pointer.label': '指针跟随柔光 (Fluent Reveal)',
      'glass.pointer.desc': '鼠标滑过菜单项、列表项与卡片时产生跟随指针的柔和光斑。',
      'glass.noise.label': '亚克力细腻颗粒',
      'glass.noise.desc': '为毛玻璃叠加极淡的质感噪点，层次更高级。',
      'glass.blur.label': '模糊半径',
      'glass.blur.desc': '磨砂玻璃的 backdrop-filter 模糊像素值。',
      'glass.opacity.label': '玻璃底色浓度',
      'glass.opacity.desc': '数值越低越通透，高值更利于阅读文字。',
      'prism.ambientAurora.label': 'WebGL2 AI 地平线极光 & 三棱镜光束',
      'prism.ambientAurora.desc': '在底部升起随 AI 生成状态呼吸澎湃的电离光谱极光，并在新会话居中呈献三棱镜折射光束。',
      'prism.matrixRipple.label': '交互式 AI 字符矩阵波纹背景',
      'prism.matrixRipple.desc': '背景漂浮算法字符云，移动/点击空白处或 AI 开始回答时激起彩色光谱水波纹（自动避开正文保持清晰）。',
      'prism.composerRim.label': '输入框光标追踪棱镜流光边',
      'prism.composerRim.desc': '高频 Canvas 沿输入框描出跟随鼠标折射移动的炫彩棱镜光边，并联动照亮上方宠物轮廓。',
      'prism.codeGlow.label': '代码块棱镜光条 & Shiki 微光',
      'prism.codeGlow.desc': '在代码块与 Diff 顶部绘制柔和光谱边，并给语法高亮加上微弱光感。',
      'prism.codeFold.label': '长代码块自动折叠栏',
      'prism.codeFold.desc': '超过 28 行的代码块顶部显示「折叠 / 展开」磨砂按钮，长回复更清爽。',
      'prism.spectralRing.label': '侧栏发光灯条 · 停止环 · 起飞光环',
      'prism.spectralRing.desc': '侧栏采用 Obsidian 发光灯条与运行声呐，发送触发棱镜起飞波，生成中显示旋转虹彩停止环。',
      'prism.velvetStream.label': '五级水墨流式淡入 (Velvet Stream)',
      'prism.velvetStream.desc': '使用原生 CSS Highlights 对 AI 新吐出的文本进行 5 阶段柔滑淡入（零 DOM 卡顿）。',
      'prism.streamCursor.label': '流式输出棱镜光标',
      'prism.streamCursor.desc': '生成回复末尾显示呼吸闪烁的彩虹光条。',
      'prism.glowIntensity.label': '整体光晕与背景动效强度',
      'prism.glowIntensity.desc': '统一调节地平线极光、字符波纹、流光边与代码微光的亮度比例。',
      'section.css': '自定义 CSS 扩展',
      'section.cssDesc': '支持覆盖任意 --prism-* 变量或添加自定义规则，点击“保存并应用”生效。',
      'css.placeholder': ':root {\n  --prism-flow-speed: 10s;\n}',
      'css.clear': '清空',
      'css.apply': '保存并应用',
      'css.unsaved': '有未应用更改',
      'css.limitWarn': '已达 64 KiB 上限',
      'preview.label': '实时效果预览',
      'preview.disabled': 'Antigravity Prism 已暂停',
      'preview.heading': '光穿过棱镜，化作温润流动光谱',
      'preview.body': '参考 Codex 的柔和混色，彩虹字体久看依然清澈舒适，不刺眼不抢焦点。',
      'telemetry.ready': '就绪',
      'telemetry.streaming': '生成中',
      'telemetry.turns': '轮',
      'telemetry.steps': '步',
      'telemetry.cache': '缓存',
      'telemetry.speedTitle': '速度与耗时明细',
      'telemetry.usageTitle': 'Token 用量明细',
      'telemetry.llmTime': '模型耗时',
      'telemetry.toolTime': '工具耗时',
      'telemetry.ttft': '首字延迟 (TTFT)',
      'telemetry.avgSpeed': '平均输出速度',
      'telemetry.cacheHit': '缓存命中率',
      'telemetry.uncachedIn': '未命中输入',
      'telemetry.cacheRead': '缓存读取',
      'telemetry.cacheWrite': '缓存写入',
      'telemetry.output': '输出 Token',
      'telemetry.total': '总计 Token',
      'vial.title': '上下文水波试管',
      'vial.badge': '试管',
      'vial.spectrum': '深海电离光谱',
      'vial.verified': 'LIVE',
      'vial.system': '系统规则 System',
      'vial.messages': '对话轮次 Conversation',
      'vial.tools': '工具与子代理 Tools',
      'vial.idle': 'IDLE',
      'vial.streaming': 'STREAMING',
      'vial.tip': '点击或划过试管可摇晃液面',
      'credits.text': '开源致谢：Obsidian Prism (RMvdesi, GPL-3.0) · dsh-codex-effort-slider (Microqian2th, MIT) · Woodfish-Theme',
    };

    const LOCALE_EN = {
      'nav.title': 'DSH Antigravity Prism',
      'header.title': 'DSH Antigravity Prism',
      'header.subtitle': 'Codex-calibrated palette, WebGL2 horizon aurora & matrix ripple field, silky pastel rainbow text, frosted glass pull-up, physical water vial, color-shifting menu effort slider & 4 pixel mascots.',
      'status.live': 'Live sync',
      'status.saving': 'Saving…',
      'status.saved': 'Saved',
      'status.error': 'Save failed',
      'status.localOnly': 'Session only',
      'status.retry': 'Retry save',
      'actions.resetAll': 'Reset defaults',
      'preset.title': 'Aesthetic presets & palettes',
      'preset.desc': 'Harmonized presets that blend prism hues softly into the foreground for comfortable reading.',
      'preset.obsidianSilk': 'Obsidian Aurora · Silk',
      'preset.codexSilk': 'Codex Dusk · Silk',
      'preset.prismEditorial': 'Obsidian · Headings',
      'preset.velvetDream': 'Mocha Velvet',
      'master.title': 'Enable Antigravity Prism',
      'master.desc': 'Turn off to immediately restore native DeepSeek Harness styling while preserving settings.',
      'palette.label': 'Color palette',
      'palette.desc': 'Base dark surface, AI horizon aurora & Shiki syntax palette.',
      'palette.obsidianPrism': 'Obsidian Prism',
      'palette.codexDusk': 'Codex Dusk',
      'palette.tokyoNight': 'Tokyo Night',
      'palette.catppuccinMocha': 'Catppuccin Mocha',
      'section.widgets': 'Water Vial · Effort Slider · 4 Pixel Mascots',
      'section.widgetsDesc': 'Powered by Obsidian Prism 24-node shallow-water vial, Codex menu effort slider, and 4 interactive pixel mascots.',
      'widgets.telemetry.label': 'Physical Water-Vial Context & Telemetry Dock',
      'widgets.telemetry.desc': 'Shows tok/s speed, token usage, cache hit %, and a miniature water vial pill that opens the interactive physics glass vial.',
      'widgets.effort.label': 'Color-shifting Effort Slider (in Model Menu)',
      'widgets.effort.desc': 'Upgrades the native Model Menu Effort row with a glowing blue→violet starfield slider (right-click slider for motion options).',
      'widgets.petStage.label': 'Pixel Mascot Stage above Composer (4 Mascots)',
      'widgets.petStage.desc': 'Obsidian Prism pixel rig: Claude Clawd, Gemini Cat, Codex Dragon & DeepSeek Whale with drag-toss physics, tower stacking & rim-lighting.',
      'widgets.petStage.above': 'Above composer',
      'widgets.petStage.off': 'Hidden',
      'widgets.petClaude.label': 'Claude Clawd',
      'widgets.petClaude.desc': 'Classic warm terracotta pixel crab (Anthropic Claude).',
      'widgets.petGemini.label': 'Gemini Violet Cat',
      'widgets.petGemini.desc': 'Lavender pixel cat with rainbow prism easter egg (Google Gemini).',
      'widgets.petCodex.label': 'Codex / GPT Pixel Dragon',
      'widgets.petCodex.desc': 'Silver-white pixel dragon (OpenAI / Codex).',
      'widgets.petDeepSeek.label': 'DeepSeek Pixel Whale',
      'widgets.petDeepSeek.desc': 'Azure Deepy whale with water spout (DeepSeek).',
      'section.rainbow': 'Silky rainbow typography',
      'section.rainbowDesc': 'Uses oklab color-mixing into the foreground so rainbow replies read smoothly without glare.',
      'rainbow.mode.label': 'Rainbow mode',
      'rainbow.mode.desc': 'Choose where the spectral gradient applies in assistant replies.',
      'rainbow.mode.flow': 'Flowing',
      'rainbow.mode.static': 'Static',
      'rainbow.mode.headings': 'Headings only',
      'rainbow.mode.off': 'Off',
      'rainbow.vibrancy.label': 'Spectrum character',
      'rainbow.vibrancy.desc': 'Pearl pastel, Codex balanced, or vivid prism stops.',
      'rainbow.vibrancy.pastel': 'Soft pearl',
      'rainbow.vibrancy.balanced': 'Codex balanced',
      'rainbow.vibrancy.vivid': 'Vivid prism',
      'rainbow.strength.label': 'Rainbow blend strength',
      'rainbow.strength.desc': 'Percentage of spectrum hue mixed into the foreground ink (60% recommended).',
      'rainbow.textGlow.label': 'Subtle heading glow',
      'rainbow.textGlow.desc': 'Adds delicate drop-shadow luminescence around headings.',
      'rainbow.speed.label': 'Flow cycle duration',
      'rainbow.speed.desc': 'Seconds per full gradient cycle.',
      'rainbow.angle.label': 'Refraction angle',
      'rainbow.angle.desc': 'Gradient angle across text.',
      'section.glass': 'AI Backdrop FX · Frosted Glass · Optical Rim',
      'section.glassDesc': 'WebGL2 horizon plasma, interactive matrix glyph ripple field, pointer-tracking composer rim & frosted glass.',
      'glass.frosted.label': 'Frosted glass overlays',
      'glass.frosted.desc': 'Applies saturated backdrop blur and translucent tint across menus and dialogs.',
      'glass.reveal.label': 'Spring glass pull-up reveal',
      'glass.reveal.desc': 'Smooth spring pull-up & scale animation when menus, popovers, and dialogs open.',
      'glass.pointer.label': 'Pointer-follow Fluent reveal',
      'glass.pointer.desc': 'Soft spotlight sheen following the cursor across menu items, sessions, and cards.',
      'glass.noise.label': 'Acrylic grain texture',
      'glass.noise.desc': 'Overlays subtle micro-noise across frosted surfaces.',
      'glass.blur.label': 'Blur radius',
      'glass.blur.desc': 'Backdrop blur px on floating layers.',
      'glass.opacity.label': 'Glass tint opacity',
      'glass.opacity.desc': 'Higher opacity improves text contrast over busy layers.',
      'prism.ambientAurora.label': 'WebGL2 AI Horizon Aurora & Hero Prism',
      'prism.ambientAurora.desc': 'Flowing spectral horizon glow that surges with AI generation plus refractive hero prism beams.',
      'prism.matrixRipple.label': 'Interactive AI Matrix Ripple Field',
      'prism.matrixRipple.desc': 'Drifting algorithmic glyph cloud that ripples on pointer hover/click and AI response liftoff.',
      'prism.composerRim.label': 'Pointer-tracking Composer Prism Rim',
      'prism.composerRim.desc': 'High-DPI spectral refraction border around the composer card that also casts rim-light onto the 4 pets.',
      'prism.codeGlow.label': 'Prism code edge & Shiki glow',
      'prism.codeGlow.desc': 'Adds a subtle spectral top rim to code blocks/diffs and gentle syntax luminescence.',
      'prism.codeFold.label': 'Long code block collapse pill',
      'prism.codeFold.desc': 'Adds a frosted Fold/Expand pill to code block banners with 28+ lines.',
      'prism.spectralRing.label': 'Sidebar light-bars, liftoff & prism stop ring',
      'prism.spectralRing.desc': 'Obsidian glowing sidebar light-bars, conic liftoff shockwave on send, and orbiting prism stop ring.',
      'prism.velvetStream.label': 'Five-stage Velvet ink-fade streaming',
      'prism.velvetStream.desc': 'Uses native CSS Highlights for zero-DOM five-stage opacity feathering on streaming tokens.',
      'prism.streamCursor.label': 'Prism streaming cursor',
      'prism.streamCursor.desc': 'Shows a breathing rainbow bar at the trailing edge of streaming replies.',
      'prism.glowIntensity.label': 'Backdrop & glow intensity',
      'prism.glowIntensity.desc': 'Scales horizon aurora, matrix ripples, prism rim, and code glow intensity.',
      'section.css': 'Custom CSS overrides',
      'section.cssDesc': 'Appended after prism styles; click Apply & save (or Ctrl/Cmd+Enter) to apply.',
      'css.placeholder': ':root {\n  --prism-flow-speed: 10s;\n}',
      'css.clear': 'Clear',
      'css.apply': 'Apply & save',
      'css.unsaved': 'Unsaved changes',
      'css.limitWarn': '64 KiB limit reached',
      'preview.label': 'Live preview',
      'preview.disabled': 'Antigravity Prism is paused',
      'preview.heading': 'Light refracts smoothly through the prism',
      'preview.body': 'Calibrated with oklab color-mixing so rainbow text stays velvety, legible, and calm.',
      'telemetry.ready': 'Ready',
      'telemetry.streaming': 'Streaming',
      'telemetry.turns': 'T',
      'telemetry.steps': 'S',
      'telemetry.cache': 'cache',
      'telemetry.speedTitle': 'Speed & timing',
      'telemetry.usageTitle': 'Token usage',
      'telemetry.llmTime': 'Model time',
      'telemetry.toolTime': 'Tool time',
      'telemetry.ttft': 'Avg TTFT',
      'telemetry.avgSpeed': 'Decode speed',
      'telemetry.cacheHit': 'Cache hit',
      'telemetry.uncachedIn': 'Uncached input',
      'telemetry.cacheRead': 'Cache read',
      'telemetry.cacheWrite': 'Cache write',
      'telemetry.output': 'Output tokens',
      'telemetry.total': 'Total tokens',
      'vial.title': 'Context Water Vial',
      'vial.badge': 'Vial',
      'vial.spectrum': 'Ionized Context Spectrum',
      'vial.verified': 'LIVE',
      'vial.system': 'System Rules',
      'vial.messages': 'Conversation',
      'vial.tools': 'Tools & Agents',
      'vial.idle': 'IDLE',
      'vial.streaming': 'STREAMING',
      'vial.tip': 'Hover or click the vial to slosh liquid',
      'credits.text': 'Open-source credits: Obsidian Prism (RMvdesi, GPL-3.0) · dsh-codex-effort-slider (Microqian2th, MIT) · Woodfish-Theme',
    };

    /* ─────────────── Helpers & Normalization ─────────────── */
    function clampNumber(val, min, max, fallback) {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(min, Math.min(max, n));
    }

    function normalizeSettings(raw) {
      const s = raw && typeof raw === 'object' ? raw : {};
      const palettes = ['codexDusk', 'obsidianPrism', 'tokyoNight', 'catppuccinMocha'];
      const modes = ['flow', 'static', 'headings', 'off'];
      const vibrancies = ['vivid', 'balanced', 'pastel'];
      return Object.freeze({
        enabled: s.enabled !== undefined ? Boolean(s.enabled) : DEFAULTS.enabled,
        palette: palettes.includes(s.palette) ? s.palette : DEFAULTS.palette,
        rainbowMode: modes.includes(s.rainbowMode) ? s.rainbowMode : DEFAULTS.rainbowMode,
        rainbowVibrancy: vibrancies.includes(s.rainbowVibrancy) ? s.rainbowVibrancy : DEFAULTS.rainbowVibrancy,
        rainbowStrength: clampNumber(s.rainbowStrength, 20, 100, DEFAULTS.rainbowStrength),
        textGlow: s.textGlow !== undefined ? Boolean(s.textGlow) : DEFAULTS.textGlow,
        codeGlow: s.codeGlow !== undefined ? Boolean(s.codeGlow) : DEFAULTS.codeGlow,
        codeFold: s.codeFold !== undefined ? Boolean(s.codeFold) : DEFAULTS.codeFold,
        frostedGlass: s.frostedGlass !== undefined ? Boolean(s.frostedGlass) : DEFAULTS.frostedGlass,
        glassReveal: s.glassReveal !== undefined ? Boolean(s.glassReveal) : DEFAULTS.glassReveal,
        pointerReveal: s.pointerReveal !== undefined ? Boolean(s.pointerReveal) : DEFAULTS.pointerReveal,
        glassNoise: s.glassNoise !== undefined ? Boolean(s.glassNoise) : DEFAULTS.glassNoise,
        glassBlur: clampNumber(s.glassBlur, 4, 40, DEFAULTS.glassBlur),
        glassOpacity: clampNumber(s.glassOpacity, 20, 95, DEFAULTS.glassOpacity),
        spectralRing: s.spectralRing !== undefined ? Boolean(s.spectralRing) : DEFAULTS.spectralRing,
        ambientAurora: s.ambientAurora !== undefined ? Boolean(s.ambientAurora) : DEFAULTS.ambientAurora,
        matrixRipple: s.matrixRipple !== undefined ? Boolean(s.matrixRipple) : DEFAULTS.matrixRipple,
        composerPrismRim: s.composerPrismRim !== undefined ? Boolean(s.composerPrismRim) : DEFAULTS.composerPrismRim,
        velvetStream: s.velvetStream !== undefined ? Boolean(s.velvetStream) : DEFAULTS.velvetStream,
        streamCursor: s.streamCursor !== undefined ? Boolean(s.streamCursor) : DEFAULTS.streamCursor,
        flowSpeed: clampNumber(s.flowSpeed, 4, 24, DEFAULTS.flowSpeed),
        gradientAngle: clampNumber(s.gradientAngle, 0, 360, DEFAULTS.gradientAngle),
        glowIntensity: clampNumber(s.glowIntensity, 0, 100, DEFAULTS.glowIntensity),
        showTelemetryHud: s.showTelemetryHud !== undefined ? Boolean(s.showTelemetryHud) : DEFAULTS.showTelemetryHud,
        showEffortSwitcher: s.showEffortSwitcher !== undefined ? Boolean(s.showEffortSwitcher) : DEFAULTS.showEffortSwitcher,
        petStage: s.petStage === 'off' ? 'off' : 'aboveComposer',
        petCodex: s.petCodex !== undefined ? Boolean(s.petCodex) : DEFAULTS.petCodex,
        petGemini: s.petGemini !== undefined ? Boolean(s.petGemini) : DEFAULTS.petGemini,
        petClaude: s.petClaude !== undefined ? Boolean(s.petClaude) : DEFAULTS.petClaude,
        petDeepSeek: s.petDeepSeek !== undefined ? Boolean(s.petDeepSeek) : DEFAULTS.petDeepSeek,
        userCss: typeof s.userCss === 'string' ? s.userCss.slice(0, 64 * 1024) : DEFAULTS.userCss,
      });
    }

    function sameSettings(a, b) {
      for (const key of Object.keys(DEFAULTS)) {
        if (a[key] !== b[key]) return false;
      }
      return true;
    }

    function matchesPreset(settings, preset) {
      for (const key of Object.keys(preset)) {
        if (settings[key] !== preset[key]) return false;
      }
      return true;
    }

    function noiseDataUri() {
      const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.035 0'/></filter><rect width='120' height='120' filter='url(%23n)'/></svg>";
      return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
    }

    function createStyleSlot(ctx, key) {
      if (typeof document === 'undefined') return { set: () => {}, clear: () => {} };
      const tag = document.createElement('style');
      tag.dataset.plugin = PLUGIN_ID;
      tag.dataset.pluginCss = `${PLUGIN_ID}/${key}`;
      ctx.effect(() => () => { tag.remove(); }, `antigravity-prism: ${key} stylesheet`);
      return {
        set(cssText) {
          const text = typeof cssText === 'string' ? cssText : '';
          if (text === '') {
            if (tag.isConnected) tag.remove();
            tag.textContent = '';
            return;
          }
          tag.textContent = text;
          if (!tag.isConnected) (document.head || document.documentElement).appendChild(tag);
        },
        clear() {
          tag.textContent = '';
          if (tag.isConnected) tag.remove();
        },
      };
    }

    /* ─────────────── Fluent Pointer-Follow Reveal ─────────────── */
    function startPointerReveal() {
      if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};
      const TARGET_SEL = [
        '[role="menu"] [role="menuitem"]',
        '[role="menu"] [role="menuitemradio"]',
        '[role="menu"] [role="menuitemcheckbox"]',
        '[role="listbox"] [role="option"]',
        '[role="tree"] [role="treeitem"]',
        '[data-sidebar-scrollport] nav button',
        '[data-slot="sidebar.settings"] button',
        '[data-dockkit-strip] [role="tab"]',
        '[data-sidebar-right-guide-entry]',
        '[data-files-row]',
        '[data-files-navigator-row]',
        '.ap-preset-card',
      ].join(', ');

      let current = null;
      let raf = 0;
      let lastX = 0;
      let lastY = 0;

      const clearCurrent = () => {
        if (current) {
          current.removeAttribute('data-ap-reveal');
          current.style.removeProperty('--ap-rx');
          current.style.removeProperty('--ap-ry');
          current = null;
        }
      };

      const update = () => {
        raf = 0;
        if (!current || !current.isConnected) {
          clearCurrent();
          return;
        }
        const rect = current.getBoundingClientRect();
        current.style.setProperty('--ap-rx', `${Math.round(lastX - rect.left)}px`);
        current.style.setProperty('--ap-ry', `${Math.round(lastY - rect.top)}px`);
      };

      const onMove = (e) => {
        const el = e.target instanceof Element ? e.target.closest(TARGET_SEL) : null;
        if (el !== current) {
          clearCurrent();
          if (el instanceof HTMLElement) {
            current = el;
            current.setAttribute('data-ap-reveal', 'true');
          }
        }
        if (current) {
          lastX = e.clientX;
          lastY = e.clientY;
          if (!raf) raf = window.requestAnimationFrame(update);
        }
      };

      const onLeave = () => { clearCurrent(); };
      const rootEl = document.documentElement;

      document.addEventListener('pointermove', onMove, { passive: true });
      rootEl.addEventListener('mouseleave', onLeave, { passive: true });
      window.addEventListener('blur', onLeave);
      document.addEventListener('pointerdown', onLeave, { passive: true });

      return () => {
        if (raf) window.cancelAnimationFrame(raf);
        document.removeEventListener('pointermove', onMove);
        rootEl.removeEventListener('mouseleave', onLeave);
        window.removeEventListener('blur', onLeave);
        document.removeEventListener('pointerdown', onLeave);
        clearCurrent();
      };
    }

    /* ─────────────── Composer Card Pointer-Tracking Spectral Prism Rim ─────────────── */
    function startComposerRimController(runtime) {
      if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};

      let disposed = false;
      let raf = 0;
      let mo = null;
      let ro = null;
      let lastPtr = { x: -9999, y: -9999, active: false };
      let idleTimer = 0;
      const cards = new Map(); // cardEl -> { cv, ctx, rect, lastSig, lastX, lastY }

      const isReduced = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const strokeRoundedRect = (ctx, x, y, w, h, r) => {
        const rr = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, w, h, rr);
        } else {
          ctx.moveTo(x + rr, y);
          ctx.arcTo(x + w, y, x + w, y + h, rr);
          ctx.arcTo(x + w, y + h, x, y + h, rr);
          ctx.arcTo(x, y + h, x, y, rr);
          ctx.arcTo(x, y, x + w, y, rr);
          ctx.closePath();
        }
      };

      const clearCard = (entry) => {
        if (!entry) return;
        entry.lastSig = '';
        if (entry.ctx && entry.cv && entry.cv.width > 0 && entry.cv.height > 0) {
          try { entry.ctx.clearRect(0, 0, entry.cv.width, entry.cv.height); } catch { /* ignore */ }
        }
      };

      const detachCard = (card) => {
        const entry = cards.get(card);
        if (!entry) return;
        cards.delete(card);
        try { ro?.unobserve?.(card); } catch { /* ignore */ }
        try { entry.cv.remove(); } catch { /* ignore */ }
      };

      const ensureCards = () => {
        const found = new Set(document.querySelectorAll('[data-composer-card]'));
        for (const card of cards.keys()) {
          if (!found.has(card) || !card.isConnected) detachCard(card);
        }
        for (const card of found) {
          if (cards.has(card)) continue;
          const cv = document.createElement('canvas');
          cv.className = 'ap-composer-rim-cv';
          cv.setAttribute('aria-hidden', 'true');
          card.appendChild(cv);
          let ctx2d = null;
          try { ctx2d = cv.getContext('2d'); } catch { ctx2d = null; }
          const entry = { cv, ctx: ctx2d, rect: null, lastSig: '', lastX: -9999, lastY: -9999 };
          cards.set(card, entry);
          try { ro?.observe?.(card); } catch { /* ignore */ }
        }
      };

      const draw = (ts) => {
        raf = 0;
        if (disposed || document.hidden) return;
        const snap = runtime.getSnapshot();
        const s = snap.settings;
        if (!s.enabled || !s.composerPrismRim) {
          for (const e of cards.values()) clearCard(e);
          runtime.publishRimState(null);
          return;
        }
        ensureCards();
        const pal = DARK_PALETTES[s.palette] || DARK_PALETTES.codexDusk;
        const glowScale = Math.max(0.15, s.glowIntensity / 100);
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const anyRunning = runtime.isAnySessionRunning();
        const reduced = isReduced();
        let activeRimForMascots = null;

        for (const [card, entry] of cards.entries()) {
          if (!entry.ctx || !card.isConnected) continue;
          const rect = card.getBoundingClientRect();
          if (rect.width < 20 || rect.height < 16) {
            clearCard(entry);
            continue;
          }

          let lx = -9999;
          let ly = -9999;
          let strength = 0;

          if (lastPtr.active && lastPtr.x >= rect.left - 180 && lastPtr.x <= rect.right + 180 && lastPtr.y >= rect.top - 140 && lastPtr.y <= rect.bottom + 140) {
            lx = lastPtr.x - rect.left;
            ly = lastPtr.y - rect.top;
            const dx = Math.max(rect.left - lastPtr.x, 0, lastPtr.x - rect.right);
            const dy = Math.max(rect.top - lastPtr.y, 0, lastPtr.y - rect.bottom);
            const dist = Math.hypot(dx, dy);
            strength = Math.max(0, Math.min(1, (1 - dist / 180) * glowScale * 1.15));
          } else if (anyRunning && !reduced) {
            const phase = (ts * 0.00055) % 1;
            const xNorm = 0.5 + 0.44 * Math.sin(phase * Math.PI * 2);
            lx = rect.width * xNorm;
            ly = 2;
            strength = 0.68 * glowScale;
          } else if (card.matches(':focus-within')) {
            lx = rect.width * 0.5;
            ly = 4;
            strength = 0.52 * glowScale;
          }

          if (strength <= 0.015) {
            clearCard(entry);
            continue;
          }

          activeRimForMascots = {
            active: true,
            localX: lx,
            strength,
            toneKey: pal.vialTone || 'default',
            dark: snap.dark,
          };

          const pad = 2;
          const pw = Math.max(4, Math.round((rect.width + pad) * dpr));
          const ph = Math.max(4, Math.round((rect.height + pad) * dpr));
          let radiusCss = 16;
          try {
            const parsed = parseFloat(window.getComputedStyle(card).borderTopLeftRadius || '');
            if (Number.isFinite(parsed) && parsed > 0) radiusCss = parsed;
          } catch { /* ignore */ }

          const sig = `${pw}|${ph}|${s.palette}|${snap.dark ? 1 : 0}|${strength.toFixed(2)}`;
          if (entry.cv.width === pw && entry.cv.height === ph && entry.lastSig === sig && Math.abs(entry.lastX - lx) < 0.7 && Math.abs(entry.lastY - ly) < 0.7) {
            continue;
          }
          if (entry.cv.width !== pw || entry.cv.height !== ph) {
            entry.cv.width = pw;
            entry.cv.height = ph;
          }
          entry.lastSig = sig;
          entry.lastX = lx;
          entry.lastY = ly;

          const ctx = entry.ctx;
          ctx.clearRect(0, 0, pw, ph);
          const gx = (lx + pad * 0.5) * dpr;
          const gy = (ly + pad * 0.5) * dpr;
          const gradRadius = Math.max(180, Math.min(340, rect.width * 0.48)) * dpr;
          const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gradRadius);
          const stops = snap.dark
            ? pal.rimStops
            : [[0, 'rgba(37, 99, 235, 0.85)'], [0.35, '#7C3AED'], [0.7, '#EA4335'], [1, 'rgba(217, 119, 6, 0)']];
          for (const [offset, col] of stops) grad.addColorStop(offset, col);

          const inset = 1 * dpr;
          ctx.save();
          ctx.globalAlpha = Math.min(1, strength);
          strokeRoundedRect(ctx, inset, inset, pw - inset * 2, ph - inset * 2, radiusCss * dpr);
          ctx.lineWidth = 1.6 * dpr;
          ctx.strokeStyle = grad;
          ctx.stroke();

          // Subtle top prism sheen reflection
          const sheenW = rect.width * dpr;
          const sheenGrad = ctx.createRadialGradient(gx, inset, 0, gx, inset, gradRadius * 0.68);
          sheenGrad.addColorStop(0, snap.dark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(59, 130, 246, 0.10)');
          sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.clip();
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(0, 0, sheenW, 18 * dpr);
          ctx.restore();
        }

        runtime.publishRimState(activeRimForMascots);
        if (anyRunning && !reduced && !document.hidden && cards.size > 0) {
          schedule();
        }
      };

      const schedule = () => {
        if (disposed || raf) return;
        raf = window.requestAnimationFrame(draw);
      };

      const onMove = (e) => {
        lastPtr.x = e.clientX;
        lastPtr.y = e.clientY;
        lastPtr.active = true;
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => {
          lastPtr.active = false;
          schedule();
        }, 2200);
        schedule();
      };

      const onLeave = () => {
        lastPtr.active = false;
        schedule();
      };

      const onFocus = () => schedule();
      const onVis = () => { if (!document.hidden) schedule(); };

      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(() => schedule());
      }
      if (typeof MutationObserver === 'function' && document.body) {
        mo = new MutationObserver(() => schedule());
        mo.observe(document.body, { childList: true, subtree: true });
      }

      document.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement?.addEventListener('mouseleave', onLeave, { passive: true });
      document.addEventListener('focusin', onFocus, { passive: true });
      document.addEventListener('focusout', onFocus, { passive: true });
      document.addEventListener('visibilitychange', onVis);
      window.addEventListener('blur', onLeave);
      const unsub = runtime.subscribe(() => schedule());
      schedule();

      return () => {
        disposed = true;
        unsub();
        if (raf) window.cancelAnimationFrame(raf);
        if (idleTimer) clearTimeout(idleTimer);
        document.removeEventListener('pointermove', onMove);
        document.documentElement?.removeEventListener('mouseleave', onLeave);
        document.removeEventListener('focusin', onFocus);
        document.removeEventListener('focusout', onFocus);
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('blur', onLeave);
        try { mo?.disconnect(); } catch { /* ignore */ }
        try { ro?.disconnect(); } catch { /* ignore */ }
        for (const card of [...cards.keys()]) detachCard(card);
        runtime.publishRimState(null);
      };
    }

    /* ─────────────── Conic Liftoff Shockwave + User Caustic Sweep ─────────────── */
    function startLiftoffController(runtime) {
      if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};
      let disposed = false;
      let ring = null;
      let mo = null;
      let lastBubble = null;
      let lastSendAt = 0;
      const timers = new Set();

      const isReduced = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const spawnRingAtCard = (card) => {
        if (disposed || isReduced() || !card || !document.body) return;
        const rect = card.getBoundingClientRect();
        if (rect.width < 20 || rect.height < 12) return;
        ring?.remove();
        const nextRing = document.createElement('div');
        nextRing.className = 'ap-liftoff-ring';
        nextRing.setAttribute('aria-hidden', 'true');
        nextRing.style.left = `${Math.round(rect.left + rect.width * 0.5)}px`;
        nextRing.style.top = `${Math.round(rect.top + 8)}px`;
        document.body.appendChild(nextRing);
        ring = nextRing;
        const tid = setTimeout(() => {
          timers.delete(tid);
          nextRing.remove();
          if (ring === nextRing) ring = null;
        }, 580);
        timers.add(tid);
      };

      const fireSend = (card) => {
        const snap = runtime.getSnapshot();
        if (!snap.settings.enabled || !snap.settings.spectralRing) return;
        lastSendAt = Date.now();
        spawnRingAtCard(card);
      };

      const onClick = (e) => {
        const btn = e.target instanceof Element ? e.target.closest('[data-composer-card] button') : null;
        if (!btn || btn.disabled || btn.hasAttribute('aria-haspopup')) return;
        if (btn.querySelector('svg[viewBox="0 0 16 16"] > rect')) return;
        const card = btn.closest('[data-composer-card]');
        if (card) fireSend(card);
      };

      const onKeyDown = (e) => {
        if (e.key !== 'Enter' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
        const card = e.target instanceof Element ? e.target.closest('[data-composer-card]') : null;
        if (!card) return;
        if (!e.target.closest('[contenteditable="true"], textarea')) return;
        const text = (e.target.textContent || e.target.value || '').trim();
        if (text) fireSend(card);
      };

      if (typeof MutationObserver === 'function' && document.body) {
        mo = new MutationObserver(() => {
          if (disposed || isReduced()) return;
          if (Date.now() - lastSendAt > 2400) return;
          const bubbles = document.querySelectorAll('[data-chat-flow-kind="user"] [data-message-bubble]');
          const newest = bubbles.length > 0 ? bubbles[bubbles.length - 1] : null;
          if (newest && newest !== lastBubble && !newest.hasAttribute('data-ap-caustic')) {
            lastBubble = newest;
            newest.setAttribute('data-ap-caustic', '1');
            const tid = setTimeout(() => {
              timers.delete(tid);
              try { newest.removeAttribute('data-ap-caustic'); } catch { /* ignore */ }
            }, 950);
            timers.add(tid);
          }
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }

      document.addEventListener('click', onClick, true);
      document.addEventListener('keydown', onKeyDown, true);

      return () => {
        disposed = true;
        document.removeEventListener('click', onClick, true);
        document.removeEventListener('keydown', onKeyDown, true);
        try { mo?.disconnect(); } catch { /* ignore */ }
        for (const t of timers) clearTimeout(t);
        timers.clear();
        ring?.remove();
      };
    }

    /* ─────────────── Five-Stage Velvet Ink-Fade Streaming (CSS.highlights) ─────────────── */
    function startVelvetStreamController(runtime) {
      if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};
      if (typeof CSS === 'undefined' || !CSS.highlights || typeof Highlight !== 'function') return () => {};

      let disposed = false;
      let mo = null;
      let raf = 0;
      let lastPaint = 0;
      const STAGES = 5;
      const DURATION_MS = 320;
      const STEP_MS = 56;
      const MAX_RANGES = 48;
      const hlNames = [0, 1, 2, 3, 4].map((i) => `ap-stream-f${i}`);
      const buckets = hlNames.map(() => new Highlight());
      const seenLen = new WeakMap();
      const entries = []; // { node, start, end, at }

      const isReduced = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const clearAll = () => {
        entries.length = 0;
        for (let i = 0; i < STAGES; i++) {
          buckets[i].clear();
          try { CSS.highlights.delete(hlNames[i]); } catch { /* ignore */ }
        }
      };

      const ensureRegistered = () => {
        for (let i = 0; i < STAGES; i++) {
          if (!CSS.highlights.has(hlNames[i])) CSS.highlights.set(hlNames[i], buckets[i]);
        }
      };

      const scanTextNodes = () => {
        const snap = runtime.getSnapshot().settings;
        if (!snap.enabled || !snap.velvetStream || isReduced()) {
          clearAll();
          return;
        }
        // Only apply color highlights where prose does not rely on gradient text-fill-color: transparent
        const proseUsesSolid = snap.rainbowMode === 'headings' || snap.rainbowMode === 'off';
        const roots = proseUsesSolid
          ? document.querySelectorAll('[data-chat-flow-kind="assistant-step"] [data-streaming="true"]')
          : document.querySelectorAll('[data-chat-flow-kind="assistant-step"] [data-streaming="true"] [data-variant="think"]');
        if (!roots || roots.length === 0) return;

        const now = performance.now();
        for (const root of roots) {
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            if (!node.data || !node.parentElement) continue;
            if (node.parentElement.closest('pre, code, script, style, svg')) continue;
            const len = node.data.length;
            const prev = seenLen.get(node);
            if (prev === undefined) {
              seenLen.set(node, len);
              if (len > 0 && entries.length < MAX_RANGES) {
                entries.push({ node, start: 0, end: len, at: now });
              }
            } else if (len > prev) {
              seenLen.set(node, len);
              if (entries.length < MAX_RANGES) {
                entries.push({ node, start: prev, end: len, at: now });
              }
            }
          }
        }
      };

      const tick = (now) => {
        raf = 0;
        if (disposed || document.hidden) return;
        if (now - lastPaint < STEP_MS && entries.length > 0) {
          raf = window.requestAnimationFrame(tick);
          return;
        }
        lastPaint = now;

        for (let i = 0; i < STAGES; i++) buckets[i].clear();
        let writeIdx = 0;
        for (let i = 0; i < entries.length; i++) {
          const item = entries[i];
          if (!item.node.isConnected) continue;
          const age = now - item.at;
          if (age >= DURATION_MS) continue;
          const stage = Math.min(STAGES - 1, Math.floor((age / DURATION_MS) * STAGES));
          const maxLen = item.node.data.length;
          if (item.start >= maxLen) continue;
          try {
            const r = document.createRange();
            r.setStart(item.node, item.start);
            r.setEnd(item.node, Math.min(item.end, maxLen));
            buckets[stage].add(r);
            entries[writeIdx++] = item;
          } catch { /* ignore */ }
        }
        entries.length = writeIdx;

        if (writeIdx > 0) {
          ensureRegistered();
          raf = window.requestAnimationFrame(tick);
        } else {
          for (let i = 0; i < STAGES; i++) {
            try { CSS.highlights.delete(hlNames[i]); } catch { /* ignore */ }
          }
        }
      };

      const schedule = () => {
        if (disposed || raf) return;
        scanTextNodes();
        if (entries.length > 0) raf = window.requestAnimationFrame(tick);
      };

      if (typeof MutationObserver === 'function' && document.body) {
        mo = new MutationObserver(() => schedule());
        mo.observe(document.body, { childList: true, characterData: true, subtree: true });
      }
      const unsub = runtime.subscribe(() => schedule());

      return () => {
        disposed = true;
        unsub();
        if (raf) window.cancelAnimationFrame(raf);
        try { mo?.disconnect(); } catch { /* ignore */ }
        clearAll();
      };
    }

    /* ─────────────── Long Code Block Collapsible Pill ─────────────── */
    function startCodeFoldController(runtime) {
      if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};
      let disposed = false;
      let mo = null;
      let raf = 0;
      const MIN_LINES = 28;

      const syncAll = () => {
        raf = 0;
        if (disposed) return;
        const s = runtime.getSnapshot().settings;
        const active = s.enabled && s.codeFold;
        const isZh = runtime.getSnapshot().locale === 'zh';

        const banners = document.querySelectorAll('[data-code-block-banner]');
        for (const banner of banners) {
          const wrap = banner.parentElement;
          const content = wrap?.parentElement?.querySelector?.('[data-code-block-content]') || wrap?.querySelector?.('[data-code-block-content]');
          const container = content?.parentElement;
          const pre = content?.querySelector?.('pre');
          const actions = banner.lastElementChild;
          const existingBtn = banner.querySelector('.ap-code-fold-btn');

          if (!active || !container || !pre || !actions || banner.closest('[data-streaming="true"]')) {
            if (existingBtn) existingBtn.remove();
            if (container) container.removeAttribute('data-ap-code-folded');
            continue;
          }

          const lineNodes = pre.querySelectorAll('.line').length;
          const lineCount = lineNodes > 0 ? lineNodes : (pre.textContent || '').split('\n').length;
          if (lineCount < MIN_LINES) {
            if (existingBtn) existingBtn.remove();
            container.removeAttribute('data-ap-code-folded');
            continue;
          }

          const folded = container.getAttribute('data-ap-code-folded') === '1';
          const label = folded
            ? (isZh ? `展开 (${lineCount} 行)` : `Expand (${lineCount})`)
            : (isZh ? `折叠 (${lineCount} 行)` : `Fold (${lineCount})`);

          if (existingBtn) {
            if (existingBtn.textContent !== label) existingBtn.textContent = label;
            existingBtn.setAttribute('aria-expanded', String(!folded));
          } else {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'ap-code-fold-btn';
            btn.textContent = label;
            btn.setAttribute('aria-expanded', String(!folded));
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const isNow = container.getAttribute('data-ap-code-folded') === '1';
              if (isNow) {
                container.removeAttribute('data-ap-code-folded');
                btn.textContent = isZh ? `折叠 (${lineCount} 行)` : `Fold (${lineCount})`;
                btn.setAttribute('aria-expanded', 'true');
              } else {
                container.setAttribute('data-ap-code-folded', '1');
                btn.textContent = isZh ? `展开 (${lineCount} 行)` : `Expand (${lineCount})`;
                btn.setAttribute('aria-expanded', 'false');
              }
            });
            actions.insertBefore(btn, actions.firstChild);
          }
        }
      };

      const schedule = () => {
        if (disposed || raf) return;
        raf = window.requestAnimationFrame(syncAll);
      };

      if (typeof MutationObserver === 'function' && document.body) {
        mo = new MutationObserver(() => schedule());
        mo.observe(document.body, { childList: true, subtree: true });
      }
      const unsub = runtime.subscribe(() => schedule());
      schedule();

      return () => {
        disposed = true;
        unsub();
        if (raf) window.cancelAnimationFrame(raf);
        try { mo?.disconnect(); } catch { /* ignore */ }
        for (const btn of document.querySelectorAll('.ap-code-fold-btn')) btn.remove();
        for (const el of document.querySelectorAll('[data-ap-code-folded]')) el.removeAttribute('data-ap-code-folded');
      };
    }

    function buildThemeOverrides(paletteKey) {
      const p = DARK_PALETTES[paletteKey] || DARK_PALETTES.codexDusk;
      return {
        '--dsw-alias-bg-base': { light: '#FBFAF7', dark: p.base },
        '--dsw-alias-bg-layer-1': { light: '#FFFFFF', dark: p.layer1 },
        '--dsw-alias-bg-layer-2': { light: '#F3F1EC', dark: p.layer2 },
        '--dsw-alias-bg-overlay': { light: '#ECE9E2', dark: p.overlay },
        '--dsw-alias-border-l1': { light: 'rgba(36, 41, 47, 0.08)', dark: p.border1 },
        '--dsw-alias-border-l2': { light: 'rgba(36, 41, 47, 0.14)', dark: p.border2 },
        '--dsw-alias-brand-primary': { light: '#1F5FBF', dark: p.accent },
        '--dsw-alias-label-primary': { light: '#24292F', dark: p.fg },
        '--dsw-alias-label-secondary': { light: '#57606A', dark: p.fgMuted },
        '--dsw-alias-state-error-primary': { light: '#CF222E', dark: p.error },
        '--dsw-alias-state-idle-primary': { light: '#8C959F', dark: p.fgTertiary },
        '--dsw-alias-state-success-primary': { light: '#1A7F37', dark: p.success },
        '--dsw-alias-state-warn-primary': { light: '#9A6700', dark: p.warn },
        '--dsw-specific-sidebar-fill': { light: '#F3F1EC', dark: p.sidebar },
      };
    }

    function getGradients(vibrancy, angle, strength, paletteKey) {
      const p = DARK_PALETTES[paletteKey] || DARK_PALETTES.obsidianPrism;
      const mixStops = (stops, fgFallback) =>
        stops.map((c) => `color-mix(in oklab, ${c} ${strength}%, var(--dsw-alias-label-primary, ${fgFallback}))`).join(', ');

      const darkSets = {
        pastel:   ['#FFD1E8', '#FFE0D1', '#FFF6C8', '#DCFFCA', '#BFF8FF', '#C7E2FF', '#DDD0FF', '#FFD1E8'],
        balanced: ['#F9A8D4', '#FDBA74', '#FDE047', '#86EFAC', '#67E8F9', '#93C5FD', '#C4B5FD', '#F9A8D4'],
        vivid:    ['#F472B6', '#FB923C', '#FACC15', '#34D399', '#22D3EE', '#60A5FA', '#A78BFA', '#F472B6'],
      };
      const lightSets = {
        pastel:   ['#9F2B56', '#9D481B', '#796012', '#3B6F1B', '#116F61', '#1D5B94', '#5841A6', '#862F90', '#9F2B56'],
        balanced: ['#A3214F', '#A8430F', '#806400', '#3F7A12', '#0A7A66', '#16639F', '#5A3FB8', '#8F2C9A', '#A3214F'],
        vivid:    ['#B4235A', '#C2410C', '#9A6700', '#1A7F37', '#0B7568', '#1F5FBF', '#7B3FC4', '#B4235A'],
      };

      const dStops = darkSets[vibrancy] || darkSets.balanced;
      const lStops = lightSets[vibrancy] || lightSets.balanced;
      const headStrength = Math.min(100, strength + 34);

      return {
        darkHeading:  `linear-gradient(${angle}deg, ${dStops.map((c) => `color-mix(in oklab, ${c} ${headStrength}%, ${p.fg})`).join(', ')})`,
        lightHeading: `linear-gradient(${angle}deg, ${lStops.map((c) => `color-mix(in oklab, ${c} ${headStrength}%, #24292F)`).join(', ')})`,
        darkProse:    `linear-gradient(${angle}deg, ${mixStops(dStops, p.fg)})`,
        lightProse:   `linear-gradient(${angle}deg, ${mixStops(lStops, '#24292F')})`,
      };
    }

    function buildRuntimeCss(cfg) {
      if (!cfg.enabled) return '';
      const p = DARK_PALETTES[cfg.palette] || DARK_PALETTES.codexDusk;
      const grad = getGradients(cfg.rainbowVibrancy, cfg.gradientAngle, cfg.rainbowStrength, cfg.palette);
      const glowScale = (cfg.glowIntensity / 100).toFixed(2);
      const speedSec = `${cfg.flowSpeed}s`;
      const blurPx = `${cfg.glassBlur}px`;
      const opacityPct = Math.round(cfg.glassOpacity);

      const parts = [];

      parts.push(`
@property --prism-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

@keyframes ap-prism-flow {
  0%   { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}

@keyframes ap-prism-spin {
  to { --prism-angle: 360deg; }
}

@keyframes ap-prism-caret {
  0%, 100% { opacity: 0.92; transform: scaleY(1); }
  50%      { opacity: 0.30; transform: scaleY(0.84); }
}

@keyframes ap-glass-pullup {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.975);
  }
}

@keyframes ap-glass-dialog-pop {
  from {
    opacity: 0;
    transform: scale(0.965) translateY(6px);
  }
}

@keyframes ap-sonar-sweep {
  0%   { transform: translateX(-120%); opacity: 0; }
  25%  { opacity: 0.95; }
  75%  { opacity: 0.7; }
  100% { transform: translateX(140%); opacity: 0; }
}

@keyframes ap-hero-beam-pulse {
  0%, 100% { opacity: 0.72; }
  50%      { opacity: 1; }
}

@keyframes ap-liftoff-ring {
  0%   { opacity: 0; transform: translate3d(0, 4px, 0) scale(0.28); }
  22%  { opacity: 0.94; }
  100% { opacity: 0; transform: translate3d(0, -18px, 0) scale(1.6); }
}

@keyframes ap-caustic-sweep {
  0%   { opacity: 0; transform: translate3d(160%, 0, 0); }
  14%  { opacity: 1; }
  82%  { opacity: 0.9; }
  100% { opacity: 0; transform: translate3d(0, 0, 0); }
}

@keyframes ap-orbit-spin {
  to { transform: rotate(360deg); }
}

@keyframes ap-star-pulse {
  0%, 100% { transform: scale(0.84); opacity: 0.82; }
  50%      { transform: scale(1.16); opacity: 1; }
}

:root {
  --prism-flow-speed: ${speedSec};
  --prism-glass-blur: ${blurPx};
  --prism-glow-scale: ${glowScale};
  --prism-spectrum-h: linear-gradient(90deg, ${p.accent3}, ${p.accent}, ${p.success}, ${p.accent2}, ${p.error}, ${p.accent3});
  --prism-spectrum-v: linear-gradient(180deg, ${p.accent3}, ${p.accent}, ${p.success});
}
`);

      parts.push(`
:root:root body[data-ds-dark-theme] {
  --prism-heading-grad: ${grad.darkHeading};
  --prism-prose-grad: ${grad.darkProse};
  --prism-link: ${p.accent};
  --prism-inline-code-fg: ${p.accent};
  --prism-inline-code-bg: color-mix(in oklab, ${p.accent} 10%, ${p.layer1});
  --prism-inline-code-border: color-mix(in oklab, ${p.accent3} 28%, transparent);
  --prism-glass-edge: rgba(255, 255, 255, 0.11);
  --prism-glow-cyan: color-mix(in oklab, ${p.accent} 40%, transparent);
  --prism-glow-violet: color-mix(in oklab, ${p.accent3} 36%, transparent);
  --ap-reveal-color: rgba(255, 255, 255, 0.085);

  --dsw-alias-bg-base: ${p.base};
  --dsw-alias-bg-document-preview: ${p.base};
  --dsw-alias-bg-document-selection: color-mix(in oklab, ${p.accent} 28%, transparent);
  --dsw-alias-label-document-preview: ${p.fgMuted};
  --dsw-alias-bg-layer-1: ${p.layer1};
  --dsw-alias-bg-layer-2: ${p.layer2};
  --dsw-alias-bg-layer-3: ${p.layer3};
  --dsw-alias-bg-overlay: ${p.overlay};
  --dsw-alias-bg-module-platform: color-mix(in oklab, ${p.accent} 12%, transparent);
  --dsw-alias-bg-multi-select: ${p.layer2};
  --dsw-alias-bg-skeleton: rgba(255, 255, 255, 0.06);
  --dsw-alias-bg-mask-1: rgba(8, 10, 18, 0.56);
  --dsw-alias-bg-mask-2: rgba(8, 10, 18, 0.34);
  --dsw-alias-bg-mask-3: rgba(8, 10, 18, 0.68);
  --dsw-alias-bg-mask-drop: rgba(14, 18, 30, 0.76);

  --dsw-alias-border-l1: ${p.border1};
  --dsw-alias-border-l2: ${p.border2};
  --dsw-alias-border-l2-darkmode-thin: ${p.border1};
  --dsw-alias-border-l3: ${p.border3};
  --dsw-alias-border-l4: ${p.border4};
  --dsw-alias-border-selected: ${p.accent};

  --dsw-alias-card-fill: ${p.layer1};
  --dsw-alias-card-fill-hover: ${p.layer2};
  --dsw-alias-card-tile-fill: rgba(255, 255, 255, 0.045);
  --dsw-alias-settings-card-fill: ${p.layer1};
  --dsw-alias-settings-card-stroke: ${p.border2};
  --dsw-alias-turn-trigger-bg: rgba(255, 255, 255, 0.04);
  --dsw-alias-turn-trigger-bg-hover: rgba(255, 255, 255, 0.08);

  --dsw-specific-sidebar-fill: ${p.sidebar};
  --dsw-specific-sidebar-nav-item-active: color-mix(in oklab, ${p.accent3} 14%, ${p.sidebar});
  --dsw-specific-sidebar-nav-item-active-accent: color-mix(in oklab, ${p.accent} 16%, ${p.sidebar});
  --dsw-specific-input-major: color-mix(in oklab, ${p.layer1} 84%, transparent);
  --dsw-specific-login-input: ${p.sidebar};
  --dsw-specific-selector: ${p.layer2};
  --dsw-specific-tip: ${p.layer2};
  --dsw-specific-bubble: color-mix(in oklab, ${p.accent} 14%, ${p.base});
  --dsw-specific-bubble-highlight: color-mix(in oklab, ${p.accent} 24%, ${p.base});
  --dsw-specific-guide-hero: ${p.layer3};
  --dsw-specific-sidebar-right-flash: color-mix(in oklab, ${p.accent} 20%, transparent);

  --dsw-alias-brand-primary: ${p.accent};
  --dsw-alias-brand-primary-invert: ${p.base};
  --dsw-alias-brand-text: ${p.fg};
  --dsw-alias-brand-primary-new-colorprimary-new-color: ${p.accent};
  --dsw-alias-state-business-primary: ${p.accent};
  --dsw-alias-state-business-tertiary: color-mix(in oklab, ${p.accent} 16%, ${p.base});
  --dsw-alias-link: ${p.accent};
  --dsw-alias-label-deep-diving: color-mix(in oklab, ${p.accent} 70%, ${p.fgMuted});
  --dsw-alias-label-deep-diving-shimmer: ${p.accent};

  --dsw-alias-label-primary: ${p.fg};
  --dsw-alias-label-primary-bluish: ${p.fg};
  --dsw-alias-label-primary-dimmed: color-mix(in oklab, ${p.fg} 92%, ${p.base});
  --dsw-alias-label-primary-foreground: ${p.base};
  --dsw-alias-label-primary-inverted: ${p.sidebar};
  --dsw-alias-label-secondary: ${p.fgMuted};
  --dsw-alias-label-tertiary: ${p.fgTertiary};
  --dsw-alias-label-caption: ${p.fgTertiary};
  --dsw-alias-label-dimmed: color-mix(in oklab, ${p.fg} 32%, ${p.base});
  --dsw-alias-label-on-color: #FFFFFF;
  --dsw-alias-menu-icon: ${p.fgMuted};

  --dsw-alias-button-contrast-fill: ${p.fg};
  --dsw-alias-button-elevated-fill: ${p.layer2};
  --dsw-alias-button-floating-fill: ${p.layer1};
  --dsw-alias-button-floating-hover: ${p.layer2};
  --dsw-alias-button-info-fill: ${p.accent};
  --dsw-alias-button-info-hover: color-mix(in oklab, ${p.accent} 85%, white);
  --dsw-alias-button-primary-dimmed: ${p.layer2};
  --dsw-alias-button-primary-hover: color-mix(in oklab, ${p.accent} 88%, white);
  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.065);
  --dsw-alias-interactive-bg-active: rgba(255, 255, 255, 0.12);
  --dsw-alias-interactive-bg-hover-accent: color-mix(in oklab, ${p.accent3} 20%, transparent);
  --dsw-alias-interactive-bg-hover-solid: ${p.layer2};

  --dsw-alias-markdown-code-block: ${p.codeBg};
  --dsw-alias-markdown-code-block-banner: ${p.codeBanner};
  --dsw-alias-markdown-code-segment-selected: ${p.layer2};
  --dsw-alias-markdown-code-segment-unselected: ${p.codeBg};
  --dsw-alias-markdown-inline-code: color-mix(in oklab, ${p.accent} 10%, ${p.layer1});
  --dsw-alias-markdown-citation: ${p.layer2};
  --dsw-alias-markdown-placeholder: ${p.layer1};
  --dsw-alias-markdown-tag: ${p.layer2};

  --dsw-alias-scrollbar-bg-l1: rgba(255, 255, 255, 0.14);
  --dsw-alias-scrollbar-bg-l2: rgba(255, 255, 255, 0.20);
  --dsw-alias-scrollbar-hover-l1: rgba(255, 255, 255, 0.28);
  --dsw-alias-scrollbar-hover-l2: rgba(255, 255, 255, 0.34);

  --dsw-alias-state-done-primary: ${p.accent3};
  --dsw-alias-state-error-primary: ${p.error};
  --dsw-alias-state-error-secondary: ${p.error};
  --dsw-alias-state-idle-primary: ${p.fgTertiary};
  --dsw-alias-state-success-primary: ${p.success};
  --dsw-alias-state-success-secondary: ${p.success};
  --dsw-alias-state-warn-primary: ${p.warn};
  --dsw-alias-state-warn-secondary: ${p.warn};

  --dsw-alias-toast-bg: ${p.layer2};
  --dsw-alias-toast-label: ${p.fg};
  --dsw-alias-toast-action: ${p.accent};
  --dsw-alias-tooltip-bg: ${p.layer3};
  --dsw-alias-tooltip-label: ${p.fg};
  --dsw-alias-hovercard-bg: ${p.layer2};
  --dsw-alias-hovercard-label-primary: ${p.fg};
  --dsw-alias-hovercard-label-secondary: ${p.fgMuted};
  --dsw-alias-hovercard-label-tertiary: ${p.fgTertiary};
  --dsw-alias-hovercard-state-done: ${p.accent3};
  --dsw-alias-hovercard-state-error: ${p.error};
  --dsw-alias-trajectory-accent: ${p.accent};
  --dsw-alias-chart-messages: ${p.accent};
  --dsw-alias-chart-system: ${p.fgTertiary};
  --dsw-alias-chart-tools: ${p.accent3};
  --dsw-linear-gradient-think: linear-gradient(180deg, ${p.base} 20%, rgba(0, 0, 0, 0) 100%);
  --dsw-linear-think-select: linear-gradient(180deg, ${p.layer2} 20%, rgba(0, 0, 0, 0) 100%);

  --shiki-background: transparent;
  --shiki-foreground: ${p.fg};
  --shiki-token-keyword: ${p.shiki.kw};
  --shiki-token-function: ${p.shiki.fn};
  --shiki-token-parameter: ${p.shiki.param};
  --shiki-token-constant: ${p.shiki.const};
  --shiki-token-string: ${p.shiki.str};
  --shiki-token-string-expression: ${p.shiki.strExpr};
  --shiki-token-comment: ${p.shiki.comment};
  --shiki-token-punctuation: ${p.shiki.punct};
  --shiki-token-link: ${p.shiki.link};

  color-scheme: dark;
}

:root:root body:not([data-ds-dark-theme]) {
  --prism-heading-grad: ${grad.lightHeading};
  --prism-prose-grad: ${grad.lightProse};
  --prism-link: #1F5FBF;
  --prism-inline-code-fg: #7B3FC4;
  --prism-inline-code-bg: rgba(123, 63, 196, 0.08);
  --prism-inline-code-border: rgba(31, 95, 191, 0.22);
  --prism-glass-edge: rgba(255, 255, 255, 0.72);
  --prism-glow-cyan: rgba(31, 95, 191, 0.22);
  --prism-glow-violet: rgba(123, 63, 196, 0.20);
  --ap-reveal-color: rgba(0, 0, 0, 0.055);

  --dsw-alias-bg-base: #FBFAF7;
  --dsw-alias-bg-document-preview: #F3F1EC;
  --dsw-alias-bg-document-selection: rgba(31, 95, 191, 0.18);
  --dsw-alias-label-document-preview: #57606A;
  --dsw-alias-bg-layer-1: #FFFFFF;
  --dsw-alias-bg-layer-2: #F3F1EC;
  --dsw-alias-bg-layer-3: #ECE9E2;
  --dsw-alias-bg-overlay: #ECE9E2;
  --dsw-alias-bg-module-platform: rgba(31, 95, 191, 0.08);
  --dsw-alias-bg-multi-select: #F0EDE6;
  --dsw-alias-bg-skeleton: rgba(36, 41, 47, 0.06);

  --dsw-alias-border-l1: rgba(36, 41, 47, 0.07);
  --dsw-alias-border-l2: rgba(36, 41, 47, 0.13);
  --dsw-alias-border-l3: rgba(36, 41, 47, 0.18);
  --dsw-alias-border-l4: rgba(36, 41, 47, 0.24);
  --dsw-alias-border-selected: #1F5FBF;

  --dsw-alias-card-fill: #FFFFFF;
  --dsw-alias-card-fill-hover: #F5F3EE;
  --dsw-alias-card-tile-fill: rgba(255, 255, 255, 0.74);
  --dsw-alias-settings-card-fill: #FFFFFF;
  --dsw-alias-settings-card-stroke: rgba(36, 41, 47, 0.14);

  --dsw-specific-sidebar-fill: #F3F1EC;
  --dsw-specific-sidebar-nav-item-active: rgba(31, 95, 191, 0.10);
  --dsw-specific-sidebar-nav-item-active-accent: rgba(123, 63, 196, 0.12);
  --dsw-specific-input-major: rgba(255, 255, 255, 0.86);
  --dsw-specific-login-input: #FBFAF7;
  --dsw-specific-selector: #F3F1EC;
  --dsw-specific-tip: #F3F1EC;
  --dsw-specific-bubble: rgba(31, 95, 191, 0.08);
  --dsw-specific-bubble-highlight: rgba(123, 63, 196, 0.14);
  --dsw-specific-guide-hero: #E6E2D8;

  --dsw-alias-brand-primary: #1F5FBF;
  --dsw-alias-brand-primary-invert: #FFFFFF;
  --dsw-alias-brand-text: #24292F;
  --dsw-alias-state-business-primary: #1F5FBF;
  --dsw-alias-link: #1F5FBF;

  --dsw-alias-label-primary: #24292F;
  --dsw-alias-label-primary-bluish: #24292F;
  --dsw-alias-label-primary-dimmed: #32383F;
  --dsw-alias-label-primary-foreground: #FFFFFF;
  --dsw-alias-label-primary-inverted: #FFFFFF;
  --dsw-alias-label-secondary: #57606A;
  --dsw-alias-label-tertiary: #6E7781;
  --dsw-alias-label-caption: #8C959F;
  --dsw-alias-menu-icon: #424A53;

  --dsw-alias-button-info-fill: #1F5FBF;
  --dsw-alias-button-info-hover: #2B6DD0;
  --dsw-alias-interactive-bg-hover: rgba(36, 41, 47, 0.06);
  --dsw-alias-interactive-bg-active: rgba(31, 95, 191, 0.12);

  --dsw-alias-markdown-code-block: #F4F2EC;
  --dsw-alias-markdown-code-block-banner: #EBE8E0;
  --dsw-alias-markdown-code-segment-selected: #FFFFFF;
  --dsw-alias-markdown-code-segment-unselected: #EBE8E0;
  --dsw-alias-markdown-inline-code: rgba(123, 63, 196, 0.08);

  --dsw-alias-scrollbar-bg-l1: rgba(36, 41, 47, 0.16);
  --dsw-alias-scrollbar-bg-l2: rgba(36, 41, 47, 0.22);
  --dsw-alias-scrollbar-hover-l1: rgba(36, 41, 47, 0.30);
  --dsw-alias-scrollbar-hover-l2: rgba(36, 41, 47, 0.36);

  --dsw-alias-state-done-primary: #7B3FC4;
  --dsw-alias-state-error-primary: #CF222E;
  --dsw-alias-state-success-primary: #1A7F37;
  --dsw-alias-state-warn-primary: #9A6700;
  --dsw-linear-gradient-think: linear-gradient(180deg, #FBFAF7 20%, rgba(251, 250, 247, 0) 100%);
  --dsw-linear-think-select: linear-gradient(180deg, #F3F1EC 20%, rgba(243, 241, 236, 0) 100%);

  --shiki-background: transparent;
  --shiki-foreground: #24292F;
  --shiki-token-keyword: #B4235A;
  --shiki-token-function: #1F5FBF;
  --shiki-token-parameter: #8A6200;
  --shiki-token-constant: #A04F00;
  --shiki-token-string: #3B7A1C;
  --shiki-token-string-expression: #0B7568;
  --shiki-token-comment: #6A737D;
  --shiki-token-punctuation: #5B6370;
  --shiki-token-link: #7B3FC4;

  color-scheme: light;
}

:root:root body[data-ds-dark-theme] ::selection {
  background: color-mix(in oklab, ${p.accent} 32%, transparent);
  color: #FFFFFF;
  -webkit-text-fill-color: #FFFFFF;
}
:root:root body:not([data-ds-dark-theme]) ::selection {
  background: rgba(31, 95, 191, 0.20);
  color: #24292F;
  -webkit-text-fill-color: #24292F;
}
`);

      /* Conversation stage isolation + layered atmospheric aurora + translucent bottom composer fade */
      if (cfg.ambientAurora || cfg.matrixRipple) {
        parts.push(`
:root:root body [data-conversation-content] {
  isolation: isolate;
}

:root:root body[data-ds-dark-theme] [data-conversation-content] {
  background-image:
    radial-gradient(640px 360px at 14% 6%, ${p.aurora1}, transparent 72%),
    radial-gradient(580px 340px at 88% 14%, ${p.aurora2}, transparent 74%);
}

:root:root body:not([data-ds-dark-theme]) [data-conversation-content] {
  background-image:
    radial-gradient(620px 360px at 14% 6%, rgba(123, 63, 196, 0.045), transparent 72%),
    radial-gradient(560px 340px at 88% 14%, rgba(31, 95, 191, 0.045), transparent 74%);
}

/* Keep the bottom horizon WebGL2 aurora & matrix stars breathing cleanly behind the composer */
:root:root body [data-phase="active"] [data-composer-seat] {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--dsw-alias-bg-base) 0%, transparent) 0px,
    color-mix(in oklab, var(--dsw-alias-bg-base) 26%, transparent) 44px
  );
}

:root:root body[data-ds-dark-theme] [data-composer-card] {
  background-color: color-mix(in oklab, ${p.layer1} 74%, transparent) !important;
  background-image: linear-gradient(172deg, rgba(255, 255, 255, 0.055), rgba(160, 185, 245, 0.014) 38%, rgba(8, 10, 16, 0.28));
  border: 1px solid rgba(218, 228, 255, 0.13);
  backdrop-filter: blur(20px) saturate(165%);
  -webkit-backdrop-filter: blur(20px) saturate(165%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    0 18px 46px -12px rgba(0, 0, 0, 0.68),
    0 2px 8px -2px rgba(0, 0, 0, 0.42);
}

:root:root body:not([data-ds-dark-theme]) [data-composer-card] {
  background-color: rgba(255, 255, 255, 0.80) !important;
  background-image: linear-gradient(176deg, rgba(255, 255, 255, 0.96), rgba(241, 246, 255, 0.56));
  border: 1px solid rgba(15, 23, 42, 0.14);
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.96),
    0 12px 32px -10px rgba(15, 23, 42, 0.16);
}

/* Smooth top scroll fade mask & slim obsidian scrollbars */
[data-conversation-scroll] {
  -webkit-mask-image: linear-gradient(180deg, transparent 0px, #000 18px, #000 100%);
  mask-image: linear-gradient(180deg, transparent 0px, #000 18px, #000 100%);
}
`);
      }

      if (cfg.rainbowMode !== 'off') {
        const excludeSubtrees = ':not([data-variant="think"] *):not([data-code-block-content] *):not([data-diff] *)';
        const headingTargets = [1, 2, 3, 4, 5, 6].map(
          (lvl) => `[data-chat-flow-kind="assistant-step"] h${lvl}${excludeSubtrees}`
        );
        const proseTargets = ['p', 'li', 'td', 'th'].map(
          (tag) => `[data-chat-flow-kind="assistant-step"] ${tag}${excludeSubtrees}`
        );
        const isFlow = cfg.rainbowMode === 'flow';
        const isHeadingsOnly = cfg.rainbowMode === 'headings';

        parts.push(`
[data-chat-flow-kind="assistant-step"] blockquote${excludeSubtrees} {
  position: relative;
  border-left: none;
  margin: 12px 0;
  padding: 8px 16px 8px 16px;
  border-radius: 3px 10px 10px 3px;
  background-image: linear-gradient(90deg, color-mix(in oklab, ${p.accent3} 9%, rgba(255, 255, 255, 0.025)) 0%, rgba(255, 255, 255, 0.02) 72%, transparent 100%);
}

[data-chat-flow-kind="assistant-step"] blockquote${excludeSubtrees}::before {
  content: '';
  position: absolute;
  left: 0;
  top: 4px;
  bottom: 4px;
  width: 2.5px;
  border-radius: 999px;
  background: var(--prism-spectrum-v);
  box-shadow: 0 0 calc(8px * var(--prism-glow-scale)) var(--prism-glow-cyan);
}

${headingTargets.join(',\n')} {
  background-image: var(--prism-heading-grad);
  background-size: ${isFlow || isHeadingsOnly ? '200% 100%' : '100% 100%'};
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  ${isFlow || isHeadingsOnly ? 'animation: ap-prism-flow var(--prism-flow-speed) linear infinite;' : ''}
  ${cfg.textGlow ? 'filter: drop-shadow(0 0 calc(6px * var(--prism-glow-scale)) var(--prism-glow-cyan));' : ''}
}
`);

        if (isHeadingsOnly) {
          parts.push(`
[data-chat-flow-kind="assistant-step"] p${excludeSubtrees} > strong,
[data-chat-flow-kind="assistant-step"] li${excludeSubtrees} > strong {
  background-image: var(--prism-heading-grad);
  background-size: 200% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: ap-prism-flow var(--prism-flow-speed) linear infinite;
}
`);
        } else {
          parts.push(`
${proseTargets.join(',\n')} {
  background-image: var(--prism-prose-grad);
  background-size: ${isFlow ? '200% 100%' : '100% 100%'};
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  ${isFlow ? 'animation: ap-prism-flow var(--prism-flow-speed) linear infinite;' : ''}
}

[data-chat-flow-kind="assistant-step"] li${excludeSubtrees}::marker {
  color: var(--dsw-alias-brand-primary);
  -webkit-text-fill-color: var(--dsw-alias-brand-primary);
}
`);
        }

        parts.push(`
[data-chat-flow-kind="assistant-step"] [data-code-block-content],
[data-chat-flow-kind="assistant-step"] [data-code-block-content] *,
[data-chat-flow-kind="assistant-step"] [data-diff],
[data-chat-flow-kind="assistant-step"] [data-diff] *,
[data-chat-flow-kind="assistant-step"] pre,
[data-chat-flow-kind="assistant-step"] pre *,
[data-chat-flow-kind="assistant-step"] .katex,
[data-chat-flow-kind="assistant-step"] .katex *,
[data-chat-flow-kind="assistant-step"] [data-ref-chip],
[data-chat-flow-kind="assistant-step"] [data-ref-chip] *,
[data-chat-flow-kind="assistant-step"] mark,
[data-chat-flow-kind="assistant-step"] mark *,
[data-chat-flow-kind="assistant-step"] kbd,
[data-chat-flow-kind="assistant-step"] kbd *,
[data-chat-flow-kind="assistant-step"] button,
[data-chat-flow-kind="assistant-step"] button *,
[data-chat-flow-kind="assistant-step"] svg,
[data-chat-flow-kind="assistant-step"] img {
  -webkit-text-fill-color: currentColor;
  background-clip: border-box;
  -webkit-background-clip: border-box;
  background-image: none;
  animation: none;
  filter: none;
}

[data-chat-flow-kind="assistant-step"] [data-ref-chip],
[data-chat-flow-kind="assistant-step"] [data-ref-chip] * {
  -webkit-text-fill-color: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-state-business-primary);
}

[data-chat-flow-kind="assistant-step"] :is(p, li, blockquote, td, th, h1, h2, h3, h4, h5, h6)${excludeSubtrees} a,
[data-chat-flow-kind="assistant-step"] :is(p, li, blockquote, td, th, h1, h2, h3, h4, h5, h6)${excludeSubtrees} a * {
  -webkit-text-fill-color: var(--prism-link);
  color: var(--prism-link);
  background-clip: border-box;
  -webkit-background-clip: border-box;
  background-image: none;
  animation: none;
}

[data-chat-flow-kind="assistant-step"] :is(p, li, blockquote, td, th, h1, h2, h3, h4, h5, h6)${excludeSubtrees} a {
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--prism-link) 45%, transparent);
  text-underline-offset: 3px;
}

[data-chat-flow-kind="assistant-step"] code:not(pre code)${excludeSubtrees},
[data-chat-flow-kind="assistant-step"] code:not(pre code)${excludeSubtrees} * {
  -webkit-text-fill-color: var(--prism-inline-code-fg);
  color: var(--prism-inline-code-fg);
  background-image: none;
  animation: none;
  filter: none;
}

[data-chat-flow-kind="assistant-step"] code:not(pre code)${excludeSubtrees} {
  background-color: var(--prism-inline-code-bg);
  background-clip: padding-box;
  -webkit-background-clip: padding-box;
  border: 1px solid var(--prism-inline-code-border);
  border-radius: 5px;
  padding: 1px 6px;
}
`);
      }

      if (cfg.codeGlow) {
        parts.push(`
:has([data-code-block-banner]):has(> [data-code-block-content]),
[data-diff] {
  border: 1px solid var(--dsw-alias-border-l2);
  border-top: 2px solid transparent;
  background-image:
    linear-gradient(var(--dsw-alias-markdown-code-block), var(--dsw-alias-markdown-code-block)),
    var(--prism-spectrum-h);
  background-origin: border-box;
  background-clip: padding-box, border-box;
  background-size: auto, 200% 100%;
  animation: ap-prism-flow var(--prism-flow-speed) linear infinite;
  overflow: clip;
}

:root:root body[data-ds-dark-theme] [data-code-block-content] pre.shiki .line > span,
:root:root body[data-ds-dark-theme] [data-diff] pre.shiki .line > span,
:root:root body[data-ds-dark-theme] [data-diff] .line > span {
  text-shadow: 0 0 calc(8px * var(--prism-glow-scale)) color-mix(in srgb, currentColor 42%, transparent);
}
`);
      }

      if (cfg.frostedGlass) {
        const tintExpr = `color-mix(in oklab, var(--dsw-alias-bg-layer-2) ${opacityPct}%, transparent)`;
        const specificBg = cfg.glassNoise ? `${noiseDataUri()}, linear-gradient(${tintExpr}, ${tintExpr})` : tintExpr;
        const filterExpr = `blur(${blurPx}) saturate(160%)`;

        parts.push(`
html:root:root body {
  --dsw-menu-surface-fill: ${tintExpr};
  --dsw-specific-menu: ${specificBg};
  --dsw-menu-backdrop-filter: ${filterExpr};
}

:is([role="listbox"]:not([data-menu-material] *), [role="menu"]:not([data-menu-material] *), [data-shortcut-modal="settings"], .ap-telemetry-panel, .ap-vial-popover) {
  backdrop-filter: var(--dsw-menu-backdrop-filter);
  -webkit-backdrop-filter: var(--dsw-menu-backdrop-filter);
  background: var(--dsw-specific-menu);
  box-shadow:
    inset 0 1px 0 var(--prism-glass-edge),
    0 16px 40px -10px rgba(4, 6, 18, 0.42);
}

:root:root body:not([data-ds-dark-theme]) :is([role="listbox"]:not([data-menu-material] *), [role="menu"]:not([data-menu-material] *), [data-shortcut-modal="settings"], .ap-telemetry-panel, .ap-vial-popover) {
  box-shadow:
    inset 0 1px 0 var(--prism-glass-edge),
    0 12px 32px -6px rgba(36, 41, 47, 0.16);
}

@media (prefers-reduced-transparency: reduce) {
  html:root:root body {
    --dsw-menu-backdrop-filter: none;
    --dsw-specific-menu: var(--dsw-alias-bg-layer-2);
    --dsw-menu-surface-fill: var(--dsw-alias-bg-layer-2);
  }
}
`);
      }

      if (cfg.glassReveal) {
        parts.push(`
:where([data-menu-material], [role="listbox"]:not([data-menu-material] *), [role="menu"]:not([data-menu-material] *), .ap-telemetry-panel, .ap-vial-popover) {
  animation: ap-glass-pullup 220ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

:where([role="dialog"]:not(.ap-telemetry-panel):not(.ap-vial-popover), [data-shortcut-modal="settings"]) {
  animation: ap-glass-dialog-pop 240ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
}
`);
      }

      if (cfg.pointerReveal) {
        parts.push(`
[data-ap-reveal="true"] {
  background-image: radial-gradient(
    circle 120px at var(--ap-rx, 50%) var(--ap-ry, 50%),
    var(--ap-reveal-color),
    transparent 100%
  );
}
`);
      }

      if (cfg.spectralRing) {
        parts.push(`
/* Sleek Obsidian Sidebar Vertical Light-Bars + Running Sonar Wash */
[role="tree"] [role="treeitem"][data-row-key^="session:"][aria-selected="true"],
[role="tree"] [role="treeitem"][data-row-key^="session:"]:has([data-state="ongoing"]) {
  position: relative;
  overflow: hidden;
  border-radius: var(--dsw-radius-md);
}

[role="tree"] [role="treeitem"][data-row-key^="session:"][aria-selected="true"]:not([class*="drop"]) {
  background-color: rgba(255, 255, 255, 0.068) !important;
  background-image: radial-gradient(62% 135% at 0% 50%, color-mix(in oklab, ${p.accent} 16%, transparent), transparent 72%) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    inset 0 0 0 1px rgba(255, 255, 255, 0.085),
    0 2px 10px -4px rgba(0, 0, 0, 0.52);
}

:root:root body:not([data-ds-dark-theme]) [role="tree"] [role="treeitem"][data-row-key^="session:"][aria-selected="true"]:not([class*="drop"]) {
  background-color: rgba(255, 255, 255, 0.88) !important;
  background-image: radial-gradient(62% 135% at 0% 50%, rgba(37, 99, 235, 0.11), transparent 72%) !important;
  box-shadow:
    inset 0 1px 0 #ffffff,
    inset 0 0 0 1px rgba(15, 23, 42, 0.09),
    0 2px 8px -4px rgba(15, 23, 42, 0.12);
}

[role="tree"] [role="treeitem"][data-row-key^="session:"][aria-selected="true"]:not(:has([data-state="ongoing"])):not([class*="drop"])::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 6px;
  bottom: 6px;
  width: 2.5px;
  border-radius: 999px;
  pointer-events: none;
  background: linear-gradient(180deg, ${p.accent}, ${p.accent3});
  box-shadow: 0 0 9px color-mix(in oklab, ${p.accent} 70%, transparent), 0 0 3px rgba(255, 255, 255, 0.35);
}

[role="tree"] [role="treeitem"][data-row-key^="session:"]:has([data-state="ongoing"]):not([class*="drop"])::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 6px;
  bottom: 6px;
  width: 2.5px;
  border-radius: 999px;
  pointer-events: none;
  background: linear-gradient(180deg, #FBBC04, #EA4335 20%, #9B72CB 45%, #5CC6FC 72%, #3186FF);
  box-shadow: 0 0 9px color-mix(in oklab, ${p.accent} 65%, transparent);
}

[role="tree"] [role="treeitem"][data-row-key^="session:"]:has([data-state="ongoing"]):not([class*="drop"])::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(90deg, transparent 0%, color-mix(in oklab, ${p.accent} 16%, transparent) 50%, transparent 100%);
  animation: ap-sonar-sweep 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

[data-composer-card] {
  position: relative;
  transition: box-shadow 0.25s ease, border-color 0.25s ease;
}

[data-composer-card]:focus-within {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 0 0 1px color-mix(in oklab, ${p.accent} 44%, transparent),
    0 0 calc(20px * var(--prism-glow-scale)) var(--prism-glow-cyan),
    0 0 calc(34px * var(--prism-glow-scale)) var(--prism-glow-violet),
    0 18px 46px -12px rgba(0, 0, 0, 0.68);
}

/* Luminous Send Button & Orbiting Conic Prism Stop Button */
[data-composer-card] button[aria-busy="false"]:not([aria-haspopup]):not(:disabled):not(:has(> svg[viewBox="0 0 16 16"] > rect)) {
  background-image: linear-gradient(
    135deg,
    color-mix(in oklab, ${p.accent3} 74%, #312E81),
    color-mix(in oklab, ${p.accent} 74%, #1D4ED8)
  );
  background-size: 160% 160%;
  color: #FFFFFF;
  animation: ap-prism-flow 6s linear infinite;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 2px calc(12px * var(--prism-glow-scale)) var(--prism-glow-cyan);
  transition: transform 0.14s cubic-bezier(0.34, 1.4, 0.64, 1), box-shadow 0.16s ease;
}

[data-composer-card] button[aria-busy="false"]:not([aria-haspopup]):not(:disabled):not(:has(> svg[viewBox="0 0 16 16"] > rect)):active {
  transform: translateY(-2px) scale(0.92);
}

[data-composer-card] button:has(> svg[viewBox="0 0 16 16"] > rect) {
  position: relative !important;
  overflow: hidden !important;
  background: #12141C !important;
  color: #F4F5F8 !important;
  box-shadow: 0 0 14px -2px color-mix(in oklab, ${p.accent} 46%, transparent), 0 2px 6px rgba(0, 0, 0, 0.45) !important;
}

:root:root body:not([data-ds-dark-theme]) [data-composer-card] button:has(> svg[viewBox="0 0 16 16"] > rect) {
  background: #FFFFFF !important;
  color: #0F172A !important;
}

[data-composer-card] button:has(> svg[viewBox="0 0 16 16"] > rect)::before {
  content: '';
  position: absolute;
  inset: -40%;
  background: conic-gradient(#4285F4 0deg, #9B72CB 95deg, #EA4335 185deg, #FBBC04 275deg, #34A853 325deg, #4285F4 360deg);
  animation: ap-orbit-spin 1.9s linear infinite;
  pointer-events: none;
}

[data-composer-card] button:has(> svg[viewBox="0 0 16 16"] > rect)::after {
  content: '';
  position: absolute;
  inset: 2px;
  border-radius: 999px;
  background: radial-gradient(120% 120% at 50% 0%, #1C2030, #10121A);
  z-index: 1;
  pointer-events: none;
}

:root:root body:not([data-ds-dark-theme]) [data-composer-card] button:has(> svg[viewBox="0 0 16 16"] > rect)::after {
  background: radial-gradient(120% 120% at 50% 0%, #FFFFFF, #EEF3FA);
}

[data-composer-card] button:has(> svg[viewBox="0 0 16 16"] > rect) > svg {
  position: relative;
  z-index: 2;
  filter: drop-shadow(0 0 5px rgba(255, 255, 255, 0.35));
}

[data-conversation-tabs] [role="tab"][aria-selected="true"],
[data-dockkit-strip] [role="tab"][aria-selected="true"] {
  position: relative;
}

[data-conversation-tabs] [role="tab"][aria-selected="true"]::after,
[data-dockkit-strip] [role="tab"][aria-selected="true"]::after {
  content: '';
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: var(--prism-spectrum-h);
  background-size: 200% 100%;
  animation: ap-prism-flow var(--prism-flow-speed) linear infinite;
}

/* Smoked Obsidian User Message Bubble + Caustic Prism Sweep */
:root:root body[data-ds-dark-theme] [data-chat-flow-kind="user"] [data-message-bubble] {
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  background-color: color-mix(in oklab, ${p.layer1} 88%, #0C0E14);
  background-image: linear-gradient(176deg, rgba(255, 255, 255, 0.036), transparent 55%);
  border: 1px solid rgba(255, 255, 255, 0.075);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.09),
    0 8px 24px -10px rgba(0, 0, 0, 0.52);
}

:root:root body:not([data-ds-dark-theme]) [data-chat-flow-kind="user"] [data-message-bubble] {
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  background-color: rgba(255, 255, 255, 0.90);
  border: 1px solid rgba(15, 23, 42, 0.09);
  box-shadow:
    inset 0 1px 0 #FFFFFF,
    0 6px 18px -8px rgba(15, 23, 42, 0.14);
}

[data-chat-flow-kind="user"] [data-message-bubble][data-ap-caustic="1"]::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 42%;
  border-radius: inherit;
  pointer-events: none;
  z-index: 4;
  background:
    linear-gradient(90deg, transparent, #8CE0FFCC 38%, #FFFFFFF5 50%, #FBBC04B3 62%, transparent) 0 0 / 100% 1.5px no-repeat,
    linear-gradient(115deg, transparent 8%, #4285F42E 28%, #9B72CB33 40%, #FFFFFF3D 50%, #EA433529 62%, #FBBC042E 74%, transparent 92%) 0 0 / 100% no-repeat;
  animation: ap-caustic-sweep 0.88s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

[data-chat-flow-kind="assistant-step"] [data-variant="think"] {
  border-left: 1.5px solid color-mix(in srgb, ${p.accent} 40%, transparent);
  padding-left: 11px;
}

/* ─── Surrounding Chrome & Sidebars: Smoked Obsidian Glass + Atmospheric Auras ─── */

/* 1. Left Sidebar Column: ambient top/bottom aura + prism brand + glass New Session CTA */
:root:root body[data-ds-dark-theme] :has(> [data-sidebar-scrollport]) {
  background-color: ${p.sidebar} !important;
  background-image:
    radial-gradient(240px 180px at 18% 0%, color-mix(in oklab, ${p.accent} 10%, transparent), transparent 72%),
    radial-gradient(220px 200px at 85% 100%, color-mix(in oklab, ${p.accent3} 8.5%, transparent), transparent 76%);
}

:root:root body:not([data-ds-dark-theme]) :has(> [data-sidebar-scrollport]) {
  background-image:
    radial-gradient(240px 180px at 18% 0%, rgba(31, 95, 191, 0.055), transparent 72%),
    radial-gradient(220px 200px at 85% 100%, rgba(123, 63, 196, 0.045), transparent 76%);
}

/* Sidebar Brand Mark Glow & Wordmark Gradient */
:root:root body[data-ds-dark-theme] :has(> [data-sidebar-scrollport]) [data-window-drag] svg {
  filter: drop-shadow(0 0 8px color-mix(in oklab, ${p.accent} 48%, transparent));
}

:root:root body[data-ds-dark-theme] :has(> [data-sidebar-scrollport]) [data-window-drag] [data-copy-version] > span:first-child,
:root:root body[data-ds-dark-theme] :has(> [data-sidebar-scrollport]) [data-window-drag] span:has(> [data-copy-version]) {
  background: linear-gradient(110deg, ${p.fg} 0%, ${p.accent} 52%, ${p.accent3} 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* Sidebar Session Rows Subtle Hover Glass & Group Labels */
:root:root body[data-ds-dark-theme] [role="tree"] [role="treeitem"][data-row-key^="session:"]:hover:not([aria-selected="true"]) {
  background-color: rgba(255, 255, 255, 0.042);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
  border-radius: var(--dsw-radius-md);
}

:root:root body[data-ds-dark-theme] [role="tree"] [role="treeitem"]:not([data-row-key^="session:"]) {
  letter-spacing: 0.02em;
}

/* Left Sidebar New Session CTA Button */
:root:root body[data-ds-dark-theme] :has(> [data-sidebar-scrollport]) > :has([data-slot="sidebar.session.action"]) button:not([data-sidebar-toggle]) {
  background-color: color-mix(in oklab, ${p.layer1} 82%, transparent) !important;
  background-image: linear-gradient(174deg, rgba(255, 255, 255, 0.06), rgba(92, 198, 252, 0.04) 48%, transparent) !important;
  border: 0.5px solid rgba(218, 228, 255, 0.14) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.11),
    0 6px 18px -8px rgba(0, 0, 0, 0.58);
  transition: transform 0.14s cubic-bezier(0.34, 1.4, 0.64, 1), border-color 0.16s ease, box-shadow 0.18s ease, background-color 0.16s ease;
}

:root:root body[data-ds-dark-theme] :has(> [data-sidebar-scrollport]) > :has([data-slot="sidebar.session.action"]) button:not([data-sidebar-toggle]):hover {
  border-color: color-mix(in oklab, ${p.accent} 48%, rgba(255, 255, 255, 0.2)) !important;
  background-image: linear-gradient(174deg, color-mix(in oklab, ${p.accent} 14%, transparent), color-mix(in oklab, ${p.accent3} 8%, transparent) 60%, transparent) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    0 0 16px -4px color-mix(in oklab, ${p.accent} 34%, transparent),
    0 8px 20px -8px rgba(0, 0, 0, 0.62);
}

:has(> [data-sidebar-scrollport]) > :has([data-slot="sidebar.session.action"]) button:not([data-sidebar-toggle]):active {
  transform: scale(0.975);
}

/* Sidebar Pinned Navigation & Footer Settings Pills */
[data-sidebar-scrollport] nav button,
[data-slot="sidebar.settings"] button {
  position: relative;
  border-radius: var(--dsw-radius-md);
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.16s ease, transform 0.12s ease;
}

[data-sidebar-scrollport] nav button[aria-current="page"] {
  background-color: rgba(255, 255, 255, 0.068) !important;
  background-image: radial-gradient(65% 135% at 0% 50%, color-mix(in oklab, ${p.accent} 15%, transparent), transparent 72%) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.13),
    inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  font-weight: 500;
}

[data-sidebar-scrollport] nav button[aria-current="page"]::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 6px;
  bottom: 6px;
  width: 2.5px;
  border-radius: 999px;
  background: linear-gradient(180deg, ${p.accent}, ${p.accent3});
  box-shadow: 0 0 8px color-mix(in oklab, ${p.accent} 65%, transparent);
}

:has(> [data-sidebar-scrollport]) > :last-child {
  padding-top: 6px;
  border-top: 0.5px solid rgba(218, 228, 255, 0.065);
}

:root:root body:not([data-ds-dark-theme]) :has(> [data-sidebar-scrollport]) > :last-child {
  border-top: 0.5px solid rgba(15, 23, 42, 0.08);
}

/* 2. Center Window Bevel & Top Conversation Header Glass */
:root:root body[data-ds-dark-theme] :has(> [data-global-panel]) {
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.08),
    inset 0 28px 42px -32px color-mix(in oklab, ${p.accent} 22%, transparent);
}

:root:root body[data-ds-dark-theme] div:has(> [data-conversation-header-leading]),
:root:root body[data-ds-dark-theme] div:has(+ [data-conversation-content]) {
  background: linear-gradient(180deg, color-mix(in oklab, ${p.layer1} 62%, transparent), color-mix(in oklab, ${p.base} 34%, transparent));
  backdrop-filter: blur(16px) saturate(145%);
  -webkit-backdrop-filter: blur(16px) saturate(145%);
  border-bottom-color: transparent !important;
  position: relative;
}

:root:root body[data-ds-dark-theme] div:has(> [data-conversation-header-leading])::after,
:root:root body[data-ds-dark-theme] div:has(+ [data-conversation-content])::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(218, 228, 255, 0.11) 18%, color-mix(in oklab, ${p.accent} 32%, transparent) 50%, rgba(218, 228, 255, 0.11) 82%, transparent);
}

:root:root body[data-ds-dark-theme] [data-conversation-header-corner] button,
:root:root body[data-ds-dark-theme] [data-conversation-header-leading] button {
  border-radius: var(--dsw-radius-sm);
  transition: background-color 0.14s ease, box-shadow 0.16s ease, color 0.14s ease;
}

:root:root body[data-ds-dark-theme] [data-conversation-header-corner] button:hover,
:root:root body[data-ds-dark-theme] [data-conversation-header-leading] button:hover {
  background-color: rgba(255, 255, 255, 0.08) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.11);
}

/* 3. Right Sidebar Panel, Dockkit Tab Strip, Starter Guide Cards & File Tree */
:root:root body[data-ds-dark-theme] [data-rightbar-col],
:root:root body[data-ds-dark-theme] [data-dockkit-host="dock"],
:root:root body[data-ds-dark-theme] [data-dockkit-empty] {
  background-color: ${p.sidebar} !important;
  background-image:
    radial-gradient(280px 220px at 95% 0%, color-mix(in oklab, ${p.accent3} 9%, transparent), transparent 74%),
    radial-gradient(260px 220px at 10% 100%, color-mix(in oklab, ${p.accent} 8%, transparent), transparent 76%);
}

:root:root body:not([data-ds-dark-theme]) [data-rightbar-col],
:root:root body:not([data-ds-dark-theme]) [data-dockkit-host="dock"],
:root:root body:not([data-ds-dark-theme]) [data-dockkit-empty] {
  background-image:
    radial-gradient(260px 200px at 95% 0%, rgba(123, 63, 196, 0.045), transparent 74%),
    radial-gradient(240px 200px at 10% 100%, rgba(31, 95, 191, 0.045), transparent 76%);
}

:root:root body[data-ds-dark-theme] [data-dockkit-host="dock"][data-dockkit-column="0"] > div {
  border-left: 0.5px solid rgba(218, 228, 255, 0.11) !important;
  box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.04);
}

[data-dockkit-strip] {
  padding-top: 8px;
  padding-bottom: 4px;
  border-bottom: 0.5px solid rgba(218, 228, 255, 0.08);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.025), transparent);
}

:root:root body:not([data-ds-dark-theme]) [data-dockkit-strip] {
  border-bottom: 0.5px solid rgba(15, 23, 42, 0.09);
}

[data-dockkit-strip] [role="tab"] {
  border-radius: 8px !important;
  transition: background-color 0.15s ease, box-shadow 0.16s ease, color 0.15s ease;
}

:root:root body[data-ds-dark-theme] [data-dockkit-strip] [role="tab"][aria-selected="true"] {
  background-color: rgba(255, 255, 255, 0.07) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.13),
    inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  color: ${p.fg} !important;
}

[data-dockkit-float] {
  border-radius: 14px !important;
  backdrop-filter: blur(20px) saturate(155%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(155%) !important;
  border: 1px solid rgba(218, 228, 255, 0.12) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.11),
    0 22px 54px -14px rgba(0, 0, 0, 0.72) !important;
}

/* Right Sidebar Empty Starter Cards (Files / Terminal / Browser / Changes) */
:root:root body[data-ds-dark-theme] [data-sidebar-right-guide-entry] {
  background-color: color-mix(in oklab, ${p.layer1} 82%, transparent) !important;
  background-image: linear-gradient(174deg, rgba(255, 255, 255, 0.045), transparent 55%) !important;
  border: 0.5px solid rgba(218, 228, 255, 0.11) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.09),
    0 8px 22px -12px rgba(0, 0, 0, 0.56);
  transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.16s ease, box-shadow 0.18s ease, background-color 0.16s ease;
}

:root:root body[data-ds-dark-theme] [data-sidebar-right-guide-entry]:hover {
  transform: translateY(-1.5px);
  border-color: color-mix(in oklab, ${p.accent} 42%, rgba(255, 255, 255, 0.16)) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.15),
    0 0 18px -6px color-mix(in oklab, ${p.accent} 32%, transparent),
    0 12px 26px -12px rgba(0, 0, 0, 0.65);
}

:root:root body:not([data-ds-dark-theme]) [data-sidebar-right-guide-entry] {
  background-color: rgba(255, 255, 255, 0.88) !important;
  border: 0.5px solid rgba(15, 23, 42, 0.10) !important;
  box-shadow: inset 0 1px 0 #FFFFFF, 0 6px 18px -10px rgba(15, 23, 42, 0.12);
  transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.16s ease, box-shadow 0.18s ease;
}

:root:root body:not([data-ds-dark-theme]) [data-sidebar-right-guide-entry]:hover {
  transform: translateY(-1.5px);
  border-color: rgba(31, 95, 191, 0.35) !important;
  box-shadow: inset 0 1px 0 #FFFFFF, 0 10px 22px -10px rgba(31, 95, 191, 0.18);
}

/* Files Tree & Recessed Search Well */
[data-files-search] {
  border-radius: 8px !important;
  background: color-mix(in oklab, ${p.sidebar} 70%, #050609) !important;
  border: 0.5px solid rgba(218, 228, 255, 0.10) !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.45);
}

:root:root body:not([data-ds-dark-theme]) [data-files-search] {
  background: rgba(15, 23, 42, 0.04) !important;
  border: 0.5px solid rgba(15, 23, 42, 0.12) !important;
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.06);
}

[data-files-row],
[data-files-navigator-row] {
  border-radius: 7px !important;
  transition: background-color 0.12s ease, box-shadow 0.14s ease;
}

/* 4. Glowing Laser Sash / Width Resize Strips */
[data-width-handle]:hover::after,
[data-width-handle][data-dragging]::after {
  background: linear-gradient(
    to bottom,
    transparent calc(var(--dsh-width-handle-pointer-y, 50%) - 48px),
    ${p.accent} calc(var(--dsh-width-handle-pointer-y, 50%) - 8px),
    ${p.accent3} calc(var(--dsh-width-handle-pointer-y, 50%) + 8px),
    transparent calc(var(--dsh-width-handle-pointer-y, 50%) + 48px)
  ) !important;
  box-shadow: 0 0 8px color-mix(in oklab, ${p.accent} 55%, transparent);
}

/* 5. Settings Dialog Two-Tone Obsidian Shell */
:root:root body[data-ds-dark-theme] [data-shortcut-modal="settings"] {
  border: 1px solid rgba(218, 228, 255, 0.11) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.10),
    0 26px 70px -16px rgba(0, 0, 0, 0.78) !important;
}

:root:root body[data-ds-dark-theme] [data-shortcut-modal="settings"] [role="tablist"] button[aria-selected="true"],
:root:root body[data-ds-dark-theme] [data-shortcut-modal="settings"] nav button[aria-current="page"] {
  background-color: rgba(255, 255, 255, 0.075) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08);
}

/* Velvet Stream 5-Stage Highlight Colors */
:root::highlight(ap-stream-f0) { color: color-mix(in srgb, ${p.fg} 20%, transparent); }
:root::highlight(ap-stream-f1) { color: color-mix(in srgb, ${p.fg} 44%, transparent); }
:root::highlight(ap-stream-f2) { color: color-mix(in srgb, ${p.fg} 68%, transparent); }
:root::highlight(ap-stream-f3) { color: color-mix(in srgb, ${p.fg} 86%, transparent); }
:root::highlight(ap-stream-f4) { color: color-mix(in srgb, ${p.fg} 96%, transparent); }

:root:root body:not([data-ds-dark-theme])::highlight(ap-stream-f0) { color: rgba(36, 41, 47, 0.20); }
:root:root body:not([data-ds-dark-theme])::highlight(ap-stream-f1) { color: rgba(36, 41, 47, 0.44); }
:root:root body:not([data-ds-dark-theme])::highlight(ap-stream-f2) { color: rgba(36, 41, 47, 0.68); }
:root:root body:not([data-ds-dark-theme])::highlight(ap-stream-f3) { color: rgba(36, 41, 47, 0.86); }
:root:root body:not([data-ds-dark-theme])::highlight(ap-stream-f4) { color: rgba(36, 41, 47, 0.96); }
`);
      }

      if (cfg.showTelemetryHud) {
        parts.push(`
/* Hide native duplicate ContextMeter when our Physical Water-Vial pill is active */
[data-composer-dock]:has([data-composer-stat="context-vial"]) > span:last-child:not([data-composer-stat]) {
  display: none;
}
`);
      }

      if (cfg.streamCursor) {
        parts.push(`
[data-chat-flow-kind="assistant-step"] [data-streaming="true"] > div > div:last-child > p:last-child::after,
[data-chat-flow-kind="assistant-step"] [data-streaming="true"] > div > div:last-child > :is(ul, ol):last-child > li:last-child:not(:has(p))::after,
[data-chat-flow-kind="assistant-step"] [data-streaming="true"] > div > div:last-child > :is(ul, ol):last-child > li:last-child > p:last-child::after {
  content: '';
  display: inline-block;
  width: 2.5px;
  height: 1.05em;
  margin-left: 4px;
  vertical-align: -0.15em;
  border-radius: 2px;
  background: var(--prism-spectrum-v);
  box-shadow: 0 0 calc(8px * var(--prism-glow-scale)) var(--prism-glow-cyan);
  animation: ap-prism-caret 0.9s ease-in-out infinite;
}
`);
      }

      parts.push(`
@media (prefers-reduced-motion: reduce) {
  [data-chat-flow-kind="assistant-step"] *,
  :has([data-code-block-banner]):has(> [data-code-block-content]),
  [data-diff],
  [role="tree"] [role="treeitem"][data-row-key^="session:"]::before,
  [role="tree"] [role="treeitem"][data-row-key^="session:"]::after,
  [data-composer-card] button,
  [data-composer-card] button::before,
  [data-chat-flow-kind="user"] [data-message-bubble]::after,
  .ap-liftoff-ring,
  [data-conversation-tabs] [role="tab"]::after,
  [data-dockkit-strip] [role="tab"]::after,
  [data-menu-material],
  [role="menu"],
  [role="listbox"],
  [role="dialog"],
  [data-shortcut-modal="settings"],
  .ap-telemetry-panel,
  .ap-vial-popover,
  .ap-hero-prism-svg,
  .ap-preview-heading,
  .ap-preview-body,
  .ap-preview-code {
    animation: none !important;
    transition: none !important;
  }
  [data-ap-reveal="true"] {
    background-image: none !important;
  }
}
`);

      return parts.join('\n');
    }

    /* ─────────────── Plugin UI Chrome CSS ─────────────── */
    const CHROME_CSS = `
/* Hero & Active Conversation Full-Canvas WebGL2 Backdrop Layer */
.ap-hero-layer { display: contents; }
.ap-stage-backdrop {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
  contain: paint;
}
.ap-matrix-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
  z-index: 1;
}
.ap-horizon-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
  z-index: 0;
}
.ap-stage-backdrop canvas[data-ap-context-lost] {
  visibility: hidden;
}
.ap-hero-prism-wrap {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  perspective: 920px;
}
.ap-hero-prism-svg {
  width: min(880px, 114%);
  height: auto;
  opacity: 0.44;
  transform: rotateX(calc(var(--ap-hy, 0) * -4deg)) rotateY(calc(var(--ap-hx, 0) * 5deg));
  transition: transform 180ms ease-out;
  animation: ap-hero-beam-pulse 6s ease-in-out infinite;
}
body:not([data-ds-dark-theme]) .ap-hero-prism-svg { opacity: 0.26; }

/* Interactive Hero Crystal Mark */
.ap-hero-crystal-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  filter: drop-shadow(0 0 10px rgba(92, 198, 252, 0.42));
  transition: transform 0.25s cubic-bezier(0.34, 1.4, 0.64, 1), filter 0.25s ease;
}
.ap-hero-crystal-mark:hover {
  transform: scale(1.1) rotate(-3deg);
  filter: drop-shadow(0 0 16px rgba(183, 138, 255, 0.65));
}

/* Model Brand Star Glyphs */
.ap-model-label-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.ap-model-glyph {
  width: 15px;
  height: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  color: var(--ap-glyph-color, #669DF6);
  transition: transform 0.18s cubic-bezier(0.34, 1.4, 0.64, 1);
}
.ap-model-glyph[data-brand="claude"] { --ap-glyph-color: #E07D5B; }
.ap-model-glyph[data-brand="gemini"] { --ap-glyph-color: #669DF6; }
.ap-model-glyph[data-brand="openai"] { --ap-glyph-color: #94A3B8; }
.ap-model-glyph[data-brand="deepseek"] { --ap-glyph-color: #4D6BFE; }
.ap-model-glyph[data-brand="antigravity"] { --ap-glyph-color: #78A9FF; }
.ap-model-glyph[data-tier="high"] { filter: drop-shadow(0 0 4px color-mix(in srgb, var(--ap-glyph-color) 65%, transparent)); }
.ap-model-glyph[data-tier="xhigh"] { filter: drop-shadow(0 0 5px rgba(167, 139, 250, 0.65)); }
.ap-model-glyph svg { display: block; overflow: visible; }

/* Liftoff shockwave, confined to the animated ring */
.ap-liftoff-ring {
  position: fixed;
  z-index: 45;
  width: 320px;
  height: 320px;
  margin: -160px 0 0 -160px;
  border-radius: 50%;
  pointer-events: none;
  background: conic-gradient(from 180deg, rgba(66, 133, 244, 0.68), rgba(155, 114, 203, 0.62), rgba(234, 67, 53, 0.54), rgba(251, 188, 4, 0.58), rgba(92, 198, 252, 0.7), rgba(66, 133, 244, 0.68));
  -webkit-mask-image: radial-gradient(closest-side, transparent 60%, rgba(0, 0, 0, 0.95) 78%, rgba(0, 0, 0, 0.38) 90%, transparent);
  mask-image: radial-gradient(closest-side, transparent 60%, rgba(0, 0, 0, 0.95) 78%, rgba(0, 0, 0, 0.38) 90%, transparent);
  animation: ap-liftoff-ring 0.54s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

/* Long Code Block Collapsible Pill */
.ap-code-fold-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: color-mix(in oklab, var(--dsw-alias-bg-layer-2) 72%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
.ap-code-fold-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: var(--dsw-alias-border-selected);
  color: var(--dsw-alias-label-primary);
}
[data-ap-code-folded="1"] [data-code-block-content] pre {
  max-height: 184px !important;
  overflow: hidden !important;
  -webkit-mask-image: linear-gradient(#000 58%, transparent);
  mask-image: linear-gradient(#000 58%, transparent);
}

/* High-DPI Pointer-Tracking Composer Prism Rim */
.ap-composer-rim-cv {
  position: absolute;
  inset: -1px;
  width: calc(100% + 2px);
  height: calc(100% + 2px);
  box-sizing: border-box;
  border-radius: inherit;
  pointer-events: none;
  z-index: 7;
}

/* Obsidian Prism 4-Mascot Pixel Stage */
.ap-mascot-dock-wrap {
  position: relative;
  width: 100%;
  max-width: var(--dsh-composer-card-max-width, 760px);
  height: 36px;
  margin: 0 auto -6px;
  padding: 0;
  box-sizing: border-box;
  pointer-events: none;
  overflow: visible;
  z-index: 22;
}
.ap-mascot-dock-wrap .ag-cs-dual-stage {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: auto;
  height: 84px;
  z-index: 22;
  visibility: visible;
  pointer-events: none;
  user-select: none;
  overflow: visible;
}
.ap-mascot-dock-wrap .ag-v2-mascot-actor {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 96px;
  height: 84px;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  outline: 0;
}
.ap-mascot-dock-wrap .ag-v2-mascot-actor:focus,
.ap-mascot-dock-wrap .ag-v2-mascot-actor:focus-visible {
  outline: none !important;
  box-shadow: none !important;
}
.ap-mascot-dock-wrap .ag-v2-mascot-actor::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 5px;
  width: 44px;
  height: 8px;
  transform: translateX(-50%);
  border-radius: 999px;
  background: radial-gradient(50% 50% at 50% 50%, rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0.16) 58%, transparent);
  pointer-events: none;
  z-index: 0;
}
body:not([data-ds-dark-theme]) .ap-mascot-dock-wrap .ag-v2-mascot-actor::after {
  background: radial-gradient(50% 50% at 50% 50%, rgba(15, 23, 42, 0.20), rgba(15, 23, 42, 0.07) 58%, transparent);
}
.ap-mascot-dock-wrap .ag-v2-mascot-actor:active,
.ap-mascot-dock-wrap .ag-v2-mascot-actor[data-direct="1"] {
  transition: none !important;
  will-change: transform;
}
.ap-mascot-dock-wrap .ag-v2-mascot-actor:active,
.ap-mascot-dock-wrap .ag-v2-mascot-actor[data-dragging="1"] {
  cursor: grabbing !important;
}
.ap-mascot-dock-wrap .ag-v2-mascot-canvas {
  position: relative;
  z-index: 1;
  width: 96px;
  height: 84px;
  display: block;
  image-rendering: pixelated;
  pointer-events: none;
}
.ap-mascot-dock-wrap .ag-v2-mini-pile {
  display: none !important;
}

/* Telemetry HUD Pills & Miniature Water-Vial Pill */
.ap-telemetry-anchor {
  display: inline-flex;
  min-width: 0;
  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);
  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
}
.ap-telemetry-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 1px 9px;
  border-radius: var(--dsw-radius-sm);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: color-mix(in oklab, var(--dsw-alias-bg-layer-1) 68%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: inherit;
  font-variant-numeric: tabular-nums;
  line-height: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.ap-telemetry-pill:hover,
.ap-telemetry-pill[aria-expanded="true"] {
  background: var(--dsw-alias-interactive-bg-hover);
  border-color: var(--dsw-alias-border-selected);
  color: var(--dsw-alias-label-primary);
}
.ap-telemetry-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--dsw-alias-state-success-primary);
}
.ap-telemetry-dot.running {
  background: var(--dsw-alias-brand-primary);
  animation: ap-prism-caret 0.8s ease-in-out infinite;
}

.ap-mini-vial {
  position: relative;
  display: inline-flex;
  align-items: flex-end;
  width: 10px;
  height: 16px;
  padding: 1.5px;
  box-sizing: border-box;
  border-radius: 5px;
  border: 1px solid color-mix(in oklab, var(--dsw-alias-brand-primary) 55%, var(--dsw-alias-border-l3));
  background: rgba(10, 16, 30, 0.35);
  overflow: hidden;
  flex: none;
  box-shadow: inset 0 0 4px rgba(56, 189, 248, 0.25);
}
body:not([data-ds-dark-theme]) .ap-mini-vial {
  background: rgba(31, 95, 191, 0.08);
}
.ap-mini-vial-fill {
  width: 100%;
  min-height: 2px;
  border-radius: 3px;
  background: linear-gradient(180deg, #7DD3FC 0%, #3B82F6 55%, #1D4ED8 100%);
  box-shadow: 0 0 6px rgba(56, 189, 248, 0.7);
  transition: height 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.ap-mini-vial[data-critical="true"] { border-color: var(--dsw-alias-state-error-primary); }
.ap-mini-vial[data-critical="true"] .ap-mini-vial-fill {
  background: linear-gradient(180deg, #FCA5A5 0%, #EF4444 60%, #991B1B 100%);
  box-shadow: 0 0 6px rgba(239, 68, 68, 0.7);
}
.ap-mini-vial-glare {
  position: absolute;
  top: 2px;
  left: 1.5px;
  width: 1.5px;
  height: 10px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.42);
  pointer-events: none;
}

.ap-telemetry-panel {
  position: fixed;
  z-index: 1200;
  width: min(280px, calc(100vw - 24px));
  padding: 12px 14px;
  box-sizing: border-box;
  border-radius: var(--dsw-radius-lg);
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
}
.ap-telemetry-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  margin-bottom: 8px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
  font-weight: 600;
}
.ap-telemetry-dl { display: grid; grid-template-columns: 1fr auto; gap: 5px 12px; margin: 0; }
.ap-telemetry-dl dt { color: var(--dsw-alias-label-secondary); }
.ap-telemetry-dl dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: 500; text-align: right; }

/* Obsidian Prism Physical Water Vial Popover */
.ap-vial-popover {
  position: fixed;
  z-index: 1210;
  display: grid;
  grid-template-columns: 120px 1fr;
  width: min(416px, calc(100vw - 24px));
  border-radius: 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
  overflow: hidden;
  font-size: 12px;
  line-height: 18px;
}
.ap-vial-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 12px 10px 10px;
  border-right: 0.5px solid var(--dsw-alias-border-l1);
  background: color-mix(in oklab, var(--dsw-alias-bg-base) 42%, transparent);
}
.ap-vial-left-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  width: 100%;
  padding: 0 2px;
  font-variant-numeric: tabular-nums;
}
.ap-vial-max { font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-tertiary); }
.ap-vial-pct { font-size: 12px; font-weight: 700; color: var(--dsw-alias-label-primary); }
.ap-vial-canvas { width: 96px; height: 220px; display: block; cursor: pointer; }
.ap-vial-status {
  width: 100%;
  padding-top: 8px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
  text-align: center;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: var(--dsw-alias-label-tertiary);
}
.ap-vial-status[data-streaming="true"] { color: var(--dsw-alias-brand-primary); }
.ap-vial-right { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; min-width: 0; }
.ap-vial-model-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 10px;
  border-radius: 9px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  background: color-mix(in oklab, var(--dsw-alias-bg-layer-1) 58%, transparent);
}
.ap-vial-model-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.ap-vial-model-name { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ap-vial-badge-live {
  flex: none;
  padding: 1px 6px;
  border-radius: 5px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in oklab, var(--dsw-alias-state-success-primary) 14%, transparent);
  border: 0.5px solid color-mix(in oklab, var(--dsw-alias-state-success-primary) 35%, transparent);
}
.ap-vial-model-metrics {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary);
}
.ap-vial-spec-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; }
.ap-vial-spec-title { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.ap-vial-spec-nums { font-variant-numeric: tabular-nums; font-weight: 600; }
.ap-vial-slices { display: flex; flex-direction: column; gap: 4px; }
.ap-vial-slice-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 7px;
  border: 0.5px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
  cursor: default;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}
.ap-vial-slice-row:hover { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-l2); }
.ap-vial-slice-left { display: inline-flex; align-items: center; gap: 7px; min-width: 0; }
.ap-vial-slice-dot { width: 7px; height: 7px; border-radius: 3px; flex: none; }
.ap-vial-slice-val { font-variant-numeric: tabular-nums; font-weight: 600; }
.ap-vial-cache-box { display: flex; flex-direction: column; gap: 5px; padding-top: 8px; border-top: 0.5px solid var(--dsw-alias-border-l1); }
.ap-vial-cache-bar { width: 100%; height: 4px; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-bg-layer-3); overflow: hidden; }
.ap-vial-cache-fill { height: 100%; border-radius: 999px; corner-shape: round; background: linear-gradient(90deg, #3B82F6, #8B5CF6); }
.ap-vial-cache-meta { display: flex; align-items: center; justify-content: space-between; font-size: 11px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary); }
.ap-vial-hint { font-size: 10.5px; color: var(--dsw-alias-label-tertiary); }
@media (max-width: 440px) { .ap-vial-popover { grid-template-columns: 108px 1fr; } }

/* Settings Panel Styles */
.ap-settings { display: flex; flex-direction: column; gap: 14px; width: 100%; padding: 4px 0 20px; color: var(--dsw-alias-label-primary); }
.ap-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px; padding-bottom: 12px; border-bottom: 0.5px solid var(--dsw-alias-border-l2); }
.ap-title-group { flex: 1 1 220px; min-width: 0; }
.ap-title { margin: 0; font-size: 16px; font-weight: 600; line-height: 24px; }
.ap-subtitle { margin: 4px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.ap-header-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.ap-pill { display: inline-flex; align-items: center; height: 26px; padding: 0 10px; border-radius: 999px; corner-shape: round; font-size: 12px; font-weight: 500; background: var(--dsw-alias-bg-layer-2); border: 0.5px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.ap-pill[data-state="saved"] { color: var(--dsw-alias-state-success-primary); }
.ap-pill[data-state="error"] { color: var(--dsw-alias-state-error-primary); }
.ap-btn { display: inline-flex; align-items: center; justify-content: center; height: 30px; padding: 0 12px; border-radius: var(--dsw-radius-sm); border: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-button-floating-fill); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; font-weight: 500; cursor: pointer; }
.ap-btn:hover { background: var(--dsw-alias-button-floating-hover); }
.ap-btn-primary { background: var(--dsw-alias-button-info-fill); border-color: transparent; color: var(--dsw-alias-label-on-color); }
.ap-btn-primary:hover { background: var(--dsw-alias-button-info-hover); }
.ap-btn:focus-visible, .ap-switch:focus-visible, .ap-segment:focus-visible, .ap-preset-card:focus-visible, .ap-range:focus-visible, .ap-textarea:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
.ap-section { display: flex; flex-direction: column; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-1)); padding: 0 16px; }
.ap-dimmed { opacity: 0.56; transition: opacity 0.2s ease; }
.ap-section-head { padding: 14px 0 8px; }
.ap-section-title { margin: 0; font-size: 14px; font-weight: 600; line-height: 20px; }
.ap-section-desc { margin: 3px 0 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.ap-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px 24px; padding: 12px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l1); }
.ap-row:last-child { border-bottom: none; }
.ap-row-copy { flex: 1 1 220px; min-width: 0; }
.ap-row-label { font-size: 13px; font-weight: 500; line-height: 20px; }
.ap-row-desc { margin-top: 2px; font-size: 12px; line-height: 17px; color: var(--dsw-alias-label-secondary); }
.ap-switch { position: relative; flex: none; width: 38px; height: 22px; padding: 2px; border: none; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-state-idle-primary); cursor: pointer; transition: background-color 0.2s ease; }
.ap-switch[aria-checked="true"] { background: var(--dsw-alias-state-business-primary); }
.ap-switch-thumb { display: block; width: 18px; height: 18px; border-radius: 50%; corner-shape: round; background: var(--dsw-alias-switch-thumb, #ffffff); transition: transform 0.2s ease; }
.ap-switch[aria-checked="true"] .ap-switch-thumb { transform: translateX(16px); }
.ap-segments { display: inline-flex; flex-wrap: wrap; gap: 4px; padding: 3px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-2); border: 0.5px solid var(--dsw-alias-border-l1); }
.ap-segment { height: 26px; padding: 0 10px; border: none; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font-family: inherit; font-size: 12px; font-weight: 500; cursor: pointer; }
.ap-segment[aria-checked="true"] { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12); }
.ap-slider-wrap { display: flex; align-items: center; gap: 10px; min-width: 180px; flex: 0 1 240px; }
.ap-range { flex: 1; min-width: 100px; accent-color: var(--dsw-alias-state-business-primary); cursor: pointer; }
.ap-value-badge { min-width: 44px; text-align: right; font-variant-numeric: tabular-nums; font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-secondary); }
.ap-preset-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 8px; padding: 6px 0 14px; }
.ap-preset-card { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 10px 12px; border-radius: var(--dsw-radius-md); border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: inherit; font-size: 12px; font-weight: 500; cursor: pointer; text-align: left; }
.ap-preset-card:hover, .ap-preset-card[aria-pressed="true"] { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-selected); }
.ap-preset-swatch { width: 100%; height: 6px; border-radius: 999px; corner-shape: round; }
.ap-preview-card { position: relative; display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; border-radius: var(--dsw-radius-lg); border: 0.5px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); overflow: hidden; }
.ap-preview-label { font-size: 11px; font-weight: 500; color: var(--dsw-alias-label-tertiary); }
.ap-preview-heading { margin: 0; font-size: 15px; font-weight: 700; line-height: 22px; }
.ap-preview-body { margin: 0; font-size: 13px; line-height: 20px; }
.ap-preview-code { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-markdown-code-block); border: 0.5px solid var(--dsw-alias-border-l2); font-family: var(--ds-font-family-code, monospace); font-size: 12px; line-height: 18px; overflow-x: auto; }
.ap-textarea { width: 100%; min-height: 92px; margin-top: 6px; padding: 10px 12px; box-sizing: border-box; border-radius: var(--dsw-radius-md); border: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: var(--ds-font-family-code, monospace); font-size: 12px; line-height: 18px; resize: vertical; }
.ap-css-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 8px; font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.ap-css-warn { color: var(--dsw-alias-state-warn-primary); }
.ap-css-actions { display: flex; justify-content: flex-end; gap: 8px; padding: 10px 0 14px; }
.ap-credits { font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-tertiary); text-align: center; padding: 2px 8px; }
`;

    /* ─────────────── Reactive Runtime Store ─────────────── */
    class PrismRuntime {
      constructor(ctx, themeSlot, userSlot) {
        this.ctx = ctx;
        this.themeSlot = themeSlot;
        this.userSlot = userSlot;
        this.theme = undefined;
        this.configForms = undefined;
        this.modelDirectories = undefined;
        this.form = undefined;
        this.formUnsubscribe = null;
        this.pointerRevealDispose = null;
        this.composerRimDispose = null;
        this.liftoffDispose = null;
        this.velvetDispose = null;
        this.codeFoldDispose = null;
        this.listeners = new Set();
        this.rimListeners = new Set();
        this.runningSessions = new Map();
        this.cleanups = [];
        this.disposed = false;
        this.flushTimer = null;
        this.flushing = false;
        this.draftVersion = 0;
        this.attemptedVersion = 0;
        this.saveState = 'local';
        this.tokenOverrideDispose = null;
        this.activePaletteOverridesKey = null;
        this.lastRimState = null;
        this.revision = 0;

        const boot = typeof globalThis !== 'undefined' ? globalThis[BOOT_GLOBAL] : undefined;
        this.settings = normalizeSettings(boot);
        this.lastPersisted = this.settings;

        this.applyVisuals();

        this.cleanups.push(
          ctx.on('theme/change', () => {
            this.syncDocThemeAttrs();
            this.publish();
          }),
          ctx.on('locale/change', () => this.publish())
        );
      }

      setSessionRunning(sessionId, running) {
        if (!sessionId) return;
        const prev = Boolean(this.runningSessions.get(sessionId));
        const next = Boolean(running);
        if (prev === next) return;
        if (next) this.runningSessions.set(sessionId, true);
        else this.runningSessions.delete(sessionId);
        this.publish();
      }

      isAnySessionRunning() {
        for (const v of this.runningSessions.values()) {
          if (v) return true;
        }
        return false;
      }

      publishRimState(rim) {
        this.lastRimState = rim;
        for (const fn of [...this.rimListeners]) {
          try { fn(rim); } catch { /* ignore */ }
        }
      }

      subscribeRim(fn) {
        this.rimListeners.add(fn);
        if (this.lastRimState) {
          try { fn(this.lastRimState); } catch { /* ignore */ }
        }
        return () => { this.rimListeners.delete(fn); };
      }

      isDarkTheme() {
        if (this.theme && typeof this.theme.getTheme === 'function') {
          return this.theme.getTheme()?.active?.colorScheme === 'dark';
        }
        return typeof document !== 'undefined' && document.body
          ? document.body.hasAttribute('data-ds-dark-theme')
          : true;
      }

      syncDocThemeAttrs() {
        if (typeof document === 'undefined' || !document.documentElement) return;
        const root = document.documentElement;
        if (!this.settings.enabled) {
          root.removeAttribute('data-ag-cs-theme');
          root.removeAttribute('data-ag-cs-accent');
          return;
        }
        const dark = this.isDarkTheme();
        const pal = DARK_PALETTES[this.settings.palette] || DARK_PALETTES.codexDusk;
        root.setAttribute('data-ag-cs-theme', dark ? 'dark' : 'light');
        root.setAttribute('data-ag-cs-accent', pal.vialTone || 'cobalt');
      }

      attachTheme(theme) {
        if (this.disposed) return () => {};
        this.theme = theme;
        this.applyVisuals();
        return () => {
          if (this.theme === theme) this.theme = undefined;
          if (this.tokenOverrideDispose) {
            try { this.tokenOverrideDispose(); } catch { /* ignore */ }
            this.tokenOverrideDispose = null;
            this.activePaletteOverridesKey = null;
          }
          this.publish();
        };
      }

      attachConfigForms(configForms) {
        if (this.disposed) return () => {};
        this.configForms = configForms;
        const form = configForms.get(PLUGIN_ID);
        this.form = form;
        if (this.formUnsubscribe) {
          this.formUnsubscribe();
          this.formUnsubscribe = null;
        }
        if (form) {
          this.saveState = 'idle';
          this.formUnsubscribe = form.subscribe(() => this.adoptFromHost());
          this.adoptFromHost();
        }
        this.publish();
        return () => {
          if (this.formUnsubscribe) {
            this.formUnsubscribe();
            this.formUnsubscribe = null;
          }
          if (this.form === form) {
            this.form = undefined;
            this.configForms = undefined;
            this.saveState = 'local';
          }
          this.publish();
        };
      }

      attachModelDirectories(modelDirectories) {
        if (this.disposed) return () => {};
        this.modelDirectories = modelDirectories;
        this.publish();
        return () => {
          if (this.modelDirectories === modelDirectories) this.modelDirectories = undefined;
          this.publish();
        };
      }

      getModelDirectory(sessionId) {
        if (!this.modelDirectories || sessionId === undefined) return undefined;
        try {
          return this.modelDirectories.directoryFor(sessionId);
        } catch {
          return undefined;
        }
      }

      subscribe = (fn) => {
        this.listeners.add(fn);
        return () => { this.listeners.delete(fn); };
      };

      getSnapshot = () => this.snapshot;

      updateSnapshot() {
        const localeSnap = this.ctx.get('locale')?.getLocale?.();
        this.snapshot = Object.freeze({
          settings: this.settings,
          saveState: this.saveState,
          locale: localeSnap?.active || 'en',
          dark: this.isDarkTheme(),
          anyRunning: this.isAnySessionRunning(),
          revision: this.revision,
        });
      }

      publish() {
        this.revision += 1;
        this.updateSnapshot();
        for (const fn of [...this.listeners]) {
          try { fn(); } catch { /* ignore */ }
        }
      }

      applyVisuals() {
        if (this.disposed) return;

        this.syncDocThemeAttrs();
        this.themeSlot.set(buildRuntimeCss(this.settings));

        if (this.settings.enabled && this.settings.userCss.trim() !== '') {
          this.userSlot.set(this.settings.userCss);
        } else {
          this.userSlot.clear();
        }

        const wantPointer = this.settings.enabled && this.settings.pointerReveal;
        if (wantPointer && !this.pointerRevealDispose) {
          this.pointerRevealDispose = startPointerReveal();
        } else if (!wantPointer && this.pointerRevealDispose) {
          this.pointerRevealDispose();
          this.pointerRevealDispose = null;
        }

        const wantRim = this.settings.enabled && this.settings.composerPrismRim;
        if (wantRim && !this.composerRimDispose) {
          this.composerRimDispose = startComposerRimController(this);
        } else if (!wantRim && this.composerRimDispose) {
          this.composerRimDispose();
          this.composerRimDispose = null;
        }

        const wantLiftoff = this.settings.enabled && this.settings.spectralRing;
        if (wantLiftoff && !this.liftoffDispose) {
          this.liftoffDispose = startLiftoffController(this);
        } else if (!wantLiftoff && this.liftoffDispose) {
          this.liftoffDispose();
          this.liftoffDispose = null;
        }

        const wantVelvet = this.settings.enabled && this.settings.velvetStream;
        if (wantVelvet && !this.velvetDispose) {
          this.velvetDispose = startVelvetStreamController(this);
        } else if (!wantVelvet && this.velvetDispose) {
          this.velvetDispose();
          this.velvetDispose = null;
        }

        const wantFold = this.settings.enabled && this.settings.codeFold;
        if (wantFold && !this.codeFoldDispose) {
          this.codeFoldDispose = startCodeFoldController(this);
        } else if (!wantFold && this.codeFoldDispose) {
          this.codeFoldDispose();
          this.codeFoldDispose = null;
        }

        if (this.settings.enabled && this.theme) {
          if (!this.tokenOverrideDispose || this.activePaletteOverridesKey !== this.settings.palette) {
            if (this.tokenOverrideDispose) {
              try { this.tokenOverrideDispose(); } catch { /* ignore */ }
            }
            try {
              this.tokenOverrideDispose = this.theme.overrideTokens(
                PLUGIN_ID,
                buildThemeOverrides(this.settings.palette)
              );
              this.activePaletteOverridesKey = this.settings.palette;
            } catch {
              this.tokenOverrideDispose = null;
              this.activePaletteOverridesKey = null;
            }
          }
        } else if (this.tokenOverrideDispose) {
          try { this.tokenOverrideDispose(); } catch { /* ignore */ }
          this.tokenOverrideDispose = null;
          this.activePaletteOverridesKey = null;
        }

        this.publish();
      }

      patch(changes, immediate = false) {
        const next = normalizeSettings({ ...this.settings, ...changes });
        if (sameSettings(next, this.settings)) return;
        this.settings = next;
        this.applyVisuals();
        this.schedulePersist(immediate);
      }

      applyPreset(presetKey) {
        const preset = PRESETS[presetKey];
        if (!preset) return;
        this.patch(preset, true);
      }

      resetAll() {
        this.patch(DEFAULTS, true);
      }

      adoptFromHost() {
        if (
          this.disposed ||
          !this.form ||
          this.flushing ||
          this.flushTimer !== null ||
          this.saveState === 'error' ||
          this.attemptedVersion !== this.draftVersion
        ) {
          return;
        }
        const formSnap = this.form.getSnapshot();
        if (formSnap.status !== 'ready' || formSnap.value === undefined) return;
        const incoming = normalizeSettings(formSnap.value);
        this.lastPersisted = incoming;
        if (sameSettings(incoming, this.settings)) return;
        this.settings = incoming;
        this.applyVisuals();
      }

      schedulePersist(immediate) {
        if (this.disposed || !this.form) return;
        const formSnap = this.form.getSnapshot();
        if (formSnap.status === 'ready' && !formSnap.writable) {
          this.saveState = 'local';
          this.publish();
          return;
        }
        if (this.flushTimer !== null) {
          clearTimeout(this.flushTimer);
          this.flushTimer = null;
        }
        this.draftVersion += 1;
        this.saveState = 'saving';
        this.publish();
        if (immediate) {
          void this.flushPersist();
          return;
        }
        this.flushTimer = setTimeout(() => {
          this.flushTimer = null;
          void this.flushPersist();
        }, 160);
      }

      retryPersist() {
        if (this.disposed || !this.form) return;
        this.saveState = 'saving';
        this.publish();
        void this.flushPersist();
      }

      async flushPersist() {
        if (this.disposed || !this.form || this.flushing) return;
        this.flushing = true;
        this.attemptedVersion = this.draftVersion;
        const submitted = this.settings;
        const ops = [];
        for (const key of Object.keys(DEFAULTS)) {
          if (this.lastPersisted[key] !== submitted[key]) {
            ops.push({ op: 'set', path: [key], value: submitted[key] });
          }
        }
        try {
          if (ops.length > 0) {
            const ok = await this.form.mutate(ops);
            if (!ok) throw new Error('Save rejected');
          }
          this.lastPersisted = submitted;
          this.saveState = 'saved';
        } catch {
          this.saveState = 'error';
        } finally {
          this.flushing = false;
          if (!this.disposed) {
            this.publish();
            if (this.flushTimer === null && this.draftVersion !== this.attemptedVersion) {
              void this.flushPersist();
            } else if (this.saveState === 'saved') {
              this.adoptFromHost();
            }
          }
        }
      }

      dispose() {
        if (this.disposed) return;
        this.disposed = true;
        if (this.flushTimer !== null) {
          clearTimeout(this.flushTimer);
          this.flushTimer = null;
        }
        for (const cleanup of this.cleanups.splice(0)) {
          try { cleanup(); } catch { /* ignore */ }
        }
        if (this.formUnsubscribe) {
          try { this.formUnsubscribe(); } catch { /* ignore */ }
          this.formUnsubscribe = null;
        }
        if (this.pointerRevealDispose) {
          try { this.pointerRevealDispose(); } catch { /* ignore */ }
          this.pointerRevealDispose = null;
        }
        if (this.composerRimDispose) {
          try { this.composerRimDispose(); } catch { /* ignore */ }
          this.composerRimDispose = null;
        }
        if (this.liftoffDispose) {
          try { this.liftoffDispose(); } catch { /* ignore */ }
          this.liftoffDispose = null;
        }
        if (this.velvetDispose) {
          try { this.velvetDispose(); } catch { /* ignore */ }
          this.velvetDispose = null;
        }
        if (this.codeFoldDispose) {
          try { this.codeFoldDispose(); } catch { /* ignore */ }
          this.codeFoldDispose = null;
        }
        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.removeAttribute('data-ag-cs-theme');
          document.documentElement.removeAttribute('data-ag-cs-accent');
        }
        this.themeSlot.clear();
        this.userSlot.clear();
        if (this.tokenOverrideDispose) {
          try { this.tokenOverrideDispose(); } catch { /* ignore */ }
          this.tokenOverrideDispose = null;
        }
        this.listeners.clear();
        this.rimListeners.clear();
      }
    }

    function useStore(store) {
      const [snap, setSnap] = React.useState(() => store.getSnapshot());
      React.useEffect(() => {
        setSnap(store.getSnapshot());
        return store.subscribe(() => setSnap(store.getSnapshot()));
      }, [store]);
      return snap;
    }

    function createTranslator(ctx) {
      return (key) => {
        const localeSvc = ctx.get('locale');
        if (localeSvc && typeof localeSvc.bind === 'function') {
          const val = localeSvc.bind(LOCALE_NS)(key);
          if (val && val !== key) return val;
        }
        return LOCALE_EN[key] || key;
      };
    }

    function useModelDirectoryState(runtime, sessionId) {
      const directory = runtime.getModelDirectory(sessionId);
      const [dirState, setDirState] = React.useState(() => (directory ? directory.store.getSnapshot() : null));

      React.useEffect(() => {
        if (!directory) {
          setDirState(null);
          return;
        }
        setDirState(directory.store.getSnapshot());
        return directory.store.subscribe(() => setDirState(directory.store.getSnapshot()));
      }, [directory]);

      return { directory, dirState };
    }

    function detectModelCamp(modelId, providerId) {
      const s = `${modelId || ''} ${providerId || ''}`.toLowerCase();
      if (/(?:^|[^a-z0-9])(claude|anthropic)(?:$|[^a-z0-9])/.test(s)) return 'claude';
      if (/(?:^|[^a-z0-9])(gemini|google)(?:$|[^a-z0-9])/.test(s)) return 'gemini';
      if (/(?:^|[^a-z0-9])deepseek(?:$|[^a-z0-9])/.test(s)) return 'deepseek';
      if (/(?:^|[^a-z0-9])(gpt|codex|openai|o1|o3|o4)(?:$|[^a-z0-9])/.test(s)) return 'gpt';
      return 'gemini';
    }

    function resolveActiveModelName(dirState) {
      if (!dirState?.current) return null;
      const { provider, model } = dirState.current;
      for (const g of dirState.groups || []) {
        if (g.id !== provider) continue;
        const found = (g.models || []).find((m) => m.id === model);
        if (found?.name) return found.name;
      }
      return model || null;
    }

    /* ─────────────── Shared Formatters & Popover Helper ─────────────── */
    function formatCompactCount(n) {
      if (!Number.isFinite(n) || n <= 0) return '0';
      if (n < 1000) return String(Math.round(n));
      if (n < 1_000_000) return `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1)}K`;
      return `${(n / 1_000_000).toFixed(n >= 100_000_000 ? 0 : 1)}M`;
    }

    function formatWindowShort(n) {
      if (!Number.isFinite(n) || n <= 0) return '512K';
      if (n >= 1_000_000) {
        const m = n / 1_000_000;
        return `${Math.abs(m - Math.round(m)) < 0.08 ? Math.round(m) : m.toFixed(1)}M`;
      }
      return `${Math.round(n / 1000)}K`;
    }

    function formatExact(n) {
      return Number.isFinite(n) ? Math.round(n).toLocaleString() : '0';
    }

    function formatDur(ms) {
      const s = ms / 1000;
      if (s < 60) return `${s.toFixed(1)}s`;
      const m = Math.floor(s / 60);
      return `${m}m ${Math.round(s % 60)}s`;
    }

    function formatCachePct(cacheRead, billedIn) {
      if (billedIn <= 0) return null;
      const pct = (cacheRead / billedIn) * 100;
      if (cacheRead >= billedIn) return '100';
      const rounded = Math.round(pct);
      if (rounded < 100) return String(rounded);
      for (let d = 1; d <= 3; d++) {
        const s = pct.toFixed(d);
        if (Number(s) < 100) return s;
      }
      return '99.9';
    }

    function deriveWindowStats(nodes) {
      const turns = new Set();
      let steps = 0;
      let llmMs = 0;
      let toolMs = 0;
      let ttftMs = 0;
      let ttftSteps = 0;
      let decodeMs = 0;
      let decodeTokens = 0;
      if (!Array.isArray(nodes)) return { turns: 0, steps, llmMs, toolMs, ttftMs, ttftSteps, decodeMs, decodeTokens };
      for (const node of nodes) {
        if (node.kind === 'tool-result') {
          if (node.callTime !== null) toolMs += Math.max(0, node.time - node.callTime);
          continue;
        }
        if (node.kind !== 'assistant') continue;
        turns.add(node.turn);
        steps += 1;
        if (node.timing && node.timing.stepStartTime !== null) {
          llmMs += Math.max(0, node.timing.completedTime - node.timing.stepStartTime);
        }
        if (node.timing && node.timing.firstTokenTime != null && node.timing.stepStartTime != null) {
          ttftMs += Math.max(0, node.timing.firstTokenTime - node.timing.stepStartTime);
          ttftSteps += 1;
        }
        if (node.timing && node.timing.firstTokenTime != null && node.timing.completedTime != null && node.usage?.outputTokens !== undefined) {
          decodeMs += Math.max(0, node.timing.completedTime - node.timing.firstTokenTime);
          decodeTokens += node.usage.outputTokens;
        }
      }
      return { turns: turns.size, steps, llmMs, toolMs, ttftMs, ttftSteps, decodeMs, decodeTokens };
    }

    function PortaledPopover({ open, anchorRef, anchorName, onClose, className, ariaLabel, widthPx, children }) {
      const panelRef = React.useRef(null);
      const supportsAnchor = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('anchor-name', '--a');
      const [pos, setPos] = React.useState({ left: 16, bottom: 56 });

      React.useLayoutEffect(() => {
        if (!open || supportsAnchor || !anchorRef.current) return;
        const w = widthPx || 300;
        const update = () => {
          if (!anchorRef.current) return;
          const rect = anchorRef.current.getBoundingClientRect();
          const maxLeft = Math.max(12, window.innerWidth - w - 12);
          setPos({
            left: Math.min(maxLeft, Math.max(12, rect.right - w)),
            bottom: Math.max(12, window.innerHeight - rect.top + 10),
          });
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
      }, [open, anchorRef, supportsAnchor, widthPx]);

      React.useEffect(() => {
        if (!open) return;
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        const onOutside = (e) => {
          const target = e.target;
          if (anchorRef.current?.contains(target) || panelRef.current?.contains(target)) return;
          onClose();
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onOutside, true);
        document.addEventListener('click', onOutside, true);
        return () => {
          document.removeEventListener('keydown', onKey);
          document.removeEventListener('pointerdown', onOutside, true);
          document.removeEventListener('click', onOutside, true);
        };
      }, [open, onClose, anchorRef]);

      if (!open || !ReactDOM || typeof document === 'undefined') return null;
      const panelStyle = supportsAnchor && anchorName
        ? { positionAnchor: anchorName, right: 'max(12px, anchor(right))', bottom: 'max(12px, calc(anchor(top) + 10px))' }
        : { left: `${pos.left}px`, bottom: `${pos.bottom}px` };

      return ReactDOM.createPortal(
        h(
          'div',
          { ref: panelRef, className, role: 'dialog', 'aria-label': ariaLabel, style: panelStyle },
          children
        ),
        document.body
      );
    }

    /* ─────────────── Physical Water-Vial Canvas Wrapper (vial-core.js) ─────────────── */
    function PhysicalWaterVialCanvas({ fill, maxTokens, ratios, streaming, isDark, camp, accentTone, hoveredSlice, tip }) {
      const canvasRef = React.useRef(null);
      const stateRef = React.useRef(null);
      const vialRef = React.useRef(null);
      const wakeRef = React.useRef(null);

      stateRef.current = {
        isDark,
        camp: camp === 'claude' ? 'claude' : 'gemini',
        accentTone: accentTone || 'cobalt',
        critical: fill >= 0.85,
        fill: Math.max(0.06, Math.min(0.95, fill)),
        maxTokens: maxTokens > 0 ? maxTokens : 512000,
        hoveredSlice,
        streaming,
        ratios,
      };

      React.useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !vialApi || typeof vialApi.mountPhysicalWaterVial !== 'function') return;

        let disposed = false;
        let rafId = 0;
        let lastTs = performance.now();
        let vial = null;

        const schedule = () => {
          if (disposed || rafId || !vial) return;
          lastTs = performance.now();
          const tick = (ts) => {
            rafId = 0;
            if (disposed || !vial) return;
            const dt = Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000));
            lastTs = ts;
            vial.step(dt);
            if (!vial.isSettled()) rafId = window.requestAnimationFrame(tick);
          };
          rafId = window.requestAnimationFrame(tick);
        };

        const reduceMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
          : false;

        vial = vialApi.mountPhysicalWaterVial(canvas, {
          fill: stateRef.current.fill,
          isDark: stateRef.current.isDark,
          streaming: stateRef.current.streaming,
          maxTokens: stateRef.current.maxTokens,
          reduceMotion,
          getState: () => stateRef.current,
          onWake: schedule,
        });

        vialRef.current = vial;
        wakeRef.current = schedule;

        vial.agitate(1.35);
        schedule();

        return () => {
          disposed = true;
          if (rafId) window.cancelAnimationFrame(rafId);
          vialRef.current = null;
          wakeRef.current = null;
          try { vial.dispose(); } catch { /* ignore */ }
        };
      }, []);

      React.useEffect(() => {
        if (vialRef.current) {
          vialRef.current.wake();
          if (wakeRef.current) wakeRef.current();
        }
      }, [fill, maxTokens, streaming, isDark, camp, accentTone, hoveredSlice, ratios[0], ratios[1], ratios[2]]);

      return h('canvas', {
        ref: canvasRef,
        className: 'ap-vial-canvas',
        width: 96,
        height: 220,
        title: tip,
        onClick: () => {
          if (vialRef.current) {
            vialRef.current.agitate(2.0);
            vialRef.current.spawnDroplet();
            if (wakeRef.current) wakeRef.current();
          }
        },
      });
    }

    /* ─────────────── Live Telemetry HUD + Obsidian Prism Water-Vial Context ─────────────── */
    function createTelemetryPills(ctx, runtime) {
      const t = createTranslator(ctx);

      function PrismActivityPill({ sessionId, useChat, useProjection, useSession }) {
        useStore(runtime);
        const running = typeof useSession === 'function' ? (useSession(s => s?.running) ?? false) : false;
        React.useEffect(() => {
          runtime.setSessionRunning(sessionId, running);
          return () => runtime.setSessionRunning(sessionId, false);
        }, [sessionId, running]);

        const settledNodes = typeof useChat === 'function' ? useChat(s => s?.legacy?.nodes) : undefined;
        const projected = typeof useProjection === 'function' ? useProjection('sessionStats') : undefined;
        const stats = React.useMemo(() => projected ?? deriveWindowStats(settledNodes), [projected, settledNodes]);
        const [open, setOpen] = React.useState(false);
        const anchorRef = React.useRef(null);
        const uid = React.useId ? React.useId().replace(/[^a-zA-Z0-9_-]/g, '') : 'act';
        const anchorName = `--ap-stat-${uid}`;

        const tps = stats.decodeMs > 0 && stats.decodeTokens > 0
          ? `${(stats.decodeTokens / (stats.decodeMs / 1000)).toFixed(1)} tok/s`
          : null;

        const labelText = running
          ? (tps ? `${tps} · ${t('telemetry.streaming')}` : t('telemetry.streaming'))
          : stats.steps > 0
            ? `${tps ?? `${stats.turns}${t('telemetry.turns')}/${stats.steps}${t('telemetry.steps')}`}`
            : t('telemetry.ready');

        const hasDetails = stats.steps > 0 || stats.llmMs > 0 || stats.toolMs > 0 || tps !== null;

        return h(
          'span',
          { ref: anchorRef, style: { anchorName }, className: 'ap-telemetry-anchor', 'data-composer-stat': 'activity' },
          h(
            'button',
            {
              type: 'button',
              className: 'ap-telemetry-pill',
              'aria-haspopup': hasDetails ? 'dialog' : undefined,
              'aria-expanded': hasDetails ? String(open) : undefined,
              onClick: () => { if (hasDetails) setOpen((v) => !v); },
            },
            h('span', { className: running ? 'ap-telemetry-dot running' : 'ap-telemetry-dot', 'aria-hidden': 'true' }),
            h('span', null, labelText),
            stats.steps > 0 && tps
              ? h('span', { style: { opacity: 0.7 } }, `· ${stats.turns}${t('telemetry.turns')}/${stats.steps}${t('telemetry.steps')}`)
              : null
          ),
          h(
            PortaledPopover,
            {
              open: open && hasDetails,
              anchorRef,
              anchorName,
              onClose: () => setOpen(false),
              className: 'ap-telemetry-panel',
              ariaLabel: t('telemetry.speedTitle'),
              widthPx: 280,
            },
            h(
              'div',
              { className: 'ap-telemetry-head' },
              h('span', null, t('telemetry.speedTitle')),
              h('span', { style: { fontWeight: 500, opacity: 0.78 } }, `${stats.turns}${t('telemetry.turns')} · ${stats.steps}${t('telemetry.steps')}`)
            ),
            h(
              'dl',
              { className: 'ap-telemetry-dl' },
              tps ? [h('dt', { key: 'dt-s' }, t('telemetry.avgSpeed')), h('dd', { key: 'dd-s' }, tps)] : null,
              stats.ttftSteps > 0 ? [h('dt', { key: 'dt-t' }, t('telemetry.ttft')), h('dd', { key: 'dd-t' }, formatDur(stats.ttftMs / stats.ttftSteps))] : null,
              stats.llmMs > 0 ? [h('dt', { key: 'dt-l' }, t('telemetry.llmTime')), h('dd', { key: 'dd-l' }, formatDur(stats.llmMs))] : null,
              stats.toolMs > 0 ? [h('dt', { key: 'dt-tl' }, t('telemetry.toolTime')), h('dd', { key: 'dd-tl' }, formatDur(stats.toolMs))] : null
            )
          )
        );
      }

      function PrismUsagePill({ useProjection }) {
        useStore(runtime);
        const usage = typeof useProjection === 'function' ? useProjection('tokenUsage') : undefined;
        const [open, setOpen] = React.useState(false);
        const anchorRef = React.useRef(null);
        const uid = React.useId ? React.useId().replace(/[^a-zA-Z0-9_-]/g, '') : 'usg';
        const anchorName = `--ap-stat-${uid}`;

        const uncached = usage?.uncachedInputTokens ?? 0;
        const cacheRead = usage?.cacheReadTokens ?? 0;
        const cacheWrite = usage?.cacheWriteTokens ?? 0;
        const output = usage?.outputTokens ?? 0;
        const billedIn = uncached + cacheRead + cacheWrite;
        const total = billedIn + output;
        const cachePct = formatCachePct(cacheRead, billedIn);

        return h(
          'span',
          { ref: anchorRef, style: { anchorName }, className: 'ap-telemetry-anchor', 'data-composer-stat': 'usage' },
          h(
            'button',
            {
              type: 'button',
              className: 'ap-telemetry-pill',
              'aria-haspopup': 'dialog',
              'aria-expanded': String(open),
              onClick: () => setOpen((v) => !v),
            },
            h('span', { style: { color: 'var(--dsw-alias-brand-primary)' }, 'aria-hidden': 'true' }, '◈'),
            h('span', null, `${formatCompactCount(total)} tok`),
            cachePct !== null ? h('span', { style: { opacity: 0.72 } }, `· ${cachePct}% ${t('telemetry.cache')}`) : null
          ),
          h(
            PortaledPopover,
            {
              open,
              anchorRef,
              anchorName,
              onClose: () => setOpen(false),
              className: 'ap-telemetry-panel',
              ariaLabel: t('telemetry.usageTitle'),
              widthPx: 280,
            },
            h(
              'div',
              { className: 'ap-telemetry-head' },
              h('span', null, t('telemetry.usageTitle')),
              h('span', { style: { fontWeight: 500, opacity: 0.78 } }, `${formatExact(total)} tok`)
            ),
            h(
              'dl',
              { className: 'ap-telemetry-dl' },
              cachePct !== null ? [h('dt', { key: 'dt-c' }, t('telemetry.cacheHit')), h('dd', { key: 'dd-c' }, `${cachePct}%`)] : null,
              h('dt', null, t('telemetry.uncachedIn')),
              h('dd', null, formatExact(uncached)),
              h('dt', null, t('telemetry.cacheRead')),
              h('dd', null, formatExact(cacheRead)),
              cacheWrite > 0 ? [h('dt', { key: 'dt-cw' }, t('telemetry.cacheWrite')), h('dd', { key: 'dd-cw' }, formatExact(cacheWrite))] : null,
              h('dt', null, t('telemetry.output')),
              h('dd', null, formatExact(output))
            )
          )
        );
      }

      function PrismContextVialPill({ sessionId, useChat, useProjection, useSession }) {
        const snap = useStore(runtime);
        const running = typeof useSession === 'function' ? (useSession(s => s?.running) ?? false) : false;
        const pressure = typeof useProjection === 'function' ? useProjection('contextPressure') : undefined;
        const breakdown = typeof useProjection === 'function' ? useProjection('contextBreakdown') : undefined;
        const usage = typeof useProjection === 'function' ? useProjection('tokenUsage') : undefined;
        const projectedStats = typeof useProjection === 'function' ? useProjection('sessionStats') : undefined;
        const settledNodes = typeof useChat === 'function' ? useChat(s => s?.legacy?.nodes) : undefined;
        const stats = React.useMemo(() => projectedStats ?? deriveWindowStats(settledNodes), [projectedStats, settledNodes]);
        const { dirState } = useModelDirectoryState(runtime, sessionId);

        const [open, setOpen] = React.useState(false);
        const [hoveredSlice, setHoveredSlice] = React.useState(-1);
        const anchorRef = React.useRef(null);
        const uid = React.useId ? React.useId().replace(/[^a-zA-Z0-9_-]/g, '') : 'vial';
        const anchorName = `--ap-stat-${uid}`;

        const maxTokens = pressure?.contextWindow && pressure.contextWindow > 0 ? pressure.contextWindow : 512000;
        const sysTok = breakdown?.systemTokens ?? 0;
        const msgTok = breakdown?.messageTokens ?? 0;
        const toolTok = breakdown?.toolsTokens ?? 0;
        const usedTokens = pressure?.projectedTokens ?? pressure?.pressureTokens ?? (sysTok + msgTok + toolTok);
        const fill = maxTokens > 0 ? Math.max(0, Math.min(1, usedTokens / maxTokens)) : 0;
        const pctText = `${(fill * 100).toFixed(1)}%`;
        const compactPct = `${Math.round(fill * 100)}%`;

        const ratios = maxTokens > 0
          ? [sysTok / maxTokens, msgTok / maxTokens, toolTok / maxTokens]
          : [0, 0, 0];

        const activeModelName = resolveActiveModelName(dirState) || 'Active Model';
        const camp = detectModelCamp(dirState?.current?.model, dirState?.current?.provider);
        const pal = DARK_PALETTES[snap.settings.palette] || DARK_PALETTES.codexDusk;

        const tpsNum = stats.decodeMs > 0 && stats.decodeTokens > 0
          ? (stats.decodeTokens / (stats.decodeMs / 1000)).toFixed(1)
          : null;
        const ttftText = stats.ttftSteps > 0 ? formatDur(stats.ttftMs / stats.ttftSteps) : '—';

        const uncached = usage?.uncachedInputTokens ?? 0;
        const cacheRead = usage?.cacheReadTokens ?? 0;
        const cacheWrite = usage?.cacheWriteTokens ?? 0;
        const output = usage?.outputTokens ?? 0;
        const billedIn = uncached + cacheRead + cacheWrite;
        const cachePctStr = formatCachePct(cacheRead, billedIn);
        const cachePctNum = billedIn > 0 ? Math.min(100, Math.round((cacheRead / billedIn) * 100)) : 0;

        const sliceRows = [
          { idx: 0, label: t('vial.system'), value: sysTok, color: '#60A5FA' },
          { idx: 1, label: t('vial.messages'), value: msgTok, color: '#38BDF8' },
          { idx: 2, label: t('vial.tools'), value: toolTok, color: '#A78BFA' },
        ];

        return h(
          'span',
          { ref: anchorRef, style: { anchorName }, className: 'ap-telemetry-anchor', 'data-composer-stat': 'context-vial' },
          h(
            'button',
            {
              type: 'button',
              className: 'ap-telemetry-pill',
              'aria-haspopup': 'dialog',
              'aria-expanded': String(open),
              title: `${t('vial.title')} (${formatCompactCount(usedTokens)} / ${formatWindowShort(maxTokens)})`,
              onClick: () => setOpen((v) => !v),
            },
            h(
              'span',
              { className: 'ap-mini-vial', 'data-critical': String(fill >= 0.85), 'aria-hidden': 'true' },
              h('span', { className: 'ap-mini-vial-fill', style: { height: `${Math.max(12, Math.round(fill * 100))}%` } }),
              h('span', { className: 'ap-mini-vial-glare' })
            ),
            h('span', null, compactPct)
          ),
          h(
            PortaledPopover,
            {
              open,
              anchorRef,
              anchorName,
              onClose: () => { setOpen(false); setHoveredSlice(-1); },
              className: 'ap-vial-popover',
              ariaLabel: t('vial.title'),
              widthPx: 416,
            },
            h(
              'div',
              { className: 'ap-vial-left' },
              h(
                'div',
                { className: 'ap-vial-left-top' },
                h('span', { className: 'ap-vial-max' }, formatWindowShort(maxTokens)),
                h('span', { className: 'ap-vial-pct' }, pctText)
              ),
              h(PhysicalWaterVialCanvas, {
                fill,
                maxTokens,
                ratios,
                streaming: running,
                isDark: snap.dark,
                camp,
                accentTone: pal.vialTone,
                hoveredSlice,
                tip: t('vial.tip'),
              }),
              h('div', { className: 'ap-vial-status', 'data-streaming': String(running) }, running ? t('vial.streaming') : t('vial.idle'))
            ),
            h(
              'div',
              { className: 'ap-vial-right' },
              h(
                'div',
                { className: 'ap-vial-model-card' },
                h(
                  'div',
                  { className: 'ap-vial-model-top' },
                  h('span', { className: 'ap-vial-model-name', title: activeModelName }, activeModelName),
                  h('span', { className: 'ap-vial-badge-live' }, t('vial.verified'))
                ),
                h(
                  'div',
                  { className: 'ap-vial-model-metrics' },
                  h('span', null, `TTFT ${ttftText}`),
                  h('span', null, tpsNum ? `TPS ${tpsNum} tok/s` : 'TPS —')
                )
              ),
              h(
                'div',
                { className: 'ap-vial-spec-head' },
                h('span', { className: 'ap-vial-spec-title' }, t('vial.spectrum')),
                h('span', { className: 'ap-vial-spec-nums' }, `${formatCompactCount(usedTokens)} / ${formatWindowShort(maxTokens)} · ${pctText}`)
              ),
              h(
                'div',
                { className: 'ap-vial-slices' },
                ...sliceRows.map((row) =>
                  h(
                    'div',
                    {
                      key: row.idx,
                      className: 'ap-vial-slice-row',
                      onMouseEnter: () => setHoveredSlice(row.idx),
                      onMouseLeave: () => setHoveredSlice(-1),
                    },
                    h(
                      'span',
                      { className: 'ap-vial-slice-left' },
                      h('span', { className: 'ap-vial-slice-dot', style: { background: row.color } }),
                      h('span', null, row.label)
                    ),
                    h('span', { className: 'ap-vial-slice-val' }, formatCompactCount(row.value))
                  )
                )
              ),
              h(
                'div',
                { className: 'ap-vial-cache-box' },
                h(
                  'div',
                  { className: 'ap-vial-cache-meta' },
                  h('span', null, t('telemetry.cacheHit')),
                  h('span', { style: { fontWeight: 600 } }, cachePctStr !== null ? `${cachePctStr}%` : '—')
                ),
                h(
                  'div',
                  { className: 'ap-vial-cache-bar' },
                  h('div', { className: 'ap-vial-cache-fill', style: { width: `${cachePctNum}%` } })
                ),
                h(
                  'div',
                  { className: 'ap-vial-cache-meta' },
                  h('span', null, `${t('telemetry.cacheRead')} ${formatCompactCount(cacheRead)}`),
                  h('span', null, `${t('telemetry.output')} ${formatCompactCount(output)}`)
                ),
                h('span', { className: 'ap-vial-hint' }, t('vial.tip'))
              )
            )
          )
        );
      }

      return { PrismActivityPill, PrismUsagePill, PrismContextVialPill };
    }

    /* ─────────────── Obsidian Prism 4-Mascot Pixel Stage (Strictly 4 Big Mascots) ─────────────── */
    function createMascotDockStage(runtime) {
      function MascotDockInner({ sessionId, useSession, s }) {
        const hostRef = React.useRef(null);
        const rigRef = React.useRef(null);
        const prevRunningRef = React.useRef(false);

        const running = typeof useSession === 'function' ? (useSession(st => st?.running) ?? false) : false;
        React.useEffect(() => {
          runtime.setSessionRunning(sessionId, running);
          return () => runtime.setSessionRunning(sessionId, false);
        }, [sessionId, running]);

        const { dirState } = useModelDirectoryState(runtime, sessionId);
        const camp = detectModelCamp(dirState?.current?.model, dirState?.current?.provider);

        const mascotSpec = React.useMemo(() => {
          if (!mascotApi || typeof mascotApi.encodeMascotSpec !== 'function') return 'quad';
          return mascotApi.encodeMascotSpec({
            c: s.petClaude ? 1 : 0,
            k: s.petGemini ? 1 : 0,
            d: s.petCodex ? 1 : 0,
            w: s.petDeepSeek ? 1 : 0,
            minis: false,
          });
        }, [s.petClaude, s.petGemini, s.petCodex, s.petDeepSeek]);

        React.useEffect(() => {
          const el = hostRef.current;
          if (!el || !mascotApi || typeof mascotApi.mountDualMascotStage !== 'function') return;
          if (mascotSpec === 'off') return;

          const rig = mascotApi.mountDualMascotStage(el, {
            camp,
            mascot: mascotSpec,
            quadEnabled: Boolean(s.petCodex || s.petDeepSeek),
            miniPileEnabled: false,
            streaming: running,
          });
          rigRef.current = rig;
          const unsubRim = runtime.subscribeRim((rim) => {
            if (!rigRef.current || typeof rigRef.current.setRimLight !== 'function') return;
            try { rigRef.current.setRimLight(rim); } catch { /* ignore */ }
          });
          return () => {
            unsubRim();
            rigRef.current = null;
            try { rig?.dispose?.(); } catch { /* ignore */ }
          };
        }, []);

        React.useEffect(() => {
          const rig = rigRef.current;
          if (!rig) return;
          rig.setState({
            camp,
            mascot: mascotSpec,
            miniPileEnabled: false,
            streaming: running,
          });
          if (prevRunningRef.current && !running) {
            try { rig.notify('streamDone', { error: false }); } catch { /* ignore */ }
          }
          prevRunningRef.current = running;
        }, [camp, mascotSpec, running]);

        if (mascotSpec === 'off') return null;

        return h(
          'div',
          { className: 'ap-mascot-dock-wrap', 'aria-hidden': 'true' },
          h('div', { ref: hostRef, className: 'ag-cs-dual-stage' })
        );
      }

      return function MascotDockStage(props) {
        const snap = useStore(runtime);
        const s = snap.settings;
        if (!s.enabled || s.petStage === 'off') return null;
        if (!s.petClaude && !s.petGemini && !s.petCodex && !s.petDeepSeek) return null;
        return h(MascotDockInner, { ...props, s });
      };
    }

    /* ─────────────── WebGL2 AI Horizon Aurora + Interactive Matrix Ripple Backdrop ─────────────── */
    function createBackdropStage(runtime) {
      function BackdropStage({ hero, snap }) {
        const wrapRef = React.useRef(null);
        const matrixCanvasRef = React.useRef(null);
        const horizonCanvasRef = React.useRef(null);
        const stateRef = React.useRef({
          hero: Boolean(hero),
          dark: snap.dark,
          palette: snap.settings.palette,
          ambientAurora: snap.settings.ambientAurora,
          matrixRipple: snap.settings.matrixRipple,
          glowIntensity: snap.settings.glowIntensity,
          running: snap.anyRunning,
        });
        const burstTriggerRef = React.useRef(null);

        stateRef.current = {
          hero: Boolean(hero),
          dark: snap.dark,
          palette: snap.settings.palette,
          ambientAurora: snap.settings.ambientAurora,
          matrixRipple: snap.settings.matrixRipple,
          glowIntensity: snap.settings.glowIntensity,
          running: snap.anyRunning,
        };

        const prevRunningRef = React.useRef(snap.anyRunning);
        React.useEffect(() => {
          if (snap.anyRunning && !prevRunningRef.current && burstTriggerRef.current) {
            burstTriggerRef.current('liftoff');
          } else if (!snap.anyRunning && prevRunningRef.current && burstTriggerRef.current) {
            burstTriggerRef.current('complete');
          }
          prevRunningRef.current = snap.anyRunning;
        }, [snap.anyRunning]);

        React.useEffect(() => {
          const wrapEl = wrapRef.current;
          if (!wrapEl || !rippleCore) return;
          const containerEl = wrapEl.closest('[data-conversation-content]') || wrapEl.parentElement;
          const matrixCv = matrixCanvasRef.current;
          const horizonCv = horizonCanvasRef.current;
          if (!containerEl) return;
          const canvases = [matrixCv, horizonCv].filter(Boolean);
          const onContextLost = (event) => {
            event.currentTarget.setAttribute('data-ap-context-lost', '');
          };
          const onContextRestored = (event) => {
            event.currentTarget.removeAttribute('data-ap-context-lost');
            startLoop();
          };

          let disposed = false;
          let rafId = 0;
          let ro = null;
          let lastDraw = performance.now();
          let waves = null;
          let field = null;
          let glow = null;
          let cols = 0;
          let rows = 0;
          let width = 0;
          let height = 0;
          let dpr = 1;
          let auraPtr = { x: 0, y: 0, active: false, lastAt: 0 };
          let lastPos = null;
          let phase = 'idle';
          let phaseAt = performance.now();
          let tideTimer = 0;

          const { cellWidth: CW, cellHeight: CH } = rippleCore.RIPPLE;
          const isReduced = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'
            ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
            : false;

          const isIgnorableClick = (target) => {
            if (!target || typeof target.closest !== 'function') return false;
            const roleEl = target.closest('[role]');
            const role = roleEl?.getAttribute?.('role') || '';
            if (/^(?:button|textbox|menu|listbox|menuitem|tab|switch|dialog)$/.test(role)) return true;
            return Boolean(target.closest('button, a, input, textarea, select, label, [contenteditable="true"], [data-composer-card], [data-code-block-content], [data-message-bubble]'));
          };

          const rebuildSize = () => {
            if (disposed) return;
            const w = Math.max(0, Math.round(containerEl.clientWidth || 0));
            const h = Math.max(0, Math.round(containerEl.clientHeight || 0));
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            if (w <= 0 || h <= 0) return;
            width = w;
            height = h;

            if (matrixCv && stateRef.current.matrixRipple) {
              const nextCols = Math.max(1, Math.ceil(w / CW));
              const nextRows = Math.max(1, Math.ceil(h / CH));
              const pw = Math.round(nextCols * CW * dpr);
              const ph = Math.round(nextRows * CH * dpr);
              if (!waves || nextCols !== cols || nextRows !== rows || matrixCv.width !== pw || matrixCv.height !== ph) {
                cols = nextCols;
                rows = nextRows;
                matrixCv.width = pw;
                matrixCv.height = ph;
                matrixCv.style.width = `${cols * CW}px`;
                matrixCv.style.height = `${rows * CH}px`;
                waves = rippleCore.createWaveField(cols, rows);
                if (!field) {
                  field = rippleCore.createGlyphField(matrixCv, cols, rows, waves, {});
                } else {
                  field.resize(cols, rows, waves, dpr);
                }
              }
            }

            if (horizonCv && stateRef.current.ambientAurora) {
              const gDpr = Math.min(dpr, 1.25);
              if (!glow) {
                glow = rippleCore.mountBrandHorizonGlow(horizonCv, { width: w, height: h, dpr: gDpr });
              } else {
                glow.resize(w, h, gDpr);
              }
            }
          };

          burstTriggerRef.current = (kind) => {
            const now = performance.now();
            if (kind === 'liftoff') {
              phase = 'start';
              phaseAt = now;
              if (field && typeof field.triggerLiftoffBurst === 'function') {
                field.triggerLiftoffBurst(0.5, 0.72);
              }
            } else if (kind === 'complete') {
              phase = 'complete';
              phaseAt = now;
              if (field && typeof field.triggerTideSwell === 'function') {
                field.triggerTideSwell();
              }
            }
          };

          const onPointerMove = (e) => {
            const heroWrap = wrapEl.querySelector('.ap-hero-prism-wrap');
            if (heroWrap && !isReduced()) {
              const wr = wrapEl.getBoundingClientRect();
              if (wr.width > 0 && wr.height > 0) {
                const nx = ((e.clientX - wr.left) / wr.width - 0.5) * 2;
                const ny = ((e.clientY - wr.top) / wr.height - 0.5) * 2;
                heroWrap.style.setProperty('--ap-hx', nx.toFixed(3));
                heroWrap.style.setProperty('--ap-hy', ny.toFixed(3));
              }
            }
            if (isReduced() || !stateRef.current.matrixRipple || !matrixCv || !waves) return;
            const rect = matrixCv.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
              auraPtr.active = false;
              lastPos = null;
              return;
            }
            const now = performance.now();
            if (lastPos) {
              const dist = Math.hypot(x - lastPos.x, y - lastPos.y);
              const dt = Math.max(0.006, (now - lastPos.t) / 1000);
              const speed = dist / dt;
              if (speed > 260 && dist > 18) {
                waves.skimmer?.(Math.floor(x / CW), Math.floor(y / CH), Math.min(1, (speed - 260) / 1600));
              }
            }
            lastPos = { x, y, t: now };
            auraPtr = { x, y, active: true, lastAt: now };
          };

          const onPointerLeave = () => {
            auraPtr.active = false;
            lastPos = null;
          };

          const onPointerDown = (e) => {
            if (e.button !== 0 || isReduced() || !stateRef.current.matrixRipple || !matrixCv || !waves) return;
            if (isIgnorableClick(e.target)) return;
            const rect = matrixCv.getBoundingClientRect();
            const col = Math.floor((e.clientX - rect.left) / CW);
            const row = Math.floor((e.clientY - rect.top) / CH);
            if (col >= 0 && row >= 0 && col < cols && row < rows) {
              waves.disturb(col, row, { amplitudeScale: 1.15, radiusScale: 1.05, duration: 0.42 });
              field?.invalidate?.();
            }
          };

          const frame = (now) => {
            rafId = 0;
            if (disposed) return;
            if (document.hidden) return;
            const st = stateRef.current;
            const still = isReduced();
            const pal = DARK_PALETTES[st.palette] || DARK_PALETTES.codexDusk;
            const intensity = Math.max(0.15, Math.min(1, st.glowIntensity / 100));
            const dt = still ? 0 : Math.min(0.05, Math.max(0.004, (now - lastDraw) / 1000));
            lastDraw = now;

            // Advance 2D ripple matrix field
            if (field && waves && st.matrixRipple) {
              waves.advance(dt, 12);
              let auraStrength = 0;
              if (auraPtr.active) {
                const age = now - auraPtr.lastAt;
                if (age >= 1200) {
                  auraPtr.active = false;
                } else {
                  const fade = age <= 700 ? 1 : (1200 - age) / 500;
                  auraStrength = fade * intensity;
                }
              }
              const isHero = st.hero;
              const matrixPal = {
                dark: st.dark,
                spectrum: pal.spectrum || 'default',
                ink: st.dark ? [146, 158, 184] : [104, 116, 138],
                wave: st.dark ? [196, 224, 255] : [37, 99, 235],
                fontFamily: 'ui-monospace, Consolas, monospace',
                ambientIntensity: isHero ? Math.min(1, 0.55 + 0.55 * intensity) : Math.min(0.85, 0.35 + 0.5 * intensity),
                alphaScale: isHero ? 0.96 : 0.46,
                nebulaLiftScale: isHero ? 0.95 : 0.65,
                auraLiftScale: isHero ? 0.92 : 0.55,
                prismStrength: (isHero ? 0.95 : 0.68) * intensity,
                aura: auraStrength > 0.01
                  ? { x: auraPtr.x, y: auraPtr.y, radius: isHero ? 235 : 190, strength: auraStrength, active: true }
                  : { x: 0, y: 0, radius: 220, strength: 0, active: false },
                auraPhase: now * 0.00055,
              };
              field.draw(now, matrixPal, still);
            } else if (matrixCv && !st.matrixRipple) {
              try { matrixCv.getContext('2d')?.clearRect?.(0, 0, matrixCv.width, matrixCv.height); } catch { /* ignore */ }
            }

            // Advance WebGL2 AI Horizon Plasma Glow (full-height canvas like Obsidian Prism)
            if (glow && st.ambientAurora) {
              let reach = st.hero ? 0.52 : 0.42;
              let prism = st.hero ? 0.58 : 0.44;
              let surge = 0;
              let speed = 1.05;
              let strength = (st.hero ? 0.90 : 0.76) * intensity + 0.12;

              if (st.running || (phase === 'start' && now - phaseAt < 1200)) {
                if (phase === 'start') {
                  const p = Math.min(1, (now - phaseAt) / 1100);
                  const env = Math.sin(p * Math.PI);
                  reach += 0.14 * env;
                  prism = 0.84;
                  surge = 0.58 * env;
                  speed = 1.7;
                  strength = Math.min(1, strength + 0.22);
                  if (p >= 1) { phase = st.running ? 'running' : 'idle'; phaseAt = now; }
                } else {
                  reach += 0.08;
                  prism = 0.80;
                  surge = 0.06 * (1 + Math.sin(now * 0.0022));
                  speed = 1.5;
                  strength = Math.min(1, strength + 0.18);
                }
              } else if (phase === 'complete') {
                const p = Math.min(1, (now - phaseAt) / 1300);
                const ease = 1 - Math.pow(1 - p, 2);
                prism = 0.82 * (1 - ease) + 0.44 * ease;
                surge = -0.42 * (1 - ease);
                speed = 1.45 * (1 - ease) + 1.05 * ease;
                if (p >= 1) { phase = 'idle'; phaseAt = now; }
              }

              const glowOpts = {
                dark: st.dark,
                still,
                strength: Math.min(1, strength),
                reach,
                prism,
                surge,
                speed,
                ambientIntensity: Math.min(1, 0.50 + 0.55 * intensity),
                spectrum: pal.spectrum || 'default',
              };
              if (still) glow.drawStaticSnapshot(now, glowOpts);
              else glow.draw(now, glowOpts);
            } else if (glow && !st.ambientAurora) {
              glow.clear();
            }

            if (!still) {
              rafId = window.requestAnimationFrame(frame);
            }
          };

          const startLoop = () => {
            if (disposed || rafId || document.hidden) return;
            lastDraw = performance.now();
            rafId = window.requestAnimationFrame(frame);
          };

          const onVisibility = () => {
            if (document.hidden) {
              if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
            } else {
              rebuildSize();
              startLoop();
            }
          };

          for (const canvas of canvases) {
            canvas.addEventListener('webglcontextlost', onContextLost);
            canvas.addEventListener('webglcontextrestored', onContextRestored);
          }
          rebuildSize();
          if (typeof ResizeObserver === 'function') {
            ro = new ResizeObserver(() => {
              rebuildSize();
              if (isReduced()) frame(performance.now());
            });
            ro.observe(containerEl);
          }

          // Subtle initial welcome tide wave on Hero mount
          if (stateRef.current.hero && field && typeof field.triggerTideSwell === 'function' && !isReduced()) {
            tideTimer = window.setTimeout(() => {
              if (!disposed) field?.triggerTideSwell?.();
            }, 140);
          }

          containerEl.addEventListener('pointermove', onPointerMove, { passive: true });
          containerEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
          containerEl.addEventListener('pointerdown', onPointerDown, { passive: true });
          document.addEventListener('visibilitychange', onVisibility);
          window.addEventListener('focus', startLoop);

          startLoop();

          return () => {
            disposed = true;
            burstTriggerRef.current = null;
            if (rafId) window.cancelAnimationFrame(rafId);
            if (tideTimer) window.clearTimeout(tideTimer);
            containerEl.removeEventListener('pointermove', onPointerMove);
            containerEl.removeEventListener('pointerleave', onPointerLeave);
            containerEl.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('focus', startLoop);
            for (const canvas of canvases) {
              canvas.removeEventListener('webglcontextlost', onContextLost);
              canvas.removeEventListener('webglcontextrestored', onContextRestored);
              canvas.removeAttribute('data-ap-context-lost');
            }
            try { ro?.disconnect(); } catch { /* ignore */ }
            try { field?.dispose?.(); } catch { /* ignore */ }
            try { glow?.dispose?.(); } catch { /* ignore */ }
          };
        }, [snap.settings.ambientAurora, snap.settings.matrixRipple]);

        const uid = React.useId ? React.useId().replace(/[^a-zA-Z0-9_-]/g, '') : 'hero';
        const beamId = `ap-hero-beam-${uid}`;
        const facetLId = `ap-hero-facet-l-${uid}`;
        const facetRId = `ap-hero-facet-r-${uid}`;

        return h(
          'div',
          { ref: wrapRef, className: 'ap-stage-backdrop', 'data-hero': String(Boolean(hero)), 'aria-hidden': 'true' },
          snap.settings.matrixRipple ? h('canvas', { ref: matrixCanvasRef, className: 'ap-matrix-canvas' }) : null,
          snap.settings.ambientAurora ? h('canvas', { ref: horizonCanvasRef, className: 'ap-horizon-canvas' }) : null,
          hero && snap.settings.ambientAurora
            ? h(
                'div',
                { className: 'ap-hero-prism-wrap' },
                h(
                  'svg',
                  { className: 'ap-hero-prism-svg', viewBox: '0 0 860 420', fill: 'none' },
                  h(
                    'defs',
                    null,
                    h(
                      'linearGradient',
                      { id: beamId, x1: '0', y1: '0.5', x2: '1', y2: '0.5' },
                      h('stop', { offset: '0%', stopColor: '#B78AFF', stopOpacity: '0.55' }),
                      h('stop', { offset: '30%', stopColor: '#69C3FF', stopOpacity: '0.55' }),
                      h('stop', { offset: '65%', stopColor: '#3CEC85', stopOpacity: '0.42' }),
                      h('stop', { offset: '100%', stopColor: '#EACD61', stopOpacity: '0.0' })
                    ),
                    h(
                      'linearGradient',
                      { id: facetLId, x1: '0.2', y1: '0', x2: '0.8', y2: '1' },
                      h('stop', { offset: '0%', stopColor: '#B78AFF', stopOpacity: '0.24' }),
                      h('stop', { offset: '100%', stopColor: '#69C3FF', stopOpacity: '0.04' })
                    ),
                    h(
                      'linearGradient',
                      { id: facetRId, x1: '0.2', y1: '0', x2: '0.8', y2: '1' },
                      h('stop', { offset: '0%', stopColor: '#69C3FF', stopOpacity: '0.24' }),
                      h('stop', { offset: '100%', stopColor: '#3CEC85', stopOpacity: '0.04' })
                    )
                  ),
                  h('line', { x1: 20, y1: 185, x2: 332, y2: 208, stroke: '#CBD5E1', strokeWidth: 2, strokeOpacity: 0.48 }),
                  h('polygon', { points: '468,186 850,76 850,334 480,224', fill: `url(#${beamId})`, opacity: 0.28 }),
                  h('line', { x1: 468, y1: 188, x2: 840, y2: 96, stroke: '#B78AFF', strokeWidth: 1.4, strokeOpacity: 0.5 }),
                  h('line', { x1: 472, y1: 200, x2: 840, y2: 175, stroke: '#69C3FF', strokeWidth: 1.5, strokeOpacity: 0.55 }),
                  h('line', { x1: 476, y1: 212, x2: 840, y2: 245, stroke: '#3CEC85', strokeWidth: 1.4, strokeOpacity: 0.45 }),
                  h('line', { x1: 480, y1: 222, x2: 840, y2: 300, stroke: '#EACD61', strokeWidth: 1.4, strokeOpacity: 0.4 }),
                  h('polygon', { points: '400,90 296,282 400,282', fill: `url(#${facetLId})` }),
                  h('polygon', { points: '400,90 504,282 400,282', fill: `url(#${facetRId})` }),
                  h('polygon', { points: '400,90 296,282 504,282', stroke: `url(#${beamId})`, strokeWidth: 1.5, strokeOpacity: 0.65 })
                )
              )
            : null
        );
      }

      return function HeroPrismLayer({ hero, children }) {
        const snap = useStore(runtime);
        const showAny = snap.settings.enabled && (snap.settings.ambientAurora || snap.settings.matrixRipple);
        return h(
          'div',
          { className: 'ap-hero-layer' },
          showAny ? h(BackdropStage, { hero, snap }) : null,
          children
        );
      };
    }

    /* ─────────────── Hero Interactive Crystal Mark (conversation.hero.brand.mark) ─────────────── */
    function createHeroPrismMark(runtime) {
      return function HeroPrismMark({ size, className }) {
        const snap = useStore(runtime);
        if (!snap.settings.enabled || !snap.settings.ambientAurora) return null;
        const s = Number.isFinite(size) && size > 0 ? size : 34;
        const uid = React.useId ? React.useId().replace(/[^a-zA-Z0-9_-]/g, '') : 'mark';
        return h(
          'span',
          { className: `ap-hero-crystal-mark ${className || ''}`.trim(), style: { width: `${s}px`, height: `${s}px` }, 'aria-hidden': 'true' },
          h(
            'svg',
            { width: s, height: s, viewBox: '0 0 36 36', fill: 'none' },
            h(
              'defs',
              null,
              h(
                'linearGradient',
                { id: `ap-mk-f1-${uid}`, x1: '0.2', y1: '0', x2: '0.8', y2: '1' },
                h('stop', { offset: '0%', stopColor: '#FFFFFF', stopOpacity: '0.85' }),
                h('stop', { offset: '45%', stopColor: '#5CC6FC', stopOpacity: '0.52' }),
                h('stop', { offset: '100%', stopColor: '#4285F4', stopOpacity: '0.28' })
              ),
              h(
                'linearGradient',
                { id: `ap-mk-f2-${uid}`, x1: '0', y1: '0', x2: '1', y2: '1' },
                h('stop', { offset: '0%', stopColor: '#B78AFF', stopOpacity: '0.68' }),
                h('stop', { offset: '100%', stopColor: '#3CEC85', stopOpacity: '0.24' })
              ),
              h(
                'linearGradient',
                { id: `ap-mk-rim-${uid}`, x1: '0', y1: '0', x2: '1', y2: '1' },
                h('stop', { offset: '0%', stopColor: '#FFFFFF' }),
                h('stop', { offset: '38%', stopColor: '#5CC6FC' }),
                h('stop', { offset: '72%', stopColor: '#B78AFF' }),
                h('stop', { offset: '100%', stopColor: '#FBBC04' })
              )
            ),
            h('line', { x1: 1, y1: 18.5, x2: 11, y2: 19.5, stroke: '#E2E8F0', strokeWidth: 1.5, strokeOpacity: 0.72, strokeLinecap: 'round' }),
            h('line', { x1: 24, y1: 15.5, x2: 35, y2: 10.5, stroke: '#B78AFF', strokeWidth: 1.3, strokeOpacity: 0.85, strokeLinecap: 'round' }),
            h('line', { x1: 25, y1: 18.5, x2: 35, y2: 17.5, stroke: '#5CC6FC', strokeWidth: 1.4, strokeOpacity: 0.9, strokeLinecap: 'round' }),
            h('line', { x1: 24.5, y1: 21.5, x2: 35, y2: 24.5, stroke: '#38DBA0', strokeWidth: 1.3, strokeOpacity: 0.82, strokeLinecap: 'round' }),
            h('polygon', { points: '18,4 7.5,28.5 18,28.5', fill: `url(#ap-mk-f1-${uid})` }),
            h('polygon', { points: '18,4 28.5,28.5 18,28.5', fill: `url(#ap-mk-f2-${uid})` }),
            h('polygon', { points: '18,4 7.5,28.5 28.5,28.5', stroke: `url(#ap-mk-rim-${uid})`, strokeWidth: 1.45, strokeLinejoin: 'round' }),
            h('line', { x1: 18, y1: 4, x2: 18, y2: 28.5, stroke: '#FFFFFF', strokeWidth: 0.85, strokeOpacity: 0.55 })
          )
        );
      };
    }

    /* ─────────────── Model Brand Star Glyphs (conversation.input.model.label) ─────────────── */
    function createModelBrandLabel(runtime) {
      const BRAND_SVG_PATHS = {
        gemini: 'M24 12.024c-6.437.388-11.59 5.539-11.977 11.976h-.047C11.588 17.563 6.436 12.412 0 12.024v-.047C6.437 11.588 11.588 6.437 11.976 0h.047c.388 6.437 5.54 11.588 11.977 11.977z',
        claude: 'm4.714 15.956l4.718-2.648l.079-.23l-.08-.128h-.23l-.79-.048l-2.695-.073l-2.337-.097l-2.265-.122l-.57-.121l-.535-.704l.055-.353l.48-.321l.685.06l1.518.104l2.277.157l1.651.098l2.447.255h.389l.054-.158l-.133-.097l-.103-.098l-2.356-1.596l-2.55-1.688l-1.336-.972l-.722-.491L2 6.223l-.158-1.008l.656-.722l.88.06l.224.061l.893.686l1.906 1.476l2.49 1.833l.364.304l.146-.104l.018-.072l-.164-.274l-1.354-2.446l-1.445-2.49l-.644-1.032l-.17-.619a3 3 0 0 1-.103-.729L6.287.133L6.7 0l.995.134l.42.364l.619 1.415L9.735 4.14l1.555 3.03l.455.898l.243.832l.09.255h.159V9.01l.127-1.706l.237-2.095l.23-2.695l.08-.76l.376-.91l.747-.492l.583.28l.48.685l-.067.444l-.286 1.851l-.558 2.903l-.365 1.942h.213l.243-.242l.983-1.306l1.652-2.064l.728-.82l.85-.904l.547-.431h1.032l.759 1.129l-.34 1.166l-1.063 1.347l-.88 1.142l-1.263 1.7l-.79 1.36l.074.11l.188-.02l2.853-.606l1.542-.28l1.84-.315l.832.388l.09.395l-.327.807l-1.967.486l-2.307.462l-3.436.813l-.043.03l.049.061l1.548.146l.662.036h1.62l3.018.225l.79.522l.473.638l-.08.485l-1.213.62l-1.64-.389l-3.825-.91l-1.31-.329h-.183v.11l1.093 1.068l2.003 1.81l2.508 2.33l.127.578l-.321.455l-.34-.049l-2.204-1.657l-.85-.747l-1.925-1.62h-.127v.17l.443.649l2.343 3.521l.122 1.08l-.17.353l-.607.213l-.668-.122l-1.372-1.924l-1.415-2.168l-1.141-1.943l-.14.08l-.674 7.254l-.316.37l-.728.28l-.607-.461l-.322-.747l.322-1.476l.388-1.924l.316-1.53l.285-1.9l.17-.632l-.012-.042l-.14.018l-1.432 1.967l-2.18 2.945l-1.724 1.845l-.413.164l-.716-.37l.066-.662l.401-.589l2.386-3.036l1.439-1.882l.929-1.086l-.006-.158h-.055L4.138 18.56l-1.13.146l-.485-.456l.06-.746l.231-.243l1.907-1.312Z',
        openai: 'M20.562 10.188c.25-.688.313-1.376.25-2.063c-.062-.687-.312-1.375-.625-2c-.562-.937-1.375-1.687-2.312-2.125c-1-.437-2.063-.562-3.125-.312c-.5-.5-1.063-.938-1.688-1.25S11.687 2 11 2a5.17 5.17 0 0 0-3 .938c-.875.624-1.5 1.5-1.813 2.5c-.75.187-1.375.5-2 .875c-.562.437-1 1-1.375 1.562c-.562.938-.75 2-.625 3.063a5.44 5.44 0 0 0 1.25 2.874a4.7 4.7 0 0 0-.25 2.063c.063.688.313 1.375.625 2c.563.938 1.375 1.688 2.313 2.125c1 .438 2.062.563 3.125.313c.5.5 1.062.937 1.687 1.25S12.312 22 13 22a5.17 5.17 0 0 0 3-.937c.875-.625 1.5-1.5 1.812-2.5a4.54 4.54 0 0 0 1.938-.875c.562-.438 1.062-.938 1.375-1.563c.562-.937.75-2 .625-3.062c-.125-1.063-.5-2.063-1.188-2.876m-7.5 10.5c-1 0-1.75-.313-2.437-.875c0 0 .062-.063.125-.063l4-2.312a.5.5 0 0 0 .25-.25a.57.57 0 0 0 .062-.313V11.25l1.688 1v4.625a3.685 3.685 0 0 1-3.688 3.813M5 17.25c-.438-.75-.625-1.625-.438-2.5c0 0 .063.063.125.063l4 2.312a.56.56 0 0 0 .313.063c.125 0 .25 0 .312-.063l4.875-2.812v1.937l-4.062 2.375A3.7 3.7 0 0 1 7.312 19c-1-.25-1.812-.875-2.312-1.75M3.937 8.563a3.8 3.8 0 0 1 1.938-1.626v4.751c0 .124 0 .25.062.312a.5.5 0 0 0 .25.25l4.875 2.813l-1.687 1l-4-2.313a3.7 3.7 0 0 1-1.75-2.25c-.25-.937-.188-2.062.312-2.937M17.75 11.75l-4.875-2.812l1.687-1l4 2.312c.625.375 1.125.875 1.438 1.5s.5 1.313.437 2.063a3.7 3.7 0 0 1-.75 1.937c-.437.563-1 1-1.687 1.25v-4.75c0-.125 0-.25-.063-.312c0 0-.062-.126-.187-.188m1.687-2.5s-.062-.062-.125-.062l-4-2.313c-.125-.062-.187-.062-.312-.062s-.25 0-.313.062L9.812 9.688V7.75l4.063-2.375c.625-.375 1.312-.5 2.062-.5c.688 0 1.375.25 2 .688c.563.437 1.063 1 1.313 1.625s.312 1.375.187 2.062m-10.5 3.5l-1.687-1V7.063c0-.688.187-1.438.562-2C8.187 4.438 8.75 4 9.375 3.688a3.37 3.37 0 0 1 2.062-.313c.688.063 1.375.375 1.938.813c0 0-.063.062-.125.062l-4 2.313a.5.5 0 0 0-.25.25c-.063.125-.063.187-.063.312zm.875-2L12 9.5l2.187 1.25v2.5L12 14.5l-2.188-1.25z',
        deepseek: 'M22 5c0 0-1 1-1 1-1 0-2 1-2 1 0-1-1-1-1-1-1 0-1-1-2-2 0 0-1 1-1 2 0 1 1 2 2 3 0 0-1 0-2 0-1-1-1-2-2-2 0 0-1-2-1-2 1 0-2 0-3 0 0 0-2 0-3 0-1 0-3 1-4 2 0 2-1 4 0 6 0 2 1 3 3 5 1 1 3 2 5 2 2-1 3-1 5-2 0 0 1 0 1 0 1 0 1 0 2 0 0 0-1-1-2-1 1-2 3-3 3-7 0 0 1-1 2-1 1-1 2-2 2-3 0 0 0 0 0-1zM12 17c-2-1-3-2-3-2-1 0 0 2 0 2 0 0-2 0-2 0-1 0-2-1-3-3-1-1-1-2-1-4 0 0 1 0 2 0 1 0 3 1 4 2 1 1 2 2 2 3 1 1 2 2 2 2 1 1-1 1-1 1zM12.5 11.6a.3.3 0 1 1 .6 0 .3.3 0 1 1-.6 0z',
      };
      return function ModelBrandLabel({ provider, model, placement, sessionId }) {
        const snap = useStore(runtime);
        const { dirState } = useModelDirectoryState(runtime, sessionId);
        const nameText = model?.name || model?.id || '';
        const rawBadge = model?.badge?.text;
        const badgeText = typeof rawBadge === 'string'
          ? rawBadge
          : (rawBadge && typeof rawBadge === 'object' ? (rawBadge[snap.locale] || rawBadge.zh || rawBadge.en || rawBadge.default || Object.values(rawBadge)[0] || '') : '');

        const camp = detectModelCamp(model?.id || nameText, provider?.id || provider?.name);
        const brand = camp === 'gpt' ? 'openai' : camp;
        const pathD = BRAND_SVG_PATHS[brand] || BRAND_SVG_PATHS.gemini;

        const effortId = String(
          placement === 'trigger' || placement === 'menu'
            ? (dirState?.current?.reasoningEffort || model?.reasoning?.defaultEffort || 'medium')
            : (model?.reasoning?.defaultEffort || 'medium')
        ).toLowerCase();
        const tier = /xhigh|max|extra/.test(effortId)
          ? 'xhigh'
          : /high/.test(effortId)
            ? 'high'
            : /low|off|minimal/.test(effortId)
              ? 'low'
              : 'medium';

        return h(
          'span',
          { className: 'ap-model-label-wrap' },
          h(
            'span',
            { className: 'ap-model-glyph', 'data-brand': brand, 'data-tier': tier, 'aria-hidden': 'true' },
            h(
              'svg',
              { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none' },
              tier === 'xhigh'
                ? h('ellipse', { cx: 12, cy: 12, rx: 11, ry: 4.5, transform: 'rotate(-28 12 12)', stroke: '#A78BFA', strokeWidth: 1.2, strokeOpacity: 0.85 })
                : null,
              h('path', { d: pathD, fill: tier === 'xhigh' ? '#A78BFA' : 'currentColor', fillOpacity: tier === 'low' ? 0.55 : 0.94 }),
              tier === 'high' || tier === 'xhigh'
                ? h('circle', { cx: 12, cy: 12, r: 2, fill: '#FFFFFF', opacity: 0.9 })
                : null
            )
          ),
          h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, nameText),
          badgeText
            ? h('span', {
                style: {
                  fontSize: '10px',
                  lineHeight: '14px',
                  padding: '0 5px',
                  borderRadius: '999px',
                  border: '0.5px solid var(--dsw-alias-border-l2)',
                  background: 'var(--dsw-alias-bg-layer-2)',
                  color: 'var(--dsw-alias-label-secondary)',
                  flex: 'none',
                },
              }, badgeText)
            : null
        );
      };
    }

    function PrismNavIcon() {
      return h(
        'svg',
        {
          width: 16,
          height: 16,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('polygon', { points: '12 3 3.5 18.5 20.5 18.5' }),
        h('line', { x1: '2', y1: '10.5', x2: '8.5', y2: '12.5' }),
        h('line', { x1: '15.5', y1: '12.5', x2: '22', y2: '9.5' }),
        h('line', { x1: '16.5', y1: '14.5', x2: '22', y2: '14.5' }),
        h('line', { x1: '17.5', y1: '16.5', x2: '22', y2: '19' })
      );
    }

    /* ─────────────── Settings Section UI ─────────────── */
    function createSettingsSection(ctx, runtime) {
      const t = createTranslator(ctx);

      function SwitchControl({ checked, label, onToggle }) {
        return h(
          'button',
          {
            type: 'button',
            role: 'switch',
            className: 'ap-switch',
            'aria-checked': String(Boolean(checked)),
            'aria-label': label,
            onClick: onToggle,
          },
          h('span', { className: 'ap-switch-thumb', 'aria-hidden': 'true' })
        );
      }

      function ToggleRow({ label, desc, checked, onChange }) {
        return h(
          'div',
          { className: 'ap-row' },
          h('div', { className: 'ap-row-copy' }, h('div', { className: 'ap-row-label' }, label), desc ? h('div', { className: 'ap-row-desc' }, desc) : null),
          h(SwitchControl, { checked, label, onToggle: () => onChange(!checked) })
        );
      }

      function SegmentRow({ label, desc, value, options, onChange }) {
        return h(
          'div',
          { className: 'ap-row' },
          h('div', { className: 'ap-row-copy' }, h('div', { className: 'ap-row-label' }, label), desc ? h('div', { className: 'ap-row-desc' }, desc) : null),
          h(
            'div',
            { className: 'ap-segments', role: 'radiogroup', 'aria-label': label },
            ...options.map((opt) =>
              h(
                'button',
                {
                  key: opt.value,
                  type: 'button',
                  role: 'radio',
                  className: 'ap-segment',
                  'aria-checked': String(value === opt.value),
                  onClick: () => onChange(opt.value),
                },
                opt.label
              )
            )
          )
        );
      }

      function SliderRow({ label, desc, value, min, max, step, unit, onChange }) {
        return h(
          'div',
          { className: 'ap-row' },
          h('div', { className: 'ap-row-copy' }, h('div', { className: 'ap-row-label' }, label), desc ? h('div', { className: 'ap-row-desc' }, desc) : null),
          h(
            'div',
            { className: 'ap-slider-wrap' },
            h('input', {
              type: 'range',
              className: 'ap-range',
              min,
              max,
              step: step || 1,
              value,
              'aria-label': label,
              onChange: (e) => onChange(Number(e.target.value)),
            }),
            h('span', { className: 'ap-value-badge' }, `${value}${unit || ''}`)
          )
        );
      }

      return function AntigravityPrismSettings() {
        const snap = useStore(runtime);
        const s = snap.settings;
        const [cssDraft, setCssDraft] = React.useState(() => s.userCss);

        React.useEffect(() => { setCssDraft(s.userCss); }, [s.userCss]);

        const statusLabel =
          snap.saveState === 'saving'
            ? t('status.saving')
            : snap.saveState === 'saved'
              ? t('status.saved')
              : snap.saveState === 'error'
                ? t('status.error')
                : snap.saveState === 'local'
                  ? t('status.localOnly')
                  : t('status.live');

        const isDarkTheme = snap.dark;
        const previewGrads = getGradients(s.rainbowVibrancy, s.gradientAngle, s.rainbowStrength, s.palette);
        const previewHeadGrad = isDarkTheme ? previewGrads.darkHeading : previewGrads.lightHeading;
        const previewProseGrad = isDarkTheme ? previewGrads.darkProse : previewGrads.lightProse;
        const previewFlow = s.enabled && (s.rainbowMode === 'flow' || s.rainbowMode === 'headings');
        const previewRainbowHeading = s.enabled && s.rainbowMode !== 'off';
        const previewRainbowBody = s.enabled && (s.rainbowMode === 'flow' || s.rainbowMode === 'static');
        const pal = DARK_PALETTES[s.palette] || DARK_PALETTES.codexDusk;
        const cssDirty = cssDraft !== s.userCss;
        const cssAtLimit = cssDraft.length >= 64 * 1024;
        const sectionDimClass = s.enabled ? 'ap-section' : 'ap-section ap-dimmed';

        return h(
          'div',
          { className: 'ap-settings' },
          h(
            'div',
            { className: 'ap-header' },
            h('div', { className: 'ap-title-group' }, h('h2', { className: 'ap-title' }, t('header.title')), h('p', { className: 'ap-subtitle' }, t('header.subtitle'))),
            h(
              'div',
              { className: 'ap-header-actions' },
              h('span', { className: 'ap-pill', 'data-state': snap.saveState, role: 'status' }, statusLabel),
              snap.saveState === 'error' ? h('button', { type: 'button', className: 'ap-btn', onClick: () => runtime.retryPersist() }, t('status.retry')) : null,
              h('button', { type: 'button', className: 'ap-btn', onClick: () => runtime.resetAll() }, t('actions.resetAll'))
            )
          ),

          h(
            'div',
            { className: 'ap-preview-card' },
            h('span', { className: 'ap-preview-label' }, s.enabled ? t('preview.label') : t('preview.disabled')),
            h(
              'div',
              {
                className: 'ap-preview-heading',
                style: previewRainbowHeading
                  ? {
                      backgroundImage: previewHeadGrad,
                      backgroundSize: previewFlow ? '200% 100%' : '100% 100%',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      animation: previewFlow ? `ap-prism-flow ${s.flowSpeed}s linear infinite` : 'none',
                    }
                  : undefined,
              },
              t('preview.heading')
            ),
            h(
              'p',
              {
                className: 'ap-preview-body',
                style: previewRainbowBody
                  ? {
                      backgroundImage: previewProseGrad,
                      backgroundSize: s.rainbowMode === 'flow' ? '200% 100%' : '100% 100%',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      animation: s.rainbowMode === 'flow' ? `ap-prism-flow ${s.flowSpeed}s linear infinite` : 'none',
                    }
                  : undefined,
              },
              t('preview.body')
            ),
            h(
              'div',
              {
                className: 'ap-preview-code',
                style: s.enabled && s.codeGlow
                  ? {
                      borderTop: '2px solid transparent',
                      backgroundImage: 'linear-gradient(var(--dsw-alias-markdown-code-block), var(--dsw-alias-markdown-code-block)), var(--prism-spectrum-h)',
                      backgroundOrigin: 'border-box',
                      backgroundClip: 'padding-box, border-box',
                      backgroundSize: 'auto, 200% 100%',
                      animation: `ap-prism-flow ${s.flowSpeed}s linear infinite`,
                    }
                  : undefined,
              },
              h('span', { style: { color: isDarkTheme ? pal.shiki.kw : '#B4235A' } }, 'const'),
              h('span', { style: { color: isDarkTheme ? pal.shiki.fn : '#1F5FBF' } }, 'prism'),
              h('span', { style: { color: isDarkTheme ? pal.shiki.punct : '#5B6370' } }, '='),
              h('span', { style: { color: isDarkTheme ? pal.shiki.str : '#3B7A1C' } }, '"Codex Silk"'),
              h('span', { style: { color: isDarkTheme ? pal.shiki.comment : '#6A737D' } }, '// soft refraction')
            )
          ),

          h(
            'section',
            { className: 'ap-section' },
            h(ToggleRow, {
              label: t('master.title'),
              desc: t('master.desc'),
              checked: s.enabled,
              onChange: (v) => runtime.patch({ enabled: v }, true),
            }),
            h(SegmentRow, {
              label: t('palette.label'),
              desc: t('palette.desc'),
              value: s.palette,
              options: [
                { value: 'codexDusk', label: t('palette.codexDusk') },
                { value: 'obsidianPrism', label: t('palette.obsidianPrism') },
                { value: 'tokyoNight', label: t('palette.tokyoNight') },
                { value: 'catppuccinMocha', label: t('palette.catppuccinMocha') },
              ],
              onChange: (v) => runtime.patch({ palette: v }, true),
            }),
            h('div', { className: 'ap-section-head' }, h('h3', { className: 'ap-section-title' }, t('preset.title')), h('p', { className: 'ap-section-desc' }, t('preset.desc'))),
            h(
              'div',
              { className: 'ap-preset-grid' },
              h(
                'button',
                { type: 'button', className: 'ap-preset-card', 'aria-pressed': String(matchesPreset(s, PRESETS.obsidianSilk)), onClick: () => runtime.applyPreset('obsidianSilk') },
                h('span', { className: 'ap-preset-swatch', style: { background: 'linear-gradient(90deg, #4285F4, #5CC6FC, #B78AFF, #EA4335)' } }),
                h('span', null, t('preset.obsidianSilk'))
              ),
              h(
                'button',
                { type: 'button', className: 'ap-preset-card', 'aria-pressed': String(matchesPreset(s, PRESETS.codexSilk)), onClick: () => runtime.applyPreset('codexSilk') },
                h('span', { className: 'ap-preset-swatch', style: { background: 'linear-gradient(90deg, #EACD61, #69C3FF, #3CEC85, #B78AFF)' } }),
                h('span', null, t('preset.codexSilk'))
              ),
              h(
                'button',
                { type: 'button', className: 'ap-preset-card', 'aria-pressed': String(matchesPreset(s, PRESETS.prismEditorial)), onClick: () => runtime.applyPreset('prismEditorial') },
                h('span', { className: 'ap-preset-swatch', style: { background: 'linear-gradient(90deg, #5CC6FC, #A78BFA, #F472B6)' } }),
                h('span', null, t('preset.prismEditorial'))
              ),
              h(
                'button',
                { type: 'button', className: 'ap-preset-card', 'aria-pressed': String(matchesPreset(s, PRESETS.velvetDream)), onClick: () => runtime.applyPreset('velvetDream') },
                h('span', { className: 'ap-preset-swatch', style: { background: 'linear-gradient(90deg, #CBA6F7, #89B4FA, #F5C2E7)' } }),
                h('span', null, t('preset.velvetDream'))
              )
            )
          ),

          h(
            'section',
            { className: sectionDimClass },
            h('div', { className: 'ap-section-head' }, h('h3', { className: 'ap-section-title' }, t('section.widgets')), h('p', { className: 'ap-section-desc' }, t('section.widgetsDesc'))),
            h(ToggleRow, {
              label: t('widgets.telemetry.label'),
              desc: t('widgets.telemetry.desc'),
              checked: s.showTelemetryHud,
              onChange: (v) => runtime.patch({ showTelemetryHud: v }, true),
            }),
            h(ToggleRow, {
              label: t('widgets.effort.label'),
              desc: t('widgets.effort.desc'),
              checked: s.showEffortSwitcher,
              onChange: (v) => runtime.patch({ showEffortSwitcher: v }, true),
            }),
            h(SegmentRow, {
              label: t('widgets.petStage.label'),
              desc: t('widgets.petStage.desc'),
              value: s.petStage,
              options: [
                { value: 'aboveComposer', label: t('widgets.petStage.above') },
                { value: 'off', label: t('widgets.petStage.off') },
              ],
              onChange: (v) => runtime.patch({ petStage: v }, true),
            }),
            h(
              'div',
              { className: s.petStage === 'off' ? 'ap-dimmed' : undefined },
              h(ToggleRow, { label: t('widgets.petClaude.label'), desc: t('widgets.petClaude.desc'), checked: s.petClaude, onChange: (v) => runtime.patch({ petClaude: v }, true) }),
              h(ToggleRow, { label: t('widgets.petGemini.label'), desc: t('widgets.petGemini.desc'), checked: s.petGemini, onChange: (v) => runtime.patch({ petGemini: v }, true) }),
              h(ToggleRow, { label: t('widgets.petCodex.label'), desc: t('widgets.petCodex.desc'), checked: s.petCodex, onChange: (v) => runtime.patch({ petCodex: v }, true) }),
              h(ToggleRow, { label: t('widgets.petDeepSeek.label'), desc: t('widgets.petDeepSeek.desc'), checked: s.petDeepSeek, onChange: (v) => runtime.patch({ petDeepSeek: v }, true) })
            )
          ),

          h(
            'section',
            { className: sectionDimClass },
            h('div', { className: 'ap-section-head' }, h('h3', { className: 'ap-section-title' }, t('section.glass')), h('p', { className: 'ap-section-desc' }, t('section.glassDesc'))),
            h(ToggleRow, { label: t('prism.ambientAurora.label'), desc: t('prism.ambientAurora.desc'), checked: s.ambientAurora, onChange: (v) => runtime.patch({ ambientAurora: v }, true) }),
            h(ToggleRow, { label: t('prism.matrixRipple.label'), desc: t('prism.matrixRipple.desc'), checked: s.matrixRipple, onChange: (v) => runtime.patch({ matrixRipple: v }, true) }),
            h(ToggleRow, { label: t('prism.composerRim.label'), desc: t('prism.composerRim.desc'), checked: s.composerPrismRim, onChange: (v) => runtime.patch({ composerPrismRim: v }, true) }),
            h(SliderRow, { label: t('prism.glowIntensity.label'), desc: t('prism.glowIntensity.desc'), value: s.glowIntensity, min: 0, max: 100, step: 5, unit: '%', onChange: (v) => runtime.patch({ glowIntensity: v }, false) }),
            h(ToggleRow, { label: t('glass.frosted.label'), desc: t('glass.frosted.desc'), checked: s.frostedGlass, onChange: (v) => runtime.patch({ frostedGlass: v }, true) }),
            h(
              'div',
              { className: !s.frostedGlass ? 'ap-dimmed' : undefined },
              h(ToggleRow, { label: t('glass.reveal.label'), desc: t('glass.reveal.desc'), checked: s.glassReveal, onChange: (v) => runtime.patch({ glassReveal: v }, true) }),
              h(ToggleRow, { label: t('glass.pointer.label'), desc: t('glass.pointer.desc'), checked: s.pointerReveal, onChange: (v) => runtime.patch({ pointerReveal: v }, true) }),
              h(ToggleRow, { label: t('glass.noise.label'), desc: t('glass.noise.desc'), checked: s.glassNoise, onChange: (v) => runtime.patch({ glassNoise: v }, true) }),
              h(SliderRow, { label: t('glass.blur.label'), desc: t('glass.blur.desc'), value: s.glassBlur, min: 4, max: 40, step: 1, unit: 'px', onChange: (v) => runtime.patch({ glassBlur: v }, false) }),
              h(SliderRow, { label: t('glass.opacity.label'), desc: t('glass.opacity.desc'), value: s.glassOpacity, min: 20, max: 95, step: 5, unit: '%', onChange: (v) => runtime.patch({ glassOpacity: v }, false) })
            ),
            h(ToggleRow, { label: t('prism.codeGlow.label'), desc: t('prism.codeGlow.desc'), checked: s.codeGlow, onChange: (v) => runtime.patch({ codeGlow: v }, true) }),
            h(ToggleRow, { label: t('prism.codeFold.label'), desc: t('prism.codeFold.desc'), checked: s.codeFold, onChange: (v) => runtime.patch({ codeFold: v }, true) }),
            h(ToggleRow, { label: t('prism.spectralRing.label'), desc: t('prism.spectralRing.desc'), checked: s.spectralRing, onChange: (v) => runtime.patch({ spectralRing: v }, true) }),
            h(ToggleRow, { label: t('prism.velvetStream.label'), desc: t('prism.velvetStream.desc'), checked: s.velvetStream, onChange: (v) => runtime.patch({ velvetStream: v }, true) }),
            h(ToggleRow, { label: t('prism.streamCursor.label'), desc: t('prism.streamCursor.desc'), checked: s.streamCursor, onChange: (v) => runtime.patch({ streamCursor: v }, true) })
          ),

          h(
            'section',
            { className: sectionDimClass },
            h('div', { className: 'ap-section-head' }, h('h3', { className: 'ap-section-title' }, t('section.rainbow')), h('p', { className: 'ap-section-desc' }, t('section.rainbowDesc'))),
            h(SegmentRow, {
              label: t('rainbow.mode.label'),
              desc: t('rainbow.mode.desc'),
              value: s.rainbowMode,
              options: [
                { value: 'flow', label: t('rainbow.mode.flow') },
                { value: 'static', label: t('rainbow.mode.static') },
                { value: 'headings', label: t('rainbow.mode.headings') },
                { value: 'off', label: t('rainbow.mode.off') },
              ],
              onChange: (v) => runtime.patch({ rainbowMode: v }, true),
            }),
            h(SegmentRow, {
              label: t('rainbow.vibrancy.label'),
              desc: t('rainbow.vibrancy.desc'),
              value: s.rainbowVibrancy,
              options: [
                { value: 'pastel', label: t('rainbow.vibrancy.pastel') },
                { value: 'balanced', label: t('rainbow.vibrancy.balanced') },
                { value: 'vivid', label: t('rainbow.vibrancy.vivid') },
              ],
              onChange: (v) => runtime.patch({ rainbowVibrancy: v }, true),
            }),
            h(SliderRow, { label: t('rainbow.strength.label'), desc: t('rainbow.strength.desc'), value: s.rainbowStrength, min: 20, max: 100, step: 5, unit: '%', onChange: (v) => runtime.patch({ rainbowStrength: v }, false) }),
            h(ToggleRow, { label: t('rainbow.textGlow.label'), desc: t('rainbow.textGlow.desc'), checked: s.textGlow, onChange: (v) => runtime.patch({ textGlow: v }, true) }),
            h(SliderRow, { label: t('rainbow.speed.label'), desc: t('rainbow.speed.desc'), value: s.flowSpeed, min: 4, max: 24, step: 1, unit: 's', onChange: (v) => runtime.patch({ flowSpeed: v }, false) }),
            h(SliderRow, { label: t('rainbow.angle.label'), desc: t('rainbow.angle.desc'), value: s.gradientAngle, min: 0, max: 360, step: 5, unit: '°', onChange: (v) => runtime.patch({ gradientAngle: v }, false) })
          ),

          h(
            'section',
            { className: sectionDimClass },
            h('div', { className: 'ap-section-head' }, h('h3', { className: 'ap-section-title' }, t('section.css')), h('p', { className: 'ap-section-desc' }, t('section.cssDesc'))),
            h('textarea', {
              className: 'ap-textarea',
              value: cssDraft,
              maxLength: 64 * 1024,
              spellCheck: false,
              placeholder: t('css.placeholder'),
              'aria-label': t('section.css'),
              onChange: (e) => setCssDraft(e.target.value.slice(0, 64 * 1024)),
              onKeyDown: (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  runtime.patch({ userCss: cssDraft }, true);
                }
              },
            }),
            h(
              'div',
              { className: 'ap-css-meta' },
              h('span', { className: cssAtLimit ? 'ap-css-warn' : undefined }, cssAtLimit ? t('css.limitWarn') : (cssDirty ? t('css.unsaved') : '')),
              h('span', null, `${cssDraft.length} / 65536`)
            ),
            h(
              'div',
              { className: 'ap-css-actions' },
              h('button', { type: 'button', className: 'ap-btn', onClick: () => { setCssDraft(''); runtime.patch({ userCss: '' }, true); } }, t('css.clear')),
              h('button', { type: 'button', className: 'ap-btn ap-btn-primary', onClick: () => runtime.patch({ userCss: cssDraft }, true) }, t('css.apply'))
            )
          ),

          h('div', { className: 'ap-credits' }, t('credits.text'))
        );
      };
    }

    /* ─────────────── Plugin Entry ─────────────── */
    return {
      inject: ['slots'],
      apply(ctx) {
        const uiChromeSlot = createStyleSlot(ctx, 'ui-chrome');
        uiChromeSlot.set(CHROME_CSS);

        const themeSlot = createStyleSlot(ctx, 'runtime-theme');
        const userSlot = createStyleSlot(ctx, 'user-css');

        const runtime = new PrismRuntime(ctx, themeSlot, userSlot);
        ctx.effect(() => () => runtime.dispose(), 'antigravity-prism: runtime');

        ctx.inject(['locale'], (child) => {
          if (typeof child.locale?.register === 'function') {
            child.effect(
              () => child.locale.register(LOCALE_NS, { zh: LOCALE_ZH, en: LOCALE_EN }),
              'antigravity-prism: locale dictionaries'
            );
          }
          runtime.publish();
        });

        ctx.inject(['theme'], (child) => {
          child.effect(() => runtime.attachTheme(child.theme), 'antigravity-prism: theme binding');
        });

        ctx.inject(['configForms'], (child) => {
          child.effect(() => runtime.attachConfigForms(child.configForms), 'antigravity-prism: configForms binding');
        });

        ctx.inject(['modelDirectories'], (child) => {
          child.effect(
            () => runtime.attachModelDirectories(child.modelDirectories),
            'antigravity-prism: modelDirectories binding'
          );
        });

        if (typeof codexEffortFactory === 'function') {
          let effortExports = null;
          try {
            effortExports = codexEffortFactory(require);
          } catch {
            effortExports = null;
          }
          const CodexEffortSlider = effortExports?.__internals?.CodexEffortSlider;
          if (typeof CodexEffortSlider === 'function') {
            ctx.effect(() => () => {
              if (typeof document !== 'undefined') {
                const tag = document.querySelector('style[data-plugin-css="dsh-codex-effort-slider"]');
                if (tag) tag.remove();
              }
            }, 'antigravity-prism: effort slider stylesheet cleanup');

            ctx.inject(['sessions', 'modelDirectories', 'remote', 'remote.session'], (effortCtx) => {
              function GatedEffortSlider(props) {
                const snap = useStore(runtime);
                if (!snap.settings.enabled || !snap.settings.showEffortSwitcher) return null;
                return h(CodexEffortSlider, Object.assign({}, props, { __ctx: effortCtx }));
              }
              effortCtx.slots.inject('conversation.input.right', () =>
                effortCtx.slots.register(
                  {
                    name: 'conversation.input.right',
                    id: 'antigravity-codex-effort-bridge',
                    order: 40,
                    label: () => 'Reasoning effort',
                    inject: (sessionId) => ({ sessionId }),
                  },
                  GatedEffortSlider
                )
              );
            });
          }
        }

        const HeroPrismLayer = createBackdropStage(runtime);
        const HeroPrismMark = createHeroPrismMark(runtime);
        const ModelBrandLabel = createModelBrandLabel(runtime);
        const SettingsSection = createSettingsSection(ctx, runtime);
        const { PrismActivityPill, PrismUsagePill, PrismContextVialPill } = createTelemetryPills(ctx, runtime);
        const MascotDockStage = createMascotDockStage(runtime);

        ctx.slots.inject('conversation.hero.frame', () =>
          ctx.slots.register({ name: 'conversation.hero.frame', id: 'antigravity-prism-hero', order: 20 }, HeroPrismLayer)
        );

        ctx.slots.inject('conversation.hero.brand.mark', () => {
          let disposeMark = null;
          const syncMark = () => {
            const st = runtime.getSnapshot().settings;
            const want = st.enabled && st.ambientAurora;
            if (want && !disposeMark) {
              disposeMark = ctx.slots.register({ name: 'conversation.hero.brand.mark', id: 'antigravity-prism-mark', order: 10 }, HeroPrismMark);
            } else if (!want && disposeMark) {
              try { disposeMark(); } catch { /* ignore */ }
              disposeMark = null;
            }
          };
          syncMark();
          const unsub = runtime.subscribe(syncMark);
          return () => {
            unsub();
            if (disposeMark) {
              try { disposeMark(); } catch { /* ignore */ }
              disposeMark = null;
            }
          };
        });

        ctx.slots.inject('conversation.input.model.label', () => {
          let disposeLabel = null;
          const syncLabel = () => {
            const want = runtime.getSnapshot().settings.enabled;
            if (want && !disposeLabel) {
              disposeLabel = ctx.slots.register({ name: 'conversation.input.model.label', id: 'antigravity-prism-model-glyph', order: 10 }, ModelBrandLabel);
            } else if (!want && disposeLabel) {
              try { disposeLabel(); } catch { /* ignore */ }
              disposeLabel = null;
            }
          };
          syncLabel();
          const unsub = runtime.subscribe(syncLabel);
          return () => {
            unsub();
            if (disposeLabel) {
              try { disposeLabel(); } catch { /* ignore */ }
              disposeLabel = null;
            }
          };
        });

        ctx.slots.inject('conversation.input.dock', () =>
          ctx.slots.register({ name: 'conversation.input.dock', id: 'antigravity-companions-above', order: 40 }, MascotDockStage)
        );

        ctx.slots.inject('conversation.composer.dock', () => {
          let activeDisposers = [];
          const syncTelemetry = () => {
            const st = runtime.getSnapshot().settings;
            const want = st.enabled && st.showTelemetryHud;
            if (want && activeDisposers.length === 0) {
              activeDisposers = [
                ctx.slots.register({ name: 'conversation.composer.dock', id: 'activity', order: 0, priority: -1 }, PrismActivityPill),
                ctx.slots.register({ name: 'conversation.composer.dock', id: 'usage', order: 1, priority: -1 }, PrismUsagePill),
                ctx.slots.register({ name: 'conversation.composer.dock', id: 'context-vial', order: 2 }, PrismContextVialPill),
              ];
            } else if (!want && activeDisposers.length > 0) {
              for (const d of activeDisposers.splice(0)) {
                try { d(); } catch { /* ignore */ }
              }
            }
          };
          syncTelemetry();
          const unsub = runtime.subscribe(syncTelemetry);
          return () => {
            unsub();
            for (const d of activeDisposers.splice(0)) {
              try { d(); } catch { /* ignore */ }
            }
          };
        });

        ctx.slots.inject('settings.section.icon', () =>
          ctx.slots.register({ name: 'settings.section.icon', id: PLUGIN_ID }, PrismNavIcon)
        );

        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            {
              name: 'settings.section',
              id: PLUGIN_ID,
              order: 25,
              label: () => {
                const loc = ctx.get('locale');
                if (loc && typeof loc.bind === 'function') {
                  const title = loc.bind(LOCALE_NS)('nav.title');
                  if (title && title !== 'nav.title') return title;
                }
                return 'Antigravity Prism';
              },
            },
            SettingsSection
          )
        );

        ctx.slots.inject('plugins.bundle.config', () =>
          ctx.slots.register({ name: 'plugins.bundle.config', key: PLUGIN_ID }, SettingsSection)
        );
      },
    };

  },
});
