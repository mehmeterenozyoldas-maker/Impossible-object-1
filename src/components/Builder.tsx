import { useEffect, useRef, useState } from 'react';
import { Engine, ToolMode, ColorType } from '../lib/engine';
import { Plus, Minus, Layers, RotateCw, Info } from 'lucide-react';

export default function Builder() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);

  const [mode, setMode] = useState<ToolMode>('add');
  const [color, setColor] = useState<ColorType>('orange');

  useEffect(() => {
    if (!containerRef.current) return;
    const engine = new Engine(containerRef.current);
    engineRef.current = engine;
    
    // Load default preset
    engine.loadPreset(0);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const loadPreset = (index: number) => {
    if (engineRef.current) {
      engineRef.current.loadPreset(index);
      handleModeChange('add');
    }
  };

  const handleModeChange = (newMode: ToolMode) => {
    setMode(newMode);
    if (engineRef.current) {
      engineRef.current.setMode(newMode);
    }
  };

  const handleColorChange = (newColor: ColorType) => {
    setColor(newColor);
    if (engineRef.current) {
      engineRef.current.setColor(newColor);
      handleModeChange('add'); 
    }
  };

  const handleRotate = () => {
    if (engineRef.current) {
      engineRef.current.rotateCamera();
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#e8e4db] text-slate-800 font-sans">
      <div ref={containerRef} className="absolute inset-0 cursor-crosshair" />

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-6 pointer-events-none flex flex-col md:flex-row justify-between items-start gap-6">
        <div className="pointer-events-auto">
          <h1 className="text-3xl font-bold tracking-tighter text-slate-900">Reutersvärd's Canvas</h1>
          <p className="text-slate-600 mt-1 max-w-sm leading-relaxed">
            Build impossible isometric objects. Leave physical gaps, then use the Depth tool to visually connect them across 3D space.
          </p>
        </div>

        <div className="flex flex-col gap-4 pointer-events-auto items-end w-full md:w-auto">
          {/* Tools Panel */}
          <div className="bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-2 w-full md:w-48">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2 pt-1">Presets</div>
            <PresetButton onClick={() => loadPreset(0)} label="Penrose Triangle" />
            <PresetButton onClick={() => loadPreset(1)} label="Linked Rings" />
            <PresetButton onClick={() => loadPreset(2)} label="Impossible Loop" />
            <div className="w-full h-px bg-slate-200 my-1" />
            
            <ToolButton 
              active={mode === 'add'} 
              onClick={() => handleModeChange('add')} 
              icon={<Plus size={20} />} 
              label="Add Block" 
            />
            <ToolButton 
              active={mode === 'delete'} 
              onClick={() => handleModeChange('delete')} 
              icon={<Minus size={20} />} 
              label="Delete" 
            />
            <ToolButton 
              active={mode === 'depth'} 
              onClick={() => handleModeChange('depth')} 
              icon={<Layers size={20} />} 
              label="Toggle Depth" 
            />
            <div className="w-full h-px bg-slate-200 my-1" />
            <button 
              onClick={handleRotate}
              className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 transition-colors text-slate-700 font-medium w-full text-left"
            >
              <RotateCw size={20} />
              <span>Rotate 90°</span>
            </button>
          </div>

          {/* Color Picker Panel */}
          <div className="bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-sm border border-slate-200 flex gap-2">
             <ColorButton active={color === 'orange'} color="bg-[#D05C35]" onClick={() => handleColorChange('orange')} />
             <ColorButton active={color === 'blue'} color="bg-[#3D5A80]" onClick={() => handleColorChange('blue')} />
             <ColorButton active={color === 'grey'} color="bg-[#98A3A3]" onClick={() => handleColorChange('grey')} />
          </div>
        </div>
      </div>
      
      {/* Help Note */}
      <div className="absolute bottom-6 left-6 pointer-events-auto flex items-start gap-3 bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-slate-200 max-w-md">
        <Info className="text-blue-500 shrink-0 mt-0.5" size={20} />
        <div className="text-sm text-slate-700 leading-relaxed">
          <strong>Pro tip:</strong> To create an impossible connection, build two structures that overlap visually but are separated in Z-depth. Use the <Layers size={14} className="inline mx-0.5" /> <strong>Toggle Depth</strong> tool on the back block to force it to render on top.
        </div>
      </div>
    </div>
  );
}

function ToolButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium w-full text-left
        ${active ? 'bg-slate-900 text-white shadow-md' : 'hover:bg-slate-100 text-slate-700'}
      `}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function PresetButton({ onClick, label }: { onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className="flex items-center px-4 py-2 rounded-lg transition-colors hover:bg-slate-100 text-slate-700 text-sm font-medium w-full text-left"
    >
      {label}
    </button>
  );
}

function ColorButton({ active, color, onClick }: { active: boolean, color: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-10 h-10 rounded-full transition-transform ${color} ${active ? 'scale-110 ring-2 ring-offset-2 ring-slate-900' : 'hover:scale-105'}`}
    />
  );
}
