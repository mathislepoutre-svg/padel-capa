import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';
import { Match } from '../models/party.model';
import { filter } from 'rxjs';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html'
})
export class LayoutComponent implements OnInit {
  nextMatch = signal<Match | null>(null);

  constructor(
    public authService: AuthService,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.loadNextMatch();
  }

  loadNextMatch(): void {
    this.apiService.getMyMatches().subscribe({
      next: (matches) => {
        const upcoming = matches
          .filter(m => m.status === 'pending')
          .sort((a, b) => new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime());
        this.nextMatch.set(upcoming[0] || null);
      },
      error: () => {
        this.nextMatch.set(null);
      }
    });
  }

  isActive(route: string): boolean {
    return this.router.url === route;
  }

  formatNextMatchDate(date: string): string {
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

  getPageTitle(): string {
    const url = this.router.url;
    const titles: { [key: string]: string } = {
      '/home': 'Accueil',
      '/explore': 'Explorer',
      '/matches': 'Mes Matchs',
      '/profile': 'Profil',
      '/create': 'Créer un match'
    };
    return titles[url] || 'PadelMatch';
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
}
