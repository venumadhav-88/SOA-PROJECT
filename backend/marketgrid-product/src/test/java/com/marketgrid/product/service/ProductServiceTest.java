package com.marketgrid.product.service;

import com.marketgrid.product.entity.Product;
import com.marketgrid.product.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    private Product sampleProduct;

    @BeforeEach
    void setUp() {
        sampleProduct = new Product();
        sampleProduct.setId(101L);
        sampleProduct.setName("Wireless Noise-Cancelling Headphones");
        sampleProduct.setPrice(199.99);
        sampleProduct.setQuantity(50);
        sampleProduct.setCategory("Electronics");
        sampleProduct.setVendorId(10L);
    }

    @Test
    @DisplayName("Should successfully save a new product")
    void createProduct_Success() {
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Product saved = productService.createProduct(sampleProduct);

        assertThat(saved).isNotNull();
        assertThat(saved.getName()).isEqualTo("Wireless Noise-Cancelling Headphones");
        assertThat(saved.getPrice()).isEqualTo(199.99);
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    @DisplayName("Should reduce stock correctly when available quantity is sufficient")
    void reduceStock_Success() {
        when(productRepository.findById(101L)).thenReturn(Optional.of(sampleProduct));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Product updated = productService.reduceStock(101L, 5);

        assertThat(updated.getQuantity()).isEqualTo(45);
        verify(productRepository, times(1)).save(sampleProduct);
    }

    @Test
    @DisplayName("Should throw exception when requested reduction exceeds stock (Negative Test)")
    void reduceStock_InsufficientStock_ThrowsException() {
        when(productRepository.findById(101L)).thenReturn(Optional.of(sampleProduct));

        assertThatThrownBy(() -> productService.reduceStock(101L, 100))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Not enough stock available");

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("Should throw exception when product is not found (Negative Test)")
    void getProductById_NotFound_ThrowsException() {
        when(productRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productService.getProductById(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Product not found");
    }
}
