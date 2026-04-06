# z-Agent Week 1 实施计划: 核心 Loop + Build 基础

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭建 z-Agent 核心骨架，实现从用户需求到结构化任务清单的 "Build" 过程，并能通过 UI 实时展示代码扫描结果。

**Architecture:** 采用 Next.js App Router + Vercel AI SDK。后端通过 `generateObject` 实现任务拆解，通过 `list_directory` 和 `ts-morph` 提供代码上下文。

**Tech Stack:** Next.js, Vercel AI SDK, Zod, ts-morph, Tailwind CSS, Zustand.

---

### Task 1: 项目初始化与环境配置

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.mjs`
- Create: `.env.local`

- [ ] **Step 1: 初始化 Next.js 项目并安装依赖**

Run: `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`
Expected: 项目初始化成功。

- [ ] **Step 2: 安装 Vercel AI SDK 及相关依赖**

Run: `npm install ai @ai-sdk/openai zod ts-morph lucide-react zustand`
Expected: 依赖安装完成。

- [ ] **Step 3: 配置 API Key**

```bash
echo "OPENAI_API_KEY=your_key_here" >> .env.local
```
Expected: .env.local 文件创建成功。

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "chore: initial project setup with ai-sdk and dependencies"
```

---

### Task 2: 实现基础文件扫描与 AST 分析器

**Files:**
- Create: `src/lib/agent/code-analyzer.ts`
- Test: `src/lib/agent/__tests__/code-analyzer.test.ts`

- [ ] **Step 1: 编写 AST 分析器逻辑**

```typescript
// src/lib/agent/code-analyzer.ts
import { Project } from 'ts-morph';
import path from 'path';

export interface CodeSummary {
  fileName: string;
  components: string[];
  exports: string[];
}

export function analyzeCodebase(projectPath: string): CodeSummary[] {
  const project = new Project();
  project.addSourceFilesAtPaths(path.join(projectPath, 'src/**/*.tsx'));

  return project.getSourceFiles().map(sourceFile => {
    const exportedDeclarations = sourceFile.getExportedDeclarations();
    const exports = Array.from(exportedDeclarations.keys());
    const components = exports.filter(name => /^[A-Z]/.test(name));

    return {
      fileName: sourceFile.getBaseName(),
      components,
      exports,
    };
  });
}
```

- [ ] **Step 2: 编写测试并验证**

```typescript
// src/lib/agent/__tests__/code-analyzer.test.ts
import { analyzeCodebase } from '../code-analyzer';
import path from 'path';

describe('Code Analyzer', () => {
  it('should identify components in a directory', () => {
    const summary = analyzeCodebase(process.cwd());
    expect(Array.isArray(summary)).toBe(true);
  });
});
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/agent/code-analyzer.ts
git commit -m "feat: add basic AST code analyzer using ts-morph"
```

---

### Task 3: 定义工具集 (Tool Registry)

**Files:**
- Create: `src/lib/tools/definitions.ts`
- Create: `src/lib/tools/fs-tools.ts`

- [ ] **Step 1: 定义 Zod Schema 工具集**

```typescript
// src/lib/tools/definitions.ts
import { z } from 'zod';

export const ReadFileSchema = z.object({
  path: z.string().describe('文件路径'),
});

export const ListDirSchema = z.object({
  path: z.string().default('.').describe('目录路径'),
});
```

- [ ] **Step 2: 实现基础工具逻辑**

```typescript
// src/lib/tools/fs-tools.ts
import fs from 'fs/promises';
import path from 'path';

export const fsTools = {
  readFile: async ({ path: filePath }: { path: string }) => {
    const fullPath = path.resolve(process.cwd(), filePath);
    return await fs.readFile(fullPath, 'utf-8');
  },
  listDir: async ({ path: dirPath }: { path: string }) => {
    const fullPath = path.resolve(process.cwd(), dirPath);
    const files = await fs.readdir(fullPath);
    return files;
  }
};
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/tools/
git commit -m "feat: define basic fs tools with zod schemas"
```

---

### Task 4: 实现 Build 模式 API

**Files:**
- Create: `src/app/api/build/route.ts`

- [ ] **Step 1: 编写任务拆解 API**

```typescript
// src/app/api/build/route.ts
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';

export async function POST(req: Request) {
  const { prompt } = await req.json();

  const result = await generateObject({
    model: openai('gpt-4o'),
    schema: z.object({
      tasks: z.array(z.object({
        id: z.string(),
        title: z.string(),
        action: z.string(),
        description: z.string(),
      })),
    }),
    prompt: `你是一个架构师，将需求拆解为任务清单：${prompt}`,
  });

  return Response.json(result.object);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/api/build/route.ts
git commit -m "feat: add build mode API for task decomposition"
```

---

### Task 5: 搭建 OpenCode 基础 UI (Workspace + Console)

**Files:**
- Create: `src/lib/store/use-agent-store.ts`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: 创建 Zustand 状态管理**

```typescript
// src/lib/store/use-agent-store.ts
import { create } from 'zustand';

interface AgentState {
  tasks: any[];
  setTasks: (tasks: any[]) => void;
}

export const useAgentStore = create<AgentState>((set) => ({
  tasks: [],
  setTasks: (tasks) => set({ tasks }),
}));
```

- [ ] **Step 2: 实现三栏式基础布局**

```tsx
// src/app/page.tsx
export default function OpenCodePage() {
  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100">
      <div className="w-64 border-r border-zinc-800 p-4">Workspace</div>
      <div className="flex-1 flex flex-col">
        <div className="flex-1 p-4 overflow-y-auto">Console</div>
        <div className="h-16 border-t border-zinc-800 p-4">Input</div>
      </div>
      <div className="w-80 border-l border-zinc-800 p-4">Planner</div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/store/ src/app/page.tsx
git commit -m "feat: basic three-column layout and state management"
```
