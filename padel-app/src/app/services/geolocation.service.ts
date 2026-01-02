import { Injectable, signal } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';

export interface Position {
  latitude: number;
  longitude: number;
}

@Injectable({
  providedIn: 'root'
})
export class GeolocationService {
  private positionSignal = signal<Position | null>(null);
  private errorSignal = signal<string | null>(null);
  private loadingSignal = signal<boolean>(false);

  readonly position = this.positionSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();

  async getCurrentPosition(): Promise<Position | null> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    try {
      const permission = await Geolocation.checkPermissions();

      if (permission.location !== 'granted') {
        const request = await Geolocation.requestPermissions();
        if (request.location !== 'granted') {
          throw new Error('Permission de localisation refusee');
        }
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000
      });

      const pos: Position = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      };

      this.positionSignal.set(pos);
      this.loadingSignal.set(false);
      return pos;
    } catch (error: any) {
      // Set error message for user
      const errorMessage = error.message || 'Impossible d\'obtenir votre position';
      this.errorSignal.set(errorMessage);

      console.warn('Geolocation failed, using Lille as default:', error);

      // En cas d'erreur, utiliser Lille par défaut (où sont les clubs)
      const defaultPos: Position = {
        latitude: 50.6292,
        longitude: 3.0573
      };
      this.positionSignal.set(defaultPos);
      this.loadingSignal.set(false);
      return defaultPos;
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
