import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  User,
  UserStats,
  Rating,
  LevelHistory,
  UserBadgesResponse,
  UserRankings,
  FriendComparison
} from '../models/user.model';
import {
  Party,
  Match,
  CreatePartyRequest,
  SearchPartiesParams,
  ValidateScoreRequest,
  RatePlayerRequest
} from '../models/party.model';
import { Club, SearchClubsParams } from '../models/club.model';
import { Notification } from '../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  constructor(private http: HttpClient) {}

  // Users
  getMyProfile(): Observable<User> {
    return this.http.get<User>(`${environment.apiUrl}/users/me`);
  }

  updateMyProfile(data: Partial<User>): Observable<User> {
    return this.http.patch<User>(`${environment.apiUrl}/users/me`, data);
  }

  getMyStats(): Observable<UserStats> {
    return this.http.get<UserStats>(`${environment.apiUrl}/users/me/stats`);
  }

  getUserProfile(userId: string): Observable<User> {
    return this.http.get<User>(`${environment.apiUrl}/users/${userId}`);
  }

  searchUsers(query: string): Observable<User[]> {
    return this.http.get<{ success: boolean; data: User[] }>(`${environment.apiUrl}/users/search?query=${encodeURIComponent(query)}`)
      .pipe(map(response => response.data));
  }

  uploadProfilePicture(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('picture', file);
    return this.http.post<{ url: string }>(`${environment.apiUrl}/users/me/upload-picture`, formData);
  }

  // Advanced stats
  getUserRatings(userId: string): Observable<Rating[]> {
    return this.http.get<{ success: boolean; data: Rating[] }>(`${environment.apiUrl}/users/${userId}/ratings`)
      .pipe(map(response => response.data));
  }

  getUserLevelHistory(userId: string, limit: number = 30): Observable<LevelHistory[]> {
    return this.http.get<{ success: boolean; data: LevelHistory[] }>(`${environment.apiUrl}/users/${userId}/level-history?limit=${limit}`)
      .pipe(map(response => response.data));
  }

  getUserBadges(userId: string): Observable<UserBadgesResponse> {
    return this.http.get<{ success: boolean; data: UserBadgesResponse }>(`${environment.apiUrl}/users/${userId}/badges`)
      .pipe(map(response => response.data));
  }

  getUserRankings(userId: string): Observable<UserRankings> {
    return this.http.get<{ success: boolean; data: UserRankings }>(`${environment.apiUrl}/users/${userId}/rankings`)
      .pipe(map(response => response.data));
  }

  compareWithFriends(userId: string): Observable<FriendComparison> {
    return this.http.get<{ success: boolean; data: FriendComparison }>(`${environment.apiUrl}/users/${userId}/compare-friends`)
      .pipe(map(response => response.data));
  }

  // Parties
  searchParties(params: SearchPartiesParams): Observable<Party[]> {
    let httpParams = new HttpParams();

    if (params.latitude !== undefined) httpParams = httpParams.set('latitude', params.latitude.toString());
    if (params.longitude !== undefined) httpParams = httpParams.set('longitude', params.longitude.toString());
    if (params.maxDistance !== undefined) httpParams = httpParams.set('maxDistance', params.maxDistance.toString());
    if (params.minLevel !== undefined) httpParams = httpParams.set('minLevel', params.minLevel.toString());
    if (params.maxLevel !== undefined) httpParams = httpParams.set('maxLevel', params.maxLevel.toString());
    if (params.fromDate) httpParams = httpParams.set('fromDate', params.fromDate);
    if (params.toDate) httpParams = httpParams.set('toDate', params.toDate);
    if (params.onlyReliablePlayers !== undefined) httpParams = httpParams.set('onlyReliablePlayers', params.onlyReliablePlayers.toString());

    return this.http.get<{ success: boolean; data: Party[] }>(`${environment.apiUrl}/parties`, { params: httpParams })
      .pipe(map(response => response.data));
  }

  getMyParties(): Observable<Party[]> {
    return this.http.get<{ success: boolean; data: Party[] }>(`${environment.apiUrl}/parties/my`)
      .pipe(map(response => response.data));
  }

  getParty(partyId: string): Observable<Party> {
    return this.http.get<{ success: boolean; data: Party }>(`${environment.apiUrl}/parties/${partyId}`)
      .pipe(map(response => response.data));
  }

  createParty(data: CreatePartyRequest): Observable<Party> {
    return this.http.post<{ success: boolean; data: Party }>(`${environment.apiUrl}/parties`, data)
      .pipe(map(response => response.data));
  }

  joinParty(partyId: string): Observable<Party> {
    return this.http.post<Party>(`${environment.apiUrl}/parties/${partyId}/join`, {});
  }

  leaveParty(partyId: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/parties/${partyId}/leave`);
  }

  addPlayerToParty(partyId: string, userId: string): Observable<Party> {
    return this.http.post<{ success: boolean; data: Party }>(`${environment.apiUrl}/parties/${partyId}/add-player`, { userId })
      .pipe(map(response => response.data));
  }

  removePlayerFromParty(partyId: string, userId: string): Observable<Party> {
    return this.http.delete<{ success: boolean; data: Party }>(`${environment.apiUrl}/parties/${partyId}/remove-player/${userId}`)
      .pipe(map(response => response.data));
  }

  // Party Requests
  requestToJoinParty(partyId: string, message?: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/parties/${partyId}/request`, { message });
  }

  getPartyRequests(partyId: string): Observable<any[]> {
    return this.http.get<{ success: boolean; data: any[] }>(`${environment.apiUrl}/parties/${partyId}/requests`)
      .pipe(map(response => response.data));
  }

  acceptPartyRequest(partyId: string, requestId: string): Observable<any> {
    return this.http.put(`${environment.apiUrl}/parties/${partyId}/requests/${requestId}/accept`, {});
  }

  rejectPartyRequest(partyId: string, requestId: string): Observable<any> {
    return this.http.put(`${environment.apiUrl}/parties/${partyId}/requests/${requestId}/reject`, {});
  }

  getMyRequests(): Observable<any[]> {
    return this.http.get<{ success: boolean; data: any[] }>(`${environment.apiUrl}/requests/my`)
      .pipe(map(response => response.data));
  }

  // Follow System
  followUser(userId: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/users/${userId}/follow`, {});
  }

  unfollowUser(userId: string): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/users/${userId}/unfollow`);
  }

  getFollowers(userId: string): Observable<any[]> {
    return this.http.get<{ success: boolean; data: any[] }>(`${environment.apiUrl}/users/${userId}/followers`)
      .pipe(map(response => response.data));
  }

  getFollowing(userId: string): Observable<any[]> {
    return this.http.get<{ success: boolean; data: any[] }>(`${environment.apiUrl}/users/${userId}/following`)
      .pipe(map(response => response.data));
  }

  isFollowing(userId: string): Observable<boolean> {
    return this.http.get<{ success: boolean; isFollowing: boolean }>(`${environment.apiUrl}/users/${userId}/is-following`)
      .pipe(map(response => response.isFollowing));
  }

  getFeed(): Observable<Party[]> {
    return this.http.get<{ success: boolean; data: Party[] }>(`${environment.apiUrl}/feed`)
      .pipe(map(response => response.data));
  }

  // Matches
  getMyMatches(): Observable<Match[]> {
    return this.http.get<{ success: boolean; data: Match[] }>(`${environment.apiUrl}/matches/my-matches`)
      .pipe(map(response => response.data));
  }

  getMatch(matchId: string): Observable<Match> {
    return this.http.get<Match>(`${environment.apiUrl}/matches/${matchId}`);
  }

  validateScore(matchId: string, score: ValidateScoreRequest): Observable<Match> {
    return this.http.post<Match>(`${environment.apiUrl}/matches/${matchId}/validate-score`, score);
  }

  ratePlayer(matchId: string, rating: RatePlayerRequest): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/matches/${matchId}/rate`, rating);
  }

  // Clubs
  getClubs(params?: SearchClubsParams): Observable<Club[]> {
    let httpParams = new HttpParams();

    if (params?.city) httpParams = httpParams.set('city', params.city);
    if (params?.latitude !== undefined) httpParams = httpParams.set('latitude', params.latitude.toString());
    if (params?.longitude !== undefined) httpParams = httpParams.set('longitude', params.longitude.toString());
    if (params?.maxDistance !== undefined) httpParams = httpParams.set('maxDistance', params.maxDistance.toString());

    return this.http.get<Club[]>(`${environment.apiUrl}/clubs`, { params: httpParams });
  }

  getClub(clubId: string): Observable<Club> {
    return this.http.get<Club>(`${environment.apiUrl}/clubs/${clubId}`);
  }

  // Notifications
  getNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${environment.apiUrl}/notifications`);
  }

  markNotificationAsRead(notificationId: string): Observable<void> {
    return this.http.patch<void>(`${environment.apiUrl}/notifications/${notificationId}/read`, {});
  }
}
