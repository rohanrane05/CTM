import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  selectedRole: 'Client' | 'Employee' | 'Admin' = 'Client';
  credentials = { username: '', password: '' };
  rememberMe = false;
  showPassword = false;
  error = '';
  isLoading = false;

  constructor(private authService: AuthService, private router: Router) {}

  login() {
    if (!this.credentials.username || !this.credentials.password) {
      this.error = 'Please enter both username and password';
      return;
    }

    this.error = '';
    this.isLoading = true;

    const loginData = {
      ...this.credentials,
      role: this.selectedRole
    };

    this.authService.login(loginData).subscribe({
      next: (user) => {
        this.isLoading = false;
        // Store remember me preference
        if (this.rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }
        
        // Navigate based on role
        if (user.role === 'Admin') {
          this.router.navigate(['/admin-dashboard']);
        } else if (user.role === 'Employee') {
          this.router.navigate(['/employee-dashboard']);
        } else {
          this.router.navigate(['/client-dashboard']);
        }
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Login error:', err);
        
        if (err.status === 0) {
          this.error = 'Cannot connect to server. Please make sure the backend is running on https://localhost:7008';
        } else if (err.status === 400) {
          if (err.error && typeof err.error === 'string') {
            this.error = err.error;
          } else if (err.error && err.error.message) {
            this.error = err.error.message;
          } else {
            this.error = 'Invalid username or password. Please check your credentials.';
          }
        } else if (err.status === 401) {
          this.error = 'Unauthorized. Please check your credentials.';
        } else if (err.status === 500) {
          this.error = 'Server error. Please try again later.';
        } else {
          this.error = 'An error occurred. Please try again.';
        }
      }
    });
  }
}
