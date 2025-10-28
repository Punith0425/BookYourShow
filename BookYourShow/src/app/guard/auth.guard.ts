import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../service/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    
    // Check if user is logged in (session should already be restored by AuthService)
    if (this.authService.isLoggedIn()) {
      return true;
    } else {
      // Redirect to login page with return URL
      this.router.navigate(['/user/login'], { 
        queryParams: { returnUrl: state.url } 
      });
      return false;
    }
  }
}

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    
    // Check if user is logged in and is admin (session should already be restored by AuthService)
    if (this.authService.isLoggedIn() && this.authService.isAdmin()) {
      return true;
    } else if (this.authService.isLoggedIn()) {
      // User is logged in but not admin
      this.router.navigate(['/user/home']);
      return false;
    } else {
      // User is not logged in
      this.router.navigate(['/admin/login'], { 
        queryParams: { returnUrl: state.url } 
      });
      return false;
    }
  }
}

@Injectable({
  providedIn: 'root'
})
export class GuestGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    
    // Check if user is NOT logged in (session should already be restored by AuthService)
    if (!this.authService.isLoggedIn()) {
      return true;
    } else {
      // User is already logged in, redirect to appropriate dashboard
      if (this.authService.isAdmin()) {
        this.router.navigate(['/admin/dashboard']);
      } else {
        this.router.navigate(['/user/home']);
      }
      return false;
    }
  }
}
