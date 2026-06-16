import React, { useState, useMemo } from 'react';
import { Train, Carriage } from '../types';
import { getStatusColor, getStatusLabel, getPlatformZoneDescription, getStatusProgressColor } from '../data';
import { Sparkles, Accessibility, Luggage, ThumbsUp, MapPin, Gauge, SearchCode, Milestone, Ticket } from 'lucide-react';

interface SmartBoardingGuideProps {
  train: Train;
  onSelectCarriage: (carriage: Carriage) => void;
  selectedCarriageId: number | null;
}

export const SmartBoardingGuide: React.FC<SmartBoardingGuideProps> = ({
  train,
  onSelectCarriage,
  selectedCarriageId
}) => {
  // Filter by passenger's ticket category
  const [ticketCategory, setTicketCategory] = useState<'General' | 'Sleeper' | 'AC'>('General');
  const [requireAccessibility, setRequireAccessibility] = useState(false);
  const [requireLuggage, setRequireLuggage] = useState(false);

  // Filter and sort appropriate recommendation based on selected ticket holding
  const recommendations = useMemo(() => {
    return train.carriages
      .map((carriage) => {
        const emptySeats = Math.max(0, carriage.capacity - carriage.occupiedSeats);
        const crowdPercentage = (carriage.occupiedSeats / carriage.capacity) * 105; // standard scaling
        
        let suitabilityScore = 100 - crowdPercentage;

        // Matches selected ticket category
        const isGeneralCar = carriage.classType.includes('General') || carriage.classType.includes('Ladies');
        const isSleeperCar = carriage.classType.includes('Sleeper');
        const isACCar = carriage.classType.includes('3 Tier') || carriage.classType.includes('2 Tier') || carriage.classType.includes('Chair Car');

        if (ticketCategory === 'General' && isGeneralCar) {
          suitabilityScore += 30; // boost matches
        } else if (ticketCategory === 'Sleeper' && isSleeperCar) {
          suitabilityScore += 30;
        } else if (ticketCategory === 'AC' && isACCar) {
          suitabilityScore += 30;
        } else {
          suitabilityScore -= 50; // penalize heavily if class doesn't match ticket
        }

        // Apply auxiliary filters
        if (requireAccessibility) {
          if (carriage.accessibility) {
            suitabilityScore += 15;
          } else {
            suitabilityScore -= 15;
          }
        }

        if (requireLuggage) {
          if (carriage.luggageSpace === 'High') {
            suitabilityScore += 15;
          } else if (carriage.luggageSpace === 'Low') {
            suitabilityScore -= 15;
          }
        }

        // Bound score
        suitabilityScore = Math.max(0, Math.min(100, Math.round(suitabilityScore)));

        return {
          carriageId: carriage.id,
          coachCode: carriage.coachCode,
          emptySeats,
          crowdPercentage,
          platformZone: carriage.platformZone,
          suitabilityScore,
          hasAccessibility: carriage.accessibility,
          classType: carriage.classType,
          luggageSpace: carriage.luggageSpace
        };
      })
      .sort((a, b) => b.suitabilityScore - a.suitabilityScore);
  }, [train.carriages, ticketCategory, requireAccessibility, requireLuggage]);

  const bestOption = recommendations[0];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col h-full justify-between">
      <div>
        {/* Title */}
        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 bg-rose-50 rounded-lg text-rose-600 border border-rose-100">
            <Ticket className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm sm:text-base leading-tight">Boarding Optimizer Recommendation</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Filter empty space matching your Indian ticket class</p>
          </div>
        </div>

        {/* Ticket Class selector tabs */}
        <div className="mb-4">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">My Ticket Category</span>
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setTicketCategory('General')}
              id="ticket-general-btn"
              className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                ticketCategory === 'General'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              General (GS)
            </button>
            <button
              onClick={() => setTicketCategory('Sleeper')}
              id="ticket-sleeper-btn"
              className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                ticketCategory === 'Sleeper'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Sleeper (SL)
            </button>
            <button
              onClick={() => setTicketCategory('AC')}
              id="ticket-ac-btn"
              className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                ticketCategory === 'AC'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              AC Coaches
            </button>
          </div>
        </div>

        {/* Additional preferences */}
        <div className="flex flex-wrap gap-2 mb-5 p-2 bg-slate-50 rounded-xl justify-between">
          <button
            onClick={() => setRequireAccessibility(!requireAccessibility)}
            id="btn-filter-acc"
            className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg transition-all border ${
              requireAccessibility
                ? 'bg-zinc-800 text-white border-zinc-800 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Accessibility className="w-3.5 h-3.5 text-sky-400" />
            <span>Senior Friend</span>
          </button>
          
          <button
            onClick={() => setRequireLuggage(!requireLuggage)}
            id="btn-filter-luggage"
            className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg transition-all border ${
              requireLuggage
                ? 'bg-zinc-800 text-white border-zinc-800 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Luggage className="w-3.5 h-3.5 text-amber-500" />
            <span>Large Luggage</span>
          </button>
        </div>

        {/* The Golden Recommendation Highlight Card */}
        {bestOption && (
          <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/20 mb-6 relative overflow-hidden">
            <div className="absolute right-0 top-0 bg-rose-600 text-white font-serif text-[9px] uppercase tracking-widest px-3 py-1 font-bold rounded-bl-lg">
              Match Option
            </div>

            <div className="flex items-center gap-1 text-rose-800 font-bold text-xs uppercase tracking-wider mb-2">
              <ThumbsUp className="w-3.5 h-3.5 text-rose-600" />
              <span>Recommended Target Coach</span>
            </div>
            
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-black text-rose-700 font-mono tracking-tight">
                {bestOption.coachCode}
              </span>
              <div className="text-right">
                <span className="text-2xl font-black text-green-600 font-mono block">
                  {bestOption.emptySeats}
                </span>
                <span className="text-[10px] text-zinc-500 font-medium block -mt-1">vacant berths</span>
              </div>
            </div>

            {/* Platform Landing Zone Highlight */}
            <div className="mt-3 pt-3 border-t border-rose-100/50 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-rose-650 shrink-0 mt-0.5 animate-bounce" />
              <div>
                <p className="text-xs text-rose-900 font-extrabold leading-normal">
                  Stand at <span className="underline decoration-wavy decoration-rose-500">Platform Zone {bestOption.platformZone}</span>
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed font-sans">
                  {getPlatformZoneDescription(bestOption.platformZone)}
                </p>
              </div>
            </div>

            {/* Match Rate and Crowd description */}
            <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
              <div className="flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5 text-rose-600" />
                <span>Coach Match Rate: <strong className="font-bold font-mono text-rose-700">{bestOption.suitabilityScore}%</strong></span>
              </div>
              <span className={`px-1.5 py-0.5 text-[9px] rounded font-extrabold uppercase tracking-wide ${getStatusColor(bestOption.crowdPercentage)}`}>
                {getStatusLabel(bestOption.crowdPercentage)}
              </span>
            </div>
          </div>
        )}

        {/* Sorted Coaches list based on search filters */}
        <div>
          <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-3">All Cars (Ranked for Match Suitability)</h4>
          <div className="space-y-2 max-h-[178px] overflow-y-auto pr-1">
            {recommendations.map((rec) => {
              const associatedCarriage = train.carriages.find(c => c.id === rec.carriageId)!;
              const isSelected = selectedCarriageId === rec.carriageId;
              
              return (
                <button
                  key={rec.carriageId}
                  id={`rec-item-${rec.carriageId}`}
                  onClick={() => onSelectCarriage(associatedCarriage)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg border text-left transition-all ${
                    isSelected 
                      ? 'border-rose-600 bg-rose-50/10 shadow-sm ring-1 ring-rose-300' 
                      : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-md bg-stone-100 text-stone-700 border border-stone-200 flex items-center justify-center font-black text-xs font-mono">
                      {rec.coachCode}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-800">{rec.classType}</span>
                        {rec.hasAccessibility && <Accessibility className="w-3 h-3 text-sky-500" />}
                      </div>
                      <span className="text-[9px] text-slate-400 block font-medium">Zone {rec.platformZone} • Luggage Space: {rec.luggageSpace}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-slate-700 block">{rec.emptySeats} / {associatedCarriage.capacity}</span>
                      <span className="text-[9px] text-slate-400 block font-medium leading-none">vacant</span>
                    </div>
                    <div className={`w-2.5 h-2.5 rounded-full ${getStatusProgressColor(rec.crowdPercentage)}`}></div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-ping"></span>
        <span>Automatic LiDAR counters verify coach safety loads.</span>
      </div>
    </div>
  );
};
