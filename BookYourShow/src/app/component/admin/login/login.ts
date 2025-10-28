import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../service/user';
import { AuthService } from '../../../service/auth.service';
import { LoginRequest } from '../../../model/user/user-module';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule]
})
export class LoginComponent {
  loginForm: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  showPassword = false;

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private userService: UserService,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    const { email, password } = this.loginForm.value;

    console.log('🔄 Admin login attempt:', { email, password: '***' });

    const loginData: LoginRequest = {
      email,
      password
    };

    // Try to login with backend
    this.userService.loginUser(loginData).subscribe({
      next: (user) => {
        console.log('✅ Login response received:', user);
        this.loading = false;
        
        // Set user in auth service
        this.authService.setCurrentUser(user, 'admin-token');
        
        // Verify admin role
        console.log('🔍 Checking admin role:', user.role);
        if (this.authService.isAdmin()) {
          console.log('✅ Admin role confirmed');
          alert('✅ Admin Login Successful!');
          this.router.navigate(['/admin/dashboard']);
        } else {
          console.log('❌ Not an admin user');
          this.errorMessage = 'Access denied. Admin privileges required.';
          this.authService.clearCurrentUser();
        }
      },
      error: (error) => {
        console.error('❌ Admin login error:', error);
        this.loading = false;
        
        // Handle different types of errors
        if (error.status === 0) {
          this.errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        } else if (error.status === 401) {
          this.errorMessage = 'Invalid email or password. Please try again.';
        } else if (error.status === 403) {
          this.errorMessage = 'Access denied. Admin privileges required.';
        } else if (error.status === 404) {
          this.errorMessage = 'Admin account not found. Please check your credentials.';
        } else {
          this.errorMessage = `Login failed. Error: ${error.status} - ${error.message || 'Unknown error'}`;
        }
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
}
