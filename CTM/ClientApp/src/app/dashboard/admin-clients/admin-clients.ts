import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../../services/auth';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../services/toast.service';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-admin-clients',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoadingSpinnerComponent],
  templateUrl: './admin-clients.html',
  styleUrl: './admin-clients.css'
})
export class AdminClientsComponent implements OnInit {
  clients: User[] = [];
  isLoading = false;

  constructor(
    public authService: AuthService,
    private userService: UserService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.loadClients();
  }

  loadClients() {
    this.isLoading = true;
    this.userService.getClients().subscribe({
      next: (data) => {
        this.clients = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading clients', err);
        this.isLoading = false;
        this.toastService.error('Failed to load clients');
      }
    });
  }
}

