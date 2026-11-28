package com.marketgrid.vendor.service;

import com.marketgrid.vendor.entity.Vendor;
import com.marketgrid.vendor.repository.VendorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class VendorService {

    private final VendorRepository vendorRepository;

    public VendorService(VendorRepository vendorRepository) {
        this.vendorRepository = vendorRepository;
    }

    @Transactional
    public Vendor createVendor(Vendor vendor) {
        if (vendorRepository.existsByEmail(vendor.getEmail())) {
            throw new RuntimeException("Vendor already registered with this email");
        }
        return vendorRepository.save(vendor);
    }

    @Transactional(readOnly = true)
    public Vendor getVendorById(Long id) {
        return vendorRepository.findById(id).orElseThrow(() -> new RuntimeException("Vendor not found"));
    }

    @Transactional(readOnly = true)
    public List<Vendor> getAllVendors() {
        return vendorRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Vendor getVendorByEmail(String email) {
        return vendorRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Vendor not found"));
    }

    @Transactional(readOnly = true)
    public List<Vendor> searchVendors(String keyword) {
        return vendorRepository.findByNameContainingIgnoreCase(keyword);
    }

    @Transactional
    public Vendor updateVendor(Long id, Vendor update) {
        Vendor existing = getVendorById(id);
        if (update.getName() != null && !update.getName().isBlank()) {
            existing.setName(update.getName());
        }
        if (update.getEmail() != null && !update.getEmail().isBlank()) {
            if (!existing.getEmail().equalsIgnoreCase(update.getEmail()) && vendorRepository.existsByEmail(update.getEmail())) {
                throw new RuntimeException("Email already taken by another vendor");
            }
            existing.setEmail(update.getEmail());
        }
        if (update.getAddress() != null) {
            existing.setAddress(update.getAddress());
        }
        return vendorRepository.save(existing);
    }

    @Transactional
    public void deleteVendor(Long id) {
        if (!vendorRepository.existsById(id)) {
            throw new RuntimeException("Vendor not found");
        }
        vendorRepository.deleteById(id);
    }
}
