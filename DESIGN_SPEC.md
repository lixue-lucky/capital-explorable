# 互动科普作品复用设计规范（DESIGN_SPEC）

> 本规范基于《你到底有没有资本》（`capital-explorable` v2.1）实战源码沉淀，面向 **“暖纸手绘风 + 小圆豆人 + 零外部资源 + 微信手机端友好”** 的中文 Explorable Explanations（可玩交互科普剧场）系列作品。
> 既可供作者自查，也可直接作为新项目立项上下文提供给 AI 协作开发。

---

## 1. 视觉与排版规范

全部样式定义位于 `src/styles/theme.css`，无外部字体与图标库依赖，保证国内网络与微信内置浏览器秒开。

### 1.1 精确色板（CSS Variables）

| 分类 | CSS 变量 | 色值 | 用途说明 |
| --- | --- | --- | --- |
| **画布底色** | `--paper` | `#faf6ee` | 全局暖纸底色，叠加 `radial-gradient(rgba(43,40,38,0.075) 1px, transparent 1px)`（`22px × 22px` 点阵纸纹） |
| **舞台白纸** | `--stage-bg` | `#fffdf8` | 主舞台 `.stage-canvas`、次级按钮、对话框与卡片高亮底色 |
| **纸张浅灰** | `--paper-tint` | `#f2ead9` | 按钮 Hover 底色、页码胶囊底色、滑块轨道底色 |
| **正文墨色** | `--ink` | `#2b2826` | 一级标题、正文、强对比文字 |
| **辅助墨色** | `--ink-soft` | `#645d56` | 说明文案、副标题、未点亮图标、页脚免责声明 |
| **手绘描边** | `--ink-border` | `#2b2826` | 舞台外框、按钮边框、硬投影基准色 |
| **正向 / 绿** | `--green` / `--green-soft` | `#2e8b57` / `#e6f4ec` | 正向达成、已读章节圆点、安全/长期状态、行动单生成按钮 |
| **警示 / 红** | `--red` / `--red-soft` | `#d6453a` / `#fdecea` | 暴跌警示、红线清单、恐慌按钮、错误状态 |
| **主色 / 琥珀** | `--amber` / `--amber-soft` | `#d98218` / `#fef4e2` | 核心 CTA 主按钮、高亮荧光笔、当前活跃进度胶囊、彩蛋高亮 |
| **辅助 / 蓝** | `--blue` / `--blue-soft` | `#3b6fa0` / `#e9f1f8` | 理性数据、杠杆角色、辅助链接与信息标注 |

**舞台天气背景修饰类**：
- `.weather-sunny`：`linear-gradient(180deg, #fffaf0 0%, #fffdf8 100%)`（常规/正向/通关）
- `.weather-storm`：`linear-gradient(180deg, #ece8e6 0%, #f9f3ef 100%)`（危机/暴跌/压力测试）
- `.shake`：`animation: stageShake 0.42s ease;`（撞击/砸锁/暴跌震动反馈）

### 1.2 字体与字号层级

- **字体栈（零外链）**：
  ```css
  font-family: 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', system-ui, -apple-system, sans-serif;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  ```
- **数字等宽**：所有动态跳动金额、收益率、页码、计时器必须加上 `font-variant-numeric: tabular-nums;`，避免数字抖动。
- **字号规范**：
  - 开场大标题：`clamp(30px, 7.5vw, 48px)`，`line-height: 1.18`，`letter-spacing: -0.02em`
  - 舞台底部叙述字幕 `.subtitle-text`：`clamp(16px, 3.6vw, 19px)`，`font-weight: 600`，`max-width: 680px`，`text-wrap: balance;`
  - 字幕关键词荧光笔高亮（`.subtitle-text strong`）：`background: linear-gradient(180deg, transparent 62%, rgba(217, 130, 24, 0.28) 62%); padding: 0 3px;`
  - 顶部品牌标题 `.brand-btn`：`15px / 900`；副标 `.brand-tagline`：`12px / 600`（移动端 `≤480px` 缩至 `11px`）
  - 交互说明与提示语：`12px ~ 13px`；页脚致敬与免责声明 `.credit-line`：`11.5px`，`opacity: 0.78`

### 1.3 卡片圆角、描边与硬投影

