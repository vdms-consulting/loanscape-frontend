
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Deal, DealService } from './services/deal.service';

@Component({
  selector: 'app-deal-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './deal-list.component.html'
})
export class DealListComponent implements OnInit {

  deals: Deal[] = [];
  loading = false;
  errorMessage = '';

  constructor(private dealService: DealService) {}

  ngOnInit(): void {
    this.loadDeals();
  }

  loadDeals(): void {
    this.loading = true;

    this.dealService.findAll().subscribe({
      next: (data: Deal[]) => {
        this.deals = data;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.errorMessage = 'Impossible de charger les deals.';
        this.loading = false;
        console.error(error);
      }
    });
  }
}