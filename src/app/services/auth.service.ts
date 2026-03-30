import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = environment.apiUrl;
  private displayNameSubject = new BehaviorSubject<string>(
    sessionStorage.getItem('displayName') || ''
  );
  displayName$ = this.displayNameSubject.asObservable();

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/api/auth/login`, request).pipe(
      tap(response => {
        if (response.success) {
          sessionStorage.setItem('isAuthenticated', 'true');
          sessionStorage.setItem('displayName', response.displayName || '');
          this.displayNameSubject.next(response.displayName || '');
        }
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('displayName');
    this.displayNameSubject.next('');
  }

  isAuthenticated(): boolean {
    return sessionStorage.getItem('isAuthenticated') === 'true';
  }

  getDisplayName(): string {
    return this.displayNameSubject.value;
  }

  updateDisplayName(name: string): void {
    sessionStorage.setItem('displayName', name);
    this.displayNameSubject.next(name);
  }
}
