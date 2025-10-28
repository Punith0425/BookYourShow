import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminNavbarComponent } from '../admin-navbar/admin-navbar';
import { MovieService } from '../../../service/movie';
import { MovieSharedService } from '../../../service/movie-shared.service';
import { Movie } from '../../../model/movie/movie-module';

// Interface for backend movie data
interface BackendMovie {
  id?: number;
  name: string;
  title: string;
  description: string;
  genre: string;
  duration: string;
  language?: string;
  rating?: number;
  releaseDate?: string;
  director?: string;
  cast?: string;
  image: string;
  status: 'AVAILABLE' | 'COMING_SOON';
}

@Component({
  selector: 'app-admin-movies',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
  templateUrl: './admin-movies.html',
  styleUrls: ['./admin-movies.css']
})
export class AdminMoviesComponent implements OnInit {
  search: string = '';
  editingId: number | null = null;
  loading = false;
  errorMessage = '';
  
  editMovieData: Movie = {
    name: '',
    title: '',
    duration: '',
    genre: '',
    description: '',
    image: '',
    status: 'available',
    language: '',
    director: '',
    cast: '',
    rating: undefined,
    releaseDate: ''
  };

  movies: Movie[] = [];
  newMovie: Movie = { 
    name: '', 
    title: '',
    duration: '', 
    genre: '', 
    description: '', 
    image: '', 
    status: 'available',
    language: '',
    director: '',
    cast: '',
    rating: undefined,
    releaseDate: ''
  };

  // Status options for dropdown
  statusOptions = [
    { value: 'available', label: 'Available Now' },
    { value: 'coming_soon', label: 'Coming Soon' }
  ];

  constructor(
    private movieService: MovieService,
    private movieSharedService: MovieSharedService
  ) {}

  ngOnInit() {
    this.loadMovies();
  }

  loadMovies() {
    this.loading = true;
    this.errorMessage = '';
    
    console.log('🔄 Loading movies from backend...');
    
    // Try to load from backend first
    this.movieService.getAllMovies().subscribe({
      next: (movies) => {
        console.log('✅ Movies loaded from backend:', movies);
        
        // Convert backend status format to frontend format
        this.movies = movies.map(movie => ({
          ...movie,
          status: movie.status === 'AVAILABLE' ? 'available' : 
                  movie.status === 'COMING_SOON' ? 'coming_soon' : 
                  movie.status as 'available' | 'coming_soon'
        }));
        
        this.movieSharedService.updateMovies(this.movies);
        this.loading = false;
        console.log('✅ Movies converted and displayed:', this.movies);
      },
      error: (error) => {
        console.error('❌ Error loading movies from backend:', error);
        
        // If backend fails, load default movies for demo purposes
        this.loadDefaultMovies();
        this.movieSharedService.updateMovies(this.movies);
        this.loading = false;
      }
    });
  }

  loadDefaultMovies() {
    // Add some default movies for demo purposes
    this.movies = [
      {
        id: 1,
        name: 'Inception',
        description: 'A mind-bending thriller by Christopher Nolan about dreams within dreams.',
        genre: 'Sci-Fi',
        duration: '2h 28m',
        image: 'https://www.originalfilmart.com/cdn/shop/files/inception_2010_french_original_film_art_a_2000x.webp?v=1686692703',
        status: 'available',
        language: 'English',
        director: 'Christopher Nolan',
        cast: 'Leonardo DiCaprio, Marion Cotillard, Tom Hardy',
        rating: 8.8,
        releaseDate: '2010-07-16'
      },
      {
        id: 2,
        name: 'Interstellar',
        description: 'A space journey to save humanity from Earth\'s dying planet.',
        genre: 'Adventure',
        duration: '2h 49m',
        image: 'https://image.tmdb.org/t/p/w220_and_h330_face/rUFkW8eGSsckq1y9cYeYevqh4lO.jpg',
        status: 'available',
        language: 'English',
        director: 'Christopher Nolan',
        cast: 'Matthew McConaughey, Anne Hathaway, Jessica Chastain',
        rating: 8.6,
        releaseDate: '2014-11-07'
      },
      {
        id: 3,
        name: 'Avengers: Endgame',
        description: 'Earth\'s mightiest heroes unite for one final battle.',
        genre: 'Action',
        duration: '3h 1m',
        image: 'https://m.media-amazon.com/images/I/81ExhpBEbHL._AC_SY679_.jpg',
        status: 'coming_soon',
        language: 'English',
        director: 'Anthony Russo, Joe Russo',
        cast: 'Robert Downey Jr., Chris Evans, Mark Ruffalo',
        rating: 8.4,
        releaseDate: '2019-04-26'
      }
    ];
    
    console.log('Loaded default movies for demo purposes');
  }

