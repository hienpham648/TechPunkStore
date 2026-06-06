-- ==========================================================
-- SCRIPT XOÁ VÀ TẠO LẠI TOÀN BỘ DATABASE TỪ ĐẦU (FULL RESET)
-- ==========================================================

-- ==========================================================
-- 1. DATABASE CHO AUTH SERVICE (Port 8081)
-- ==========================================================
-- Product data note:
-- This SQL file inserts the curated base product set. When ProjectService starts,
-- ExpandedProductDataInitializer automatically expands product_db.products to 267 products.
-- Verify after starting ProjectService:
--   USE product_db;
--   SELECT COUNT(*) AS total_products FROM products;

DROP DATABASE IF EXISTS auth_db;
CREATE DATABASE auth_db;
USE auth_db;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    role VARCHAR(50) DEFAULT 'ROLE_USER'
);

-- Tài khoản test mặc định (password: 123456)
INSERT INTO users (id, username, password, email, role) VALUES 
(1, 'admin', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.7uHowLi', 'admin@techpunkstore.com', 'ROLE_ADMIN'),
(2, 'user1', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.7uHowLi', 'user1@gmail.com', 'ROLE_USER');


-- ==========================================================
-- 2. DATABASE CHO PRODUCT SERVICE (Port 8082)
-- ==========================================================
DROP DATABASE IF EXISTS product_db;
CREATE DATABASE product_db;
USE product_db;

CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT
);

CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DOUBLE NOT NULL,
    stock INT DEFAULT 0,
    image_url VARCHAR(1000),
    sport VARCHAR(255),
    category_id BIGINT,
    sold_quantity INT DEFAULT 0,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255),
    content TEXT,
    rating INT,
    created_at DATETIME,
    product_id BIGINT,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Insert categories
INSERT INTO categories (id, name, description) VALUES 
(1, 'Laptop', 'Các dòng máy tính xách tay cao cấp, chuyên game và văn phòng'),
(2, 'Điện thoại', 'Điện thoại thông minh flagship từ các thương hiệu hàng đầu'),
(3, 'Bàn phím', 'Bàn phím cơ gaming và văn phòng chuyên nghiệp'),
(4, 'Chuột', 'Chuột gaming độ nhạy cao và chuột ergonomic siêu êm'),
(5, 'Tai nghe', 'Tai nghe chụp tai, tai nghe true wireless chống ồn đỉnh cao'),
(6, 'Khác', 'Máy chơi game, tay cầm, micro, webcam, màn hình, loa và phụ kiện công nghệ khác');

