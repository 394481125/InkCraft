import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Preview } from './components/Preview';
import { useHistory } from './hooks/useHistory';
import { DEFAULT_CONFIG, HandwritingConfig } from './types';
import { exportDocument } from './utils/export';

export default function App() {
  const { current: config, set: setConfig, undo, redo, canUndo, canRedo } = useHistory<HandwritingConfig>(DEFAULT_CONFIG);
  
  // Seed is separate from history so we don't spam history when only clicking "regenerate"
  const [seed, setSeed] = useState(Math.random() * 1000000);

  const handleConfigChange = (updates: Partial<HandwritingConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const handleRegenerate = () => {
    setSeed(Math.random() * 1000000);
  };

  const doExport = (format: 'png' | 'pdf' | 'jpg' | 'png-transparent') => {
    exportDocument(config, format, seed);
  };

  return (
    <div className="w-screen h-screen bg-zinc-50 flex flex-col font-sans text-zinc-900 overflow-hidden select-none">
      <header className="h-14 bg-white border-b border-zinc-200 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-white font-bold text-lg">墨</div>
          <span className="text-lg font-semibold tracking-tight">墨迹书写 • InkCraft WebUI</span>
          <div className="ml-4 px-2 py-1 bg-zinc-100 text-[10px] font-bold text-zinc-500 rounded uppercase tracking-wider">Local Processing Only</div>
        </div>
      </header>

      <main className="flex-1 flex gap-4 p-4 overflow-hidden">
        <Sidebar 
          config={config} 
          onChange={handleConfigChange}
          onUndo={undo}
          onRedo={redo}
          canUndo={canUndo}
          canRedo={canRedo}
          onRegenerate={handleRegenerate}
          onExportPNG={() => doExport('jpg')}
          onExportPDF={() => doExport('pdf')}
          onExportTransparentPNG={() => doExport('png-transparent')}
        />
        <Preview config={config} seed={seed} />
      </main>

      <footer className="h-8 bg-zinc-100 border-t border-zinc-200 px-6 flex items-center justify-between text-[10px] text-zinc-500 shrink-0">
        <div className="flex items-center gap-6">
          <span>GPU Acceleration: Active</span>
          <span>Format: {config.paperSize}</span>
        </div>
        <div className="flex items-center gap-4">
          <span>V1.4.2 stable</span>
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
        </div>
      </footer>
    </div>
  );
}
