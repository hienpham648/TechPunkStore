package iuh.fit.product.config;

import iuh.fit.product.entity.Category;
import iuh.fit.product.entity.Product;
import iuh.fit.product.repository.CategoryRepository;
import iuh.fit.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Component
@Order(1)
@RequiredArgsConstructor
public class ExpandedProductDataInitializer implements CommandLineRunner {
    private static final int TARGET_PRODUCT_COUNT = 267;
    private static final int MIN_OTHER_CATEGORY_COUNT = 50;

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CacheManager cacheManager;

    @Override
    public void run(String... args) {
        Map<Long, Category> categories = ensureCategories();
        List<Product> allProducts = productRepository.findAll();
        long otherCategoryCount = countCategory(allProducts, 6L);
        boolean hasOldGeneratedData = allProducts.stream().anyMatch(this::isOldGeneratedProduct);

        if (hasOldGeneratedData || (allProducts.size() >= TARGET_PRODUCT_COUNT && otherCategoryCount < MIN_OTHER_CATEGORY_COUNT)) {
            List<Product> generatedProducts = allProducts.stream()
                    .filter(this::isGeneratedProduct)
                    .toList();
            productRepository.deleteAll(generatedProducts);
            allProducts = productRepository.findAll();
        }

        if (allProducts.size() < TARGET_PRODUCT_COUNT) {
            Set<String> existingNames = allProducts.stream()
                    .map(product -> normalize(product.getName()))
                    .collect(Collectors.toSet());

            List<Product> generatedProducts = buildGeneratedProducts(
                    categories,
                    existingNames,
                    TARGET_PRODUCT_COUNT - allProducts.size()
            );
            productRepository.saveAll(generatedProducts);
        }

        clearProductCaches();
    }

    private Map<Long, Category> ensureCategories() {
        Category laptop = ensureCategory(1L, "Laptop", "May tinh xach tay van phong, gaming va do hoa.");
        Category phone = ensureCategory(2L, "Điện thoại", "Điện thoại thông minh và gaming phone.");
        Category keyboard = ensureCategory(3L, "Bàn phím", "Bàn phím cơ, bàn phím gaming và bàn phím văn phòng.");
        Category mouse = ensureCategory(4L, "Chuột", "Chuột gaming, chuột không dây và chuột ergonomic.");
        Category headset = ensureCategory(5L, "Tai nghe", "Tai nghe, earbuds và headset gaming.");
        Category other = ensureCategory(6L, "Khác", "Máy chơi game, tay cầm, micro, webcam, màn hình, loa và phụ kiện công nghệ khác.");

        Category oldAccessory = categoryRepository.findByName("Phụ kiện");
        if (oldAccessory != null && !oldAccessory.getId().equals(other.getId())) {
            oldAccessory.setName("Khác");
            oldAccessory.setDescription(other.getDescription());
            other = categoryRepository.save(oldAccessory);
        }

        return Map.of(1L, laptop, 2L, phone, 3L, keyboard, 4L, mouse, 5L, headset, 6L, other);
    }

    private Category ensureCategory(Long id, String name, String description) {
        Category category = categoryRepository.findById(id).orElseGet(Category::new);
        category.setId(id);
        category.setName(name);
        category.setDescription(description);
        return categoryRepository.save(category);
    }

    private List<Product> buildGeneratedProducts(Map<Long, Category> categories, Set<String> existingNames, long amountNeeded) {
        List<ProductTemplate> templates = productTemplates();
        List<Product> products = new ArrayList<>();
        int seed = 0;

        while (products.size() < amountNeeded) {
            ProductTemplate template = templates.get(seed % templates.size());
            int brandIndex = (seed / templates.size()) % template.brands().size();
            int modelIndex = (seed / (templates.size() * template.brands().size())) % template.models().size();
            int round = 1 + seed / (templates.size() * template.brands().size() * template.models().size());

            String brand = template.brands().get(brandIndex);
            String model = template.models().get(modelIndex);
            String name = buildName(brand, model, round);

            if (existingNames.add(normalize(name))) {
                products.add(createProduct(template, categories.get(template.categoryId()), brand, name, seed + 1));
            }
            seed++;
        }

        return products;
    }

