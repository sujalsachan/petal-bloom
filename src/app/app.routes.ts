import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Category } from './pages/category/category';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'category/:id', component: Category },
  { path: 'cart', component: Cart },
  { path: 'checkout', component: Checkout },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/auth').then((m) => m.Auth),
  },
  { path: '**', redirectTo: '' },
];