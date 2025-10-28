import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../service/auth.service';
import { User } from '../../../model/user/user-module';

@Component({
  selector: 'app-user-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './user-navbar.html',
  styleUrls: ['./user-navbar.css']
})
export class UserNavbarComponent implements OnInit {
  @Output() searchQueryChange = new EventEmitter<string>();
  
  mobileMenuOpen = false;
  searchQuery: string = '';
  currentUser: User | null = null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    // Subscribe to current user changes
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu() {
    this.mobileMenuOpen = false;
  }

  onSearch() {
    this.searchQueryChange.emit(this.searchQuery);
  }

  // Scroll to specific section on the page
  scrollToSection(sectionId: string) {
    // Check if we're on the home page
    if (this.router.url === '/user/home' || this.router.url === '/user/home/') {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    } else {
      // If not on home page, navigate to home page with section
      this.router.navigate(['/user/home']).then(() => {
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ 
              behavior: 'smooth',
              block: 'start'
            });
          }
        }, 100);
      });
    }
  }

  navigateToProfile() {
    this.router.navigate(['/user/profile']);
  }

  logout() {
    // Clear user session
    this.authService.clearCurrentUser();
    
    // Show logout message
    alert('✅ Logged out successfully!');
    
    // Navigate to login page
    this.router.navigate(['/user/login']);
  }
}
