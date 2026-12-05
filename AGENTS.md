# AI 协作与测试执行硬纪律（AGENTS.md）

本仓库为《你到底有没有资本》（`capital-explorable` v3.0 纯原著极简升级版，分支 `feat/v3-evolution`）。任何 AI Agent 在本目录协作时，必须无条件遵守以下纪律：

## 1. 测试快慢物理隔离铁律（严禁擅自自动跑 E2E）

- **L1 · 常驻秒级 TDD 层（`npm test` → `vitest run`）**
  - 仅扫描 `src/**/*.test.ts`（纯函数原著模型 `src/engine/capitalModel.ts` 与跨幕直觉记忆 `src/state/intuitionQuiz.ts`）。
  - 耗时 `< 0.3s`，修改模型或状态逻辑后**必须运行并保持 100% 绿灯**。
- **L2 · 浏览器端到端验收层（`npm run test:e2e` → `playwright test`）**
  - **严格按需执行（On-Demand ONLY）**！
  - **硬性禁令**：未经用户在当前对话中**明确点名要求运行 E2E**，**严禁**在常规编码、样式微调、文案修改或构建自检中自动执行 `npm run test:e2e` 或 `npx playwright test`。
  - 严禁将 `test:e2e` 混入 `npm test`、`npm run build` 或 Git Hooks。

## 2. v3.0 纯原著 ×《信任的进化》核心红线

1. **100% 忠于原著边界**：紧扣《你到底有没有资本》的「有效资本三要素（金额 × 时限 × 智慧）+ 三步突破（看盈亏比例、判无期徒刑、绝不借钱投资）+ 思考与行动清单」，零超纲复杂金融术语。
2. **继承既有设计规范**：严格遵守 [DESIGN_SPEC.md](./DESIGN_SPEC.md) 的暖纸色板、小圆豆人家族、纯 Web Audio 温暖音效、防剧透门禁、每排 `.action-row` 最多 1 个高饱和实心主按钮、微信 `1840×2080` 2x HiDPI 契约卡与署名规范。
3. **跨幕记忆心流**：第 1 幕 3 道直觉盲测选择通过 `SessionProvider` 持久化，在第 2、3、6 幕精准点名呼应，切幕回看零失忆。