| 元素 | 边框 | 圆角 | 硬投影 |
| --- | --- | --- | --- |
| **主舞台 `.stage-canvas`** | `2.5px solid var(--ink-border)` | `18px 22px 19px 21px / 20px 18px 22px 19px`（轻微手绘不规则圆角） | `4px 4px 0 var(--ink-border)`（`--shadow-hard`） |
| **主/次按钮 `.btn`** | `2.5px solid var(--ink-border)` | `14px` | `3.5px 3.5px 0 var(--ink-border)`（按下态 `translate(2.5px, 2.5px)` + `1px 1px 0`） |
| **小号按钮 `.btn-sm`** | `2px solid var(--ink-border)` | `10px` | `2px 2px 0 var(--ink-border)` |
| **内部选项/表单卡片** | `1.5px solid rgba(43,40,38,0.25)` | `12px` ~ `16px` | 无或 `3px 3px 0`（可点击大卡片） |
| **对话框 `.speech-bubble`** | `2px solid var(--ink-border)` | `14px` | `2px 2px 0 var(--ink-border)` |
| **印章 `.stamp-badge`** | `3px solid currentColor` | `8px` | `transform: rotate(-4deg)` + `stampPop` 弹入动画 |

### 1.4 布局壳子与响应式断点

- **剧场容器 `.theater-shell`**：`min-height: 100dvh; display: flex; flex-direction: column; max-width: 880px; margin: 0 auto;`
- **两档断点**：
  - **移动端默认（`< 680px`）**：外边距 `padding: 12px 14px 18px;`，主舞台 `padding: 18px 16px;`
  - **桌面端（`@media (min-width: 680px)`）**：外边距 `padding: 18px 28px 24px;`，主舞台 `padding: 26px 28px;`
  - **超窄屏（`@media (max-width: 480px)`）**：顶部 `.brand-tagline` 隐藏左侧竖线分隔符并换行，字号降至 `11px`

### 1.5 底部进度条状态视觉规则

底部导航 `.chapter-dots` 采用**极简无文字圆点 + 右侧书籍页码**（如 `1 / 6`），严格区分 3 种状态（基于 `visited: number[]` 真实访问记录，而非 `idx < maxReached`）：

| 状态 | Class | 尺寸与形状 | 颜色规则 |
| --- | --- | --- | --- |
| **当前所在幕** | `.dot-btn.is-active` | `width: 24px; height: 10px; border-radius: 999px;`（橙色长胶囊） | 填充 & 描边 `var(--amber)` |
| **已访问过** | `.dot-btn.is-done` | `width: 10px; height: 10px; border-radius: 50%;`（绿色实心圆） | 填充 & 描边 `var(--green)` |
| **尚未访问** | 默认 `.dot-btn` | `width: 10px; height: 10px; border-radius: 50%;`（浅灰空心圆） | `background: transparent; border: 1.8px solid rgba(100,93,86,0.42);` |

### 1.6 统一角色视觉体系（小圆豆人家族）

所有角色均由 `src/components/Characters.tsx` 的同一套几何骨架派生，确保视觉世界高度统一：
- **统一身体 `BeanBody`**：`viewBox="0 0 100 100"`，`rect x="27" y="34" width="46" height="48" rx="23"` + 两条短脚线段 + 底部椭圆形软阴影。
- **统一表情 `BeanFace`（6 种标准 `CharMood`）**：
  - `idle`（眨眼呼吸 `.char-breathe` + `.char-blink`）
  - `happy`（弯眼大笑 + 轻跳 `.char-hop`）
  - `sweat`（皱眉 + 右侧汗滴）
  - `panic`（睁大圆眼 + 波浪嘴 + 抖动 `.char-panic`）
  - `busted`（叉叉眼 + 歪倒 `.char-busted`）
  - `shield`（特殊防御/从容态，例如暴风雨撑伞）
- **角色辨识度**：通过**主体浅色填充 + 1~2 个标志性头饰/手持道具**区分（如闹钟、墨镜铁球、三片韭菜叶+手机、圆眼镜+茶杯）。新主题只需替换道具即可秒变新角色家族。

---

## 2. 可复用工程模块清单

以下模块与具体科普主题高度解耦，可直接拷贝到新项目或通过 `explorable-starter` 模板继承：

