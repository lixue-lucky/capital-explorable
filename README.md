# 你到底有没有资本：一个关于本金、时间与认知的交互实验

> 一堆砖头摆在空地上不叫房子，一堆钱躺在账户里也不叫资本。用 5 分钟亲手玩完这 6 幕小实验，看清普通人手里的钱是怎么一步步进化成“有效资本”的。

[![在线试玩](https://img.shields.io/badge/在线试玩-立即体验-2E8B57?style=for-the-badge)](https://lixue-lucky.github.io/capital-explorable/)
[![版本](https://img.shields.io/badge/Version-v2.1_精粹剧场版-E09124?style=for-the-badge)](https://github.com/lixue-lucky/capital-explorable)
[![技术栈](https://img.shields.io/badge/Vite_+_React_+_TS-3B6FA0?style=for-the-badge)](#技术栈与架构)

👉 **在线体验地址**：[https://lixue-lucky.github.io/capital-explorable/](https://lixue-lucky.github.io/capital-explorable/)（支持手机微信与电脑浏览器直接打开）

### 界面预览

| 开场 · 暖纸手绘小圆豆人家族 | 第 5 幕 · 4 位选手 10 年实战长跑 |
| :---: | :---: |
| [![开场预览](./docs/preview-opening.png)](https://lixue-lucky.github.io/capital-explorable/) | [![实战长跑预览](./docs/preview-race.png)](https://lixue-lucky.github.io/capital-explorable/?scene=4) |

---

## 为什么做这个项目？

读理财科普文章或听音频时，“看盈亏比例”“给投资款判无期徒刑”“别借钱投资”听起来像大道理，听完点点头，转头就忘。

受 [Explorable Explanations（可探索式解释）](https://explorabl.es/) 与 [Nicky Case](https://github.com/ncase) 的互动科普精神，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发，我做了这个 **一屏一幕的全屏互动小剧场**——去繁就简，紧扣“有效资本三要素 + 三步循环突破”，让你亲手试错、亲眼对比，在 5 分钟里完成一次扎实的观念打磨。

---

## 6 幕精粹剧场一览

| 幕次 | 场景 | 核心玩法 |
| :--- | :--- | :--- |
| **第 1 幕** | **开场** | 4 位统一极简小圆豆人角色（⏰倒计时先生、🕶️钢丝赌神、🌿追涨杀跌小韭、🍵喝茶慢先生），戳谁谁就跳起来说话 |
| **第 2 幕** | **三要素** | 亲手拨动「金额 × 时限 × 智慧」三块基石，直观看到为什么就算给你 10 个亿，缺了后两条依然只是一堆松散砖头 |
| **第 3 幕** | **盈亏比例** | 突破一：「1 万赚 50% vs 10 万赚 15%」资金效率对战 + 复古吐币机破除“爱买便宜垃圾股”的绝对值错觉 |
| **第 4 幕** | **无期徒刑** | 突破二：亲历同一场 -35% 暴跌，对比 **「被迫只能放 2 年」** 与 **「判了无期徒刑但主动第 2 年卖」** 两种截然不同的大脑工作方式（含抖动红色卖出诱惑） |
| **第 5 幕** | **智慧与借钱** | 突破三：4 位角色清爽 10 年实战长跑 + **三连红灯秒杀「借钱投资」**（金额是负数 / 时限必不够 / 思考未就位） |
| **第 6 幕** | **行动单** | 测测「如果 5,000 元就能开始，你已经错过了几年？」+ 设定第一笔长期闲钱 + 拉一张《绝对不能做 / 从此必须做》严肃清单并导出 PNG 纪念卡 |

---

## 特色与设计细节

- **一屏一幕极简剧场**：暖纸手绘风，中央大舞台 + 精炼字幕 + 底部章节圆点与绘本页码，无冗余表单与杂音。
- **统一小圆豆人家族**：全员共享萌系小圆人基础体型，靠双铃闹钟、墨镜铁球、头顶三片嫩绿韭菜叶、圆眼镜热茶与防风小伞一眼区分性格。
- **纯前端温润 Web Audio 音效**：零外部音频文件，低通滤波合成马林巴/风铃质感点击、投币、拉杆、断弦与翻页声（右上角极简手绘矢量开关一键静音）。
- **100% 浏览器本地计算**：行动单自测与 PNG 导出全程在本地完成，不上传任何个人数据。

---

## 技术栈与架构

- **框架与构建**：Vite 6 + React 19 + TypeScript
- **图形与导出**：定制手绘动态 SVG + HTML5 Canvas 高清 PNG 导出
- **自动部署**：GitHub Actions 自动构建并发布至 GitHub Pages

```text
capital-explorable/
├── .github/workflows/deploy.yml      # GitHub Pages 自动部署工作流
├── docs/storyboard.md                # 设计与分镜记录
└── src/
    ├── components/
    │   ├── Characters.tsx            # 5 位统一极简小圆豆人 SVG 库
    │   └── CoinBurst.tsx             # 抛物线金币飞舞粒子
    ├── data/markets.ts               # 市场波动曲线数据
    ├── scenes/
    │   ├── Scene0Opening.tsx         # 第 1 幕：开场
    │   ├── Scene1ThreeElements.tsx   # 第 2 幕：有效资本三要素
    │   ├── Scene2RatioBreakthrough.tsx # 第 3 幕：突破一（盈亏比例与单价错觉）
    │   ├── Scene3LifeSentence.tsx    # 第 4 幕：突破二（无期徒刑与大脑工作方式）
    │   ├── Scene4WisdomAndDebt.tsx   # 第 5 幕：突破三（实战长跑 & 借钱三连红灯）
    │   └── Scene5ActionList.tsx      # 第 6 幕：思考与行动单 + PNG 卡片
    ├── styles/theme.css              # 全屏剧场暖纸手绘样式与动效
    ├── utils/sound.ts                # Web Audio API 温润音效引擎
    ├── App.tsx                       # 全屏剧场主控与章节导航
    └── main.tsx
```

---

## 本地运行与部署

```bash
git clone https://github.com/lixue-lucky/capital-explorable.git
cd capital-explorable
npm install
npm run dev      # 本地预览
npm run build    # 构建 dist/
```

---

## 作者与致谢

- **作者**：GitHub [@lixue-lucky](https://github.com/lixue-lucky) · 微信公众号：**李雪的成长笔记**
- **灵感致谢**：[Explorable Explanations](https://explorabl.es/) 社区、[Nicky Case](https://github.com/ncase)，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发

> **免责声明**：本项目所有模拟与案例仅用于观念与数学机制科普演示，不构成任何具体投资建议。市场有风险，决策需结合自身实际情况独立判断。
