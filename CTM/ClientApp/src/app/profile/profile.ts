import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService, User } from '../services/auth';
import { UserService } from '../services/user.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  profileData = {
    fullName: '',
    email: '',
    companyName: '',
    department: '',
    avatarUrl: ''
  };
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isUploading = false;
  isSaving = false;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private toastService: ToastService
  ) { }

  ngOnInit() {
    this.user = this.authService.currentUserValue;
    if (this.user) {
      this.profileData = {
        fullName: this.user.fullName || '',
        email: this.user.email || '',
        companyName: this.user.companyName || '',
        department: this.user.department || '',
        avatarUrl: this.user.avatarUrl || ''
      };
      this.previewUrl = this.user.avatarUrl || null;
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrl = e.target.result;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  uploadAvatar() {
    if (!this.selectedFile || !this.user) return;

    this.isUploading = true;
    this.userService.uploadAvatar(this.user.id, this.selectedFile).subscribe({
      next: (response) => {
        this.isUploading = false;
        this.profileData.avatarUrl = response.avatarUrl;
        this.previewUrl = response.avatarUrl;
        this.toastService.success('Profile image uploaded successfully!');

        // Update current user
        if (this.user) {
          this.user.avatarUrl = response.avatarUrl;
          localStorage.setItem('currentUser', JSON.stringify(this.user));
        }
      },
      error: (err) => {
        this.isUploading = false;
        this.toastService.error('Failed to upload image. Please try again.');
      }
    });
  }

  saveProfile() {
    if (!this.user) {
      this.toastService.error('User not found. Please login again.');
      return;
    }

    if (!this.profileData.fullName || !this.profileData.email) {
      this.toastService.warning('Please fill in required fields (Full Name and Email)');
      return;
    }

    this.isSaving = true;
    console.log('Saving profile:', this.profileData);

    this.userService.updateProfile(this.user.id, this.profileData).subscribe({
      next: (updatedUser: any) => {
        console.log('Profile updated response:', updatedUser);
        this.isSaving = false;

        // IMPORTANT: The backend returns the user object WITHOUT the token.
        // We must preserve the existing token.
        if (this.user && this.user.token) {
          const userWithToken = {
            ...updatedUser,
            token: this.user.token // Preserve the token
          };

          // Update local state
          this.user = userWithToken;

          // Update Auth Service and Local Storage
          this.authService.updateCurrentUser(userWithToken);
          localStorage.setItem('currentUser', JSON.stringify(userWithToken));

          this.toastService.success('Profile updated successfully!');
        } else {
          // Fallback if something is wrong with the current user state
          this.toastService.warning('Profile updated, but session might need refresh.');
        }
      },
      error: (err) => {
        console.error('Error updating profile:', err);
        this.isSaving = false;
        let errorMsg = 'Failed to update profile. Please try again.';
        if (err.error && typeof err.error === 'string') {
          errorMsg = err.error;
        } else if (err.error?.message) {
          errorMsg = err.error.message;
        } else if (err.message) {
          errorMsg = err.message;
        }
        this.toastService.error(errorMsg);
      }
    });
  }

  getDashboardRoute(): string {
    if (!this.user) return '/login';
    if (this.user.role === 'Admin') return '/admin-dashboard';
    if (this.user.role === 'Employee') return '/employee-dashboard';
    return '/client-dashboard';
  }
}

