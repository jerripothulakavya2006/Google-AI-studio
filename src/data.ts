import { TrainLine, Train, Carriage, Station } from './types';

export const INITIAL_LINES: TrainLine[] = [
  {
    id: 'delhi-mumbai',
    name: 'Delhi - Mumbai Central Trunk Route',
    color: '#e11d48', // rose-600
    borderColor: 'border-rose-500',
    bgColor: 'bg-rose-50',
    stations: [
      { id: 'ndls', name: 'New Delhi (NDLS)', code: 'NDLS', lineId: 'delhi-mumbai', sequence: 1, avgPlatformWaitTime: 5, crowdedness: 'High' },
      { id: 'kota', name: 'Kota Junction (KOTA)', code: 'KOTA', lineId: 'delhi-mumbai', sequence: 2, avgPlatformWaitTime: 3, crowdedness: 'Medium' },
      { id: 'rtm', name: 'Ratlam Junction (RTM)', code: 'RTM', lineId: 'delhi-mumbai', sequence: 3, avgPlatformWaitTime: 2, crowdedness: 'Low' },
      { id: 'brc', name: 'Vadodara Junction (BRC)', code: 'BRC', lineId: 'delhi-mumbai', sequence: 4, avgPlatformWaitTime: 4, crowdedness: 'High' },
      { id: 'st', name: 'Surat Junction (ST)', code: 'ST', lineId: 'delhi-mumbai', sequence: 5, avgPlatformWaitTime: 5, crowdedness: 'High' },
      { id: 'mmct', name: 'Mumbai Central (MMCT)', code: 'MMCT', lineId: 'delhi-mumbai', sequence: 6, avgPlatformWaitTime: 6, crowdedness: 'High' },
    ]
  },
  {
    id: 'delhi-howrah',
    name: 'Delhi - Howrah Main Trunk Line',
    color: '#1d4ed8', // blue-700
    borderColor: 'border-blue-600',
    bgColor: 'bg-blue-50',
    stations: [
      { id: 'hndls', name: 'New Delhi (NDLS)', code: 'NDLS', lineId: 'delhi-howrah', sequence: 1, avgPlatformWaitTime: 5, crowdedness: 'High' },
      { id: 'cnb', name: 'Kanpur Central (CNB)', code: 'CNB', lineId: 'delhi-howrah', sequence: 2, avgPlatformWaitTime: 4, crowdedness: 'High' },
      { id: 'pryj', name: 'Prayagraj Junction (PRYJ)', code: 'PRYJ', lineId: 'delhi-howrah', sequence: 3, avgPlatformWaitTime: 3, crowdedness: 'High' },
      { id: 'ddu', name: 'Pt. Deen Dayal Upadhyaya (DDU)', code: 'DDU', lineId: 'delhi-howrah', sequence: 4, avgPlatformWaitTime: 2, crowdedness: 'Medium' },
      { id: 'pnbe', name: 'Patna Junction (PNBE)', code: 'PNBE', lineId: 'delhi-howrah', sequence: 5, avgPlatformWaitTime: 5, crowdedness: 'High' },
      { id: 'hwh', name: 'Howrah Junction (HWH)', code: 'HWH', lineId: 'delhi-howrah', sequence: 6, avgPlatformWaitTime: 8, crowdedness: 'High' },
    ]
  },
  {
    id: 'chennai-blr',
    name: 'Southern Intercity Route (Chennai - Blr)',
    color: '#059669', // emerald-600
    borderColor: 'border-emerald-600',
    bgColor: 'bg-emerald-50',
    stations: [
      { id: 'mas', name: 'MGR Chennai Central (MAS)', code: 'MAS', lineId: 'chennai-blr', sequence: 1, avgPlatformWaitTime: 4, crowdedness: 'High' },
      { id: 'ajj', name: 'Arakkonam Junction (AJJ)', code: 'AJJ', lineId: 'chennai-blr', sequence: 2, avgPlatformWaitTime: 2, crowdedness: 'Medium' },
      { id: 'kpd', name: 'Katpadi Junction (KPD)', code: 'KPD', lineId: 'chennai-blr', sequence: 3, avgPlatformWaitTime: 3, crowdedness: 'Medium' },
      { id: 'jtj', name: 'Jolarpettai Junction (JTJ)', code: 'JTJ', lineId: 'chennai-blr', sequence: 4, avgPlatformWaitTime: 2, crowdedness: 'Low' },
      { id: 'bwt', name: 'Bangarapet Junction (BWT)', code: 'BWT', lineId: 'chennai-blr', sequence: 5, avgPlatformWaitTime: 3, crowdedness: 'Medium' },
      { id: 'sbc', name: 'KSR Bengaluru City (SBC)', code: 'SBC', lineId: 'chennai-blr', sequence: 6, avgPlatformWaitTime: 5, crowdedness: 'High' },
    ]
  }
];

