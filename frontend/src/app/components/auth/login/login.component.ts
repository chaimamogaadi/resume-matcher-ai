import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Sign In</h2>
        <p class="subtitle">Welcome back to ResumeMatcher AI</p>

        @if (errorMessage) {
          <div class="error-box">{{ errorMessage }}</div>
        }

        <div class="form-group">
          <label>Username</label>
          <input
            type="text"
            [(ngModel)]="username"
            placeholder="Enter your username"
            class="input"
          />
        </div>

        <div class="form-group">
          <label>Password</label>
          <input
            type="password"
            [(ngModel)]="password"
            placeholder="Enter your password"
            class="input"
          />
        </div>

        <button class="btn-primary" (click)="login()" [disabled]="loading">
          @if (loading) { Signing in... } @else { Sign In }
        </button>

        <p class="switch-link">
          Don't have an account? <a routerLink="/register">Register</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 90vh;
      background: #f1f5f9;
    }
    .auth-card {
      background: white;
      padding: 2.5rem;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      width: 100%;
      max-width: 400px;
    }
    h2 { margin: 0 0 0.25rem; color: #1e293b; font-size: 1.6rem; }
    .subtitle { color: #64748b; margin-bottom: 1.5rem; font-size: 0.95rem; }
    .form-group { margin-bottom: 1.2rem; }
    label { display: block; margin-bottom: 0.4rem; color: #374151; font-size: 0.9rem; font-weight: 500; }
    .input {
      width: 100%;
      padding: 0.65rem 0.9rem;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.95rem;
      box-sizing: border-box;
      transition: border-color 0.2s;
    }
    .input:focus { outline: none; border-color: #38bdf8; }
    .btn-primary {
      width: 100%;
      padding: 0.75rem;
      background: #0ea5e9;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      cursor: pointer;
      margin-top: 0.5rem;
      transition: background 0.2s;
    }
    .btn-primary:hover:not(:disabled) { background: #0284c7; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .error-box {
      background: #fee2e2;
      color: #b91c1c;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
    .switch-link { text-align: center; margin-top: 1.2rem; color: #64748b; font-size: 0.9rem; }
    .switch-link a { color: #0ea5e9; text-decoration: none; }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';
  loading = false;
  errorMessage = '';

  login() {
    if (!this.username || !this.password) {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/upload']); // go to resume upload after login
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Invalid username or password.';
      }
    });
  }
}