import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { User, UserStats } from '../models/user.model';
import {
  Party,
  Match,
  CreatePartyRequest,
  SearchPartiesParams,
  ValidateScoreRequest,
  RatePlayerRequest
} from '../models/party.model';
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

  uploadProfilePicture(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('picture', file);
    return this.http.post<{ url: string }>(`${environment.apiUrl}/users/me/upload-picture`, formData);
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

    return this.http.get<Party[]>(`${environment.apiUrl}/parties`, { params: httpParams });
  }

  getParty(partyId: string): Observable<Party> {
    return this.http.get<Party>(`${environment.apiUrl}/parties/${partyId}`);
  }

  createParty(data: CreatePartyRequest): Observable<Party> {
    return this.http.post<Party>(`${environment.apiUrl}/parties`, data);
  }

  joinParty(partyId: string): Observable<Party> {
    return this.http.post<Party>(`${environment.apiUrl}/parties/${partyId}/join`, {});
  }

  leaveParty(partyId: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/parties/${partyId}/leave`);
  }

  // Matches
  getMyMatches(): Observable<Match[]> {
    return this.http.get<Match[]>(`${environment.apiUrl}/matches/my-matches`);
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

  // Notifications
  getNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${environment.apiUrl}/notifications`);
  }

  markNotificationAsRead(notificationId: string): Observable<void> {
    return this.http.patch<void>(`${environment.apiUrl}/notifications/${notificationId}/read`, {});
  }
}
