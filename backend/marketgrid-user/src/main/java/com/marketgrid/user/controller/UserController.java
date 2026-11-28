package com.marketgrid.user.controller;

import com.marketgrid.user.dto.ApiResponse;
import com.marketgrid.user.dto.LoginRequest;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<User>> signup(@Valid @RequestBody User user) {
        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Admin registration is not allowed"));
        }
        User savedUser = userService.signup(user);
        savedUser.setPassword(null);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("User registered successfully", savedUser));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, String>>> login(@Valid @RequestBody LoginRequest credentials) {
        String token = userService.login(credentials.getEmail(), credentials.getPassword());
        return ResponseEntity.ok(ApiResponse.success("Login successful", Map.of("token", token)));
    }

    @GetMapping("/by-email")
    public ResponseEntity<ApiResponse<User>> getUserByEmail(@RequestParam String email) {
        User user = userService.getUserByEmail(email);
        user.setPassword(null);
        return ResponseEntity.ok(ApiResponse.success(user));
    }
}
