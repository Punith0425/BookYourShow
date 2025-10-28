import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { UserNavbarComponent } from '../user-navbar/user-navbar';
import { AuthService } from '../../../service/auth.service';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule, UserNavbarComponent],
  templateUrl: './userpayment.html',
  styleUrls: ['./userpayment.css']
})
export class UserPaymentComponent implements OnInit {
  movie: any = {};
  selectedDate: string = '';
  selectedTime: string = '';
  selectedSeats: string[] = [];
  selectedTheater: string = '';
  theaterLocation: string = '';

  paymentMethod: string = '';
  upiOption: string = 'id';
  upiId: string = '';
  cardNumber: string = '';
  expiry: string = '';
  cvv: string = '';
  amount: number = 0;
  totalAmount: number = 0;
  
  // Additional properties for database integration
  showtimeId: number = 0;
  movieId: number = 0;
  theaterId: number = 0;
  userId: number = 1; // Default user ID - in real app, get from auth service
  loading: boolean = false;
  
  // Make Math available in template
  Math = Math;

  constructor(
    private route: ActivatedRoute, 
    private router: Router,
    private http: HttpClient,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.movie = {
        name: params['name'],
        description: params['description'],
        duration: params['duration'],
        image: params['image'],
      };
      this.selectedDate = params['date'];
      this.selectedTime = params['time'];
      this.selectedSeats = params['seats'] ? params['seats'].split(',') : [];
      this.selectedTheater = params['theater'];
      this.theaterLocation = params['theaterLocation'] || '';
      this.amount = params['amount'] ? Number(params['amount']) : 0;
      this.totalAmount = this.amount + Math.ceil(this.amount * 0.17);
      this.showtimeId = parseInt(params['showtimeId']) || 0;
      this.movieId = parseInt(params['movieId']) || 0;
      this.theaterId = parseInt(params['theaterId']) || 0;
      this.userId = parseInt(params['userId']) || this.authService.getCurrentUser()?.id || 1;
    });
  }

  // Computed properties for template
  get serviceFee(): number {
    return Math.ceil(this.amount * 0.05);
  }

  get taxes(): number {
    return Math.ceil(this.amount * 0.12);
  }

  get finalAmount(): number {
    return this.amount + this.serviceFee + this.taxes;
  }


  // Payment method selection
  selectPaymentMethod(method: string) {
    this.paymentMethod = method;
    // Reset form fields when switching methods
    if (method === 'upi') {
      this.cardNumber = '';
      this.expiry = '';
      this.cvv = '';
    } else if (method === 'card') {
      this.upiId = '';
    }
  }

  // UPI option selection
  selectUpiOption(option: string) {
    this.upiOption = option;
  }

  // Format card number with spaces
  formatCardNumber(event: any) {
    let value = event.target.value.replace(/\s/g, '');
    let formattedValue = value.replace(/(.{4})/g, '$1 ').trim();
    if (formattedValue.length > 19) {
      formattedValue = formattedValue.substring(0, 19);
    }
    this.cardNumber = formattedValue;
    event.target.value = formattedValue;
  }

  // Format expiry date
  formatExpiry(event: any) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    this.expiry = value;
    event.target.value = value;
  }

  // Check if payment form is valid
  isPaymentFormValid(): boolean {
    if (!this.paymentMethod) return false;
    
    if (this.paymentMethod === 'upi') {
      return this.upiOption === 'qr' || (this.upiOption === 'id' && this.upiId.trim() !== '');
    }
    
    if (this.paymentMethod === 'card') {
      return this.cardNumber.replace(/\s/g, '').length === 16 && 
             this.expiry.length === 5 && 
             this.cvv.length === 3;
    }
    
    return false;
  }

  // Generate PDF ticket
  generatePDFTicket(bookingData?: any, paymentData?: any) {
    const ticketData = {
      movie: this.movie,
      date: this.selectedDate,
      time: this.selectedTime,
      seats: this.selectedSeats,
      theater: this.selectedTheater,
      theaterLocation: this.theaterLocation,
      amount: this.finalAmount,
      bookingId: bookingData?.id || this.generateBookingId(),
      bookingDate: new Date().toLocaleString(),
      transactionId: paymentData?.transactionId || this.generateTransactionId(),
      paymentMethod: this.paymentMethod,
      status: 'CONFIRMED',
      userId: this.userId,
      user: { id: this.userId }
    };

    // Create and download PDF
    this.createPDFTicket(ticketData);
    
    return ticketData;
  }

  // Create PDF ticket with clean white background and professional design
  async createPDFTicket(ticketData: any) {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let yPosition = margin;

    // Set white background
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Set font
    doc.setFont('helvetica');

    // Clean header
    yPosition = this.createCleanHeader(doc, pageWidth, yPosition);

    // Main ticket content with clean borders
    yPosition = this.createCleanTicketBorder(doc, margin, yPosition, pageWidth - 2 * margin);
    yPosition += 15;

    // Movie section with image
    yPosition = await this.createCleanMovieSection(doc, ticketData, yPosition, margin, pageWidth);

    // Booking details in clean layout
    yPosition = this.createCleanBookingSection(doc, ticketData, yPosition, margin, pageWidth);

    // Simple QR code section
    yPosition = this.createCleanQRSection(doc, yPosition, pageWidth);

    // Clean footer
    this.createCleanFooter(doc, yPosition, pageWidth);

    // Download PDF
    doc.save(`ticket-${ticketData.bookingId}.pdf`);
  }

  // Create clean header
  createCleanHeader(doc: any, pageWidth: number, yPosition: number): number {
    // Company name with clean typography
    doc.setFontSize(24);
    doc.setTextColor(51, 51, 51);
    doc.setFont('helvetica', 'bold');
    doc.text('BookYourShow', pageWidth / 2, yPosition, { align: 'center' });
    
    // Subtitle
    doc.setFontSize(14);
    doc.setTextColor(102, 102, 102);
    doc.setFont('helvetica', 'normal');
    doc.text('Movie Ticket', pageWidth / 2, yPosition + 8, { align: 'center' });
    
    // Decorative line
    doc.setDrawColor(51, 51, 51);
    doc.setLineWidth(1);
    doc.line(pageWidth * 0.3, yPosition + 15, pageWidth * 0.7, yPosition + 15);
    
    return yPosition + 25;
  }

  // Create clean ticket border
  createCleanTicketBorder(doc: any, x: number, y: number, width: number): number {
    // Simple clean border
    doc.setDrawColor(51, 51, 51);
    doc.setLineWidth(1);
    doc.roundedRect(x, y, width, 140, 5, 5);
    
    return y;
  }

  // Create clean movie section
  async createCleanMovieSection(doc: any, ticketData: any, yPosition: number, margin: number, pageWidth: number): Promise<number> {
    const movieImageWidth = 50;
    const movieImageHeight = 70;
    const textStartX = margin + movieImageWidth + 15;

    // Try to load movie image
    let imageLoaded = false;
    if (ticketData.movie.image) {
      try {
        await this.loadImageInPDF(doc, ticketData.movie.image, margin + 10, yPosition, movieImageWidth, movieImageHeight);
        imageLoaded = true;
      } catch (error) {
        console.log('Could not load movie image, using placeholder');
        imageLoaded = false;
      }
    }

    // Clean placeholder if image failed to load
    if (!imageLoaded) {
      // Simple white background with border
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin + 10, yPosition, movieImageWidth, movieImageHeight, 3, 3, 'F');
      
      // Clean border
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(1);
      doc.roundedRect(margin + 10, yPosition, movieImageWidth, movieImageHeight, 3, 3);
      
      // Simple placeholder text
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text('MOVIE', margin + 10 + movieImageWidth/2, yPosition + movieImageHeight/2 - 5, { align: 'center' });
      doc.text('POSTER', margin + 10 + movieImageWidth/2, yPosition + movieImageHeight/2 + 5, { align: 'center' });
    }

    // Clean movie details
    doc.setFontSize(16);
    doc.setTextColor(51, 51, 51);
    doc.setFont('helvetica', 'bold');
    doc.text(ticketData.movie.name, textStartX, yPosition + 12);
    
    doc.setFontSize(11);
    doc.setTextColor(102, 102, 102);
    doc.setFont('helvetica', 'normal');
    doc.text(`Duration: ${ticketData.movie.duration}`, textStartX, yPosition + 22);
    
    if (ticketData.movie.description) {
      const description = ticketData.movie.description.length > 60 ? 
        ticketData.movie.description.substring(0, 60) + '...' : 
        ticketData.movie.description;
      doc.text(description, textStartX, yPosition + 32);
    }

    return yPosition + movieImageHeight + 10;
  }

  // Load image into PDF
  async loadImageInPDF(doc: any, imageUrl: string, x: number, y: number, width: number, height: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // Handle CORS if needed
      
      img.onload = () => {
        try {
          doc.addImage(img, 'JPEG', x, y, width, height, undefined, 'FAST');
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
      
      // Set a timeout for image loading
      setTimeout(() => {
        reject(new Error('Image loading timeout'));
      }, 5000);
      
      img.src = imageUrl;
    });
  }

  // Create clean booking section
  createCleanBookingSection(doc: any, ticketData: any, yPosition: number, margin: number, pageWidth: number): number {
    // Simple section divider line
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(margin + 10, yPosition, pageWidth - margin - 10, yPosition);
    yPosition += 8;

    // Section title
    doc.setFontSize(12);
    doc.setTextColor(51, 51, 51);
    doc.setFont('helvetica', 'bold');
    doc.text('Booking Information', margin + 10, yPosition);
    yPosition += 10;

    // Create clean two-column layout
    const leftColumn = margin + 10;
    const rightColumn = pageWidth / 2 + 5;
    
    doc.setFontSize(10);
    doc.setTextColor(102, 102, 102);
    doc.setFont('helvetica', 'normal');
    
    const leftDetails = [
      `Booking ID: ${ticketData.bookingId}`,
      `Date: ${ticketData.date}`,
      `Time: ${ticketData.time}`,
      `Theater: ${ticketData.theater}`
    ];
    
    const rightDetails = [
      `Location: ${ticketData.theaterLocation}`,
      `Seats: ${ticketData.seats.join(', ')}`,
      `Amount: ₹${ticketData.amount}`,
      `Booked: ${new Date(ticketData.bookingDate).toLocaleDateString()}`
    ];

    // Left column
    leftDetails.forEach((detail, index) => {
      doc.text(detail, leftColumn, yPosition + (index * 8));
    });

    // Right column
    rightDetails.forEach((detail, index) => {
      doc.text(detail, rightColumn, yPosition + (index * 8));
    });

    return yPosition + 40;
  }

  // Create clean QR code section
  createCleanQRSection(doc: any, yPosition: number, pageWidth: number): number {
    const qrSize = 35;
    const qrX = pageWidth / 2 - qrSize / 2;

    // Simple divider line
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(pageWidth * 0.2, yPosition, pageWidth * 0.8, yPosition);
    yPosition += 10;

    // Clean QR code background
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(qrX - 5, yPosition, qrSize + 10, qrSize + 15, 3, 3, 'F');
    
    // Simple border
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(1);
    doc.roundedRect(qrX - 5, yPosition, qrSize + 10, qrSize + 15, 3, 3);
    
    // QR code placeholder
    doc.setFillColor(250, 250, 250);
    doc.roundedRect(qrX, yPosition + 5, qrSize, qrSize, 2, 2, 'F');
    
    // Simple QR pattern
    this.createSimpleQRPattern(doc, qrX + 3, yPosition + 8, qrSize - 6);
    
    // QR code text
    doc.setFontSize(8);
    doc.setTextColor(102, 102, 102);
    doc.text('QR Code', pageWidth / 2, yPosition + qrSize + 12, { align: 'center' });

    return yPosition + qrSize + 20;
  }

  // Create simple QR pattern
  createSimpleQRPattern(doc: any, x: number, y: number, size: number) {
    const cellSize = size / 6;
    const pattern = [
      [1,1,1,0,1,0],
      [1,0,0,1,0,1],
      [1,1,0,1,1,0],
      [0,1,1,0,1,1],
      [1,0,1,1,0,0],
      [0,1,0,0,1,1]
    ];

    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) {
        if (pattern[i][j]) {
          doc.setFillColor(100, 100, 100);
          doc.rect(x + j * cellSize, y + i * cellSize, cellSize, cellSize, 'F');
        }
      }
    }
  }

  // Create clean footer
  createCleanFooter(doc: any, yPosition: number, pageWidth: number) {
    // Simple divider line
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(pageWidth * 0.1, yPosition, pageWidth * 0.9, yPosition);
    yPosition += 10;

    // Clean footer text
    doc.setFontSize(10);
    doc.setTextColor(102, 102, 102);
    doc.setFont('helvetica', 'normal');
    doc.text('Thank you for choosing BookYourShow!', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 6;
    
    doc.setFontSize(9);
    doc.text('Please arrive 15 minutes before showtime', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 5;
    doc.text('Present this ticket at the theater entrance', pageWidth / 2, yPosition, { align: 'center' });
  }

  // Generate unique booking ID
  generateBookingId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `BYS${timestamp}${random}`.toUpperCase();
  }

  // Store booking in localStorage
  storeBooking(ticketData: any) {
    if (typeof window !== 'undefined' && window.localStorage) {
      const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
      // Add user ID to ticket data for filtering
      ticketData.userId = this.userId;
      ticketData.user = { id: this.userId };
      bookings.push(ticketData);
      localStorage.setItem('bookings', JSON.stringify(bookings));
      console.log('💾 Stored booking in localStorage for user:', this.userId);
    }
  }

  async payNow() {
    if (!this.isPaymentFormValid()) {
      alert('⚠️ Please complete all required fields.');
      return;
    }

    this.loading = true;

    try {
      // Step 1: Create booking in database
      const bookingData = await this.createBooking();
      
      // Step 2: Create payment in database
      const paymentData = await this.createPayment(bookingData);
      
      // Step 3: Generate and download ticket
      const ticketData = this.generatePDFTicket(bookingData, paymentData);
      
      // Step 4: Store in localStorage for my bookings page
      this.storeBooking(ticketData);
      
      // Step 5: Show success message
      alert(`✅ Payment successful! Your ticket has been downloaded and saved to My Bookings.`);
      
      // Step 6: Navigate to my bookings page
      this.router.navigate(['/user/mybookings']);
      
    } catch (error) {
      console.error('Payment failed:', error);
      alert('❌ Payment failed. Please try again.');
    } finally {
      this.loading = false;
    }
  }

  // Create booking in database
  async createBooking(): Promise<any> {
    const bookingData = {
      user: { id: this.userId },
      showtime: { id: this.showtimeId },
      movieId: this.movieId,
      theaterId: this.theaterId,
      totalAmount: this.totalAmount,
      amount: this.amount,
      numberOfSeats: this.selectedSeats.length,
      seatNumbers: this.selectedSeats
    };

    console.log('Creating booking:', bookingData);
    return this.http.post('http://localhost:8080/api/bookings', bookingData).toPromise();
  }

  // Create payment in database
  async createPayment(booking: any): Promise<any> {
    const paymentMethod = this.getPaymentMethodEnum();
    const transactionId = this.generateTransactionId();

    const paymentData = {
      booking: { id: booking.id },
      user: { id: this.userId },
      amount: this.totalAmount,
      paymentMethod: paymentMethod,
      status: 'SUCCESS',
      transactionId: transactionId
    };

    console.log('Creating payment:', paymentData);
    return this.http.post('http://localhost:8080/api/payments', paymentData).toPromise();
  }

  // Get payment method enum
  getPaymentMethodEnum(): string {
    switch (this.paymentMethod) {
      case 'card':
        return 'CREDIT_CARD';
      case 'upi':
        return 'UPI';
      case 'netbanking':
        return 'NET_BANKING';
      case 'wallet':
        return 'WALLET';
      default:
        return 'CREDIT_CARD';
    }
  }

  // Generate unique transaction ID
  generateTransactionId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `TXN_${timestamp}_${random}`.toUpperCase();
  }

  // Simulate payment processing
  simulatePayment(): boolean {
    // Simulate payment processing delay
    return Math.random() > 0.1; // 90% success rate
  }
}
