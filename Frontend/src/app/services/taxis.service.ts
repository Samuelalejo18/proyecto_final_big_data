import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Observable, of } from 'rxjs';

export interface TaxiTrip {
  _id: string;
  VendorID: number;
  tpep_pickup_datetime: string;
  tpep_dropoff_datetime: string;
  passenger_count: number;
  trip_distance: number;
  pickup_longitude: number;
  pickup_latitude: number;
  RatecodeID: number;
  store_and_fwd_flag: string;
  dropoff_longitude: number;
  dropoff_latitude: number;
  payment_type: number;
  fare_amount: number;
  extra: number;
  mta_tax: number;
  tip_amount: number;
  tolls_amount: number;
  improvement_surcharge: number;
  total_amount: number;
}
@Injectable({
  providedIn: 'root',
})


export class TaxisService {


  private apiUrl = "http://localhost:3000";// cambia si tu backend usa otra ruta

  httpOptions = new HttpHeaders().set('Content-Type', 'application/json');




  constructor(private http: HttpClient) {}

    getAllRegistros(page: number = 1, limit: number = 100): Observable<any> {
      return this.http.get<any>(`${this.apiUrl}/api/getRegistros?page=${page}&limit=${limit}`);
    }


    getRegistroByID(id: string): Observable<any> {
      return this.http.get<any>(this.apiUrl + '/api/getRegistroByID/' + id);
    }
  

     // =============================
  // 📌 ESTADÍSTICAS
  // =============================

  // Porcentaje de viajes con propina
  getPorcentajePropinas(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/porcentajePropinas`);
  }

  // Promedio de tarifa por viaje
  getPromedioTarifa(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/promedioTarifa`);
  }

  // Total recaudado (sum(total_amount))
  getTotalRecaudado(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/totalRecaudado`);
  }

  // Métodos de pago (cantidad y porcentaje por tipo)
  getMetodosPago(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/metodosPago`);
  }

  // =============================
  // 📌 GEOLOCALIZACIÓN
  // =============================

  // Zonas con más viajes
  getZonasFrecuentes(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/zonasFrecuentes`);
  }

  // Distancia promedio de los viajes
  getDistanciaPromedio(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/distanciaPromedio`);
  }

  // Datos para Heatmap (coordenadas)
  getHeatmapData(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/heatmap`);
  }
}
