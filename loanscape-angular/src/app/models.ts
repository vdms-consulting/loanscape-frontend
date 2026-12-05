export type CounterpartyType = 'BORROWER' | 'LENDER' | 'BOTH';
export type DealStatus = 'DRAFT' | 'UNDER_REVIEW' | 'IN_SYNDICATION' | 'ALLOCATED' | 'ACTIVE' | 'CLOSED' | 'CANCELLED';

export interface Counterparty {
  id: number;
  name: string;
  lei?: string;
  type: CounterpartyType;
  countryCode?: string;
}
export interface CounterpartyRequest {
  name: string; lei?: string; type: CounterpartyType; countryCode?: string;
}
export interface Deal {
  id: number; reference: string; borrowerId: number; borrowerName: string;
  currency: string; amount: number; status: DealStatus;
}
export interface DealRequest {
  reference: string; borrowerId: number; currency: string; amount: number; status: DealStatus;
}
export interface Loan {
  id: number; dealId: number; tranche: string; principal: number;
  interestRate: number; maturityDate: string; currency: string;
}
export interface LoanRequest {
  dealId: number; tranche: string; principal: number;
  interestRate: number; maturityDate: string; currency: string;
}
export interface LoanParticipation {
  id: number; loanId: number; lenderId: number; lenderName: string;
  commitmentAmount: number; allocatedAmount: number;
}
export interface LoanParticipationRequest {
  loanId: number; lenderId: number; commitmentAmount: number; allocatedAmount: number;
}
export interface FinancialEvent {
  id: number; loanId: number; eventType: string; amount: number;
  eventDate: string; currency: string; description?: string;
}
export interface FinancialEventRequest {
  loanId: number; eventType: string; amount: number;
  eventDate: string; currency: string; description?: string;
}
