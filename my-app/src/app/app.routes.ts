import { Routes } from '@angular/router';

import { employeeGuard } from './guards/employee-guard';
import { Login } from './pages/login/login';
import { Revenue } from './pages/revenue/revenue';
import { Products } from './pages/products/products';
import { Order } from './pages/order/order';

export const routes: Routes = [
  { path: '', redirectTo: 'products', pathMatch: 'full' },
  { path: 'products', component: Products },
  { path: 'order', component: Order },
  { path: 'login', component: Login },
  { path: 'revenue', component: Revenue, canActivate: [employeeGuard] },
  { path: '**', redirectTo: 'products' }
];