| 模块 | 当前文件路径 | 核心职责与对外接口 | 调用示例 |
| --- | --- | --- | --- |
| **全屏剧场壳与全局状态** | `src/App.tsx` | 顶部 HUD、全局静音状态同步、章节切换与 `visited` 记录、`?scene=N` URL 直达、底部进度圆点与全局页脚 | 替换 `CHAPTERS` 数组与 `<main>` 中的 `<Scene* />` 分发即可 |
| **纯 Web Audio 音效管理器** | `src/utils/sound.ts` | 单例 `sound`，封装 `playPop(pitch)`、`playMarimba(freq, delaySec)`、`playChord(freqs, staggerMs, initialDelayMs)`、`playThud(intensity, delaySec)`、`playTick()`、`playStart()`、`playFlip()`、`playDoubleThud()`、`setMuted(bool)`、`isMuted()` | `sound.playPop(1.0)`、`sound.playChord([523.25, 659.25, 783.99], 55)`、`sound.playTick()` |
| **手绘暖纸设计系统** | `src/styles/theme.css` | 全部 CSS 变量、舞台卡片、按钮家族、滑块、对话框、印章、赛道行、角色与粒子关键帧动画 | 在 `src/main.tsx` 全局 `import './styles/theme.css'` |
| **豆豆人基础骨架** | `src/components/Characters.tsx` | `BeanBody` + `BeanFace` + `Character` 组件 + `CharMood` 类型 | `<Character id="guide" mood="happy" size={78} />` |
| **金币/粒子爆发层** | `src/components/CoinBurst.tsx` | 每次递增 `burstKey` 触发一次向上飞散（`gain`）或向下掉落（`loss`）的粒子动画 | `<CoinBurst burstKey={burstKey} direction="gain" count={6} />` |
| **本地 2x PNG 契约卡导出** | `src/scenes/Scene5ActionList.tsx`（模板中抽离为 `src/utils/exportCard.ts`） | `drawWrappedText()` 中英文混排防溢出换行、2x HiDPI Canvas 绘制、`MicroMessenger` 微信 UA 检测、自动下载 + 内联 `<img>` 长按保存 | 传入标题、日期、指标、红线/坚持清单、署名，返回 `dataUrl` 并完成下载/展示 |
| **GitHub Pages 自动部署** | `.github/workflows/deploy.yml` + `vite.config.ts` | `base: './'` 相对路径构建 + 推送 `main` 分支自动编译部署 Pages | 直接保留，无需修改（新仓库开启 Pages `GitHub Actions` 即可） |

---

## 3. 核心交互、叙事与防踩坑原则

### 3.1 叙事与剧场节奏原则
- **一屏一幕，拒绝做成“长文博客”**：每幕只讲透 **1 个反直觉认知**，用户通过亲手点击/拖动/对比获得顿悟，体验时长控制在 30~60 秒/幕，全片约 5 分钟（5~6 幕为黄金长度）。
- **经典 6 幕节拍**：
  1. **开场（1/6）**：抛出反直觉悬念 + 全员拟人角色亮相（可戳互动）。
  2. **核心模型拆解（2/6）**：把抽象概念拆成 2~3 个可视化开关，亲手组合点亮。
  3. **认知反转实验 A（3/6）**：先诱发直觉误判，再一键揭晓反差。
  4. **情绪/视角对照实验 B（4/6）**：A/B 切换保留当前进度/时间点，让用户在同一危机瞬间体会两种心态/策略的反差。
  5. **多角色演化/拷问实验 C（5/6）**：时间拉长看复利或分步拆解误区。
  6. **走心收尾与行动契约卡（6/6）**：让用户用自己的数字和亲手写下的承诺收尾，并导出可转发的 PNG 卡片。

### 3.2 四大交互防踩坑铁律（必须遵守）
1. **防剧透原则（Anti-Spoiler）**
   - 在用户做出判断、点选卡片或完成前置步骤前，**必须隐藏或锁定揭晓按钮与完整总结**。
   - 示例：对比题未选左右卡片前不显示“验证真相”按钮；三步拆解未敲满 `3/3` 前，底部只给逐步推进引导，绝不提前弹出最终总结。
2. **按钮层级原则（Visual Hierarchy）**
   - **同一排 `.action-row` 最多只允许出现 1 个高饱和实心主按钮**（`.btn-primary` / `.btn-green` / `.btn-red`），其余辅助动作（如“再跑一遍”、“重走一遍”、“直接跳过”）一律降级为**白底黑框次级按钮（`.btn` / `.btn-sm`）**，防止多个高饱和按钮抢焦点。
3. **极端值兜底与跨模块联动原则（Edge-Case Linkage）**
   - 所有滑块必须针对 **最小值/0、中间区段、最大值** 提供分档动态反馈，接住不同处境的读者。
   - 当滑块拉到 `0` 或边界值时，**后续预设选项、引导文案与导出 PNG 卡片必须联动切换**，绝不允许出现“选了 ¥0，下方还在提示拿 10% 本金去买”的穿帮逻辑（如 ¥0 时自动切换为“零元起步/模拟盘”文案与展示）。
