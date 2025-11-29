import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ClusterData {
  _id: string;
  hour: number;
  fare_amount: number;
  Cluster: number;
}
@Injectable({
  providedIn: 'root',
})
export class ClusterService {

  // 🔥 Tu API de clusters está en el puerto 4000
  private apiUrl = "http://localhost:4000";

  httpOptions = new HttpHeaders().set('Content-Type', 'application/json');

  constructor(private http: HttpClient) {}

  // =============================
  // 📌 PAGINACIÓN DE CLUSTERS
  // =============================
  getClusters(page: number = 1, limit: number = 100): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/clusters?page=${page}&limit=${limit}`);
  }

  // =============================
  // 📌 ESTADÍSTICAS DE CLUSTERS
  // =============================

  // Porcentaje de cada cluster
  getPorcentajeClusters(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/clusters/porcentajes`);
  }

  // Promedio de tarifa por cluster
  getPromedioTarifaPorCluster(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/clusters/promedio-tarifa`);
  }

  // Promedio de tarifa por hora
  getPromedioHora(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/clusters/promedio-hora`);
  }
}