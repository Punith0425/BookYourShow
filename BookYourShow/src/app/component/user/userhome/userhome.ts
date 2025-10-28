import { Component, ViewChild, ElementRef, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserNavbarComponent } from '../user-navbar/user-navbar';
import { MovieService } from '../../../service/movie';
import { MovieSharedService } from '../../../service/movie-shared.service';
import { Movie } from '../../../model/movie/movie-module';

@Component({
  selector: 'app-user-home',
  standalone: true,
  imports: [CommonModule, FormsModule, UserNavbarComponent],
  templateUrl: './userhome.html',
  styleUrls: ['./userhome.css']
})
export class UserHomeComponent implements OnInit, AfterViewInit {
  @ViewChild('nowShowingContainer') nowShowingContainer!: ElementRef;
  @ViewChild('upcomingContainer') upcomingContainer!: ElementRef;
  
  searchQuery: string = '';
  errorMessage = '';
  
  // Scroll state for Now Showing movies
  canScrollLeft = false;
  canScrollRight = true;
  
  // Scroll state for Upcoming movies
  canScrollLeftUpcoming = false;
  canScrollRightUpcoming = true;
  
  // Touch/swipe support
  private touchStartX = 0;
  private touchStartY = 0;

  // Movies fetched from service
  allMovies: Movie[] = [];
  availableMovies: Movie[] = [];
  upcomingMovies: Movie[] = [];

  constructor(
    private router: Router,
    private movieService: MovieService,
    private movieSharedService: MovieSharedService
  ) {}

  ngOnInit() {
    this.loadMovies();
    
    // Subscribe to shared movie service for real-time updates
    this.movieSharedService.movies$.subscribe(movies => {
      this.allMovies = movies;
      this.filterMoviesByStatus();
    });
  }

  loadMovies() {
    this.errorMessage = '';
    
    console.log('🔄 Loading movies from backend for user...');
    
    // Try to load from backend first - INSTANT response
    this.movieService.getAllMovies().subscribe({
      next: (movies) => {
        console.log('✅ Movies loaded from backend for user:', movies);
        
        // Convert backend status format to frontend format
        this.allMovies = movies.map(movie => ({
          ...movie,
          status: movie.status === 'AVAILABLE' ? 'available' : 
                  movie.status === 'COMING_SOON' ? 'coming_soon' : 
                  movie.status as 'available' | 'coming_soon'
        }));
        
        this.movieSharedService.updateMovies(this.allMovies);
        this.filterMoviesByStatus();
        console.log('✅ Movies converted and filtered for user:', this.allMovies);
      },
      error: (error) => {
        console.error('❌ Error loading movies from backend:', error);
        
        // If backend fails, show empty state or load from local storage if available
        this.allMovies = [];
        this.filterMoviesByStatus();
        this.errorMessage = 'Movies will load when admin adds them. Backend not available.';
      }
    });
  }

  filterMoviesByStatus() {
    this.availableMovies = this.allMovies.filter(movie => movie.status === 'available');
    this.upcomingMovies = this.allMovies.filter(movie => movie.status === 'coming_soon');
  }

  ngAfterViewInit() {
    // Initialize scroll state after view is ready
    setTimeout(() => {
      this.updateScrollButtons('nowShowing');
      this.updateScrollButtons('upcoming');
    }, 100);
  }

  // Navigate to booking page
  bookMovie(movie: Movie, isComingSoon: boolean = false) {
    this.router.navigate(['/user/booking'], {
      queryParams: {
        id: movie.id,
        name: movie.name,
        description: movie.description,
        duration: movie.duration,
        image: movie.image,
        status: movie.status,
        isComingSoon: isComingSoon
      }
    });
  }

  // Scroll movies horizontally
  scrollMovies(direction: 'left' | 'right', section: 'nowShowing' | 'upcoming') {
    const container = section === 'nowShowing' ? this.nowShowingContainer : this.upcomingContainer;
    if (!container) return;

    const scrollAmount = 300; // Scroll by 300px
    const currentScroll = container.nativeElement.scrollLeft;
    const targetScroll = direction === 'left' 
      ? currentScroll - scrollAmount 
      : currentScroll + scrollAmount;

    container.nativeElement.scrollTo({
      left: targetScroll,
      behavior: 'smooth'
    });
  }

  // Handle scroll events
  onScroll(section: 'nowShowing' | 'upcoming') {
    this.updateScrollButtons(section);
  }

  // Update scroll button visibility
  updateScrollButtons(section: 'nowShowing' | 'upcoming') {
    const container = section === 'nowShowing' ? this.nowShowingContainer : this.upcomingContainer;
    if (!container) return;

    const element = container.nativeElement;
    const scrollLeft = element.scrollLeft;
    const scrollWidth = element.scrollWidth;
    const clientWidth = element.clientWidth;

    if (section === 'nowShowing') {
      this.canScrollLeft = scrollLeft > 0;
      this.canScrollRight = scrollLeft < (scrollWidth - clientWidth - 1);
    } else {
      this.canScrollLeftUpcoming = scrollLeft > 0;
      this.canScrollRightUpcoming = scrollLeft < (scrollWidth - clientWidth - 1);
    }
  }

  // Touch event handlers for mobile swipe support
  onTouchStart(event: TouchEvent, section: 'nowShowing' | 'upcoming') {
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
  }

  onTouchEnd(event: TouchEvent, section: 'nowShowing' | 'upcoming') {
    if (!this.touchStartX || !this.touchStartY) return;

    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    
    const diffX = this.touchStartX - touchEndX;
    const diffY = this.touchStartY - touchEndY;
    
    // Only trigger if horizontal swipe is more significant than vertical
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      if (diffX > 0) {
        // Swipe left - scroll right
        this.scrollMovies('right', section);
      } else {
        // Swipe right - scroll left
        this.scrollMovies('left', section);
      }
    }
    
    this.touchStartX = 0;
    this.touchStartY = 0;
  }

  // Logout function
  logout() {
    this.router.navigate(['/user/login']);
  }

  // Handle search query changes from navbar
  onSearchQueryChange(query: string) {
    this.searchQuery = query;
  }

  // Filter movies based on search query
  get filteredAvailableMovies() {
    return this.availableMovies.filter(movie =>
      movie.name.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }

  get filteredUpcomingMovies() {
    return this.upcomingMovies.filter(movie =>
      movie.name.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }
}
