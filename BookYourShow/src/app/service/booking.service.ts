import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Booking, BookingStatus } from '../model/booking/booking-module';
import { Page } from '../model/page/page-module';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private baseUrl = 'http://localhost:8080/api/bookings';

  constructor(private http: HttpClient) {}

  // Get all bookings
  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.baseUrl);
  }

  // Get bookings with pagination
  getBookings(page: number = 0, size: number = 10): Observable<Page<Booking>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    return this.http.get<Page<Booking>>(`${this.baseUrl}/page`, { params });
  }

  // Get booking by ID
  getBookingById(id: number): Observable<Booking> {
    return this.http.get<Booking>(`${this.baseUrl}/${id}`);
  }

  // Get bookings by user
  getBookingsByUser(userId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/user/${userId}`);
  }

  // Get bookings by showtime
  getBookingsByShowtime(showtimeId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.baseUrl}/showtime/${showtimeId}`);
  }

  // Create new booking
  createBooking(booking: Partial<Booking>): Observable<Booking> {
    return this.http.post<Booking>(this.baseUrl, booking);
  }

  // Update booking
  updateBooking(id: number, booking: Partial<Booking>): Observable<Booking> {
    return this.http.put<Booking>(`${this.baseUrl}/${id}`, booking);
  }

  // Update booking status
  updateBookingStatus(id: number, status: BookingStatus): Observable<Booking> {
    return this.http.patch<Booking>(`${this.baseUrl}/${id}/status`, { status });
  }

  // Cancel booking
  cancelBooking(id: number): Observable<Booking> {
    return this.http.post<Booking>(`${this.baseUrl}/${id}/cancel`, {});
  }

  // Delete booking
  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // Get booking statistics
  getBookingStats(): Observable<{
    totalBookings: number;
    confirmedBookings: number;
    pendingBookings: number;
    cancelledBookings: number;
    totalRevenue: number;
  }> {
    return this.http.get<{
      totalBookings: number;
      confirmedBookings: number;
      pendingBookings: number;
      cancelledBookings: number;
      totalRevenue: number;
    }>(`${this.baseUrl}/stats`);
  }
}
