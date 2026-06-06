-- Xóa dữ liệu cũ để tránh trùng lặp
DELETE FROM products;
DELETE FROM categories;

-- Reset lại ID tự tăng (MySQL)
ALTER TABLE categories AUTO_INCREMENT = 1;
ALTER TABLE products AUTO_INCREMENT = 1;

-- Thêm mới 6 Loại sản phẩm (Category)
INSERT INTO categories (id, name, description) VALUES
(1, 'Laptop', 'Các dòng máy tính xách tay cao cấp, chuyên game và văn phòng'),
(2, 'Điện thoại', 'Điện thoại thông minh flagship từ các thương hiệu hàng đầu'),
(3, 'Bàn phím', 'Bàn phím cơ gaming và văn phòng chuyên nghiệp'),
(4, 'Chuột', 'Chuột gaming độ nhạy cao và chuột ergonomic siêu êm'),
(5, 'Tai nghe', 'Tai nghe chụp tai, tai nghe true wireless chống ồn đỉnh cao'),
(6, 'Phụ kiện', 'Cáp sạc, loa bluetooth, đế dựng và các phụ kiện công nghệ khác');

-- Thêm sản phẩm với Loại sản phẩm (category_id), Thương hiệu (sport), stock, sold_quantity
INSERT INTO products (name, price, image_url, category_id, sport, stock, sold_quantity) VALUES
-- ============================
-- APPLE
-- ============================
('MacBook Pro 14 M3 Max', 79990000, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600', 1, 'Apple', 15, 45),
('MacBook Air 13 M3', 27990000, 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=600', 1, 'Apple', 30, 120),
('iPhone 15 Pro Max 256GB', 29490000, 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=600', 2, 'Apple', 50, 250),
('AirPods Pro Gen 2 USB-C', 5690000, 'https://images.unsplash.com/photo-1588449668365-d15e397f6787?q=80&w=600', 5, 'Apple', 100, 520),
('Apple Watch Ultra 2 GPS', 20990000, 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?q=80&w=600', 6, 'Apple', 20, 88),

-- ============================
-- SAMSUNG
-- ============================
('Galaxy S24 Ultra 256GB', 28990000, 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600', 2, 'Samsung', 45, 190),
('Galaxy Z Fold5 512GB', 34990000, 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=600', 2, 'Samsung', 15, 40),
('Galaxy Buds2 Pro', 3290000, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600', 5, 'Samsung', 80, 230),
('Màn hình Samsung Odyssey G9', 32990000, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=600', 6, 'Samsung', 10, 15),

-- ============================
-- SONY
-- ============================
('Tai nghe Sony WH-1000XM5', 6990000, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600', 5, 'Sony', 40, 310),
('Tai nghe Sony WF-1000XM5', 5290000, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600', 5, 'Sony', 75, 180),
('Loa Bluetooth Sony SRS-XE300', 3290000, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=600', 6, 'Sony', 30, 95),
('Máy chơi game PlayStation 5 Slim', 13990000, 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=600', 6, 'Sony', 25, 140),

-- ============================
-- ASUS
-- ============================
('Laptop ASUS ROG Zephyrus G14 OLED', 42990000, 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=600', 1, 'ASUS', 20, 75),
('Laptop ASUS Zenbook 14 OLED', 28990000, 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=600', 1, 'ASUS', 25, 110),
('Điện thoại ASUS ROG Phone 8 Pro', 29990000, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600', 2, 'ASUS', 15, 45),
('Bàn phím cơ ASUS ROG Azoth Wireless', 5990000, 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600', 3, 'ASUS', 35, 60),
('Chuột ASUS ROG Harpe Ace Aim Lab', 2890000, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600', 4, 'ASUS', 50, 125),

-- ============================
-- RAZER
-- ============================
('Bàn phím cơ Razer BlackWidow V4 Pro', 5990000, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600', 3, 'Razer', 20, 90),
('Chuột Razer DeathAdder V3 Pro Wireless', 3890000, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600', 4, 'Razer', 40, 185),
('Bàn phím cơ Razer Huntsman V3 Pro TKL', 5690000, 'https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=600', 3, 'Razer', 25, 110),
('Chuột Razer Basilisk V3 Pro RGB', 4190000, 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600', 4, 'Razer', 30, 140),
('Tai nghe Razer BlackShark V2 Pro 2023', 4690000, 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?q=80&w=600', 5, 'Razer', 35, 160),
('Loa Soundbar Razer Leviathan V2', 5890000, 'https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=600', 6, 'Razer', 15, 48);
