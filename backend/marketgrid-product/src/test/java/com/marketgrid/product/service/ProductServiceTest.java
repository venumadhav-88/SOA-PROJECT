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

import java.util.Arrays;
import java.util.List;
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
        sampleProduct.setDescription("Active noise cancelling with 30h battery life");
        sampleProduct.setPrice(199.99);
        sampleProduct.setQuantity(50);
        sampleProduct.setCategory("Electronics");
        sampleProduct.setImageUrl("/images/products/sony-wh1000xm5.png");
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
        assertThat(saved.getImageUrl()).isEqualTo("/images/products/sony-wh1000xm5.png");
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    @DisplayName("Should retrieve all products in catalog")
    void getAllProducts_ReturnsList() {
        Product p2 = new Product();
        p2.setId(102L);
        p2.setName("Smart Watch");

        when(productRepository.findAll()).thenReturn(Arrays.asList(sampleProduct, p2));

        List<Product> result = productService.getAllProducts();

        assertThat(result).hasSize(2);
        assertThat(result.get(0).getName()).isEqualTo("Wireless Noise-Cancelling Headphones");
    }

    @Test
    @DisplayName("Should search products by keyword ignoring case")
    void searchProducts_ReturnsMatchingItems() {
        when(productRepository.findByNameContainingIgnoreCase("headphones")).thenReturn(List.of(sampleProduct));

        List<Product> result = productService.searchProducts("headphones");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).contains("Headphones");
    }

    @Test
    @DisplayName("Should filter products by category")
    void getProductsByCategory_Success() {
        when(productRepository.findByCategoryIgnoreCase("Electronics")).thenReturn(List.of(sampleProduct));

        List<Product> result = productService.getProductsByCategory("Electronics");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getCategory()).isEqualTo("Electronics");
    }

    @Test
    @DisplayName("Should update product including newly added imageUrl")
    void updateProduct_WithImageUrl_Success() {
        when(productRepository.findById(101L)).thenReturn(Optional.of(sampleProduct));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Product updatePayload = new Product();
        updatePayload.setName("Updated Headphone Model");
        updatePayload.setDescription("Updated specifications");
        updatePayload.setCategory("Audio");
        updatePayload.setImageUrl("/images/products/updated-asset.jpg");
        updatePayload.setPrice(249.99);
        updatePayload.setQuantity(60);

        Product updated = productService.updateProduct(101L, updatePayload);

        assertThat(updated.getName()).isEqualTo("Updated Headphone Model");
        assertThat(updated.getImageUrl()).isEqualTo("/images/products/updated-asset.jpg");
        assertThat(updated.getPrice()).isEqualTo(249.99);
        assertThat(updated.getQuantity()).isEqualTo(60);
        verify(productRepository, times(1)).save(sampleProduct);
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

    @Test
    @DisplayName("Should delete product when ID exists")
    void deleteProduct_Success() {
        when(productRepository.existsById(101L)).thenReturn(true);
        doNothing().when(productRepository).deleteById(101L);

        productService.deleteProduct(101L);

        verify(productRepository, times(1)).deleteById(101L);
    }

    @Test
    @DisplayName("Should throw exception when deleting non-existent product (Negative Test)")
    void deleteProduct_NotFound_ThrowsException() {
        when(productRepository.existsById(999L)).thenReturn(false);

        assertThatThrownBy(() -> productService.deleteProduct(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Product not found");

        verify(productRepository, never()).deleteById(anyLong());
    }

    @Test
    @DisplayName("Should retrieve products associated with specific vendor ID")
    void getProductsByVendorId_Success() {
        when(productRepository.findByVendorId(10L)).thenReturn(List.of(sampleProduct));

        List<Product> products = productService.getProductsByVendorId(10L);

        assertThat(products).hasSize(1);
        assertThat(products.get(0).getVendorId()).isEqualTo(10L);
    }
}
