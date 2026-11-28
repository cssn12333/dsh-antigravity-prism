import Schema from '@deepseek-ai/schemastery';

export const name = 'dsh-antigravity-prism';

const BOOT_GLOBAL = '__ANTIGRAVITY_PRISM_BOOT__';

export const Config = Schema.object({
  enabled: Schema.boolean().default(true).volatile(),
  palette: Schema.union(['obsidianPrism', 'codexDusk', 'tokyoNight', 'catppuccinMocha'])
    .default('obsidianPrism')
    .volatile(),
  rainbowMode: Schema.union(['flow', 'static', 'headings', 'off']).default('flow').volatile(),
  rainbowVibrancy: Schema.union(['vivid', 'balanced', 'pastel']).default('balanced').volatile(),
  rainbowStrength: Schema.number().min(20).max(100).default(54).volatile(),
  textGlow: Schema.boolean().default(true).volatile(),
  codeGlow: Schema.boolean().default(true).volatile(),
  codeFold: Schema.boolean().default(true).volatile(),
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
  velvetStream: Schema.boolean().default(true).volatile(),
  streamCursor: Schema.boolean().default(true).volatile(),
  flowSpeed: Schema.number().min(4).max(24).default(12).volatile(),
  gradientAngle: Schema.number().min(0).max(360).default(120).volatile(),
  glowIntensity: Schema.number().min(0).max(100).default(74).volatile(),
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
  obsidianPrism: '#0a0b10',
  codexDusk: '#0e121b',
  tokyoNight: '#141621',
  catppuccinMocha: '#181825',
};

function readField(raw, key) {
  if (!raw || typeof raw !== 'object') return undefined;
  const val = raw[key];
  return val && typeof val === 'object' && typeof val.get === 'function' ? val.get() : val;
}

function sanitizeConfig(raw) {
  const clamp = (v, min, max, fallback) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  };
  const palettes = ['obsidianPrism', 'codexDusk', 'tokyoNight', 'catppuccinMocha'];
  const modes = ['flow', 'static', 'headings', 'off'];
  const vibrancies = ['vivid', 'balanced', 'pastel'];
  const g = (k) => readField(raw, k);
  const en = g('enabled');
  const pal = g('palette');
  const rm = g('rainbowMode');
  const rv = g('rainbowVibrancy');
  const css = g('userCss');
  return {
    enabled: en !== undefined ? Boolean(en) : true,
    palette: palettes.includes(pal) ? pal : 'obsidianPrism',
    rainbowMode: modes.includes(rm) ? rm : 'flow',
    rainbowVibrancy: vibrancies.includes(rv) ? rv : 'balanced',
    rainbowStrength: clamp(g('rainbowStrength'), 20, 100, 54),
    textGlow: g('textGlow') !== undefined ? Boolean(g('textGlow')) : true,
    codeGlow: g('codeGlow') !== undefined ? Boolean(g('codeGlow')) : true,
    codeFold: g('codeFold') !== undefined ? Boolean(g('codeFold')) : true,
    frostedGlass: g('frostedGlass') !== undefined ? Boolean(g('frostedGlass')) : true,
    glassReveal: g('glassReveal') !== undefined ? Boolean(g('glassReveal')) : true,
    pointerReveal: g('pointerReveal') !== undefined ? Boolean(g('pointerReveal')) : true,
    glassNoise: g('glassNoise') !== undefined ? Boolean(g('glassNoise')) : true,
    glassBlur: clamp(g('glassBlur'), 4, 40, 20),
    glassOpacity: clamp(g('glassOpacity'), 20, 95, 62),
    spectralRing: g('spectralRing') !== undefined ? Boolean(g('spectralRing')) : true,
    ambientAurora: g('ambientAurora') !== undefined ? Boolean(g('ambientAurora')) : true,
    matrixRipple: g('matrixRipple') !== undefined ? Boolean(g('matrixRipple')) : true,
    composerPrismRim: g('composerPrismRim') !== undefined ? Boolean(g('composerPrismRim')) : true,
    velvetStream: g('velvetStream') !== undefined ? Boolean(g('velvetStream')) : true,
    streamCursor: g('streamCursor') !== undefined ? Boolean(g('streamCursor')) : true,
    flowSpeed: clamp(g('flowSpeed'), 4, 24, 12),
    gradientAngle: clamp(g('gradientAngle'), 0, 360, 120),
    glowIntensity: clamp(g('glowIntensity'), 0, 100, 74),
    showTelemetryHud: g('showTelemetryHud') !== undefined ? Boolean(g('showTelemetryHud')) : true,
    showEffortSwitcher: g('showEffortSwitcher') !== undefined ? Boolean(g('showEffortSwitcher')) : true,
    petStage: g('petStage') === 'off' ? 'off' : 'aboveComposer',
    petCodex: g('petCodex') !== undefined ? Boolean(g('petCodex')) : true,
    petGemini: g('petGemini') !== undefined ? Boolean(g('petGemini')) : true,
    petClaude: g('petClaude') !== undefined ? Boolean(g('petClaude')) : true,
    petDeepSeek: g('petDeepSeek') !== undefined ? Boolean(g('petDeepSeek')) : true,
    userCss: typeof css === 'string' ? css.slice(0, 64 * 1024) : '',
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
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber));
  });

  ctx.on('webserver/index-inject', (table) => {
    const snap = sanitizeConfig(config);
    table.push({
      kind: 'script',
      placement: 'head',
      text: `globalThis[${JSON.stringify(BOOT_GLOBAL)}]=${serializeBootLiteral(snap)};`,
    });
    if (snap.enabled) {
      const darkBg = PALETTE_BOOT_DARK_BG[snap.palette] || PALETTE_BOOT_DARK_BG.obsidianPrism;
      table.push({
        kind: 'script',
        placement: 'body',
        text: `(()=>{const b=document.body;if(!b)return;const d=b.hasAttribute('data-ds-dark-theme');const s=document.createElement('style');s.id='antigravity-prism-boot';s.textContent=d?'body[data-ds-dark-theme]{background-color:${darkBg}}':'body:not([data-ds-dark-theme]){background-color:#faf9f6}';document.head.appendChild(s);})();`,
      });
    }
  });
}
