import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_LINES, INITIAL_TRAINS, generateIndianCarriages, getStatusProgressColor, getPlatformZoneDescription } from './data';
import { Train, Carriage, Station, TrainLine } from './types';
import { TrainVisualizer } from './components/TrainVisualizer';
import { SmartBoardingGuide } from './components/SmartBoardingGuide';
import { CarriageDetailView } from './components/CarriageDetailView';
import { SimulationControls } from './components/SimulationControls';
import { 
  Train as TrainIcon, 
  MapPin, 
  Compass, 
  Activity, 
  Search, 
  AlertCircle,
  HelpCircle,
  Radio,
  Clock,
  Gauge,
  Navigation,
  CheckCircle2,
  Filter,
  Plus
} from 'lucide-react';

export default function App() {
  // Real-time Simulation States
  const [trains, setTrains] = useState<Train[]>(INITIAL_TRAINS);
  const [simulationSpeed, setSimulationSpeed] = useState<'paused' | 'normal' | 'fast'>('normal');
  const [crowdLevel, setCrowdLevel] = useState<'Sparse' | 'Normal' | 'Rush Hour'>('Normal');
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Search States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchedTrain, setSearchedTrain] = useState<Train | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Active line & Station selectors
  const [selectedLineId, setSelectedLineId] = useState<string>('delhi-mumbai');
  const [selectedStationId, setSelectedStationId] = useState<string>('ndls');
  
  // Selected Train & Carriage Focus
  const [selectedTrainId, setSelectedTrainId] = useState<string>('tr-12952');
  const [selectedCarriageId, setSelectedCarriageId] = useState<number | null>(null);

  // Active line details
  const activeLine = useMemo(() => {
    return INITIAL_LINES.find((line) => line.id === selectedLineId) || INITIAL_LINES[0];
  }, [selectedLineId]);

  // Active station details
  const activeStation = useMemo(() => {
    return activeLine.stations.find((s) => s.id === selectedStationId) || activeLine.stations[0];
  }, [activeLine, selectedStationId]);

  // Sync selected station if transit line changes
  const handleLineChange = (lineId: string) => {
    setSelectedLineId(lineId);
    const line = INITIAL_LINES.find((l) => l.id === lineId)!;
    setSelectedStationId(line.stations[0].id);
    
    // Auto-select a corresponding train from that line if exists
    const lineTrains = trains.filter(t => t.lineId === lineId);
    if (lineTrains.length > 0) {
      setSelectedTrainId(lineTrains[0].id);
      setSelectedCarriageId(null);
    }
  };

  // Immediate Crowd Level updates
  const handleCrowdLevelChange = (level: 'Sparse' | 'Normal' | 'Rush Hour') => {
    setCrowdLevel(level);
    setTrains((prevTrains) => {
      return prevTrains.map((train) => {
        let seatFactor = 0.5;
        if (level === 'Sparse') seatFactor = 0.22;
        if (level === 'Rush Hour') seatFactor = 0.94; // heavy general coach crowd in Indian conditions

        const updatedCarriages = train.carriages.map((carriage) => {
          const randVar = (Math.random() - 0.5) * 0.12;
          const pct = Math.max(0.12, Math.min(1.04, seatFactor + randVar));
          return {
            ...carriage,
            occupiedSeats: Math.round(carriage.capacity * pct)
          };
        });

        return { ...train, carriages: updatedCarriages };
      });
    });
    setLastUpdated(new Date());
  };

  // Simulated live ticking to step trains forward
  useEffect(() => {
    if (simulationSpeed === 'paused') return;

    const intervalTime = simulationSpeed === 'fast' ? 2500 : 6000;

    const timer = setInterval(() => {
      setTrains((prevTrains) => {
        return prevTrains.map((train) => {
          const line = INITIAL_LINES.find(l => l.id === train.lineId) || INITIAL_LINES[0];
          const currentIdx = line.stations.findIndex(s => s.id === train.currentStationId);
          
          if (train.status === 'approaching') {
            const nextTime = train.timeToArrival - 1;
            if (nextTime <= 0) {
              return {
                ...train,
                status: 'docked' as const,
                timeToArrival: 0,
                speedKmh: 0
              };
            } else {
              return {
                ...train,
                timeToArrival: nextTime,
                speedKmh: Math.max(45, Math.round(110 - (10 * nextTime)))
              };
            }
          } else if (train.status === 'docked') {
            const nextIdx = (currentIdx + 1) % line.stations.length;
            const nextStation = line.stations[nextIdx];
            const futureIdx = (nextIdx + 1) % line.stations.length;
            const futureStation = line.stations[futureIdx];

            // Recalculate vacant spots upon docking exchanges
            const updatedCarriages = train.carriages.map((carriage) => {
              let factor = 1.0;
              if (crowdLevel === 'Sparse') factor = 0.4;
              if (crowdLevel === 'Rush Hour') factor = 1.6;

              const isGS = carriage.classType.includes('General');
              
              // In India, General Coaches release very few passengers compared to boarders!
              const exitRate = isGS ? 0.15 : 0.35;
              const boardRate = isGS ? 0.44 : 0.25;

              const exitCount = Math.round(carriage.occupiedSeats * (exitRate * (0.5 + Math.random())));
              const boarderCount = Math.round(carriage.capacity * (boardRate * factor * (0.6 + Math.random())));

              const newOccupancy = Math.min(
                carriage.capacity,
                Math.max(8, carriage.occupiedSeats - exitCount + boarderCount)
              );

              return {
                ...carriage,
                occupiedSeats: newOccupancy
              };
            });

            return {
              ...train,
              status: 'approaching' as const,
              currentStationId: nextStation.id,
              nextStationId: futureStation.id,
              timeToArrival: Math.max(2, Math.round(2 + Math.random() * 4)),
              speedKmh: Math.round(95 + Math.random() * 25),
              carriages: updatedCarriages
            };
          }

          return train;
        });
      });

      // Synchronize searchedTrain details live if active
      if (searchedTrain) {
        setTrains((allTrains) => {
          const match = allTrains.find(t => t.id === searchedTrain.id);
          if (match) {
            setSearchedTrain(match);
          }
          return allTrains;
        });
      }

      setLastUpdated(new Date());
    }, intervalTime);

    return () => clearInterval(timer);
  }, [simulationSpeed, crowdLevel, searchedTrain]);

  // Core Indian Train search query execution Handler
  const handleTrainSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    setSearchedTrain(null);

    const term = searchQuery.trim().toLowerCase();
    if (!term) {
      setSearchError("Please enter a valid Indian Train Number or Name.");
      return;
    }

    // Try finding in active running database first
    const match = trains.find(
      t => t.trainNumber === term || t.name.toLowerCase().includes(term)
    );

    if (match) {
      setSearchedTrain(match);
      // Auto set focusing parameters to matched train!
      setSelectedLineId(match.lineId);
      setSelectedTrainId(match.id);
      setSelectedCarriageId(null);
      
      // Auto set appropriate station to match the train's current location!
      setSelectedStationId(match.currentStationId);
    } else {
      // Direct dynamic fallback helper: If train number is searched but not in initial DB,
      // dynamically construct simulated GPS coordinate and coaches to satisfy search!
      const parsedNum = parseInt(term, 10);
      const isNum = !isNaN(parsedNum);
      
      const generatedTrainName = isNum 
        ? `Express Train #${parsedNum}` 
        : `${searchQuery} Express`;
      
      const generatedNumber = isNum ? searchQuery : '12685';
      const randomLine = INITIAL_LINES[Math.floor(Math.random() * INITIAL_LINES.length)];
      const randomStation = randomLine.stations[0];
      const nextStation = randomLine.stations[1] || null;

      const newTrain: Train = {
        id: `dyn-${generatedNumber}-${Date.now()}`,
        trainNumber: generatedNumber,
        name: generatedTrainName,
        lineId: randomLine.id,
        status: 'approaching',
        currentStationId: randomStation.id,
        nextStationId: nextStation ? nextStation.id : null,
        timeToArrival: 4,
        direction: 'Downbound',
        fromStation: randomLine.stations[0].name,
        toStation: randomLine.stations[randomLine.stations.length - 1].name,
        speedKmh: 105,
        carriages: generateIndianCarriages(generatedNumber, generatedTrainName)
      };

      // Append dynamically created train to running fleet
      setTrains(prev => [...prev, newTrain]);
      setSearchedTrain(newTrain);
      setSelectedLineId(randomLine.id);
      setSelectedTrainId(newTrain.id);
      setSelectedStationId(randomStation.id);
      setSelectedCarriageId(null);
    }
  };

  // Forces active manual simulation tick transitions to progress target lines faster
  const handleManualTransition = () => {
    setTrains((prevTrains) => {
      return prevTrains.map((train) => {
        if (train.lineId !== selectedLineId) return train;

        const line = INITIAL_LINES.find(l => l.id === train.lineId) || INITIAL_LINES[0];
        const currentIdx = line.stations.findIndex(s => s.id === train.currentStationId);
        
        if (train.status === 'approaching') {
          return {
            ...train,
            status: 'docked' as const,
            timeToArrival: 0,
            speedKmh: 0,
          };
        } else {
          const nextIdx = (currentIdx + 1) % line.stations.length;
          const nextStation = line.stations[nextIdx];
          const futureIdx = (nextIdx + 1) % line.stations.length;
          const futureStation = line.stations[futureIdx];

          const updatedCarriages = train.carriages.map((carriage) => {
            const isGS = carriage.classType.includes('General');
            const exitCount = Math.round(carriage.occupiedSeats * (isGS ? 0.2 : 0.35));
            const boarderCount = Math.round(carriage.capacity * (isGS ? 0.38 : 0.22));
            return {
              ...carriage,
              occupiedSeats: Math.min(carriage.capacity, Math.max(5, carriage.occupiedSeats - exitCount + boarderCount))
            };
          });

          return {
            ...train,
            status: 'approaching' as const,
            currentStationId: nextStation.id,
            nextStationId: futureStation.id,
            timeToArrival: 4,
            speedKmh: 110,
            carriages: updatedCarriages
          };
        }
      });
    });
    setLastUpdated(new Date());
  };

  // List of active train line fleet
  const lineTrains = useMemo(() => {
    return trains.filter(t => t.lineId === selectedLineId);
  }, [trains, selectedLineId]);

  // Current train focus
  const activeTrain = useMemo(() => {
    return trains.find(t => t.id === selectedTrainId) || lineTrains[0] || trains[0];
  }, [trains, selectedTrainId, lineTrains]);

  // Current focused carriage
  const activeCarriage = useMemo(() => {
    if (!activeTrain) return null;
    return activeTrain.carriages.find(c => c.id === selectedCarriageId) || activeTrain.carriages[0];
  }, [activeTrain, selectedCarriageId]);

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 antialiased font-sans">
      {/* Indian Railways Colors Accent Strip */}
      <div className="h-1.5 bg-gradient-to-r from-red-650 via-orange-500 to-indigo-700 w-full"></div>

      {/* Main Indian Railways Styled Utility Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-red-700 text-amber-300 p-2.5 rounded-xl shadow border border-amber-400">
              <TrainIcon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 id="app-logo" className="text-lg font-black text-slate-900 tracking-tight leading-none">
                  IR-GS SeatFinder
                </h1>
                <span className="text-[9px] bg-red-100 text-red-800 font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                  Live LiDAR Feed
                </span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 tracking-wide uppercase font-bold font-mono">
                Indian Railways General Coach Occupancy Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span id="feed-status" className="hidden sm:inline-flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-55/40 border border-emerald-100 px-3 py-1 rounded-full font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              Central Server Sync Active
            </span>
            <span className="text-[10px] text-slate-450 font-mono bg-slate-100 py-1.5 px-3 rounded-xl border border-slate-200 font-bold">
              Feed updated: {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
        </div>
      </header>

      {/* Main Boarding Optimizer Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Search & Dynamic GPS Tracker Search Header */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 opacity-[0.03] pointer-events-none w-1/3 bg-no-repeat bg-right bg-contain">
            <Compass className="w-64 h-64 rotate-12 text-slate-950" />
          </div>

          <div className="max-w-3xl">
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Live National Train Search & GPS Location Tracking
            </h2>
            <p className="text-xs text-slate-500 mt-1 mb-5">
              Enter any 5-digit Indian Railways train number or name. Detect unreserved crowd, empty seats, and platform post indications instantly.
            </p>

            <form onSubmit={handleTrainSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Type Train Number (e.g., 12952, 12302) or Name (e.g. Kerala Express, Vande Bharat)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-100 border border-slate-200 focus:border-red-650 focus:bg-white focus:outline-none rounded-xl text-sm font-semibold transition-all placeholder:text-slate-400 text-slate-800"
                />
              </div>
              <button
                type="submit"
                id="btn-search-submit"
                className="bg-red-700 hover:bg-red-800 text-white font-bold text-sm px-6 py-3 rounded-xl shadow transition-all cursor-pointer select-none active:scale-98 shrink-0 flex items-center justify-center gap-2 border border-red-800"
              >
                <Radio className="w-4 h-4 animate-pulse text-amber-300" />
                <span>Locate & Count Coaches</span>
              </button>
            </form>

            {searchError && (
              <p className="text-xs text-red-600 font-bold mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {searchError}
              </p>
            )}

            {/* Quick Suggestions / Famous Trains shortcuts */}
            <div className="mt-4 flex flex-wrap gap-2 items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">Famous Runs:</span>
              {[
                { label: 'Mumbai Rajdhani (12952)', query: '12952' },
                { label: 'Howrah Rajdhani (12302)', query: '12302' },
                { label: 'Shatabdi Exp (12008)', query: '12008' },
                { label: 'Kerala Express (12626)', query: '12626' },
                { label: 'Varanasi Vande (22436)', query: '22436' }
              ].map((rec) => (
                <button
                  key={rec.query}
                  type="button"
                  onClick={() => {
                    setSearchQuery(rec.query);
                    // Locate immediately triggers search state changes
                    const term = rec.query.toLowerCase();
                    const match = trains.find(t => t.trainNumber === term);
                    if (match) {
                      setSearchedTrain(match);
                      setSelectedLineId(match.lineId);
                      setSelectedTrainId(match.id);
                      setSelectedCarriageId(null);
                      setSelectedStationId(match.currentStationId);
                    }
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 hover:border-slate-350 text-[11px] font-bold py-1 px-2.5 rounded-lg transition-all"
                >
                  {rec.label}
                </button>
              ))}
            </div>
          </div>

          {/* Searched Train GPS Coordinates Status bar */}
          {searchedTrain && (
            <div id="search-result-gps" className="mt-6 pt-5 border-t border-slate-150 animate-fadeIn">
              <div className="p-4 bg-emerald-50 border border-emerald-150 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow shrink-0">
                    <Navigation className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-800 font-extrabold text-sm uppercase">Train Located via GPS</span>
                      <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded font-mono">LIVE TRACKING</span>
                    </div>
                    <h4 className="text-base font-black text-slate-800 mt-1">
                      {searchedTrain.trainNumber} — {searchedTrain.name}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 font-medium leading-relaxed">
                      Assigned Route: <strong className="text-slate-800">{searchedTrain.fromStation}</strong> to <strong className="text-slate-800">{searchedTrain.toStation}</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs">
                  <div className="bg-white p-2.5 border border-emerald-100 rounded-xl min-w-[120px]">
                    <span className="text-slate-400 text-[10px] block uppercase tracking-wider font-bold">Simulated Location</span>
                    <span className="text-slate-800 font-extrabold mt-0.5 block">
                      {searchedTrain.status === 'docked' ? 'Docked at:' : 'Approaching:'}
                    </span>
                    <span className="text-indigo-650 font-bold font-mono">
                      {INITIAL_LINES.find(l => l.id === searchedTrain.lineId)?.stations.find(s => s.id === searchedTrain.currentStationId)?.name || 'Central Jn'}
                    </span>
                  </div>

                  <div className="bg-white p-2.5 border border-emerald-100 rounded-xl min-w-[90px]">
                    <span className="text-slate-400 text-[10px] block uppercase tracking-wider font-bold">Speed Speedometer</span>
                    <span className="text-emerald-700 font-black text-base font-mono block mt-0.5">
                      {searchedTrain.speedKmh} <span className="text-[10px] text-slate-400 font-normal">km/h</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Row: Main Route Selection Tabs */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-slate-400" />
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Browse Active Trunk Routes & Stations
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {INITIAL_LINES.map((line) => {
              const isActive = selectedLineId === line.id;
              const trainCount = trains.filter(t => t.lineId === line.id).length;
              
              return (
                <button
                  key={line.id}
                  id={`line-tab-${line.id}`}
                  onClick={() => handleLineChange(line.id)}
                  className={`flex flex-col p-4 rounded-2xl text-left border-2 transition-all relative overflow-hidden group cursor-pointer ${
                    isActive 
                      ? 'bg-white border-red-700 shadow-md ring-2 ring-red-100' 
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-sm font-black text-slate-800">{line.name}</span>
                    <span 
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-inner"
                      style={{ backgroundColor: line.color }}
                    ></span>
                  </div>

                  <div className="text-[11px] text-slate-500 font-medium">
                    Stops include <strong className="text-slate-700">{line.stations[0].code}</strong>, <strong className="text-slate-700">{line.stations[2]?.code || 'RTM'}</strong>, and terminating <strong className="text-slate-700">{line.stations[line.stations.length - 1].code}</strong>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 text-[10px] text-red-700 font-bold uppercase tracking-wider">
                    <Activity className="w-3.5 h-3.5 animate-pulse" />
                    <span>{trainCount} Active Tracking Beacons</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Split Section Layout: Interactive Platform Finder & Station Mapping */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT 1/3 PANEL: Station Map Progression & Simulation */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Indian Railways Station Progress Stops */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm">Station Platform Picker</h3>
                  <p className="text-xs text-slate-400">Where are you standing right now?</p>
                </div>
                <Compass className="w-4 h-4 text-slate-500" />
              </div>

              {/* Station vertical lines */}
              <div className="relative pl-6 space-y-4">
                <div 
                  className="absolute left-[3px] top-4 bottom-4 w-1.5 rounded-full"
                  style={{ backgroundColor: activeLine.color }}
                ></div>

                {activeLine.stations.map((sta) => {
                  const isCurrentSelection = selectedStationId === sta.id;
                  const trainsOnThisStation = trains.filter(t => t.lineId === selectedLineId && t.currentStationId === sta.id);
                  const isDockedHere = trainsOnThisStation.some(t => t.status === 'docked');
                  const isApproachingHere = trainsOnThisStation.some(t => t.status === 'approaching');

                  return (
                    <button
                      key={sta.id}
                      id={`station-stop-${sta.id}`}
                      onClick={() => setSelectedStationId(sta.id)}
                      className={`w-full flex items-center justify-between text-left relative focus:outline-none cursor-pointer group transition-all duration-250 ${
                        isCurrentSelection ? 'scale-102' : ''
                      }`}
                    >
                      {/* Circle Dot Marker */}
                      <span 
                        className={`absolute -left-[27px] w-4.5 h-4.5 rounded-full border-2 transition-all flex items-center justify-center ${
                          isCurrentSelection 
                            ? 'bg-white border-red-700 scale-125 shadow ring-4 ring-red-100' 
                            : 'bg-white border-slate-300 group-hover:border-slate-500'
                        }`}
                      >
                        {isCurrentSelection && (
                          <span className="w-1.5 h-1.5 bg-red-700 rounded-full"></span>
                        )}
                      </span>

                      {/* Station details */}
                      <div className="pl-1.5">
                        <span className={`text-xs block font-bold leading-none transition-colors ${
                          isCurrentSelection ? 'text-red-700' : 'text-slate-700 group-hover:text-slate-900'
                        }`}>
                          {sta.name}
                        </span>
                        <span className="text-[10px] text-slate-450 font-mono block mt-1">
                          Platform wait: ~{sta.avgPlatformWaitTime}m • Platform crowd: <strong className="font-bold text-slate-600">{sta.crowdedness}</strong>
                        </span>
                      </div>

                      {/* Display docked/approaching badges */}
                      <div className="flex gap-1">
                        {isDockedHere && (
                          <span className="text-[8px] font-black bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
                            Docked
                          </span>
                        )}
                        {isApproachingHere && !isDockedHere && (
                          <span className="text-[8px] font-black bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded uppercase tracking-wider">
                            En Route
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* List of active trains running on this route */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <h3 className="font-extrabold text-slate-800 text-sm">Approaching Route Fleet</h3>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                  {lineTrains.length} units
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4 leading-normal">
                Select an upcoming train from the fleet below to inspect its exact coach heat-map and seat distributions.
              </p>

              {lineTrains.length > 0 ? (
                <div className="space-y-3">
                  {lineTrains.map((train) => {
                    const isSelected = selectedTrainId === train.id;

                    // Calculate general vacancy specifically to help user target
                    let gsVacant = 0;
                    train.carriages.forEach(c => {
                      if (c.classType.includes('General')) {
                        gsVacant += (c.capacity - c.occupiedSeats);
                      }
                    });

                    return (
                      <button
                        key={train.id}
                        id={`train-select-${train.id}`}
                        onClick={() => {
                          setSelectedTrainId(train.id);
                          setSelectedCarriageId(null);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-red-650 bg-red-50/10 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-black font-mono text-slate-800 uppercase">
                            {train.trainNumber} {train.name}
                          </span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            train.status === 'docked' 
                              ? 'bg-amber-100 text-amber-800' 
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {train.status === 'docked' ? 'Docked' : `In ${train.timeToArrival}m`}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Speed: {train.speedKmh} km/h</span>
                          </span>
                          <span className="font-extrabold text-red-700">
                            ~{gsVacant} Gen Seats Open
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-slate-400">
                  <AlertCircle className="w-5 h-5 mx-auto mb-2 text-slate-350" />
                  No trains currently dispatching on this route. Click Dev Telemetry to advance.
                </div>
              )}
            </div>

            {/* Dev Controls Simulation */}
            <SimulationControls
              simulationSpeed={simulationSpeed}
              onSpeedChange={setSimulationSpeed}
              crowdLevel={crowdLevel}
              onCrowdLevelChange={handleCrowdLevelChange}
              onManualTransition={handleManualTransition}
              currentStationName={activeStation.name}
            />

          </div>

          {/* RIGHT 2/3 COLUMN: Trackers, Platform Alignment, heatmaps & selectors */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Station Status Banner Card */}
            <div className="bg-gradient-to-r from-red-800 to-amber-900 rounded-2xl p-6 text-white border border-red-950 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
              <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none scale-120">
                <TrainIcon className="w-52 h-52 -rotate-12 translate-x-12 translate-y-6" />
              </div>

              <div>
                <span className="text-[10px] bg-red-600 text-amber-100 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Live Station Platform Post View
                </span>
                <h2 className="text-2xl font-black mt-1 font-sans text-slate-100 tracking-tight flex items-center gap-2">
                  <MapPin className="text-amber-400 w-6 h-6 animate-pulse" />
                  {activeStation.name}
                </h2>
                <p className="text-xs text-slate-200 mt-1 max-w-lg font-sans leading-relaxed">
                  Thermal cameras report platform crowd as <strong className="text-amber-300 uppercase">{activeStation.crowdedness}</strong>. Stand next to corresponding display indicator posts to stand directly in front of targeted coaches of incoming train <strong className="text-amber-300">{activeTrain?.name || 'Local'}</strong>.
                </p>
              </div>

              {activeTrain && (
                <div className="bg-slate-950/80 border border-orange-500/30 px-4 py-3 rounded-xl min-w-[150px] shadow-sm">
                  <p className="text-[9px] text-orange-400 uppercase tracking-widest font-bold leading-none">Selected Target</p>
                  <p className="text-sm font-black text-white mt-1 uppercase tracking-tight">{activeTrain.trainNumber}</p>
                  <p className="text-xs text-slate-350 font-mono mt-0.5">{activeTrain.name}</p>
                  <p className="text-[10px] text-slate-400 mt-1 font-semibold">STATUS: {activeTrain.status.toUpperCase()}</p>
                </div>
              )}
            </div>

            {/* Core Coach Alignment Heatmap Visualizer */}
            {activeTrain ? (
              <TrainVisualizer
                train={activeTrain}
                selectedCarriage={activeCarriage}
                onSelectCarriage={(car) => setSelectedCarriageId(car.id)}
                simulationSpeed={simulationSpeed}
              />
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
                Please select or dispatch a running train from the Sugestion list or Search to retrieve layout.
              </div>
            )}

            {/* Recommendations & Specific Berth Seat Selection details */}
            {activeTrain && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Dynamic matching boarding helper recommendation */}
                <SmartBoardingGuide
                  train={activeTrain}
                  onSelectCarriage={(car) => setSelectedCarriageId(car.id)}
                  selectedCarriageId={selectedCarriageId}
                />

                {/* Specific Indian Railways Interior Berth layout selection */}
                {activeCarriage && (
                  <CarriageDetailView carriage={activeCarriage} />
                )}
              </div>
            )}

          </div>

        </div>

      </main>

      {/* Structured Indian Railways Information Disclaimers Footer */}
      <footer className="border-t border-slate-200 bg-white mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-slate-100 p-1.5 rounded-lg">
              <TrainIcon className="w-4 h-4 text-slate-500" />
            </div>
            <p>© 2026 IR-GS SeatFinder. Integrates platform thermal cameras & infrared doorway sensors. Simulated LHB configurations.</p>
          </div>
          <div className="flex gap-4 font-bold text-slate-500">
            <a href="#rules" className="hover:underline">FOB Placement Rules</a>
            <a href="#about" className="hover:underline">CRIS Systems Disclaimer</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
