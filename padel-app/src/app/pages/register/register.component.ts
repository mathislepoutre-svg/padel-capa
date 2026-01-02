import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { GeolocationService } from '../../services/geolocation.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  email = '';
  password = '';
  confirmPassword = '';
  firstName = '';
  lastName = '';
  city = '';
  declaredLevel = 3;
  latitude?: number;
  longitude?: number;

  loading = signal(false);
  error = signal<string | null>(null);
  locationLoading = signal(false);

  levels = [
    { value: 1, label: '1.0 - Débutant' },
    { value: 1.5, label: '1.5 - Débutant' },
    { value: 2, label: '2.0 - Débutant +' },
    { value: 2.5, label: '2.5 - Débutant +' },
    { value: 3, label: '3.0 - Élémentaire' },
    { value: 3.5, label: '3.5 - Élémentaire' },
    { value: 4, label: '4.0 - Intermédiaire' },
    { value: 4.5, label: '4.5 - Intermédiaire' },
    { value: 5, label: '5.0 - Intermédiaire +' },
    { value: 5.5, label: '5.5 - Intermédiaire +' },
    { value: 6, label: '6.0 - Avancé' },
    { value: 6.5, label: '6.5 - Avancé' },
    { value: 7, label: '7.0 - Avancé +' },
    { value: 7.5, label: '7.5 - Avancé +' },
    { value: 8, label: '8.0 - Expert' },
    { value: 8.5, label: '8.5 - Expert' },
    { value: 9, label: '9.0 - Expert +' },
    { value: 9.5, label: '9.5 - Expert +' },
    { value: 10, label: '10.0 - Élite' }
  ];

  constructor(
    private authService: AuthService,
    private geoService: GeolocationService,
    private router: Router
  ) {}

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
    if (!this.email || !this.password || !this.firstName || !this.lastName || !this.city) {
      this.error.set('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error.set('Les mots de passe ne correspondent pas');
      return;
    }

    if (this.password.length < 8) {
      this.error.set('Le mot de passe doit contenir au moins 8 caracteres');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.authService.register({
      email: this.email,
      password: this.password,
      firstName: this.firstName,
      lastName: this.lastName,
      city: this.city,
      declaredLevel: this.declaredLevel,
      latitude: this.latitude,
      longitude: this.longitude
    }).subscribe({
      next: () => {
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Erreur lors de l\'inscription');
      }
    });
  }
}
