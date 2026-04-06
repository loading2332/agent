import { create } from 'zustand';

/**
 * 任务对象定义
 */
export interface AgentTask {
  id: string;
  title: string;
  action: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

/**
 * 日志对象定义
 */
export interface AgentLog {
  id: string;
  timestamp: string;
  type: 'thinking' | 'action' | 'observation';
  content: string;
}

interface AgentStore {
  // 任务状态
  tasks: AgentTask[];
  setTasks: (tasks: Omit<AgentTask, 'status'>[]) => void;
  updateTaskStatus: (id: string, status: AgentTask['status']) => void;

  // 日志状态
  logs: AgentLog[];
  addLog: (log: Omit<AgentLog, 'id' | 'timestamp'>) => void;

  // 文件树状态
  fileTree: any[];
  setFileTree: (tree: any[]) => void;
}

export const useAgentStore = create<AgentStore>((set) => ({
  tasks: [],
  setTasks: (tasks) => set({ 
    tasks: tasks.map(t => ({ ...t, status: 'pending' })) 
  }),
  updateTaskStatus: (id, status) => set((state) => ({
    tasks: state.tasks.map(t => t.id === id ? { ...t, status } : t)
  })),

  logs: [],
  addLog: (log) => set((state) => ({
    logs: [
      ...state.logs, 
      { 
        ...log, 
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toLocaleTimeString() 
      }
    ]
  })),

  fileTree: [],
  setFileTree: (fileTree) => set({ fileTree }),
}));
