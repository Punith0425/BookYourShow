import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Movie } from '../model/movie/movie-module';
import { Page } from '../model/page/page-module';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MovieService {

  private apiUrl = environment.movieApiUrl;

  constructor(private http: HttpClient) {}

  getAllMovies(): Observable<Movie[]> {
    return this.http.get<Movie[]>(this.apiUrl);
  }

  getMoviesPaged(page: number = 0, size: number = 10, sortBy: string = 'name', sortDirection: string = 'asc'): Observable<Page<Movie>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);
    
    return this.http.get<Page<Movie>>(`${this.apiUrl}/paged`, { params });
  }

  getMovieById(id: number): Observable<Movie> {
    return this.http.get<Movie>(`${this.apiUrl}/${id}`);
  }

  searchMoviesByTitle(title: string, page: number = 0, size: number = 10, sortBy: string = 'name', sortDirection: string = 'asc'): Observable<Page<Movie>> {
    let params = new HttpParams()
      .set('title', title)
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);
    
    return this.http.get<Page<Movie>>(`${this.apiUrl}/search`, { params });
  }

  getMoviesByGenre(genre: string, page: number = 0, size: number = 10, sortBy: string = 'name', sortDirection: string = 'asc'): Observable<Page<Movie>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDirection', sortDirection);
    
    return this.http.get<Page<Movie>>(`${this.apiUrl}/genre/${genre}`, { params });
  }

  createMovie(movie: any): Observable<Movie> {
    return this.http.post<Movie>(this.apiUrl, movie);
  }

  updateMovie(id: number, movie: Movie): Observable<Movie> {
    return this.http.put<Movie>(`${this.apiUrl}/${id}`, movie);
  }

  deleteMovie(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Additional methods for Spring Boot integration
  getMoviesByStatus(status: 'available' | 'coming_soon'): Observable<Movie[]> {
    return this.http.get<Movie[]>(`${this.apiUrl}/status/${status}`);
  }

  getMoviesByLanguage(language: string): Observable<Movie[]> {
    return this.http.get<Movie[]>(`${this.apiUrl}/language/${language}`);
  }

  // Bulk operations
  createMovies(movies: Movie[]): Observable<Movie[]> {
    return this.http.post<Movie[]>(`${this.apiUrl}/batch`, movies);
  }

  updateMovies(movies: Movie[]): Observable<Movie[]> {
    return this.http.put<Movie[]>(`${this.apiUrl}/batch`, movies);
  }

  deleteMovies(ids: number[]): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/batch`, { 
      body: ids 
    });
  }
}