// Helper to generate typical, highly realistic Indian Railways coach layouts
// Mail/Express trains typically have general second class unreserved layout at both front & end
export const generateIndianCarriages = (trainNumber: string, trainName: string): Carriage[] => {
  const isRajdhani = trainName.toLowerCase().includes('rajdhani');
  const isVandeBharat = trainName.toLowerCase().includes('vande');
  const isShatabdi = trainName.toLowerCase().includes('shatabdi');

  // Let's create an authentic rake structure:
  // e.g. General Coaches (GS), Sleeper Coaches (SL), AC 3 Tier (3A), AC 2 Tier (2A), Executive / Chair Car (CC)
  const carriages: Carriage[] = [];
  
  if (isRajdhani) {
    // Premium Rajdhani: Pure AC rake (no GS or SL, only 3A, 2A, First AC)
    // Front power car / Luggage (E1) -> AC 3 Tier (B1-B4) -> AC 2 Tier (A1-A2) -> First AC (H1) -> Power car/End
    const configs: { code: string; type: Carriage['classType']; cap: number; platform: Carriage['platformZone'] }[] = [
      { code: 'B1', type: 'AC 3 Tier (3A)', cap: 64, platform: 'B' },
      { code: 'B2', type: 'AC 3 Tier (3A)', cap: 64, platform: 'C' },
      { code: 'B3', type: 'AC 3 Tier (3A)', cap: 64, platform: 'D' },
      { code: 'A1', type: 'AC 2 Tier (2A)', cap: 52, platform: 'E' },
      { code: 'A2', type: 'AC 2 Tier (2A)', cap: 52, platform: 'F' },
      { code: 'H1', type: 'AC 2 Tier (2A)', cap: 24, platform: 'G' },
    ];
    
    configs.forEach((cfg, idx) => {
      // Rajdhani AC classes are usually well-booked but updated continuously
      // AC classes typically have around 5% to 15% empty berths for general RAC / on-board clearance
      const occupied = Math.round(cfg.cap * (0.8 + Math.random() * 0.16));
      carriages.push({
        id: idx + 1,
        coachCode: cfg.code,
        capacity: cfg.cap,
        occupiedSeats: Math.min(cfg.cap, occupied),
        classType: cfg.type,
        platformZone: cfg.platform,
        accessibility: idx === 0 || idx === 3,
        luggageSpace: 'High'
      });
    });
  } else if (isVandeBharat || isShatabdi) {
    // Chair car rakes: AC Chair Car (CC) & Executive Class (EC) + Ladies Only general equivalent
    const configs: { code: string; type: Carriage['classType']; cap: number; platform: Carriage['platformZone'] }[] = [
      { code: 'C1', type: 'AC Chair Car (CC)', cap: 78, platform: 'A' },
      { code: 'C2', type: 'AC Chair Car (CC)', cap: 78, platform: 'B' },
      { code: 'C3', type: 'AC Chair Car (CC)', cap: 78, platform: 'C' },
      { code: 'L-C4', type: 'Ladies Special (L-GS)', cap: 78, platform: 'D' },
      { code: 'E1', type: 'AC Chair Car (CC)', cap: 56, platform: 'E' }, // Executive
      { code: 'C5', type: 'AC Chair Car (CC)', cap: 78, platform: 'F' },
    ];
    
    configs.forEach((cfg, idx) => {
      const occupied = Math.round(cfg.cap * (0.65 + Math.random() * 0.25));
      carriages.push({
        id: idx + 1,
        coachCode: cfg.code,
        capacity: cfg.cap,
        occupiedSeats: Math.min(cfg.cap, occupied),
        classType: cfg.type,
        platformZone: cfg.platform,
        accessibility: idx === 1 || idx === 4,
        luggageSpace: 'Medium'
      });
    });
  } else {
    // Typical Indian Mail/Express Rake:
    // Outer ends: GS (General unreserved) to Sandwich:
    // GS1 (Engine side), GS2 -> S1, S2, S3, S4 (Sleeper) -> B1, B2 (AC 3T) -> A1 (AC 2T) -> GS3, GS4 (End)
    const configs: { code: string; type: Carriage['classType']; cap: number; platform: Carriage['platformZone']; luggage: Carriage['luggageSpace'] }[] = [
      { code: 'GS1', type: 'General Coach (GS)', cap: 90, platform: 'A', luggage: 'Medium' },
      { code: 'GS2', type: 'General Coach (GS)', cap: 90, platform: 'B', luggage: 'Low' },
      { code: 'S1', type: 'Sleeper Reserved (SL)', cap: 72, platform: 'C', luggage: 'High' },
      { code: 'S2', type: 'Sleeper Reserved (SL)', cap: 72, platform: 'D', luggage: 'High' },
      { code: 'S3', type: 'Sleeper Reserved (SL)', cap: 72, platform: 'E', luggage: 'Medium' },
      { code: 'B1', type: 'AC 3 Tier (3A)', cap: 64, platform: 'F', luggage: 'Medium' },
      { code: 'A1', type: 'AC 2 Tier (2A)', cap: 48, platform: 'G', luggage: 'High' }
    ];

    configs.forEach((cfg, idx) => {
      // General coaches are infamous for being overcapacity or extremely full in India! 
      // Let's reflect this realistically: GS coaches are 95-103% full, while AC classes are more structured.
      let occupancyFactor = 0.5;
      if (cfg.type === 'General Coach (GS)') {
        // High density! (LiDAR and overhead cameras counting standing space too!)
        occupancyFactor = 0.94; // Almost full, very few seat pockets left
      } else if (cfg.type === 'Sleeper Reserved (SL)') {
        occupancyFactor = 0.85; 
      } else {
        occupancyFactor = 0.68; // AC is cleaner/more vacant spots
      }

      const variance = (Math.random() - 0.5) * 0.15;
      const occupied = Math.round(cfg.cap * Math.max(0.2, Math.min(1.05, occupancyFactor + variance)));

      carriages.push({
        id: idx + 1,
        coachCode: cfg.code,
        capacity: cfg.cap,
        occupiedSeats: Math.min(cfg.cap, occupied),
        classType: cfg.type,
        platformZone: cfg.platform,
        accessibility: cfg.code === 'GS1' || cfg.code === 'S3' || cfg.code === 'A1',
        luggageSpace: cfg.luggage
      });
    });
  }

  return carriages;
};

