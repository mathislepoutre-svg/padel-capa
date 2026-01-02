import { User } from './user.model';

export interface Party {
  id: string;
  creatorId: string;
  creator?: User;
  location: string;
  latitude: number;
  longitude: number;
  dateTime: string;
  requiredLevel: number;
  notes?: string;
  status: 'open' | 'full' | 'completed' | 'cancelled';
  maxPlayers: number;
  players?: PartyPlayer[];
  match?: Match;
  createdAt: string;
  updatedAt: string;
  distance?: number;
}

export interface PartyPlayer {
  id: string;
  partyId: string;
  userId: string;
  user?: User;
  joinedAt: string;
}

export interface Match {
  id: string;
  partyId: string;
  party?: Party;
  set1Team1?: number;
  set1Team2?: number;
  set2Team1?: number;
  set2Team2?: number;
  set3Team1?: number;
  set3Team2?: number;
  scoreValidated: boolean;
  validationCount: number;
  status: 'pending' | 'validated' | 'disputed';
  players?: MatchPlayer[];
  playedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface MatchPlayer {
  id: string;
  matchId: string;
  userId: string;
  user?: User;
  team: 1 | 2;
  won?: boolean;
  hasValidatedScore: boolean;
  hasRated: boolean;
}

export interface Rating {
  id: string;
  matchId: string;
  giverId: string;
  receiverId: string;
  technicalLevel: number;
  fairPlay: number;
  isAberrant: boolean;
  weight: number;
  createdAt: string;
}

export interface CreatePartyRequest {
  clubId?: string;
  location: string;
  latitude: number;
  longitude: number;
  dateTime: string;
  requiredLevel: number;
  notes?: string;
  invitedPlayerIds?: string[];
}

export interface SearchPartiesParams {
  latitude?: number;
  longitude?: number;
  maxDistance?: number;
  minLevel?: number;
  maxLevel?: number;
  fromDate?: string;
  toDate?: string;
  onlyReliablePlayers?: boolean;
}

export interface ValidateScoreRequest {
  set1Team1: number;
  set1Team2: number;
  set2Team1: number;
  set2Team2: number;
  set3Team1?: number;
  set3Team2?: number;
}

export interface RatePlayerRequest {
  recipientId: string;
  technicalLevel: number;
  fairPlay: number;
}
