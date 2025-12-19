import React from 'react';
import { SimulationParams, SimulationState } from '../types';

interface StatsPanelProps {
  params: SimulationParams;
  simState: SimulationState;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ params, simState }) => {
  // Calculations
  const thetaRad = (params.angle * Math.PI) / 180;
  
  // Vectors
  const vBoatX = params.boatSpeed * Math.sin(thetaRad);
  const vBoatY = params.boatSpeed * Math.cos(thetaRad);
  const vResX = vBoatX + params.riverSpeed;
  const vResY = vBoatY;
  
  const vResMagnitude = Math.sqrt(vResX * vResX + vResY * vResY);
  // Angle relative to vertical (Straight across)
  const driftAngle = (Math.atan2(vResX, vResY) * 180) / Math.PI;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <StatCard 
        label="Time Elapsed" 
        value={simState.time.toFixed(1)} 
        unit="s" 
        color="slate"
      />
      <StatCard 
        label="Drift Distance (X)" 
        value={simState.x.toFixed(1)} 
        unit="m" 
        color={simState.x > 0 ? "orange" : "blue"} // Orange for downstream, blue for upstream
      />
      <StatCard 
        label="Resultant Speed" 
        value={vResMagnitude.toFixed(2)} 
        unit="m/s" 
        color="green"
      />
      <StatCard 
        label="Landing Angle" 
        value={Math.abs(driftAngle).toFixed(1)} 
        unit="°" 
        color="purple"
        subtext={driftAngle > 0 ? "Downstream" : "Upstream"}
      />
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; unit: string; color: string; subtext?: string }> = ({ 
  label, value, unit, color, subtext 
}) => {
  const colorMap: Record<string, string> = {
    slate: 'bg-slate-100 text-slate-800 border-slate-200',
    orange: 'bg-orange-50 text-orange-800 border-orange-100',
    blue: 'bg-blue-50 text-blue-800 border-blue-100',
    green: 'bg-green-50 text-green-800 border-green-100',
    purple: 'bg-purple-50 text-purple-800 border-purple-100',
  };

  return (
    <div className={`p-4 rounded-xl border shadow-sm flex flex-col items-center justify-center text-center ${colorMap[color] || colorMap.slate}`}>
      <span className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">{label}</span>
      <div className="text-2xl font-bold font-mono">
        {value} <span className="text-sm font-normal opacity-60">{unit}</span>
      </div>
      {subtext && <span className="text-xs mt-1 opacity-80">{subtext}</span>}
    </div>
  );
};