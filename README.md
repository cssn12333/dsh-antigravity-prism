<div align="center">
  <img src="icon.svg" width="84" height="84" alt="DSH Antigravity Prism Icon" />
  <h1>DSH Antigravity Prism</h1>
  <p><strong>DeepSeek Harness (DSH) 原生光学棱镜主题 · WebGL2 AI 极光背景 · 物理水波上下文试管 · 变色星空推理滑条 · 四只像素萌宠</strong></p>
  <p>
    <img src="https://img.shields.io/badge/DSH-Plugin%20v3.1.1-69C3FF?style=flat-square" alt="DSH Plugin v3.1.1" />
    <img src="https://img.shields.io/badge/License-GPL--3.0--only-2563EB?style=flat-square" alt="GPL-3.0-only" />
  </p>
  <img src="docs/preview.svg" width="100%" alt="DSH Antigravity Prism Preview" />
</div>

---

## ✨ 特性亮点 (Features)

- **Codex 柔和光学配色 & 温润彩虹字体**
  - 内置 **Codex 星夜 (`Codex Dusk`)**、**黑曜棱镜 (`Obsidian Prism`)**、**东京夜谱 (`Tokyo Night`)**、**摩卡丝绒 (`Catppuccin Mocha`)** 4 套深色配色与暖纸白浅色模式。
  - 采用 `color-mix(in oklab, ...)` 柔光混色工艺（灵感来自 [Woodfish-Theme](https://github.com/woodfishhhh/Woodfish-Theme)），支持流动光谱 / 静谧虹彩 / 仅标题折射 / 关闭四种模式，同时完整保护行内代码、链接与引用芯片的清晰可读。
- **WebGL2 AI 地平线极光 + 交互式字符矩阵波纹**
  - 集成 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) 的 `ripple-core.js` GPU 渲染引擎：
    - 画面底部呈现随 AI 思考/流式状态呼吸浪涌的 **WebGL2 电离光谱极光**；
    - 背景浮现交互式算法字符矩阵波纹，指针移动泛起光斑，点击空白处或 AI 开始回答时激起扩散水波纹；
    - 输入框四周配备 **高 DPI 光标追踪棱镜流光边**，侧栏运行中会话显示旋转虹彩环与声呐扫描。
- **毛玻璃拉起动效 & Fluent 指针跟随柔光**
  - 覆写原生菜单、模型下拉与浮层的磨砂模糊与亚克力微噪点颗粒，打开时伴随柔和的弹簧拉起动效 (`cubic-bezier(0.22, 1, 0.36, 1)`)。
- **24 节点物理水波上下文试管 & 实时遥测**
  - 底部状态栏显示实时生成速度 (`tok/s`)、累计 Token 与缓存命中率，以及迷你玻璃水柱胶囊；
  - 点击水柱胶囊可拉起 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) 的 **24 节点浅水波物理玻璃试管**，查看模型 TTFT/TPS、系统规则 / 对话轮次 / 工具与子代理占用及缓存命中进度（点击/划过试管可激起液面晃动）。
- **模型菜单变色推理等级滑条**
  - 集成 [Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)，直接改造原生模型菜单中的 **「推理等级 / Effort」** 行：从 `Off`（灰）到 `Low`（电光蓝）再到 `High / XHigh / Max`（蓝紫渐变与 22 颗错峰漂流星尘），右键滑条可自定义动画手感。
- **4 只像素 AI 桌面伙伴**
  - 集成 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) 的 `dual-mascot-rig.js` 像素引擎，仅保留 4 只大像素伙伴停驻在输入框上方：**Claude Clawd（小蟹）**、**Gemini（小紫猫）**、**Codex（白龙）**、**DeepSeek（喷水鲸鱼）**，支持自由漫步、点击互动、拖拽甩抛与叠叠乐。

---

## 📦 安装方式 (Installation)

### 方式一：通过 DSH CLI 安装

```bash
# DSH Web
dsh plugin --profile web add github:cssn12333/dsh-antigravity-prism

# 或者克隆到本地后以 link 方式安装
git clone https://github.com/cssn12333/dsh-antigravity-prism.git
```

安装完成后，请**完全退出并重新启动 DeepSeek Harness**（或刷新/重启 `dsh web`）使客户端模块图与 Host Schema 生效。安装后可在 **设置 → DSH Antigravity Prism** 中实时调节全部参数并保存。

---

## 🛠 本地构建 (Development)

本仓库无需第三方 npm 运行时依赖，构建客户端包只需 Node.js：

```bash
node scripts/build-client.mjs
node --check index.js
node --check client.js
```

---

## 🙏 开源致谢与许可 (Credits & License)

本项目采用 **[GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE)** 开源许可（详见 [`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)），并集成与借鉴了以下优秀开源项目：

- **[RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)** (`GPL-3.0-only`) — `vendor/dual-mascot-rig.js`（4 只像素伙伴骨架）、`vendor/vial-core.js`（24 节点浅水波上下文试管）、`vendor/ripple-core.js`（WebGL2 地平线极光与交互式字符矩阵波纹引擎）
- **[Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)** (`MIT`) — `vendor/codex-effort-slider.js`（DSH 原生模型菜单变色星空推理等级滑条）
- **[woodfishhhh/Woodfish-Theme](https://github.com/woodfishhhh/Woodfish-Theme)** — 柔和彩虹渐变混色思路与磨砂拉起动效参考

> 本项目为 DeepSeek Harness (DSH) 社区独立插件，与 DeepSeek、Google LLC、Anthropic 或 OpenAI 无隶属或官方背书关系。
