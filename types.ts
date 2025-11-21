export enum PickType {
  ATS_HOME = 'ATS_HOME',
  ATS_AWAY = 'ATS_AWAY',
  OU_OVER = 'OU_OVER',
  OU_UNDER = 'OU_UNDER',
  ML_HOME = 'ML_HOME',
  ML_AWAY = 'ML_AWAY'
}

export enum GameStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  FINAL = 'FINAL'
}

export enum WeekStatus {
  OPEN = 'OPEN',
  LOCKED = 'LOCKED',
  SCORED = 'SCORED'
}

export interface Team {
  id: string;
  name: string;
  abbrev: string;
  logo: string;
  color: string;
  conference?: string;
}

export interface Game {
  id: string;
  weekId: number;
  homeTeamId: string;
  awayTeamId: string;
  startTime: string; // ISO string
  status: GameStatus;
  
  // Lines
  spread: number; // negative means home is favored usually, stored relative to home
  total: number;
  homeMl: number;
  awayMl: number;
  
  // Locking
  lockTime?: string; // ISO string, overrides Week deadline if present

  // Environment
  location?: string;
  weather?: string; // e.g. "Indoors", "Sunny 75F"

  // Scores
  homeScore?: number;
  awayScore?: number;
}

export interface Pick {
  id: string;
  userId: string;
  gameId: string;
  weekId: number;
  type: PickType;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  avatar: string;
}

export interface Week {
  id: number;
  label: string;
  status: WeekStatus;
  deadline: string;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  totalPoints: number;
  correctPicks: number;
  weeksPlayed: number;
}