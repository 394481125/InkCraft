import React, { useRef } from 'react';
import { HandwritingConfig, PRESET_FONTS, PaperSize, BackgroundMode } from '../types';
import { Undo, Redo, RefreshCw, FileImage, FileText, Settings, Type, Layout, SlidersHorizontal, Image } from 'lucide-react';

interface SidebarProps {
  config: HandwritingConfig;
  onChange: (updates: Partial<HandwritingConfig>) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onRegenerate: () => void;
  onExportPNG: () => void;
  onExportPDF: () => void;
  onExportTransparentPNG: () => void;
}

export function Sidebar({ config, onChange, onUndo, onRedo, canUndo, canRedo, onRegenerate, onExportPNG, onExportPDF, onExportTransparentPNG }: SidebarProps) {
  const [activeTab, setActiveTab] = React.useState<'text' | 'style' | 'layout' | 'bg'>('text');
  const [customFonts, setCustomFonts] = React.useState<{label: string, value: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = (key: keyof HandwritingConfig, val: any) => onChange({ [key]: val });

  const handleFontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const fontName = `CustomFont_${Date.now()}`;
      const font = new FontFace(fontName, buffer);
      await font.load();
      document.fonts.add(font);

      const newFont = { label: `${file.name} (Custom)`, value: `"${fontName}", cursive` };
      setCustomFonts(prev => [...prev, newFont]);
      update('fontFamily', newFont.value);
    } catch (err) {
      console.error('Failed to load font:', err);
      alert('Failed to load formatting font. Ensure it is a valid TTF/OTF/WOFF file.');
    }
  };

  const handleSavePreset = () => {
    try {
      localStorage.setItem('inkcraft_preset', JSON.stringify(config));
      alert('Preset saved successfully!');
    } catch {
      alert('Failed to save preset.');
    }
  };

  const handleLoadPreset = () => {
    try {
      const saved = localStorage.getItem('inkcraft_preset');
      if (saved) {
        onChange(JSON.parse(saved));
        alert('Preset loaded!');
      } else {
        alert('No saved preset found.');
      }
    } catch {
      alert('Failed to load preset.');
    }
  };

  return (
    <div className="w-80 bg-white rounded-xl border border-zinc-200 shadow-sm h-full flex flex-col overflow-hidden shrink-0">
      <div className="p-4 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between">
        <h1 className="font-sans font-bold text-sm text-zinc-900 tracking-tight flex items-center gap-2">
          配置工具
        </h1>
        <div className="flex gap-1">
          <button onClick={onUndo} disabled={!canUndo} className="p-1 text-zinc-400 hover:text-zinc-900 transition-colors rounded disabled:opacity-30" title="Undo">
            <Undo className="w-4 h-4" />
          </button>
          <button onClick={onRedo} disabled={!canRedo} className="p-1 text-zinc-400 hover:text-zinc-900 transition-colors rounded disabled:opacity-30" title="Redo">
            <Redo className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex text-xs font-medium text-zinc-500 border-b border-zinc-200 bg-white">
        {[
          { id: 'text', label: 'Content', icon: FileText },
          { id: 'style', label: 'Pen', icon: Settings },
          { id: 'layout', label: 'Layout', icon: Layout },
          { id: 'bg', label: 'Paper', icon: Image },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors hover:bg-zinc-50 ${activeTab === tab.id ? 'text-zinc-900 border-b-2 border-zinc-900 bg-zinc-50' : ''}`}
          >
            <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'opacity-100' : 'opacity-60'}`} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-white">
        {activeTab === 'text' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block">Text Content</label>
              <textarea
                value={config.text}
                onChange={(e) => update('text', e.target.value)}
                className="w-full h-64 p-3 text-sm border border-zinc-200 bg-zinc-50 rounded-lg focus:ring-1 focus:ring-zinc-900 focus:border-zinc-900 outline-none resize-none transition-all"
              />
            </div>
            
            <div className="p-3 bg-zinc-50 border border-zinc-100 rounded-lg text-zinc-500">
              <div className="text-[10px] font-bold uppercase mb-1">笔画校准</div>
              <p className="text-[11px] leading-relaxed">已开启手写轨迹补偿，实时参数变化即时可见。</p>
            </div>
          </div>
        )}

        {activeTab === 'style' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block">Font Family</label>
              <select
                value={config.fontFamily}
                onChange={(e) => update('fontFamily', e.target.value)}
                className="w-full p-2.5 text-sm border border-zinc-200 bg-zinc-50 rounded-lg appearance-none shadow-sm focus:outline-none focus:ring-1 focus:ring-zinc-900"
              >
                <optgroup label="Presets">
                  {PRESET_FONTS.map(f => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </optgroup>
                {customFonts.length > 0 && (
                  <optgroup label="Custom Fonts">
                    {customFonts.map(f => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </optgroup>
                )}
              </select>
              <input type="file" ref={fileInputRef} accept=".ttf,.otf,.woff,.woff2" className="hidden" onChange={handleFontUpload} />
              <button 
                onClick={() => fileInputRef.current?.click()} 
                className="w-full p-2 text-xs font-medium bg-white border border-zinc-200 text-zinc-700 rounded transition-colors hover:bg-zinc-50"
              >
                + Upload Custom Font (TTF/OTF)
              </button>
            </div>

            <div className="space-y-4">
               <Slider label="Font Size" value={config.fontSize} min={10} max={200} onChange={v => update('fontSize', v)} />
               <Slider label="Font Weight" value={config.fontWeight} min={100} max={900} step={100} onChange={v => update('fontWeight', v)} />
            </div>
            
            <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block">Ink Color</label>
              <input type="color" value={config.color} onChange={e => update('color', e.target.value)} className="w-full h-8 rounded-md cursor-pointer border border-zinc-200 bg-zinc-50 p-0.5" />
            </div>

            <div className="pt-4 border-t border-zinc-100 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Imperfections</label>
                <button onClick={onRegenerate} className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 transition-colors">
                  <RefreshCw className="w-3 h-3" /> Reseed
                </button>
              </div>
              <Slider label="Size Noise" value={config.sizeRandomness} min={0} max={1} step={0.01} onChange={v => update('sizeRandomness', v)} />
              <Slider label="Position Wobble" value={config.posRandomness} min={0} max={1} step={0.01} onChange={v => update('posRandomness', v)} />
              <Slider label="Rotation Tilt" value={config.rotRandomness} min={0} max={1} step={0.01} onChange={v => update('rotRandomness', v)} />
              <Slider label="Stroke Pressure" value={config.weightRandomness} min={0} max={1} step={0.01} onChange={v => update('weightRandomness', v)} />
            </div>
          </div>
        )}

        {activeTab === 'layout' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block">Text Layout</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={config.textDirection}
                  onChange={(e) => update('textDirection', e.target.value)}
                  className="w-full p-2.5 text-xs font-medium border border-zinc-200 bg-zinc-50 rounded-md appearance-none"
                >
                  <option value="horizontal">Horizontal (LTR)</option>
                  <option value="vertical">Vertical (RTL)</option>
                </select>
                <select
                  value={config.textAlign}
                  onChange={(e) => update('textAlign', e.target.value)}
                  className="w-full p-2.5 text-xs font-medium border border-zinc-200 bg-zinc-50 rounded-md appearance-none"
                >
                  <option value="left">Align Left / Top</option>
                  <option value="center">Align Center</option>
                  <option value="right">Align Right / Bottom</option>
                </select>
              </div>
            </div>

            <Slider label="Line Height" value={config.lineHeight} min={0.5} max={3} step={0.1} onChange={v => update('lineHeight', v)} />
            <Slider label="Letter Spacing" value={config.letterSpacing} min={-20} max={100} onChange={v => update('letterSpacing', v)} />

            <div className="pt-4 border-t border-zinc-100 space-y-4">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block">Paper Formats</label>
              <div className="grid grid-cols-2 gap-2">
                {(['A4', 'A5', 'B5', 'Custom'] as PaperSize[]).map((ps) => (
                  <button
                    key={ps}
                    onClick={() => update('paperSize', ps)}
                    className={`py-2 text-xs font-medium border rounded-md transition-all ${config.paperSize === ps ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm' : 'border-zinc-200 text-zinc-600 bg-zinc-50 hover:bg-zinc-100'}`}
                  >
                    {ps}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 space-y-4">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block">Margins</label>
              <div className="grid grid-cols-2 gap-4">
                {['Top', 'Bottom', 'Left', 'Right'].map((d) => (
                   <div key={d}>
                      <div className="flex justify-between text-[11px] mb-1">
                         <span className="text-zinc-500">{d}</span>
                      </div>
                      <input 
                         type="number" 
                         value={config[`margin${d}` as keyof HandwritingConfig] as number} 
                         onChange={e => update(`margin${d}` as keyof HandwritingConfig, Number(e.target.value))} 
                         className="w-full text-sm border border-zinc-200 bg-zinc-50 p-2 rounded-md outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900" 
                      />
                   </div>
                ))}
              </div>
            </div>

            <div className="pt-4 flex flex-col gap-2">
              <button onClick={handleSavePreset} className="w-full p-2.5 bg-white border border-zinc-200 text-zinc-700 text-sm font-semibold rounded-lg hover:bg-zinc-50">保存当前排版方案 (Save Preset)</button>
              <button onClick={handleLoadPreset} className="w-full p-2.5 bg-zinc-50 text-zinc-700 text-sm font-semibold rounded-lg border border-zinc-200 hover:bg-zinc-100">加载排版方案 (Load Preset)</button>
            </div>
          </div>
        )}

        {activeTab === 'bg' && (
          <div className="space-y-6">
             <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest block">Background Type</label>
              <div className="flex flex-col gap-2">
                {[
                  { id: 'none', label: 'Transparent' },
                  { id: 'color', label: 'Solid Color' },
                  { id: 'lines', label: 'Ruled Lines (横线)' },
                  { id: 'grid_tian', label: 'Tian-Zi Grid (田字格)' },
                  { id: 'grid_mi', label: 'Mi-Zi Grid (米字格)' },
                ].map((bg) => (
                  <label key={bg.id} className="flex items-center gap-3 text-sm text-zinc-700 bg-zinc-50 p-3 rounded-lg border border-zinc-100 cursor-pointer hover:border-zinc-300 transition-colors">
                    <input
                      type="radio"
                      name="bgType"
                      value={bg.id}
                      checked={config.bgMode === bg.id}
                      onChange={() => update('bgMode', bg.id)}
                      className="text-zinc-900 focus:ring-zinc-900 accent-zinc-900 w-4 h-4"
                    />
                    {bg.label}
                  </label>
                ))}
              </div>
            </div>

            {config.bgMode !== 'none' && (
              <div className="space-y-4 pt-4 border-t border-zinc-100">
                <Slider label="Background Opacity" value={config.bgOpacity} min={0} max={1} step={0.01} onChange={v => update('bgOpacity', v)} />
                <div className="flex items-center gap-4">
                   <div className="flex-1 space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">BG Color</label>
                    <input type="color" value={config.bgColor} onChange={e => update('bgColor', e.target.value)} className="w-full h-8 rounded-md cursor-pointer border border-zinc-200 p-0.5 bg-zinc-50" />
                  </div>
                  {config.bgMode.startsWith('grid') || config.bgMode === 'lines' ? (
                     <div className="flex-1 space-y-2">
                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Line Color</label>
                      <input type="color" value={config.gridColor} onChange={e => update('gridColor', e.target.value)} className="w-full h-8 rounded-md cursor-pointer border border-zinc-200 p-0.5 bg-zinc-50" />
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-200 bg-white space-y-3">
         <button onClick={onExportPDF} className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg shadow-sm flex items-center justify-center gap-2 transition-colors">
            <FileText className="w-4 h-4" /> 导出导出字帖 (PDF)
         </button>
         <div className="flex gap-2">
            <button onClick={onExportPNG} className="flex-1 py-2 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-semibold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-colors">
                PNG
            </button>
            <button onClick={onExportTransparentPNG} className="flex-1 py-2 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-semibold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap px-1">
                PNG (透明)
            </button>
         </div>
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step = 1, onChange }: { label: string, value: number, min: number, max: number, step?: number, onChange: (v: number) => void }) {
  const percentage = max > min ? Math.round(((value - min) / (max - min)) * 100) : 0;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[11px] mb-1">
        <span className="font-medium text-zinc-700">{label}</span>
        <span className="text-zinc-500 font-mono">{Number.isInteger(step) ? value : value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-zinc-900"
      />
    </div>
  );
}
