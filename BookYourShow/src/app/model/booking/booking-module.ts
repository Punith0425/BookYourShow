import { User } from '../user/user-module';
import { Showtime } from '../showtime/showtime-module';
import { Movie } from '../movie/movie-module';

export interface Booking {
  id?: number;
  user?: User;
  showtime?: Showtime;
  movie?: Movie;              // Movie details for display
  date?: string;              // Show date
  time?: string;              // Show time
  theater?: string;           // Theater name
  theaterLocation?: string;   // Theater location
  bookingDate?: string;       // Booking creation date
  amount?: number;            // Primary amount field used in components
  totalAmount?: number;       // Alternative amount field for backend
  numberOfSeats?: number;
  seatNumbers?: string[];     // Alternative seats field for backend
  seats?: string[];           // Primary seats field used in components
  bookingId?: string;         // Unique booking identifier
  status: BookingStatus;
}

export enum BookingStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  PENDING = 'PENDING'
}
