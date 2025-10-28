package com.example.springapp.service;

import com.example.springapp.model.Booking;
import com.example.springapp.model.Showtime;
import com.example.springapp.repository.BookingRepository;
import com.example.springapp.repository.ShowtimeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ShowtimeRepository showtimeRepository;

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Optional<Booking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }

    @Transactional
public Booking createBooking(Booking booking) {
    // Validate seat availability first
    if (booking.getShowtime() != null && booking.getNumberOfSeats() != null) {
        Showtime showtime = showtimeRepository.findById(booking.getShowtime().getId())
                .orElseThrow(() -> new RuntimeException("Showtime not found"));
        
        if (showtime.getAvailableSeats() < booking.getNumberOfSeats()) {
            throw new RuntimeException("Not enough available seats");
        }
        
        // Update available seats
        int newAvailableSeats = showtime.getAvailableSeats() - booking.getNumberOfSeats();
        showtime.setAvailableSeats(newAvailableSeats);
        showtimeRepository.save(showtime);
        
        // Set the managed showtime entity
        booking.setShowtime(showtime);
        
        // Set the movie ID from the showtime
        if (booking.getMovieId() == null && showtime.getMovie() != null) {
            booking.setMovieId(showtime.getMovie().getId());
        }
        
        // Set the theater ID from the showtime
        if (booking.getTheaterId() == null && showtime.getTheater() != null) {
            booking.setTheaterId(showtime.getTheater().getId());
        }
    }
    
    booking.setBookingDate(LocalDateTime.now());
    booking.setStatus(Booking.BookingStatus.CONFIRMED);
    
    // Generate unique booking ID
    if (booking.getBookingId() == null || booking.getBookingId().isEmpty()) {
        booking.setBookingId("BK" + System.currentTimeMillis());
    }
    
    // Set amount from totalAmount if not already set
    if (booking.getAmount() == null && booking.getTotalAmount() != null) {
        booking.setAmount(booking.getTotalAmount());
    } else if (booking.getTotalAmount() == null && booking.getAmount() != null) {
        booking.setTotalAmount(booking.getAmount());
    }
    
    // Set seats from seatNumbers if not already set
    if (booking.getSeats() == null && booking.getSeatNumbers() != null) {
        booking.setSeats(booking.getSeatNumbers());
    } else if (booking.getSeatNumbers() == null && booking.getSeats() != null) {
        booking.setSeatNumbers(booking.getSeats());
    }
    
    return bookingRepository.save(booking);
}

    @Transactional
    public Booking cancelBooking(Long id) {
        try {
            Optional<Booking> bookingOptional = bookingRepository.findById(id);
            if (bookingOptional.isPresent()) {
                Booking booking = bookingOptional.get();
                booking.setStatus(Booking.BookingStatus.CANCELLED);
                
                // Restore available seats in showtime (with error handling)
                try {
                    if (booking.getShowtime() != null && booking.getNumberOfSeats() != null) {
                        Showtime showtime = booking.getShowtime();
                        int newAvailableSeats = showtime.getAvailableSeats() + booking.getNumberOfSeats();
                        showtime.setAvailableSeats(newAvailableSeats);
                        showtimeRepository.save(showtime);
                    }
                } catch (Exception e) {
                    // Log error but continue with booking cancellation
                    System.err.println("Error restoring seats: " + e.getMessage());
                }
                
                return bookingRepository.save(booking);
            }
            return null;
        } catch (Exception e) {
            System.err.println("Error cancelling booking: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    public boolean deleteBooking(Long id) {
        if (bookingRepository.existsById(id)) {
            bookingRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<Booking> getBookingsByUserId(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getBookingsByShowtimeId(Long showtimeId) {
        return bookingRepository.findByShowtimeId(showtimeId);
    }

    public List<Booking> getConfirmedBookingsByUserId(Long userId) {
        return bookingRepository.findConfirmedBookingsByUserId(userId);
    }

    public Long getBookingCountByShowtime(Long showtimeId) {
        return bookingRepository.countBookingsByShowtimeId(showtimeId);
    }

    // Paginated bookings
    public Page<Booking> getBookingsPaged(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return bookingRepository.findAll(pageable);
    }

    // Update booking status
    @Transactional
    public Booking updateBookingStatus(Long id, Booking.BookingStatus status) {
        Optional<Booking> bookingOptional = bookingRepository.findById(id);
        if (bookingOptional.isPresent()) {
            Booking booking = bookingOptional.get();
            booking.setStatus(status);
            return bookingRepository.save(booking);
        }
        return null;
    }

    // Update booking
    @Transactional
    public Booking updateBooking(Long id, Booking bookingDetails) {
        Optional<Booking> bookingOptional = bookingRepository.findById(id);
        if (bookingOptional.isPresent()) {
            Booking booking = bookingOptional.get();
            
            // Update fields if provided
            if (bookingDetails.getUser() != null) {
                booking.setUser(bookingDetails.getUser());
            }
            if (bookingDetails.getShowtime() != null) {
                booking.setShowtime(bookingDetails.getShowtime());
            }
            if (bookingDetails.getTotalAmount() != null) {
                booking.setTotalAmount(bookingDetails.getTotalAmount());
            }
            if (bookingDetails.getAmount() != null) {
                booking.setAmount(bookingDetails.getAmount());
            }
            if (bookingDetails.getNumberOfSeats() != null) {
                booking.setNumberOfSeats(bookingDetails.getNumberOfSeats());
            }
            if (bookingDetails.getSeatNumbers() != null) {
                booking.setSeatNumbers(bookingDetails.getSeatNumbers());
            }
            if (bookingDetails.getStatus() != null) {
                booking.setStatus(bookingDetails.getStatus());
            }
            
            return bookingRepository.save(booking);
        }
        return null;
    }

    // Get booking statistics
    public Map<String, Object> getBookingStats() {
        Map<String, Object> stats = new HashMap<>();
        
        List<Booking> allBookings = bookingRepository.findAll();
        
        long totalBookings = allBookings.size();
        long confirmedBookings = allBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED)
                .count();
        long pendingBookings = allBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.PENDING)
                .count();
        long cancelledBookings = allBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CANCELLED)
                .count();
        
        double totalRevenue = allBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED)
                .mapToDouble(b -> b.getTotalAmount() != null ? b.getTotalAmount() : 0.0)
                .sum();
        
        stats.put("totalBookings", totalBookings);
        stats.put("confirmedBookings", confirmedBookings);
        stats.put("pendingBookings", pendingBookings);
        stats.put("cancelledBookings", cancelledBookings);
        stats.put("totalRevenue", totalRevenue);
        
        return stats;
    }
    
}