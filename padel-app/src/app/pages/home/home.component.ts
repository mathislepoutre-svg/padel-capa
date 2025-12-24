import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { Match } from '../../models/party.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  nextMatch = signal<Match | null>(null);
  loading = signal(true);

  constructor(
    public authService: AuthService,
    private apiService: ApiService,
    private router: Router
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
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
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
    if (!user || user.totalMatches === 0) return 0;
    return Math.round((user.wins / user.totalMatches) * 100);
  }

  getLevelLabel(level: number): string {
    const labels = ['', 'Debutant', 'Intermediaire', 'Confirme', 'Avance', 'Expert'];
    return labels[level] || `Niveau ${level}`;
  }

  openMatchDetail(): void {
    this.router.navigate(['/matches']);
  }
}
