
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';

export interface Deal {
  id?: number;
  reference: string;
  borrowerId: number;
  borrowerName?: string;
  currency: string;
  amount: number;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class DealService {

  private apiUrl = `${environment.apiUrl}/deals`;

  constructor(private http: HttpClient) {}

  findAll(): Observable<Deal[]> {
    return this.http.get<Deal[]>(this.apiUrl);
  }

  findById(id: number): Observable<Deal> {
    return this.http.get<Deal>(`${this.apiUrl}/${id}`);
  }

  create(deal: Deal): Observable<Deal> {
    return this.http.post<Deal>(this.apiUrl, deal);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}