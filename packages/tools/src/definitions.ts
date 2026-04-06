import { z } from 'zod';

/**
 * 读取文件的参数校验 Schema
 * Agent 使用该 Schema 来确定如何调用 readFile 工具
 */
export const ReadFileSchema = z.object({
  path: z.string().describe('相对于项目根目录的文件路径，例如："src/app/page.tsx"'),
});

/**
 * 列出目录内容的参数校验 Schema
 * Agent 使用该 Schema 来确定如何调用 listDir 工具
 */
export const ListDirSchema = z.object({
  path: z.string().default('.').describe('相对于项目根目录的目录路径，默认为当前根目录 "."'),
});

// 类型导出，方便在后端逻辑中使用
export type ReadFileArgs = z.infer<typeof ReadFileSchema>;
export type ListDirArgs = z.infer<typeof ListDirSchema>;
