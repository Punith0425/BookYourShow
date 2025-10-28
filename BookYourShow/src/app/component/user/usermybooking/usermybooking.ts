import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { UserNavbarComponent } from '../user-navbar/user-navbar';
import { AuthService } from '../../../service/auth.service';
import { BookingService } from '../../../service/booking.service';
import { Booking, BookingStatus } from '../../../model/booking/booking-module';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-user-mybooking',
  standalone: true,
  imports: [CommonModule, UserNavbarComponent],
  templateUrl: './usermybooking.html',
  styleUrls: ['./usermybooking.css']
})
export class UserMyBookingComponent implements OnInit {
  bookings: Booking[] = [];
  loading = false;
  errorMessage = '';
  currentUserId: number | null = null;
  cancellingBookingId: number | null = null;

  // Expose BookingStatus enum to template
  BookingStatus = BookingStatus;

  constructor(
    public router: Router, 
    private http: HttpClient, 
    private authService: AuthService,
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🚀 UserMyBookingComponent initialized');
    
    // Subscribe to auth service to handle session restoration
    this.authService.currentUser$.subscribe(user => {
      console.log('👤 Auth service user update:', user);
      
      if (user && user.id) {
        this.currentUserId = user.id;
        console.log('✅ User authenticated, loading bookings for user ID:', this.currentUserId);
    this.loadBookings();
      } else {
        console.log('❌ No user available, redirecting to login');
        this.router.navigate(['/user/login']);
      }
    });
  }

