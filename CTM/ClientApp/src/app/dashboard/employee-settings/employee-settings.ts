import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { ThemeService } from '../../services/theme.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-employee-settings',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <div class="page-header">
        <h1>Settings</h1>
        <p class="text-muted">Customize your application experience</p>
      </div>

      <div class="settings-grid">
        <!-- Appearance -->
        <div class="card">
          <h2>Appearance</h2>
          <div class="setting-item">
            <div class="setting-info">
              <h3>Theme</h3>
              <p>Toggle between light and dark mode</p>
            </div>
            <button class="btn-toggle" (click)="toggleTheme()">
              {{ (themeService.theme$ | async) === 'dark-theme' ? 'Switch to Light' : 'Switch to Dark' }}
            </button>
          </div>
        </div>

        <!-- Notifications -->
        <div class="card">
          <h2>Notifications</h2>
          <div class="setting-item">
            <div class="setting-info">
              <h3>Email Notifications</h3>
              <p>Receive updates via email</p>
            </div>
            <label class="switch">
              <input type="checkbox" [(ngModel)]="settings.emailNotifications">
              <span class="slider round"></span>
            </label>
          </div>
          <div class="setting-item">
            <div class="setting-info">
              <h3>Desktop Notifications</h3>
              <p>Show popups for new tickets</p>
            </div>
            <label class="switch">
              <input type="checkbox" [(ngModel)]="settings.desktopNotifications">
              <span class="slider round"></span>
            </label>
          </div>
        </div>

        <!-- Account -->
        <div class="card">
          <h2>Account</h2>
          <div class="setting-item">
            <div class="setting-info">
              <h3>Profile Information</h3>
              <p>Update your personal details</p>
            </div>
            <a routerLink="/profile" class="btn-primary">Edit Profile</a>
          </div>
          <div class="setting-item">
            <div class="setting-info">
              <h3>Change Password</h3>
              <p>Update your security credentials</p>
            </div>
            <button class="btn-secondary">Change Password</button>
          </div>
        </div>
        
        <div class="actions">
            <button class="btn-primary" (click)="saveSettings()">Save Changes</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 20px; max-width: 800px; margin: 0 auto; }
    .page-header { margin-bottom: 30px; }
    
    .settings-grid { display: flex; flex-direction: column; gap: 20px; }
    
    .setting-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px 0;
      border-bottom: 1px solid var(--border-color);
    }
    
    .setting-item:last-child { border-bottom: none; }
    
    .setting-info h3 { margin: 0 0 5px 0; font-size: 1rem; }
    .setting-info p { margin: 0; color: var(--text-muted); font-size: 0.9rem; }
    
    .btn-toggle {
      background-color: var(--bg-color);
      border: 1px solid var(--border-color);
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      color: var(--text-color);
    }
    
    .btn-secondary {
        background-color: transparent;
        border: 1px solid var(--primary-color);
        color: var(--primary-color);
        padding: 8px 16px;
        border-radius: 6px;
        cursor: pointer;
    }
    
    .actions { margin-top: 20px; text-align: right; }

    /* Switch Toggle */
    .switch {
      position: relative;
      display: inline-block;
      width: 50px;
      height: 24px;
    }

    .switch input { opacity: 0; width: 0; height: 0; }

    .slider {
      position: absolute;
      cursor: pointer;
      top: 0; left: 0; right: 0; bottom: 0;
      background-color: #ccc;
      transition: .4s;
    }

    .slider:before {
      position: absolute;
      content: "";
      height: 16px;
      width: 16px;
      left: 4px;
      bottom: 4px;
      background-color: white;
      transition: .4s;
    }

    input:checked + .slider { background-color: var(--primary-color); }
    input:focus + .slider { box-shadow: 0 0 1px var(--primary-color); }
    input:checked + .slider:before { transform: translateX(26px); }
    .slider.round { border-radius: 34px; }
    .slider.round:before { border-radius: 50%; }
  `]
})
export class EmployeeSettingsComponent {
  settings = {
    emailNotifications: true,
    desktopNotifications: false
  };

  constructor(
    public authService: AuthService,
    public themeService: ThemeService,
    private toastService: ToastService
  ) { }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  saveSettings() {
    // Mock save
    this.toastService.success('Settings saved successfully!');
  }
}
