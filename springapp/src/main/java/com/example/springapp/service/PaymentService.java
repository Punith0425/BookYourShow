package com.example.springapp.service;

import com.example.springapp.model.Payment;
import com.example.springapp.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    public List<Payment> getAllPayments() {
        List<Payment> payments = paymentRepository.findAll();
        // Populate display fields for each payment
        for (Payment payment : payments) {
            populateDisplayFields(payment);
        }
        return payments;
    }

    public Optional<Payment> getPaymentById(Long id) {
        Optional<Payment> paymentOptional = paymentRepository.findById(id);
        if (paymentOptional.isPresent()) {
            populateDisplayFields(paymentOptional.get());
        }
        return paymentOptional;
    }

    public Payment createPayment(Payment payment) {
        payment.setPaymentDate(LocalDateTime.now());
        payment.setTransactionId(generateTransactionId());
        
        // Populate display fields
        populateDisplayFields(payment);
        
        return paymentRepository.save(payment);
    }

    // Helper method to populate display fields
    private void populateDisplayFields(Payment payment) {
        // Populate booking-related display fields
        if (payment.getBooking() != null) {
            if (payment.getBookingId() == null) {
                payment.setBookingId(payment.getBooking().getBookingId());
            }
            if (payment.getSeats() == null && payment.getBooking().getSeatNumbers() != null) {
                payment.setSeats(payment.getBooking().getSeatNumbers().toArray(new String[0]));
            }
            if (payment.getShowTime() == null && payment.getBooking().getShowtime() != null) {
                payment.setShowTime(payment.getBooking().getShowtime().getShowTime().toString());
            }
            if (payment.getMovieName() == null && payment.getBooking().getShowtime() != null && 
                payment.getBooking().getShowtime().getMovie() != null) {
                payment.setMovieName(payment.getBooking().getShowtime().getMovie().getName());
            }
            if (payment.getTheaterName() == null && payment.getBooking().getShowtime() != null && 
                payment.getBooking().getShowtime().getTheater() != null) {
                payment.setTheaterName(payment.getBooking().getShowtime().getTheater().getName());
            }
        }
        
        // Populate user-related display fields
        if (payment.getUser() != null) {
            if (payment.getUserName() == null) {
                payment.setUserName(payment.getUser().getName());
            }
            if (payment.getUserEmail() == null) {
                payment.setUserEmail(payment.getUser().getEmail());
            }
        }
    }

    public Payment updatePaymentStatus(Long id, Payment.PaymentStatus status) {
        Optional<Payment> paymentOptional = paymentRepository.findById(id);
        if (paymentOptional.isPresent()) {
            Payment payment = paymentOptional.get();
            payment.setStatus(status);
            Payment updatedPayment = paymentRepository.save(payment);
            populateDisplayFields(updatedPayment);
            return updatedPayment;
        }
        return null;
    }

    public boolean deletePayment(Long id) {
        if (paymentRepository.existsById(id)) {
            paymentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<Payment> getPaymentsByUserId(Long userId) {
        List<Payment> payments = paymentRepository.findByUserId(userId);
        for (Payment payment : payments) {
            populateDisplayFields(payment);
        }
        return payments;
    }

    public List<Payment> getPaymentsByBookingId(Long bookingId) {
        List<Payment> payments = paymentRepository.findByBookingId(bookingId);
        for (Payment payment : payments) {
            populateDisplayFields(payment);
        }
        return payments;
    }

    public Payment getPaymentByTransactionId(String transactionId) {
        Payment payment = paymentRepository.findByTransactionId(transactionId);
        if (payment != null) {
            populateDisplayFields(payment);
        }
        return payment;
    }

    public List<Payment> getSuccessfulPaymentsByUserId(Long userId) {
        List<Payment> payments = paymentRepository.findSuccessfulPaymentsByUserId(userId);
        for (Payment payment : payments) {
            populateDisplayFields(payment);
        }
        return payments;
    }

    private String generateTransactionId() {
        return "TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }
}