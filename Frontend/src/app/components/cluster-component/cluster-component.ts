import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ClusterService } from '../../services/cluster.service';

import {
  Chart,
  ChartType,
  ChartConfiguration,
  registerables
} from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-cluster-component',
  imports: [    CommonModule,   // *ngIf, *ngFor
    DecimalPipe   ],
  templateUrl: './cluster-component.html',
  styleUrl: './cluster-component.css',
})
export class ClusterComponent implements OnInit, AfterViewInit {

  clusters: any[] = [];
  porcentajes: any[] = [];
  promedioCluster: any[] = [];
  promedioHora: any[] = [];

  page = 1;
  limit = 50;
  totalPages = 1;
  loading = true;

  constructor(private clusterService: ClusterService) {}

  ngOnInit(): void {
    this.loadClusters();
    this.loadStats();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.renderAllCharts();
    }, 500);
  }

  // ============================
  // 📌 CARGAR CLUSTERS PAGINADOS
  // ============================
  loadClusters() {
    this.loading = true;
    this.clusterService.getClusters(this.page, this.limit).subscribe((resp: any) => {
      this.clusters = resp.data;
      this.totalPages = resp.totalPages;
      this.loading = false;
    });
  }

  next() {
    if (this.page < this.totalPages) {
      this.page++;
      this.loadClusters();
    }
  }

  prev() {
    if (this.page > 1) {
      this.page--;
      this.loadClusters();
    }
  }

  // ============================
  // 📌 CARGAR ESTADÍSTICAS
  // ============================
  loadStats() {
    this.clusterService.getPorcentajeClusters().subscribe(resp => {
      this.porcentajes = resp.clusters;
      this.renderDoughnut();
    });

    this.clusterService.getPromedioTarifaPorCluster().subscribe(resp => {
      this.promedioCluster = resp;
      this.renderBars();
    });

    this.clusterService.getPromedioHora().subscribe(resp => {
      this.promedioHora = resp;
      this.renderLines();
    });
  }

  // ============================
  // 📌 GRÁFICOS
  // ============================

  renderAllCharts() {
    this.renderDoughnut();
    this.renderBars();
    this.renderLines();
  }

  // 🍩 DOUGHNUT — Distribución de clusters
  renderDoughnut() {
    const ctx: any = document.getElementById("chartClusters");

    if (!ctx) return;

    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.porcentajes.map(c => "Cluster " + c.Cluster),
        datasets: [{
          data: this.porcentajes.map(c => c.count),
          backgroundColor: ["#6366F1", "#EC4899", "#10B981", "#F59E0B", "#3B82F6"],
          hoverOffset: 10
        }]
      },
      options: {
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }

  // 📊 BARRAS — Promedio tarifa por cluster
  renderBars() {
    const ctx: any = document.getElementById("chartPromedioCluster");

    if (!ctx) return;

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.promedioCluster.map(p => "Cluster " + p.Cluster),
        datasets: [{
          label: "Promedio Tarifa ($)",
          data: this.promedioCluster.map(p => p.promedio),
          backgroundColor: "#3B82F6",
        }]
      },
      options: {
        responsive: true
      }
    });
  }

  // 📈 LINE — Promedio tarifa por hora
  renderLines() {
    const ctx: any = document.getElementById("chartPromedioHora");

    if (!ctx) return;

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.promedioHora.map(h => h.hour + ":00"),
        datasets: [{
          label: "Promedio por Hora ($)",
          data: this.promedioHora.map(h => h.promedio),
          fill: true,
          borderColor: "#10B981",
          backgroundColor: "rgba(16,185,129,0.25)",
          tension: 0.35,
          borderWidth: 2
        }]
      }
    });
  }
}