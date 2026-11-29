package com.marketgrid.order.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marketgrid.order.config.JwtUtil;
import com.marketgrid.order.entity.Order;
import com.marketgrid.order.service.OrderService;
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
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
public class OrderControllerTest {

    private MockMvc mockMvc;

    @Mock
    private OrderService orderService;

    @Mock
    private JwtUtil jwtUtil;

    @Mock
    private RestClient.Builder restClientBuilder;

    @Mock
    private RestClient restClient;

    private OrderController orderController;
    private ObjectMapper objectMapper;
    private Order sampleOrder;

    @BeforeEach
    void setUp() {
        when(restClientBuilder.baseUrl(anyString())).thenReturn(restClientBuilder);
        when(restClientBuilder.build()).thenReturn(restClient);

        orderController = new OrderController(orderService, jwtUtil, restClientBuilder);
        mockMvc = MockMvcBuilders.standaloneSetup(orderController).build();
        objectMapper = new ObjectMapper();

        sampleOrder = new Order();
        sampleOrder.setId(100L);
        sampleOrder.setUserId(1L);
        sampleOrder.setProductId(1L);
        sampleOrder.setProductName("Apple iPhone 17");
        sampleOrder.setQuantity(1);
        sampleOrder.setPrice(1199.0);
        sampleOrder.setTotalPrice(1199.0);
        sampleOrder.setStatus("PLACED");
    }

    @Test
    @DisplayName("GET /orders - Admin can view all system orders")
    void getAllOrders_AdminSuccess() throws Exception {
        when(jwtUtil.getRoleFromToken("adminToken")).thenReturn("ADMIN");
        when(orderService.getAllOrders()).thenReturn(List.of(sampleOrder));

        mockMvc.perform(get("/orders")
                        .header("Authorization", "Bearer adminToken"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].productName").value("Apple iPhone 17"))
                .andExpect(jsonPath("$.data[0].totalPrice").value(1199.0));
    }

    @Test
    @DisplayName("POST /orders - Admin can place an order successfully")
    void createOrder_AdminSuccess() throws Exception {
        when(jwtUtil.getRoleFromToken("adminToken")).thenReturn("ADMIN");
        when(orderService.createOrder(any(Order.class))).thenReturn(sampleOrder);

        mockMvc.perform(post("/orders")
                        .header("Authorization", "Bearer adminToken")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleOrder)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Order placed successfully"))
                .andExpect(jsonPath("$.data.id").value(100));
    }

    @Test
    @DisplayName("GET /orders/{id} - Admin can inspect any order")
    void getOrder_AdminSuccess() throws Exception {
        when(jwtUtil.getRoleFromToken("adminToken")).thenReturn("ADMIN");
        when(orderService.getOrderById(100L)).thenReturn(sampleOrder);

        mockMvc.perform(get("/orders/100")
                        .header("Authorization", "Bearer adminToken"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("PLACED"));
    }

    @Test
    @DisplayName("PUT /orders/{id}/status - Updates status and triggers ledger event")
    void updateStatus_Success() throws Exception {
        when(jwtUtil.getRoleFromToken("adminToken")).thenReturn("ADMIN");
        sampleOrder.setStatus("SHIPPED");
        when(orderService.updateOrderStatus(100L, "SHIPPED")).thenReturn(sampleOrder);

        mockMvc.perform(put("/orders/100/status")
                        .header("Authorization", "Bearer adminToken")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "SHIPPED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("SHIPPED"));
    }
}
