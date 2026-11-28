package com.marketgrid.order.service;

import com.marketgrid.order.entity.Order;
import com.marketgrid.order.entity.OrderItem;
import com.marketgrid.order.repository.OrderRepository;
import com.marketgrid.order.intelligence.service.TrustLedgerService;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final RestClient restClient;
    private final TrustLedgerService trustLedgerService;

    public OrderService(OrderRepository orderRepository, RestClient.Builder restClientBuilder, TrustLedgerService trustLedgerService) {
        this.orderRepository = orderRepository;
        this.restClient = restClientBuilder.baseUrl("http://marketgrid-product").build();
        this.trustLedgerService = trustLedgerService;
    }

    @CircuitBreaker(name = "productService", fallbackMethod = "productServiceFallback")
    @Transactional
    @SuppressWarnings("unchecked")
    public Order createOrder(Order orderRequest) {
        if (orderRequest.getQuantity() == null || orderRequest.getQuantity() <= 0) {
            throw new RuntimeException("Quantity must be greater than 0");
        }

        // 1. Fetch Product
        Map<String, Object> product = null;
        try {
            Map<String, Object> body = restClient.get()
                    .uri("/products/{id}", orderRequest.getProductId())
                    .retrieve()
                    .body(Map.class);
            if (body != null && body.containsKey("data") && body.get("data") instanceof Map) {
                product = (Map<String, Object>) body.get("data");
            } else {
                product = body;
            }
        } catch (HttpClientErrorException.NotFound | HttpClientErrorException.BadRequest e) {
            throw new RuntimeException("Product with id " + orderRequest.getProductId() + " not found");
        }

        if (product == null || !product.containsKey("price")) {
            throw new RuntimeException("Product with id " + orderRequest.getProductId() + " not found");
        }

        // 2. Check stock
        Integer availableStock = (Integer) product.get("quantity");
        if (availableStock == null || orderRequest.getQuantity() > availableStock) {
            throw new RuntimeException("Insufficient stock");
        }

        // 3. Reduce stock
        Map<String, Integer> stockRequest = new HashMap<>();
        stockRequest.put("quantity", orderRequest.getQuantity());

        try {
            restClient.put()
                    .uri("/products/{id}/stock", orderRequest.getProductId())
                    .header("X-Internal-Service", "order-service")
                    .body(stockRequest)
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException e) {
            throw new RuntimeException("Failed to reduce stock");
        }

        // 4. Save Order and relational OrderItem
        Order order = new Order();
        order.setUserId(orderRequest.getUserId());
        order.setProductId(orderRequest.getProductId());
        String prodName = (String) product.get("name");
        order.setProductName(prodName);
        
        Double price = Double.valueOf(product.get("price").toString());
        order.setPrice(price);
        order.setQuantity(orderRequest.getQuantity());
        order.setTotalPrice(price * orderRequest.getQuantity());
        order.setStatus("PLACED");

        // Add child entity with relationship
        OrderItem item = new OrderItem(orderRequest.getProductId(), prodName, orderRequest.getQuantity(), price);
        order.addItem(item);

        Order saved = orderRepository.save(order);

        // Record in Trust Ledger
        try {
            trustLedgerService.appendEvent(
                    "ORDER_PLACED",
                    "user-" + saved.getUserId() + "@marketgrid.internal",
                    "USER",
                    "Order",
                    String.valueOf(saved.getId()),
                    "CORR-ORD-" + saved.getId(),
                    Map.of("orderId", saved.getId(), "productId", saved.getProductId(), "productName", prodName,
                            "quantity", saved.getQuantity(), "totalPrice", saved.getTotalPrice(), "status", saved.getStatus())
            );
        } catch (Exception ignored) {}

        return saved;
    }

    public Order productServiceFallback(Order orderRequest, Throwable t) {
        if (t instanceof RuntimeException && (t.getMessage().contains("must be greater than 0") 
                || t.getMessage().contains("not found") 
                || t.getMessage().contains("Insufficient stock") 
                || t.getMessage().contains("Failed to reduce stock"))) {
            throw (RuntimeException) t;
        }
        throw new RuntimeException("Product Service is currently unavailable");
    }

    @Transactional(readOnly = true)
    public Order getOrderById(Long id) {
        return orderRepository.findById(id).orElseThrow(() -> new RuntimeException("Order not found"));
    }

    @Transactional(readOnly = true)
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<Order> getOrdersByUserIdAndStatus(Long userId, String status) {
        return orderRepository.findByUserIdAndStatus(userId, status);
    }

    @Transactional
    public Order updateOrderStatus(Long id, String status) {
        Order order = getOrderById(id);
        String oldStatus = order.getStatus();
        order.setStatus(status.toUpperCase());
        Order updated = orderRepository.save(order);

        try {
            trustLedgerService.appendEvent(
                    "ORDER_STATUS_CHANGED",
                    "admin@marketgrid.com",
                    "ADMIN",
                    "Order",
                    String.valueOf(updated.getId()),
                    "CORR-ORD-" + updated.getId(),
                    Map.of("orderId", updated.getId(), "previousStatus", oldStatus, "newStatus", updated.getStatus())
            );
        } catch (Exception ignored) {}

        return updated;
    }

    @Transactional
    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new RuntimeException("Order not found");
        }
        orderRepository.deleteById(id);
    }
}
