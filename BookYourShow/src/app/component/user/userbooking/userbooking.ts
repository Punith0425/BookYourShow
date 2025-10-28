import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { UserNavbarComponent } from '../user-navbar/user-navbar';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule, UserNavbarComponent],
  templateUrl: './userbooking.html',
  styleUrls: ['./userbooking.css']
})
export class UserBookingComponent implements OnInit {
  movie: any = {};
  isComingSoon: boolean = false;
  
  // Make Math available in template
  Math = Math;

  // Real data from backend
  showtimes: any[] = [];
  filteredShowtimes: any[] = [];
  loading = false;
  errorMessage = '';

  // Date selection
  today: string = '';
  maxDate: string = '';
  selectedDate: string = '';
  quickDates: any[] = [];

  // Theater and time selection
  selectedShowtime: any = null;
  selectedTheater: any = null;
  selectedTime: string = '';

  // Seat selection
  selectedSeats: string[] = [];
  seats: any[] = [];
  totalSeats = 100; // Default, will be updated from showtime
  availableSeats = 100; // Default, will be updated from showtime

  // Legacy properties for compatibility
  times: string[] = ['10:00 AM', '01:00 PM', '04:00 PM', '07:00 PM'];
  availableTimes: string[] = [];
  currentTime: Date = new Date();

