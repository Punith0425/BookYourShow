import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Showtime } from '../model/showtime/showtime-module';

@Injectable({
  providedIn: 'root'
})
export class ShowtimeService {
  private apiUrl = 'http://localhost:8080/api/showtimes';

  constructor(private http: HttpClient) {}

  getAllShowtimes(): Observable<Showtime[]> {
    return this.http.get<Showtime[]>(this.apiUrl);
  }

  getShowtimeById(id: number): Observable<Showtime> {
    return this.http.get<Showtime>(`${this.apiUrl}/${id}`);
  }

  getShowtimesByMovie(movieId: number): Observable<Showtime[]> {
    return this.http.get<Showtime[]>(`${this.apiUrl}/movie/${movieId}`);
  }

  getShowtimesByTheater(theaterId: number): Observable<Showtime[]> {
    return this.http.get<Showtime[]>(`${this.apiUrl}/theater/${theaterId}`);
  }

  getAvailableShowtimes(): Observable<Showtime[]> {
    return this.http.get<Showtime[]>(`${this.apiUrl}/available`);
  }

  createShowtime(showtime: Showtime): Observable<Showtime> {
    return this.http.post<Showtime>(this.apiUrl, showtime);
  }

  updateShowtime(id: number, showtime: Showtime): Observable<Showtime> {
    return this.http.put<Showtime>(`${this.apiUrl}/${id}`, showtime);
  }

  deleteShowtime(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
