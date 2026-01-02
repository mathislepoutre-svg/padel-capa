import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Location } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Club } from '../../models/club.model';
import { Party } from '../../models/party.model';

@Component({
  selector: 'app-club-details',
  imports: [CommonModule, RouterLink],
  templateUrl: './club-details.html',
  standalone: true
})
export class ClubDetails implements OnInit {
  club = signal<Club | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    const clubId = this.route.snapshot.paramMap.get('id');
    if (clubId) {
      this.loadClub(clubId);
    } else {
      this.error.set('ID du club manquant');
      this.loading.set(false);
    }
  }

  loadClub(clubId: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.apiService.getClub(clubId).subscribe({
      next: (club) => {
        this.club.set(club);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Erreur lors du chargement du club:', err);
        this.error.set('Impossible de charger les détails du club');
        this.loading.set(false);
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  openWebsite(url: string): void {
    window.open(url, '_blank');
  }

  callPhone(phone: string): void {
    const cleanPhone = phone.replace(/\s/g, '');
    window.location.href = `tel:${cleanPhone}`;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getRatingStars(rating?: number): string {
    if (!rating) return '☆☆☆☆☆';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '★'.repeat(fullStars);
    if (hasHalfStar) stars += '½';
    stars += '☆'.repeat(5 - Math.ceil(rating));
    return stars;
  }
}