4. **数值模拟验真原则（Math-Must-Match-Thesis）**
   - 凡涉及收益曲线、复利、概率或策略对比的交互实验，**上线前必须用独立脚本跑通边界与终点断言**，确认数学结果严格支撑科普结论，杜绝“参数没调好导致错误策略反而赢了”的翻车情况。

### 3.3 趣味彩蛋规范
保持克制、自然的“会心一笑”惊喜感——**不贴显眼的“发现彩蛋”徽章**，纯靠动效 + 音效 + 文案反差传达：
- **开场页连点角色吐槽**：为每个角色维护连续点击计数（切换角色重置），连续点满 **第 5 次（及之后每 5 次）** 触发 `300ms` 左右抖动（`stageShake`）+ 表情突变 + 对话框暖琥珀高亮 + 高音俏皮气泡音（`playPop(basePitch * 1.35)`）+ 角色打破第四面墙台词。
- **行动单滑块拉满彩蛋**：当滑块首次触及 `max` 最大值时，触发一声清脆高音气泡（`playPop(1.35)`），将下方常规提示语切换为琥珀色专属调侃/鼓励文案；**仅作用于实时页面提示，绝不篡改导出 PNG 卡片的正常数值与排版**。

### 3.4 科普边界与署名红线
- **严谨边界**：反直觉科普结论容易被新手绝对化误读（例如把“长期持有”误解成“烂股死拿”），必须在对应幕结尾加一句克制的逻辑前提提示。
- **文案克制**：全站 UI、README 与导出卡片中**不使用“100% 原创 / 纯原创”等绝对化表述**。
- **署名分层**：
  - 网页全局页脚：只放**灵感致敬链接 + 科普免责声明**，保持剧场纯粹感；
  - 导出 PNG 契约卡底部 & 仓库 `README.md`：署名 GitHub 账号与公众号（如 `微信公众号：李雪的成长笔记`）。

---

## 4. 音频规范（纯 Web Audio API）

全部音频由 `src/utils/sound.ts` 纯代码合成，遵循以下硬性红线：

1. **零外部音频资源**：禁止引入任何 `.mp3` / `.wav` / `.ogg` 文件，确保零加载延迟。
2. **波形限制**：全站**仅允许使用温暖的 `sine`（正弦波）与 `triangle`（三角波）**，严禁使用刺耳的 `square`（方波）或 `sawtooth`（锯齿波）。
3. **主音量底线**：`Master Gain` 严格控制在 `0.15 ~ 0.25` 之间（当前为 `0.2`），戴耳机舒适不刺耳。
4. **防爆音 ADSR 包络**：所有音符统一极短起音（`5ms ~ 10ms` `linearRampToValueAtTime`）+ 指数衰减（`exponentialRampToValueAtTime` 至 `0.001`，时长 `25ms ~ 220ms`），并在衰减后延迟 `10ms ~ 15ms` 调用 `osc.stop()`。
5. **懒加载防报错**：绝不在页面加载时初始化 `AudioContext`；仅在用户第一次点击/触摸触发播放时惰性创建并在 `suspended` 时调用 `ctx.resume()`，兼容 iOS Safari 与微信内置浏览器。
6. **全局静音强同步**：严格绑定顶部喇叭按钮；`this.muted === true` 时所有播放方法**第一行直接 `return`**，不创建任何音频节点，同时立刻将 `masterGain` 拉低至 `0.0001`。
7. **滑块节流与留白**：
   - `playTick()` 内置 **`50ms` 节流**（高频拖动只发柔和机械棘轮声，不糊成噪音）；
   - 长跑/曲线自动播放动画过程中保持**安静留白**，仅在起跑（`playStart`）与冲线（`playChord`）触发提示音。

---

## 5. 微信生态与移动端硬规范

作品主要通过微信公众号「阅读原文」与朋友圈分享打开，必须满足：

1. **2x HiDPI Canvas 导出**：逻辑画布 `920 × 1040`，按 `dpr = 2` 实际渲染为 `1840 × 2080` 高清 PNG，避免手机端发虚。
2. **文本防溢出保护**：Canvas 绘制每一段用户自定义文字必须经过 `drawWrappedText()` 按字符折行并限制 `maxLines`（超长截断加 `…`），单行大数字必须传入 `fillText(..., maxWidth)`。
3. **微信内置浏览器保存兼容**：
   - 使用 `/MicroMessenger/i.test(navigator.userAgent)` 检测微信环境；
   - 微信内跳过会被拦截的 `<a download>`，直接将生成的 `dataUrl` 渲染为页面内真实 `<img>` 元素，明确提示用户 **“长按下方图片保存到相册或发朋友圈”**；
   - 非微信端先尝试 `<a download>` 自动下载，同时仍在页面展示 `<img>` 兜底手机浏览器。
