import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from './api.service';
import { Counterparty, Deal, Loan, LoanParticipation, FinancialEvent } from './models';

type Section = 'overview' | 'counterparties' | 'deals' | 'loans';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CurrencyPipe, DatePipe],
  template: `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand"><div class="brand-mark">L</div><div><strong>LOANSCAPE</strong><small>CoreSystem · TPC</small></div></div>
      <div class="nav-label">ESPACE DE TRAVAIL</div>
      <button [class.active]="section==='overview'" (click)="navigate('overview')">⌂ <span>Vue d'ensemble</span></button>
      <button [class.active]="section==='counterparties'" (click)="navigate('counterparties')">◎ <span>Contreparties</span></button>
      <button [class.active]="section==='deals'" (click)="navigate('deals')">▤ <span>Deals</span></button>
      <button [class.active]="section==='loans'" (click)="navigate('loans')">⇄ <span>Tranches & participations</span></button>
      <div class="sidebar-foot">Environnement de développement<br><b>H2 · API locale</b></div>
    </aside>

    <main class="main">
      <header class="topbar"><div><span class="eyebrow">CORPORATE & INVESTMENT BANKING</span><h1>{{ pageTitle }}</h1></div><div class="top-right"><span class="status-dot"></span> Connecté à l'API <span class="avatar">TPC</span></div></header>
      <div class="content">
        <div class="alert error" *ngIf="error">{{ error }}</div>
        <div class="alert success" *ngIf="success">{{ success }}</div>

        <ng-container *ngIf="section==='overview'">
          <div class="intro"><div><h2>Bienvenue dans LOANSCAPE</h2><p>Suivi des opérations de financement syndiqué et de leurs participants.</p></div><span class="env">MVP · DEV</span></div>
          <div class="metrics">
            <article class="metric"><span>CONTREPARTIES</span><strong>{{ counterparties.length }}</strong><small>Emprunteurs et prêteurs</small></article>
            <article class="metric"><span>DEALS</span><strong>{{ deals.length }}</strong><small>Opérations enregistrées</small></article>
            <article class="metric"><span>TRANCHES CHARGÉES</span><strong>{{ loans.length }}</strong><small>Pour le deal sélectionné</small></article>
          </div>
          <section class="panel"><div class="panel-head"><div><h3>Démarrage rapide</h3><p>La base est vide par défaut. Créez vos premières données.</p></div></div>
            <div class="quick-actions"><button class="primary" (click)="navigate('counterparties')">Créer une contrepartie</button><button class="secondary" (click)="navigate('deals')">Créer un deal</button><button class="secondary" (click)="navigate('loans')">Consulter les tranches</button></div>
          </section>
        </ng-container>

        <ng-container *ngIf="section==='counterparties'">
          <div class="split">
            <section class="panel"><div class="panel-head"><div><h3>Contreparties</h3><p>{{ counterparties.length }} élément(s)</p></div><button class="secondary small" (click)="loadCounterparties()">Actualiser</button></div>
              <div class="table-wrap"><table><thead><tr><th>Nom</th><th>LEI</th><th>Type</th><th>Pays</th></tr></thead><tbody>
                <tr *ngFor="let c of counterparties"><td class="strong">{{ c.name }}</td><td>{{ c.lei || '—' }}</td><td><span class="tag">{{ c.type }}</span></td><td>{{ c.countryCode || '—' }}</td></tr>
                <tr *ngIf="!counterparties.length"><td colspan="4" class="empty">Aucune contrepartie. Utilisez le formulaire pour commencer.</td></tr>
              </tbody></table></div>
            </section>
            <section class="panel form-panel"><div class="panel-head"><div><h3>Nouvelle contrepartie</h3><p>Créer un emprunteur ou un prêteur</p></div></div>
              <form [formGroup]="counterpartyForm" (ngSubmit)="createCounterparty()">
                <label>Nom <input formControlName="name" placeholder="Nom de l'établissement"></label>
                <label>LEI <input formControlName="lei" placeholder="Identifiant LEI (optionnel)"></label>
                <label>Type <select formControlName="type"><option value="BORROWER">Emprunteur</option><option value="LENDER">Prêteur</option><option value="BOTH">Les deux</option></select></label>
                <label>Pays (ISO) <input formControlName="countryCode" maxlength="2" placeholder="FR"></label>
                <button class="primary full" type="submit" [disabled]="counterpartyForm.invalid || saving">Créer la contrepartie</button>
              </form>
            </section>
          </div>
        </ng-container>

        <ng-container *ngIf="section==='deals'">
          <div class="split">
            <section class="panel"><div class="panel-head"><div><h3>Deals</h3><p>{{ deals.length }} opération(s)</p></div><button class="secondary small" (click)="loadDeals()">Actualiser</button></div>
              <div class="table-wrap"><table><thead><tr><th>Référence</th><th>Emprunteur</th><th>Montant</th><th>Statut</th></tr></thead><tbody>
                <tr *ngFor="let d of deals"><td class="strong">{{ d.reference }}</td><td>{{ d.borrowerName }}</td><td>{{ d.amount | number:'1.2-2' }} {{ d.currency }}</td><td><span class="tag">{{ d.status }}</span></td></tr>
                <tr *ngIf="!deals.length"><td colspan="4" class="empty">Aucun deal enregistré.</td></tr>
              </tbody></table></div>
            </section>
            <section class="panel form-panel"><div class="panel-head"><div><h3>Nouveau deal</h3><p>Rattacher un emprunteur existant</p></div></div>
              <form [formGroup]="dealForm" (ngSubmit)="createDeal()">
                <label>Référence <input formControlName="reference" placeholder="LOAN-2026-001"></label>
                <label>Emprunteur <select formControlName="borrowerId"><option [ngValue]="null">Sélectionner</option><option *ngFor="let c of borrowers" [ngValue]="c.id">{{ c.name }}</option></select></label>
                <label>Devise <input formControlName="currency" maxlength="3"></label>
                <label>Montant <input type="number" formControlName="amount" min="0.01"></label>
                <label>Statut <select formControlName="status"><option value="DRAFT">Brouillon</option><option value="UNDER_REVIEW">En revue</option><option value="IN_SYNDICATION">En syndication</option><option value="ALLOCATED">Alloué</option><option value="ACTIVE">Actif</option></select></label>
                <button class="primary full" type="submit" [disabled]="dealForm.invalid || saving || !borrowers.length">Créer le deal</button>
                <small class="hint" *ngIf="!borrowers.length">Créez d'abord une contrepartie de type emprunteur.</small>
              </form>
            </section>
          </div>
        </ng-container> 

        <ng-container *ngIf="section==='loans'">
          <section class="panel"><div class="panel-head"><div><h3>Tranches d'un deal</h3><p>Sélectionnez une opération pour consulter ses tranches.</p></div></div>
            <div class="toolbar"><label class="inline-label">Deal <select [value]="selectedDealId ?? ''" (change)="selectDeal($any($event.target).value)"><option value="">Sélectionner un deal</option><option *ngFor="let d of deals" [value]="d.id">{{ d.reference }} — {{ d.borrowerName }}</option></select></label></div>
            <div class="table-wrap"><table><thead><tr><th>Tranche</th><th>Principal</th><th>Taux</th><th>Échéance</th><th>Devise</th></tr></thead><tbody>
              <tr *ngFor="let l of loans" [class.selected]="selectedLoan?.id === l.id" (click)="selectLoan(l)"><td class="strong">{{ l.tranche }}</td><td>{{ l.principal | number:'1.2-2' }}</td><td>{{ l.interestRate }} %</td><td>{{ l.maturityDate | date:'dd/MM/yyyy' }}</td><td>{{ l.currency }}</td></tr>
              <tr *ngIf="selectedDealId && !loans.length"><td colspan="5" class="empty">Aucune tranche pour ce deal.</td></tr>
            </tbody></table></div>
          </section>
          <div class="split lower">
            <section class="panel form-panel"><div class="panel-head"><div><h3>Créer une tranche</h3><p>Une tranche est rattachée à un deal.</p></div></div>
              <form [formGroup]="loanForm" (ngSubmit)="createLoan()">
                <label>Deal <select formControlName="dealId"><option [ngValue]="null">Sélectionner</option><option *ngFor="let d of deals" [ngValue]="d.id">{{ d.reference }}</option></select></label>
                <label>Nom de tranche <input formControlName="tranche" placeholder="Tranche A"></label>
                <label>Principal <input type="number" formControlName="principal" min="0.01"></label>
                <label>Taux (%) <input type="number" formControlName="interestRate" step="0.0001"></label>
                <label>Échéance <input type="date" formControlName="maturityDate"></label>
                <label>Devise <input formControlName="currency" maxlength="3"></label>
                <button class="primary full" type="submit" [disabled]="loanForm.invalid || saving || !deals.length">Créer la tranche</button>
              </form>
            </section>
            <section class="panel"><div class="panel-head"><div><h3>Détail de la tranche</h3><p>{{ selectedLoan ? selectedLoan.tranche : 'Sélectionnez une tranche' }}</p></div></div>
              <ng-container *ngIf="selectedLoan; else noLoan">
                <h4>Participations</h4>
                <div class="table-wrap"><table><thead><tr><th>Prêteur</th><th>Engagement</th><th>Allocation</th></tr></thead><tbody>
                  <tr *ngFor="let p of participations"><td>{{ p.lenderName }}</td><td>{{ p.commitmentAmount | number:'1.2-2' }}</td><td>{{ p.allocatedAmount | number:'1.2-2' }}</td></tr>
                  <tr *ngIf="!participations.length"><td colspan="3" class="empty">Aucune participation.</td></tr>
                </tbody></table></div>
                <h4>Événements financiers</h4>
                <div class="table-wrap"><table><thead><tr><th>Type</th><th>Montant</th><th>Date</th></tr></thead><tbody>
                  <tr *ngFor="let e of events"><td>{{ e.eventType }}</td><td>{{ e.amount | number:'1.2-2' }} {{ e.currency }}</td><td>{{ e.eventDate | date:'dd/MM/yyyy' }}</td></tr>
                  <tr *ngIf="!events.length"><td colspan="3" class="empty">Aucun événement financier.</td></tr>
                </tbody></table></div>
              </ng-container>
              <ng-template #noLoan><p class="empty">Choisissez une tranche dans le tableau pour afficher ses informations.</p></ng-template>
            </section>
          </div>
        </ng-container>
      </div>
    </main>
  </div>
  `,
  styles: []
})
export class AppComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly fb = inject(FormBuilder);

  section: Section = 'overview';
  counterparties: Counterparty[] = [];
  deals: Deal[] = [];
  loans: Loan[] = [];
  participations: LoanParticipation[] = [];
  events: FinancialEvent[] = [];
  selectedDealId: number | null = null;
  selectedLoan: Loan | null = null;
  error = '';
  success = '';
  saving = false;

  counterpartyForm = this.fb.nonNullable.group({
    name: ['', Validators.required], lei: [''], type: ['BORROWER' as const, Validators.required],
    countryCode: ['']
  });
  dealForm = this.fb.group({
    reference: ['', Validators.required], borrowerId: [null as number | null, Validators.required],
    currency: ['EUR', [Validators.required, Validators.pattern(/^[A-Za-z]{3}$/)]],
    amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    status: ['DRAFT' as const, Validators.required]
  });
  loanForm = this.fb.group({
    dealId: [null as number | null, Validators.required], tranche: ['', Validators.required],
    principal: [null as number | null, [Validators.required, Validators.min(0.01)]],
    interestRate: [0, [Validators.required, Validators.min(0)]],
    maturityDate: ['', Validators.required], currency: ['EUR', [Validators.required, Validators.pattern(/^[A-Za-z]{3}$/)]]
  });

  get pageTitle(): string {
    return ({overview: 'Vue d’ensemble', counterparties: 'Contreparties', deals: 'Deals', loans: 'Tranches & participations'} as const)[this.section];
  }
  get borrowers(): Counterparty[] {
    return this.counterparties.filter(c => c.type === 'BORROWER' || c.type === 'BOTH');
  }

  ngOnInit(): void {
    this.loadCounterparties();
    this.loadDeals();
  }
  navigate(section: Section): void {
    this.section = section;
    this.clearMessages();
    if (section === 'counterparties') this.loadCounterparties();
    if (section === 'deals') { this.loadCounterparties(); this.loadDeals(); }
    if (section === 'loans') this.loadDeals();
  }
  loadCounterparties(): void {
    this.api.counterparties().subscribe({next: data => this.counterparties = data, error: e => this.showError(e)});
  }
  loadDeals(): void {
    this.api.deals().subscribe({next: data => this.deals = data, error: e => this.showError(e)});
  }
  createCounterparty(): void {
    if (this.counterpartyForm.invalid) return;
    this.saving = true;
    this.api.createCounterparty(this.counterpartyForm.getRawValue()).subscribe({
      next: () => { this.saving = false; this.counterpartyForm.reset({name:'',lei:'',type:'BORROWER',countryCode:''}); this.loadCounterparties(); this.showSuccess('Contrepartie créée.'); },
      error: e => { this.saving = false; this.showError(e); }
    });
  }
  createDeal(): void {
    if (this.dealForm.invalid) return;
    this.saving = true;
    const value = this.dealForm.getRawValue();
    this.api.createDeal({
      reference: value.reference!, borrowerId: value.borrowerId!, currency: value.currency!.toUpperCase(),
      amount: value.amount!, status: value.status!
    }).subscribe({
      next: () => { this.saving = false; this.dealForm.reset({reference:'',borrowerId:null,currency:'EUR',amount:null,status:'DRAFT'}); this.loadDeals(); this.showSuccess('Deal créé.'); },
      error: e => { this.saving = false; this.showError(e); }
    });
  }
  selectDeal(rawId: string): void {
    this.selectedDealId = rawId ? Number(rawId) : null;
    this.loans = []; this.selectedLoan = null; this.participations = []; this.events = [];
    if (this.selectedDealId) this.api.loansByDeal(this.selectedDealId).subscribe({
      next: data => this.loans = data, error: e => this.showError(e)
    });
  }
  createLoan(): void {
    if (this.loanForm.invalid) return;
    this.saving = true;
    const v = this.loanForm.getRawValue();
    this.api.createLoan({
      dealId: v.dealId!, tranche: v.tranche!, principal: v.principal!,
      interestRate: v.interestRate!, maturityDate: v.maturityDate!, currency: v.currency!.toUpperCase()
    }).subscribe({
      next: loan => { this.saving = false; this.loanForm.patchValue({tranche:'',principal:null,interestRate:0,maturityDate:''}); this.selectedDealId = loan.dealId; this.selectDeal(String(loan.dealId)); this.showSuccess('Tranche créée.'); },
      error: e => { this.saving = false; this.showError(e); }
    });
  }
  selectLoan(loan: Loan): void {
    this.selectedLoan = loan;
    this.api.participationsByLoan(loan.id).subscribe({next: data => this.participations = data, error: e => this.showError(e)});
    this.api.eventsByLoan(loan.id).subscribe({next: data => this.events = data, error: e => this.showError(e)});
  }
  private showError(error: HttpErrorResponse): void {
    this.error = error.error?.message || error.message || 'Erreur de communication avec le serveur.';
    this.success = '';
  }
  private showSuccess(message: string): void { this.success = message; this.error = ''; }
  private clearMessages(): void { this.error = ''; this.success = ''; }
}
