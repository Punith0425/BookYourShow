import { Showtime } from '../showtime/showtime-module';

export interface Theater {
  id?: number;
  name: string;
  location: string;
  city?: string;
  state?: string;
  pincode?: string;
  totalScreens?: number;
  distance?: number;      // Distance from user in km
  showtimes?: Showtime[];
}