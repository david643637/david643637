import React, { useState } from 'react';
import { SimulationCanvas } from './components/SimulationCanvas';
import { Controls } from './components/Controls';
import { StatsPanel } from './components/StatsPanel';
import { PhysicsExplanation } from './components/PhysicsExplanation';
import { SimulationParams, SimulationState } from './types';
import { BookOpen, Eye, EyeOff, Grid3X3 } from 'lucide-react';

const INITIAL_PARAMS: SimulationParams = {
  boatSpeed: 5,
  riverSpeed: 2,
  angle: 0,
  riverWidth: 100,
};

const INITIAL_STATE: SimulationState = {
  x: 0,
  y: 0,
  time: 0,
  isFinished: false,
  path: [{ x: 0, y: 0 }]
};

export default function App() {
  const [params, setParams] = useState<SimulationParams>(INITIAL_PARAMS);
  const [simState, setSimState] = useState<SimulationState>(INITIAL_STATE);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVectors, setShowVectors] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showExplanation, setShowExplanation] = useState(false);

  const handleReset = () => {
    setIsPlaying(false);
    setSimState(INITIAL_STATE);
  };

  const handleFinish = () => {
    setIsPlaying(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 w-8 h-8 rounded-lg flex items-center justify-center shadow-md">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" className="w-5 h-5">
                <path d="M2 12h20M2 12l3-3m-3 3l3 3" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
              Relative Motion Lab
            </h1>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors px-3 py-2 rounded-lg ${
                showGrid ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Grid3X3 size={18} />
              <span className="hidden sm:inline">{showGrid ? 'Hide Grid' : 'Show Grid'}</span>
            </button>

            <button
              onClick={() => setShowVectors(!showVectors)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors px-3 py-2 rounded-lg ${
                showVectors ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {showVectors ? <Eye size={18} /> : <EyeOff size={18} />}
              <span className="hidden sm:inline">{showVectors ? 'Hide Vectors' : 'Show Vectors'}</span>
            </button>

            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

            <button 
              onClick={() => setShowExplanation(!showExplanation)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors px-3 py-2 rounded-lg ${
                showExplanation ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookOpen size={18} />
              <span className="hidden sm:inline">Physics Guide</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Top Stats Bar */}
        <StatsPanel params={params} simState={simState} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Simulation Area */}
          <div className="lg:col-span-2 space-y-4">
            <div className="relative">
              <SimulationCanvas 
                params={params} 
                simState={simState} 
                setSimState={setSimState}
                isPlaying={isPlaying}
                showVectors={showVectors}
                showGrid={showGrid}
                onFinish={handleFinish}
              />
            </div>
          </div>

          {/* Controls Sidebar */}
          <div className="lg:col-span-1">
            <Controls 
              params={params} 
              setParams={setParams} 
              isPlaying={isPlaying} 
              setIsPlaying={setIsPlaying}
              onReset={handleReset}
              simStarted={simState.time > 0}
            />
          </div>
        </div>

        {/* Educational Content */}
        {showExplanation && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
            <PhysicsExplanation />
          </div>
        )}
      </main>
    </div>
  );
}