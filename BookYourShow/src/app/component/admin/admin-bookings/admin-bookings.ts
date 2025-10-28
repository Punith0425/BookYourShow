import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminNavbarComponent } from '../admin-navbar/admin-navbar';
import { BookingService } from '../../../service/booking.service';
import { Booking, BookingStatus } from '../../../model/booking/booking-module';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
  templateUrl: './admin-bookings.html',
  styleUrls: ['./admin-bookings.css']
})
export class AdminBookingsComponent implements OnInit {
  searchTerm: string = '';
  statusFilter: '' | BookingStatus = '';
  loading = false;
  errorMessage = '';
  
  bookings: Booking[] = [];
  stats = {
    totalBookings: 0,
    confirmedBookings: 0,
    pendingBookings: 0,
    cancelledBookings: 0,
    totalRevenue: 0
  };

  // Expose BookingStatus enum to template
  BookingStatus = BookingStatus;

  // Status options for dropdown
  statusOptions = [
    { value: '', label: 'All Status' },
    { value: BookingStatus.CONFIRMED, label: 'Confirmed' },
    { value: BookingStatus.PENDING, label: 'Pending' },
    { value: BookingStatus.CANCELLED, label: 'Cancelled' }
  ];

  constructor(private bookingService: BookingService) {}

  ngOnInit() {
    console.log('🚀 AdminBookingsComponent initialized');
    this.loadBookings();
    this.loadBookingStats();
    
    // Refresh bookings every 30 seconds to catch real-time updates
    setInterval(() => {
      this.loadBookings();
      this.loadBookingStats();
    }, 30000);
  }

  loadBookings() {
    this.loading = true;
    this.errorMessage = '';
    
    console.log('🔄 Loading bookings from backend...');
    
    this.bookingService.getAllBookings().subscribe({
      next: (bookings) => {
        console.log('✅ Bookings loaded from backend:', bookings);
        this.bookings = bookings;
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading bookings from backend:', error);
        this.loadDefaultBookings();
        this.loading = false;
      }
    });
  }

  loadBookingStats() {
    this.bookingService.getBookingStats().subscribe({
      next: (stats) => {
        console.log('✅ Booking stats loaded:', stats);
        this.stats = stats;
      },
      error: (error) => {
        console.error('❌ Error loading booking stats:', error);
        // Calculate stats from local data
        this.calculateLocalStats();
      }
    });
  }

  loadDefaultBookings() {
    // Add some default bookings for demo purposes
    this.bookings = [
      {
        id: 1,
        user: { id: 1, name: 'John Doe', email: 'john@example.com', username: 'johndoe', phone: '+91-9876543210' },
        showtime: {
          id: 1,
          movie: { id: 1, name: 'Inception', title: 'Inception', description: 'A mind-bending thriller', genre: 'Sci-Fi', duration: '2h 28m', image: '', status: 'available' },
          theater: { id: 1, name: 'Test Theater', location: 'Test Location' },
          showTime: '2025-01-15T14:30:00',
          endTime: '2025-01-15T17:00:00',
          screenNumber: 1,
          totalSeats: 150,
          availableSeats: 120,
          price: 350
        },
        bookingDate: '2025-01-10T10:30:00',
        amount: 700,
        totalAmount: 700,
        numberOfSeats: 2,
        seatNumbers: ['A1', 'A2'],
        seats: ['A1', 'A2'],
        status: BookingStatus.CONFIRMED
      },
      {
        id: 2,
        user: { id: 2, name: 'Jane Smith', email: 'jane@example.com', username: 'janesmith', phone: '+91-9876543211' },
        showtime: {
          id: 2,
          movie: { id: 2, name: 'Interstellar', title: 'Interstellar', description: 'A space journey', genre: 'Adventure', duration: '2h 49m', image: '', status: 'available' },
          theater: { id: 2, name: 'PVR Cinemas', location: 'City Center' },
          showTime: '2025-01-16T18:00:00',
          endTime: '2025-01-16T20:50:00',
          screenNumber: 2,
          totalSeats: 200,
          availableSeats: 180,
          price: 400
        },
        bookingDate: '2025-01-11T14:20:00',
        amount: 400,
        totalAmount: 400,
        numberOfSeats: 1,
        seatNumbers: ['B5'],
        seats: ['B5'],
        status: BookingStatus.PENDING
      }
    ];
    
    console.log('Loaded default bookings for demo purposes');
    this.calculateLocalStats();
  }

  calculateLocalStats() {
    this.stats = {
      totalBookings: this.bookings.length,
      confirmedBookings: this.bookings.filter(b => b.status === BookingStatus.CONFIRMED).length,
      pendingBookings: this.bookings.filter(b => b.status === BookingStatus.PENDING).length,
      cancelledBookings: this.bookings.filter(b => b.status === BookingStatus.CANCELLED).length,
      totalRevenue: this.bookings
        .filter(b => b.status === BookingStatus.CONFIRMED)
        .reduce((sum, b) => sum + (b.totalAmount || b.amount || 0), 0)
    };
  }

