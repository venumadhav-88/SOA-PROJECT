package com.marketgrid.order.service;

import com.marketgrid.order.entity.Order;
import com.marketgrid.order.intelligence.service.TrustLedgerService;
import com.marketgrid.order.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestClient;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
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
    private TrustLedgerService trustLedgerService;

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
        sampleOrder.setProductName("Apple iPhone 17");
        sampleOrder.setQuantity(2);
        sampleOrder.setPrice(1199.0);
        sampleOrder.setTotalPrice(2398.0);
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
        assertThat(result.getTotalPrice()).isEqualTo(2398.0);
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

    @Test
    @DisplayName("Should retrieve all orders in system for admin dashboard")
    void getAllOrders_ReturnsList() {
        Order o2 = new Order();
        o2.setId(502L);
        o2.setStatus("CONFIRMED");

        when(orderRepository.findAll()).thenReturn(Arrays.asList(sampleOrder, o2));

        List<Order> list = orderService.getAllOrders();

        assertThat(list).hasSize(2);
        assertThat(list.get(0).getId()).isEqualTo(501L);
    }

    @Test
    @DisplayName("Should retrieve customer orders sorted by creation date descending")
    void getOrdersByUserId_Success() {
        when(orderRepository.findByUserIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(sampleOrder));

        List<Order> orders = orderService.getOrdersByUserId(1L);

        assertThat(orders).hasSize(1);
        assertThat(orders.get(0).getUserId()).isEqualTo(1L);
    }

    @Test
    @DisplayName("Should filter customer orders by user ID and order status")
    void getOrdersByUserIdAndStatus_Success() {
        when(orderRepository.findByUserIdAndStatus(1L, "PLACED")).thenReturn(List.of(sampleOrder));

        List<Order> orders = orderService.getOrdersByUserIdAndStatus(1L, "PLACED");

        assertThat(orders).hasSize(1);
        assertThat(orders.get(0).getStatus()).isEqualTo("PLACED");
    }

    @Test
    @DisplayName("Should update order status and record transition in Trust Ledger")
    void updateOrderStatus_Success() {
        when(orderRepository.findById(501L)).thenReturn(Optional.of(sampleOrder));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order updated = orderService.updateOrderStatus(501L, "DELIVERED");

        assertThat(updated.getStatus()).isEqualTo("DELIVERED");
        verify(trustLedgerService, times(1)).appendEvent(
                eq("ORDER_STATUS_CHANGED"),
                anyString(),
                eq("ADMIN"),
                eq("Order"),
                eq("501"),
                anyString(),
                anyMap()
        );
    }

    @Test
    @DisplayName("Should delete order when ID exists")
    void deleteOrder_Success() {
        when(orderRepository.existsById(501L)).thenReturn(true);
        doNothing().when(orderRepository).deleteById(501L);

        orderService.deleteOrder(501L);

        verify(orderRepository, times(1)).deleteById(501L);
    }

    @Test
    @DisplayName("Should throw exception when deleting non-existent order (Negative Test)")
    void deleteOrder_NotFound_ThrowsException() {
        when(orderRepository.existsById(999L)).thenReturn(false);

        assertThatThrownBy(() -> orderService.deleteOrder(999L))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Order not found");

        verify(orderRepository, never()).deleteById(anyLong());
    }
}
