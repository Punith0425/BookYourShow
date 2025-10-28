import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../service/user';
import { AuthService } from '../../../service/auth.service';
import { LoginRequest } from '../../../model/user/user-module';

@Component({
  selector: 'app-userlogin',
  templateUrl: './userlogin.html',
  styleUrls: ['./userlogin.css'],
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CommonModule]
})
export class UserLoginComponent {
  loginForm: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  showPassword = false;
  
  // Forgot password properties
  showForgotPassword = false;
  forgotPasswordEmail = '';
  forgotPasswordLoading = false;
  forgotPasswordMessage = '';
  forgotPasswordError = '';
  
  // Password reset flow steps
  forgotPasswordStep: 'email' | 'new-password' | 'success' = 'email';
  resetToken = '';
  newPassword = '';
  confirmPassword = '';
  passwordResetLoading = false;
  passwordResetError = '';
  passwordResetMessage = '';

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
      this.errorMessage = '❌ Please fill in all required fields correctly.';
      return;
    }

    const { email, password } = this.loginForm.value;

    const loginData: LoginRequest = {
      email,
      password
    };

    console.log('🔄 Attempting login for:', email);

    // Try to login with backend - INSTANT response
    this.userService.loginUser(loginData).subscribe({
      next: (user) => {
        console.log('✅ Login successful for:', user.email);
        // Set user in auth service
        this.authService.setCurrentUser(user, 'user-token');
        
        // Check if user is admin and redirect accordingly
        if (this.authService.isAdmin()) {
          alert('✅ Admin Login Successful!');
          this.router.navigate(['/admin/dashboard']);
        } else {
          alert('✅ Login Successful!');
          this.router.navigate(['/user/home']);
        }
      },
      error: (error) => {
        console.error('❌ Login error:', error);
        
        // Handle different types of errors - INSTANT feedback
        if (error.status === 401) {
          this.errorMessage = '❌ Wrong credentials! Please enter the correct email and password.';
        } else if (error.status === 403) {
          this.errorMessage = '❌ Account is deactivated. Please contact support.';
        } else if (error.status === 404) {
          this.errorMessage = '❌ User not found. Please check your email address.';
        } else if (error.status === 0) {
          this.errorMessage = '❌ Unable to connect to server. Please check your internet connection.';
        } else if (error.status) {
          this.errorMessage = `❌ Login failed with status ${error.status}. Please try again.`;
        } else {
          this.errorMessage = '❌ Wrong credentials! Please enter the correct email and password.';
        }
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  // Forgot password methods
  openForgotPassword() {
    this.showForgotPassword = true;
    this.forgotPasswordStep = 'email';
    this.forgotPasswordEmail = '';
    this.forgotPasswordMessage = '';
    this.forgotPasswordError = '';
    this.resetToken = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordResetError = '';
    this.passwordResetMessage = '';
  }

  closeForgotPassword() {
    this.showForgotPassword = false;
    this.forgotPasswordStep = 'email';
    this.forgotPasswordEmail = '';
    this.forgotPasswordMessage = '';
    this.forgotPasswordError = '';
    this.resetToken = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordResetError = '';
    this.passwordResetMessage = '';
  }

  onForgotPasswordSubmit() {
    if (!this.forgotPasswordEmail || !this.isValidEmail(this.forgotPasswordEmail)) {
      this.forgotPasswordError = 'Please enter a valid email address';
      return;
    }

    console.log('🔄 Starting email verification for:', this.forgotPasswordEmail);

    this.forgotPasswordLoading = true;
    this.forgotPasswordError = '';
    this.forgotPasswordMessage = '';

    // Check if email exists in database - INSTANT response
    this.userService.getUserByEmail(this.forgotPasswordEmail).subscribe({
      next: (user) => {
        this.forgotPasswordLoading = false;
        console.log('✅ Email found, proceeding to password reset:', user.email);
        
        // Generate a simple token (in real app, this would be more secure)
        this.resetToken = this.generateResetToken();
        
        // Move to next step immediately
        this.forgotPasswordStep = 'new-password';
        this.forgotPasswordMessage = `Email verified! Please set your new password for ${user.email}`;
      },
      error: (error) => {
        this.forgotPasswordLoading = false;
        console.error('❌ Email verification error:', error);
        
        if (error.status === 404) {
          this.forgotPasswordError = 'No account found with this email address.';
        } else if (error.status === 0) {
          this.forgotPasswordError = 'Unable to connect to server. Please check your internet connection.';
        } else {
          this.forgotPasswordError = 'Failed to verify email. Please try again later.';
        }
      }
    });
  }

  onPasswordResetSubmit() {
    if (!this.newPassword || !this.confirmPassword) {
      this.passwordResetError = 'Please fill in all password fields';
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordResetError = 'Password must be at least 6 characters long';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordResetError = 'Passwords do not match';
      return;
    }

    this.passwordResetError = '';
    this.passwordResetMessage = '';

    // Update password in database - INSTANT response
    this.userService.updatePasswordByEmail(this.forgotPasswordEmail, this.newPassword).subscribe({
      next: (response) => {
        console.log('✅ Password updated successfully:', response);
        
        // Move to success step immediately
        this.forgotPasswordStep = 'success';
        this.passwordResetMessage = 'Password updated successfully! You can now login with your new password.';
      },
      error: (error) => {
        console.error('❌ Password update error:', error);
        
        if (error.status === 404) {
          this.passwordResetError = 'User not found. Please try again.';
        } else {
          this.passwordResetError = 'Failed to update password. Please try again later.';
        }
      }
    });
  }

  goBackToEmailStep() {
    this.forgotPasswordStep = 'email';
    this.passwordResetError = '';
    this.passwordResetMessage = '';
    this.newPassword = '';
    this.confirmPassword = '';
  }

  private generateResetToken(): string {
    // Simple token generation (in production, use crypto.randomBytes or similar)
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  private isValidEmail(email: string): boolean {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailPattern.test(email);
  }
}
