import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { GeolocationService } from '../../services/geolocation.service';
import { Match } from '../../models/party.model';
import { Club } from '../../models/club.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  nextMatch = signal<Match | null>(null);
  clubs = signal<Club[]>([]);
  loading = signal(true);
  clubsLoading = signal(true);

  constructor(
    public authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private geolocationService: GeolocationService
  ) {}

  async ngOnInit(): Promise<void> {
    this.loadNextMatch();
    // Initialize geolocation first
    await this.geolocationService.getCurrentPosition();
    this.loadNearbyClubs();
  }

  loadNextMatch(): void {
    this.apiService.getMyMatches().subscribe({
      next: (matches) => {
        const upcoming = matches
          .filter(m => m.status === 'pending')
          .sort((a, b) => new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime());
        this.nextMatch.set(upcoming[0] || null);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  loadNearbyClubs(): void {
    this.clubsLoading.set(true);
    const position = this.geolocationService.position();

    if (position) {
      this.apiService.getClubs({
        latitude: position.latitude,
        longitude: position.longitude,
        maxDistance: 50
      }).subscribe({
        next: (clubs) => {
          this.clubs.set(clubs.slice(0, 5)); // Afficher max 5 clubs
          this.clubsLoading.set(false);
        },
        error: (err) => {
          console.error('Erreur lors du chargement des clubs:', err);
          this.clubsLoading.set(false);
        }
      });
    } else {
      // Fallback: charger tous les clubs
      this.apiService.getClubs().subscribe({
        next: (clubs) => {
          this.clubs.set(clubs.slice(0, 5));
          this.clubsLoading.set(false);
        },
        error: (err) => {
          console.error('Erreur lors du chargement des clubs:', err);
          this.clubsLoading.set(false);
        }
      });
    }
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    const name = this.authService.currentUser()?.firstName || '';
    if (hour < 12) return `Bonjour, ${name}`;
    if (hour < 18) return `Bon apres-midi, ${name}`;
    return `Bonsoir, ${name}`;
  }

  formatDate(date: string): string {
    const d = new Date(date);
    const today = new Date();
    const isToday = d.toDateString() === today.toDateString();

    if (isToday) {
      return `Aujourd'hui, ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
    }

    return d.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getWinRate(): number {
    const user = this.authService.currentUser();
    if (!user || !user.totalMatches || user.totalMatches === 0 || !user.wins) return 0;
    return Math.round((user.wins / user.totalMatches) * 100);
  }

  getLevelLabel(level: number): string {
    const labels: { [key: number]: string } = {
      1: 'Débutant',
      1.5: 'Débutant',
      2: 'Débutant +',
      2.5: 'Débutant +',
      3: 'Élémentaire',
      3.5: 'Élémentaire',
      4: 'Intermédiaire',
      4.5: 'Intermédiaire',
      5: 'Intermédiaire +',
      5.5: 'Intermédiaire +',
      6: 'Avancé',
      6.5: 'Avancé',
      7: 'Avancé +',
      7.5: 'Avancé +',
      8: 'Expert',
      8.5: 'Expert',
      9: 'Expert +',
      9.5: 'Expert +',
      10: 'Élite'
    };
    return labels[level] || `Niveau ${level}`;
  }

  openMatchDetail(): void {
    this.router.navigate(['/matches']);
  }
}
