package com.marketgrid.product.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketgrid.product.config.JwtUtil;
import com.marketgrid.product.entity.Product;
import com.marketgrid.product.service.ProductService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.client.RestClient;

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class ProductControllerTest {

    private MockMvc mockMvc;

    @Mock
    private ProductService productService;

    @Mock
    private JwtUtil jwtUtil;

    @Mock
    private RestClient.Builder restClientBuilder;

    @Mock
    private RestClient restClient;

    private ProductController productController;
    private ObjectMapper objectMapper;
    private Product sampleProduct;

    @BeforeEach
    void setUp() {
        when(restClientBuilder.baseUrl(anyString())).thenReturn(restClientBuilder);
        when(restClientBuilder.build()).thenReturn(restClient);

        productController = new ProductController(productService, jwtUtil, restClientBuilder);
        mockMvc = MockMvcBuilders.standaloneSetup(productController).build();
        objectMapper = new ObjectMapper();

        sampleProduct = new Product();
        sampleProduct.setId(1L);
        sampleProduct.setName("Apple iPhone 17");
        sampleProduct.setCategory("Electronics");
        sampleProduct.setPrice(1199.00);
        sampleProduct.setQuantity(45);
        sampleProduct.setImageUrl("/images/products/iphone-17.jpg");
        sampleProduct.setVendorId(1L);
    }

    @Test
    @DisplayName("GET /products - Retrieves full product list")
    void getAllProducts_Success() throws Exception {
        when(productService.getAllProducts()).thenReturn(List.of(sampleProduct));

        mockMvc.perform(get("/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Apple iPhone 17"))
                .andExpect(jsonPath("$.data[0].imageUrl").value("/images/products/iphone-17.jpg"));
    }

    @Test
    @DisplayName("GET /products?search=iPhone - Searches catalog by keyword")
    void searchProducts_Success() throws Exception {
        when(productService.searchProducts("iPhone")).thenReturn(List.of(sampleProduct));

        mockMvc.perform(get("/products").param("search", "iPhone"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Apple iPhone 17"));
    }

    @Test
    @DisplayName("GET /products?category=Electronics - Filters catalog by category")
    void filterByCategory_Success() throws Exception {
        when(productService.getProductsByCategory("Electronics")).thenReturn(List.of(sampleProduct));

        mockMvc.perform(get("/products").param("category", "Electronics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].category").value("Electronics"));
    }

    @Test
    @DisplayName("GET /products/{id} - Retrieves product details by ID")
    void getProductById_Success() throws Exception {
        when(productService.getProductById(1L)).thenReturn(sampleProduct);

        mockMvc.perform(get("/products/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.price").value(1199.0));
    }

    @Test
    @DisplayName("POST /products - Admin can create a new product")
    void createProduct_AdminSuccess() throws Exception {
        when(jwtUtil.getRoleFromToken("adminToken")).thenReturn("ADMIN");
        when(productService.createProduct(any(Product.class))).thenReturn(sampleProduct);

        mockMvc.perform(post("/products")
                        .header("Authorization", "Bearer adminToken")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleProduct)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Product created successfully"))
                .andExpect(jsonPath("$.data.imageUrl").value("/images/products/iphone-17.jpg"));
    }

    @Test
    @DisplayName("PUT /products/{id} - Admin can update product details")
    void updateProduct_AdminSuccess() throws Exception {
        when(jwtUtil.getRoleFromToken("adminToken")).thenReturn("ADMIN");
        when(productService.updateProduct(eq(1L), any(Product.class))).thenReturn(sampleProduct);

        mockMvc.perform(put("/products/1")
                        .header("Authorization", "Bearer adminToken")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleProduct)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Product updated successfully"));
    }
}
