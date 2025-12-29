import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import { TicketService, Ticket } from '../../services/ticket.service';
import { ToastService } from '../../services/toast.service';
import { TicketDetailModalComponent } from '../../components/ticket-detail-modal/ticket-detail-modal';
import { App } from '../../app';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TicketDetailModalComponent],
  templateUrl: './client-dashboard.html',
  styleUrl: './client-dashboard.css'
})
export class ClientDashboardComponent implements OnInit {
  user$;
  tickets: Ticket[] = [];
  selectedTicket: Ticket | null = null;
  newTicket: Ticket = {
    subject: '',
    description: '',
    priority: 'Medium',
    category: 'Technical Support'
  };
  showCreateForm = false;
  isLoading = false;
  searchQuery = '';
  statusFilter = '';

  constructor(
    public authService: AuthService,
    private ticketService: TicketService,
    private toastService: ToastService,
    private app: App
  ) {
    this.user$ = this.authService.currentUser$;
  }

  toggleTheme() {
    this.app.toggleTheme();
  }

  ngOnInit() {
    this.loadTickets();
  }

  loadTickets() {
    this.isLoading = true;
    this.ticketService.getTickets().subscribe({
      next: (data) => {
        this.tickets = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading tickets', err);
        this.isLoading = false;
      }
    });
  }

  get inProgressCount(): number {
    return this.tickets.filter(t => t.status === 'InProgress').length;
  }

  get resolvedCount(): number {
    return this.tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;
  }

  get filteredTickets(): Ticket[] {
    let filtered = [...this.tickets];

    // Search filter
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        (t.tokenId?.toLowerCase().includes(query)) ||
        (t.subject?.toLowerCase().includes(query)) ||
        (t.description?.toLowerCase().includes(query))
      );
    }

    // Status filter
    if (this.statusFilter) {
      filtered = filtered.filter(t => t.status === this.statusFilter);
    }

    return filtered;
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.newTicket = {
        subject: '',
        description: '',
        priority: 'Medium',
        category: 'Technical Support'
      };
    }
  }

  createTicket() {
    if (!this.newTicket.subject || !this.newTicket.description) {
      this.toastService.warning('Please fill in all required fields');
      return;
    }

    const ticketToCreate = {
      subject: this.newTicket.subject.trim(),
      description: this.newTicket.description.trim(),
      priority: this.newTicket.priority || 'Medium',
      category: this.newTicket.category || 'Technical Support',
      source: 'Portal'
    };

    this.ticketService.createTicket(ticketToCreate).subscribe({
      next: (ticket) => {
        this.toastService.success('Query created successfully!');
        this.loadTickets();
        this.toggleCreateForm();
      },
      error: (err) => {
        console.error('Error creating ticket', err);
        this.toastService.error('Failed to create query. Please try again.');
      }
    });
  }

  viewTicket(ticket: Ticket) {
    this.selectedTicket = ticket;
  }

  closeTicketDetail() {
    this.selectedTicket = null;
  }

  getStatusClass(status: string | undefined): string {
    switch (status) {
      case 'Open': return 'status-open';
      case 'InProgress': return 'status-in-progress';
      case 'Resolved': return 'status-resolved';
      case 'Closed': return 'status-closed';
      case 'PendingAction': return 'status-pending';
      default: return 'status-open';
    }
  }

  formatDate(date: string | undefined): string {
    if (!date) return 'N/A';
    const d = new Date(date);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  getTimeAgo(date: string | undefined): string {
    if (!date) return 'Unknown';
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} ${diffMins === 1 ? 'min' : 'mins'} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} ${diffHours === 1 ? 'hr' : 'hrs'} ago`;
    } else {
      return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    }
  }

  logout() {
    this.authService.logout();
  }
}
