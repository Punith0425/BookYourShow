import { Movie } from '../movie/movie-module';
import { Theater } from '../theater/theater-module';
import { Booking } from '../booking/booking-module';

export interface Showtime {
  id?: number;
  movie: Movie;
  theater: Theater;
  showTime: string;     // ISO string
  endTime?: string;     // ISO string
  screenNumber?: number;
  totalSeats?: number;
  availableSeats?: number;
  price?: number;
  bookings?: Booking[];
}
