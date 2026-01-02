import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { GeolocationService } from '../../services/geolocation.service';
import { Club } from '../../models/club.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create.component.html'
})
export class CreateComponent implements OnInit {
  selectedClubId = '';
  dateValue = '';
  timeValue = '';
  requiredLevel = 3;
  notes = '';

  // Player selection
  searchQuery = '';
  searchResults = signal<User[]>([]);
  selectedPlayers = signal<User[]>([]);
  searching = signal(false);

  clubs = signal<Club[]>([]);
  loading = signal(false);
  clubsLoading = signal(true);
  error = signal<string | null>(null);

  constructor(
    private apiService: ApiService,
    private geoService: GeolocationService,
    private router: Router
  ) {
    const now = new Date();
    now.setHours(now.getHours() + 2);
    this.dateValue = now.toISOString().split('T')[0];
    this.timeValue = now.toTimeString().slice(0, 5);
  }

  async ngOnInit(): Promise<void> {
    // Initialize geolocation
    await this.geoService.getCurrentPosition();
    this.loadClubs();
  }

  loadClubs(): void {
    const position = this.geoService.position();

    const params = position ? {
      latitude: position.latitude,
      longitude: position.longitude,
      maxDistance: 50
    } : {};

    this.apiService.getClubs(params).subscribe({
      next: (clubs) => {
        this.clubs.set(clubs);
        this.clubsLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading clubs:', err);
        this.clubsLoading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (!this.selectedClubId || !this.dateValue || !this.timeValue) {
      this.error.set('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const dateTime = new Date(`${this.dateValue}T${this.timeValue}:00`);

    // Validate date is not in the past
    const now = new Date();
    if (dateTime <= now) {
      this.error.set('La date et l\'heure doivent être dans le futur');
      this.loading.set(false);
      return;
    }

    // Validate date is not too far in the future (max 6 months)
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 6);
    if (dateTime > maxDate) {
      this.error.set('La date ne peut pas dépasser 6 mois dans le futur');
      this.loading.set(false);
      return;
    }

    const selectedClub = this.clubs().find(c => c.id === this.selectedClubId);

    if (!selectedClub) {
      this.error.set('Club non trouvé');
      this.loading.set(false);
      return;
    }

    this.apiService.createParty({
      clubId: selectedClub.id,
      location: selectedClub.name,
      latitude: selectedClub.latitude,
      longitude: selectedClub.longitude,
      dateTime: dateTime.toISOString(),
      requiredLevel: this.requiredLevel,
      notes: this.notes || undefined,
      invitedPlayerIds: this.selectedPlayers().map(p => p.id)
    }).subscribe({
      next: (party) => {
        this.loading.set(false);
        // Redirect to party details page
        this.router.navigate(['/party', party.id]);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Erreur lors de la creation');
      }
    });
  }

  onSearchPlayers(): void {
    if (this.searchQuery.length < 2) {
      this.searchResults.set([]);
      return;
    }

    this.searching.set(true);
    this.apiService.searchUsers(this.searchQuery).subscribe({
      next: (users) => {
        // Filter out already selected players
        const selectedIds = this.selectedPlayers().map(p => p.id);
        const filtered = users.filter(u => !selectedIds.includes(u.id));
        this.searchResults.set(filtered);
        this.searching.set(false);
      },
      error: (err) => {
        console.error('Error searching users:', err);
        this.searching.set(false);
      }
    });
  }

  addPlayer(player: User): void {
    // Check if party would be full (max 4 players including creator)
    if (this.selectedPlayers().length >= 3) {
      this.error.set('Maximum 3 joueurs supplémentaires (4 au total)');
      setTimeout(() => this.error.set(null), 3000);
      return;
    }

    this.selectedPlayers.update(players => [...players, player]);
    this.searchResults.update(results => results.filter(r => r.id !== player.id));
    this.searchQuery = '';
  }

  removePlayer(player: User): void {
    this.selectedPlayers.update(players => players.filter(p => p.id !== player.id));
  }
}
