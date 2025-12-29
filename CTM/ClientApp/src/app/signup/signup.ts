import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class SignupComponent {
  signupData = {
    username: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    email: '',
    role: 'Client' as 'Client' | 'Employee' | 'Admin',
    companyName: ''
  };
  
  error = '';
  isLoading = false;

  constructor(
    private authService: AuthService, 
    private router: Router,
    private toastService: ToastService
  ) {}

  signup() {
    this.error = '';

    // Validation
    if (!this.signupData.username || !this.signupData.password || !this.signupData.fullName || !this.signupData.email) {
      this.error = 'Please fill in all required fields';
      return;
    }

    if (this.signupData.password !== this.signupData.confirmPassword) {
      this.error = 'Passwords do not match';
      return;
    }

    if (this.signupData.password.length < 6) {
      this.error = 'Password must be at least 6 characters';
      return;
    }

    this.isLoading = true;

    const registerData = {
      username: this.signupData.username,
      password: this.signupData.password,
      fullName: this.signupData.fullName,
      email: this.signupData.email,
      role: this.signupData.role
    };

    this.authService.register(registerData).subscribe({
      next: () => {
        this.isLoading = false;
        this.toastService.success('Account created successfully! Logging you in...');
        // Auto login after registration
        this.authService.login({
          username: this.signupData.username,
          password: this.signupData.password,
          role: this.signupData.role
        }).subscribe({
          next: (user) => {
            if (user.role === 'Admin') {
              this.router.navigate(['/admin-dashboard']);
            } else if (user.role === 'Employee') {
              this.router.navigate(['/employee-dashboard']);
            } else {
              this.router.navigate(['/client-dashboard']);
            }
          },
          error: (err) => {
            console.error('Auto login error:', err);
            this.toastService.error('Account created but login failed. Please login manually.');
            this.router.navigate(['/login']);
          }
        });
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Signup error:', err);
        
        if (err.status === 400) {
          if (err.error && typeof err.error === 'string') {
            this.error = err.error;
            this.toastService.error(err.error);
          } else if (err.error && err.error.message) {
            this.error = err.error.message;
            this.toastService.error(err.error.message);
          } else {
            this.error = 'Registration failed. Username may already exist.';
            this.toastService.error(this.error);
          }
        } else {
          this.error = 'An error occurred. Please try again.';
          this.toastService.error(this.error);
        }
      }
    });
  }
}

