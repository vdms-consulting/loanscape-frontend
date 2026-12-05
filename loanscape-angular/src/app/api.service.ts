import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Counterparty, CounterpartyRequest, Deal, DealRequest, Loan, LoanRequest,
  LoanParticipation, LoanParticipationRequest, FinancialEvent, FinancialEventRequest
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  counterparties(): Observable<Counterparty[]> {
    return this.http.get<Counterparty[]>(`${this.base}/counterparties`);
  }
  createCounterparty(data: CounterpartyRequest): Observable<Counterparty> {
    return this.http.post<Counterparty>(`${this.base}/counterparties`, data);
  }
  deals(): Observable<Deal[]> {
    return this.http.get<Deal[]>(`${this.base}/deals`);
  }
  createDeal(data: DealRequest): Observable<Deal> {
    return this.http.post<Deal>(`${this.base}/deals`, data);
  }
  loansByDeal(dealId: number): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.base}/loans/by-deal/${dealId}`);
  }
  createLoan(data: LoanRequest): Observable<Loan> {
    return this.http.post<Loan>(`${this.base}/loans`, data);
  }
  participationsByLoan(loanId: number): Observable<LoanParticipation[]> {
    return this.http.get<LoanParticipation[]>(`${this.base}/loan-participations/by-loan/${loanId}`);
  }
  createParticipation(data: LoanParticipationRequest): Observable<LoanParticipation> {
    return this.http.post<LoanParticipation>(`${this.base}/loan-participations`, data);
  }
  eventsByLoan(loanId: number): Observable<FinancialEvent[]> {
    return this.http.get<FinancialEvent[]>(`${this.base}/loans/${loanId}/financial-events`);
  }
  createEvent(data: FinancialEventRequest): Observable<FinancialEvent> {
    return this.http.post<FinancialEvent>(`${this.base}/financial-events`, data);
  }
}
