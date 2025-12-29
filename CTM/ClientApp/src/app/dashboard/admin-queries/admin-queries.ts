import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import { TicketService, Ticket } from '../../services/ticket.service';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../services/toast.service';
import { TicketDetailModalComponent } from '../../components/ticket-detail-modal/ticket-detail-modal';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-admin-queries',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TicketDetailModalComponent, LoadingSpinnerComponent],
  templateUrl: './admin-queries.html',
  styleUrl: './admin-queries.css'
})
export class AdminQueriesComponent implements OnInit {
  tickets: Ticket[] = [];
  employees: any[] = [];
  isLoading = false;
  searchQuery = '';
  statusFilter = '';
  priorityFilter = '';
  selectedTicket: Ticket | null = null;
  selectedEmployeeId: number | null = null;
  showAssignModal = false;

  constructor(
    public authService: AuthService,
    private ticketService: TicketService,
    private userService: UserService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.ticketService.getTickets().subscribe({
      next: (data) => {
        this.tickets = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading tickets', err);
        this.isLoading = false;
        this.toastService.error('Failed to load queries');
      }
    });

    this.userService.getEmployees().subscribe({
      next: (emps) => {
        this.employees = emps;
      },
      error: (err) => {
        console.error('Error loading employees', err);
      }
    });
  }

  get filteredTickets(): Ticket[] {
    let filtered = [...this.tickets];

    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        (t.tokenId?.toLowerCase().includes(query) ||
         t.subject?.toLowerCase().includes(query) ||
         t.description?.toLowerCase().includes(query))
      );
    }

    if (this.statusFilter) {
      filtered = filtered.filter(t => t.status === this.statusFilter);
    }

    if (this.priorityFilter) {
      filtered = filtered.filter(t => t.priority === this.priorityFilter);
    }

    return filtered;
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
    if (!this.selectedTicket || !this.selectedEmployeeId) return;

    const updatedTicket = { ...this.selectedTicket, assignedToId: this.selectedEmployeeId };
    if (updatedTicket.status === 'Open') {
      updatedTicket.status = 'InProgress';
    }

    this.ticketService.updateTicket(this.selectedTicket.id!, updatedTicket).subscribe({
      next: () => {
        this.toastService.success('Query assigned successfully!');
        this.loadData();
        this.closeAssignModal();
      },
      error: (err) => {
        this.toastService.error('Failed to assign query');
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
}

