import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { TaxisService, TaxiTrip } from '../../services/taxis.service';

@Component({
  selector: 'app-tables',
  imports: [CommonModule],
  templateUrl: './tables.html',
  styleUrl: './tables.css',
})
export class Tables implements OnInit {


  taxis: TaxiTrip[] = [];
  
  page = 1;
  limit = 30;
  totalPages = 1;
  total = 0;

  constructor(private taxisSerivce:TaxisService) {}

  ngOnInit(): void {
    this.getRegistros()
  }

  getRegistros(page: number = this.page) {
    this.taxisSerivce.getAllRegistros(page, this.limit)
      .subscribe((resp: any) => {
        this.taxis = resp.data;
        this.page = resp.page;
        this.limit = resp.limit;
        this.totalPages = resp.totalPages;
        this.total = resp.total;
      });
  }

    // ======================
  // PAGINACIÓN NUMÉRICA
  // ======================
  getPageNumbers(): number[] {
    const pages: number[] = [];

    const start = Math.max(1, this.page - 2);
    const end = Math.min(this.totalPages, this.page + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  goToPage(n: number) {
    if (n !== this.page) {
      this.getRegistros(n);
    }
  }

  first() {
    this.getRegistros(1);
  }

  last() {
    this.getRegistros(this.totalPages);
  }

  next() {
    if (this.page < this.totalPages) {
      this.getRegistros(this.page + 1);
    }
  }

  prev() {
    if (this.page > 1) {
      this.getRegistros(this.page - 1);
    }
  }
}
