export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username?: string;
  bio?: string;
  city: string;
  latitude: number;
  longitude: number;
  profilePicture?: string;
  declaredLevel: number;
  calculatedLevel?: number;
  levelReliability: 'low' | 'medium' | 'high' | 'verified';
  totalMatches: number;
  wins: number;
  losses: number;
  fairPlayScore: number;
  currentStreak: number;
  bestWinStreak: number;
  techniqueScore?: number;
  consistencyScore?: number;
  clutchScore?: number;
  cityRank?: number;
  globalRank?: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  totalMatches: number;
  wins: number;
  losses: number;
  winRate: number;
  fairPlayScore: number;
  calculatedLevel?: number;
  levelReliability: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  bio?: string;
  city: string;
  declaredLevel: number;
  latitude?: number;
  longitude?: number;
}

export interface AuthResponse {
  success: boolean;
  data: {
    token: string;
    user: User;
  };
}

export interface Badge {
  id: string;
  key: string;
  name: string;
  description: string;
  icon: string;
  category: 'progression' | 'activity' | 'skill' | 'social';
  createdAt: string;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeId: string;
  badge: Badge;
  progress: number;
  unlockedAt: string;
}

export interface LevelHistory {
  id: string;
  userId: string;
  calculatedLevel: number;
  techniqueScore?: number;
  consistencyScore?: number;
  clutchScore?: number;
  fairPlayScore?: number;
  totalMatches: number;
  wins: number;
  losses: number;
  levelReliability: string;
  createdAt: string;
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
  giver: {
    id: string;
    firstName: string;
    lastName: string;
    profilePicture?: string;
    totalMatches: number;
    levelReliability: string;
  };
  match: {
    id: string;
    playedAt: string;
  };
}

export interface Percentile {
  cityRank?: number;
  totalInCity: number;
  percentile: number;
}

export interface CityLeaderboardEntry {
  id: string;
  firstName: string;
  lastName: string;
  profilePicture?: string;
  calculatedLevel: number;
  levelReliability: string;
  totalMatches: number;
  wins: number;
  losses: number;
  cityRank?: number;
}

export interface MonthlyComparison {
  thisMonth: {
    level: number;
    matches: number;
    levelChange: number;
  };
  lastMonth: {
    level: number;
    matches: number;
  };
}

export interface FriendComparison {
  myRank: number;
  totalFriends: number;
  friends: Array<{
    id: string;
    firstName: string;
    lastName: string;
    profilePicture?: string;
    calculatedLevel: number;
    totalMatches: number;
    wins: number;
    losses: number;
  }>;
}

export interface UserRankings {
  cityRank?: number;
  globalRank?: number;
  percentile: Percentile | null;
  cityLeaderboard: CityLeaderboardEntry[];
  monthlyComparison: MonthlyComparison | null;
}

export interface BadgeProgress {
  badge: Badge;
  progress: number;
}

export interface UserBadgesResponse {
  earned: UserBadge[];
  progress: BadgeProgress[];
}
