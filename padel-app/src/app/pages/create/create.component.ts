import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { GeolocationService } from '../../services/geolocation.service';

@Component({
  selector: 'app-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create.component.html'
})
export class CreateComponent {
  location = '';
  dateValue = '';
  timeValue = '';
  requiredLevel = 3;
  matchType: 'amical' | 'competitif' = 'amical';
  notes = '';
  latitude?: number;
  longitude?: number;

  loading = signal(false);
  locationLoading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private apiService: ApiService,
    private geoService: GeolocationService,
    private router: Router
  ) {
    const now = new Date();
    now.setHours(now.getHours() + 2);
    this.dateValue = now.toISOString().split('T')[0];
    this.timeValue = now.toTimeString().slice(0, 5);
  }

  async getLocation(): Promise<void> {
    this.locationLoading.set(true);
    const position = await this.geoService.getCurrentPosition();
    this.locationLoading.set(false);

    if (position) {
      this.latitude = position.latitude;
      this.longitude = position.longitude;
    }
  }

  onSubmit(): void {
    if (!this.location || !this.dateValue || !this.timeValue) {
      this.error.set('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (!this.latitude || !this.longitude) {
      this.error.set('Veuillez obtenir votre position');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const dateTime = new Date(`${this.dateValue}T${this.timeValue}:00`);

    this.apiService.createParty({
      location: this.location,
      latitude: this.latitude,
      longitude: this.longitude,
      dateTime: dateTime.toISOString(),
      requiredLevel: this.requiredLevel,
      notes: this.notes || undefined
    }).subscribe({
      next: () => {
        this.router.navigate(['/explore']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Erreur lors de la creation');
      }
    });
  }
}
