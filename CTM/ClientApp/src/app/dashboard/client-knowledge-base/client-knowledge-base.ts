import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-client-knowledge-base',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './client-knowledge-base.html',
  styleUrl: './client-knowledge-base.css'
})
export class ClientKnowledgeBaseComponent {
  user$;
  constructor(public authService: AuthService) {
    this.user$ = this.authService.currentUser$;
  }
}
