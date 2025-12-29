import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-employee-team-queue',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <div class="page-header">
        <h1>Team Queue</h1>
        <p class="text-muted">Shared tickets and tasks for your department</p>
      </div>

      <div class="filters card">
        <input type="text" placeholder="Search tickets..." class="search-input">
        <select class="filter-select">
          <option>All Priorities</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <select class="filter-select">
          <option>All Statuses</option>
          <option>Open</option>
          <option>In Progress</option>
        </select>
      </div>

      <div class="ticket-list">
        <div class="card ticket-item" *ngFor="let ticket of tickets">
          <div class="ticket-status" [ngClass]="ticket.status.toLowerCase().replace(' ', '-')"></div>
          <div class="ticket-content">
            <div class="ticket-header">
              <span class="ticket-id">#{{ticket.id}}</span>
              <h3 class="ticket-title">{{ticket.title}}</h3>
              <span class="ticket-priority" [ngClass]="ticket.priority.toLowerCase()">{{ticket.priority}}</span>
            </div>
            <p class="ticket-desc">{{ticket.description}}</p>
            <div class="ticket-meta">
              <span>👤 {{ticket.client}}</span>
              <span>🕒 {{ticket.date}}</span>
              <span>📂 {{ticket.category}}</span>
            </div>
          </div>
          <div class="ticket-actions">
            <button class="btn-primary btn-sm">Assign to Me</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 20px; }
    .page-header { margin-bottom: 30px; }
    
    .filters {
      display: flex;
      gap: 15px;
      padding: 15px;
      margin-bottom: 20px;
    }
    
    .search-input { flex: 1; }
    .filter-select { width: 200px; }
    
    .ticket-list { display: flex; flex-direction: column; gap: 15px; }
    
    .ticket-item {
      display: flex;
      padding: 0;
      overflow: hidden;
      transition: transform 0.2s;
    }
    
    .ticket-item:hover { transform: translateY(-2px); }
    
    .ticket-status {
      width: 6px;
      background-color: var(--text-muted);
    }
    
    .ticket-status.open { background-color: var(--success-color); }
    .ticket-status.in-progress { background-color: var(--warning-color); }
    .ticket-status.closed { background-color: var(--text-muted); }
    
    .ticket-content {
      flex: 1;
      padding: 20px;
    }
    
    .ticket-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;
    }
    
    .ticket-id { color: var(--text-muted); font-family: monospace; }
    .ticket-title { margin: 0; font-size: 1.1rem; }
    
    .ticket-priority {
      font-size: 0.75rem;
      padding: 2px 8px;
      border-radius: 12px;
      text-transform: uppercase;
      font-weight: bold;
    }
    
    .ticket-priority.high { background-color: rgba(247, 37, 133, 0.1); color: var(--danger-color); }
    .ticket-priority.medium { background-color: rgba(252, 163, 17, 0.1); color: var(--warning-color); }
    .ticket-priority.low { background-color: rgba(76, 201, 240, 0.1); color: var(--success-color); }
    
    .ticket-desc { color: var(--text-muted); margin: 0 0 15px 0; font-size: 0.95rem; }
    
    .ticket-meta {
      display: flex;
      gap: 20px;
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    
    .ticket-actions {
      padding: 20px;
      display: flex;
      align-items: center;
      border-left: 1px solid var(--border-color);
    }
    
    .btn-sm { padding: 6px 12px; font-size: 0.9rem; }
  `]
})
export class EmployeeTeamQueueComponent {
  tickets = [
    { id: '1024', title: 'Server connection timeout', description: 'Client unable to connect to main database server intermittently.', priority: 'High', status: 'Open', client: 'Acme Corp', date: '2 hours ago', category: 'Technical' },
    { id: '1023', title: 'Billing cycle update', description: 'Request to change billing cycle from monthly to annually.', priority: 'Low', status: 'Open', client: 'Globex Inc', date: '5 hours ago', category: 'Billing' },
    { id: '1021', title: 'Feature request: Dark mode', description: 'User wants dark mode implementation for the dashboard.', priority: 'Medium', status: 'In Progress', client: 'Stark Ind', date: '1 day ago', category: 'Feature' },
    { id: '1018', title: 'Login failure investigation', description: 'Multiple failed login attempts reported from IP range.', priority: 'High', status: 'In Progress', client: 'Wayne Ent', date: '2 days ago', category: 'Security' },
  ];

  constructor(public authService: AuthService) { }
}
