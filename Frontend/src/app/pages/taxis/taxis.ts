import { AfterViewInit, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Si usas Chart.js desde NPM:
import {
  Chart,
  ChartConfiguration,
  ChartType,
  registerables
} from 'chart.js';

// Leaflet desde NPM
import * as L from 'leaflet';
import { Dashboard } from '../../components/dashboard/dashboard';
import { Tables } from '../../components/tables/tables';
import { ClusterComponent } from '../../components/cluster-component/cluster-component';

Chart.register(...registerables);



@Component({
  selector: 'app-taxis',
  imports:  [CommonModule, FormsModule,Dashboard,Tables, ClusterComponent],
  templateUrl: './taxis.html',
  styleUrl: './taxis.css',
})
export class Taxis {
  
   currentView: string = 'dashboard';  // vista inicial

  setView(view: string) {
    this.currentView = view;
  }

}







