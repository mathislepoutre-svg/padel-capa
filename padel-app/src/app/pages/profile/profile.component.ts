import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { Match } from '../../models/party.model';
import {
  LevelHistory,
  Rating,
  UserBadgesResponse,
  UserRankings,
  FriendComparison
} from '../../models/user.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  matches = signal<Match[]>([]);
  levelHistory = signal<LevelHistory[]>([]);
  ratings = signal<Rating[]>([]);
  badges = signal<UserBadgesResponse | null>(null);
  rankings = signal<UserRankings | null>(null);
  friendComparison = signal<FriendComparison | null>(null);
  loading = signal(true);
  activeTab = signal<'overview' | 'stats' | 'badges' | 'rankings'>('overview');

  constructor(
    public authService: AuthService,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    const userId = this.authService.currentUser()?.id;
    if (!userId) {
      this.loading.set(false);
      return;
    }

    forkJoin({
      matches: this.apiService.getMyMatches(),
      levelHistory: this.apiService.getUserLevelHistory(userId, 30),
      ratings: this.apiService.getUserRatings(userId),
      badges: this.apiService.getUserBadges(userId),
      rankings: this.apiService.getUserRankings(userId),
      friendComparison: this.apiService.compareWithFriends(userId)
    }).subscribe({
      next: (data) => {
        this.matches.set(data.matches);
        this.levelHistory.set(data.levelHistory);
        this.ratings.set(data.ratings);
        this.badges.set(data.badges);
        this.rankings.set(data.rankings);
        this.friendComparison.set(data.friendComparison);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  getWinRate(): number {
    const user = this.authService.currentUser();
    if (!user || !user.totalMatches || user.totalMatches === 0 || !user.wins) return 0;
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

  getStreakColor(): string {
    const streak = this.authService.currentUser()?.currentStreak || 0;
    if (streak >= 3) return 'text-emerald-600';
    if (streak <= -3) return 'text-red-500';
    return 'text-slate-600';
  }

  getStreakBgColor(): string {
    const streak = this.authService.currentUser()?.currentStreak || 0;
    if (streak >= 3) return 'bg-emerald-50';
    if (streak <= -3) return 'bg-red-50';
    return 'bg-slate-50';
  }

  getStreakText(): string {
    const streak = this.authService.currentUser()?.currentStreak || 0;
    if (streak === 0) return 'Aucune série';
    if (streak > 0) return `${streak} victoires`;
    return `${Math.abs(streak)} défaites`;
  }

  getBadgesByCategory(category: string) {
    return this.badges()?.earned.filter(ub => ub.badge.category === category) || [];
  }

  getBadgeProgressByCategory(category: string) {
    return this.badges()?.progress.filter(bp => bp.badge.category === category) || [];
  }

  logout(): void {
    this.authService.logout();
  }
}
