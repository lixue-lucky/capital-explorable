# 钱 ≠ 资本：一个关于本金、时间与认知的交互实验

> 不说教，也不画饼。用 5 分钟亲手上台玩几局——拉吐币机、扛暴风雨、看 4 位性格迥异的角色同台跑一场 10 年风暴锦标赛。

[![在线试玩](https://img.shields.io/badge/在线试玩-立即体验-2E8B57?style=for-the-badge)](https://lixue-lucky.github.io/capital-explorable/)
[![版本](https://img.shields.io/badge/Version-v2.0_剧场版-E09124?style=for-the-badge)](https://github.com/lixue-lucky/capital-explorable)
[![技术栈](https://img.shields.io/badge/Vite_+_React_+_TS-3B6FA0?style=for-the-badge)](#技术栈与架构)

👉 **在线体验地址**：[https://lixue-lucky.github.io/capital-explorable/](https://lixue-lucky.github.io/capital-explorable/)（支持手机微信与电脑浏览器直接打开）

---

## 为什么做这个项目？

读理财科普文章或听音频时，“看相对收益”“拿闲钱长期投资”“别加杠杆”听起来像大道理，听完点点头，转头就忘。

受 [Explorable Explanations（可探索式解释）](https://explorabl.es/) 与 [Nicky Case](https://github.com/ncase) 的互动科普精神，以及李笑来《通往财富自由之路》中《你到底有没有资本》的内容启发，我做了这个 **一屏一幕的全屏互动小剧场**——不提前剧透道理，让你亲手拉拉杆、扛暴跌、调赛场规则，在几分钟的游玩里形成长久的直觉记忆。

---

## 7 幕剧场体验一览

| 幕次 | 场景 | 核心玩法 |
| :--- | :--- | :--- |
| **第 0 幕** | **互动开场** | 4 位统一极简小圆人角色（⏰倒计时先生、🕶️钢丝赌神、🌿追高小韭、🍵喝茶慢先生），戳谁谁就跳起来说话 |
| **第 1 幕** | **神秘吐币机** | 不提前剧透！亲手往「¥2/股 · 2,500 股」与「¥250/股 · 20 股」两台机器投币拉杆，看叮叮当当吐出的金币一模一样 |
| **第 2 幕** | **5 轮暴风雨闯关** | 第一人称上台经历 5 个关键年份：晴空小牛、-42% 特大股灾、首付到期催命、130% 钢丝绷断，以及暴跌时抖动的红色「扛不住了，我要卖出！」心态诱惑 |
| **第 3 幕** | **选手图鉴** | 像锦标赛赛前亮相一样，逐个认识 4 位不同资金性格的选手与行为铁律 |
| **第 4 幕** | **4 角色 10 年风暴锦标赛（高潮）** | 4 位角色同台赛跑！自由切换 **⛈️ 真实牛熊 / ☀️ 风和日丽 / 🥀 衰退烂土 / 🌫️ 失落十年** 四种规则沙盒，亲眼看杠杆何时夺冠、何时爆仓，以及烂土里连喝茶慢先生都会被拖垮的反转 |
| **第 5 幕** | **新手泥坑学费场** | 25 岁小袋子 vs 35 岁巨袋子同时踩进 -35% 新手泥坑 +「是否复盘建立纪律」反鸡汤反转开关 |
| **第 6 幕** | **带走你的种子** | 精简两道财务安全垫开关 + 6 个月应急安全线自动测算 + 一键导出高清暖纸手绘 PNG 纪念卡 |

---

## 特色与设计细节

- **一屏一幕剧场体验**：告别长网页滚动和密密麻麻表单，中央大舞台 + 极简 2 行字幕 + 底部章节圆点随时切换。
- **活起来的拟人角色与金币物理反馈**：5 位统一极简小圆人手绘角色（呼吸、眨眼、闹钟震动、韭菜叶随涨跌挺立/耷拉、慢先生撑伞喝茶、钢丝赌神爆仓眩晕）配合抛物线飞舞金币。
- **纯前端 Web Audio 拟物音效**：零外部音频资源，实时合成金属投币叮当、拉杆咔嗒、130% 钢丝绷断、暴风雨轰鸣与翻页声（右上角一键静音）。
- **100% 浏览器本地计算**：收尾测算与纪念卡导出全程在本地完成，不上传任何隐私数据。

---

## 技术栈与架构

- **框架与构建**：Vite 6 + React 19 + TypeScript
- **图形与导出**：纯手绘风格动态 SVG + HTML5 Canvas 高清 PNG 导出
- **自动部署**：GitHub Actions 自动构建并发布至 GitHub Pages

```text
capital-explorable/
├── .github/workflows/deploy.yml     # GitHub Pages 自动部署工作流
├── docs/storyboard.md               # 设计与分镜文档
└── src/
    ├── components/
    │   ├── Characters.tsx           # 5 位动态手绘角色 SVG 库
    │   └── CoinBurst.tsx            # 抛物线金币飞舞粒子
    ├── data/markets.ts              # 历史量级市场曲线与衰退标的
    ├── scenes/
    │   ├── Scene0Title.tsx          # 第 0 幕：互动封面
    │   ├── Scene1CoinMachines.tsx   # 第 1 幕：复古吐币机
    │   ├── Scene2TurnGame.tsx       # 第 2 幕：第一人称 5 轮暴风雨闯关
    │   ├── Scene3CastIntro.tsx      # 第 3 幕：4 位选手图鉴
    │   ├── Scene4Tournament.tsx     # 第 4 幕：4 角色 10 年风暴锦标赛
    │   ├── Scene5MudPit.tsx         # 第 5 幕：泥坑学费剧场
    │   └── Scene6Finale.tsx         # 第 6 幕：收尾测算与 PNG 纪念卡
    ├── styles/theme.css             # 全屏剧场暖纸手绘样式与动效
    ├── utils/sound.ts               # Web Audio API 拟物音效引擎
    ├── App.tsx                      # 全屏剧场主控与章节圆点条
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

> **免责声明**：本项目所有模拟曲线、比例与案例仅用于交互式科普与数学/风控机制演示，不构成任何具体投资建议。市场有风险，决策需结合自身实际情况独立判断。
