import { Project } from 'ts-morph';
import path from 'path';

export interface CodeSummary {
  fileName: string;
  components: string[];
  exports: string[];
}

/**
 * 扫描指定目录下的 TSX 文件并提取代码摘要（组件和导出）
 * @param projectPath 项目根目录路径
 */
export function analyzeCodebase(projectPath: string): CodeSummary[] {
  const project = new Project();
  // 注意：在实际运行中，我们需要确保路径解析正确
  const searchPath = path.join(projectPath, 'src/**/*.tsx').replace(/\\/g, '/');
  
  project.addSourceFilesAtPaths(searchPath);

  return project.getSourceFiles().map(sourceFile => {
    const exportedDeclarations = sourceFile.getExportedDeclarations();
    const exports = Array.from(exportedDeclarations.keys());
    
    // 启发式：如果导出的标识符首字母大写，则认为是 React 组件
    const components = exports.filter(name => /^[A-Z]/.test(name));

    return {
      fileName: sourceFile.getBaseName(),
      components,
      exports,
    };
  });
}
