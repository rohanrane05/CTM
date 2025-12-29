import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../../services/auth';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../services/toast.service';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-admin-employees',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoadingSpinnerComponent],
  templateUrl: './admin-employees.html',
  styleUrl: './admin-employees.css'
})
export class AdminEmployeesComponent implements OnInit {
  employees: User[] = [];
  isLoading = false;
  showCreateModal = false;
  newEmployee = {
    username: '',
    password: '',
    fullName: '',
    email: '',
    department: ''
  };

  constructor(
    public authService: AuthService,
    private userService: UserService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.isLoading = true;
    this.userService.getEmployees().subscribe({
      next: (data) => {
        this.employees = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading employees', err);
        this.isLoading = false;
        this.toastService.error('Failed to load employees');
      }
    });
  }

  openCreateModal() {
    this.showCreateModal = true;
    this.newEmployee = { username: '', password: '', fullName: '', email: '', department: '' };
  }

  closeCreateModal() {
    this.showCreateModal = false;
  }

  createEmployee() {
    if (!this.newEmployee.username || !this.newEmployee.password || !this.newEmployee.fullName || !this.newEmployee.email) {
      this.toastService.warning('Please fill in all required fields');
      return;
    }

    this.userService.createEmployee(this.newEmployee).subscribe({
      next: () => {
        this.toastService.success('Employee created successfully!');
        this.loadEmployees();
        this.closeCreateModal();
      },
      error: (err) => {
        console.error('Error creating employee', err);
        const errorMsg = err.error?.message || 'Failed to create employee';
        this.toastService.error(errorMsg);
      }
    });
  }
}

