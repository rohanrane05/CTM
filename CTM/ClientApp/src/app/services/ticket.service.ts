import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from './auth';

export interface Ticket {
  id?: number;
  tokenId?: string;
  subject: string;
  description: string;
  status?: string; // Open, InProgress, Resolved, Closed, PendingAction
  priority: string; // Low, Medium, High
  category?: string; // Technical Support, Billing, Development, Security, Product Feedback
  source?: string; // Portal, Email, Phone, Chat
  createdAt?: string;
  updatedAt?: string;
  resolvedAt?: string;
  clientId?: number;
  assignedToId?: number;
  resolvedById?: number;
  client?: User;
  assignedTo?: User;
  resolvedBy?: User;
}

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private apiUrl = 'https://localhost:7008/api/tickets';

  constructor(private http: HttpClient) {}

  getTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(this.apiUrl);
  }

  createTicket(ticket: Ticket): Observable<Ticket> {
    return this.http.post<Ticket>(this.apiUrl, ticket);
  }

  updateTicket(id: number, ticket: Ticket): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, ticket);
  }

  getTicket(id: number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.apiUrl}/${id}`);
  }
}
