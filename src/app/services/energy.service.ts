import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { EnergyResponse } from '../models/energy.model';

@Injectable({ providedIn: 'root' })
export class EnergyService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getEnergyData(userId: number, period: string): Observable<EnergyResponse> {
    return this.http.get<EnergyResponse>(`${this.apiUrl}/api/energy/${userId}`, {
      params: { period }
    });
  }
}
