
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environments/environment';
export interface Counterparty {
  id?: number;
  name: string;
  lei: string;
  type: string;
  countryCode: string;
}

@Injectable({
  providedIn: 'root'
})
export class CounterpartyService {

  private apiUrl = `${environment.apiUrl}/counterparties`;

  constructor(private http: HttpClient) {}

  findAll(): Observable<Counterparty[]> {
    return this.http.get<Counterparty[]>(this.apiUrl);
  }

  findById(id: number): Observable<Counterparty> {
    return this.http.get<Counterparty>(`${this.apiUrl}/${id}`);
  }

  create(data: Counterparty): Observable<Counterparty> {
    return this.http.post<Counterparty>(this.apiUrl, data);
  }

  update(id: number, data: Counterparty): Observable<Counterparty> {
    return this.http.put<Counterparty>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}