  addMovie() {
    // Validate required fields
    if (!this.newMovie.name || !this.newMovie.duration || !this.newMovie.genre || !this.newMovie.description || !this.newMovie.image) {
      alert('⚠️ Please fill all required fields (Name, Duration, Genre, Description, Image URL)!');
      return;
    }

    this.loading = true;
    
    // Prepare movie data for backend
    const movieData: BackendMovie = {
      ...this.newMovie,
      title: this.newMovie.title || this.newMovie.name, // Use name as title if title is empty
      status: this.newMovie.status === 'available' ? 'AVAILABLE' : 'COMING_SOON' // Convert to backend enum format
    };
    
    console.log('🔄 Creating movie:', movieData);
    
    // Try to save to backend first
    this.movieService.createMovie(movieData).subscribe({
      next: (createdMovie) => {
        console.log('✅ Movie created successfully:', createdMovie);
        
        // Convert backend status format to frontend format
        const convertedMovie = {
          ...createdMovie,
          status: createdMovie.status === 'AVAILABLE' ? 'available' : 
                  createdMovie.status === 'COMING_SOON' ? 'coming_soon' : 
                  createdMovie.status as 'available' | 'coming_soon'
        };
        
        this.movies.push(convertedMovie);
        this.movieSharedService.updateMovies(this.movies);
        this.resetNewMovieForm();
        this.loading = false;
        alert('✅ Movie added successfully to backend!');
      },
      error: (error) => {
        console.error('❌ Error adding movie to backend:', error);
        
        // If backend fails, add locally for demo purposes
        const newMovieWithId = {
          ...this.newMovie,
          id: Math.max(...this.movies.map(m => m.id || 0), 0) + 1
        };
        
        this.movies.push(newMovieWithId);
        this.movieSharedService.updateMovies(this.movies);
        this.resetNewMovieForm();
        this.loading = false;
        alert('✅ Movie added locally (Backend not available). Movie will appear on user side!');
      }
    });
  }

  deleteMovie(id: number) {
    if (confirm('Are you sure you want to delete this movie?')) {
      this.loading = true;
      
      // Try to delete from backend first
      this.movieService.deleteMovie(id).subscribe({
        next: () => {
          this.movies = this.movies.filter(m => m.id !== id);
          this.movieSharedService.updateMovies(this.movies);
          this.loading = false;
          alert('✅ Movie deleted successfully from backend!');
        },
        error: (error) => {
          console.error('Error deleting movie from backend:', error);
          
          // If backend fails, delete locally
          this.movies = this.movies.filter(m => m.id !== id);
          this.movieSharedService.updateMovies(this.movies);
          this.loading = false;
          alert('✅ Movie deleted locally (Backend not available).');
        }
      });
    }
  }

  startEdit(movie: Movie) {
    this.editingId = movie.id || null;
    this.editMovieData = {
      ...movie
    };
  }

  saveEdit(movie: Movie) {
    if (!this.editMovieData.name || !this.editMovieData.duration || !this.editMovieData.genre || !this.editMovieData.description || !this.editMovieData.image) {
      alert('⚠️ Please fill all required fields before saving!');
      return;
    }

    if (!movie.id) {
      alert('❌ Cannot update movie without ID');
      return;
    }

    this.loading = true;
    
    // Try to update on backend first
    this.movieService.updateMovie(movie.id, this.editMovieData).subscribe({
      next: (updatedMovie) => {
        const index = this.movies.findIndex(m => m.id === movie.id);
        if (index > -1) {
          this.movies[index] = updatedMovie;
        }
        this.movieSharedService.updateMovies(this.movies);
        this.cancelEdit();
        this.loading = false;
        alert('✅ Movie updated successfully on backend!');
      },
      error: (error) => {
        console.error('Error updating movie on backend:', error);
        
        // If backend fails, update locally
        const index = this.movies.findIndex(m => m.id === movie.id);
        if (index > -1) {
          this.movies[index] = { ...this.editMovieData, id: movie.id };
        }
        this.movieSharedService.updateMovies(this.movies);
        this.cancelEdit();
        this.loading = false;
        alert('✅ Movie updated locally (Backend not available).');
      }
    });
  }

  cancelEdit() {
    this.editingId = null;
    this.editMovieData = { 
      name: '', 
      duration: '', 
      genre: '', 
      description: '', 
      image: '', 
      status: 'available',
      language: '',
      director: '',
      cast: '',
      rating: undefined,
      releaseDate: ''
    };
  }

  resetNewMovieForm() {
    this.newMovie = { 
      name: '', 
      duration: '', 
      genre: '', 
      description: '', 
      image: '', 
      status: 'available',
      language: '',
      director: '',
      cast: '',
      rating: undefined,
      releaseDate: ''
    };
  }

  fillSampleData(type: 'action' | 'comedy') {
    if (type === 'action') {
      this.newMovie = {
        name: 'Fast & Furious 10',
        duration: '2h 21m',
        genre: 'Action',
        description: 'Dom Toretto and his family are targeted by the vengeful son of drug kingpin Hernan Reyes.',
        image: 'https://m.media-amazon.com/images/M/MV5BNzZmOTU1ZTEtYzVhNi00NzQxLWI5YWItZTdkODFlOTNiOWI1XkEyXkFqcGdeQXVyNzQ1ODk3MTQ@._V1_.jpg',
        status: 'available',
        language: 'English',
        director: 'Louis Leterrier',
        cast: 'Vin Diesel, Michelle Rodriguez, Jason Momoa',
        rating: 7.2,
        releaseDate: '2023-05-19'
      };
    } else if (type === 'comedy') {
      this.newMovie = {
        name: 'Superbad',
        duration: '1h 53m',
        genre: 'Comedy',
        description: 'Two high school seniors and their friend attempt to buy alcohol for a party.',
        image: 'https://m.media-amazon.com/images/M/MV5BY2VkMDg4ZTYtN2M3Yy00NWZiLWE2ODctM2Q0ZjY5ZjNiZGQ1XkEyXkFqcGdeQXVyMTUzOTczNzYx._V1_.jpg',
        status: 'available',
        language: 'English',
        director: 'Greg Mottola',
        cast: 'Jonah Hill, Michael Cera, Christopher Mintz-Plasse',
        rating: 7.6,
        releaseDate: '2007-08-17'
      };
    }
  }
}
