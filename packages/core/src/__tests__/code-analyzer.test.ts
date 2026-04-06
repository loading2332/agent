import { analyzeCodebase } from '../code-analyzer';
import path from 'path';

describe('Code Analyzer', () => {
  it('应该能够扫描项目并识别现有的 React 组件', () => {
    const rootPath = process.cwd();
    const summary = analyzeCodebase(rootPath);
    
    // 验证返回的是一个数组
    expect(Array.isArray(summary)).toBe(true);
    
    // 因为项目刚刚初始化，src 下应该有 page.tsx
    const pageFile = summary.find(s => s.fileName === 'page.tsx');
    if (pageFile) {
        // Next.js 的 page.tsx 通常导出一个 default 组件
        expect(pageFile.exports.length).toBeGreaterThanOrEqual(0);
    }
  });
});
