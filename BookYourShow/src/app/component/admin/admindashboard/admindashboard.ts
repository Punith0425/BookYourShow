import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { AdminNavbarComponent } from "../admin-navbar/admin-navbar";
import { DashboardService, DashboardStats, RecentBooking, MonthlyBookingData } from '../../../service/dashboard.service';
import { Subject, takeUntil, forkJoin } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, NgChartsModule, AdminNavbarComponent],
  templateUrl: './admindashboard.html',
  styleUrls: ['./admindashboard.css']
})

export class AdminDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Loading and error states
  loading: boolean = true;
  errorMessage: string = '';
  
  // Dashboard statistics
  stats: DashboardStats = {
    totalMovies: 0,
    totalTheaters: 0,
    totalUsers: 0,
    totalBookings: 0,
    confirmedBookings: 0,
    pendingBookings: 0,
    cancelledBookings: 0,
    totalRevenue: 0
  };

  // Recent bookings
  recentBookings: RecentBooking[] = [];

  // Chart data
  barChartLabels: string[] = [];
  barChartData: ChartConfiguration<'bar'>['data']['datasets'] = [];
  pieChartLabels: string[] = ['Movies', 'Theaters', 'Users', 'Bookings'];
  pieChartData: number[] = [0, 0, 0, 0];

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Load all dashboard data
  loadDashboardData(): void {
    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      stats: this.dashboardService.getDashboardStats(),
      recentBookings: this.dashboardService.getRecentBookings(5),
      monthlyData: this.dashboardService.getMonthlyBookingData(),
      systemOverview: this.dashboardService.getSystemOverviewData()
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (data) => {
        this.stats = data.stats;
        this.recentBookings = data.recentBookings;
        this.updateCharts(data.monthlyData, data.systemOverview);
        this.loading = false;
        console.log('Dashboard data loaded:', data);
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.errorMessage = 'Failed to load dashboard data. Please try again.';
        this.loading = false;
      }
    });
  }

  // Update charts with real data
  updateCharts(monthlyData: MonthlyBookingData[], systemOverview: any): void {
    // Update bar chart
    this.barChartLabels = monthlyData.map(item => item.month);
    this.barChartData = [{
      data: monthlyData.map(item => item.bookings),
      label: 'Bookings',
      backgroundColor: 'rgba(139, 92, 246, 0.8)',
      borderColor: 'rgba(139, 92, 246, 1)',
      borderWidth: 2,
      borderRadius: 4
    }];

    // Update pie chart
    this.pieChartData = [
      systemOverview.movies,
      systemOverview.theaters,
      systemOverview.users,
      systemOverview.bookings
    ];
  }

  // 📊 Bar Chart for Monthly Bookings
  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { display: true, position: 'top' },
      title: {
        display: true,
        text: 'Monthly Booking Trends'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        }
      }
    }
  };

  // 🥧 Pie Chart for System Overview
  pieChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { 
        position: 'right',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      title: {
        display: true,
        text: 'System Resource Distribution'
      }
    }
  };

  // Get current date
  getCurrentDate(): string {
    return new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  // Get current time
  getCurrentTime(): string {
    return new Date().toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  }

  // Format currency
  formatCurrency(amount: number): string {
    return `₹${amount.toLocaleString()}`;
  }

  // Get status badge class
  getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  // Retry loading data
  retryLoadData(): void {
    this.loadDashboardData();
  }
}
