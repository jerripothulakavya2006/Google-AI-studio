import React, { useState, useMemo } from 'react';
import { Carriage } from '../types';
import { getStatusColor, getStatusLabel } from '../data';
import { Fan, Check, Pocket, Info, Armchair, HelpCircle } from 'lucide-react';

interface CarriageDetailViewProps {
  carriage: Carriage;
}

export const CarriageDetailView: React.FC<CarriageDetailViewProps> = ({ carriage }) => {
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);

  // Generate standard Indian Railways seat layouts based on coach category
  const seatGrid = useMemo(() => {
    const isGeneral = carriage.classType.includes('General') || carriage.classType.includes('Ladies');
    const isAC2T = carriage.classType.includes('2 Tier');
    const isAC3TorSleeper = carriage.classType.includes('3 Tier') || carriage.classType.includes('Sleeper');
    const isChairCar = carriage.classType.includes('Chair Car');

    const totalSeats = carriage.capacity;
    const seatsList = [];

    // Reset selected seat on coach swap
    setSelectedSeat(null);

    if (isGeneral) {
      // General Coach uses simple rows of 6 seats representing long benches
      const rowsCount = Math.ceil(totalSeats / 6);
      for (let r = 1; r <= rowsCount; r++) {
        const rowSeats = [];
        // Seats labeled as window (W), middle (M), aisle (A)
        const colLabels = ['W1', 'M2', 'A3', 'A4', 'M5', 'W6'];
        for (let c = 0; c < 6; c++) {
          const seatNum = (r - 1) * 6 + c + 1;
          if (seatNum <= totalSeats) {
            // Unoccupied seat state using pseudo-random logic
            const pseudoRandomVal = Math.sin(seatNum * 4.3 + carriage.id * 19) * 0.5 + 0.5;
            const isOccupied = pseudoRandomVal < (carriage.occupiedSeats / carriage.capacity);

            rowSeats.push({
              id: `${seatNum}`,
              label: `${seatNum}`,
              type: c === 0 || c === 5 ? 'Window Seat' : c === 1 || c === 4 ? 'Middle Seat' : 'Aisle Seat',
              isOccupied,
              isPriority: r <= 2 && (c === 0 || c === 3), // priority seats at the front
            });
          }
        }
        seatsList.push(rowSeats);
      }
    } else if (isChairCar) {
      // Shatabdi / Vande Bharat style 5-abreast (3+2 seating: columns A, B, C (Aisle) D, E)
      const rowsCount = Math.ceil(totalSeats / 5);
      const cols = ['A', 'B', 'C', 'D', 'E'];
      for (let r = 1; r <= rowsCount; r++) {
        const rowSeats = [];
        for (let c = 0; c < cols.length; c++) {
          const seatNum = (r - 1) * 5 + c + 1;
          if (seatNum <= totalSeats) {
            const label = `${r}${cols[c]}`;
            const pseudoRandomVal = Math.sin(seatNum * 3.7 + carriage.id * 11) * 0.5 + 0.5;
            const isOccupied = pseudoRandomVal < (carriage.occupiedSeats / carriage.capacity);

            rowSeats.push({
              id: label,
              label,
              type: cols[c] === 'A' || cols[c] === 'E' ? 'Window Seat' : cols[c] === 'C' ? 'Aisle Seat' : 'Middle Seat',
              isOccupied,
              isPriority: r <= 2 && cols[c] === 'A',
            });
          }
        }
        seatsList.push(rowSeats);
      }
    } else {
      // SLEEPER RAKE & AC 3-TIER (8-Berth Indian layout) or AC 2-TIER (6-Berth Indian layout)
      // Berth types: LB (Lower Berth), MB (Middle Berth), UB (Upper Berth), SL (Side Lower), SU (Side Upper)
      const berthsPerCabin = isAC2T ? 6 : 8;
      const totalCabins = Math.ceil(totalSeats / berthsPerCabin);

      for (let cabin = 0; cabin < totalCabins; cabin++) {
        const cabinSeats = [];
        const cabinBaseNum = cabin * berthsPerCabin;

        if (isAC2T) {
          // AC 2 Tier layout: 
          // 4 Main Berths: 2 Lower Berths (LB), 2 Upper Berths (UB)
          // 2 Side Berths: 1 Side Lower (SL), 1 Side Upper (SU)
          const types = ['LB', 'UB', 'LB', 'UB', 'SL', 'SU'];
          const desc = ['Lower Berth', 'Upper Berth', 'Lower Berth', 'Upper Berth', 'Side Lower', 'Side Upper'];
          
          for (let b = 0; b < berthsPerCabin; b++) {
            const num = cabinBaseNum + b + 1;
            if (num <= totalSeats) {
              const label = `${num}-${types[b]}`;
              const pseudoRandomVal = Math.sin(num * 2.9 + carriage.id * 14) * 0.5 + 0.5;
              const isOccupied = pseudoRandomVal < (carriage.occupiedSeats / carriage.capacity);

              cabinSeats.push({
                id: label,
                label,
                type: desc[b],
                isOccupied,
                isPriority: types[b] === 'LB' || types[b] === 'SL',
              });
            }
          }
        } else {
          // Sleeper & AC 3 Tier layout (Standard 8-Berth rule):
          // 1,2: LB | 3,4: MB | 5,6: UB | 7: SL | 8: SU
          const types = ['LB', 'LB', 'MB', 'MB', 'UB', 'UB', 'SL', 'SU'];
          const desc = ['Lower Berth', 'Lower Berth', 'Middle Berth', 'Middle Berth', 'Upper Berth', 'Upper Berth', 'Side Lower', 'Side Upper'];

          for (let b = 0; b < berthsPerCabin; b++) {
            const num = cabinBaseNum + b + 1;
            if (num <= totalSeats) {
              const label = `${num}-${types[b]}`;
              const pseudoRandomVal = Math.sin(num * 3.1 + carriage.id * 13) * 0.5 + 0.5;
              const isOccupied = pseudoRandomVal < (carriage.occupiedSeats / carriage.capacity);

              cabinSeats.push({
                id: label,
                label,
                type: desc[b],
                isOccupied,
                isPriority: types[b] === 'LB' || types[b] === 'SL',
              });
            }
          }
        }
        seatsList.push(cabinSeats);
      }
    }

    return seatsList;
  }, [carriage.capacity, carriage.id, carriage.occupiedSeats, carriage.classType]);

  const occupancyRatio = (carriage.occupiedSeats / carriage.capacity) * 100;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <div>
            <span className="text-[10px] font-bold text-rose-600 font-mono tracking-widest uppercase">
              Coach Inward Layout Map
            </span>
            <h3 id="carriage-detail-title" className="text-base font-bold text-slate-800">
              Inside Rake {carriage.coachCode} — {carriage.classType}
            </h3>
          </div>
          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-lg uppercase ${getStatusColor(occupancyRatio)}`}>
            {getStatusLabel(occupancyRatio)}
          </span>
        </div>

        {/* Dynamic Coach Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div id="stat-empty" className="p-2.5 rounded-xl bg-slate-50 border border-slate-150 text-center">
            <span className="text-slate-400 text-[10px] block font-bold uppercase tracking-wide">Empty Berths</span>
            <span className="text-base font-black text-slate-800 font-mono">
              {Math.max(0, carriage.capacity - carriage.occupiedSeats)} <span className="text-xs text-slate-400 font-normal">/ {carriage.capacity}</span>
            </span>
          </div>
          <div id="stat-temp" className="p-2.5 rounded-xl bg-slate-50 border border-slate-150 text-center">
            <span className="text-slate-400 text-[10px] block font-bold uppercase tracking-wide">Climate Control</span>
            <span className="text-base font-black text-slate-800 font-mono flex items-center justify-center gap-1">
              {carriage.classType.includes('AC') || carriage.classType.includes('Vande') ? '22° AC' : 'FAN Cool'}
              <Fan className="w-3.5 h-3.5 text-sky-400 animate-spin" style={{ animationDuration: '4s' }} />
            </span>
          </div>
        </div>

        {/* Indian Layout Container */}
        <div className="border border-slate-150 rounded-xl p-3 bg-slate-50">
          <div className="flex justify-between items-center text-[10px] text-slate-450 font-bold mb-3 uppercase tracking-wider">
            <span>
              {carriage.classType.includes('General') ? 'General 3+3 Bench Layout' : carriage.classType.includes('Chair') ? 'Executive 3+2 Chair Car' : 'Indian Railways Compartment Cabin Layout'}
            </span>
            <span>Capacity: {carriage.capacity}</span>
          </div>

          {/* Cabin Layout scrolling box */}
          <div className="bg-slate-900 border-2 border-stone-800 p-4 rounded-xl max-h-[290px] overflow-y-auto scrollbar-thin">
            
            {/* Front Gangway */}
            <div className="w-full text-center py-1.5 mb-4 bg-slate-800 rounded text-[9px] font-mono tracking-widest uppercase text-slate-400 font-bold border border-slate-700">
              ← Gangway Toilet & Sink Doorway
            </div>

            {/* Render dynamically depending on structure */}
            <div className="space-y-4">
              {seatGrid.map((cabinRow, cabinIdx) => (
                <div key={cabinIdx} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest block mb-2 font-mono">
                    {carriage.classType.includes('Sleeper') || carriage.classType.includes('3 Tier') || carriage.classType.includes('2 Tier') 
                      ? `Cabin Compound #${cabinIdx + 1}` 
                      : `Row #${cabinIdx + 1}`}
                  </span>
                  
                  <div className="grid grid-cols-4 gap-1.5">
                    {cabinRow.map((seat) => {
                      const isSelected = selectedSeat === seat.id;
                      
                      return (
                        <button
                          key={seat.id}
                          id={`seat-${seat.id}`}
                          disabled={seat.isOccupied}
                          onClick={() => setSelectedSeat(isSelected ? null : seat.id)}
                          className={`py-2 rounded text-[10px] font-mono font-bold flex flex-col items-center justify-center border transition-all ${
                            seat.isOccupied
                              ? 'bg-zinc-800 text-zinc-600 border-zinc-900 cursor-not-allowed text-opacity-40 line-through select-none'
                              : isSelected
                                ? 'bg-rose-600 text-white border-rose-600 shadow-[0_0_8px_rgba(225,29,72,0.5)] scale-105'
                                : seat.isPriority
                                  ? 'bg-rose-50/5 hover:bg-rose-50/10 text-rose-300 border-rose-900/40'
                                  : 'bg-zinc-900 hover:bg-zinc-850 text-slate-300 border-zinc-700 hover:border-slate-505'
                          }`}
                        >
                          <span className="leading-none">{seat.label}</span>
                          <span className="text-[7.5px] scale-90 opacity-70 font-sans tracking-tight block font-normal mt-0.5 whitespace-nowrap">
                            {seat.type.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Rear Gangway */}
            <div className="w-full text-center py-1.5 mt-4 bg-slate-800 rounded text-[9px] font-mono tracking-widest uppercase text-slate-400 font-bold border border-slate-700">
              Gangway Toilet & Sink Doorway →
            </div>
          </div>
        </div>
      </div>

      {/* Booking planning target feedback card */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        {selectedSeat ? (
          <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 text-xs text-emerald-800 flex items-center justify-between">
            <div>
              <Check className="w-4 h-4 text-emerald-600 inline mr-1.5 align-middle" />
              <span>
                Plan booked: Berth <strong>{selectedSeat}</strong> inside <strong className="uppercase font-mono">{carriage.coachCode}</strong>. Stand safely at position <strong className="font-extrabold underline text-emerald-950">Zone {carriage.platformZone}</strong>.
              </span>
            </div>
            <button
              onClick={() => setSelectedSeat(null)}
              className="text-[9px] font-black text-rose-600 border border-rose-100 hover:border-rose-200 uppercase bg-white rounded px-2 py-0.5"
            >
              Clear
            </button>
          </div>
        ) : (
          <div className="text-center py-2 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <Armchair className="w-3.5 h-3.5 text-slate-400" />
            <span>Select any empty berth block to establish platform coordinates.</span>
          </div>
        )}
      </div>
    </div>
  );
};
