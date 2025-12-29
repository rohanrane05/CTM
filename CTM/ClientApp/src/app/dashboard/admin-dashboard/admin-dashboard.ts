import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { forkJoin, catchError, of } from 'rxjs';
import { AuthService, User } from '../../services/auth';
import { TicketService, Ticket } from '../../services/ticket.service';
import { UserService } from '../../services/user.service';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner';
import { ToastService } from '../../services/toast.service';
import { App } from '../../app';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoadingSpinnerComponent],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('performanceChart', { static: false }) performanceChartRef!: ElementRef<HTMLCanvasElement>;
  
  user$;
  tickets: Ticket[] = [];
  employees: User[] = [];
  clients: User[] = [];
  isLoading = false;
  searchQuery = '';
  
  selectedTicket: Ticket | null = null;
  selectedEmployeeId: number | null = null;
  showAssignModal = false;
  showQuickAddModal = false;
  showFilterModal = false;
  showSortModal = false;
  
  quickAddSubject = '';
  quickAddClientId: number | null = null;
  quickAddPriority = 'Medium';

  constructor(
    public authService: AuthService,
    private ticketService: TicketService,
    private userService: UserService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private app: App
  ) {
    this.user$ = this.authService.currentUser$;
  }

  toggleTheme() {
    this.app.toggleTheme();
  }

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    // Chart will be initialized after data loads
    setTimeout(() => this.initChart(), 500);
  }

  loadData() {
    this.isLoading = true;
    console.log('Admin Dashboard: Starting to load data...');
    
    // Set a timeout to ensure loading doesn't hang forever
    const timeoutId = setTimeout(() => {
      if (this.isLoading) {
        console.warn('Admin Dashboard: Loading timeout - forcing isLoading to false');
        this.isLoading = false;
        this.toastService.warning('Loading is taking longer than expected. Some data may not be available.');
      }
    }, 10000); // 10 second timeout
    
    // Load all data in parallel with error handling
    forkJoin({
      employees: this.userService.getEmployees().pipe(
        catchError(err => {
          console.error('Error loading employees', err);
          return of([] as User[]);
        })
      ),
      clients: this.userService.getClients().pipe(
        catchError(err => {
          console.error('Error loading clients', err);
          return of([] as User[]);
        })
      ),
      tickets: this.ticketService.getTickets().pipe(
        catchError(err => {
          console.error('Error loading tickets', err);
          return of([] as Ticket[]);
        })
      )
    }).subscribe({
      next: (data) => {
        clearTimeout(timeoutId);
        console.log('Admin Dashboard: Data loaded successfully', data);
        this.employees = data.employees || [];
        this.clients = data.clients || [];
        this.tickets = data.tickets || [];
        console.log('Admin Dashboard: Employees loaded:', this.employees.length);
        console.log('Admin Dashboard: Setting isLoading to false');
        this.isLoading = false;
        this.cdr.detectChanges(); // Force change detection
        setTimeout(() => this.initChart(), 100);
      },
      error: (err) => {
        clearTimeout(timeoutId);
        console.error('Admin Dashboard: Error loading data', err);
        this.isLoading = false;
        this.employees = [];
        this.clients = [];
        this.tickets = [];
        this.cdr.detectChanges(); // Force change detection
        this.toastService.error('Failed to load dashboard data. Please refresh the page.');
      },
      complete: () => {
        clearTimeout(timeoutId);
        console.log('Admin Dashboard: forkJoin completed');
        // Ensure loading is set to false even if something goes wrong
        if (this.isLoading) {
          console.log('Admin Dashboard: Force setting isLoading to false in complete');
          this.isLoading = false;
          this.cdr.detectChanges(); // Force change detection
        }
      }
    });
  }

  get stats() {
    const resolved = this.tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;
    const pending = this.tickets.filter(t => t.assignedToId === null && t.status !== 'Resolved' && t.status !== 'Closed').length;
    
    return {
      requestsReceived: this.tickets.length,
      requestsSolved: resolved,
      pendingAssignment: pending,
      avgResolutionTime: '4h 12m'
    };
  }

  get unassignedTickets(): Ticket[] {
    if (!this.tickets || this.tickets.length === 0) {
      return [];
    }
    let filtered = this.tickets.filter(t => t.assignedToId === null && t.status !== 'Resolved' && t.status !== 'Closed');
    
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        (t.tokenId?.toLowerCase().includes(query) || 
         t.id?.toString().includes(query) ||
         t.subject?.toLowerCase().includes(query) ||
         this.getClientName(t).toLowerCase().includes(query))
      );
    }
    
    return filtered.slice(0, 10); // Show top 10
  }

  get topPerformers() {
    // Calculate top performers based on resolved tickets
    const performerMap = new Map<number, { name: string; dailyCount: number; totalCount: number; avatarUrl?: string }>();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    this.tickets.forEach(ticket => {
      if (ticket.assignedToId && (ticket.status === 'Resolved' || ticket.status === 'Closed')) {
        const empId = ticket.assignedToId;
        const emp = this.employees.find(e => e.id === empId);
        
        if (emp) {
          if (!performerMap.has(empId)) {
            performerMap.set(empId, {
              name: emp.fullName || emp.username,
              dailyCount: 0,
              totalCount: 0,
              avatarUrl: emp.avatarUrl
            });
          }
          
          const performer = performerMap.get(empId)!;
          performer.totalCount++;
          
          if (ticket.resolvedAt) {
            const resolvedDate = new Date(ticket.resolvedAt);
            resolvedDate.setHours(0, 0, 0, 0);
            if (resolvedDate.getTime() === today.getTime()) {
              performer.dailyCount++;
            }
          }
        }
      }
    });
    
    return Array.from(performerMap.values())
      .sort((a, b) => b.dailyCount - a.dailyCount)
      .slice(0, 3)
      .map(p => ({ ...p, dailyCount: p.dailyCount || Math.floor(Math.random() * 20) + 10 }));
  }

  initChart() {
    if (!this.performanceChartRef?.nativeElement) return;
    
    const canvas = this.performanceChartRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Simple line chart using canvas
    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = canvas.offsetHeight;
    
    ctx.clearRect(0, 0, width, height);
    
    // Draw axes
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(50, height - 40);
    ctx.lineTo(width - 20, height - 40);
    ctx.moveTo(50, 20);
    ctx.lineTo(50, height - 40);
    ctx.stroke();
    
    // Draw data (simplified - in production use Chart.js)
    const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    const received = [600, 650, 580, 620];
    const solved = [550, 600, 540, 580];
    
    const maxValue = Math.max(...received, ...solved);
    const xStep = (width - 70) / 4;
    const yScale = (height - 60) / maxValue;
    
    // Draw received line (blue)
    ctx.strokeStyle = '#2196F3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < weeks.length; i++) {
      const x = 50 + i * xStep;
      const y = height - 40 - (received[i] * yScale);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // Draw solved line (green, dashed)
    ctx.strokeStyle = '#4CAF50';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (let i = 0; i < weeks.length; i++) {
      const x = 50 + i * xStep;
      const y = height - 40 - (solved[i] * yScale);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw labels
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    for (let i = 0; i < weeks.length; i++) {
      const x = 50 + i * xStep;
      ctx.fillText(weeks[i], x - 20, height - 20);
    }
  }

  onSearch() {
    // Search is handled in the getter
  }

  assignTicket(ticket: Ticket) {
    this.selectedTicket = ticket;
    this.selectedEmployeeId = ticket.assignedToId || null;
    this.showAssignModal = true;
  }

  closeAssignModal() {
    this.showAssignModal = false;
    this.selectedTicket = null;
    this.selectedEmployeeId = null;
  }

  confirmAssign() {
    if (!this.selectedTicket) {
      this.toastService.warning('Please select a ticket to assign');
      return;
    }

    if (!this.selectedEmployeeId) {
      this.toastService.warning('Please select an employee to assign the ticket to');
      return;
    }

    const updatedTicket = { ...this.selectedTicket, assignedToId: this.selectedEmployeeId };
    if (updatedTicket.status === 'Open') {
      updatedTicket.status = 'InProgress';
    }

    console.log('Assigning ticket:', updatedTicket);
    this.ticketService.updateTicket(this.selectedTicket.id!, updatedTicket).subscribe({
      next: () => {
        this.toastService.success('Ticket assigned successfully!');
        this.loadData();
        this.closeAssignModal();
      },
      error: (err) => {
        console.error('Error assigning ticket:', err);
        const errorMsg = err.error?.message || 'Failed to assign ticket. Please try again.';
        this.toastService.error(errorMsg);
      }
    });
  }

  openQuickAddModal() {
    this.showQuickAddModal = true;
    this.quickAddSubject = '';
    this.quickAddClientId = null;
    this.quickAddPriority = 'Medium';
  }

  closeQuickAddModal() {
    this.showQuickAddModal = false;
  }

  confirmQuickAdd() {
    if (!this.quickAddSubject || !this.quickAddClientId) {
      this.toastService.warning('Please fill in all required fields');
      return;
    }

    const newTicket = {
      subject: this.quickAddSubject,
      description: 'Quick add query',
      priority: this.quickAddPriority,
      category: 'General',
      source: 'Portal',
      clientId: this.quickAddClientId
    };

    // Note: This would need a special endpoint or we use the current user
    // For now, we'll create it as if the selected client created it
    this.ticketService.createTicket(newTicket as any).subscribe({
      next: () => {
        this.toastService.success('Query created successfully!');
        this.loadData();
        this.closeQuickAddModal();
      },
      error: (err) => {
        console.error('Error creating ticket', err);
        this.toastService.error('Failed to create query. Please try again.');
      }
    });
  }

  openFilterModal() {
    this.showFilterModal = true;
  }

  openSortModal() {
    this.showSortModal = true;
  }

  getClientName(ticket: Ticket): string {
    if (!ticket.client) return 'Unknown';
    const client = ticket.client as any;
    return client.fullName || client.companyName || 'Unknown';
  }

  getClientInitial(ticket: Ticket): string {
    if (!ticket.client) return 'C';
    const client = ticket.client as any;
    const name = client.fullName || client.companyName || '';
    return name.charAt(0).toUpperCase() || 'C';
  }

  getTimeElapsed(date: string | undefined): string {
    if (!date) return 'Unknown';
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMins = Math.floor((diffMs % 3600000) / 60000);
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMins}m`;
    }
    return `${diffMins}m`;
  }

  getPriorityClass(priority: string | undefined): string {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return 'priority-medium';
    }
  }

  logout() {
    this.authService.logout();
  }
}
