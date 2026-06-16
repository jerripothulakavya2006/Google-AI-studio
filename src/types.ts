export interface Station {
  id: string;
  name: string;
  code: string; // e.g., NDLS, HWH, BCT
  lineId: string;
  sequence: number;
  avgPlatformWaitTime: number; // in mins
  crowdedness: 'Low' | 'Medium' | 'High';
}

export interface TrainLine {
  id: string;
  name: string;
  color: string; // Tailwind hex or class name
  borderColor: string;
  bgColor: string;
  stations: Station[];
}

export interface Carriage {
  id: number; // Carriage number
  coachCode: string; // e.g., GS1, GS2, S1, S2, B1, A1
  capacity: number; // Max capacity
  occupiedSeats: number; // Seats occupied
  classType: 'General Coach (GS)' | 'Sleeper Reserved (SL)' | 'AC 3 Tier (3A)' | 'AC 2 Tier (2A)' | 'AC Chair Car (CC)' | 'Ladies Special (L-GS)';
  platformZone: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'; // Part of platform aligning with this carriage
  accessibility: boolean; // Accessible features
  luggageSpace: 'Low' | 'Medium' | 'High';
}

export interface Train {
  id: string; // unique ID
  trainNumber: string; // e.g., "12952"
  name: string; // e.g., "Mumbai Rajdhani Express"
  lineId: string; // corresponding route
  status: 'approaching' | 'docked' | 'departed';
  currentStationId: string;
  nextStationId: string | null;
  timeToArrival: number; // in minutes (0 if docked)
  direction: 'Upbound' | 'Downbound';
  carriages: Carriage[];
  fromStation: string;
  toStation: string;
  speedKmh: number; // simulated current speed
}

export interface BoardingRecommendation {
  carriageId: number;
  coachCode: string;
  emptySeats: number;
  crowdPercentage: number;
  platformZone: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  suitabilityScore: number; // 0 to 100 rating
  classType: Carriage['classType'];
}

