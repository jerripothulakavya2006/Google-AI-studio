import React from 'react';
import { Train, Carriage } from '../types';
import { getStatusProgressColor, getStatusColor, getStatusLabel, getPlatformZoneDescription } from '../data';
import { Shield, Accessibility, Info, Landmark, HelpCircle, UserCheck } from 'lucide-react';

interface TrainVisualizerProps {
  train: Train;
  selectedCarriage: Carriage | null;
  onSelectCarriage: (carriage: Carriage) => void;
  simulationSpeed: 'paused' | 'normal' | 'fast';
}

export const TrainVisualizer: React.FC<TrainVisualizerProps> = ({
  train,
  selectedCarriage,
  onSelectCarriage,
  simulationSpeed
}) => {
  // Categorize empty seats statistics for easy quick reference
  const summaryStats = React.useMemo(() => {
    let generalEmpty = 0;
    let generalTotal = 0;
    let reservedEmpty = 0;
    let reservedTotal = 0;
    let acEmpty = 0;
    let acTotal = 0;

    train.carriages.forEach((car) => {
      const seatsLeft = Math.max(0, car.capacity - car.occupiedSeats);
      if (car.classType.includes('General') || car.classType.includes('Ladies')) {
        generalEmpty += seatsLeft;
        generalTotal += car.capacity;
      } else if (car.classType.includes('Sleeper')) {
        reservedEmpty += seatsLeft;
        reservedTotal += car.capacity;
      } else {
        acEmpty += seatsLeft;
        acTotal += car.capacity;
      }
    });

    return {
      generalEmpty, generalTotal,
      reservedEmpty, reservedTotal,
      acEmpty, acTotal
    };
  }, [train.carriages]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-hidden">
      
      {/* Indian Railways Rake & Coach Statistics Summary */}
      <div className="mb-6">
        <span className="text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded uppercase tracking-wider">
          Indian Railways Coach Class Live Vacancies
        </span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          
          <div className="p-3 bg-red-50/60 rounded-xl border border-red-100 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-red-800 uppercase tracking-wide">General Coaches (GS)</span>
              <span className="text-xs text-red-600 block">Unreserved / General Ticket</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-red-600 font-mono">{summaryStats.generalEmpty}</span>
              <span className="text-[10px] text-slate-400 block -mt-1">vacant / {summaryStats.generalTotal}</span>
            </div>
          </div>

          <div className="p-3 bg-sky-50/60 rounded-xl border border-sky-100 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-sky-800 uppercase tracking-wide">Sleeper Coach (SL)</span>
              <span className="text-xs text-sky-600 block">Reserved Second Sleeper</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-sky-600 font-mono">{summaryStats.reservedEmpty}</span>
              <span className="text-[10px] text-slate-400 block -mt-1">vacant / {summaryStats.reservedTotal}</span>
            </div>
          </div>

          <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-wide">AC Coaches</span>
              <span className="text-xs text-indigo-600 block">AC 3A / AC 2A / CC classes</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-indigo-650 font-mono">{summaryStats.acEmpty}</span>
              <span className="text-[10px] text-slate-400 block -mt-1">vacant / {summaryStats.acTotal}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Visual Alignment Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-5 mb-5 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse"></span>
            <h2 className="text-base font-bold text-slate-800">
              Live Alignment Guide (Total Rake Structure)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Indian platforms are divided into designated coach display indicators. Stand near corresponding posts to match coach layouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">HEATMAP:</span>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span>
            <span>Sparse (&gt;45 seats)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-sky-500"></span>
            <span>Moderate</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-amber-500"></span>
            <span>Crowded</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded bg-rose-500"></span>
            <span>Engaged Rush</span>
          </div>
        </div>
      </div>

      {/* Platform Indicators Grid */}
      <div className="relative mt-8">
        
        {/* Actual Platform Zone Bars - visually structured */}
        <div className="absolute top-[48px] left-0 right-0 h-10 border-b-2 border-dashed border-slate-200 pointer-events-none"></div>
        
        {/* The Platform Zone Label Blocks (A to G) */}
        <div className="grid grid-cols-7 text-center text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-8">
          <div className="border-r border-slate-100 pb-2">Platform Zone A</div>
          <div className="border-r border-slate-100 pb-2">Platform Zone B</div>
          <div className="border-r border-slate-100 pb-2">Platform Zone C</div>
          <div className="border-r border-slate-100 pb-2">Platform Zone D</div>
          <div className="border-r border-slate-100 pb-2">Platform Zone E</div>
          <div className="border-r border-slate-100 pb-2">Platform Zone F</div>
          <div className="pb-2">Platform Zone G</div>
        </div>

        {/* The Digital Train Render */}
        <div className="relative bg-slate-950 p-6 rounded-2xl shadow-xl border border-slate-800 overflow-x-auto scrollbar-thin">
          <div className="min-w-[850px] flex items-center justify-between gap-4 py-3 relative">
            
            {/* Indian Railways iconic WAP-7 or WAG locomotive front engine */}
            <div className={`flex flex-col items-center justify-center bg-gradient-to-r from-red-700 to-red-800 border-2 border-amber-400 text-slate-100 w-20 h-24 rounded-r-3xl shrink-0 shadow-md relative group ${
              train.direction === 'Upbound' ? 'order-first rounded-l-md' : 'order-last rounded-l-3xl rounded-r-md'
            }`}>
              <div className="text-[9px] font-sans font-black uppercase text-amber-300">IR WAP-7</div>
              {/* Electric pantograph graphic indicator */}
              <div className="absolute -top-3 left-3 right-3 h-3 border-t-2 border-x-2 border-slate-500/80 rounded-t flex justify-center">
                <span className="w-3 h-0.5 bg-slate-450 mt-1"></span>
              </div>
              <div className="w-3 h-2 bg-yellow-300 rounded-full mt-2 animate-pulse shadow-[0_0_8px_#facc15]"></div>
              <div className="text-[8px] text-zinc-300 mt-1 font-mono tracking-tighter">ENGINE {train.trainNumber}</div>
            </div>

            {/* Train Carriages list aligned with platform letters */}
            <div className="flex-1 flex items-center justify-between gap-3 px-2">
              {train.carriages.map((carriage) => {
                const filledPct = (carriage.occupiedSeats / carriage.capacity) * 100;
                const emptySpots = Math.max(0, carriage.capacity - carriage.occupiedSeats);
                const isSelected = selectedCarriage?.id === carriage.id;
                const densityColorClass = getStatusProgressColor(filledPct);
                
                // Beautiful specific border color matching carriage type
                let liveryBorder = 'border-slate-800';
                if (carriage.classType.includes('General')) liveryBorder = 'border-yellow-600/80';
                if (carriage.classType.includes('Sleeper')) liveryBorder = 'border-sky-600/80';
                if (carriage.classType.includes('AC')) liveryBorder = 'border-indigo-650/80';

                return (
                  <button
                    key={carriage.id}
                    id={`carriage-btn-${carriage.id}`}
                    onClick={() => onSelectCarriage(carriage)}
                    className={`flex-1 relative flex flex-col justify-between h-24 bg-slate-900 rounded-lg border-2 p-3 transition-all cursor-pointer select-none group ${
                      isSelected 
                        ? 'border-orange-500 shadow-xl shadow-orange-500/20 scale-103 ring-2 ring-orange-500/40 bg-zinc-900' 
                        : `${liveryBorder} hover:border-slate-400 hover:bg-slate-900/80 hover:scale-[1.01]`
                    }`}
                  >
                    {/* Carriage Indian Coach ID (e.g. GS1, S2, B1) */}
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-mono font-black text-slate-100 uppercase tracking-wide">
                        {carriage.coachCode}
                      </span>
                      <div className="flex items-center gap-1">
                        {carriage.classType === 'Ladies Special (L-GS)' && (
                          <Shield id={`ladies-icon-${carriage.id}`} className="w-3 h-3 text-pink-400" title="Ladies Coach" />
                        )}
                        {carriage.accessibility && (
                          <Accessibility id={`access-icon-${carriage.id}`} className="w-2.5 h-2.5 text-sky-400" title="Divyangjan / Senior Friendly" />
                        )}
                      </div>
                    </div>

                    {/* Empty Spots Display */}
                    <div className="text-center my-1">
                      <span className="text-base font-black text-slate-100 font-mono tracking-tight block leading-none">
                        {emptySpots}
                      </span>
                      <span className="text-[8px] text-slate-400 block mt-0.5 uppercase tracking-wide font-medium font-sans">
                        Vacant Seats
                      </span>
                    </div>

                    {/* Progress Fill Bar */}
                    <div className="w-full">
                      <div className="flex justify-between items-center text-[9px] text-slate-300 mb-0.5 font-mono">
                        <span className="scale-90 origin-left opacity-90">{Math.round(filledPct)}% Full</span>
                        <span className="scale-90 origin-right px-1 font-sans font-extrabold uppercase rounded border border-slate-700 bg-slate-950 text-indigo-400">
                          {carriage.platformZone}
                        </span>
                      </div>
                      <div id={`capacity-bar-bg-${carriage.id}`} className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          id={`capacity-bar-fill-${carriage.id}`}
                          className={`h-full transition-all duration-700 rounded-full ${densityColorClass}`}
                          style={{ width: `${Math.min(100, filledPct)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Class badge indicator label on hover or bottom */}
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-110 transition-all bg-slate-800 text-slate-200 text-[9px] px-2 py-0.5 rounded shadow-md border border-slate-700 whitespace-nowrap z-20 pointer-events-none font-sans font-semibold">
                      {carriage.classType} • Luggage: {carriage.luggageSpace}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Coach alignment information feedback */}
      {selectedCarriage && (
        <div className="mt-8 p-4 rounded-xl bg-orange-50/60 border border-orange-100 flex items-start gap-3">
          <Info className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-700">
            <p className="font-bold text-slate-900">
              Selected Coach: <span className="text-orange-700 uppercase font-mono">{selectedCarriage.coachCode}</span> ({selectedCarriage.classType})
            </p>
            <p className="mt-1 leading-normal text-slate-600">
              This carriage will align directly in front of <span className="font-bold underline text-slate-800">Platform Zone {selectedCarriage.platformZone}</span>. 
              {getPlatformZoneDescription(selectedCarriage.platformZone)} 
              There are currently <span className="font-extrabold text-orange-700 font-mono">{selectedCarriage.capacity - selectedCarriage.occupiedSeats} vacant berths/seats</span> available out of {selectedCarriage.capacity} total berths. 
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
