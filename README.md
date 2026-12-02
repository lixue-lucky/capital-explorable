# 钱 ≠ 资本：一个关于本金、时间与认知的交互实验

一个 100% 中文原创的 **Explorable Explanation（可探索式互动科普）** 项目，受 [Explorable Explanations](https://explorabl.es/) 与 Nicky Case 交互科普精神启发。
作者：GitHub `@lixue-lucky` / 微信公众号：**李雪的成长笔记**

通过 5 个 6~8 分钟可玩完的交互实验，用“口袋里的现金 vs 种进土里的种子”这一手绘隐喻，带你亲手调参数、控制变量、体验真实风控线，直观理解：为什么“有钱”不等于“有资本”，以及普通人如何在守住财务安全垫的前提下，用小额长期闲钱起步。

> **免责声明**：本项目为纯交互式概念科普与数学/金融机制模型演示，不构成任何具体投资建议。

---

## 项目定位与风格

- **叙事气质**：暖纸手绘风（笔记本插画感）——口语化、有温度、讲证据、不说教，绝不灌输“无脑长拿必翻倍”的鸡汤。
- **完全原创**：原创视觉隐喻（现金 vs 种子/树林）、原创文案脚本、严谨的金融与数学模拟模型及前端代码。
- **移动优先 & 轻量零后端**：优先适配手机竖屏（适合微信/社交平台分享阅读），纯静态构建，支持一键部署至 GitHub Pages / Cloudflare Pages / Vercel。

---

## 技术栈规划

- **构建与框架**：Vite + React + TypeScript
- **图形与手绘风格**：响应式 SVG / Canvas（可选配轻量 `roughjs`）
- **字体策略**：零大体积中文字体加载（优先系统圆润/可读中文字体栈 + 标题/印章采用 SVG 手绘矢量元素，确保手机秒开）
- **卡片导出**：纯前端本地 Canvas/SVG 导出 PNG，不收集、不上传任何用户财务数据

---

## 项目路线图

- [x] **阶段 0：立项与分镜设计** — 完成并迭代至 v1.0《5 幕交互脚本与分镜设计稿》（见 [`docs/storyboard.md`](./docs/storyboard.md)）
- [x] **阶段 1：工程初始化与主题** — 完成 Vite + React + TypeScript 工程与暖纸手绘基础主题
- [x] **阶段 2：核心高潮模拟器** — 完成第 3 幕《期限、130% 强平线与心态考验模拟器》（含红色卖出诱惑与 5 结局印章）
- [x] **阶段 3：全 5 幕实现与卡片导出** — 完成全 5 幕交互组件、纯前端 Web Audio 音效与 PNG 卡片导出并通过生产构建
- [ ] **阶段 4：试玩调优与公开部署** — 本地试玩微调文案/手绘细节，一键部署至 GitHub Pages / Cloudflare Pages

## 本地运行与构建

```bash
npm install
npm run dev      # 本地预览
npm run build    # 生成 dist/ 纯静态部署产物
```

## GitHub Pages 一键自动部署

项目已内置 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)，并将 `vite.config.ts` 的 `base` 设为 `'./'`，推送即可自动上线：

1. 在 GitHub 新建公开仓库（例如 `capital-explorable`），将本目录推送到 `main` 分支：
   ```bash
   cd capital-explorable
   git init -b main
   git add .
   git commit -m "feat: initial release of capital explorable"
   git remote add origin https://github.com/lixue-lucky/capital-explorable.git
   git push -u origin main
   ```
2. 打开仓库的 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。
3. 等待约 1 分钟部署完成（之后每次 `git push` 到 `main` 都会自动重新构建发布，也可以在 **Actions** 页点击 **Run workflow** 手动触发）。
