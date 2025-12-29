import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Ticket } from '../../services/ticket.service';

@Component({
  selector: 'app-ticket-detail-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ticket-detail-modal.html',
  styleUrl: './ticket-detail-modal.css'
})
export class TicketDetailModalComponent {
  @Input() ticket: Ticket | null = null;
  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }
}
