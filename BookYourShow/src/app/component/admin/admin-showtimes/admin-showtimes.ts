import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { AdminNavbarComponent } from '../admin-navbar/admin-navbar';

interface Showtime {
  id?: number;
  movie: any;
  theater: any;
  showTime: string;
  endTime?: string;
  screenNumber?: number;
  totalSeats?: number;
  availableSeats?: number;
  price?: number;
  bookings?: any[];
}

interface Movie {
  id: number;
  name: string;
  title: string;
  duration: string;
}

interface Theater {
  id: number;
  name: string;
  location: string;
}

@Component({
  selector: 'app-admin-showtimes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AdminNavbarComponent],
  templateUrl: './admin-showtimes.html',
  styleUrls: ['./admin-showtimes.css']
})
export class AdminShowtimesComponent implements OnInit {
  showtimes: Showtime[] = [];
  filteredShowtimes: Showtime[] = [];
  movies: Movie[] = [];
  theaters: Theater[] = [];
  loading = false;
  errorMessage = '';
  search = '';

  // Form data
  newShowtime: Partial<Showtime> = {
    showTime: '',
    endTime: '',
    screenNumber: 1,
    totalSeats: 100,
    availableSeats: 100,
    price: 150
  };

  selectedMovieId: string | number | null = null;
  selectedTheaterId: string | number | null = null;

  // Edit data
  editingId: number | null = null;
  editShowtimeData: Partial<Showtime> = {};
  editSelectedMovieId: string | number | null = null;
  editSelectedTheaterId: string | number | null = null;

