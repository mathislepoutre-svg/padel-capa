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
    { value: 1, label: 'Debutant' },
    { value: 2, label: 'Intermediaire' },
    { value: 3, label: 'Confirme' },
    { value: 4, label: 'Avance' },
    { value: 5, label: 'Expert' }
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

    if (this.password.length < 6) {
      this.error.set('Le mot de passe doit contenir au moins 6 caracteres');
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
