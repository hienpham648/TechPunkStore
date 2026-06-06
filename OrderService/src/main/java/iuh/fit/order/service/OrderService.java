package iuh.fit.order.service;

import iuh.fit.order.entity.Order;
import iuh.fit.order.entity.OrderItem;
import iuh.fit.order.dto.AdminDashboardStats;
import iuh.fit.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import iuh.fit.order.dto.StockUpdateEvent;
import iuh.fit.order.config.RabbitMQConfig;

import java.util.List;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {
    private final OrderRepository orderRepository;
    private final RabbitTemplate rabbitTemplate;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${payment-service.url:http://localhost:8080/api/v1/payments}")
    private String paymentServiceUrl;

    @Value("${product-service.url:http://localhost:8080/api/v1/products}")
    private String productServiceUrl;

    @Transactional
    public Order createOrder(Order order) {
        if (order.getItems() != null) {
            order.getItems().forEach(item -> {
                item.setOrder(order);
                try {
                    StockUpdateEvent event = new StockUpdateEvent(item.getProductId(), item.getQuantity());
                    rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE_NAME, RabbitMQConfig.ROUTING_KEY, event);
                    log.info("Published stock update event for product {}", item.getProductId());
                } catch (Exception e) {
                    log.warn("Failed to publish stock update event for product {}", item.getProductId(), e);
                }
            });
        }
        return orderRepository.save(order);
    }

    public List<Order> getMyOrders(String username) {
        if (username != null && !username.isEmpty()) {
            return orderRepository.findByUsername(username);
        }
        return orderRepository.findAll();
    }

    public AdminDashboardStats getAdminDashboardStats() {
        List<Order> orders = orderRepository.findAll();

        long totalOrders = orders.size();
        long pendingOrders = countByStatus(orders, "PENDING");
        long preparingOrders = countByStatus(orders, "PREPARING");
        long shippingOrders = countByStatus(orders, "SHIPPING");
        long deliveredOrders = countByStatus(orders, "DELIVERED");
        long cancelledOrders = countByStatus(orders, "CANCELLED");

        double revenue = orders.stream()
                .filter(order -> "DELIVERED".equals(order.getStatus()))
                .mapToDouble(order -> safeDouble(order.getTotalAmount()))
                .sum();

        double totalOrderValue = orders.stream()
                .mapToDouble(order -> safeDouble(order.getTotalAmount()))
                .sum();

        long totalSoldItems = orders.stream()
                .filter(order -> !"CANCELLED".equals(order.getStatus()))
                .flatMap(order -> safeItems(order).stream())
                .mapToLong(item -> safeInt(item.getQuantity()))
                .sum();

        double averageOrderValue = totalOrders == 0 ? 0 : totalOrderValue / totalOrders;

        Map<Long, AdminDashboardStats.TopProduct> productMap = new LinkedHashMap<>();
        orders.stream()
                .filter(order -> !"CANCELLED".equals(order.getStatus()))
                .flatMap(order -> safeItems(order).stream())
                .forEach(item -> {
                    Long productId = item.getProductId() == null ? -1L : item.getProductId();
                    AdminDashboardStats.TopProduct current = productMap.get(productId);
                    long quantity = safeInt(item.getQuantity());
                    double itemRevenue = safeDouble(item.getPrice()) * quantity;

                    if (current == null) {
                        productMap.put(productId, AdminDashboardStats.TopProduct.builder()
                                .productId(item.getProductId())
                                .name(item.getName())
                                .imageUrl(item.getImageUrl())
                                .quantitySold(quantity)
                                .revenue(itemRevenue)
                                .build());
                    } else {
                        current.setQuantitySold(current.getQuantitySold() + quantity);
                        current.setRevenue(current.getRevenue() + itemRevenue);
                    }
                });

        List<AdminDashboardStats.TopProduct> topProducts = productMap.values().stream()
                .sorted(Comparator.comparingLong(AdminDashboardStats.TopProduct::getQuantitySold).reversed())
                .limit(5)
                .collect(Collectors.toList());

        List<AdminDashboardStats.LatestOrder> latestOrders = orders.stream()
                .sorted(Comparator
                        .comparing(Order::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()))
                        .reversed()
                        .thenComparing(Order::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(6)
                .map(order -> AdminDashboardStats.LatestOrder.builder()
                        .id(order.getId())
                        .username(order.getUsername())
                        .status(order.getStatus())
                        .totalAmount(safeDouble(order.getTotalAmount()))
                        .itemCount(safeItems(order).stream().mapToInt(item -> safeInt(item.getQuantity())).sum())
                        .createdAt(order.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        List<AdminDashboardStats.StatusSummary> statusSummary = List.of("PENDING", "PREPARING", "SHIPPING", "DELIVERED", "CANCELLED").stream()
                .map(status -> AdminDashboardStats.StatusSummary.builder()
                        .status(status)
                        .count(countByStatus(orders, status))
                        .totalAmount(orders.stream()
                                .filter(order -> status.equals(order.getStatus()))
                                .mapToDouble(order -> safeDouble(order.getTotalAmount()))
                                .sum())
                        .build())
                .collect(Collectors.toList());

        LocalDate today = LocalDate.now();
        List<AdminDashboardStats.DailyRevenue> dailyRevenue = IntStream.rangeClosed(0, 6)
                .mapToObj(offset -> today.minusDays(6L - offset))
                .map(date -> {
                    List<Order> dailyOrders = orders.stream()
                            .filter(order -> order.getCreatedAt() != null && order.getCreatedAt().toLocalDate().equals(date))
                            .filter(order -> "DELIVERED".equals(order.getStatus()))
                            .collect(Collectors.toList());

                    return AdminDashboardStats.DailyRevenue.builder()
                            .date(date)
                            .orderCount(dailyOrders.size())
                            .revenue(dailyOrders.stream().mapToDouble(order -> safeDouble(order.getTotalAmount())).sum())
                            .build();
                })
                .collect(Collectors.toList());

        return AdminDashboardStats.builder()
                .totalOrders(totalOrders)
                .pendingOrders(pendingOrders)
                .preparingOrders(preparingOrders)
                .shippingOrders(shippingOrders)
                .deliveredOrders(deliveredOrders)
                .cancelledOrders(cancelledOrders)
                .totalSoldItems(totalSoldItems)
                .revenue(revenue)
                .totalOrderValue(totalOrderValue)
                .averageOrderValue(averageOrderValue)
                .topProducts(topProducts)
                .latestOrders(latestOrders)
                .statusSummary(statusSummary)
                .dailyRevenue(dailyRevenue)
                .build();
    }

    private long countByStatus(List<Order> orders, String status) {
        return orders.stream().filter(order -> status.equals(order.getStatus())).count();
    }

    private List<OrderItem> safeItems(Order order) {
        return order.getItems() == null ? List.of() : order.getItems();
    }

    private double safeDouble(Double value) {
        return value == null ? 0 : value;
    }

    private int safeInt(Integer value) {
        return value == null ? 0 : value;
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
        order.setStatus(status);
        
        if ("DELIVERED".equals(status)) {
            try {
                String updatePaymentUrl = paymentServiceUrl + "/" + orderId + "/status?status=SUCCESS";
                restTemplate.put(updatePaymentUrl, null);
                log.info("Payment for order {} updated to SUCCESS", orderId);
            } catch (Exception e) {
                log.warn("Failed to update payment status for order {}", orderId, e);
            }
        }
        
        return orderRepository.save(order);
    }
}
