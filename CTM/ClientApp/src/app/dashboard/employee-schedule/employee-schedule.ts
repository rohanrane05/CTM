import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-employee-schedule',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <div class="page-header">
        <h1>My Schedule</h1>
        <p class="text-muted">Manage your shifts and availability</p>
      </div>

      <div class="schedule-controls card">
        <button class="btn-nav">&lt; Previous Week</button>
        <h2>December 25 - December 31, 2025</h2>
        <button class="btn-nav">Next Week &gt;</button>
      </div>

      <div class="schedule-grid">
        <div class="card day-card" *ngFor="let day of schedule">
          <div class="day-header" [class.today]="day.isToday">
            <span class="day-name">{{day.name}}</span>
            <span class="day-date">{{day.date}}</span>
          </div>
          <div class="day-content">
            <div *ngIf="day.shift" class="shift-block" [ngClass]="day.type">
              <span class="time">{{day.shift}}</span>
              <span class="type">{{day.type}}</span>
            </div>
            <div *ngIf="!day.shift" class="no-shift">
              Off Duty
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 20px; }
    .page-header { margin-bottom: 30px; }
    
    .schedule-controls {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      margin-bottom: 20px;
    }
    
    .btn-nav {
      background: none;
      border: 1px solid var(--border-color);
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      color: var(--text-color);
    }
    
    .btn-nav:hover { background-color: var(--bg-color); }
    
    .schedule-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 15px;
    }
    
    .day-card {
      padding: 0;
      overflow: hidden;
      min-height: 200px;
    }
    
    .day-header {
      background-color: var(--bg-color);
      padding: 10px;
      text-align: center;
      border-bottom: 1px solid var(--border-color);
    }
    
    .day-header.today {
      background-color: var(--primary-color);
      color: white;
    }
    
    .day-name { display: block; font-weight: bold; }
    .day-date { font-size: 0.9rem; opacity: 0.8; }
    
    .day-content { padding: 15px; }
    
    .shift-block {
      padding: 10px;
      border-radius: 6px;
      text-align: center;
      color: white;
    }
    
    .shift-block.Morning { background-color: var(--info-color); }
    .shift-block.Evening { background-color: var(--warning-color); }
    .shift-block.Night { background-color: var(--secondary-color); }
    
    .time { display: block; font-weight: bold; margin-bottom: 5px; }
    .type { font-size: 0.8rem; text-transform: uppercase; }
    
    .no-shift {
      text-align: center;
      color: var(--text-muted);
      font-style: italic;
      margin-top: 20px;
    }
  `]
})
export class EmployeeScheduleComponent {
  schedule = [
    { name: 'Mon', date: 'Dec 25', shift: '09:00 - 17:00', type: 'Morning', isToday: false },
    { name: 'Tue', date: 'Dec 26', shift: '09:00 - 17:00', type: 'Morning', isToday: false },
    { name: 'Wed', date: 'Dec 27', shift: '12:00 - 20:00', type: 'Evening', isToday: true },
    { name: 'Thu', date: 'Dec 28', shift: '12:00 - 20:00', type: 'Evening', isToday: false },
    { name: 'Fri', date: 'Dec 29', shift: null, type: 'Off', isToday: false },
    { name: 'Sat', date: 'Dec 30', shift: '20:00 - 04:00', type: 'Night', isToday: false },
    { name: 'Sun', date: 'Dec 31', shift: null, type: 'Off', isToday: false },
  ];

  constructor(public authService: AuthService) { }
}
