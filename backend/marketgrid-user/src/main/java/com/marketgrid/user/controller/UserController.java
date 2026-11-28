package com.marketgrid.user.controller;

import com.marketgrid.user.config.JwtUtil;
import com.marketgrid.user.dto.ApiResponse;
import com.marketgrid.user.dto.LoginRequest;
import com.marketgrid.user.entity.User;
import com.marketgrid.user.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    public UserController(UserService userService, JwtUtil jwtUtil) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    private void checkAdminRole(HttpServletRequest request) {
        String auth = request.getHeader("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = auth.substring(7);
        jwtUtil.validateToken(token);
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

    // --- Master Admin Endpoints ---

    @GetMapping
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers(HttpServletRequest request) {
        checkAdminRole(request);
        List<User> list = userService.getAllUsers();
        list.forEach(u -> u.setPassword(null));
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> getUserById(@PathVariable Long id, HttpServletRequest request) {
        checkAdminRole(request);
        User user = userService.getUserById(id);
        user.setPassword(null);
        return ResponseEntity.ok(ApiResponse.success(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> updateUser(
            @PathVariable Long id, 
            @RequestBody User updateDetails, 
            HttpServletRequest request) {
        checkAdminRole(request);
        User updated = userService.updateUser(id, updateDetails);
        updated.setPassword(null);
        return ResponseEntity.ok(ApiResponse.success("User updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id, HttpServletRequest request) {
        checkAdminRole(request);
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
    }
}
