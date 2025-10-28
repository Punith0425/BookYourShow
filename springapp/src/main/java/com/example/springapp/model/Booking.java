package com.example.springapp.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @NotNull(message = "User is required")
    @JsonIgnoreProperties({"bookings", "password"})
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "showtime_id", nullable = false)
    @NotNull(message = "Showtime is required")
    private Showtime showtime;

    @Column(name = "movie_id", nullable = false)
    private Long movieId;

    @Column(name = "theater_id", nullable = false)
    private Long theaterId;

    @Column(name = "booking_date", nullable = false)
    private LocalDateTime bookingDate;

    @Column(name = "total_amount", nullable = false)
    @Positive(message = "Total amount must be positive")
    @NotNull(message = "Total amount is required")
    private Double totalAmount;

    @Column(name = "amount", nullable = false)
    @Positive(message = "Amount must be positive")
    @NotNull(message = "Amount is required")
    private Double amount;  // Primary amount field for frontend compatibility

    @Column(name = "number_of_seats", nullable = false)
    @Min(value = 1, message = "At least 1 seat is required")
    @NotNull(message = "Number of seats is required")
    private Integer numberOfSeats;

    @ElementCollection
    @CollectionTable(name = "booking_seats", joinColumns = @JoinColumn(name = "booking_id"))
    @Column(name = "seat_number")
    @NotEmpty(message = "At least one seat number is required")
    private List<String> seatNumbers;

    @Transient
    private List<String> seats;  // Primary seats field for frontend compatibility

    @Transient
    private String bookingId;  // Unique booking identifier

    @Transient
    private String date;  // Show date
    @Transient
    private String time;  // Show time
    @Transient
    private String theater;  // Theater name
    @Transient
    private String theaterLocation;  // Theater location

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @NotNull(message = "Status is required")
    private BookingStatus status;

    public enum BookingStatus {
        CONFIRMED, CANCELLED, PENDING
    }
}