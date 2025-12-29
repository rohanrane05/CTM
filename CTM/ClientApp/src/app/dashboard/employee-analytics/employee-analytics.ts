import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-employee-analytics',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <div class="page-header">
        <h1>Analytics Dashboard</h1>
        <p class="text-muted">Performance metrics and ticket statistics</p>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="card stat-card">
          <div class="stat-icon primary">📊</div>
          <div class="stat-info">
            <h3>Total Tickets</h3>
            <p class="stat-value">1,248</p>
            <p class="stat-trend positive">↑ 12% this month</p>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon success">✅</div>
          <div class="stat-info">
            <h3>Resolved</h3>
            <p class="stat-value">1,180</p>
            <p class="stat-trend positive">↑ 8% this month</p>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon warning">⏳</div>
          <div class="stat-info">
            <h3>Avg. Response</h3>
            <p class="stat-value">2.4h</p>
            <p class="stat-trend negative">↓ 15m slower</p>
          </div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon danger">⭐</div>
          <div class="stat-info">
            <h3>CSAT Score</h3>
            <p class="stat-value">4.8/5</p>
            <p class="stat-trend positive">↑ 0.2 points</p>
          </div>
        </div>
      </div>

      <!-- Charts Section (Mocked with CSS/HTML for now) -->
      <div class="charts-grid">
        <div class="card chart-card">
          <h3>Ticket Volume (Last 7 Days)</h3>
          <div class="bar-chart">
            <div class="bar-container" *ngFor="let day of weeklyData">
              <div class="bar" [style.height.%]="day.value" [title]="day.value + '%'"></div>
              <span class="label">{{day.label}}</span>
            </div>
          </div>
        </div>

        <div class="card chart-card">
          <h3>Ticket Distribution</h3>
          <div class="pie-chart-container">
             <div class="pie-legend">
                <div class="legend-item"><span class="dot primary"></span> Technical (45%)</div>
                <div class="legend-item"><span class="dot success"></span> Billing (30%)</div>
                <div class="legend-item"><span class="dot warning"></span> General (25%)</div>
             </div>
             <!-- Simple CSS Circle for visual -->
             <div class="css-pie"></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 20px; }
    .page-header { margin-bottom: 30px; }
    .page-header h1 { margin: 0; font-size: 2rem; }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    
    .stat-card {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    
    .stat-icon {
      width: 50px;
      height: 50px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      background-color: rgba(67, 97, 238, 0.1);
    }
    
    .stat-icon.primary { color: var(--primary-color); background-color: rgba(67, 97, 238, 0.1); }
    .stat-icon.success { color: var(--success-color); background-color: rgba(76, 201, 240, 0.1); }
    .stat-icon.warning { color: var(--warning-color); background-color: rgba(252, 163, 17, 0.1); }
    .stat-icon.danger { color: var(--danger-color); background-color: rgba(247, 37, 133, 0.1); }
    
    .stat-info h3 { margin: 0; font-size: 0.9rem; color: var(--text-muted); }
    .stat-value { margin: 5px 0; font-size: 1.5rem; font-weight: bold; }
    .stat-trend { margin: 0; font-size: 0.8rem; }
    .stat-trend.positive { color: var(--success-color); }
    .stat-trend.negative { color: var(--danger-color); }
    
    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 20px;
    }
    
    .bar-chart {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      height: 200px;
      padding-top: 20px;
    }
    
    .bar-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
    }
    
    .bar {
      width: 30px;
      background-color: var(--primary-color);
      border-radius: 4px 4px 0 0;
      transition: height 0.3s;
    }
    
    .label { margin-top: 10px; font-size: 0.8rem; color: var(--text-muted); }
    
    .pie-chart-container {
        display: flex;
        align-items: center;
        justify-content: space-around;
        height: 200px;
    }
    
    .css-pie {
        width: 150px;
        height: 150px;
        border-radius: 50%;
        background: conic-gradient(
            var(--primary-color) 0% 45%, 
            var(--success-color) 45% 75%, 
            var(--warning-color) 75% 100%
        );
    }
    
    .legend-item { display: flex; align-items: center; gap: 8px; margin-bottom: 5px; font-size: 0.9rem; }
    .dot { width: 10px; height: 10px; border-radius: 50%; }
    .dot.primary { background-color: var(--primary-color); }
    .dot.success { background-color: var(--success-color); }
    .dot.warning { background-color: var(--warning-color); }
  `]
})
export class EmployeeAnalyticsComponent {
  weeklyData = [
    { label: 'Mon', value: 45 },
    { label: 'Tue', value: 60 },
    { label: 'Wed', value: 35 },
    { label: 'Thu', value: 80 },
    { label: 'Fri', value: 55 },
    { label: 'Sat', value: 20 },
    { label: 'Sun', value: 15 }
  ];

  constructor(public authService: AuthService) { }
}
