import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { matchResolver } from './services/match.resolver';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'upload',
    loadComponent: () => import('./components/resume/upload/upload.component').then(m => m.UploadComponent),
    canActivate: [authGuard]
  },
  {
    path: 'job',
    loadComponent: () => import('./components/job/job-input/job-input.component').then(m => m.JobInputComponent),
    canActivate: [authGuard]
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard],
    resolve: { matches: matchResolver }
  },
  {
    path: 'history',
    loadComponent: () => import('./components/dashboard/history/history.component').then(m => m.HistoryComponent),
    canActivate: [authGuard],
    resolve: { matches: matchResolver }
  },
  { path: '**', redirectTo: 'login' }
];