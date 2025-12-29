import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-client-invoices',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './client-invoices.html',
  styleUrl: './client-invoices.css'
})
export class ClientInvoicesComponent {
  user$;
  constructor(public authService: AuthService) {
    this.user$ = this.authService.currentUser$;
  }
}
