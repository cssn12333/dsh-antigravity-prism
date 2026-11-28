import Schema from '@deepseek-ai/schemastery';

export const name = 'dsh-antigravity-prism';

export const inject = {
  optional: ['webserver', 'settings'],
};

const BOOT_GLOBAL = '__ANTIGRAVITY_PRISM_BOOT__';

export const Config = Schema.object({
  enabled: Schema.boolean().default(true).volatile(),
  palette: Schema.union(['codexDusk', 'obsidianPrism', 'tokyoNight', 'catppuccinMocha'])
    .default('codexDusk')
    .volatile(),
  rainbowMode: Schema.union(['flow', 'static', 'headings', 'off']).default('flow').volatile(),
  rainbowVibrancy: Schema.union(['vivid', 'balanced', 'pastel']).default('balanced').volatile(),
  rainbowStrength: Schema.number().min(20).max(100).default(60).volatile(),
  textGlow: Schema.boolean().default(false).volatile(),
  codeGlow: Schema.boolean().default(true).volatile(),
  frostedGlass: Schema.boolean().default(true).volatile(),
  glassReveal: Schema.boolean().default(true).volatile(),
  pointerReveal: Schema.boolean().default(true).volatile(),
  glassNoise: Schema.boolean().default(true).volatile(),
  glassBlur: Schema.number().min(4).max(40).default(20).volatile(),
  glassOpacity: Schema.number().min(20).max(95).default(62).volatile(),
  spectralRing: Schema.boolean().default(true).volatile(),
  ambientAurora: Schema.boolean().default(true).volatile(),
  matrixRipple: Schema.boolean().default(true).volatile(),
  composerPrismRim: Schema.boolean().default(true).volatile(),
  streamCursor: Schema.boolean().default(true).volatile(),
  flowSpeed: Schema.number().min(4).max(24).default(12).volatile(),
  gradientAngle: Schema.number().min(0).max(360).default(120).volatile(),
  glowIntensity: Schema.number().min(0).max(100).default(52).volatile(),
  showTelemetryHud: Schema.boolean().default(true).volatile(),
  showEffortSwitcher: Schema.boolean().default(true).volatile(),
  petStage: Schema.union(['aboveComposer', 'off']).default('aboveComposer').volatile(),
  petCodex: Schema.boolean().default(true).volatile(),
  petGemini: Schema.boolean().default(true).volatile(),
  petClaude: Schema.boolean().default(true).volatile(),
  petDeepSeek: Schema.boolean().default(true).volatile(),
  userCss: Schema.string().default('').volatile(),
});

const PALETTE_BOOT_DARK_BG = {
  codexDusk: '#161b26',
  obsidianPrism: '#0d101b',
  tokyoNight: '#1a1b26',
  catppuccinMocha: '#1e1e2e',
};

function sanitizeConfig(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const clamp = (v, min, max, fallback) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  };
  const palettes = ['codexDusk', 'obsidianPrism', 'tokyoNight', 'catppuccinMocha'];
  const modes = ['flow', 'static', 'headings', 'off'];
  const vibrancies = ['vivid', 'balanced', 'pastel'];
  return {
    enabled: s.enabled !== undefined ? Boolean(s.enabled) : true,
    palette: palettes.includes(s.palette) ? s.palette : 'codexDusk',
    rainbowMode: modes.includes(s.rainbowMode) ? s.rainbowMode : 'flow',
    rainbowVibrancy: vibrancies.includes(s.rainbowVibrancy) ? s.rainbowVibrancy : 'balanced',
    rainbowStrength: clamp(s.rainbowStrength, 20, 100, 60),
    textGlow: s.textGlow !== undefined ? Boolean(s.textGlow) : false,
    codeGlow: s.codeGlow !== undefined ? Boolean(s.codeGlow) : true,
    frostedGlass: s.frostedGlass !== undefined ? Boolean(s.frostedGlass) : true,
    glassReveal: s.glassReveal !== undefined ? Boolean(s.glassReveal) : true,
    pointerReveal: s.pointerReveal !== undefined ? Boolean(s.pointerReveal) : true,
    glassNoise: s.glassNoise !== undefined ? Boolean(s.glassNoise) : true,
    glassBlur: clamp(s.glassBlur, 4, 40, 20),
    glassOpacity: clamp(s.glassOpacity, 20, 95, 62),
    spectralRing: s.spectralRing !== undefined ? Boolean(s.spectralRing) : true,
    ambientAurora: s.ambientAurora !== undefined ? Boolean(s.ambientAurora) : true,
    matrixRipple: s.matrixRipple !== undefined ? Boolean(s.matrixRipple) : true,
    composerPrismRim: s.composerPrismRim !== undefined ? Boolean(s.composerPrismRim) : true,
    streamCursor: s.streamCursor !== undefined ? Boolean(s.streamCursor) : true,
    flowSpeed: clamp(s.flowSpeed, 4, 24, 12),
    gradientAngle: clamp(s.gradientAngle, 0, 360, 120),
    glowIntensity: clamp(s.glowIntensity, 0, 100, 52),
    showTelemetryHud: s.showTelemetryHud !== undefined ? Boolean(s.showTelemetryHud) : true,
    showEffortSwitcher: s.showEffortSwitcher !== undefined ? Boolean(s.showEffortSwitcher) : true,
    petStage: s.petStage === 'off' ? 'off' : 'aboveComposer',
    petCodex: s.petCodex !== undefined ? Boolean(s.petCodex) : true,
    petGemini: s.petGemini !== undefined ? Boolean(s.petGemini) : true,
    petClaude: s.petClaude !== undefined ? Boolean(s.petClaude) : true,
    petDeepSeek: s.petDeepSeek !== undefined ? Boolean(s.petDeepSeek) : true,
    userCss: typeof s.userCss === 'string' ? s.userCss.slice(0, 64 * 1024) : '',
  };
}

function serializeBootLiteral(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function apply(ctx, config) {
  if (ctx.settings && typeof ctx.settings.configure === 'function') {
    ctx.settings.configure({ auto: false }, ctx.fiber);
  }

  let current = sanitizeConfig(config);

  ctx.on('config', (next) => {
    current = sanitizeConfig(next);
  });

  if (ctx.webserver && typeof ctx.webserver.injectIndex === 'function') {
    ctx.webserver.injectIndex(() => {
      const snap = current;
      const table = [
        {
          kind: 'script',
          placement: 'head',
          text: `globalThis[${JSON.stringify(BOOT_GLOBAL)}]=${serializeBootLiteral(snap)};`,
        },
      ];
      if (snap.enabled) {
        const darkBg = PALETTE_BOOT_DARK_BG[snap.palette] || PALETTE_BOOT_DARK_BG.codexDusk;
        table.push({
          kind: 'script',
          placement: 'body',
          text: `(()=>{const b=document.body;if(!b)return;const d=b.hasAttribute('data-ds-dark-theme');const s=document.createElement('style');s.id='antigravity-prism-boot';s.textContent=d?'body[data-ds-dark-theme]{background-color:${darkBg}}':'body:not([data-ds-dark-theme]){background-color:#faf9f6}';document.head.appendChild(s);})();`,
        });
      }
      return table;
    });
  }
}
