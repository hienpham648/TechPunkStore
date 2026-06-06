package iuh.fit.order.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminDashboardStats {
    private long totalOrders;
    private long pendingOrders;
    private long preparingOrders;
    private long shippingOrders;
    private long deliveredOrders;
    private long cancelledOrders;
    private long totalSoldItems;
    private double revenue;
    private double totalOrderValue;
    private double averageOrderValue;
    private List<TopProduct> topProducts;
    private List<LatestOrder> latestOrders;
    private List<StatusSummary> statusSummary;
    private List<DailyRevenue> dailyRevenue;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TopProduct {
        private Long productId;
        private String name;
        private String imageUrl;
        private long quantitySold;
        private double revenue;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class LatestOrder {
        private Long id;
        private String username;
        private String status;
        private double totalAmount;
        private int itemCount;
        private LocalDateTime createdAt;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StatusSummary {
        private String status;
        private long count;
        private double totalAmount;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DailyRevenue {
        private LocalDate date;
        private long orderCount;
        private double revenue;
    }
}
