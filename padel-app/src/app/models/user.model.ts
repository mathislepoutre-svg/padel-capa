export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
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
  city: string;
  declaredLevel: number;
  latitude?: number;
  longitude?: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}
