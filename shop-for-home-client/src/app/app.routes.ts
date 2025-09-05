import { Routes } from '@angular/router';
import { ProductListComponent } from './components/product-list/product-list';
import { CartComponent } from './components/cart/cart';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { WishlistComponent } from './components/wishlist/wishlist';

// --- START: Import Admin Components ---
import { AdminDashboard } from './components/Admin/admin-dashboard/admin-dashboard';
import { UserManagementComponent } from './components/Admin/user-management/user-management';
import { ProductManagementComponent } from './components/Admin/product-management/product-management';
// --- END: Import Admin Components ---

// --- START: Import Guards ---
import { authGuard } from './guards/auth-guard';
import { SalesReportsComponent } from './components/Admin/sales-report/sales-report';
import { StockManagementComponent } from './components/Admin/stock-manage/stock-manage';
import { OrderSuccessComponent } from './components/order-page/order-page';
// --- END: Import Guards ---


export const appRoutes: Routes = [
  // --- Public Routes ---
  { path: 'products', component: ProductListComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  
  // --- User-Only Routes ---
  { path: 'cart', component: CartComponent, canActivate: [authGuard] },
   { path: 'wishlist', component: WishlistComponent, canActivate: [authGuard] },
   {path:'order-success/:id', component:OrderSuccessComponent , canActivate: [authGuard]},

  // --- START: Admin Nested Routes ---
  {
    path: 'admin',
    component: AdminDashboard,
    canActivate: [authGuard],
    children: [
      // When a user navigates to /admin, they will be redirected to /admin/users
      { path: '', redirectTo: 'users', pathMatch: 'full' }, 
      
      // Each of these child components will render inside the <router-outlet> 
      // of the AdminDashboardComponent.
      { path: 'users', component: UserManagementComponent },
      { path: 'product', component:ProductManagementComponent },

      {path: 'Stock', component:StockManagementComponent},

      { path: 'reports', component: SalesReportsComponent }, // Example for a future component
      // { path: 'coupons', component: CouponsComponent },     // Example for a future component
    ]
  },
  // --- END: Admin Nested Routes ---

  // --- Default and Wildcard Routes ---
  { path: '', redirectTo: '/products', pathMatch: 'full' },
  { path: '**', redirectTo: '/products' } // Wildcard route for a 404 page
];

