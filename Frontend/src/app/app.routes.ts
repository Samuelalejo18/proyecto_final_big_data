import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Taxis } from './pages/taxis/taxis';

export const routes: Routes = [


    { path: '', component: Home },
    { path: 'taxis', component: Taxis },
];
