import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaxisService, TaxiTrip } from '../../services/taxis.service';
// Si usas Chart.js desde NPM:
import {
  Chart,
  ChartConfiguration,
  ChartType,
  registerables
} from 'chart.js';

// Leaflet desde NPM
import * as L from 'leaflet';

Chart.register(...registerables);


@Component({
  selector: 'app-dashboard',
  imports:[CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit,AfterViewInit {

  tripsWithTip:string=""
  porcentajePropinas: any;


  promedioTarifa: any;
  totalRecaudado: any;


  metodosPago: any[] = [];

  zonasFrecuentes: any[] = [];
  distanciaPromedio: number = 0;
  heatmapData: any[] = [];

chartPago: any;
    constructor(private taxisSerivce:TaxisService) {}
 ngOnInit(): void {
    this.getPorcentajePropinas()
    this.getPromedioTarifa()
    this.getTotalRecaudado()
    this.getMetodosPago()
    this.getZonasFrecuentes();
  this.getDistanciaPromedio();
  this.getHeatmapData();
  }

  getPorcentajePropinas() {
    this.taxisSerivce.getPorcentajePropinas()
      .subscribe((resp: any) => {
        this.tripsWithTip = resp.tripsWithTip; 
        this.porcentajePropinas=resp.percentage; 
        this.createPropinaChart(this.porcentajePropinas, 100-this.porcentajePropinas);
      });
  }
  getPromedioTarifa() {
    this.taxisSerivce.getPromedioTarifa()
      .subscribe((resp: any) => {
        this.promedioTarifa = resp.avgFare;
      });
  }

  getTotalRecaudado() {
  this.taxisSerivce.getTotalRecaudado()
    .subscribe((resp: any) => {
      this.totalRecaudado = resp.totalRevenue;
    });
}


getMetodosPago() {
  this.taxisSerivce.getMetodosPago()
    .subscribe((resp: any) => {
      this.metodosPago = resp;
      this.cargarGraficoPago(resp);
    });
}

getZonasFrecuentes() {
  this.taxisSerivce.getZonasFrecuentes()
    .subscribe((resp: any) => {
      this.zonasFrecuentes = resp;
      this.pintarZonasEnMapa(resp); // ⬅ pintar zonas reales
    });
}


getDistanciaPromedio() {
  this.taxisSerivce.getDistanciaPromedio()
    .subscribe((resp: any) => {
      this.distanciaPromedio = resp;
    });
}


getHeatmapData() {
  this.taxisSerivce.getHeatmapData()
    .subscribe((resp: any) => {
      this.heatmapData = resp;
    });
}




cargarGraficoPago(data: any) {

  // 🔵 Diccionario para traducir métodos de pago
  const traducciones: any = {
    "Credit Card": "Tarjeta de crédito",
    "Cash": "Efectivo",
    "No Charge": "Sin cargo",
    "Dispute": "En disputa",
    "Unknown": "Desconocido",
    "Voided Trip": "Viaje anulado"
  };

  // 🔵 Traducir métodos recibidos
  const labels = data.methods.map((m: any) =>
    traducciones[m.method] || m.method
  );

  const values = data.methods.map((m: any) => m.percentage);

  const pagoCanvas = document.getElementById('chartPago') as HTMLCanvasElement;

  if (this.chartPago) {
    this.chartPago.destroy();
  }

  this.chartPago = new Chart(pagoCanvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: [
            this.palette.red,
            this.palette.gray,
            this.palette.blue,
            this.palette.green,
            this.palette.red
          ].slice(0, labels.length),
          borderWidth: 1
        }
      ]
    },
    options: {
      plugins: {
        legend: { position: 'bottom' }
      },
      cutout: '60%'
    }
  });
}



  // ====== PALETA DE COLORES ======
  palette = {
    primary: '#5b5fef',
    primarySoft: 'rgba(91,95,239,0.20)',
    green: '#10b981',
    red: '#ef4444',
    gray: '#9ca3af',
    blue: '#0ea5e9'
  };

  // ====== BINDINGS DEL FORMULARIO DE PREDICCIÓN ======
  predDistance: number | null = null;
  predHour: number | null = null;
  predPayment: 'card' | 'cash' = 'card';
  predictionResult = 'Ingresa un viaje para estimar la probabilidad de propina.';

  // ====== REFERENCIA AL GRÁFICO DE PROPINA ======
  private propinaChart: Chart | null = null;

  ngAfterViewInit(): void {
    this.initCharts();
    this.initMap();
  }

