import { Routes } from '@angular/router';
import { LoginComponent } from '../Componet/login/login.component';
import { RegisterComponent } from '../Componet/register/register.component';
import { SidebarComponent } from '../Componet/sidebar/sidebar.component';
import { authGuardGuard } from '../Guard/auth-guard.guard';
import { DashboardComponent } from '../Componet/dashboard/dashboard.component';
import { UserComponent } from '../Componet/user/user.component';
import { MainComponent } from '../Componet/main/main.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Main area mounted under /main so sidebar links like /main/dashboard work
  {
    path: 'main',
    component: MainComponent,
    canActivate: [authGuardGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users', component: UserComponent },
      { path: 'profile', component: UserComponent }
    ]
  },

  // Default and fallback
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];