import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { SignupComponent } from './signup/signup';
import { ClientDashboardComponent } from './dashboard/client-dashboard/client-dashboard';
import { ClientKnowledgeBaseComponent } from './dashboard/client-knowledge-base/client-knowledge-base';
import { ClientInvoicesComponent } from './dashboard/client-invoices/client-invoices';
import { EmployeeDashboardComponent } from './dashboard/employee-dashboard/employee-dashboard';
import { EmployeeTeamQueueComponent } from './dashboard/employee-team-queue/employee-team-queue';
import { EmployeeAnalyticsComponent } from './dashboard/employee-analytics/employee-analytics';
import { EmployeeScheduleComponent } from './dashboard/employee-schedule/employee-schedule';
import { EmployeeSettingsComponent } from './dashboard/employee-settings/employee-settings';
import { AdminDashboardComponent } from './dashboard/admin-dashboard/admin-dashboard';
import { AdminQueriesComponent } from './dashboard/admin-queries/admin-queries';
import { AdminEmployeesComponent } from './dashboard/admin-employees/admin-employees';
import { AdminClientsComponent } from './dashboard/admin-clients/admin-clients';
import { AdminSettingsComponent } from './dashboard/admin-settings/admin-settings';
import { ProfileComponent } from './profile/profile';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { 
    path: 'client-dashboard', 
    component: ClientDashboardComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Client'] } 
  },
  { 
    path: 'client/knowledge-base', 
    component: ClientKnowledgeBaseComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Client'] } 
  },
  { 
    path: 'client/invoices', 
    component: ClientInvoicesComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Client'] } 
  },
  { 
    path: 'employee-dashboard', 
    component: EmployeeDashboardComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Employee'] } 
  },
  { 
    path: 'employee/team-queue', 
    component: EmployeeTeamQueueComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Employee'] } 
  },
  { 
    path: 'employee/analytics', 
    component: EmployeeAnalyticsComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Employee'] } 
  },
  { 
    path: 'employee/schedule', 
    component: EmployeeScheduleComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Employee'] } 
  },
  { 
    path: 'employee/settings', 
    component: EmployeeSettingsComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Employee'] } 
  },
  { 
    path: 'admin-dashboard', 
    component: AdminDashboardComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Admin'] } 
  },
  { 
    path: 'admin/queries', 
    component: AdminQueriesComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Admin'] } 
  },
  { 
    path: 'admin/employees', 
    component: AdminEmployeesComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Admin'] } 
  },
  { 
    path: 'admin/clients', 
    component: AdminClientsComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Admin'] } 
  },
  { 
    path: 'admin/settings', 
    component: AdminSettingsComponent, 
    canActivate: [authGuard], 
    data: { roles: ['Admin'] } 
  },
  { 
    path: 'profile', 
    component: ProfileComponent, 
    canActivate: [authGuard]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
