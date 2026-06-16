import React from 'react';
import { Play, Pause, Zap, SkipForward, Users2, HelpCircle } from 'lucide-react';

interface SimulationControlsProps {
  simulationSpeed: 'paused' | 'normal' | 'fast';
  onSpeedChange: (speed: 'paused' | 'normal' | 'fast') => void;
  crowdLevel: 'Sparse' | 'Normal' | 'Rush Hour';
  onCrowdLevelChange: (level: 'Sparse' | 'Normal' | 'Rush Hour') => void;
  onManualTransition: () => void;
  currentStationName: string;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  simulationSpeed,
  onSpeedChange,
  crowdLevel,
  onCrowdLevelChange,
  onManualTransition,
  currentStationName
}) => {
  return (
    <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 border border-slate-800 shadow-md">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-indigo-400" />
          <h3 className="font-semibold text-sm">Telemetry Simulation Panel</h3>
        </div>
        <span className="text-[10px] font-mono tracking-wider text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full uppercase">
          Dev Tooling
        </span>
      </div>

      <p className="text-xs text-slate-400 mb-4 leading-normal">
        Simulate real-time station flow below. Ticking simulates train progression and riders boarding/leaving at <strong className="text-indigo-300">{currentStationName}</strong>.
      </p>

      {/* Speed Play Controls */}
      <div className="space-y-4">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mb-2">Sim Ticking State</span>
          <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl">
            <button
              onClick={() => onSpeedChange('paused')}
              id="sim-speed-paused"
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                simulationSpeed === 'paused'
                  ? 'bg-red-650 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
            <button
              onClick={() => onSpeedChange('normal')}
              id="sim-speed-normal"
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                simulationSpeed === 'normal'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>Active</span>
            </button>
            <button
              onClick={() => onSpeedChange('fast')}
              id="sim-speed-fast"
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                simulationSpeed === 'fast'
                  ? 'bg-indigo-600 text-white shadow border border-indigo-400/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Turbo</span>
            </button>
          </div>
        </div>

        {/* Global Crowd Level Setter */}
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mb-2">Hourly Density Scenario</span>
          <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl">
            {(['Sparse', 'Normal', 'Rush Hour'] as const).map((level) => (
              <button
                key={level}
                onClick={() => onCrowdLevelChange(level)}
                id={`sim-crowd-${level.replace(' ', '-').toLowerCase()}`}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                  crowdLevel === level
                    ? 'bg-slate-800 text-slate-100 shadow border border-slate-700'
                    : 'text-slate-500 hover:text-slate-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Fast-forward Next Station Button */}
        <button
          onClick={onManualTransition}
          id="btn-sim-manual"
          className="w-full flex items-center justify-center gap-2 py-2 bg-slate-800 hover:bg-slate-700 active:scale-98 transition-all rounded-xl text-xs font-bold text-slate-200 border border-slate-700"
        >
          <SkipForward className="w-4 h-4 text-indigo-400" />
          <span>Advance to Next Station</span>
        </button>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 flex items-center gap-2">
        <Users2 className="w-3.5 h-3.5 text-slate-550" />
        <span>Sensors recalculate carriage metrics on every station stop.</span>
      </div>
    </div>
  );
};
