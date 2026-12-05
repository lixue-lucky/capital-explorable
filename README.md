# 你到底有没有资本：一个关于本金、时间与认知的交互实验

> 一堆砖头摆在空地上不叫房子，一堆钱躺在账户里也不叫资本。用 5 分钟亲手玩完这 6 幕小实验，看清普通人手里的钱是怎么一步步进化成“有效资本”的。

[![在线试玩](https://img.shields.io/badge/在线试玩-立即体验-2E8B57?style=for-the-badge)](https://lixue-lucky.github.io/capital-explorable/)
[![版本](https://img.shields.io/badge/Version-v3.0_心流剧场版-E09124?style=for-the-badge)](https://github.com/lixue-lucky/capital-explorable)
[![技术栈](https://img.shields.io/badge/Vite_+_React_+_TS-3B6FA0?style=for-the-badge)](#技术栈与架构)

👉 **在线体验地址**：[https://lixue-lucky.github.io/capital-explorable/](https://lixue-lucky.github.io/capital-explorable/)（支持手机微信与电脑浏览器直接打开）

### 界面预览

| 开场 · 暖纸手绘小圆豆人家族 | 第 4 幕 · 4 位选手 10 年实战长跑 |
| :---: | :---: |
| [![开场预览](./docs/preview-opening.png)](https://lixue-lucky.github.io/capital-explorable/) | [![实战长跑预览](./docs/preview-race.png)](https://lixue-lucky.github.io/capital-explorable/?scene=3) |

---

## 为什么做这个项目？

读理财科普文章或听音频时，“看盈亏比例”“给投资款判无期徒刑”“别借钱投资”听起来像大道理，听完点点头，转头就忘。

受 [Explorable Explanations（可探索式解释）](https://explorabl.es/) 与 [Nicky Case](https://github.com/ncase) 的互动科普精神，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发，我做了这个 **一屏一幕的全屏互动小剧场**——紧扣“有效资本三要素 + 三步突破”，让你先亲手体验、逐块点亮三块基石，在 5 分钟里完成一次扎实的观念打磨。

---

## 6 幕心流剧场一览（v3.0）

| 幕次 | 场景 | 核心玩法 |
| :--- | :--- | :--- |
| **第 1 幕** | **开场** | 4 位统一极简小圆豆人角色（⏰倒计时先生、🕶️借钱赌神、🌿追涨杀跌小韭、🍵喝茶慢先生），戳谁谁就跳起来说话（连点 5 次有彩蛋） |
| **第 2 幕** | **盈亏比例** | 突破一：「1 万赚 5,000 vs 10 万赚 15,000」本金拉齐反转 + 同步涨跌滑块戳破“爱买便宜垃圾股”的单价错觉，点亮第 1 块基石 |
| **第 3 幕** | **无期徒刑** | 突破二：亲历同一场 -35% 大跌，A/B 即时切换 **「只能放 2 年」** 与 **「判无期徒刑（含第 2 年主动结束刑期）」** 对比大脑状态与生活质量条，点亮第 2 块基石 |
| **第 4 幕** | **实战与借钱** | 突破三：4 位角色 10 年实战曲线（带半路下车者的**灰色踏空虚线**与 **`⏭ 跳到下一次大跌`** 单步解剖）+ 三锤砸锁秒杀「借钱投资」，点亮第 3 块基石 |
| **第 5 幕** | **搭成资本** | 三要素合龙小沙盘：从“给你 10 个亿但只能用 1 个月”出发，亲手拨动「金额 × 时限 × 智慧（含借钱全灭体验）」，把散砖头砌成有效资本小屋 |
| **第 6 幕** | **行动单** | 温和承接你前面的体验，两步清爽完成自测与《绝对不能做 / 从此必须做》清单（含 `¥0` 虚拟盘智慧起步联动）并本地导出 `1840×2080` 高清 PNG 契约卡 |

---

## 特色与设计细节

- **先体验、后合龙的连贯心流**：不再开场死背概念，而是每走过一次突破逐块点亮顶栏三基石，并在第 5 幕亲手合龙成屋；全局跨幕记忆，切幕回看不失忆。
- **暖纸手绘风 + 统一小圆豆人家族**：全员共享萌系小圆人基础骨架，零外部字体与图片依赖，国内手机与微信内置浏览器秒开。
- **纯前端温润 Web Audio 音效**：零外部音频文件，纯代码合成马林巴/气泡/木鼓/翻牌声（右上角极简矢量开关一键静音）。
- **100% 浏览器本地计算 & 微信友好**：行动单与 2x HiDPI PNG 契约卡完全在本地生成，微信内置浏览器自动渲染高清 `<img>` 引导长按保存。

---

## 技术栈与架构

- **框架与构建**：Vite 6 + React 19 + TypeScript
- **图形与导出**：定制手绘动态 SVG + HTML5 Canvas 2x HiDPI PNG 导出
- **测试体系**：`Vitest` 纯函数模型毫秒级 TDD + `@playwright/test` 按需端到端验收（375px 竖屏与微信 UA）
- **自动部署**：GitHub Actions 自动构建并发布至 GitHub Pages

```text
capital-explorable/
├── .github/workflows/deploy.yml          # GitHub Pages 自动部署工作流
├── DESIGN_SPEC.md                        # 互动科普作品复用设计规范
├── AGENTS.md                             # AI 协作与快慢分离测试纪律
├── e2e/v3-acceptance.spec.ts             # 按需 Playwright 端到端验收套件
└── src/
    ├── engine/
    │   ├── capitalModel.ts               # 纯函数原著模型（零 DOM/React 依赖）
    │   └── __tests__/capitalModel.test.ts
    ├── state/
    │   ├── intuitionQuiz.ts              # 游玩记忆承接与清单建议纯函数
    │   ├── sessionStore.tsx              # 跨幕持久化 SessionProvider
    │   └── __tests__/intuitionQuiz.test.ts
    ├── components/
    │   ├── Characters.tsx                # 5 位统一极简小圆豆人 SVG 库
    │   ├── CoinBurst.tsx                 # 抛物线金币飞舞粒子
    │   └── CornerstoneBar.tsx            # 顶栏渐进三基石进度条
    ├── scenes/
    │   ├── Act0BlindQuiz.tsx             # 第 1 幕：开场
    │   ├── Act1RatioLens.tsx             # 第 2 幕：突破一（盈亏比例与单价错觉）
    │   ├── Act2LifeSentence.tsx          # 第 3 幕：突破二（无期徒刑与大脑状态）
    │   ├── Act3NoDebtAndRace.tsx         # 第 4 幕：突破三（10 年长跑与借钱三连锁）
    │   ├── Act4ThreeElementsSandbox.tsx  # 第 5 幕：三要素搭成资本小屋
    │   └── Act5ContractFinale.tsx        # 第 6 幕：思考与行动单（两步清爽版）
    ├── styles/theme.css                  # 全屏剧场暖纸手绘样式与动效
    ├── utils/
    │   ├── sound.ts                      # Web Audio API 温润音效引擎
    │   └── exportCard.ts                 # 1840×2080 微信兼容契约卡导出器
    ├── App.tsx                           # 全屏剧场主控与章节导航
    └── main.tsx
```

---

## 本地运行与测试

```bash
git clone https://github.com/lixue-lucky/capital-explorable.git
cd capital-explorable
npm install
npm run dev       # 本地预览
npm test          # Vitest 纯函数单测（毫秒级）
npm run test:e2e  # Playwright 端到端验收（按需手动执行）
npm run build     # TypeScript 类型检查 + 生产构建 dist/
```

---

## 作者与致谢

- **作者**：GitHub [@lixue-lucky](https://github.com/lixue-lucky) · 微信公众号：**李雪的成长笔记**
- **灵感致谢**：[Explorable Explanations](https://explorabl.es/) 社区、[Nicky Case](https://github.com/ncase)，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发

> **免责声明**：本项目所有模拟与案例仅用于观念与数学机制科普演示，不构成任何具体投资建议。市场有风险，决策需结合自身实际情况独立判断。
