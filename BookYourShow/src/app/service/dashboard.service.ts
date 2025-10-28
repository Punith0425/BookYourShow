import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface DashboardStats {
  totalMovies: number;
  totalTheaters: number;
  totalUsers: number;
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
}

export interface RecentBooking {
  id: number;
  userName: string;
  movieName: string;
  theaterName: string;
  amount: number;
  status: string;
  bookingDate: string;
}

export interface MonthlyBookingData {
  month: string;
  bookings: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Get dashboard statistics
  getDashboardStats(): Observable<DashboardStats> {
    return forkJoin({
      movies: this.http.get<any[]>(`${this.baseUrl}/movies`),
      theaters: this.http.get<any[]>(`${this.baseUrl}/theaters`),
      users: this.http.get<any[]>(`${this.baseUrl}/users`),
      bookingStats: this.http.get<any>(`${this.baseUrl}/bookings/stats`)
    }).pipe(
      map(data => ({
        totalMovies: data.movies.length,
        totalTheaters: data.theaters.length,
        totalUsers: data.users.length,
        totalBookings: data.bookingStats.totalBookings || 0,
        confirmedBookings: data.bookingStats.confirmedBookings || 0,
        pendingBookings: data.bookingStats.pendingBookings || 0,
        cancelledBookings: data.bookingStats.cancelledBookings || 0,
        totalRevenue: data.bookingStats.totalRevenue || 0
      })),
      catchError(error => {
        console.error('Error fetching dashboard stats:', error);
        return of({
          totalMovies: 0,
          totalTheaters: 0,
          totalUsers: 0,
          totalBookings: 0,
          confirmedBookings: 0,
          pendingBookings: 0,
          cancelledBookings: 0,
          totalRevenue: 0
        });
      })
    );
  }

  // Get recent bookings
  getRecentBookings(limit: number = 5): Observable<RecentBooking[]> {
    return this.http.get<any[]>(`${this.baseUrl}/bookings`).pipe(
      map(bookings => {
        // Sort by booking date descending and take the most recent ones
        return bookings
          .sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime())
          .slice(0, limit)
          .map(booking => ({
            id: booking.id,
            userName: booking.user?.name || 'Unknown User',
            movieName: booking.showtime?.movie?.name || 'Unknown Movie',
            theaterName: booking.showtime?.theater?.name || 'Unknown Theater',
            amount: booking.totalAmount || booking.amount || 0,
            status: booking.status || 'PENDING',
            bookingDate: booking.bookingDate
          }));
      }),
      catchError(error => {
        console.error('Error fetching recent bookings:', error);
        return of([]);
      })
    );
  }

  // Get monthly booking data for charts
  getMonthlyBookingData(): Observable<MonthlyBookingData[]> {
    return this.http.get<any[]>(`${this.baseUrl}/bookings`).pipe(
      map(bookings => {
        // Group bookings by month for the last 6 months
        const monthlyData: { [key: string]: number } = {};
        const now = new Date();
        
        // Initialize last 6 months
        for (let i = 5; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const monthKey = date.toLocaleDateString('en-US', { month: 'short' });
          monthlyData[monthKey] = 0;
        }

        // Count bookings by month
        bookings.forEach(booking => {
          const bookingDate = new Date(booking.bookingDate);
          const monthKey = bookingDate.toLocaleDateString('en-US', { month: 'short' });
          if (monthlyData.hasOwnProperty(monthKey)) {
            monthlyData[monthKey]++;
          }
        });

        return Object.entries(monthlyData).map(([month, bookings]) => ({
          month,
          bookings
        }));
      }),
      catchError(error => {
        console.error('Error fetching monthly booking data:', error);
        return of([
          { month: 'Jan', bookings: 0 },
          { month: 'Feb', bookings: 0 },
          { month: 'Mar', bookings: 0 },
          { month: 'Apr', bookings: 0 },
          { month: 'May', bookings: 0 },
          { month: 'Jun', bookings: 0 }
        ]);
      })
    );
  }

  // Get system overview data for pie chart
  getSystemOverviewData(): Observable<{ movies: number; theaters: number; users: number; bookings: number }> {
    return forkJoin({
      movies: this.http.get<any[]>(`${this.baseUrl}/movies`),
      theaters: this.http.get<any[]>(`${this.baseUrl}/theaters`),
      users: this.http.get<any[]>(`${this.baseUrl}/users`),
      bookings: this.http.get<any[]>(`${this.baseUrl}/bookings`)
    }).pipe(
      map(data => ({
        movies: data.movies.length,
        theaters: data.theaters.length,
        users: data.users.length,
        bookings: data.bookings.length
      })),
      catchError(error => {
        console.error('Error fetching system overview data:', error);
        return of({ movies: 0, theaters: 0, users: 0, bookings: 0 });
      })
    );
  }
}