  // Load bookings from database
  loadBookings() {
    if (!this.currentUserId) {
      console.log('❌ No user ID available');
      return;
    }

    console.log('🔄 Loading bookings for user ID:', this.currentUserId);
    this.loading = true;
    this.errorMessage = '';

    // Add timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      console.log('⏰ Request timeout, showing empty state');
      this.loading = false;
      this.errorMessage = 'Request timeout. Please check your connection.';
      this.cdr.detectChanges();
    }, 10000); // 10 second timeout
    
    this.bookingService.getBookingsByUser(this.currentUserId).subscribe({
      next: (data) => {
        clearTimeout(timeout);
        console.log('✅ Bookings loaded successfully:', data);
        console.log('🔄 Setting loading to false, bookings count:', data.length);
        
        // Force change detection
        setTimeout(() => {
          this.bookings = [...data]; // Create new array reference
        this.loading = false;
          this.errorMessage = '';
          this.cdr.detectChanges(); // Force change detection
          console.log('✅ Loading state updated:', this.loading);
          console.log('✅ Bookings array updated:', this.bookings.length);
        }, 100);
      },
      error: (error) => {
        clearTimeout(timeout);
        console.error('❌ Error loading bookings:', error);
        this.errorMessage = 'Database unavailable. Showing empty state.';
        this.loading = false;
        this.cdr.detectChanges(); // Force change detection
        console.log('❌ Loading state updated after error:', this.loading);
        // Don't redirect, just show empty state
      }
    });
  }

  // Download ticket as PDF
  downloadTicket(booking: Booking) {
    if (booking.status === BookingStatus.CANCELLED) {
      alert('❌ Cannot download ticket for cancelled booking.');
      return;
    }

    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('BookYourShow - Movie Ticket', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 20;

    // Booking details
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Booking ID: ${booking.id}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Movie: ${booking.showtime?.movie?.name || booking.showtime?.movie?.title || 'N/A'}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Theater: ${booking.showtime?.theater?.name || 'N/A'}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Date: ${booking.showtime?.showTime ? new Date(booking.showtime.showTime).toLocaleDateString() : 'N/A'}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Time: ${booking.showtime?.showTime ? new Date(booking.showtime.showTime).toLocaleTimeString() : 'N/A'}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Seats: ${booking.seatNumbers ? booking.seatNumbers.join(', ') : booking.seats?.join(', ') || 'N/A'}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Amount: ₹${booking.totalAmount || booking.amount || 0}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Status: ${booking.status || 'CONFIRMED'}`, 20, yPosition);

    // Footer
    yPosition += 20;
    doc.setFontSize(10);
    doc.text('Thank you for choosing BookYourShow!', pageWidth / 2, yPosition, { align: 'center' });

    // Download
    doc.save(`ticket-${booking.id}.pdf`);
  }

  // Cancel booking
  cancelBooking(booking: Booking) {
    if (booking.status === BookingStatus.CANCELLED) {
      alert('❌ This booking has already been cancelled.');
      return;
    }

    if (!booking.id) {
      alert('❌ Cannot cancel booking without ID');
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to cancel this booking?\n\n` +
      `Movie: ${booking.showtime?.movie?.name || booking.showtime?.movie?.title || 'N/A'}\n` +
      `Date: ${booking.showtime?.showTime ? new Date(booking.showtime.showTime).toLocaleDateString() : 'N/A'}\n` +
      `Amount: ₹${booking.totalAmount || booking.amount || 0}\n\n` +
      `This action cannot be undone.`
    );

    if (!confirmed) return;

    this.cancellingBookingId = booking.id;
    console.log(`🔄 Cancelling booking ${booking.id}`);

    this.bookingService.cancelBooking(booking.id).subscribe({
      next: (cancelledBooking) => {
        console.log('✅ Booking cancelled successfully:', cancelledBooking);
        
        // Update the booking in the local array
        const index = this.bookings.findIndex(b => b.id === booking.id);
        if (index > -1) {
          this.bookings[index] = cancelledBooking;
        }
        
        this.cancellingBookingId = null;
        this.cdr.detectChanges();
        alert('✅ Booking cancelled successfully!');
      },
      error: (error) => {
        console.error('❌ Error cancelling booking:', error);
        this.cancellingBookingId = null;
        this.cdr.detectChanges();
        alert('❌ Failed to cancel booking. Please try again.');
      }
    });
  }

  // Format date for display
  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN');
  }

  // Format time for display
  formatTime(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Navigate to movies page
  goToMovies() {
    this.router.navigate(['/user/home']);
  }

  // Get status badge class for styling
  getStatusBadgeClass(status: BookingStatus): string {
    switch (status) {
      case BookingStatus.CONFIRMED:
        return 'bg-green-100 text-green-800';
      case BookingStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case BookingStatus.CANCELLED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  // Get status icon
  getStatusIcon(status: BookingStatus): string {
    switch (status) {
      case BookingStatus.CONFIRMED:
        return 'fas fa-check-circle';
      case BookingStatus.PENDING:
        return 'fas fa-clock';
      case BookingStatus.CANCELLED:
        return 'fas fa-times-circle';
      default:
        return 'fas fa-question-circle';
    }
  }

  // Check if booking can be cancelled
  canCancelBooking(booking: Booking): boolean {
    return booking.status !== BookingStatus.CANCELLED && 
           booking.showtime?.showTime ? 
           new Date(booking.showtime.showTime) > new Date() : false;
  }

  // Check if booking is being cancelled
  isCancellingBooking(booking: Booking): boolean {
    return this.cancellingBookingId === booking.id;
  }

  // Create test booking data for demonstration
  createTestBooking() {
    const testBooking: Booking = {
      id: Date.now(),
      user: { id: this.currentUserId || 1, name: 'Test User', email: 'test@example.com', username: 'testuser', phone: '+91-9876543210' },
      showtime: {
        id: 1,
        movie: { id: 1, name: 'Avengers: Endgame', title: 'Avengers: Endgame', description: 'The epic conclusion to the Infinity Saga', genre: 'Action', duration: '3h 1m', image: '', status: 'available' },
        theater: { id: 1, name: 'PVR Cinemas', location: 'Mumbai, Maharashtra' },
        showTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
        screenNumber: 1,
        totalSeats: 150,
        availableSeats: 120,
        price: 250
      },
      seatNumbers: ['A1', 'A2'],
      seats: ['A1', 'A2'],
      totalAmount: 500,
      amount: 450,
      numberOfSeats: 2,
      status: BookingStatus.CONFIRMED,
      bookingDate: new Date().toISOString()
    };

    this.bookings = [testBooking];
    this.loading = false;
    this.errorMessage = '';
    console.log('✅ Test booking created:', testBooking);
  }
}