  constructor(
    private route: ActivatedRoute, 
    private router: Router,
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.movie = {
        id: params['id'] ? Number(params['id']) : null,
        name: params['name'],
        description: params['description'],
        duration: params['duration'],
        image: params['image'],
        status: params['status']
      };
      
      // Check if this is a coming soon movie from the query parameter or movie status
      this.isComingSoon = params['isComingSoon'] === 'true' || 
                         this.movie.status === 'coming_soon' || 
                         this.movie.status === 'COMING_SOON';
      
      if (this.isComingSoon) {
        console.log('🎬 Coming soon movie detected, showing coming soon message');
        return;
      }
      
      this.initializeDates();
      this.loadShowtimes();
    });
  }

  // Initialize date selection
  initializeDates() {
    const today = new Date();
    this.today = today.toISOString().split('T')[0];
    
    // Set max date to 30 days from today
    const maxDate = new Date(today);
    maxDate.setDate(today.getDate() + 30);
    this.maxDate = maxDate.toISOString().split('T')[0];
    
    // Set default selected date to today
    this.selectedDate = this.today;
    
    // Generate quick date options
    this.generateQuickDates();
  }

  // Generate quick date selection options
  generateQuickDates() {
    const today = new Date();
    this.quickDates = [
      {
        label: 'Today',
        value: today.toISOString().split('T')[0],
        date: today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      },
      {
        label: 'Tomorrow',
        value: new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        date: new Date(today.getTime() + 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      },
      {
        label: 'Day After',
        value: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      },
      {
        label: 'This Weekend',
        value: this.getNextWeekend().toISOString().split('T')[0],
        date: this.getNextWeekend().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }
    ];
  }

  // Get next weekend (Saturday)
  getNextWeekend(): Date {
    const today = new Date();
    const daysUntilSaturday = (6 - today.getDay()) % 7;
    const nextSaturday = new Date(today);
    nextSaturday.setDate(today.getDate() + (daysUntilSaturday === 0 ? 7 : daysUntilSaturday));
    return nextSaturday;
  }

  // Initialize seats based on selected showtime
  initializeSeats() {
    this.seats = [];
    
    if (!this.selectedShowtime) {
      return;
    }

    const totalSeats = this.selectedShowtime.totalSeats || 100;
    const availableSeats = this.selectedShowtime.availableSeats || 100;
    
    console.log('🎬 Initializing seats:', { totalSeats, availableSeats });
    
    // Get existing bookings for this showtime
    const existingBookings = this.selectedShowtime.bookings || [];
    const bookedSeatNumbers = new Set();
    
    // Collect all booked seat numbers from existing bookings
    existingBookings.forEach((booking: any) => {
      if (booking.seats) {
        booking.seats.forEach((seat: any) => bookedSeatNumbers.add(seat));
      }
      if (booking.seatNumbers) {
        booking.seatNumbers.forEach((seat: any) => bookedSeatNumbers.add(seat));
      }
    });

    // Create seat layout with proper organization
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];
    const seatsPerRow = 15; // 15 seats per row
    const numRows = Math.ceil(totalSeats / seatsPerRow);
    
    let seatCount = 0;
    
    // Create regular rows
    for (let rowIndex = 0; rowIndex < numRows && seatCount < totalSeats; rowIndex++) {
      const row = rows[rowIndex];
      const seatsInThisRow = Math.min(seatsPerRow, totalSeats - seatCount);
      
      // Create seats for this row
      for (let seatNum = 1; seatNum <= seatsInThisRow; seatNum++) {
        const seatId = `${row}${seatNum}`;
        const isBooked = bookedSeatNumbers.has(seatId);
        const status = isBooked ? 'booked' : 'available';
        
        this.seats.push({ 
          id: seatId, 
          status: status,
          row: row,
          number: seatNum
        });
        seatCount++;
      }
    }
    
    // If we have extra seats, add them to the last row centered
    if (totalSeats > (numRows * seatsPerRow)) {
      const extraSeats = totalSeats - (numRows * seatsPerRow);
      const lastRow = rows[numRows - 1]; // Get the last row
      
      // Calculate starting position to center the extra seats
      const startSeatNum = Math.floor((seatsPerRow - extraSeats) / 2) + 1;
      
      for (let i = 0; i < extraSeats; i++) {
        const seatNum = startSeatNum + i;
        const seatId = `${lastRow}${seatNum}`;
        const isBooked = bookedSeatNumbers.has(seatId);
        const status = isBooked ? 'booked' : 'available';
        
        this.seats.push({ 
          id: seatId, 
          status: status,
          row: lastRow,
          number: seatNum
        });
      }
    }

    console.log('🎫 Initialized seats:', {
      totalSeats: totalSeats,
      availableSeats: availableSeats,
      bookedSeats: totalSeats - availableSeats,
      seatsCreated: this.seats.length,
      bookedSeatNumbers: Array.from(bookedSeatNumbers)
    });
  }

  // Handle date change
  onDateChange() {
    console.log('Selected date:', this.selectedDate);
    // Update available times when date changes
    this.updateAvailableTimes();
    // Filter showtimes by selected date
    this.filterShowtimesByDate();
    // Reset selections when date changes
    this.deselectShowtime();
  }

  // Update available times based on current time and selected date
  updateAvailableTimes() {
    this.currentTime = new Date();
    const selectedDate = new Date(this.selectedDate);
    const today = new Date();
    
    // Reset selected time if it becomes unavailable
    if (this.selectedTime && !this.isTimeAvailable(this.selectedTime)) {
      this.selectedTime = '';
    }
    
    // Filter times based on current time
    this.availableTimes = this.times.filter(time => this.isTimeAvailable(time));
  }

  // Check if a time is available for booking
  isTimeAvailable(timeString: string): boolean {
    const selectedDate = new Date(this.selectedDate);
    const today = new Date();
    
    // If selected date is today, check if time has passed
    if (selectedDate.toDateString() === today.toDateString()) {
      const time24 = this.convertTo24Hour(timeString);
      const currentTime24 = this.currentTime.getHours() * 100 + this.currentTime.getMinutes();
      
      // Add 30 minutes buffer to current time to allow some booking time
      const bufferTime = currentTime24 + 30;
      
      return time24 >= bufferTime;
    }
    
    // If selected date is in the future, all times are available
    return true;
  }

  // Convert 12-hour format to 24-hour format for comparison
  convertTo24Hour(time12: string): number {
    const [time, period] = time12.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    
    let hour24 = hours;
    if (period === 'PM' && hours !== 12) {
      hour24 += 12;
    } else if (period === 'AM' && hours === 12) {
      hour24 = 0;
    }
    
    return hour24 * 100 + minutes;
  }

  // Check if a specific time is disabled (for UI)
  isTimeDisabled(timeString: string): boolean {
    return !this.isTimeAvailable(timeString);
  }

  // Get CSS class for time button based on state
  getTimeButtonClass(timeString: string): string {
    if (this.isTimeDisabled(timeString)) {
      return 'btn btn-disabled opacity-50 cursor-not-allowed';
    } else if (this.selectedTime === timeString) {
      return 'btn btn-primary';
    } else {
      return 'btn btn-secondary hover:bg-purple-100';
    }
  }

  // Select quick date
  selectQuickDate(quickDate: any) {
    this.selectedDate = quickDate.value;
    this.updateAvailableTimes();
    this.filterShowtimesByDate();
    this.deselectShowtime();
    console.log('📅 Quick date selected:', quickDate.value);
  }

  // Get seats for a specific row
  getSeatsForRow(row: string) {
    return this.seats.filter(seat => seat.row === row);
  }

  // Get seats for a specific row with proper spacing for centered layout
  getSeatsForRowWithSpacing(row: string) {
    const rowSeats = this.getSeatsForRow(row);
    if (rowSeats.length === 0) return [];

    const seatsPerRow = 15;
    const maxSeatNumber = Math.max(...rowSeats.map(seat => seat.number));
    const result = [];

    // Create array with empty spaces and actual seats
    for (let i = 1; i <= maxSeatNumber; i++) {
      const existingSeat = rowSeats.find(seat => seat.number === i);
      if (existingSeat) {
        result.push(existingSeat);
      } else {
        // Add empty space
        result.push({
          id: `${row}${i}`,
          status: 'empty',
          row: row,
          number: i
        });
      }
    }

    return result;
  }

  // Get unique rows from seats
  getUniqueRows() {
    const rows = [...new Set(this.seats.map(seat => seat.row))];
    return rows.sort();
  }

  // Get maximum seats per row
  getMaxSeatsPerRow() {
    if (this.seats.length === 0) return 15;
    
    const rowCounts = this.seats.reduce((acc, seat) => {
      acc[seat.row] = (acc[seat.row] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const counts = Object.values(rowCounts) as number[];
    return counts.length > 0 ? Math.max(...counts) : 15;
  }

  // Get column numbers for headers
  getColumnNumbers() {
    const maxSeats = this.getMaxSeatsPerRow();
    return Array.from({ length: maxSeats }, (_, i) => i + 1);
  }

  toggleSeat(seat: any) {
    if (seat.status === 'booked') return;

    if (this.selectedSeats.includes(seat.id)) {
      this.selectedSeats = this.selectedSeats.filter(s => s !== seat.id);
      seat.status = 'available';
    } else {
      this.selectedSeats.push(seat.id);
      seat.status = 'selected';
    }
  }

  // Load showtimes from backend
  loadShowtimes() {
    this.loading = true;
    this.errorMessage = '';

    console.log('🔄 Loading showtimes from backend for movie:', this.movie);

    if (!this.movie.id) {
      console.error('❌ Movie ID is missing, cannot load showtimes');
      this.errorMessage = 'Movie information is incomplete. Please go back and try again.';
      this.loading = false;
      return;
    }

    const apiUrl = `http://localhost:8080/api/showtimes/movie/${this.movie.id}`;

    this.http.get<any[]>(apiUrl).subscribe({
      next: (showtimes: any[]) => {
        console.log('✅ Showtimes loaded for movie', this.movie.name, ':', showtimes);
        this.showtimes = showtimes;
        this.filterShowtimesByDate();
        this.loading = false;
      },
      error: (error: any) => {
        console.error('❌ Error loading showtimes for movie', this.movie.name, ':', error);
        this.errorMessage = `No showtimes available for "${this.movie.name}". Please check back later or contact the theater.`;
        this.loading = false;
        // Don't load default showtimes for specific movie - it would be misleading
        this.showtimes = [];
        this.filteredShowtimes = [];
      }
    });
  }

  // Load default showtimes for demo purposes
  loadDefaultShowtimes() {
    this.showtimes = [
      {
        id: 1,
        movie: { id: 1, name: this.movie.name || 'Inception', title: this.movie.name || 'Inception', description: this.movie.description || 'A mind-bending thriller', genre: 'Sci-Fi', duration: this.movie.duration || '2h 28m', image: this.movie.image || '', status: 'available' },
        theater: { id: 1, name: 'PVR Cinemas', location: 'Phoenix MarketCity, Kurla' },
        showTime: '2025-01-15T14:30:00',
        endTime: '2025-01-15T17:00:00',
        screenNumber: 1,
        totalSeats: 100,
        availableSeats: 85,
        price: 150
      },
      {
        id: 2,
        movie: { id: 1, name: this.movie.name || 'Inception', title: this.movie.name || 'Inception', description: this.movie.description || 'A mind-bending thriller', genre: 'Sci-Fi', duration: this.movie.duration || '2h 28m', image: this.movie.image || '', status: 'available' },
        theater: { id: 2, name: 'INOX', location: 'R City Mall, Ghatkopar' },
        showTime: '2025-01-15T18:00:00',
        endTime: '2025-01-15T20:30:00',
        screenNumber: 2,
        totalSeats: 120,
        availableSeats: 95,
        price: 180
      }
    ];
    this.filterShowtimesByDate();
  }

  // Filter showtimes by selected date
  filterShowtimesByDate() {
    if (!this.selectedDate) {
      this.filteredShowtimes = [];
      console.log('🔍 No date selected, clearing filtered showtimes');
      return;
    }

    // Use the selected date string directly (it's already in YYYY-MM-DD format from HTML input)
    const selectedDateString = this.selectedDate;
    
    console.log('🔍 Filtering showtimes for selected date:', selectedDateString);
    console.log('🔍 Total showtimes available:', this.showtimes.length);
    
    this.filteredShowtimes = this.showtimes.filter(showtime => {
      // Extract date part directly from the showtime string to avoid timezone issues
      // showtime.showTime is in format "2025-10-08T10:00:00"
      const showDateString = showtime.showTime.split('T')[0];
      
      const matches = showDateString === selectedDateString;
      
      console.log(`🔍 Showtime ${showtime.id}: ${showtime.showTime} -> ${showDateString} (${matches ? 'MATCH' : 'NO MATCH'})`);
      
      return matches;
    });

    console.log('🔍 Filtered showtimes result:', this.filteredShowtimes.length, 'showtimes found');
    console.log('🔍 Filtered showtimes:', this.filteredShowtimes.map(s => ({
      id: s.id,
      showTime: s.showTime,
      date: s.showTime.split('T')[0],
      movie: s.movie?.title || s.movie?.name
    })));
  }

  // Toggle showtime selection (select/deselect)
  toggleShowtimeSelection(showtime: any) {
    if (this.selectedShowtime?.id === showtime.id) {
      // Deselect if already selected
      this.deselectShowtime();
    } else {
      // Select new showtime
      this.selectShowtime(showtime);
    }
  }

  // Select a showtime
  selectShowtime(showtime: any) {
    this.selectedShowtime = showtime;
    this.selectedTheater = showtime.theater;
    this.selectedTime = this.formatTime(showtime.showTime);
    this.totalSeats = showtime.totalSeats || 100;
    this.availableSeats = showtime.availableSeats || 100;
    
    // Clear previous seat selections
    this.selectedSeats = [];
    
    // Initialize seats for this showtime
    this.initializeSeats();
    
    console.log('🎬 Selected showtime:', showtime);
    console.log('🎬 Booking summary updated with:', {
      theater: showtime.theater?.name,
      location: showtime.theater?.location,
      screen: showtime.screenNumber,
      time: this.selectedTime,
      price: showtime.price
    });
  }

  // Deselect showtime
  deselectShowtime() {
    this.selectedShowtime = null;
    this.selectedTheater = null;
    this.selectedTime = '';
    this.selectedSeats = [];
    this.seats = [];
    this.totalSeats = 100;
    this.availableSeats = 100;
    
    console.log('🎬 Deselected showtime');
  }

  // Format time for display
  formatTime(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  }

  // Format date for display
  formatDate(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }


  confirmBooking() {
    if (!this.selectedShowtime || this.selectedSeats.length === 0) {
      alert('⚠️ Please select a showtime and at least one seat.');
      return;
    }

    if (!this.selectedShowtime) {
      alert('⚠️ Please select a showtime first.');
      return;
    }

    const amount = this.selectedSeats.length * (this.selectedShowtime.price || 150);
    const bookingData = {
      showtimeId: this.selectedShowtime.id,
      movieId: this.selectedShowtime.movie.id,
      theaterId: this.selectedShowtime.theater.id,
      seats: this.selectedSeats,
      amount: amount,
      numberOfSeats: this.selectedSeats.length,
      date: this.formatDateForDisplay(this.selectedDate),
      time: this.selectedTime,
      theater: this.selectedShowtime.theater.name,
      theaterLocation: this.selectedShowtime.theater.location
    };

    console.log('🎫 Creating booking with data:', bookingData);

    this.router.navigate(['user/payment'], {
      queryParams: {
        name: this.movie.name,
        description: this.movie.description,
        duration: this.movie.duration,
        image: this.movie.image,
        date: this.formatDateForDisplay(this.selectedDate),
        time: this.selectedTime,
        theater: this.selectedShowtime.theater.name,
        theaterLocation: this.selectedShowtime.theater.location,
        seats: this.selectedSeats.join(','),
        amount: amount,
        showtimeId: this.selectedShowtime.id,
        movieId: this.selectedShowtime.movie.id,
        theaterId: this.selectedShowtime.theater.id,
        userId: this.authService.getCurrentUser()?.id || 1 // Get actual logged-in user ID
      }
    });
  }

  // Format date for display
  formatDateForDisplay(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  // Navigate back to movies page
  goBack() {
    this.router.navigate(['/user/home']);
  }
}