pintarZonasEnMapa(data: any) {
  const map = this.map; // ya inicializado en initMap()

  const getColor = (count: number): string => {
    if (count > 200) return '#ef4444';      // 🔥 Alta
    if (count > 50) return '#f97316';       // 🟧 Media
    return '#22c55e';                       // 🟩 Baja
  };

  data.forEach((z: any) => {
    const lat = z._id.lat;
    const lng = z._id.lng;
    const count = z.count;

    if (lat === 0 || lng === 0) return; // ❌ Ignorar coordenadas basura

    L.circleMarker([lat, lng], {
      radius: Math.min(20, 5 + count / 5), // tamaño según densidad
      color: 'white',
      weight: 1,
      fillColor: getColor(count),
      fillOpacity: 0.85
    })
      .addTo(this.map)
      .bindPopup(`
        <strong>Ubicación</strong><br>
        Lat: ${lat.toFixed(5)}<br>
        Long: ${lng.toFixed(5)}<br>
        Viajes: ${count}
      `);
  });
}

map: any;

private initMap(): void {
  const mapElement = document.getElementById('nycMap');
  if (!mapElement) return;

  this.map = L.map('nycMap').setView([40.7549, -73.9840], 11);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap'
  }).addTo(this.map);
}

createPropinaChart(conPropina: number, sinPropina: number) {
  const propinaCanvas = document.getElementById('chartPropina') as HTMLCanvasElement | null;

  if (propinaCanvas) {
    this.propinaChart = new Chart(propinaCanvas, {
      type: 'pie',
      data: {
        labels: ['Con propina', 'Sin propina'],
        datasets: [
          {
            data: [conPropina, sinPropina],
            backgroundColor: [
              this.palette.green,
              this.palette.red
            ],
            borderWidth: 1
          }
        ]
      },
      options: {
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }
}



  // ==============================
  //  INICIALIZAR CHART.JS
  // ==============================
  private initCharts(): void {
    // --- VIAJES POR HORA ---
    const horaCanvas = document.getElementById('chartHora') as HTMLCanvasElement | null;
    if (horaCanvas) {
      new Chart(horaCanvas, {
        type: 'line' as ChartType,
        data: {
          labels: ['6 am', '8 am', '10 am', '12 pm', '2 pm', '4 pm', '6 pm', '8 pm'],
          datasets: [
            {
              label: 'Viajes activos',
              data: [32000, 45000, 52000, 61000, 58000, 62000, 64000, 41000],
              borderColor: this.palette.primary,
              backgroundColor: this.palette.primarySoft,
              fill: true,
              tension: 0.4,
              borderWidth: 2
            }
          ]
        },
        options: {
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              grid: { color: 'rgba(148,163,184,0.2)' }
            },
            x: {
              grid: { display: false }
            }
          }
        }
      } as ChartConfiguration);
    }



    // // --- CLUSTERS DE TARIFA ---
    // const clustersCanvas = document.getElementById('chartClusters') as HTMLCanvasElement | null;
    // if (clustersCanvas) {
    //   new Chart(clustersCanvas, {
    //     type: 'bar' as ChartType,
    //     data: {
    //       labels: ['Baratos', 'Regulares', 'Caros'],
    //       datasets: [
    //         {
    //           label: 'Número de viajes',
    //           data: [300000, 500000, 200000],
    //           backgroundColor: [
    //             this.palette.blue,
    //             this.palette.primary,
    //             this.palette.red
    //           ],
    //           borderRadius: 8
    //         }
    //       ]
    //     },
    //     options: {
    //       plugins: {
    //         legend: { display: false }
    //       },
    //       scales: {
    //         y: {
    //           grid: { color: 'rgba(148,163,184,0.2)' }
    //         },
    //         x: {
    //           grid: { display: false }
    //         }
    //       }
    //     }
    //   } as ChartConfiguration);
    // }
    
    // // --- PROPINA VS NO PROPINA ---
    // const propinaCanvas = document.getElementById('chartPropina') as HTMLCanvasElement | null;
    // if (propinaCanvas) {
    //   this.propinaChart = new Chart(propinaCanvas, {
    //     type: 'pie' as ChartType,
    //     data: {
    //       labels: ['Con propina', 'Sin propina'],
    //       datasets: [
    //         {
    //           data: [this.porcentajePropinas,33.76],
    //           backgroundColor: [
    //             this.palette.green,
    //             this.palette.red
    //           ],
    //           borderWidth: 1
    //         }
    //       ]
    //     },
    //     options: {
    //       plugins: {
    //         legend: { position: 'bottom' }
    //       }
    //     }
    //   } as ChartConfiguration);
    // }
  }

  // ==============================
  //  INICIALIZAR MAPA LEAFLET
  // ==============================
  // private initMap(): void {
  //   const mapElement = document.getElementById('nycMap');
  //   if (!mapElement) return;

  //   const map = L.map('nycMap').setView([40.7549, -73.9840], 11);


  //   L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  //     maxZoom: 18,
  //     attribution: '&copy; OpenStreetMap'
  //   }).addTo(map);

  //   const taxiZones = [
  //     {
  //       name: 'Midtown Manhattan',
  //       coords: [40.7549, -73.9840] as [number, number],
  //       trips: 240000,
  //       tipRate: 0.89,
  //       peakHour: '18:00–21:00',
  //       tripsPerHour: 3200
  //     },
  //     {
  //       name: 'Upper East Side',
  //       coords: [40.7736, -73.9566] as [number, number],
  //       trips: 180000,
  //       tipRate: 0.82,
  //       peakHour: '17:00–20:00',
  //       tripsPerHour: 2100
  //     },
  //     {
  //       name: 'SoHo / Downtown',
  //       coords: [40.7233, -74.0030] as [number, number],
  //       trips: 150000,
  //       tipRate: 0.75,
  //       peakHour: '20:00–23:00',
  //       tripsPerHour: 1900
  //     },
  //     {
  //       name: 'JFK Airport',
  //       coords: [40.6440, -73.7821] as [number, number],
  //       trips: 120000,
  //       tipRate: 0.78,
  //       peakHour: '16:00–22:00',
  //       tripsPerHour: 1600
  //     },
  //     {
  //       name: 'Brooklyn (Williamsburg)',
  //       coords: [40.7081, -73.9571] as [number, number],
  //       trips: 90000,
  //       tipRate: 0.70,
  //       peakHour: '19:00–23:00',
  //       tripsPerHour: 1300
  //     }
  //   ];

  //   const getColor = (trips: number): string => {
  //     if (trips > 200000) return '#ef4444';
  //     if (trips > 120000) return '#f97316';
  //     return '#22c55e';
  //   };

  //   taxiZones.forEach((z) => {
  //     const color = getColor(z.trips);

  //     L.circleMarker(z.coords, {
  //       radius: 12,
  //       color: 'white',
  //       weight: 1,
  //       fillColor: color,
  //       fillOpacity: 0.9
  //     })
  //       .addTo(map)
  //       .bindPopup(`
  //         <strong>${z.name}</strong><br>
  //         Viajes totales: ${z.trips.toLocaleString()}<br>
  //         Tasa de propina: ${(z.tipRate * 100).toFixed(1)}%<br>
  //         Densidad aprox.: ${z.tripsPerHour.toLocaleString()} viajes/hora<br>
  //         Hora pico: ${z.peakHour}
  //       `);
  //   });
  // }

  // ==============================
  //  FUNCIÓN DE PREDICCIÓN
  // ==============================
  predictTip(): void {
    const distance = this.predDistance ?? NaN;
    const hour = this.predHour ?? NaN;
    const payment = this.predPayment;
    
    if (isNaN(distance) || isNaN(hour) || hour < 0 || hour > 23) {
      this.predictionResult = '⚠️ Por favor ingresa una distancia válida y una hora entre 0 y 23.';
      return;
    }

    let prob = 0.10; // base 10 %

    // Distancia
    prob += distance * 0.03;

    // Horario
    if (hour >= 18 || hour <= 5) {
      prob += 0.25;
    } else if (hour >= 12 && hour <= 15) {
      prob += 0.10;
    }

    // Método de pago
    if (payment === 'card') {
      prob += 0.20;
    } else {
      prob += 0.05;
    }

    prob = Math.min(1, Math.max(0, prob));
    const pct = (prob * 100).toFixed(1);

    this.predictionResult =
      `🔮 Este viaje tiene una probabilidad estimada de <strong>${pct}%</strong> de recibir propina.`;

    if (this.propinaChart) {
      this.propinaChart.data.datasets[0].data = [prob * 100, (1 - prob) * 100];
      this.propinaChart.update();
    }
  }
}





