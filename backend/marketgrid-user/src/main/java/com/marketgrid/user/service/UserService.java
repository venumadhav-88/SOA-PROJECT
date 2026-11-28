package com.marketgrid.user.service;

import com.marketgrid.user.config.JwtUtil;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Transactional
    public User signup(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public String login(String email, String password) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(password, user.getPassword())) {
                return jwtUtil.generateToken(user.getEmail(), user.getRole());
            }
        }
        throw new RuntimeException("Invalid credentials");
    }

    @Transactional(readOnly = true)
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional(readOnly = true)
    public User getUserById(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
    public User updateUser(Long id, User updateDetails) {
        User existing = getUserById(id);
        if (updateDetails.getName() != null && !updateDetails.getName().isBlank()) {
            existing.setName(updateDetails.getName());
        }
        if (updateDetails.getEmail() != null && !updateDetails.getEmail().isBlank()) {
            if (!existing.getEmail().equalsIgnoreCase(updateDetails.getEmail()) && userRepository.existsByEmail(updateDetails.getEmail())) {
                throw new RuntimeException("Email already taken by another user");
            }
            existing.setEmail(updateDetails.getEmail());
        }
        if (updateDetails.getPassword() != null && !updateDetails.getPassword().isBlank()) {
            existing.setPassword(passwordEncoder.encode(updateDetails.getPassword()));
        }
        if (updateDetails.getRole() != null && !updateDetails.getRole().isBlank()) {
            existing.setRole(updateDetails.getRole().toUpperCase());
        }
        return userRepository.save(existing);
    }

    @Transactional
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("User not found");
        }
        userRepository.deleteById(id);
    }
}
