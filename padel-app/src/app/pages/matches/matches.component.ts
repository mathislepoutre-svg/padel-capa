import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Match, MatchPlayer } from '../../models/party.model';

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './matches.component.html'
})
export class MatchesComponent implements OnInit {
  matches = signal<Match[]>([]);
  loading = signal(true);
  selectedMatch = signal<Match | null>(null);

  // Score validation
  scores: { [key: string]: number } = {
    set1Team1: 0, set1Team2: 0,
    set2Team1: 0, set2Team2: 0,
    set3Team1: 0, set3Team2: 0
  };
  validating = signal(false);

  // Rating
  ratingMatch = signal<Match | null>(null);
  ratingPlayer = signal<MatchPlayer | null>(null);
  technicalLevel = 3;
  fairPlay = 5;
  submittingRating = signal(false);

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches(): void {
    this.apiService.getMyMatches().subscribe({
      next: (matches) => {
        this.matches.set(matches);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getMyPlayer(match: Match): MatchPlayer | undefined {
    const userId = this.authService.currentUser()?.id;
    return match.players?.find(p => p.userId === userId);
  }

  needsScoreValidation(match: Match): boolean {
    const myPlayer = this.getMyPlayer(match);
    return match.status === 'pending' && !myPlayer?.hasValidatedScore;
  }

  needsRating(match: Match): boolean {
    const myPlayer = this.getMyPlayer(match);
    return match.scoreValidated && !myPlayer?.hasRated;
  }

  getOpponents(match: Match): MatchPlayer[] {
    const myPlayer = this.getMyPlayer(match);
    if (!myPlayer) return [];
    return match.players?.filter(p => p.team !== myPlayer.team) || [];
  }

  openScoreValidation(match: Match): void {
    this.selectedMatch.set(match);
    if (match.set1Team1 !== undefined) {
      this.scores = {
        set1Team1: match.set1Team1 || 0,
        set1Team2: match.set1Team2 || 0,
        set2Team1: match.set2Team1 || 0,
        set2Team2: match.set2Team2 || 0,
        set3Team1: match.set3Team1 || 0,
        set3Team2: match.set3Team2 || 0
      };
    }
  }

  submitScore(): void {
    const match = this.selectedMatch();
    if (!match) return;

    this.validating.set(true);
    this.apiService.validateScore(match.id, this.scores as any).subscribe({
      next: () => {
        this.validating.set(false);
        this.selectedMatch.set(null);
        this.loadMatches();
      },
      error: (err) => {
        this.validating.set(false);
        alert(err.error?.message || 'Erreur lors de la validation');
      }
    });
  }

  openRating(match: Match, player: MatchPlayer): void {
    this.ratingMatch.set(match);
    this.ratingPlayer.set(player);
    this.technicalLevel = 3;
    this.fairPlay = 5;
  }

  submitRating(): void {
    const match = this.ratingMatch();
    const player = this.ratingPlayer();
    if (!match || !player) return;

    this.submittingRating.set(true);
    this.apiService.ratePlayer(match.id, {
      recipientId: player.userId,
      technicalLevel: this.technicalLevel,
      fairPlay: this.fairPlay
    }).subscribe({
      next: () => {
        this.submittingRating.set(false);
        this.ratingMatch.set(null);
        this.ratingPlayer.set(null);
        this.loadMatches();
      },
      error: (err) => {
        this.submittingRating.set(false);
        alert(err.error?.message || 'Erreur lors de la notation');
      }
    });
  }
}
