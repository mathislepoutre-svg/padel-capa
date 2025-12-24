import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { GeolocationService } from '../../services/geolocation.service';
import { AuthService } from '../../services/auth.service';
import { Party } from '../../models/party.model';

@Component({
  selector: 'app-explore',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './explore.component.html'
})
export class ExploreComponent implements OnInit {
  parties = signal<Party[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  joining = signal<string | null>(null);

  searchQuery = '';
  maxDistance = 20;
  minLevel = 1;
  maxLevel = 5;
  showFilters = false;
  activeFilter = 'all';

  constructor(
    private apiService: ApiService,
    private geoService: GeolocationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadParties();
  }

  async loadParties(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    const position = await this.geoService.getCurrentPosition();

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

    this.apiService.joinParty(partyId).subscribe({
      next: () => {
        this.joining.set(null);
        this.loadParties();
      },
      error: (err) => {
        this.joining.set(null);
        alert(err.error?.message || 'Impossible de rejoindre la partie');
      }
    });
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
      return 'bg-orange-50 text-orange-600';
    } else if (hour < 18) {
      return 'bg-indigo-50 text-indigo-600';
    } else {
      return 'bg-slate-100 text-slate-600';
    }
  }

  getPlacesLeft(party: Party): number {
    return party.maxPlayers - (party.players?.length || 0);
  }

  getPlacesStyle(party: Party): string {
    const places = this.getPlacesLeft(party);
    if (places >= 2) {
      return 'bg-emerald-50 text-emerald-600';
    } else if (places === 1) {
      return 'bg-amber-50 text-amber-600';
    }
    return 'bg-slate-100 text-slate-500';
  }

  isUserInParty(party: Party): boolean {
    const userId = this.authService.currentUser()?.id;
    return party.players?.some(p => p.userId === userId) || false;
  }

  filteredParties(): Party[] {
    let result = this.parties();

    if (this.activeFilter === 'open') {
      result = result.filter(p => p.status === 'open');
    }

    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      result = result.filter(p =>
        p.location.toLowerCase().includes(query) ||
        p.creator?.firstName?.toLowerCase().includes(query) ||
        p.creator?.lastName?.toLowerCase().includes(query)
      );
    }

    return result;
  }
}
