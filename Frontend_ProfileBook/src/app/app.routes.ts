import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login/login').then(m => m.Login)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/auth/register/register').then(m => m.Register)
  },
  {
    path: 'feed',
    loadComponent: () => import('./components/user/feed/feed').then(m => m.Feed),
    canActivate: [authGuard]
  },
  {
    path: 'create-post',
    loadComponent: () => import('./components/user/create-post/create-post').then(m => m.CreatePost),
    canActivate: [authGuard]
  },
  {
    path: 'profile/:id',
    loadComponent: () => import('./components/user/profile/profile').then(m => m.Profile),
    canActivate: [authGuard]
  },
  {
    path: 'messages',
    loadComponent: () => import('./components/user/messages/messages').then(m => m.Messages),
    canActivate: [authGuard]
  },
  {
    path: 'search',
    loadComponent: () => import('./components/user/search/search').then(m => m.Search),
    canActivate: [authGuard]
  },
  {
    path: 'notifications',
    loadComponent: () => import('./components/user/notifications/notifications').then(m => m.Notifications),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./components/admin/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard, roleGuard]
  },
  {
    path: 'admin/users',
    loadComponent: () => import('./components/admin/manage-users/manage-users').then(m => m.ManageUsers),
    canActivate: [authGuard, roleGuard]
  },
  {
    path: 'admin/pending-posts',
    loadComponent: () => import('./components/admin/pending-posts/pending-posts').then(m => m.PendingPosts),
    canActivate: [authGuard, roleGuard]
  },
  {
    path: 'admin/all-posts',
    loadComponent: () => import('./components/admin/all-posts/all-posts').then(m => m.AllPosts),
    canActivate: [authGuard, roleGuard]
  },
  {
    path: 'admin/reports',
    loadComponent: () => import('./components/admin/reports/reports').then(m => m.Reports),
    canActivate: [authGuard, roleGuard]
  },
  {
    path: 'admin/groups',
    loadComponent: () => import('./components/admin/groups/groups').then(m => m.Groups),
    canActivate: [authGuard, roleGuard]
  },
  { path: '**', redirectTo: 'login' }
];