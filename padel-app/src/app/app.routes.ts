import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent),
    canActivate: [guestGuard]
  },
  {
    path: '',
    loadComponent: () => import('./layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'home',
        loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'explore',
        loadComponent: () => import('./pages/explore/explore.component').then(m => m.ExploreComponent)
      },
      {
        path: 'party/:id',
        loadComponent: () => import('./pages/party-details/party-details.component').then(m => m.PartyDetailsComponent)
      },
      {
        path: 'club/:id',
        loadComponent: () => import('./pages/club-details/club-details').then(m => m.ClubDetails)
      },
      {
        path: 'create',
        loadComponent: () => import('./pages/create/create.component').then(m => m.CreateComponent)
      },
      {
        path: 'matches',
        loadComponent: () => import('./pages/matches/matches.component').then(m => m.MatchesComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent)
      },
      {
        path: 'friends',
        loadComponent: () => import('./pages/friends/friends.component').then(m => m.FriendsComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
