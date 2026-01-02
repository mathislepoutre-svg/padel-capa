import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { GeolocationService } from '../../services/geolocation.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Party } from '../../models/party.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './explore.component.html'
})
export class ExploreComponent implements OnInit {
  activeTab = signal<'players' | 'parties'>('players');

  // Parties
  parties = signal<Party[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  joining = signal<string | null>(null);

  // Players
  players = signal<User[]>([]);
  playersLoading = signal(false);
  playersError = signal<string | null>(null);

  searchQuery = '';
  maxDistance = 20;
  minLevel = 1;
  maxLevel = 10;
  showFilters = false;
  timeFilter = signal<'all' | 'today' | 'week'>('all');

  constructor(
    private apiService: ApiService,
    private geoService: GeolocationService,
    public authService: AuthService,
    private toastService: ToastService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.geoService.getCurrentPosition();
    this.loadParties();
    this.loadPlayers();
  }

  switchTab(tab: 'players' | 'parties'): void {
    this.activeTab.set(tab);
  }

  loadPlayers(): void {
    this.playersLoading.set(true);
    this.playersError.set(null);

    // For now, load all players by searching with empty query
    // In a real app, you might want to add geolocation filtering
    this.apiService.searchUsers('').subscribe({
      next: (users) => {
        // Filter out current user
        const currentUserId = this.authService.currentUser()?.id;
        this.players.set(users.filter(u => u.id !== currentUserId));
        this.playersLoading.set(false);
      },
      error: (err) => {
        this.playersError.set(err.error?.message || 'Erreur lors du chargement des joueurs');
        this.playersLoading.set(false);
      }
    });
  }

  async loadParties(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    const position = this.geoService.position();

    this.apiService.searchParties({
      latitude: position?.latitude,
      longitude: position?.longitude,
      maxDistance: this.maxDistance,
      minLevel: this.minLevel,
      maxLevel: this.maxLevel
    }).subscribe({
      next: (parties) => {
        this.parties.set(parties);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors du chargement');
        this.loading.set(false);
      }
    });
  }

  joinParty(partyId: string): void {
    this.joining.set(partyId);

    this.apiService.requestToJoinParty(partyId).subscribe({
      next: () => {
        this.joining.set(null);
        this.toastService.success('Demande envoyée ! Le créateur de la partie sera notifié.');
        this.loadParties();
      },
      error: (err) => {
        this.joining.set(null);
        this.toastService.error(err.error?.message || 'Impossible d\'envoyer la demande');
      }
    });
  }

  onSearchChange(): void {
    // Search is handled in filteredParties()
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  applyFilters(): void {
    this.loadParties();
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.maxDistance = 20;
    this.minLevel = 1;
    this.maxLevel = 10;
    this.timeFilter.set('all');
    this.showFilters = false;
    this.loadParties();
  }

  setTimeFilter(filter: 'all' | 'today' | 'week'): void {
    this.timeFilter.set(filter);
  }

  hasActiveFilters(): boolean {
    return this.searchQuery !== '' ||
           this.maxDistance !== 20 ||
           this.minLevel !== 1 ||
           this.maxLevel !== 10 ||
           this.timeFilter() !== 'all';
  }

  formatDateShort(date: string): string {
    const d = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (d.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    }
    if (d.toDateString() === tomorrow.toDateString()) {
      return 'Demain';
    }

    return d.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'short'
    });
  }

  formatTime(date: string): string {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getDateIconStyle(date: string): string {
    const d = new Date(date);
    const hour = d.getHours();

    if (hour < 12) {
      return 'bg-orange-100 text-orange-600 border border-orange-200';
    } else if (hour < 18) {
      return 'bg-indigo-100 text-indigo-600 border border-indigo-200';
    } else {
      return 'bg-purple-100 text-purple-600 border border-purple-200';
    }
  }

  getPlacesLeft(party: Party): number {
    return party.maxPlayers - (party.players?.length || 0);
  }

  getPlacesStyle(party: Party): string {
    const places = this.getPlacesLeft(party);
    if (places >= 2) {
      return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
    } else if (places === 1) {
      return 'bg-amber-100 text-amber-700 border border-amber-200';
    }
    return 'bg-slate-200 text-slate-600';
  }

  isUserInParty(party: Party): boolean {
    const userId = this.authService.currentUser()?.id;
    return party.players?.some(p => p.userId === userId) || false;
  }

  filteredParties(): Party[] {
    let result = this.parties();

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      result = result.filter(p =>
        p.location?.toLowerCase().includes(query) ||
        p.creator?.firstName?.toLowerCase().includes(query) ||
        p.creator?.lastName?.toLowerCase().includes(query)
      );
    }

    // Filter by time
    if (this.timeFilter() !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() + 7);

      result = result.filter(p => {
        const partyDate = new Date(p.dateTime);

        if (this.timeFilter() === 'today') {
          return partyDate >= today && partyDate < new Date(today.getTime() + 24 * 60 * 60 * 1000);
        } else if (this.timeFilter() === 'week') {
          return partyDate >= today && partyDate < weekEnd;
        }
        return true;
      });
    }

    // Filter by status (only open parties)
    result = result.filter(p => p.status === 'open');

    return result;
  }

  filteredPlayers(): User[] {
    let result = this.players();

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      result = result.filter(p =>
        p.firstName?.toLowerCase().includes(query) ||
        p.lastName?.toLowerCase().includes(query) ||
        p.city?.toLowerCase().includes(query) ||
        p.username?.toLowerCase().includes(query)
      );
    }

    // Filter by level
    result = result.filter(p => {
      const level = p.calculatedLevel || p.declaredLevel;
      return level >= this.minLevel && level <= this.maxLevel;
    });

    return result;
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

  getWinRate(user: User): number {
    if (!user.totalMatches || user.totalMatches === 0) return 0;
    return Math.round((user.wins / user.totalMatches) * 100);
  }
}
