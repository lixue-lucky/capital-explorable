# 钱 ≠ 资本：一个关于本金、时间与认知的交互实验

> 不说教，也不画饼。用 6 分钟亲手调滑块、体验 130% 强平红线与暴跌心态考验，看看一堆普通人的钱，是怎么进化成“资本”的。

[![在线试玩](https://img.shields.io/badge/在线试玩-立即体验-2E8B57?style=for-the-badge)](https://lixue-lucky.github.io/capital-explorable/)
[![版本](https://img.shields.io/badge/Version-v1.1-E09124?style=for-the-badge)](https://github.com/lixue-lucky/capital-explorable)
[![技术栈](https://img.shields.io/badge/Vite_+_React_+_TS-3B6FA0?style=for-the-badge)](#技术栈与架构)

👉 **在线体验地址**：[https://lixue-lucky.github.io/capital-explorable/](https://lixue-lucky.github.io/capital-explorable/)（支持手机微信与电脑浏览器直接打开，纯前端秒开）

---

## 为什么做这个项目？

读理财科普文章或听音频时，“看相对收益”“拿闲钱长期投资”“别加杠杆”听起来像大道理，听完点点头，转头就忘。

受 [Explorable Explanations（可探索式解释）](https://explorabl.es/) 与 [Nicky Case](https://github.com/ncase) 的互动科普精神，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发，我做了这个中文交互式科普实验——让你亲手调参数、亲手在暴跌里“手抖一次”，用几分钟的模拟体验换来长久的直觉记忆。

---

## 你会玩到什么？（5 幕互动内容）

| 幕次 | 主题 | 核心玩法与亮点 |
| :--- | :--- | :--- |
| **第 1 幕** | **现金 vs 种子** | 三阶段手绘动画（静止现金 → 破土嫩芽 → 资本大树）+ 开场直觉投票（会在结尾首尾呼应） |
| **第 2 幕** | **单价错觉与资金效率** | 严格控制变量的「披萨切块」对比实验（2 元股 vs 250 元股同涨跌幅）+ 附赠实用 **「72 法则」翻倍速算器** |
| **第 3 幕** | **10 年存活模拟器（核心高潮）** | 3 个平行宇宙市场剧本、18 个月急用钱死线、**2 倍两融 130% 强平红线**、标的质地开关（优质宽基 vs 衰退个股）、随压力变脸的手绘情绪小人、市场头条弹幕、**暴跌时抖动的红色卖出诱惑按钮**、以及 **5 结局印章收集**（含隐藏彩蛋） |
| **第 4 幕** | **仓位、复盘与复利赛跑** | 初次试错仓位 × 回撤学费计算 + **「是否复盘建立纪律」反鸡汤开关** + 25 岁 vs 35 岁 **20 年复利动态赛跑** |
| **第 5 幕** | **财务安全垫体检 & 纪念卡** | 高息负债与 6 个月应急备用金安全线自动计算 + 基于每月结余测算起步资本 + 个人红线清单 + **纯前端一键导出高清 PNG 纪念卡** |

---

## 特色与设计细节

- **暖纸手绘风 · 移动优先**：采用暖米纸底色、笔记本点阵暗纹、手绘纸胶带与印章动效；零大体积在线中文字体下载，手机端打开流畅轻快。
- **纯前端 Web Audio 微音效**：零外部音频文件，用浏览器原生 Web Audio API 实时合成点击脆响、滑块刻度滴答、暴跌提示、盖章“砰”声与全结局通关旋律（右上角提供一键静音开关）。
- **克制且讲证据的模型**：
  - 模拟曲线参照百年宽基指数历史长期全收益量级，并特意加入「漫长失落十年」与「持续衰退单一垃圾股」剧本，拒绝“无脑拿 10 年必翻倍”的幸存者偏差；
  - 杠杆实验采用真实两融维持担保比例公式（140% 警戒线 / 130% 强平线）。
- **100% 本地隐私安全**：第 5 幕所有收入、支出与卡片生成均在浏览器本地完成，无任何后端接口，绝不上传个人数据。

---

## 技术栈与架构

- **框架与构建**：Vite 6 + React 19 + TypeScript（严格模式）
- **图形与导出**：纯 SVG 手绘交互图表与角色插画 + HTML5 Canvas 2x 高清 PNG 导出
- **自动部署**：GitHub Actions 自动构建并发布至 GitHub Pages

```text
capital-explorable/
├── .github/workflows/
│   └── deploy.yml                # GitHub Pages 自动构建与部署工作流
├── docs/
│   └── storyboard.md             # 5 幕交互脚本与分镜设计稿
├── src/
│   ├── components/
│   │   ├── Act1SeedIntro.tsx     # 第 1 幕：现金变资本树 & 破冰投票
│   │   ├── Act2UnitBias.tsx      # 第 2 幕：单价错觉控制变量 & 72 法则
│   │   ├── Act3SurvivalSim.tsx   # 第 3 幕：10 年存活模拟、130% 强平与心态按钮
│   │   ├── Act4TuitionSim.tsx    # 第 4 幕：试错仓位、复盘开关与 20 年复利赛跑
│   │   └── Act5CapitalCard.tsx   # 第 5 幕：安全垫体检 & PNG 纪念卡导出
│   ├── data/
│   │   └── markets.ts            # 3 套平行宇宙市场剧本与衰退个股数据
│   ├── styles/
│   │   └── theme.css             # 暖纸手绘风设计系统与动效
│   ├── utils/
│   │   └── sound.ts              # 纯前端 Web Audio API 程序化音效引擎
│   ├── App.tsx                   # 顶部进度导航、静音开关与 5 幕串联
│   └── main.tsx                  # 应用入口
├── index.html
├── package.json
└── vite.config.ts                # base: './' 适配任意子路径部署
```

---

## 本地运行与部署

```bash
# 1. 克隆仓库
git clone https://github.com/lixue-lucky/capital-explorable.git
cd capital-explorable

# 2. 安装依赖
npm install

# 3. 本地开发预览
npm run dev

# 4. 生产构建（输出至 dist/）
npm run build
```

> **自动部署说明**：本仓库已配置 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)。Fork 后在仓库 **Settings → Pages → Source** 中选择 **GitHub Actions**，每次推送到 `main` 分支即可自动上线。

---

## 作者与致谢

- **作者**：GitHub [@lixue-lucky](https://github.com/lixue-lucky) · 微信公众号：**李雪的成长笔记**
- **灵感致谢**：[Explorable Explanations](https://explorabl.es/) 社区、[Nicky Case](https://github.com/ncase)，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发

> **免责声明**：本项目所有模拟曲线、比例与案例仅用于交互式科普与数学/风控机制演示，不构成任何具体投资建议。市场有风险，决策需结合自身实际情况独立判断。