// Expanded list of popular Indian trains to support rich search matching!
export const DETAILED_INDIAN_TRAINS: Omit<Train, 'carriages'>[] = [
  {
    id: 'tr-12952',
    trainNumber: '12952',
    name: 'Mumbai Rajdhani Express',
    lineId: 'delhi-mumbai',
    status: 'approaching',
    currentStationId: 'rtm',
    nextStationId: 'brc',
    timeToArrival: 3,
    direction: 'Downbound',
    fromStation: 'New Delhi (NDLS)',
    toStation: 'Mumbai Central (MMCT)',
    speedKmh: 122
  },
  {
    id: 'tr-12951',
    trainNumber: '12951',
    name: 'Mumbai Rajdhani Express (UP)',
    lineId: 'delhi-mumbai',
    status: 'docked',
    currentStationId: 'ndls',
    nextStationId: null,
    timeToArrival: 0,
    direction: 'Upbound',
    fromStation: 'Mumbai Central (MMCT)',
    toStation: 'New Delhi (NDLS)',
    speedKmh: 0
  },
  {
    id: 'tr-12302',
    trainNumber: '12302',
    name: 'Howrah Rajdhani Express',
    lineId: 'delhi-howrah',
    status: 'approaching',
    currentStationId: 'cnb',
    nextStationId: 'pryj',
    timeToArrival: 12,
    direction: 'Downbound',
    fromStation: 'New Delhi (NDLS)',
    toStation: 'Howrah Junction (HWH)',
    speedKmh: 115
  },
  {
    id: 'tr-12626',
    trainNumber: '12626',
    name: 'Kerala Express',
    lineId: 'delhi-howrah', // simulated via Delhi line section
    status: 'docked',
    currentStationId: 'pryj',
    nextStationId: 'ddu',
    timeToArrival: 0,
    direction: 'Downbound',
    fromStation: 'New Delhi (NDLS)',
    toStation: 'Trivandrum Central (TVC)',
    speedKmh: 0
  },
  {
    id: 'tr-12008',
    trainNumber: '12008',
    name: 'Chennai - Bengaluru Shatabdi Express',
    lineId: 'chennai-blr',
    status: 'approaching',
    currentStationId: 'kpd',
    nextStationId: 'jtj',
    timeToArrival: 5,
    direction: 'Downbound',
    fromStation: 'MGR Chennai Central (MAS)',
    toStation: 'KSR Bengaluru City (SBC)',
    speedKmh: 108
  },
  {
    id: 'tr-22436',
    trainNumber: '22436',
    name: 'Varanasi Vande Bharat Express',
    lineId: 'delhi-howrah',
    status: 'approaching',
    currentStationId: 'hndls',
    nextStationId: 'cnb',
    timeToArrival: 1,
    direction: 'Downbound',
    fromStation: 'New Delhi (NDLS)',
    toStation: 'Varanasi Junction (BSB)',
    speedKmh: 128
  },
  {
    id: 'tr-12802',
    trainNumber: '12802',
    name: 'Purushottam Express',
    lineId: 'delhi-howrah',
    status: 'docked',
    currentStationId: 'ddu',
    nextStationId: 'pnbe',
    timeToArrival: 0,
    direction: 'Downbound',
    fromStation: 'New Delhi (NDLS)',
    toStation: 'Puri Junction (PURI)',
    speedKmh: 0
  },
  {
    id: 'tr-16382',
    trainNumber: '16382',
    name: 'Kanyakumari Express',
    lineId: 'chennai-blr',
    status: 'approaching',
    currentStationId: 'bwt',
    nextStationId: 'sbc',
    timeToArrival: 8,
    direction: 'Upbound',
    fromStation: 'Kanyakumari (CAPE)',
    toStation: 'Pune Junction (PUNE)',
    speedKmh: 75
  },
  {
    id: 'tr-12137',
    trainNumber: '12137',
    name: 'Punjab Mail',
    lineId: 'delhi-mumbai',
    status: 'approaching',
    currentStationId: 'kota',
    nextStationId: 'rtm',
    timeToArrival: 15,
    direction: 'Downbound',
    fromStation: 'Chhatrapati Shivaji Maharaj T (CSMT)',
    toStation: 'Firozpur Cantt (FZR)',
    speedKmh: 82
  }
];

