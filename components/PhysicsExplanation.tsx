import React from 'react';

export const PhysicsExplanation: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 prose prose-slate max-w-none">
      <h2 className="text-xl font-bold text-slate-800 mb-4">Physics Explanation: Relative Motion</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-semibold text-blue-600 mb-2">1. Velocity Vectors</h3>
          <p className="text-sm text-slate-600 mb-2">
            The boat's motion is the result of two independent velocities working together. We treat these as <strong>vectors</strong> (magnitude and direction).
          </p>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-2">
            <li>
              <span className="font-bold text-red-500">Boat Velocity (<span className="font-serif italic">v<sub>b</sub></span>)</span>: 
              The speed and direction provided by the engine.
            </li>
            <li>
              <span className="font-bold text-blue-500">River Velocity (<span className="font-serif italic">v<sub>r</sub></span>)</span>: 
              The speed of the current carrying the boat downstream.
            </li>
            <li>
              <span className="font-bold text-green-600">Resultant Velocity (<span className="font-serif italic">v<sub>res</sub></span>)</span>: 
              The actual path the boat travels relative to the ground.
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-purple-600 mb-2">2. Vector Addition</h3>
          <p className="text-sm text-slate-600 mb-2">
            To find the resultant velocity, we add the vector components.
          </p>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm space-y-3">
            <div>
              <p className="font-semibold text-slate-700 mb-1">X-Component (Horizontal):</p>
              <div className="font-serif text-slate-800 bg-white px-2 py-1 rounded border border-slate-100 inline-block">
                <i>v<sub>res_x</sub></i> = <i>v<sub>river</sub></i> + <i>v<sub>boat</sub></i> · sin(<i>&theta;</i>)
              </div>
            </div>
            
            <div>
              <p className="font-semibold text-slate-700 mb-1">Y-Component (Vertical):</p>
              <div className="font-serif text-slate-800 bg-white px-2 py-1 rounded border border-slate-100 inline-block">
                <i>v<sub>res_y</sub></i> = <i>v<sub>boat</sub></i> · cos(<i>&theta;</i>)
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 border-t pt-4">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Key Formulas</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 flex flex-col h-full">
            <span className="font-bold text-slate-800 mb-2">Time to Cross</span>
            <div className="font-serif text-lg text-center my-2">
              <i>t</i> = <span className="inline-block align-middle text-center"><span className="block border-b border-black leading-tight">Width</span><span className="block leading-tight"><i>v<sub>b</sub></i> · cos(<i>&theta;</i>)</span></span>
            </div>
            <p className="text-xs text-slate-500 mt-auto pt-2">Depends only on vertical velocity!</p>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 flex flex-col h-full">
            <span className="font-bold text-slate-800 mb-2">Drift (Landing Position)</span>
            <div className="font-serif text-lg text-center my-2">
              <i>x</i> = <i>v<sub>res_x</sub></i> · <i>t</i>
            </div>
            <p className="text-xs text-slate-500 mt-auto pt-2">How far downstream it lands.</p>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 flex flex-col h-full">
            <span className="font-bold text-slate-800 mb-2">Resultant Speed</span>
            <div className="font-serif text-lg text-center my-2">
              <i>v</i> = &radic;<span className="border-t border-black inline-block pt-0.5"><i>v<sub>res_x</sub></i>² + <i>v<sub>res_y</sub></i>²</span>
            </div>
            <p className="text-xs text-slate-500 mt-auto pt-2">Calculated using Pythagorean theorem.</p>
          </div>
        </div>
      </div>
    </div>
  );
};