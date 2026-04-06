'use client';

import React, { useState } from 'react';
import { useAgentStore } from '@/lib/store/use-agent-store';

export default function ZAgentPage() {
  const { tasks, logs, setTasks, addLog } = useAgentStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userQuery = input;
    setInput('');
    setIsLoading(true);

    // 1. 在 Console 添加日志
    addLog({
      type: 'thinking',
      content: `用户需求: "${userQuery}"。正在调动架构师大脑生成任务计划...`
    });

    try {
      // 2. 调用 Build API
      const response = await fetch('/api/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userQuery }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Build failed');
      }

      const data = await response.json();

      // 3. 更新任务清单
      setTasks(data.tasks);
      
      // 4. 反馈成功日志
      addLog({
        type: 'observation',
        content: `计划生成成功！共 ${data.tasks.length} 个任务。摘要: ${data.summary}`
      });
    } catch (error: any) {
      addLog({
        type: 'observation',
        content: `生成失败: ${error.message}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-blue-500/30">
      {/* 板块 1: Workspace (文件树) */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-900/50 p-4 flex flex-col">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-4 px-2">Workspace</h2>
        <div className="flex-1 overflow-y-auto">
          <div className="text-sm text-zinc-400 space-y-1">
             <div className="flex items-center gap-2 py-1 px-2 hover:bg-zinc-800 rounded cursor-pointer transition-colors group">
               <span className="text-zinc-600 group-hover:text-zinc-400 transition-colors">📁</span> 
               <span className="font-medium">src</span>
             </div>
             <div className="ml-4 border-l border-zinc-800 pl-4 space-y-1">
               <div className="flex items-center gap-2 py-1 px-2 hover:bg-zinc-800 rounded cursor-pointer transition-colors group">
                 <span className="text-zinc-600 group-hover:text-zinc-400">📁</span> 
                 <span>app</span>
               </div>
               <div className="flex items-center gap-2 py-1 px-2 hover:bg-zinc-800 rounded cursor-pointer transition-colors group">
                 <span className="text-zinc-600 group-hover:text-zinc-400">📁</span> 
                 <span>lib</span>
               </div>
             </div>
          </div>
        </div>
      </aside>

      {/* 板块 2: Console (核心终端) */}
      <main className="flex-1 flex flex-col min-w-0 bg-zinc-950">
        <header className="h-12 border-b border-zinc-800 flex items-center px-6 justify-between bg-zinc-900/20 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full transition-all duration-500 ${isLoading ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]'}`} />
            <span className="text-sm font-semibold tracking-tight text-zinc-200">z-Agent Engine</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-[10px] font-mono text-zinc-500 bg-zinc-800/50 px-2 py-0.5 rounded border border-zinc-700/50">
              MiniMax-M2.5
            </div>
            <div className="text-[10px] font-mono text-zinc-500">
              Uptime: 100%
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-6 scroll-smooth">
          {logs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-zinc-600 space-y-6 animate-in fade-in zoom-in-95 duration-1000">
              <div className="relative">
                <span className="text-6xl italic text-zinc-900 font-black tracking-tighter select-none">z-Agent</span>
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent pointer-events-none" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <p className="text-sm font-light tracking-wide text-zinc-500">System Ready.</p>
                <div className="flex gap-2">
                  <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-500">Code Mode</span>
                  <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-500">Skill Mode</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto w-full space-y-4">
              {logs.map(log => (
                <div key={log.id} className="group text-sm border-l-2 border-zinc-800 pl-6 py-2 hover:border-zinc-600 transition-colors animate-in fade-in slide-in-from-left-4 duration-500">
                   <div className="flex items-center gap-2 mb-1">
                     <span className="text-zinc-600 text-[10px] font-mono opacity-50 group-hover:opacity-100 transition-opacity">[{log.timestamp}]</span>
                     <span className={`text-[9px] uppercase font-bold tracking-widest px-1.5 rounded-sm ${
                       log.type === 'thinking' ? 'bg-blue-900/30 text-blue-400' : 
                       log.type === 'action' ? 'bg-amber-900/30 text-amber-400' : 
                       'bg-zinc-800 text-zinc-400'
                     }`}>
                       {log.type}
                     </span>
                   </div>
                   <div className={`leading-relaxed ${
                     log.type === 'thinking' ? 'text-blue-200/80 italic font-light' : 
                     log.type === 'action' ? 'text-zinc-100 font-medium' : 
                     'text-zinc-400'
                   }`}>
                     {log.content}
                   </div>
                </div>
              ))}
              <div id="logs-end" />
            </div>
          )}
        </div>

        {/* 输入框区域 */}
        <div className="p-6 bg-zinc-900/30 backdrop-blur-md border-t border-zinc-800/50">
          <div className="max-w-3xl mx-auto relative group">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isLoading}
              placeholder={isLoading ? "Architect is calculating dependencies..." : "Explain what you want to build..."} 
              className="w-full bg-zinc-900/80 border border-zinc-700/50 rounded-xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all pr-14 disabled:opacity-50 placeholder:text-zinc-600 shadow-xl"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2.5 top-2.5 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 active:scale-95 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:scale-100 transition-all shadow-lg shadow-blue-900/20"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              )}
            </button>
          </div>
          <p className="text-[10px] text-center text-zinc-600 mt-3 font-medium uppercase tracking-tighter opacity-50">
            Press Enter to initialize build plan
          </p>
        </div>
      </main>

      {/* 板块 3: Planner (任务清单) */}
      <aside className="w-80 border-l border-zinc-800 bg-zinc-900/50 p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500">Build Plan</h2>
          {tasks.length > 0 && (
            <span className="text-[10px] font-mono text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded">
              {tasks.filter(t => t.status === 'completed').length}/{tasks.length}
            </span>
          )}
        </div>
        
        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className="text-xs text-zinc-600 text-center py-12 italic border border-dashed border-zinc-800 rounded-xl bg-zinc-900/20 px-4">
              Awaiting requirement analysis...
            </div>
          ) : (
            tasks.map((task, idx) => (
              <div key={task.id} className={`group relative p-4 border rounded-xl transition-all duration-500 animate-in slide-in-from-right-4 fade-in ${
                task.status === 'running' ? 'border-blue-500/50 bg-blue-500/5 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : 
                task.status === 'completed' ? 'border-zinc-800 bg-zinc-900/30' :
                'border-zinc-800 bg-zinc-900'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-zinc-700 group-hover:text-zinc-500 transition-colors uppercase">Step {idx + 1}</span>
                    {task.status === 'running' && <div className="w-1 h-1 rounded-full bg-blue-500 animate-ping" />}
                  </div>
                  <div className={`text-[9px] uppercase px-2 py-0.5 rounded-full font-bold tracking-wider ${
                    task.status === 'completed' ? 'bg-green-500/10 text-green-500' :
                    task.status === 'running' ? 'bg-blue-500/10 text-blue-500' :
                    'bg-zinc-800 text-zinc-500'
                  }`}>
                    {task.status}
                  </div>
                </div>
                <div className={`text-sm font-semibold mb-2 transition-colors ${task.status === 'completed' ? 'text-zinc-500 line-through decoration-zinc-700' : 'text-zinc-200'}`}>
                  {task.title}
                </div>
                <div className="text-[11px] text-zinc-500 leading-relaxed font-light">
                  {task.description}
                </div>
                
                {/* 悬浮装饰 */}
                {task.status === 'pending' && (
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1 hover:text-blue-400 text-zinc-600">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
