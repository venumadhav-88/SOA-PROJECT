package com.marketgrid.order.service;

import com.marketgrid.order.entity.Order;
import com.marketgrid.order.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestClient;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private RestClient restClient;

    @Mock
    private RestClient.Builder restClientBuilder;

    @Mock
    private com.marketgrid.order.intelligence.service.TrustLedgerService trustLedgerService;

    private OrderService orderService;

    private Order sampleOrder;

    @BeforeEach
    void setUp() {
        when(restClientBuilder.baseUrl(anyString())).thenReturn(restClientBuilder);
        when(restClientBuilder.build()).thenReturn(restClient);

        orderService = new OrderService(orderRepository, restClientBuilder, trustLedgerService);

        sampleOrder = new Order();
        sampleOrder.setId(501L);
        sampleOrder.setUserId(1L);
        sampleOrder.setProductId(101L);
        sampleOrder.setQuantity(2);
        sampleOrder.setPrice(100.0);
        sampleOrder.setTotalPrice(200.0);
        sampleOrder.setStatus("PLACED");
    }

    @Test
    @DisplayName("Should retrieve order by ID successfully")
    void getOrderById_Success() {
        when(orderRepository.findById(501L)).thenReturn(Optional.of(sampleOrder));

        Order result = orderService.getOrderById(501L);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(501L);
        assertThat(result.getStatus()).isEqualTo("PLACED");
    }

    @Test
    @DisplayName("Should throw exception when order is not found (Negative Test)")
    void getOrderById_NotFound_ThrowsException() {
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.getOrderById(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Order not found");
    }

    @Test
    @DisplayName("Should validate quantity greater than 0 before placing order (Negative Test)")
    void createOrder_InvalidQuantity_ThrowsException() {
        Order invalidOrder = new Order();
        invalidOrder.setProductId(101L);
        invalidOrder.setQuantity(0);

        assertThatThrownBy(() -> orderService.createOrder(invalidOrder))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Quantity must be greater than 0");
    }

    @Test
    @DisplayName("Should handle circuit breaker fallback gracefully when product service fails")
    void productServiceFallback_HandlesFailure() {
        Throwable networkError = new RuntimeException("Connection refused");

        assertThatThrownBy(() -> orderService.productServiceFallback(sampleOrder, networkError))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Product Service is currently unavailable");
    }
}
