import { Party } from './party.model';

export interface Club {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  phone?: string;
  description?: string;
  totalCourts: number;
  website?: string;
  rating?: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  parties?: Party[];
  distance?: number;
  _count?: {
    parties: number;
  };
}

export interface SearchClubsParams {
  city?: string;
  latitude?: number;
  longitude?: number;
  maxDistance?: number;
}
