import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Party } from '../../models/party.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-party-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './party-details.component.html'
})
export class PartyDetailsComponent implements OnInit {
  party = signal<Party | null>(null);
  requests = signal<any[]>([]);
  loading = signal(true);
  loadingRequests = signal(false);
  error = signal<string | null>(null);
  joining = signal(false);
  selectedUser = signal<User | null>(null);
  showProfileModal = signal(false);
  processingRequestId = signal<string | null>(null);

  // Player management
  showAddPlayerModal = signal(false);
  searchQuery = '';
  searchResults = signal<User[]>([]);
  searching = signal(false);
  addingPlayer = signal(false);
  removingPlayerId = signal<string | null>(null);

  // Follow system
  followingStatus = signal<Map<string, boolean>>(new Map());
  followLoading = signal<string | null>(null);

  Array = Array; // Pour utiliser Array.from dans le template

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private apiService: ApiService,
    public authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    const partyId = this.route.snapshot.paramMap.get('id');
    if (partyId) {
      this.loadParty(partyId);
    }
  }

  loadParty(partyId: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.apiService.getParty(partyId).subscribe({
      next: (party) => {
        this.party.set(party);
        this.loading.set(false);

        // Load requests if user is the creator
        if (this.isCreator()) {
          this.loadRequests(partyId);
        }
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors du chargement');
        this.loading.set(false);
      }
    });
  }

  loadRequests(partyId: string): void {
    this.loadingRequests.set(true);
    this.apiService.getPartyRequests(partyId).subscribe({
      next: (requests) => {
        this.requests.set(requests.filter((r: any) => r.status === 'pending'));
        this.loadingRequests.set(false);
      },
      error: (err) => {
        console.error('Error loading requests:', err);
        this.loadingRequests.set(false);
      }
    });
  }

  acceptRequest(requestId: string): void {
    const partyId = this.party()?.id;
    if (!partyId) return;

    this.processingRequestId.set(requestId);
    this.apiService.acceptPartyRequest(partyId, requestId).subscribe({
      next: () => {
        this.processingRequestId.set(null);
        // Reload party and requests
        this.loadParty(partyId);
      },
      error: (err) => {
        this.processingRequestId.set(null);
        this.toastService.error(err.error?.message || 'Erreur lors de l\'acceptation');
      }
    });
  }

  rejectRequest(requestId: string): void {
    const partyId = this.party()?.id;
    if (!partyId) return;

    this.processingRequestId.set(requestId);
    this.apiService.rejectPartyRequest(partyId, requestId).subscribe({
      next: () => {
        this.processingRequestId.set(null);
        // Reload requests
        this.loadRequests(partyId);
      },
      error: (err) => {
        this.processingRequestId.set(null);
        this.toastService.error(err.error?.message || 'Erreur lors du refus');
      }
    });
  }

  joinParty(): void {
    const partyId = this.party()?.id;
    if (!partyId) return;

    this.joining.set(true);

    this.apiService.requestToJoinParty(partyId).subscribe({
      next: () => {
        this.joining.set(false);
        this.toastService.success('Demande envoyée ! Le créateur sera notifié.');
        this.router.navigate(['/explore']);
      },
      error: (err) => {
        this.joining.set(false);
        this.toastService.error(err.error?.message || 'Impossible d\'envoyer la demande');
      }
    });
  }

  leaveParty(): void {
    const partyId = this.party()?.id;
    if (!partyId) return;

    if (confirm('Êtes-vous sûr de vouloir quitter cette partie ?')) {
      this.apiService.leaveParty(partyId).subscribe({
        next: () => {
          this.router.navigate(['/explore']);
        },
        error: (err) => {
          this.toastService.error(err.error?.message || 'Impossible de quitter la partie');
        }
      });
    }
  }

  openUserProfile(user: User): void {
    this.selectedUser.set(user);
    this.showProfileModal.set(true);
    // Check if we're following this user
    this.checkFollowingStatus(user.id);
  }

  closeProfileModal(): void {
    this.showProfileModal.set(false);
    this.selectedUser.set(null);
  }

  checkFollowingStatus(userId: string): void {
    this.apiService.isFollowing(userId).subscribe({
      next: (isFollowing) => {
        this.followingStatus.update(map => {
          const newMap = new Map(map);
          newMap.set(userId, isFollowing);
          return newMap;
        });
      },
      error: (err) => {
        console.error('Error checking following status:', err);
      }
    });
  }

  isFollowingUser(userId: string): boolean {
    return this.followingStatus().get(userId) || false;
  }

  toggleFollow(user: User): void {
    const isFollowing = this.isFollowingUser(user.id);
    this.followLoading.set(user.id);

    if (isFollowing) {
      // Unfollow
      this.apiService.unfollowUser(user.id).subscribe({
        next: () => {
          this.followingStatus.update(map => {
            const newMap = new Map(map);
            newMap.set(user.id, false);
            return newMap;
          });
          this.followLoading.set(null);
          this.toastService.success(`Vous ne suivez plus ${user.firstName} ${user.lastName}`);
        },
        error: (err) => {
          this.followLoading.set(null);
          this.toastService.error(err.error?.message || 'Erreur lors du unfollow');
        }
      });
    } else {
      // Follow
      this.apiService.followUser(user.id).subscribe({
        next: () => {
          this.followingStatus.update(map => {
            const newMap = new Map(map);
            newMap.set(user.id, true);
            return newMap;
          });
          this.followLoading.set(null);
          this.toastService.success(`Vous suivez maintenant ${user.firstName} ${user.lastName}`);
        },
        error: (err) => {
          this.followLoading.set(null);
          this.toastService.error(err.error?.message || 'Erreur lors du follow');
        }
      });
    }
  }

  isUserInParty(): boolean {
    const userId = this.authService.currentUser()?.id;
    const party = this.party();
    return party?.players?.some(p => p.userId === userId) || false;
  }

  isCreator(): boolean {
    const userId = this.authService.currentUser()?.id;
    return this.party()?.creatorId === userId;
  }

  getPlacesLeft(): number {
    const party = this.party();
    if (!party) return 0;
    return party.maxPlayers - (party.players?.length || 0);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  formatTime(date: string): string {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getLevelReliabilityLabel(reliability: string): string {
    const labels: Record<string, string> = {
      low: 'Nouveau',
      medium: 'Confirmé',
      high: 'Expérimenté',
      verified: 'Vérifié'
    };
    return labels[reliability] || reliability;
  }

  getLevelReliabilityColor(reliability: string): string {
    const colors: Record<string, string> = {
      low: 'bg-slate-100 text-slate-600',
      medium: 'bg-blue-100 text-blue-600',
      high: 'bg-purple-100 text-purple-600',
      verified: 'bg-emerald-100 text-emerald-600'
    };
    return colors[reliability] || 'bg-slate-100 text-slate-600';
  }

  goBack(): void {
    this.location.back();
  }

  // Player management methods
  openAddPlayerModal(): void {
    this.showAddPlayerModal.set(true);
    this.searchQuery = '';
    this.searchResults.set([]);
  }

  closeAddPlayerModal(): void {
    this.showAddPlayerModal.set(false);
    this.searchQuery = '';
    this.searchResults.set([]);
  }

  searchPlayers(): void {
    if (this.searchQuery.length < 2) {
      this.searchResults.set([]);
      return;
    }

    this.searching.set(true);
    this.apiService.searchUsers(this.searchQuery).subscribe({
      next: (users) => {
        // Filter out users already in the party
        const party = this.party();
        const playerIds = party?.players?.map(p => p.userId) || [];
        const filtered = users.filter(u => !playerIds.includes(u.id));
        this.searchResults.set(filtered);
        this.searching.set(false);
      },
      error: (err) => {
        console.error('Error searching users:', err);
        this.searching.set(false);
      }
    });
  }

  addPlayer(user: User): void {
    const partyId = this.party()?.id;
    if (!partyId) return;

    this.addingPlayer.set(true);
    this.apiService.addPlayerToParty(partyId, user.id).subscribe({
      next: (updatedParty) => {
        this.party.set(updatedParty);
        this.addingPlayer.set(false);
        this.closeAddPlayerModal();
        this.toastService.success(`${user.firstName} ${user.lastName} a été ajouté à la partie`);
      },
      error: (err) => {
        this.addingPlayer.set(false);
        this.toastService.error(err.error?.message || 'Impossible d\'ajouter ce joueur');
      }
    });
  }

  removePlayer(userId: string): void {
    const partyId = this.party()?.id;
    if (!partyId) return;

    const player = this.party()?.players?.find(p => p.userId === userId);
    if (!player?.user) return;

    if (!confirm(`Êtes-vous sûr de vouloir retirer ${player.user.firstName} ${player.user.lastName} de cette partie ?`)) {
      return;
    }

    this.removingPlayerId.set(userId);
    this.apiService.removePlayerFromParty(partyId, userId).subscribe({
      next: (updatedParty) => {
        this.party.set(updatedParty);
        this.removingPlayerId.set(null);
        this.toastService.success('Joueur retiré de la partie');
      },
      error: (err) => {
        this.removingPlayerId.set(null);
        this.toastService.error(err.error?.message || 'Impossible de retirer ce joueur');
      }
    });
  }
}
