import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Theater } from '../model/theater/theater-module';

@Injectable({
  providedIn: 'root'
})
export class TheaterService {
  private apiUrl = 'http://localhost:8080/api/theaters';

  constructor(private http: HttpClient) {}

  getAllTheaters(): Observable<Theater[]> {
    return this.http.get<Theater[]>(this.apiUrl);
  }

  getTheaterById(id: number): Observable<Theater> {
    return this.http.get<Theater>(`${this.apiUrl}/${id}`);
  }

  getTheatersByCity(city: string): Observable<Theater[]> {
    return this.http.get<Theater[]>(`${this.apiUrl}/city/${city}`);
  }

  searchTheatersByName(name: string): Observable<Theater[]> {
    return this.http.get<Theater[]>(`${this.apiUrl}/search`, { params: { name } });
  }

  createTheater(theater: Theater): Observable<Theater> {
    return this.http.post<Theater>(this.apiUrl, theater);
  }

  updateTheater(id: number, theater: Theater): Observable<Theater> {
    return this.http.put<Theater>(`${this.apiUrl}/${id}`, theater);
  }

  deleteTheater(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