-- Insert san pham voi anh THAT 100% va thong so sold_quantity, stock, brand (sport)
INSERT INTO products (name, description, price, stock, image_url, sport, category_id, sold_quantity) VALUES
-- APPLE
('MacBook Pro 14 M3 Max', 'Chip M3 Max siêu mạnh mẽ, 36GB RAM, 1TB SSD cho thiết kế đồ họa chuyên nghiệp và lập trình.', 79990000, 15, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600', 'Apple', 1, 45),
('MacBook Air 13 M3', 'Mỏng nhẹ tinh tế, thời lượng pin lên đến 18 tiếng, hiệu năng cực đỉnh từ chip M3.', 27990000, 30, 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=600', 'Apple', 1, 120),
('iPhone 15 Pro Max 256GB', 'Khung viền Titan siêu nhẹ bền bỉ, camera zoom quang học 5x, cổng USB-C tốc độ cao.', 29490000, 50, 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=600', 'Apple', 2, 250),
('AirPods Pro Gen 2 USB-C', 'Tai nghe không dây true wireless chống ồn chủ động ANC tốt nhất thế giới hiện tại.', 5690000, 100, 'https://images.unsplash.com/photo-1588449668365-d15e397f6787?q=80&w=600', 'Apple', 5, 520),
('Apple Watch Ultra 2 GPS', 'Đồng hồ thông minh dã ngoại chuyên nghiệp, vỏ Titan bền bỉ, màn hình siêu sáng 3000 nits.', 20990000, 20, 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?q=80&w=600', 'Apple', 6, 88),

-- SAMSUNG
('Galaxy S24 Ultra 256GB', 'Trợ lý quyền năng Galaxy AI, khung viền Titanium, camera mắt thần bóng đêm 200MP kèm bút S-Pen.', 28990000, 45, 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600', 'Samsung', 2, 190),
('Galaxy Z Fold5 512GB', 'Màn hình gập đỉnh cao mở rộng 7.6 inch cực kỳ mượt mà, đa nhiệm tối tân cùng thiết kế thời thượng.', 34990000, 15, 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=600', 'Samsung', 2, 40),
('Galaxy Buds2 Pro', 'Tai nghe true wireless âm thanh vòm hi-fi 24bit sống động, chống ồn chủ động thông minh.', 3290000, 80, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600', 'Samsung', 5, 230),
('Màn hình Samsung Odyssey G9', 'Siêu màn hình cong gaming 49 inch siêu rộng DQHD, tấm nền OLED, tần số quét 240Hz, phản hồi 0.03ms.', 32990000, 10, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=600', 'Samsung', 6, 15),

-- SONY
('Tai nghe Sony WH-1000XM5', 'Chống ồn đỉnh cao của Sony với chip xử lý kép, màng loa 30mm cho âm thanh chi tiết hoàn hảo.', 6990000, 40, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600', 'Sony', 5, 310),
('Tai nghe Sony WF-1000XM5', 'Thiết kế siêu nhỏ gọn, chống ồn chủ động tuyệt đỉnh cùng thời lượng pin bền bỉ đến 24 giờ.', 5290000, 75, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600', 'Sony', 5, 180),
('Loa Bluetooth Sony SRS-XE300', 'Bộ khuếch tán dạng thẳng độc đáo giúp âm thanh lan tỏa rộng, kháng nước bụi IP67 bền bỉ.', 3290000, 30, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=600', 'Sony', 6, 95),
('Máy chơi game PlayStation 5 Slim', 'Phiên bản PS5 Slim mỏng nhẹ hơn, ổ SSD 1TB siêu tốc, hỗ trợ đồ họa 4K 120Hz cực mượt.', 13990000, 25, 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=600', 'Sony', 6, 140),

-- ASUS
('Laptop ASUS ROG Zephyrus G14 OLED', 'Siêu phẩm gaming di động Ryzen 9, card đồ họa RTX 4060, màn hình OLED 120Hz siêu sống động.', 42990000, 20, 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=600', 'ASUS', 1, 75),
('Laptop ASUS Zenbook 14 OLED', 'Thiết kế sang trọng siêu mỏng nhẹ 1.2kg, chip Intel Core Ultra 7 mạnh mẽ, màn hình OLED tuyệt sắc.', 28990000, 25, 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=600', 'ASUS', 1, 110),
('Điện thoại ASUS ROG Phone 8 Pro', 'Ông vua gaming phone thế giới chip Snapdragon 8 Gen 3, màn hình 165Hz, hệ thống tản nhiệt tối tân.', 29990000, 15, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600', 'ASUS', 2, 45),
('Bàn phím cơ ASUS ROG Azoth Wireless', 'Bàn phím cơ gasket mount 75% siêu đỉnh, switch pre-lubed mượt mà, màn hình OLED hiển thị thông tin.', 5990000, 35, 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600', 'ASUS', 3, 60),
('Chuột ASUS ROG Harpe Ace Aim Lab', 'Chuột gaming siêu nhẹ 54g phát triển cùng Aim Lab, cảm biến AimPoint 36.000 DPI siêu chính xác.', 2890000, 50, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600', 'ASUS', 4, 125),

-- RAZER
('Bàn phím cơ Razer BlackWidow V4 Pro', 'Switch Razer Green cơ học đanh giòn, đèn LED Chroma RGB đa vùng, hàng phím Macro chuyên nghiệp.', 5990000, 20, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600', 'Razer', 3, 90),
('Chuột Razer DeathAdder V3 Pro Wireless', 'Chuột gaming không dây ergonomic siêu nhẹ 63g chuyên dùng cho game thủ FPS chuyên nghiệp.', 3890000, 40, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600', 'Razer', 4, 185),
('Bàn phím cơ Razer Huntsman V3 Pro TKL', 'Switch analog quang học siêu nhạy, tính năng Rapid Trigger hỗ trợ cực đỉnh cho game thủ chuyên nghiệp.', 5690000, 25, 'https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=600', 'Razer', 3, 110),
('Chuột Razer Basilisk V3 Pro RGB', 'Chuột gaming đa tính năng với con lăn thông minh thông minh HyperScroll và 11 nút lập trình.', 4190000, 30, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600', 'Razer', 4, 140),
('Tai nghe Razer BlackShark V2 Pro 2023', 'Siêu tai nghe esports không dây, micro siêu rộng 9.6kHz thu âm chân thực, màng loa TriForce 50mm.', 4690000, 35, 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?q=80&w=600', 'Razer', 5, 160),
('Loa Soundbar Razer Leviathan V2', 'Soundbar gaming tích hợp subwoofer siêu trầm, công nghệ âm thanh vòm THX Spatial Audio tuyệt đỉnh.', 5890000, 15, 'https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=600', 'Razer', 6, 48);


-- ==========================================================
-- 3. DATABASE CHO ORDER SERVICE (Port 8083)
-- ==========================================================
DROP DATABASE IF EXISTS order_db;
CREATE DATABASE order_db;
USE order_db;

CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    total_amount DOUBLE,
    status VARCHAR(50) DEFAULT 'PENDING',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT,
    product_id BIGINT,
    name VARCHAR(255),
    price DOUBLE,
    quantity INT,
    size VARCHAR(20),
    image_url VARCHAR(1000),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);


-- ==========================================================
-- 4. DATABASE CHO PAYMENT SERVICE (Port 8084)
-- ==========================================================
DROP DATABASE IF EXISTS payment_db;
CREATE DATABASE payment_db;
USE payment_db;

CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    amount DOUBLE NOT NULL,
    payment_method VARCHAR(100),
    username VARCHAR(255),
    status VARCHAR(50),
    transaction_date DATETIME DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================================
-- 5. DATABASE CHO CHAT SERVICE (Port 8086)
-- ==========================================================
DROP DATABASE IF EXISTS chat_db;
CREATE DATABASE chat_db;
USE chat_db;

CREATE TABLE chat_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender VARCHAR(255),
    receiver VARCHAR(255),
    content TEXT,
    order_id BIGINT,
    timestamp DATETIME(6)
);
