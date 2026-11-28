package com.marketgrid.order.controller;

import com.marketgrid.order.config.JwtUtil;
import com.marketgrid.order.dto.ApiResponse;
import com.marketgrid.order.entity.Order;
import com.marketgrid.order.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService orderService;
    private final JwtUtil jwtUtil;
    private final RestClient userClient;

    public OrderController(OrderService orderService, JwtUtil jwtUtil, RestClient.Builder restClientBuilder) {
        this.orderService = orderService;
        this.jwtUtil = jwtUtil;
        this.userClient = restClientBuilder.baseUrl("http://marketgrid-user").build();
    }

    private String getAuthenticatedEmail(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            return jwtUtil.getEmailFromToken(header.substring(7));
        }
        throw new RuntimeException("No valid token found");
    }

    @SuppressWarnings("unchecked")
    private Long getUserIdForEmail(String email, HttpServletRequest request) {
        try {
            ApiResponse<Map<String, Object>> response = userClient.get()
                    .uri("/users/by-email?email={email}", email)
                    .header("Authorization", request.getHeader("Authorization"))
                    .retrieve()
                    .body(ApiResponse.class);
            if (response != null && response.getData() != null && response.getData().containsKey("id")) {
                return Long.valueOf(response.getData().get("id").toString());
            }
        } catch (Exception e) {
            try {
                Map<String, Object> user = userClient.get()
                        .uri("/users/by-email?email={email}", email)
                        .header("Authorization", request.getHeader("Authorization"))
                        .retrieve()
                        .body(Map.class);
                if (user != null && user.containsKey("id")) {
                    return Long.valueOf(user.get("id").toString());
                }
            } catch (Exception ignored) {}
            throw new RuntimeException("Could not verify user identity");
        }
        throw new RuntimeException("No user profile found for this account");
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Order>> createOrder(@RequestBody Order order, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if ("ADMIN".equalsIgnoreCase(role)) {
            if (order.getUserId() == null) order.setUserId(1L);
        } else {
            String email = jwtUtil.getEmailFromToken(token);
            Long myUserId = getUserIdForEmail(email, request);
            order.setUserId(myUserId);
        }

        Order savedOrder = orderService.createOrder(order);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Order placed successfully", savedOrder));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Order>> getOrder(@PathVariable Long id, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        Order order = orderService.getOrderById(id);

        if (!"ADMIN".equalsIgnoreCase(role)) {
            String email = jwtUtil.getEmailFromToken(token);
            Long myUserId = getUserIdForEmail(email, request);
            if (!order.getUserId().equals(myUserId)) {
                throw new RuntimeException("Access denied");
            }
        }

        return ResponseEntity.ok(ApiResponse.success(order));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Order>>> getOrders(
            @RequestParam(required = false) String status,
            HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if ("ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.ok(ApiResponse.success(orderService.getAllOrders()));
        }

        String email = jwtUtil.getEmailFromToken(token);
        Long myUserId = getUserIdForEmail(email, request);

        List<Order> orders = (status != null && !status.isBlank())
                ? orderService.getOrdersByUserIdAndStatus(myUserId, status)
                : orderService.getOrdersByUserId(myUserId);

        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<Order>> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if (!"ADMIN".equalsIgnoreCase(role)) {
            throw new RuntimeException("Access denied: Only Master Admin can modify order status");
        }

        String status = body.getOrDefault("status", "COMPLETED");
        Order updated = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Order status updated", updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteOrder(@PathVariable Long id, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if (!"ADMIN".equalsIgnoreCase(role)) {
            throw new RuntimeException("Access denied: Only Master Admin can delete orders");
        }

        orderService.deleteOrder(id);
        return ResponseEntity.ok(ApiResponse.success("Order deleted successfully", null));
    }
}
