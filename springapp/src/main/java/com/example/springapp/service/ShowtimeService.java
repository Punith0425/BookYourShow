package com.example.springapp.service;

import com.example.springapp.model.Showtime;
import com.example.springapp.repository.ShowtimeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ShowtimeService {

    @Autowired
    private ShowtimeRepository showtimeRepository;

    public List<Showtime> getAllShowtimes() {
        return showtimeRepository.findAll();
    }

    public Optional<Showtime> getShowtimeById(Long id) {
        return showtimeRepository.findById(id);
    }

    public Showtime createShowtime(Showtime showtime) {
        // Calculate end time based on movie duration
        if (showtime.getMovie() != null && showtime.getMovie().getDuration() != null) {
            // Parse duration string (e.g., "2h 28m" or "148m") to minutes
            int durationMinutes = parseDurationToMinutes(showtime.getMovie().getDuration());
            LocalDateTime endTime = showtime.getShowTime().plusMinutes(durationMinutes);
            showtime.setEndTime(endTime);
        }
        return showtimeRepository.save(showtime);
    }

    public Showtime updateShowtime(Long id, Showtime showtimeDetails) {
        Optional<Showtime> showtimeOptional = showtimeRepository.findById(id);
        if (showtimeOptional.isPresent()) {
            Showtime showtime = showtimeOptional.get();
            showtime.setShowTime(showtimeDetails.getShowTime());
            showtime.setScreenNumber(showtimeDetails.getScreenNumber());
            showtime.setTotalSeats(showtimeDetails.getTotalSeats());
            showtime.setAvailableSeats(showtimeDetails.getAvailableSeats());
            showtime.setPrice(showtimeDetails.getPrice());
            
            // Recalculate end time if show time changes
            if (showtime.getMovie() != null && showtime.getMovie().getDuration() != null) {
                int durationMinutes = parseDurationToMinutes(showtime.getMovie().getDuration());
                LocalDateTime endTime = showtime.getShowTime().plusMinutes(durationMinutes);
                showtime.setEndTime(endTime);
            }
            
            return showtimeRepository.save(showtime);
        }
        return null;
    }

    public boolean deleteShowtime(Long id) {
        if (showtimeRepository.existsById(id)) {
            showtimeRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<Showtime> getShowtimesByMovieId(Long movieId) {
        return showtimeRepository.findByMovieId(movieId);
    }

    public List<Showtime> getShowtimesByTheaterId(Long theaterId) {
        return showtimeRepository.findByTheaterId(theaterId);
    }

    public List<Showtime> getShowtimesByDateRange(LocalDateTime start, LocalDateTime end) {
        return showtimeRepository.findByShowTimeBetween(start, end);
    }

    public List<Showtime> getAvailableShowtimes() {
        return showtimeRepository.findAvailableShowtimes(LocalDateTime.now());
    }

    public List<Showtime> getShowtimesByMovieAndCity(Long movieId, String city) {
        return showtimeRepository.findByMovieIdAndCity(movieId, city);
    }

    /**
     * Parse duration string to minutes
     * Supports formats like "2h 28m", "148m", "2h", "2.5h"
     */
    private int parseDurationToMinutes(String duration) {
        if (duration == null || duration.trim().isEmpty()) {
            return 0;
        }
        
        duration = duration.trim().toLowerCase();
        int totalMinutes = 0;
        
        // Handle hours and minutes format (e.g., "2h 28m")
        if (duration.contains("h") && duration.contains("m")) {
            String[] parts = duration.split("h");
            if (parts.length >= 1) {
                try {
                    totalMinutes += Integer.parseInt(parts[0].trim()) * 60;
                } catch (NumberFormatException e) {
                    // Ignore invalid hour part
                }
            }
            if (parts.length >= 2) {
                String minutesPart = parts[1].replace("m", "").trim();
                try {
                    totalMinutes += Integer.parseInt(minutesPart);
                } catch (NumberFormatException e) {
                    // Ignore invalid minute part
                }
            }
        }
        // Handle only hours format (e.g., "2h", "2.5h")
        else if (duration.contains("h")) {
            String hourPart = duration.replace("h", "").trim();
            try {
                double hours = Double.parseDouble(hourPart);
                totalMinutes = (int) (hours * 60);
            } catch (NumberFormatException e) {
                // Try integer parsing
                try {
                    totalMinutes = Integer.parseInt(hourPart) * 60;
                } catch (NumberFormatException e2) {
                    // Default to 0 if parsing fails
                }
            }
        }
        // Handle only minutes format (e.g., "148m")
        else if (duration.contains("m")) {
            String minutePart = duration.replace("m", "").trim();
            try {
                totalMinutes = Integer.parseInt(minutePart);
            } catch (NumberFormatException e) {
                // Default to 0 if parsing fails
            }
        }
        // Handle plain number (assume minutes)
        else {
            try {
                totalMinutes = Integer.parseInt(duration);
            } catch (NumberFormatException e) {
                // Default to 0 if parsing fails
            }
        }
        
        return totalMinutes;
    }
}