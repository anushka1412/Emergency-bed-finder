
export interface BedAvailability {
  icu: number;
  general: number;
  ventilator: number;
  total: number;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  distance: string;
  phone: string;
  rating: number;
  availability: BedAvailability;
  lastUpdated: string;
  type: 'Public' | 'Private';
  tags: string[];
  mapUri?: string;
}

export interface TriageResult {
  severity: 'Low' | 'Medium' | 'High' | 'Emergency';
  recommendation: string;
  suggestedFacilityType: string;
}

export enum AppView {
  DASHBOARD = 'dashboard',
  SEARCH = 'search',
  TRIAGE = 'triage',
  SAVED = 'saved'
}
