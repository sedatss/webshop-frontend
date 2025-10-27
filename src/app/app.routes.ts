import { Routes } from '@angular/router';
import { customerGuard } from './core/guards/customer.guard';
import {adminGuard} from './core/guards/admin.guards';

export const routes: Routes = [
  // 🌍 Publieke routes
  {
    path: '',
    loadComponent: () =>
      import('./shared/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'products',
    loadComponent: () =>
      import('./customer/pages/product/product-list/product-list.component').then(
        (m) => m.ProductListComponent
      ),
  },
  {
    path: 'products/:id',
    loadComponent: () =>
      import('./customer/pages/product/product-detail/product-detail.component').then(
        (m) => m.ProductDetailComponent
      ),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./shared/login/login.component').then((m) => m.LoginComponent),
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./shared/register/register.component').then((m) => m.RegisterComponent),
  },


  // 👤 Klant-routes
  {
    path: 'cart',
    loadComponent: () =>
      import('./customer/pages/cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'orders',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./customer/pages/order/order-list/order-list.component').then(
        (m) => m.CustomerOrderListComponent
      ),
  },
  {
    path: 'orders/:id',
    canActivate: [customerGuard],
    loadComponent: () =>
      import('./customer/pages/order/order-detail/order-detail.component').then(
        (m) => m.OrderDetailComponent
      ),
  },

  // ⚙️ Admin-routes
  {
    path: 'admin/products',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin/pages/product/product-list-admin/product-list-admin.component').then(
        (m) => m.ProductListAdminComponent
      ),
  },
  {
    path: 'admin/products/new',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin/pages/product/product-form/product-form.component').then(
        (m) => m.ProductFormComponent
      ),
  },
  {
    path: 'admin/products/edit/:id',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin/pages/product/product-form/product-form.component').then(
        (m) => m.ProductFormComponent
      ),
  },
  {
    path: 'admin/orders',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin/pages/order/order-list-admin/order-list-admin.component').then(
        (m) => m.OrderListAdminComponent
      ),
  },
  {
    path: 'admin/orders/:id',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin/pages/order/order-detail-admin/order-detail-admin.component').then(
        (m) => m.OrderDetailAdminComponent
      ),
  },

  // 🚧 Fallback
  { path: '**', redirectTo: '' },
];
