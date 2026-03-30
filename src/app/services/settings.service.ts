import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ThresholdSetting } from '../models/settings.model';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly apiUrl = environment.apiUrl;
  private thresholdSubject = new BehaviorSubject<number>(500);
  threshold$ = this.thresholdSubject.asObservable();

  constructor(private http: HttpClient) {}

  getThreshold(): Observable<ThresholdSetting> {
    return this.http.get<ThresholdSetting>(`${this.apiUrl}/api/settings/threshold`).pipe(
      tap(setting => this.thresholdSubject.next(setting.threshold))
    );
  }

  updateThreshold(threshold: number): Observable<ThresholdSetting> {
    return this.http.put<ThresholdSetting>(`${this.apiUrl}/api/settings/threshold`, { threshold }).pipe(
      tap(setting => this.thresholdSubject.next(setting.threshold))
    );
  }
}
