import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DisplayNameSetting } from '../models/settings.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getDisplayName(): Observable<DisplayNameSetting> {
    return this.http.get<DisplayNameSetting>(`${this.apiUrl}/api/admin/displayName`);
  }

  updateDisplayName(displayName: string): Observable<DisplayNameSetting> {
    return this.http.put<DisplayNameSetting>(`${this.apiUrl}/api/admin/displayName`, { displayName });
  }
}
