import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Match, MatchPlayer, Party, ValidateScoreRequest } from '../../models/party.model';

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './matches.component.html'
})
export class MatchesComponent implements OnInit {
  parties = signal<Party[]>([]);
  matches = signal<Match[]>([]);
  loading = signal(true);
  selectedMatch = signal<Match | null>(null);
  activeTab: 'parties' | 'matches' = 'parties';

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
  showRatingGuide = signal(false);

  // Niveau technique labels
  getTechnicalLevelLabel(level: number): string {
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

  getTechnicalLevelDescription(level: number): string {
    const descriptions: { [key: number]: string } = {
      1: 'Complètement nouveau au padel. Apprentissage des coups de base et règles',
      1.5: 'Commence à jouer. En train d\'apprendre à placer mes coups',
      2: 'À l\'aise avec les effets de base (lift/slice). Service correct',
      2.5: 'Joue à 2 vitesses. Mise en place d\'une tactique de jeu',
      3: 'Plus régulier. Commence à bouger avec mon partenaire',
      3.5: 'Contrôle minimal de la balle. Remonte quelques balles',
      4: 'Balle après rebond vitre (3m). Bonne condition physique',
      4.5: 'Jolis smashes. Adapte mon jeu à mon partenaire',
      5: 'Joue avec les effets. Remonte les services avec précision',
      5.5: 'Défend avec tous les coups. Amène l\'adversaire à la faute',
      6: 'Joue toutes vitesses. Anticipe la majorité des actions',
      6.5: 'Remonte presque toutes les balles. Coordination parfaite',
      7: 'Remonte balles double vitre. Mobilise parfaitement les effets',
      7.5: 'Gère partenaire et adversaire. Circuits P700',
      8: 'Mobilise tous les coups (efficacité, direction, profondeur)',
      8.5: 'Service gagnant. Tactique avancée. Top circuits',
      9: 'Tous les coups efficaces. Classement P10 France. 1/4-1/2 WPT',
      9.5: 'Haut niveau international. Régulièrement en phase finale',
      10: 'Top 10 FIP Europe. Top 100 WPT monde professionnel'
    };
    return descriptions[level] || '';
  }

  getTechnicalLevelColor(level: number): string {
    if (level <= 2.5) return 'bg-emerald-500';  // Débutant
    if (level <= 5.5) return 'bg-blue-500';      // Intermédiaire
    if (level <= 7.5) return 'bg-orange-500';    // Avancé
    if (level <= 8.5) return 'bg-red-500';       // Expert
    return 'bg-purple-600';                       // Elite/Légende
  }

  getFairPlayLabel(level: number): string {
    const labels: { [key: number]: string } = {
      1: 'Très mauvais',
      2: 'Mauvais',
      3: 'Correct',
      4: 'Bon',
      5: 'Excellent'
    };
    return labels[level] || `${level}`;
  }

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadParties();
    this.loadMatches();
  }

  loadParties(): void {
    this.apiService.getMyParties().subscribe({
      next: (parties) => {
        this.parties.set(parties);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  loadMatches(): void {
    this.apiService.getMyMatches().subscribe({
      next: (matches) => {
        this.matches.set(matches);
      },
      error: (err) => console.error('Error loading matches:', err)
    });
  }

  viewParty(partyId: string): void {
    this.router.navigate(['/party', partyId]);
  }

  formatPartyDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  }

  formatPartyTime(date: string): string {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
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

    const scoreRequest: ValidateScoreRequest = {
      set1Team1: this.scores['set1Team1'] || 0,
      set1Team2: this.scores['set1Team2'] || 0,
      set2Team1: this.scores['set2Team1'] || 0,
      set2Team2: this.scores['set2Team2'] || 0,
      set3Team1: this.scores['set3Team1'] || 0,
      set3Team2: this.scores['set3Team2'] || 0
    };

    this.validating.set(true);
    this.apiService.validateScore(match.id, scoreRequest).subscribe({
      next: () => {
        this.validating.set(false);
        this.selectedMatch.set(null);
        this.loadMatches();
      },
      error: (err) => {
        this.validating.set(false);
        this.toastService.error(err.error?.message || 'Erreur lors de la validation');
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
        this.toastService.error(err.error?.message || 'Erreur lors de la notation');
      }
    });
  }

  getTeam1Players(match: Match): MatchPlayer[] {
    return match.players?.filter(p => p.team === 1) || [];
  }

  getTeam2Players(match: Match): MatchPlayer[] {
    return match.players?.filter(p => p.team === 2) || [];
  }

  getTeam1Won(match: Match): boolean {
    const team1Players = this.getTeam1Players(match);
    return team1Players.length > 0 && (team1Players[0].won || false);
  }

  getMatchScore(match: Match): { team1Sets: number; team2Sets: number } {
    let team1Sets = 0;
    let team2Sets = 0;

    // Set 1
    const set1T1 = match.set1Team1 ?? 0;
    const set1T2 = match.set1Team2 ?? 0;
    if (match.set1Team1 != null && match.set1Team2 != null) {
      if (set1T1 > set1T2) team1Sets++;
      else if (set1T2 > set1T1) team2Sets++;
    }

    // Set 2
    const set2T1 = match.set2Team1 ?? 0;
    const set2T2 = match.set2Team2 ?? 0;
    if (match.set2Team1 != null && match.set2Team2 != null) {
      if (set2T1 > set2T2) team1Sets++;
      else if (set2T2 > set2T1) team2Sets++;
    }

    // Set 3
    const set3T1 = match.set3Team1 ?? 0;
    const set3T2 = match.set3Team2 ?? 0;
    if (match.set3Team1 != null && match.set3Team2 != null) {
      if (set3T1 > set3T2) team1Sets++;
      else if (set3T2 > set3T1) team2Sets++;
    }

    return { team1Sets, team2Sets };
  }
}
