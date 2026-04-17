import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/auth';

  // Sends login request, saves token and username to localStorage on success
  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('username', response.username);
      })
    );
  }

  // Sends register request, saves token on success
  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('username', response.username);
      })
    );
  }

  // Clears stored credentials
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
  }

  // Returns true if a token exists in localStorage
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  // Returns the stored JWT token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Returns the stored username
  getUsername(): string | null {
    return localStorage.getItem('username');
  }
}