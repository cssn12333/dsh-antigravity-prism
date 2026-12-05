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
