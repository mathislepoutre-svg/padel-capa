import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { Match } from '../../models/party.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  matches = signal<Match[]>([]);
  loading = signal(true);

  constructor(
    public authService: AuthService,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.apiService.getMyMatches().subscribe({
      next: (matches) => {
        this.matches.set(matches);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  getWinRate(): number {
    const user = this.authService.currentUser();
    if (!user || user.totalMatches === 0) return 0;
    return Math.round((user.wins / user.totalMatches) * 100);
  }

  getReliabilityPercent(): number {
    const reliability = this.authService.currentUser()?.levelReliability;
    switch (reliability) {
      case 'verified': return 100;
      case 'high': return 85;
      case 'medium': return 60;
      default: return 30;
    }
  }

  getReliabilityColor(): string {
    const reliability = this.authService.currentUser()?.levelReliability;
    switch (reliability) {
      case 'verified': return 'text-emerald-600';
      case 'high': return 'text-emerald-600';
      case 'medium': return 'text-amber-600';
      default: return 'text-slate-500';
    }
  }

  getMatchResult(match: Match): 'win' | 'loss' | 'pending' {
    if (match.status !== 'validated') return 'pending';
    const userId = this.authService.currentUser()?.id;
    const player = match.players?.find(p => p.userId === userId);
    if (!player) return 'pending';
    return player.won ? 'win' : 'loss';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short'
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
