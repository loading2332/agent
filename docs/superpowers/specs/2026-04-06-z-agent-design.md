# z-Agent 设计文档 (Design Specification)

**日期**: 2026-04-06
**状态**: 草案 (待评审)
**目标**: 在 2 周内搭建一个名为 `z-Agent` 的原型，用于理解 Agent 工程落地，核心侧重于学习 Agent Loop、工具权限控制和 Plan/Build 架构。

## 1. 系统架构 (System Architecture)

采用 **Server-First** 架构，利用 Next.js Route Handlers 运行 Agent 逻辑，通过 Vercel AI SDK 的流式传输与前端联动。

### 1.1 核心组件
- **Agent Engine (lib/agent/engine.ts)**: 封装 `streamText`，管理“思考-行动-观察”循环。
- **Tool Registry (lib/tools/)**: 统一管理工具定义（Zod Schema）与执行逻辑，包含安全拦截器。
- **Task Manager (lib/agent/state.ts)**: 维护任务清单状态机（Pending, Running, Completed, Failed）。
- **Code Analyzer (lib/agent/code-analyzer.ts)**: 基于 `ts-morph` 的轻量级 AST 分析器。

### 1.2 数据流图
1. **Build 模式**: 用户输入 -> `generateObject` -> 生成 `Task[]` 数组 -> 更新 Planner UI。
2. **Plan 模式**: 用户点击“执行” -> `streamText` 发起 Task 指令 -> 工具调用 -> 权限拦截 (若需要) -> 执行结果 -> 更新 Workspace/Console UI。

## 2. 模式定义 (Modes)

### 2.1 Code 模式
- **目标**: 自动化代码扫描与修改。
- **工具集**: `readFile`, `writeFile` (Dangerous), `searchFiles`, `listDirectory`, `analyzeAST`。
- **亮点**: 具备文件系统读写能力，执行前需用户授权。

### 2.2 Skill 模式 (论文助手)
- **目标**: 模拟特定的业务 SOP（文献检索与总结）。
- **工具集**: `searchLiterature` (Mock), `summarizeContent`, `exportText`。
- **限制**: 禁用代码修改类工具，确保业务安全。

## 3. UI 布局 (The OpenCode UI)

采用三栏式布局：
1. **左侧 (Workspace)**: 实时文件树，支持动作后自动刷新。
2. **中间 (Console)**: Agent 思考流展示区，包含工具调用卡片和权限拦截弹窗。
3. **右侧 (Planner)**: 步进式任务清单，支持手动触发单个任务执行。

## 4. 关键技术选型
- **框架**: Next.js (App Router), Vercel AI SDK.
- **状态管理**: Zustand (用于跨板块组件联动)。
- **校验/Schema**: Zod (详尽注释，指导 LLM 调用)。
- **代码分析**: ts-morph (提取组件名、Props 和导出)。
- **安全性**: 步进执行 (Stepper) + 危险操作拦截器。

## 5. Harness 评估预留
- **日志记录**: 每一个 Agent Loop 的 Reasoning 路径、工具参数、执行结果均以 JSON 格式持久化至 `logs/` 目录。
- **Mock 系统**: 预留 `harness/mocks/` 用于在不消耗 Token 的情况下测试 UI 板块的渲染逻辑。

---

## 6. 路线图 (Milestones)

### Week 1: 核心 Loop + Build 基础
- [ ] 环境搭建 (Next.js + AI SDK)
- [ ] 实现文件扫描与 AST 基础分析
- [ ] 实现 Build 模式：需求 -> JSON 任务列表
- [ ] 实现基础 Tool 集与 Console 实时流展示

### Week 2: Plan 模式 + 权限控制
- [ ] 实现步进式执行逻辑 (Stepper Engine)
- [ ] 实现 Tool 危险等级拦截器
- [ ] 完成“修改 Button 样式”的 E2E 闭环验证
- [ ] 集成日志持久化功能 (Harness 基础)