  // Expose Math to template
  Math = Math;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    console.log('🚀 AdminShowtimesComponent initialized');
    this.loadShowtimes();
    this.loadMovies();
    this.loadTheaters();
  }

  loadShowtimes() {
    this.loading = true;
    this.errorMessage = '';
    console.log('🔄 Loading showtimes from backend...');
    
    this.http.get<Showtime[]>('http://localhost:8080/api/showtimes').subscribe({
      next: (data) => {
        console.log('✅ Showtimes loaded from backend:', data);
        this.showtimes = data;
        this.filteredShowtimes = [...this.showtimes];
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Error loading showtimes:', error);
        this.errorMessage = 'Failed to load showtimes. Please try again.';
        this.loading = false;
      }
    });
  }

  loadMovies() {
    console.log('🔄 Loading movies from backend...');
    this.http.get<Movie[]>('http://localhost:8080/api/movies').subscribe({
      next: (data) => {
        console.log('✅ Movies loaded for dropdown:', data);
        this.movies = data;
      },
      error: (error) => {
        console.error('❌ Error loading movies:', error);
      }
    });
  }

  loadTheaters() {
    console.log('🔄 Loading theaters from backend...');
    this.http.get<Theater[]>('http://localhost:8080/api/theaters').subscribe({
      next: (data) => {
        console.log('✅ Theaters loaded for dropdown:', data);
        this.theaters = data;
      },
      error: (error) => {
        console.error('❌ Error loading theaters:', error);
      }
    });
  }

  addShowtime() {
    console.log('🔍 Debug - selectedMovieId:', this.selectedMovieId);
    console.log('🔍 Debug - selectedTheaterId:', this.selectedTheaterId);
    console.log('🔍 Debug - movies array:', this.movies);
    console.log('🔍 Debug - theaters array:', this.theaters);

    const selectedMovie = this.movies.find(m => m.id === Number(this.selectedMovieId));
    const selectedTheater = this.theaters.find(t => t.id === Number(this.selectedTheaterId));

    console.log('🔍 Debug - selectedMovie:', selectedMovie);
    console.log('🔍 Debug - selectedTheater:', selectedTheater);

    if (!selectedMovie || !selectedTheater) {
      alert('Please select valid movie and theater!');
      return;
    }

    const showtimeData = {
      movie: selectedMovie,
      theater: selectedTheater,
      showTime: this.newShowtime.showTime,
      endTime: this.newShowtime.endTime || undefined,
      screenNumber: this.newShowtime.screenNumber,
      totalSeats: this.newShowtime.totalSeats,
      availableSeats: this.newShowtime.availableSeats || this.newShowtime.totalSeats,
      price: this.newShowtime.price
    };

    console.log('🚀 Creating showtime with data:', showtimeData);

    this.http.post<Showtime>('http://localhost:8080/api/showtimes', showtimeData).subscribe({
      next: (response) => {
        console.log('✅ Showtime created successfully:', response);
        this.showtimes.unshift(response);
        this.filteredShowtimes = [...this.showtimes];
        this.resetNewShowtimeForm();
        alert('Showtime added successfully!');
      },
      error: (error) => {
        console.error('❌ Error creating showtime:', error);
        alert('Failed to add showtime. Please try again.');
      }
    });
  }

  resetNewShowtimeForm() {
    this.newShowtime = {
      showTime: '',
      endTime: '',
      screenNumber: 1,
      totalSeats: 100,
      availableSeats: 100,
      price: 150
    };
    this.selectedMovieId = null;
    this.selectedTheaterId = null;
  }

  startEdit(showtime: Showtime) {
    this.editingId = showtime.id!;
    this.editShowtimeData = { ...showtime };
    this.editSelectedMovieId = showtime.movie?.id || null;
    this.editSelectedTheaterId = showtime.theater?.id || null;
  }

  saveEdit(showtime: Showtime) {
    const selectedMovie = this.movies.find(m => m.id === Number(this.editSelectedMovieId));
    const selectedTheater = this.theaters.find(t => t.id === Number(this.editSelectedTheaterId));

    if (!selectedMovie || !selectedTheater) {
      alert('Please select valid movie and theater!');
      return;
    }

    const updateData = {
      ...this.editShowtimeData,
      movie: selectedMovie,
      theater: selectedTheater,
      endTime: this.editShowtimeData.endTime || undefined
    };

    this.http.put<Showtime>(`http://localhost:8080/api/showtimes/${showtime.id}`, updateData).subscribe({
      next: (response) => {
        console.log('✅ Showtime updated successfully:', response);
        const index = this.showtimes.findIndex(s => s.id === showtime.id);
        if (index !== -1) {
          this.showtimes[index] = response;
          this.filteredShowtimes = [...this.showtimes];
        }
        this.cancelEdit();
        alert('Showtime updated successfully!');
      },
      error: (error) => {
        console.error('❌ Error updating showtime:', error);
        alert('Failed to update showtime. Please try again.');
      }
    });
  }

  cancelEdit() {
    this.editingId = null;
    this.editShowtimeData = {};
    this.editSelectedMovieId = null;
    this.editSelectedTheaterId = null;
  }

  deleteShowtime(id: number) {
    if (confirm('Are you sure you want to delete this showtime?')) {
      this.http.delete(`http://localhost:8080/api/showtimes/${id}`).subscribe({
        next: () => {
          console.log('✅ Showtime deleted successfully');
          this.showtimes = this.showtimes.filter(s => s.id !== id);
          this.filteredShowtimes = [...this.showtimes];
          alert('Showtime deleted successfully!');
        },
        error: (error) => {
          console.error('❌ Error deleting showtime:', error);
          alert('Failed to delete showtime. Please try again.');
        }
      });
    }
  }

  getMovieName(movieId: number): string {
    const movie = this.movies.find(m => m.id === movieId);
    return movie ? (movie.name || movie.title) : 'Unknown Movie';
  }

  getTheaterName(theaterId: number): string {
    const theater = this.theaters.find(t => t.id === theaterId);
    return theater ? theater.name : 'Unknown Theater';
  }

  formatDateTime(dateTime: string): string {
    if (!dateTime) return '';
    const date = new Date(dateTime);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Filter showtimes based on search
  filterShowtimes() {
    if (!this.search.trim()) {
      this.filteredShowtimes = [...this.showtimes];
      return;
    }

    const searchTerm = this.search.toLowerCase();
    this.filteredShowtimes = this.showtimes.filter(showtime => {
      const movieName = this.getMovieName(showtime.movie?.id || 0).toLowerCase();
      const theaterName = this.getTheaterName(showtime.theater?.id || 0).toLowerCase();
      const screenNumber = showtime.screenNumber?.toString() || '';
      const price = showtime.price?.toString() || '';

      return movieName.includes(searchTerm) ||
             theaterName.includes(searchTerm) ||
             screenNumber.includes(searchTerm) ||
             price.includes(searchTerm);
    });
  }

  onSearchChange() {
    this.filterShowtimes();
  }
}