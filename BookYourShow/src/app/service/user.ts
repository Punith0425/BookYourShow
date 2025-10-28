import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, RegisterRequest, LoginRequest } from '../model/user/user-module';
import { Page } from '../model/page/page-module'; // for pagination support
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = environment.userApiUrl;

  constructor(private http: HttpClient) {}

  // 🔹 Get all users
  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  // 🔹 Get paginated users
  getUsersPaged(page: number, size: number, sortBy: string, sortDirection: string): Observable<Page<User>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);

    return this.http.get<Page<User>>(`${this.apiUrl}/paged`, { params });
  }

  // 🔹 Get user by ID
  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  // 🔹 Get user by Email
  getUserByEmail(email: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/email/${email}`);
  }

  // 🔹 Create new user
  createUser(user: User): Observable<User> {
    return this.http.post<User>(this.apiUrl, user);
  }

  // 🔹 Update user
  updateUser(id: number, user: User): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${id}`, user);
  }

  // 🔹 Delete user
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // 🔹 Register new user
  registerUser(registerData: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/register`, registerData);
  }

  // 🔹 Authenticate user (login)
  authenticateUser(email: string, password: string): Observable<User> {
    const params = new HttpParams()
      .set('email', email)
      .set('password', password);

    return this.http.post<User>(`${this.apiUrl}/authenticate`, null, { params });
  }

  // 🔹 Login user (wrapper for authenticateUser)
  loginUser(loginData: LoginRequest): Observable<User> {
    return this.authenticateUser(loginData.email, loginData.password);
  }

  // 🔹 Check if email exists
  checkEmailExists(email: string): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(`${this.apiUrl}/check-email/${email}`);
  }

  // 🔹 Reset password request
  requestPasswordReset(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/forgot-password`, { email });
  }

  // 🔹 Change password
  changePassword(userId: number, oldPassword: string, newPassword: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${userId}/change-password`, {
      oldPassword,
      newPassword
    });
  }

  // 🔹 Update user profile
  updateProfile(userId: number, userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${userId}/profile`, userData);
  }

  // 🔹 Deactivate account
  deactivateAccount(userId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${userId}/deactivate`, {});
  }

  // 🔹 Update password by email (for forgot password flow)
  updatePasswordByEmail(email: string, newPassword: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/update-password-by-email`, {
      email,
      newPassword
    });
  }
}
