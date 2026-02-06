
export interface Client {
  id: string;
  name: string;
  email: string;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  color: string;
  hourlyRate: number;
}

export interface TimeEntry {
  id: string;
  projectId: string;
  description: string;
  startTime: number; // timestamp
  endTime?: number; // timestamp
  isManual: boolean;
}

export interface Stats {
  today: number;
  thisWeek: number;
  thisMonth: number;
  totalEarnings: number;
}
