import { Booking } from '../booking/booking-module';
import { User } from '../user/user-module';

export interface Payment {
  id?: number;
  booking?: Booking;
  user?: User;
  paymentDate?: string;  // ISO string
  amount: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  // Display properties for flattened view
  bookingId?: string;    // For display purposes
  seats?: string[];      // For display purposes
  showTime?: string;     // For display purposes
  userName?: string;     // For display purposes
  userEmail?: string;    // For display purposes
  movieName?: string;    // For display purposes
  theaterName?: string;  // For display purposes
}

export enum PaymentMethod {
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  UPI = 'UPI',
  NET_BANKING = 'NET_BANKING',
  WALLET = 'WALLET'
}

export enum PaymentStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
  REFUNDED = 'REFUNDED'
}
