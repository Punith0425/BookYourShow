import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-admin-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-navbar.html',
  styleUrls: ['./admin-navbar.css']
})
export class AdminNavbarComponent {
  mobileMenuOpen = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu() {
    this.mobileMenuOpen = false;
  }

  logout() {
    console.log('🔄 Admin logout initiated');
    
    // Clear user session
    this.authService.clearCurrentUser();
    
    // Show confirmation
    if (confirm('Are you sure you want to logout?')) {
      console.log('✅ Admin logged out successfully');
      alert('✅ Logged out successfully!');
      this.router.navigate(['/admin/login']);
    }
  }
}
