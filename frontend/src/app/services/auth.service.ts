import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api/users';
  private tokenKey = 'auth_token';
  private userKey = 'auth_user';

  private isLoggedInSubject = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this.isLoggedInSubject.asObservable();

  constructor(private http: HttpClient) {}

  /** Register a new user */
  register(username: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, { username, password })
      .pipe(
        tap((response) => {
          if (response.success) {
            this.storeAuth(response.data);
          }
        })
      );
  }

  /** Login user */
  login(username: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, { username, password })
      .pipe(
        tap((response) => {
          if (response.success) {
            this.storeAuth(response.data);
          }
        })
      );
  }

  /** Logout user */
  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.isLoggedInSubject.next(false);
  }

  /** Get the stored JWT token */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /** Get the stored user info */
  getUser(): { id: number; username: string } | null {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) : null;
  }

  /** Check if user is authenticated */
  isAuthenticated(): boolean {
    return this.hasToken();
  }

  private hasToken(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  private storeAuth(data: { id: number; username: string; token: string }): void {
    localStorage.setItem(this.tokenKey, data.token);
    localStorage.setItem(
      this.userKey,
      JSON.stringify({ id: data.id, username: data.username })
    );
    this.isLoggedInSubject.next(true);
  }
}
