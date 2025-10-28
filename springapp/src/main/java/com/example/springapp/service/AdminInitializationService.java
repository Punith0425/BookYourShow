package com.example.springapp.service;

import com.example.springapp.model.User;
import com.example.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminInitializationService implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        // Check if admin user already exists
        if (!userRepository.existsByEmail("admin@moviebooking.com")) {
            // Create static admin user
            User admin = new User();
            admin.setName("Admin");
            admin.setUsername("admin");
            admin.setEmail("admin@moviebooking.com");
            admin.setPassword(new BCryptPasswordEncoder().encode("admin123"));
            admin.setPhone("+1234567890");
            admin.setRole(User.UserRole.ADMIN);
            admin.setAvatar("https://via.placeholder.com/150/000000/FFFFFF/?text=Admin");
            
            userRepository.save(admin);
            System.out.println("✅ Static admin user created successfully!");
            System.out.println("📧 Email: admin@moviebooking.com");
            System.out.println("🔑 Password: admin123");
        } else {
            System.out.println("ℹ️  Admin user already exists");
        }
    }
}
