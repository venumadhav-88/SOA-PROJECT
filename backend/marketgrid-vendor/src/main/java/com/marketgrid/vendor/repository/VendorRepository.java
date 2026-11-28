package com.marketgrid.vendor.repository;

import com.marketgrid.vendor.entity.Vendor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface VendorRepository extends JpaRepository<Vendor, Long> {
    Optional<Vendor> findByEmail(String email);

    boolean existsByEmail(String email);

    List<Vendor> findByNameContainingIgnoreCase(String keyword);

    @Query("SELECT v FROM Vendor v WHERE v.userId = :userId")
    Optional<Vendor> findByUserId(@Param("userId") Long userId);
}
