import { Routes } from '@angular/router';
import { LoginComponent } from './component/admin/login/login';
import { UserLoginComponent } from './component/user/userlogin/userlogin';
import { UserRegisterComponent } from './component/user/userregister/userregister';
import { UserHomeComponent } from './component/user/userhome/userhome';
import { UserBookingComponent } from './component/user/userbooking/userbooking';
import { UserPaymentComponent } from './component/user/userpayment/userpayment';
import { UserMyBookingComponent } from './component/user/usermybooking/usermybooking';
import { UserProfileComponent } from './component/user/userprofile/userprofile';
import { AdminDashboardComponent } from './component/admin/admindashboard/admindashboard';
import { AdminMoviesComponent } from './component/admin/admin-movies/admin-movies';
import { AdminTheatersComponent } from './component/admin/admin-theaters/admin-theaters';
import { AdminUsersComponent } from './component/admin/admin-users/admin-users';
import { AdminNavbarComponent } from './component/admin/admin-navbar/admin-navbar';
import { AdminBookingsComponent } from './component/admin/admin-bookings/admin-bookings';
import { AdminPaymentsComponent } from './component/admin/admin-payments/admin-payments';
import { AdminProfileComponent } from './component/admin/admin-profile/admin-profile';
import { AdminShowtimesComponent } from './component/admin/admin-showtimes/admin-showtimes';
import { AuthGuard, AdminGuard, GuestGuard } from './guard/auth.guard';


export const routes: Routes = [
  { path: '', redirectTo: 'user/login', pathMatch: 'full' },
  
  // Public routes (guests only)
  { path: 'admin/login', component: LoginComponent, canActivate: [GuestGuard] },
  { path: 'user/login', component: UserLoginComponent, canActivate: [GuestGuard] },
  { path: 'user/register', component: UserRegisterComponent, canActivate: [GuestGuard] },
  
  // User routes (authenticated users)
  { path: 'user/home', component: UserHomeComponent, canActivate: [AuthGuard] },
  { path: 'user/booking', component: UserBookingComponent, canActivate: [AuthGuard] },
  { path: 'user/payment', component: UserPaymentComponent, canActivate: [AuthGuard] },
  { path: 'user/mybookings', component: UserMyBookingComponent, canActivate: [AuthGuard] },
  { path: 'user/profile', component: UserProfileComponent, canActivate: [AuthGuard] },
  
  // Admin routes (admin users only)
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [AdminGuard] },
  { path: 'admin/movies', component: AdminMoviesComponent, canActivate: [AdminGuard] },
  { path: 'admin/theaters', component: AdminTheatersComponent, canActivate: [AdminGuard] },
  { path: 'admin/users', component: AdminUsersComponent, canActivate: [AdminGuard] },
  { path: 'admin/bookings', component: AdminBookingsComponent, canActivate: [AdminGuard] },
  { path: 'admin/payments', component: AdminPaymentsComponent, canActivate: [AdminGuard] },
  { path: 'admin/profile', component: AdminProfileComponent, canActivate: [AdminGuard] },
  { path: 'admin/showtimes', component: AdminShowtimesComponent, canActivate: [AdminGuard] },
  { path: 'admin/navbar', component: AdminNavbarComponent, canActivate: [AdminGuard] },
  
  // Wildcard route (404)
  { path: '**', redirectTo: 'user/login' }
];