  get filteredBookings(): Booking[] {
    const term = (this.searchTerm || '').toLowerCase().trim();
    return this.bookings.filter(b => {
      const matchesTerm = !term ||
        (b.user?.name || '').toLowerCase().includes(term) ||
        (b.user?.email || '').toLowerCase().includes(term) ||
        (b.showtime?.movie?.name || b.showtime?.movie?.title || '').toLowerCase().includes(term) ||
        (b.showtime?.theater?.name || '').toLowerCase().includes(term) ||
        String(b.id).includes(term) ||
        (b.seats || b.seatNumbers || []).join(',').toLowerCase().includes(term);
      const matchesStatus = !this.statusFilter || b.status === this.statusFilter;
      return matchesTerm && matchesStatus;
    });
  }

  updateBookingStatus(booking: Booking, newStatus: BookingStatus) {
    if (!booking.id) {
      alert('❌ Cannot update booking without ID');
      return;
    }

    this.loading = true;
    
    console.log(`🔄 Updating booking ${booking.id} status to ${newStatus}`);
    
    this.bookingService.updateBookingStatus(booking.id, newStatus).subscribe({
      next: (updatedBooking) => {
        console.log('✅ Booking status updated successfully:', updatedBooking);
        const index = this.bookings.findIndex(b => b.id === booking.id);
        if (index > -1) {
          this.bookings[index] = updatedBooking;
        }
        this.calculateLocalStats();
        this.loading = false;
        alert(`✅ Booking status updated to ${newStatus}!`);
      },
      error: (error) => {
        console.error('❌ Error updating booking status:', error);
        
        // If backend fails, update locally
        const index = this.bookings.findIndex(b => b.id === booking.id);
        if (index > -1) {
          this.bookings[index].status = newStatus;
        }
        this.calculateLocalStats();
        this.loading = false;
        alert(`✅ Booking status updated locally to ${newStatus} (Backend not available).`);
      }
    });
  }

  cancelBooking(booking: Booking) {
    if (!booking.id) {
      alert('❌ Cannot cancel booking without ID');
      return;
    }

    if (confirm(`Are you sure you want to cancel booking #${booking.id}?`)) {
      this.loading = true;
      
      console.log(`🔄 Cancelling booking ${booking.id}`);
      
      this.bookingService.cancelBooking(booking.id).subscribe({
        next: (cancelledBooking) => {
          console.log('✅ Booking cancelled successfully:', cancelledBooking);
          const index = this.bookings.findIndex(b => b.id === booking.id);
          if (index > -1) {
            this.bookings[index] = cancelledBooking;
          }
          this.calculateLocalStats();
          this.loading = false;
          alert('✅ Booking cancelled successfully!');
        },
        error: (error) => {
          console.error('❌ Error cancelling booking:', error);
          
          // If backend fails, cancel locally
          const index = this.bookings.findIndex(b => b.id === booking.id);
          if (index > -1) {
            this.bookings[index].status = BookingStatus.CANCELLED;
          }
          this.calculateLocalStats();
          this.loading = false;
          alert('✅ Booking cancelled locally (Backend not available).');
        }
      });
    }
  }

  deleteBooking(booking: Booking) {
    if (!booking.id) {
      alert('❌ Cannot delete booking without ID');
      return;
    }

    if (confirm(`Are you sure you want to permanently delete booking #${booking.id}? This action cannot be undone.`)) {
      this.loading = true;
      
      console.log(`🔄 Deleting booking ${booking.id}`);
      
      this.bookingService.deleteBooking(booking.id).subscribe({
        next: () => {
          console.log('✅ Booking deleted successfully');
          this.bookings = this.bookings.filter(b => b.id !== booking.id);
          this.calculateLocalStats();
          this.loading = false;
          alert('✅ Booking deleted successfully!');
        },
        error: (error) => {
          console.error('❌ Error deleting booking:', error);
          
          // If backend fails, delete locally
          this.bookings = this.bookings.filter(b => b.id !== booking.id);
          this.calculateLocalStats();
          this.loading = false;
          alert('✅ Booking deleted locally (Backend not available).');
        }
      });
    }
  }

  formatDateTime(dateTimeString: string): string {
    if (!dateTimeString) return '';
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  }

  getStatusBadgeClass(status: BookingStatus): string {
    switch (status) {
      case BookingStatus.CONFIRMED:
        return 'status-confirmed';
      case BookingStatus.PENDING:
        return 'status-pending';
      case BookingStatus.CANCELLED:
        return 'status-cancelled';
      default:
        return 'status-unknown';
    }
  }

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
}







