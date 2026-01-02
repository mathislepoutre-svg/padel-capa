import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-friends',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './friends.component.html'
})
export class FriendsComponent implements OnInit {
  activeTab = signal<'followers' | 'following'>('following');
  followers = signal<any[]>([]);
  following = signal<any[]>([]);
  loading = signal(true);
  unfollowing = signal<string | null>(null);

  // Search
  searchQuery = '';
  searchResults = signal<User[]>([]);
  searching = signal(false);
  showSearchModal = signal(false);
  followingUser = signal<string | null>(null);

  constructor(
    private apiService: ApiService,
    public authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadFollowers();
    this.loadFollowing();
  }

  loadFollowers(): void {
    const userId = this.authService.currentUser()?.id;
    if (!userId) return;

    this.apiService.getFollowers(userId).subscribe({
      next: (data) => {
        this.followers.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading followers:', err);
        this.loading.set(false);
      }
    });
  }

  loadFollowing(): void {
    const userId = this.authService.currentUser()?.id;
    if (!userId) return;

    this.apiService.getFollowing(userId).subscribe({
      next: (data) => {
        this.following.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading following:', err);
        this.loading.set(false);
      }
    });
  }

  setTab(tab: 'followers' | 'following'): void {
    this.activeTab.set(tab);
  }

  unfollowUser(userId: string): void {
    this.unfollowing.set(userId);

    this.apiService.unfollowUser(userId).subscribe({
      next: () => {
        this.following.update(list => list.filter(f => f.following.id !== userId));
        this.unfollowing.set(null);
        this.toastService.success('Vous ne suivez plus cette personne');
      },
      error: (err) => {
        this.unfollowing.set(null);
        this.toastService.error(err.error?.message || 'Erreur lors du unfollow');
      }
    });
  }

  openSearchModal(): void {
    this.showSearchModal.set(true);
    this.searchQuery = '';
    this.searchResults.set([]);
  }

  closeSearchModal(): void {
    this.showSearchModal.set(false);
    this.searchQuery = '';
    this.searchResults.set([]);
  }

  searchUsers(): void {
    if (this.searchQuery.length < 2) {
      this.searchResults.set([]);
      return;
    }

    this.searching.set(true);
    this.apiService.searchUsers(this.searchQuery).subscribe({
      next: (users) => {
        // Filter out current user
        const currentUserId = this.authService.currentUser()?.id;
        const filtered = users.filter(u => u.id !== currentUserId);
        this.searchResults.set(filtered);
        this.searching.set(false);
      },
      error: (err) => {
        console.error('Error searching users:', err);
        this.searching.set(false);
      }
    });
  }

  followUser(user: User): void {
    this.followingUser.set(user.id);

    this.apiService.followUser(user.id).subscribe({
      next: () => {
        this.followingUser.set(null);
        this.toastService.success(`Vous suivez maintenant ${user.firstName} ${user.lastName}`);
        this.loadFollowing();
        // Remove from search results
        this.searchResults.update(results => results.filter(r => r.id !== user.id));
      },
      error: (err) => {
        this.followingUser.set(null);
        this.toastService.error(err.error?.message || 'Erreur lors du follow');
      }
    });
  }

  isFollowing(userId: string): boolean {
    return this.following().some(f => f.following.id === userId);
  }
}
