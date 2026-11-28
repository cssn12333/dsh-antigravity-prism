import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const dualMascotRig = readFileSync(join(root, 'vendor', 'dual-mascot-rig.js'), 'utf8');
const vialCore = readFileSync(join(root, 'vendor', 'vial-core.js'), 'utf8');
const rippleCore = readFileSync(join(root, 'vendor', 'ripple-core.js'), 'utf8');
const codexEffort = readFileSync(join(root, 'vendor', 'codex-effort-slider.js'), 'utf8');
const clientMain = readFileSync(join(root, 'src', 'client-main.js'), 'utf8');

const bundle = `/* ═══════════════════════════════════════════════════════════════════════════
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
${vialCore}
    })(__vendor);

    /* ── 2. Vendor: RMvdesi/obsidian-prism/ripple-core.js (GPL-3.0) ── */
    (function (globalThis) {
      const module = undefined;
      const exports = undefined;
${rippleCore}
    })(__vendor);

    /* ── 3. Vendor: RMvdesi/obsidian-prism/dual-mascot-rig.js (GPL-3.0) ── */
    (function (globalThis) {
      const module = undefined;
      const exports = undefined;
${dualMascotRig}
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
${codexEffort}
      } finally {
        __win.__ModuleLoader__ = __prevLoader;
      }
    })();

    /* ── 5. Antigravity Prism v3.1 Main Client Entry ── */
${clientMain}
  },
});
`;

writeFileSync(join(root, 'client.js'), bundle, 'utf8');
console.log(`Built client.js (${bundle.length} bytes)`);
