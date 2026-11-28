package com.marketgrid.product.controller;

import com.marketgrid.product.config.JwtUtil;
import com.marketgrid.product.dto.ApiResponse;
import com.marketgrid.product.entity.Product;
import com.marketgrid.product.service.ProductService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/products")
public class ProductController {

    private final ProductService productService;
    private final JwtUtil jwtUtil;
    private final RestClient vendorClient;

    public ProductController(ProductService productService, JwtUtil jwtUtil, RestClient.Builder restClientBuilder) {
        this.productService = productService;
        this.jwtUtil = jwtUtil;
        this.vendorClient = restClientBuilder.baseUrl("http://marketgrid-vendor").build();
    }

    private String getAuthenticatedEmail(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            return jwtUtil.getEmailFromToken(header.substring(7));
        }
        throw new RuntimeException("No valid token found");
    }

    @SuppressWarnings("unchecked")
    private Long getVendorIdForEmail(String email) {
        try {
            ApiResponse<Map<String, Object>> response = vendorClient.get()
                    .uri("/vendors/by-email?email={email}", email)
                    .retrieve()
                    .body(ApiResponse.class);
            if (response != null && response.getData() != null && response.getData().containsKey("id")) {
                return Long.valueOf(response.getData().get("id").toString());
            }
        } catch (Exception e) {
            try {
                Map<String, Object> vendor = vendorClient.get()
                        .uri("/vendors/by-email?email={email}", email)
                        .retrieve()
                        .body(Map.class);
                if (vendor != null && vendor.containsKey("id")) {
                    return Long.valueOf(vendor.get("id").toString());
                }
            } catch (Exception ignored) {}
            throw new RuntimeException("Could not verify vendor identity");
        }
        throw new RuntimeException("No vendor profile found for this account");
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Product>> createProduct(@Valid @RequestBody Product product, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        // If ADMIN, allow specifying any vendorId (or default to 1)
        if ("ADMIN".equalsIgnoreCase(role)) {
            if (product.getVendorId() == null) product.setVendorId(1L);
        } else {
            String email = jwtUtil.getEmailFromToken(token);
            Long myVendorId = getVendorIdForEmail(email);
            product.setVendorId(myVendorId);
        }

        Product saved = productService.createProduct(product);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Product created successfully", saved));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Product>> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(productService.getProductById(id)));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Product>>> getAllProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category) {
        List<Product> products;
        if (search != null && !search.isBlank()) {
            products = productService.searchProducts(search);
        } else if (category != null && !category.isBlank()) {
            products = productService.getProductsByCategory(category);
        } else {
            products = productService.getAllProducts();
        }
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<ApiResponse<List<Product>>> getProductsByVendor(@PathVariable Long vendorId, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);
        if (!"ADMIN".equalsIgnoreCase(role)) {
            throw new RuntimeException("Access denied");
        }
        return ResponseEntity.ok(ApiResponse.success(productService.getProductsByVendorId(vendorId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Product>> updateProduct(@PathVariable Long id, @RequestBody Product product, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if (!"ADMIN".equalsIgnoreCase(role)) {
            String email = jwtUtil.getEmailFromToken(token);
            Long myVendorId = getVendorIdForEmail(email);
            Product existing = productService.getProductById(id);
            if (!existing.getVendorId().equals(myVendorId)) {
                throw new RuntimeException("Access denied");
            }
        }

        Product updated = productService.updateProduct(id, product);
        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long id, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if (!"ADMIN".equalsIgnoreCase(role)) {
            String email = jwtUtil.getEmailFromToken(token);
            Long myVendorId = getVendorIdForEmail(email);
            Product existing = productService.getProductById(id);
            if (!existing.getVendorId().equals(myVendorId)) {
                throw new RuntimeException("Access denied");
            }
        }

        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully", null));
    }

    @PutMapping("/{id}/stock")
    public ResponseEntity<ApiResponse<Product>> reduceStock(@PathVariable Long id, @RequestBody Map<String, Integer> body, HttpServletRequest request) {
        String internalHeader = request.getHeader("X-Internal-Service");
        if (!"order-service".equals(internalHeader)) {
            String header = request.getHeader("Authorization");
            if (header != null && header.startsWith("Bearer ")) {
                String token = header.substring(7);
                String role = jwtUtil.getRoleFromToken(token);
                if (!"ADMIN".equalsIgnoreCase(role)) {
                    String email = jwtUtil.getEmailFromToken(token);
                    Long myVendorId = getVendorIdForEmail(email);
                    Product existing = productService.getProductById(id);
                    if (!existing.getVendorId().equals(myVendorId)) {
                        throw new RuntimeException("Access denied");
                    }
                }
            } else {
                throw new RuntimeException("Access denied");
            }
        }

        int quantityToReduce = body.getOrDefault("quantity", 0);
        Product updated = productService.reduceStock(id, quantityToReduce);
        return ResponseEntity.ok(ApiResponse.success("Stock updated successfully", updated));
    }
}
