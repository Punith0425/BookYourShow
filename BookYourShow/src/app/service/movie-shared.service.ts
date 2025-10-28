import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Movie } from '../model/movie/movie-module';

@Injectable({
  providedIn: 'root'
})
export class MovieSharedService {
  private moviesSubject = new BehaviorSubject<Movie[]>([]);
  public movies$ = this.moviesSubject.asObservable();

  constructor() { }

  // Update movies (used by admin)
  updateMovies(movies: Movie[]) {
    this.moviesSubject.next(movies);
  }

  // Get current movies (used by user)
  getMovies(): Movie[] {
    return this.moviesSubject.value;
  }

  // Add a single movie
  addMovie(movie: Movie) {
    const currentMovies = this.getMovies();
    const newMovies = [...currentMovies, movie];
    this.updateMovies(newMovies);
  }

  // Update a single movie
  updateMovie(updatedMovie: Movie) {
    const currentMovies = this.getMovies();
    const newMovies = currentMovies.map(movie => 
      movie.id === updatedMovie.id ? updatedMovie : movie
    );
    this.updateMovies(newMovies);
  }

  // Delete a movie
  deleteMovie(id: number) {
    const currentMovies = this.getMovies();
    const newMovies = currentMovies.filter(movie => movie.id !== id);
    this.updateMovies(newMovies);
  }
}
