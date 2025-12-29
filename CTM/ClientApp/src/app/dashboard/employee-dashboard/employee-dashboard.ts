import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import { App } from '../../app';
import { TicketService, Ticket } from '../../services/ticket.service';
import { TicketDetailModalComponent } from '../../components/ticket-detail-modal/ticket-detail-modal';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, TicketDetailModalComponent, RouterModule],
  templateUrl: './employee-dashboard.html',
  styleUrl: './employee-dashboard.css'
})
export class EmployeeDashboardComponent implements OnInit {
  user$;
  tickets: Ticket[] = [];
  selectedTicket: Ticket | null = null;
  isLoading = false;
  activeTab: 'all' | 'assigned' | 'unclaimed' | 'high-priority' = 'assigned';
  
  // Pagination
  currentPage = 1;
  pageSize = 5;
  Math = Math;

  // Date/Time
  currentDateTime = '';

  constructor(
    public authService: AuthService,
    private ticketService: TicketService,
    private toastService: ToastService,
    private app: App
  ) {
    this.user$ = this.authService.currentUser$;
    this.updateDateTime();
    setInterval(() => this.updateDateTime(), 60000); // Update every minute
  }

  ngOnInit() {
    this.loadTickets();
  }

  updateDateTime() {
    const now = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = days[now.getDay()];
    const month = months[now.getMonth()];
    const date = now.getDate();
    const year = now.getFullYear();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    this.currentDateTime = `${day}, ${month} ${date}, ${year} ${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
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

  get myTickets(): Ticket[] {
    const userId = this.authService.currentUserValue?.id;
    return this.tickets.filter(t => t.assignedToId === userId);
  }

  get queueTickets(): Ticket[] {
    return this.tickets.filter(t => t.assignedToId === null);
  }

  get highPriorityTickets(): Ticket[] {
    return this.tickets.filter(t => t.priority === 'High');
  }

  get displayedTickets(): Ticket[] {
    let result: Ticket[] = [];
    switch (this.activeTab) {
      case 'all':
        result = this.tickets;
        break;
      case 'assigned':
        result = this.myTickets;
        break;
      case 'unclaimed':
        result = this.queueTickets;
        break;
      case 'high-priority':
        result = this.highPriorityTickets;
        break;
      default:
        result = this.myTickets;
    }
    // Reset to first page when switching tabs
    this.currentPage = 1;
    return result;
  }

  get paginatedTickets(): Ticket[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.displayedTickets.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.displayedTickets.length / this.pageSize);
  }

  setActiveTab(tab: 'all' | 'assigned' | 'unclaimed' | 'high-priority') {
    this.activeTab = tab;
    this.currentPage = 1; // Reset to first page when switching tabs
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPages = Math.min(this.totalPages, 5);
    const startPage = Math.max(1, this.currentPage - 2);
    const endPage = Math.min(this.totalPages, startPage + maxPages - 1);
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }

  goToPage(page: number) {
    this.currentPage = page;
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  get solvedToday(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.tickets.filter(t => {
      if (t.status !== 'Resolved' && t.status !== 'Closed') return false;
      const resolvedDate = t.resolvedAt ? new Date(t.resolvedAt) : null;
      if (!resolvedDate) return false;
      resolvedDate.setHours(0, 0, 0, 0);
      return resolvedDate.getTime() === today.getTime();
    }).length;
  }

  get totalSolved(): number {
    return this.tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;
  }

  get avgResponseTime(): string {
    // Simplified calculation - in real app, calculate from created to first response
    return '14m';
  }

  getStatusClass(status: string | undefined): string {
    switch (status) {
      case 'Open': return 'status-open';
      case 'InProgress': return 'status-in-progress';
      case 'Resolved': return 'status-resolved';
      case 'Closed': return 'status-closed';
      case 'Unassigned': return 'status-unassigned';
      default: return 'status-open';
    }
  }

  getPriorityClass(priority: string | undefined): string {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return 'priority-medium';
    }
  }

  getPriorityIcon(priority: string | undefined): string {
    switch (priority) {
      case 'High': return 'fas fa-exclamation-circle';
      case 'Medium': return 'fas fa-chart-bar';
      case 'Low': return 'fas fa-chart-bar';
      default: return 'fas fa-chart-bar';
    }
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

  pickUpTicket(ticket: Ticket) {
    const userId = this.authService.currentUserValue?.id;
    if (!userId) return;

    const updatedTicket = { ...ticket, assignedToId: userId, status: 'InProgress' };
    this.ticketService.updateTicket(ticket.id!, updatedTicket).subscribe({
      next: () => {
        this.loadTickets();
        this.currentPage = 1;
      },
      error: (err) => console.error('Error picking up ticket', err)
    });
  }

  updateStatus(ticket: Ticket, event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const newStatus = selectElement.value;
    
    const updatedTicket = { ...ticket, status: newStatus };
    if (newStatus === 'Resolved') {
      updatedTicket.resolvedAt = new Date().toISOString();
      updatedTicket.resolvedById = this.authService.currentUserValue?.id;
    } else if (newStatus !== 'Resolved' && newStatus !== 'Closed') {
      updatedTicket.resolvedAt = undefined;
      updatedTicket.resolvedById = undefined;
    }

    this.ticketService.updateTicket(ticket.id!, updatedTicket).subscribe({
      next: () => {
        this.toastService.success(`Ticket status updated to ${newStatus}`);
        this.loadTickets();
      },
      error: (err) => {
        console.error('Error updating status', err);
        this.toastService.error('Failed to update ticket status');
        // Revert the select value
        selectElement.value = ticket.status || 'Open';
      }
    });
  }

  viewTicket(ticket: Ticket) {
    this.selectedTicket = ticket;
  }

  closeTicketDetail() {
    this.selectedTicket = null;
  }

  toggleTheme() {
    this.app.toggleTheme();
  }

  logout() {
    this.authService.logout();
  }
}