4. **调试与截预览图支持**：`App.tsx` 必须支持 `?scene=0..N` URL 查询参数直达任意一幕，便于手机端单幕验收以及无头浏览器一键截取 2x README 预览图。

---

## 6. 新项目启动 & 上线发布 Checklist

### 6.1 新项目启动（基于 `explorable-starter` 或复制本仓库）
- **保留公共壳子**：
  - `vite.config.ts`、`tsconfig*.json`、`package.json`、`.github/workflows/deploy.yml`
  - `src/styles/theme.css`、`src/utils/sound.ts`、`src/components/CoinBurst.tsx`
  - `src/App.tsx` 的剧场结构、静音逻辑、进度圆点与 `?scene=N` 解析
  - `src/components/Characters.tsx` 的 `BeanBody` / `BeanFace` 基础骨架
  - PNG 导出工具与 `drawWrappedText` 逻辑
- **清空/替换业务文件**：
  - 修改 `index.html` 的 `<title>`、`<meta description>` 与 OpenGraph 标签
  - 修改 `package.json` 的 `name` 与 `version`
  - 替换 `src/App.tsx` 中的品牌名、副标题、`CHAPTERS` 与页脚致敬文案
  - 替换 `src/components/Characters.tsx` 中的角色 ID、道具与台词
  - 清空并重写 `src/data/*` 与 `src/scenes/Scene0..SceneN.tsx`
  - 清空旧 `docs/preview-*.png` 并更新 `README.md`

### 6.2 上线发布自检（上线前必查）
- [ ] **构建通过**：`npm run build` 零 TypeScript / Vite 报错，`vite.config.ts` 保持 `base: './'`。
- [ ] **数值验真**：所有交互模拟/对比实验已用独立脚本验证结论无反噬。
- [ ] **交互体检**：检查防剧透、按钮层级（每排 ≤1 主按钮）、滑块 0/中间/max 三档联动、连点 5 次彩蛋与极值彩蛋。
- [ ] **微信真机 3 项必测**：
  1. 首次点击有声且无控制台报错，点击静音立刻彻底无声；
  2. 手机窄屏排版无横向溢出、滑块拖动顺手；
  3. 导出契约卡清晰不截断，微信内可长按 `<img>` 保存相册。
- [ ] **GitHub 仓库门面同步**：
  - Pages 已开启 `GitHub Actions` 部署且线上链接 HTTP 200；
  - 右侧 About 同步更新简介、Website 在线体验地址与 Topics；
  - 截取 2 张 2x 高清核心场景预览图放入 `docs/` 并嵌入 `README.md` 顶部。

---

## 7. 附录：新项目立项 Brief 模板（6 行起步）

下次开新主题时，填好下面 6 项并连同本 `DESIGN_SPEC.md` 交给 AI，即可直接进入高完成度开发：

```markdown
# 新互动科普立项 Brief

1. **作品标题与一句话定位**：《______：一个关于 ______ 的交互实验》（约 5 分钟）
2. **核心反直觉洞察（1~3 条）**：大多数人以为 ______，但亲手试完会发现 ______。
3. **拟人角色家族（3~4 位豆豆人）**：
   - 角色 A（代表误区 1）：道具 ______ / 口头禅 ______
   - 角色 B（代表误区 2）：道具 ______ / 口头禅 ______
   - 角色 C（代表理性/解法）：道具 ______ / 口头禅 ______
4. **6 幕互动剧本**：
   - 1/6 开场：______
   - 2/6 核心要素拆解：______
   - 3/6 反直觉实验 A：______
   - 4/6 对比/情绪实验 B：______
   - 5/6 长期演化/误区拷问 C：______
   - 6/6 行动契约卡：______（滑块 1/2 分别测什么？红线与坚持项是什么？0 值如何正向兜底？）
5. **必须守住的科普边界**：提醒读者前提条件是 ______，避免误解成 ______。
6. **致敬来源与署名**：灵感致敬 ______；PNG 卡片与 README 署名 `微信公众号：李雪的成长笔记`。
```