export const INITIAL_TRAINS: Train[] = DETAILED_INDIAN_TRAINS.map(t => ({
  ...t,
  carriages: generateIndianCarriages(t.trainNumber, t.name)
}));

export const getStatusColor = (percentage: number) => {
  if (percentage < 25) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
  if (percentage < 60) return 'text-sky-600 bg-sky-50 border-sky-200';
  if (percentage < 85) return 'text-amber-600 bg-amber-50 border-amber-200';
  return 'text-rose-600 bg-rose-50 border-rose-200';
};

export const getStatusProgressColor = (percentage: number) => {
  if (percentage < 25) return 'bg-emerald-500 hover:bg-emerald-600';
  if (percentage < 60) return 'bg-sky-500 hover:bg-sky-600';
  if (percentage < 85) return 'bg-amber-500 hover:bg-amber-600';
  return 'bg-rose-500 hover:bg-rose-600';
};

export const getStatusLabel = (percentage: number) => {
  if (percentage < 25) return 'Highly Vacant';
  if (percentage < 60) return 'Moderate Seats';
  if (percentage < 85) return 'Crowded / Standees';
  return 'Overcrowded (GS Rush)';
};

// Indian Railways has electronic display poles along the platform numbered from 1 to 24 matching coach position
// We describe these layout points appropriately
export const getPlatformZoneDescription = (zone: string) => {
  switch (zone) {
    case 'A': return 'Front Position. Near Indicator Board #1-3 (Near Main Entrance Gate & Foot-Over-Bridge 1)';
    case 'B': return 'Mid-Front Position. Near Indicator Board #4-6 (Adjacent to water coolers & escalators)';
    case 'C': return 'Center-Front Position. Near Indicator Board #7-9 (Adjacent to tea stall & parcel room)';
    case 'D': return 'Symmetry Center. Near Indicator Board #10-12 (Central main elevator block)';
    case 'E': return 'Center-Rear Position. Near Indicator Board #13-15 (Under the large digital overhead arrival banner)';
    case 'F': return 'Mid-Rear Position. Near Indicator Board #16-18 (Beside waiting lounge stairs)';
    case 'G': return 'Rear-End Position. Near Indicator Board #19-22 (Nearest to Foot-Over-Bridge 3 exit)';
    default: return `Indicator Section Zone ${zone}`;
  }
};
