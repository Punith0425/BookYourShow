import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../service/user';
import { AuthService } from '../../../service/auth.service';
import { RegisterRequest } from '../../../model/user/user-module';

@Component({
  selector: 'app-userregister',
  templateUrl: './userregister.html',
  styleUrls: ['./userregister.css'],
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule]
})
export class UserRegisterComponent {
  registerForm: FormGroup;
  submitted = false;
  loading = false;
  errorMessage = '';
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private userService: UserService,
    private authService: AuthService
  ) {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      avatar: [''] // Optional: For user profile image URL
    }, { validators: this.passwordMatchValidator });
  }

  get f() {
    return this.registerForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';

    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    const { name, email, phone, password, avatar } = this.registerForm.value;

    const registerData: RegisterRequest = {
      name,
      email,
      phone,
      password,
      avatar: avatar || undefined
    };

    // Try to register with backend first
    this.userService.registerUser(registerData).subscribe({
      next: (user) => {
        this.loading = false;
        alert('✅ User Registration Successful! Please login to continue.');
        this.router.navigate(['/user/login']);
      },
      error: (error) => {
        console.error('Registration error:', error);
        this.loading = false;
        
        // Handle different types of errors
        if (error.status === 409) {
          this.errorMessage = 'Email already exists. Please use a different email.';
        } else if (error.status === 400) {
          this.errorMessage = 'Invalid registration data. Please check your inputs.';
        } else {
          this.errorMessage = 'Registration failed. Please try again later.';
        }
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  // Custom validator for password match
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ mismatch: true });
      return { mismatch: true };
    } else {
      if (confirmPassword && confirmPassword.errors && confirmPassword.errors['mismatch']) {
        delete confirmPassword.errors['mismatch'];
        if (Object.keys(confirmPassword.errors).length === 0) {
          confirmPassword.setErrors(null);
        }
      }
      return null;
    }
  }
}
