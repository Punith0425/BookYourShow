package com.example.springapp.service;

import com.example.springapp.model.User;
import com.example.springapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // 🔹 Paginated and sorted users
    public Page<User> getAllUsers(int page, int size, String sortBy, String sortDirection) {
        Sort sort = sortDirection.equalsIgnoreCase("desc") 
            ? Sort.by(sortBy).descending() 
            : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return userRepository.findAll(pageable);
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User createUser(User user) {
        // Ensure role is set if not provided
        if (user.getRole() == null) {
            user.setRole(User.UserRole.USER);
        }
        return userRepository.save(user);
    }

    public User updateUser(Long id, User userDetails) {
        Optional<User> userOptional = userRepository.findById(id);
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            user.setName(userDetails.getName());
            user.setUsername(userDetails.getUsername());
            user.setEmail(userDetails.getEmail());
            user.setPassword(userDetails.getPassword());
            user.setPhone(userDetails.getPhone());
            user.setAvatar(userDetails.getAvatar());
            if (userDetails.getRole() != null) {
                user.setRole(userDetails.getRole());
            }
            return userRepository.save(user);
        }
        return null;
    }

    public boolean deleteUser(Long id) {
        System.out.println("🔄 Attempting to delete user with ID: " + id);
        try {
            if (userRepository.existsById(id)) {
                System.out.println("✅ User found, proceeding with deletion");
                userRepository.deleteById(id);
                System.out.println("✅ User deleted successfully");
                return true;
            } else {
                System.out.println("❌ User not found with ID: " + id);
                return false;
            }
        } catch (Exception e) {
            System.out.println("❌ Error deleting user: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public Optional<User> authenticateUser(String email, String password) {
        System.out.println("🔄 Authenticating user: " + email);
        Optional<User> userOptional = userRepository.findByEmail(email);
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            System.out.println("✅ User found: " + user.getName());
            System.out.println("🔍 Stored password: " + user.getPassword());
            System.out.println("🔍 Input password: " + password);
            
            boolean passwordMatches = false;
            
            // Check if stored password is BCrypt hash or plain text
            if (user.getPassword().startsWith("$2a$") || user.getPassword().startsWith("$2b$")) {
                // Password is BCrypt hashed
                passwordMatches = passwordEncoder.matches(password, user.getPassword());
                System.out.println("🔍 Using BCrypt comparison");
            } else {
                // Password is plain text - compare directly and update to BCrypt
                passwordMatches = password.equals(user.getPassword());
                System.out.println("🔍 Using plain text comparison");
                
                if (passwordMatches) {
                    // Update password to BCrypt hash
                    user.setPassword(passwordEncoder.encode(password));
                    userRepository.save(user);
                    System.out.println("✅ Password updated to BCrypt hash");
                }
            }
            
            System.out.println("🔍 Password matches: " + passwordMatches);
            
            if (passwordMatches) {
                System.out.println("✅ Authentication successful for: " + user.getName());
                return Optional.of(user);
            } else {
                System.out.println("❌ Password mismatch for: " + user.getName());
            }
        } else {
            System.out.println("❌ User not found: " + email);
        }
        return Optional.empty();
    }

    // 🔹 Search users with pagination
    public Page<User> searchUsersByName(String name, int page, int size, String sortBy, String sortDirection) {
        Sort sort = sortDirection.equalsIgnoreCase("desc") 
            ? Sort.by(sortBy).descending() 
            : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return userRepository.findByNameContainingIgnoreCase(name, pageable);
    }

    // 🔹 Get user by username
    public Optional<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    // 🔹 Check if username exists
    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    // 🔹 Get admin users
    public List<User> getAdminUsers() {
        return userRepository.findByRole(User.UserRole.ADMIN);
    }

    // 🔹 Get regular users
    public List<User> getRegularUsers() {
        return userRepository.findByRole(User.UserRole.USER);
    }
}