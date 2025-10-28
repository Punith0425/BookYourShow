import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../model/user/user-module';

export interface LoginResponse {
  user: User;
  token?: string;
  message: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private hasInitialized = false;

  constructor() {
    // Initialize with no user first
    this.currentUserSubject.next(null);

    // Check for session restoration only in browser
    if (typeof window !== 'undefined') {
      this.checkForSessionRestoration();
    }
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // Check if user is logged in
  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  // Set current user (used after successful login)
  setCurrentUser(user: User, token?: string): void {
    this.currentUserSubject.next(user);
    
    // Store in localStorage with timestamp for session management
    if (typeof window !== 'undefined' && window.localStorage) {
      const sessionData = {
        user: user,
        token: token,
        loginTime: new Date().getTime(),
        expiresAt: new Date().getTime() + (24 * 60 * 60 * 1000) // 24 hours
      };
      localStorage.setItem('currentUser', JSON.stringify(user));
      localStorage.setItem('authToken', token || '');
      localStorage.setItem('sessionData', JSON.stringify(sessionData));
      
      // Mark that user has logged in during this session
      sessionStorage.setItem('userLoggedIn', 'true');
    }
  }

  // Clear current user (used for logout)
  clearCurrentUser(): void {
    this.currentUserSubject.next(null);
    
    // Clear from localStorage and sessionStorage
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
      localStorage.removeItem('sessionData');
    }
    
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.removeItem('userLoggedIn');
    }
  }

  // Validate session and load user if valid
  validateAndLoadSession(): boolean {
    if (typeof window !== 'undefined' && window.localStorage) {
      const sessionDataStr = localStorage.getItem('sessionData');
      if (sessionDataStr) {
        try {
          const sessionData = JSON.parse(sessionDataStr);
          const currentTime = new Date().getTime();
          
          // Check if session is still valid (not expired)
          if (sessionData.expiresAt && currentTime < sessionData.expiresAt) {
            this.currentUserSubject.next(sessionData.user);
            return true;
          } else {
            // Session expired, clear it
            this.clearCurrentUser();
            return false;
          }
        } catch (error) {
          console.error('Error parsing session data:', error);
          this.clearCurrentUser();
          return false;
        }
      }
    }
    return false;
  }

  // Get auth token
  getAuthToken(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem('authToken');
    }
    return null;
  }

  // Check if user is admin (based on role field)
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    
    // Check if user has admin role
    return user.role === 'ADMIN';
  }

  // Check for session restoration only if this is a page refresh
  private checkForSessionRestoration(): void {
    if (this.hasInitialized) return;
    this.hasInitialized = true;

    // Check if we're in a browser environment
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      console.log('🚫 Not in browser environment, skipping session restoration');
      this.currentUserSubject.next(null);
      return;
    }

    // Check if user logged in during this session (indicates page refresh)
    const userLoggedInThisSession = sessionStorage.getItem('userLoggedIn') === 'true';
    
    console.log('🔍 Session restoration check:', {
      userLoggedInThisSession,
      sessionStorageAvailable: typeof sessionStorage !== 'undefined'
    });

    // Only restore session if user logged in during this session (page refresh)
    if (userLoggedInThisSession) {
      this.restoreSessionIfValid();
    } else {
      console.log('🚫 Fresh visit detected, no session restoration');
      this.currentUserSubject.next(null);
    }
  }

  // Restore session only if valid and this is a page refresh
  private restoreSessionIfValid(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      const sessionDataStr = localStorage.getItem('sessionData');
      if (sessionDataStr) {
        try {
          const sessionData = JSON.parse(sessionDataStr);
          const currentTime = new Date().getTime();
          
          // Check if session is still valid (not expired)
          if (sessionData.expiresAt && currentTime < sessionData.expiresAt) {
            console.log('✅ Valid session found on page refresh, restoring user:', sessionData.user.name);
            this.currentUserSubject.next(sessionData.user);
          } else {
            console.log('⏰ Session expired, clearing data');
            this.clearAllSessionData();
          }
        } catch (error) {
          console.error('❌ Error parsing session data:', error);
          this.clearAllSessionData();
        }
      } else {
        console.log('ℹ️ No session data found');
        this.currentUserSubject.next(null);
      }
    } else {
      this.currentUserSubject.next(null);
    }
  }

  // Clear all session data (for fresh visits)
  private clearAllSessionData(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
      localStorage.removeItem('sessionData');
      console.log('🧹 Cleared all session data for fresh visit');
    }
    
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.removeItem('userLoggedIn');
    }
    
    this.currentUserSubject.next(null);
  }
}
