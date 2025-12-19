import React from 'react';
import { SimulationParams } from '../types';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface ControlsProps {
  params: SimulationParams;
  setParams: React.Dispatch<React.SetStateAction<SimulationParams>>;
  isPlaying: boolean;
  setIsPlaying: (val: boolean) => void;
  onReset: () => void;
  simStarted: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  params,
  setParams,
  isPlaying,
  setIsPlaying,
  onReset,
  simStarted,
}) => {
  const handleChange = (key: keyof SimulationParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleInputChange = (key: keyof SimulationParams, e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val)) {
        setParams(prev => ({ ...prev, [key]: val }));
    }
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-slate-100">
        <h2 className="font-bold text-slate-800">Control Panel</h2>
      </div>

      {/* Sliders */}
      <div className="space-y-5">
        
        {/* Boat Speed */}
        <div>
          <div className="flex justify-between mb-1 items-center">
            <label className="text-sm font-medium text-red-600">Boat Speed (Engine)</label>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg px-2 py-1 border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
               <input
                type="number"
                step="0.1"
                min="1"
                max="15"
                value={params.boatSpeed}
                onChange={(e) => handleInputChange('boatSpeed', e)}
                className="w-16 text-right bg-transparent text-sm font-bold text-slate-700 outline-none p-0 appearance-none m-0"
              />
              <span className="text-xs font-bold text-slate-500">m/s</span>
            </div>
          </div>
          <input
            type="range"
            min="1"
            max="15"
            step="0.1"
            value={params.boatSpeed}
            onChange={(e) => handleChange('boatSpeed', parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-500"
          />
        </div>

        {/* River Speed */}
        <div>
          <div className="flex justify-between mb-1 items-center">
            <label className="text-sm font-medium text-blue-600">River Speed (Current)</label>
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg px-2 py-1 border border-slate-200 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
               <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={params.riverSpeed}
                onChange={(e) => handleInputChange('riverSpeed', e)}
                className="w-16 text-right bg-transparent text-sm font-bold text-slate-700 outline-none p-0 appearance-none m-0"
              />
              <span className="text-xs font-bold text-slate-500">m/s</span>
            </div>
          </div>
          <input
            type="range"
            min="0"
            max="10"
            step="0.1"
            value={params.riverSpeed}
            onChange={(e) => handleChange('riverSpeed', parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Angle */}
        <div>
          <div className="flex justify-between mb-1 items-center">
            <label className="text-sm font-medium text-purple-600">Heading Angle</label>
             <div className="flex items-center gap-1 bg-slate-100 rounded-lg px-2 py-1 border border-slate-200 focus-within:border-purple-500 focus-within:ring-1 focus-within:ring-purple-500">
               <input
                type="number"
                step="0.1"
                min="-90"
                max="90"
                value={params.angle}
                onChange={(e) => handleInputChange('angle', e)}
                className="w-16 text-right bg-transparent text-sm font-bold text-slate-700 outline-none p-0 appearance-none m-0"
              />
              <span className="text-xs font-bold text-slate-500">°</span>
            </div>
          </div>
          <input
            type="range"
            min="-90"
            max="90"
            step="0.1"
            value={params.angle}
            onChange={(e) => handleChange('angle', parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>Upstream (-90°)</span>
            <span>Straight (0°)</span>
            <span>Downstream (+90°)</span>
          </div>
        </div>

        {/* Width */}
        <div className={simStarted ? "opacity-50" : ""}>
           <div className="flex justify-between mb-1 items-center">
            <label className="text-sm font-medium text-slate-500">River Width</label>
            <div className={`flex items-center gap-1 bg-slate-100 rounded-lg px-2 py-1 border border-slate-200 ${!simStarted ? 'focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-400' : ''}`}>
               <input
                type="number"
                step="1"
                min="20"
                max="200"
                value={params.riverWidth}
                onChange={(e) => handleInputChange('riverWidth', e)}
                disabled={simStarted}
                className="w-16 text-right bg-transparent text-sm font-bold text-slate-700 outline-none p-0 appearance-none m-0 disabled:cursor-not-allowed"
              />
              <span className="text-xs font-bold text-slate-500">m</span>
            </div>
          </div>
          <input
            type="range"
            min="20"
            max="200"
            step="1"
            value={params.riverWidth}
            onChange={(e) => handleChange('riverWidth', parseFloat(e.target.value))}
            disabled={simStarted}
            className={`w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-400 ${simStarted ? 'cursor-not-allowed' : ''}`}
          />
          {simStarted && (
            <p className="text-[10px] text-orange-500 mt-1 font-medium">Reset to change width</p>
          )}
        </div>

      </div>

      {/* Main Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-4">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold transition-all ${
            isPlaying 
              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' 
              : 'bg-green-600 text-white hover:bg-green-700 shadow-md hover:shadow-lg'
          }`}
        >
          {isPlaying ? <><Pause size={20} /> Pause</> : <><Play size={20} /> Start</>}
        </button>

        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
        >
          <RotateCcw size={20} /> Reset
        </button>
      </div>
    </div>
  );
};