    private List<ProductTemplate> productTemplates() {
        return List.of(
                template(1L, List.of("Apple", "ASUS", "Dell", "HP", "Lenovo", "MSI", "Acer", "Gigabyte"),
                        List.of("Nova 14 Pro", "Blade 16 Studio", "Creator 15 OLED", "AirFlex 13", "Gaming 16 RTX", "UltraBook 14", "Workstation 15", "Slim 5 Pro"),
                        18990000, 69990000, "Laptop demo TechPunk v2, man hinh dep, hieu nang manh, phu hop hoc tap, lap trinh, thiet ke va giai tri.",
                        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=900"),
                template(2L, List.of("Apple", "Samsung", "Xiaomi", "OPPO", "Vivo", "ASUS", "Google", "OnePlus"),
                        List.of("Edge X 5G", "Pro Max 256GB", "Ultra 512GB", "Neo 5G", "Fold Edition", "Gaming Edition", "Plus 256GB", "Lite 128GB"),
                        6990000, 34990000, "Smartphone demo TechPunk v2, cau hinh tot, camera sac net, pin ben va trai nghiem muot.",
                        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=900"),
                template(3L, List.of("Razer", "Logitech", "ASUS", "Akko", "Keychron", "Corsair", "DareU", "SteelSeries"),
                        List.of("Mech Pro TKL", "RGB 75 Wireless", "Gasket 98", "Low Profile 84", "Rapid Trigger Mini", "Silent Office", "HotSwap V2", "Creator Keys"),
                        790000, 6990000, "Ban phim demo TechPunk v2, go chac tay, switch muot, led dep va do tre thap.",
                        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=900"),
                template(4L, List.of("Razer", "Logitech", "ASUS", "SteelSeries", "Corsair", "Pulsar", "DareU", "Glorious"),
                        List.of("Aim Pro Wireless", "UltraLight 63G", "Ergo Max", "FPS Sensor 36K", "Silent Office", "RGB Elite", "Pro Mini", "HyperSpeed V2"),
                        390000, 4490000, "Chuot demo TechPunk v2, cam bien chinh xac, trong luong nhe, bam tot cho lam viec va gaming.",
                        "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=900"),
                template(5L, List.of("Sony", "Razer", "Logitech", "Apple", "Samsung", "JBL", "HyperX", "SteelSeries"),
                        List.of("ANC Pro", "Studio Wireless", "Gaming 7.1", "True Wireless X", "Bass Boost", "Cloud Voice", "HiFi Max", "Sport Buds"),
                        590000, 8990000, "Tai nghe demo TechPunk v2, am thanh ro, micro on dinh, deo thoai mai va pin ben.",
                        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=900"),
                template(6L, List.of("Sony", "Microsoft", "Nintendo", "Valve", "ASUS", "Lenovo"),
                        List.of("Console 4K Pro", "Handheld OLED", "Cloud Gaming Box", "Portable Station", "Arcade Dock", "Slim Digital"),
                        6990000, 18990000, "May choi game demo TechPunk v2, hieu nang cao, kho game phong phu va trai nghiem giai tri muot.",
                        "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=900"),
                template(6L, List.of("Sony", "Microsoft", "8BitDo", "Gamesir", "Razer", "Logitech"),
                        List.of("Controller Pro", "Wireless Pad", "Hall Effect Gamepad", "Elite Trigger", "Mobile Grip", "Arcade Stick"),
                        590000, 4990000, "Tay cam demo TechPunk v2, phan hoi tot, nut bam nay va ket noi on dinh.",
                        "https://images.unsplash.com/photo-1605901309584-818e25960a8f?q=80&w=900"),
                template(6L, List.of("HyperX", "Razer", "Elgato", "Blue", "Fifine", "Maono"),
                        List.of("Studio USB", "Podcast Pro", "Streaming Mic", "Condenser RGB", "Dynamic Voice", "Mini Broadcast"),
                        790000, 4990000, "Micro demo TechPunk v2, thu am ro, loc tap am tot, hop livestream, hoc online va podcast.",
                        "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=900"),
                template(6L, List.of("Logitech", "Razer", "Elgato", "AverMedia", "ASUS", "Microsoft"),
                        List.of("Webcam 2K", "Webcam 4K Pro", "Stream Cam", "Face Tracking", "Conference Cam", "Low Light Cam"),
                        690000, 5290000, "Webcam demo TechPunk v2, hinh anh net, lay sang tot, hop hop truc tuyen va streaming.",
                        "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?q=80&w=900"),
                template(6L, List.of("Samsung", "LG", "Dell", "ASUS", "AOC", "MSI"),
                        List.of("Monitor 27 2K", "Monitor 32 4K", "Gaming 165Hz", "Creator IPS", "UltraWide 34", "OLED 240Hz"),
                        2990000, 24990000, "Man hinh demo TechPunk v2, mau dep, tan so quet cao, phu hop gaming, thiet ke va lam viec.",
                        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=900"),
                template(6L, List.of("JBL", "Sony", "Marshall", "Razer", "Logitech", "Edifier"),
                        List.of("Speaker Mini", "Soundbar Pro", "Bluetooth Bass", "Studio Monitor", "Party Box", "Desktop Audio"),
                        690000, 7990000, "Loa demo TechPunk v2, am thanh day, bass chac, thiet ke gon va ket noi linh hoat.",
                        "https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=900")
        );
    }

    private ProductTemplate template(Long categoryId, List<String> brands, List<String> models, int minPrice, int maxPrice, String description, String imageUrl) {
        return new ProductTemplate(categoryId, brands, models, minPrice, maxPrice, description, imageUrl);
    }

    private String buildName(String brand, String model, int round) {
        String suffix = round == 1 ? "" : " Gen " + round;
        return brand + " " + model + suffix;
    }

    private Product createProduct(ProductTemplate template, Category category, String brand, String name, int seed) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(template.description());
        product.setPrice(generatePrice(template.minPrice(), template.maxPrice(), seed));
        product.setStock(12 + (seed * 7) % 96);
        product.setSoldQuantity(18 + (seed * 13) % 540);
        product.setSoldCount(product.getSoldQuantity());
        product.setImageUrl(template.imageUrl());
        product.setSport(brand);
        product.setCategory(category);
        return product;
    }

    private double generatePrice(int minPrice, int maxPrice, int seed) {
        int steps = Math.max(1, (maxPrice - minPrice) / 500000);
        return minPrice + ((seed * 7) % steps) * 500000.0;
    }

    private long countCategory(List<Product> products, Long categoryId) {
        return products.stream()
                .filter(product -> product.getCategory() != null && categoryId.equals(product.getCategory().getId()))
                .count();
    }

    private boolean isGeneratedProduct(Product product) {
        return isOldGeneratedProduct(product) || isCurrentGeneratedProduct(product);
    }

    private boolean isCurrentGeneratedProduct(Product product) {
        String description = product.getDescription();
        return description != null && description.contains("demo TechPunk v2");
    }

    private boolean isOldGeneratedProduct(Product product) {
        String description = product.getDescription();
        if (description == null) {
            return false;
        }

        return Set.of(
                "Laptop man hinh dep, hieu nang manh, phu hop hoc tap, lap trinh, thiet ke va giai tri.",
                "Smartphone cau hinh tot, camera sac net, pin ben va trai nghiem muot.",
                "Ban phim co go chac tay, switch muot, led dep va do tre thap.",
                "Chuot cam bien chinh xac, trong luong nhe, bam tot cho lam viec va gaming.",
                "Tai nghe am thanh ro, micro on dinh, deo thoai mai va pin ben.",
                "May choi game hieu nang cao, kho game phong phu va trai nghiem giai tri muot.",
                "Tay cam choi game phan hoi tot, nut bam nay va ket noi on dinh.",
                "Micro thu am ro, loc tap am tot, hop livestream, hoc online va podcast.",
                "Webcam hinh anh net, lay sang tot, hop hop truc tuyen va streaming.",
                "Man hinh mau dep, tan so quet cao, phu hop gaming, thiet ke va lam viec.",
                "Loa am thanh day, bass chac, thiet ke gon va ket noi linh hoat."
        ).contains(description);
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }

    private void clearProductCaches() {
        for (String cacheName : cacheManager.getCacheNames()) {
            Cache cache = cacheManager.getCache(cacheName);
            if (cache != null) {
                cache.clear();
            }
        }
    }

    private record ProductTemplate(
            Long categoryId,
            List<String> brands,
            List<String> models,
            int minPrice,
            int maxPrice,
            String description,
            String imageUrl
    ) {
    }
}
