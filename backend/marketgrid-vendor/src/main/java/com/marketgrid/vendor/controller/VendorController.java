package com.marketgrid.vendor.controller;

import com.marketgrid.vendor.config.JwtUtil;
import com.marketgrid.vendor.dto.ApiResponse;
import com.marketgrid.vendor.entity.Vendor;
import com.marketgrid.vendor.repository.VendorRepository;
import com.marketgrid.vendor.service.VendorService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vendors")
public class VendorController {

    private final VendorService vendorService;
    private final VendorRepository vendorRepository;
    private final JwtUtil jwtUtil;

    public VendorController(VendorService vendorService, VendorRepository vendorRepository, JwtUtil jwtUtil) {
        this.vendorService = vendorService;
        this.vendorRepository = vendorRepository;
        this.jwtUtil = jwtUtil;
    }

    private String getAuthenticatedEmail(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            return jwtUtil.getEmailFromToken(header.substring(7));
        }
        throw new RuntimeException("No valid token found");
    }

    private Long getAuthenticatedVendorId(String email) {
        return vendorRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No vendor profile found for this account"))
                .getId();
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Vendor>>> getAllVendors(
            @RequestParam(required = false) String search,
            HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);
        
        if (!"ADMIN".equalsIgnoreCase(role)) {
            throw new RuntimeException("Access denied");
        }
        List<Vendor> vendors = (search != null && !search.isBlank())
                ? vendorService.searchVendors(search)
                : vendorService.getAllVendors();
        return ResponseEntity.ok(ApiResponse.success(vendors));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<Vendor>> createVendor(@Valid @RequestBody Vendor vendor, HttpServletRequest request) {
        String email = getAuthenticatedEmail(request);
        vendor.setEmail(email);
        Vendor saved = vendorService.createVendor(vendor);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Vendor profile created successfully", saved));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Vendor>> getVendor(@PathVariable Long id, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if ("ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.ok(ApiResponse.success(vendorService.getVendorById(id)));
        }

        String email = jwtUtil.getEmailFromToken(token);
        Long myVendorId = getAuthenticatedVendorId(email);

        if (!myVendorId.equals(id)) {
            throw new RuntimeException("Access denied");
        }

        Vendor vendor = vendorService.getVendorById(id);
        return ResponseEntity.ok(ApiResponse.success(vendor));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Vendor>> updateVendor(
            @PathVariable Long id,
            @RequestBody Vendor updateDetails,
            HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if (!"ADMIN".equalsIgnoreCase(role)) {
            String email = jwtUtil.getEmailFromToken(token);
            Long myVendorId = getAuthenticatedVendorId(email);
            if (!myVendorId.equals(id)) {
                throw new RuntimeException("Access denied");
            }
        }

        Vendor updated = vendorService.updateVendor(id, updateDetails);
        return ResponseEntity.ok(ApiResponse.success("Vendor updated successfully", updated));
    }

    @GetMapping("/by-email")
    public ResponseEntity<ApiResponse<Vendor>> getVendorByEmail(@RequestParam String email) {
        return ResponseEntity.ok(ApiResponse.success(vendorService.getVendorByEmail(email)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVendor(@PathVariable Long id, HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw new RuntimeException("No valid token found");
        }
        String token = header.substring(7);
        String role = jwtUtil.getRoleFromToken(token);

        if ("ADMIN".equalsIgnoreCase(role)) {
            vendorService.getVendorById(id);
        } else if ("VENDOR".equalsIgnoreCase(role)) {
            String email = jwtUtil.getEmailFromToken(token);
            Long myVendorId = getAuthenticatedVendorId(email);
            if (!myVendorId.equals(id)) {
                throw new RuntimeException("Access denied");
            }
            vendorService.getVendorById(id);
        } else {
            throw new RuntimeException("Access denied");
        }

        vendorService.deleteVendor(id);
        return ResponseEntity.ok(ApiResponse.success("Vendor deleted successfully", null));
    }
}
