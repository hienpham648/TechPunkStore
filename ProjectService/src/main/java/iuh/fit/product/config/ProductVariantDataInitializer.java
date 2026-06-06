package iuh.fit.product.config;

import iuh.fit.product.entity.Category;
import iuh.fit.product.entity.Product;
import iuh.fit.product.entity.ProductVariant;
import iuh.fit.product.repository.ProductRepository;
import iuh.fit.product.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
@Order(2)
@RequiredArgsConstructor
public class ProductVariantDataInitializer implements CommandLineRunner {
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CacheManager cacheManager;

    @Override
    public void run(String... args) {
        clearProductCaches();
        boolean changed = false;

        for (Product product : productRepository.findAll()) {
            if (productVariantRepository.existsByProductId(product.getId())) {
                continue;
            }

            List<ProductVariant> variants = buildVariants(product);
            if (variants.isEmpty()) {
                continue;
            }

            variants.forEach(variant -> variant.setProduct(product));
            productVariantRepository.saveAll(variants);
            changed = true;
        }

        if (changed) {
            clearProductCaches();
        }
    }

    private List<ProductVariant> buildVariants(Product product) {
        if (isLaptop(product)) {
            return List.of(
                    variant("16GB / 512GB", "16G/512G", 0.0, product.getStock(), 1),
                    variant("32GB / 1TB", "32G/1T", 8000000.0, splitStock(product.getStock(), 2), 2)
            );
        }

        if (isPhone(product)) {
            return List.of(
                    variant("128GB", "128GB", 0.0, product.getStock(), 1),
                    variant("256GB", "256GB", 2500000.0, splitStock(product.getStock(), 2), 2),
                    variant("512GB", "512GB", 6000000.0, splitStock(product.getStock(), 3), 3)
            );
        }

        return new ArrayList<>();
    }

    private ProductVariant variant(String name, String value, Double priceDelta, Integer stock, Integer sortOrder) {
        ProductVariant variant = new ProductVariant();
        variant.setName(name);
        variant.setValue(value);
        variant.setPriceDelta(priceDelta);
        variant.setStock(stock);
        variant.setSortOrder(sortOrder);
        return variant;
    }

    private boolean isLaptop(Product product) {
        String name = normalize(product.getName());
        String categoryName = normalize(categoryName(product));
        Long categoryId = categoryId(product);

        return Long.valueOf(1L).equals(categoryId)
                || categoryName.contains("laptop")
                || name.contains("laptop")
                || name.contains("macbook")
                || name.contains("zenbook")
                || name.contains("rog zephyrus");
    }

    private boolean isPhone(Product product) {
        String name = normalize(product.getName());
        String categoryName = normalize(categoryName(product));
        Long categoryId = categoryId(product);

        if (name.contains("buds")
                || name.contains("airpods")
                || name.contains("tai nghe")
                || name.contains("headphone")
                || name.contains("headset")) {
            return false;
        }

        return Long.valueOf(2L).equals(categoryId)
                || categoryName.contains("dien thoai")
                || name.contains("iphone")
                || name.contains("phone")
                || name.contains("galaxy s")
                || name.contains("galaxy z")
                || name.contains("rog phone");
    }

    private String categoryName(Product product) {
        Category category = product.getCategory();
        return category == null ? "" : category.getName();
    }

    private Long categoryId(Product product) {
        Category category = product.getCategory();
        return category == null ? null : category.getId();
    }

    private Integer splitStock(Integer stock, int divisor) {
        if (stock == null) {
            return null;
        }
        return Math.max(0, stock / divisor);
    }

    private String normalize(String value) {
        if (value == null) {
            return "";
        }

        return Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT);
    }

    private void clearProductCaches() {
        for (String cacheName : cacheManager.getCacheNames()) {
            Cache cache = cacheManager.getCache(cacheName);
            if (cache != null) {
                cache.clear();
            }
        }
    }
}
