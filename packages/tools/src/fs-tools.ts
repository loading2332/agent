import fs from 'fs/promises';
import path from 'path';
import { ReadFileArgs, ListDirArgs } from './definitions';

/**
 * 基础文件系统工具集实现
 */
export const fsTools = {
  /**
   * 读取本地文件内容
   */
  readFile: async ({ path: filePath }: ReadFileArgs) => {
    const fullPath = path.resolve(process.cwd(), filePath);
    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      return { success: true, content };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  /**
   * 列出指定目录下的所有文件和文件夹
   */
  listDir: async ({ path: dirPath }: ListDirArgs) => {
    const fullPath = path.resolve(process.cwd(), dirPath);
    try {
      const files = await fs.readdir(fullPath);
      return { success: true, files };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
};
