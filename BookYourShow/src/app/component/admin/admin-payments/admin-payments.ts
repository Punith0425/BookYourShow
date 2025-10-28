import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AdminNavbarComponent } from '../admin-navbar/admin-navbar';
import { Payment, PaymentMethod, PaymentStatus } from '../../../model/payment/payment-module';
import { PaymentService } from '../../../service/payment';
import { Subject, takeUntil, catchError, of } from 'rxjs';

@Component({
  selector: 'app-admin-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
  templateUrl: './admin-payments.html',
  styleUrls: ['./admin-payments.css']
})
export class AdminPaymentsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  searchTerm: string = '';
  statusFilter: string = 'all';
  methodFilter: string = 'all';
  dateFilter: string = 'all';
  
  // Loading and error states
  loading: boolean = true;
  errorMessage: string = '';
  
  // Make enums available in template
  PaymentStatus = PaymentStatus;
  PaymentMethod = PaymentMethod;
  
  // Real payment data from backend
  payments: Payment[] = [];

  constructor(private paymentService: PaymentService) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Load payments from backend
  loadPayments(): void {
    this.loading = true;
    this.errorMessage = '';
    
    this.paymentService.getAllPayments()
      .pipe(
        takeUntil(this.destroy$),
        catchError(error => {
          console.error('Error loading payments:', error);
          this.errorMessage = 'Failed to load payments. Please try again.';
          this.loading = false;
          return of([]);
        })
      )
      .subscribe(payments => {
        this.payments = payments;
        this.loading = false;
        console.log('Loaded payments:', payments);
      });
  }

  // Filter options
  statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: PaymentStatus.SUCCESS, label: 'Success' },
    { value: PaymentStatus.FAILED, label: 'Failed' },
    { value: PaymentStatus.PENDING, label: 'Pending' },
    { value: PaymentStatus.REFUNDED, label: 'Refunded' }
  ];

  methodOptions = [
    { value: 'all', label: 'All Methods' },
    { value: PaymentMethod.CREDIT_CARD, label: 'Credit Card' },
    { value: PaymentMethod.DEBIT_CARD, label: 'Debit Card' },
    { value: PaymentMethod.UPI, label: 'UPI' },
    { value: PaymentMethod.NET_BANKING, label: 'Net Banking' },
    { value: PaymentMethod.WALLET, label: 'Wallet' }
  ];

  dateOptions = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' }
  ];

  // Payment statistics
  get totalPayments(): number {
    return this.payments.length;
  }

  get successfulPayments(): number {
    return this.payments.filter(p => p.status === PaymentStatus.SUCCESS).length;
  }

  get failedPayments(): number {
    return this.payments.filter(p => p.status === PaymentStatus.FAILED).length;
  }

  get pendingPayments(): number {
    return this.payments.filter(p => p.status === PaymentStatus.PENDING).length;
  }

  get totalRevenue(): number {
    return this.payments
      .filter(p => p.status === PaymentStatus.SUCCESS)
      .reduce((sum, p) => sum + p.amount, 0);
  }

  get successRate(): number {
    return this.totalPayments > 0 ? (this.successfulPayments / this.totalPayments) * 100 : 0;
  }

  // Filtered payments
  get filteredPayments() {
    let filtered = this.payments;

    // Search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        (p.userName && p.userName.toLowerCase().includes(term)) ||
        (p.userEmail && p.userEmail.toLowerCase().includes(term)) ||
        (p.movieName && p.movieName.toLowerCase().includes(term)) ||
        (p.theaterName && p.theaterName.toLowerCase().includes(term)) ||
        (p.bookingId && p.bookingId.toLowerCase().includes(term)) ||
        (p.transactionId && p.transactionId.toLowerCase().includes(term))
      );
    }

    // Status filter
    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === this.statusFilter);
    }

    // Method filter
    if (this.methodFilter !== 'all') {
      filtered = filtered.filter(p => p.paymentMethod === this.methodFilter);
    }

    // Date filter
    if (this.dateFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter(p => {
        if (!p.paymentDate) return false;
        
        const paymentDate = new Date(p.paymentDate);
        switch (this.dateFilter) {
          case 'today':
            return paymentDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return paymentDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return paymentDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    return filtered;
  }

  // Update payment status
  updatePaymentStatus(paymentId: number | undefined, newStatus: PaymentStatus) {
    if (!paymentId) {
      console.error('Payment ID is undefined');
      return;
    }
    
    this.paymentService.updatePaymentStatus(paymentId, newStatus)
      .pipe(
        takeUntil(this.destroy$),
        catchError(error => {
          console.error('Error updating payment status:', error);
          alert('Failed to update payment status. Please try again.');
          return of(null);
        })
      )
      .subscribe(updatedPayment => {
        if (updatedPayment) {
          // Update local payment data
          const index = this.payments.findIndex(p => p.id === paymentId);
          if (index !== -1) {
            this.payments[index] = updatedPayment;
          }
          console.log(`Updated payment ${paymentId} status to ${newStatus}`);
        }
      });
  }

  // Refund payment
  refundPayment(paymentId: number | undefined) {
    if (!paymentId) {
      console.error('Payment ID is undefined');
      return;
    }
    
    if (confirm('Are you sure you want to refund this payment?')) {
      this.updatePaymentStatus(paymentId, PaymentStatus.REFUNDED);
    }
  }

  // Retry failed payment
  retryPayment(paymentId: number | undefined) {
    if (!paymentId) {
      console.error('Payment ID is undefined');
      return;
    }
    
    if (confirm('Are you sure you want to retry this payment?')) {
      this.updatePaymentStatus(paymentId, PaymentStatus.PENDING);
    }
  }

  // Get status badge class
  getStatusBadgeClass(status: PaymentStatus): string {
    switch (status) {
      case PaymentStatus.SUCCESS:
        return 'bg-green-100 text-green-800';
      case PaymentStatus.FAILED:
        return 'bg-red-100 text-red-800';
      case PaymentStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case PaymentStatus.REFUNDED:
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  // Get method icon
  getMethodIcon(method: PaymentMethod): string {
    switch (method) {
      case PaymentMethod.CREDIT_CARD:
      case PaymentMethod.DEBIT_CARD:
        return 'fas fa-credit-card';
      case PaymentMethod.UPI:
        return 'fas fa-mobile-alt';
      case PaymentMethod.NET_BANKING:
        return 'fas fa-university';
      case PaymentMethod.WALLET:
        return 'fas fa-wallet';
      default:
        return 'fas fa-money-bill';
    }
  }

  // Format date
  formatDate(dateString: string | Date): string {
    if (!dateString) return 'N/A';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Format currency
  formatCurrency(amount: number): string {
    return `₹${amount}`;
  }

  // Clear all filters
  clearFilters() {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.methodFilter = 'all';
    this.dateFilter = 'all';
  }

  // Export payments data
  exportPayments() {
    const csvContent = this.generateCSV();
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payments-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  // Generate CSV content
  generateCSV(): string {
    const headers = ['Booking ID', 'User', 'Email', 'Movie', 'Theater', 'Amount', 'Method', 'Status', 'Transaction ID', 'Payment Date'];
    const rows = this.filteredPayments.map(p => [
      p.bookingId || 'N/A',
      p.userName || 'N/A',
      p.userEmail || 'N/A',
      p.movieName || 'N/A',
      p.theaterName || 'N/A',
      p.amount || 0,
      p.paymentMethod || 'N/A',
      p.status || 'N/A',
      p.transactionId || 'N/A',
      p.paymentDate ? this.formatDate(p.paymentDate) : 'N/A'
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }
}
