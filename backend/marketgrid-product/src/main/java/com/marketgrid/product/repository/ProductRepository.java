package com.marketgrid.product.repository;

import com.marketgrid.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByVendorId(Long vendorId);

    List<Product> findByNameContainingIgnoreCase(String name);

    List<Product> findByCategoryIgnoreCase(String category);

    @Query("SELECT p FROM Product p WHERE p.quantity > 0 ORDER BY p.createdAt DESC")
    List<Product> findAvailableProducts();

    @Query("SELECT p FROM Product p WHERE p.vendorId = :vendorId AND p.price BETWEEN :minPrice AND :maxPrice")
    List<Product> findByVendorIdAndPriceRange(@Param("vendorId") Long vendorId, @Param("minPrice") Double minPrice, @Param("maxPrice") Double maxPrice);
}
