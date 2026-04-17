import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './services/auth.service';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav class="navbar">
      <span class="brand">ResumeMatcher AI</span>

      @if (authService.isLoggedIn()) {
        <div class="nav-links">
          <a routerLink="/upload">Upload Resume</a>
          <a routerLink="/job">Add Job</a>
          <a routerLink="/dashboard">Dashboard</a>
          <a routerLink="/history">History</a>
          <button class="btn-logout" (click)="logout()">Logout</button>
        </div>
      }
    </nav>

    <!-- All routed components render here -->
    <main class="main-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      height: 60px;
      background: #1e293b;
      color: white;
    }
    .brand {
      font-size: 1.2rem;
      font-weight: 600;
      color: #38bdf8;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    .nav-links a {
      color: #cbd5e1;
      text-decoration: none;
      font-size: 0.95rem;
    }
    .nav-links a:hover {
      color: white;
    }
    .btn-logout {
      background: #ef4444;
      color: white;
      border: none;
      padding: 0.4rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.9rem;
    }
    .main-content {
      min-height: calc(100vh - 60px);
      background: #f1f5f9;
    }
  `]
})
export class AppComponent {
  // inject() is the Angular 18 way — no constructor injection
  authService = inject(AuthService);
  private router = inject(Router);

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}


