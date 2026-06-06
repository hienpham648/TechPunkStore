# Huong Dan Chay TechPunkStore Local

Tai lieu nay dung de chay project o moi truong local. Frontend chay tren Vite, backend gom nhieu Spring Boot service va di qua Gateway.

## 1. Yeu Cau Moi Truong

- Java 17
- Node.js 18+ va npm
- MySQL dang chay local
- Redis port `6379`
- RabbitMQ port `5672`, dashboard `15672`

Tai khoan RabbitMQ mac dinh:

```text
guest / guest
```

## 2. Cau Hinh Database

Mac dinh cac service dang dung MySQL local:

```text
host: localhost
port: 3306
username: root
password: sapassword
```

Cac database chinh:

```text
auth_db
product_db
order_db
payment_db
chat_db
```

Neu may ban dung password MySQL khac, sua trong file:

```text
AuthService/src/main/resources/application.yml
ProjectService/src/main/resources/application.yml
OrderService/src/main/resources/application.yml
PaymentService/src/main/resources/application.yml
ChatService/src/main/resources/application.yml
```

Co the import script tong:

```powershell
mysql -u root -p < full_system_database.sql
```

Script SQL tao database va seed bo san pham nen. Sau khi chay `ProjectService`, class `ExpandedProductDataInitializer` se tu dong bo sung du lieu de bang `product_db.products` dat dung **267 san pham**.

Kiem tra so luong san pham sau khi `ProjectService` da chay:

```sql
USE product_db;
SELECT COUNT(*) AS total_products FROM products;
```

Ket qua mong doi:

```text
267
```

Neu khong import script, Hibernate `ddl-auto: update` se tu tao bang co ban khi service chay, nhung seed data co the khong day du.

## 3. Chay Backend

Tu thu muc root:

```powershell
.\start-all-services.ps1
```

Hoac chay tung service thu cong:

```powershell
cd GatewayService
.\mvnw.cmd spring-boot:run
```

Lam tuong tu voi:

```text
AuthService      :8081
ProjectService   :8082
OrderService     :8083
PaymentService   :8084
AIService        :8085
ChatService      :8086
GatewayService   :8080
```

Gateway API base:

```text
http://localhost:8080/api/v1
```

## 4. Chay Frontend

```powershell
cd techpunk-store
npm install
npm run dev
```

Mo web:

```text
http://localhost:5173
```

## 5. Tai Khoan Demo

Neu da import database mau, co the dung tai khoan trong database `auth_db.users`.

Vai tro:

```text
ROLE_ADMIN: co quyen quan ly san pham, don hang, thong ke doanh thu
ROLE_USER : mua hang, chat, danh gia san pham
```

Neu chua co user, dang ky tai:

```text
http://localhost:5173/register
```

Sau do co the cap nhat role thanh `ROLE_ADMIN` trong bang `auth_db.users` de test trang admin.

## 6. Cac Trang Quan Trong

```text
/                    Trang danh sach san pham
/product/:id         Chi tiet san pham
/cart                Gio hang
/checkout            Xac nhan giao hang
/payment             Thanh toan
/orders              Lich su don hang
/profile             Ho so ca nhan
/admin/dashboard     Thong ke doanh thu
/admin/products      Quan ly san pham
/admin/orders        Quan ly don hang
```

## 7. Kiem Tra Build

Frontend:

```powershell
cd techpunk-store
npm run build
```

Backend, chay trong tung service:

```powershell
.\mvnw.cmd -q -DskipTests compile
```

## 8. Loi Thuong Gap

### Frontend goi API bi loi

Kiem tra GatewayService co dang chay port `8080` khong.

```text
http://localhost:8080/api/v1
```

### Khong cap nhat duoc don hang/thong ke

Kiem tra `OrderService` port `8083` da chay va Gateway route `/api/v1/orders/**` dang tro ve `8083`.

### Chat khong hoat dong

Kiem tra `ChatService` port `8086` va WebSocket:

```text
ws://localhost:8086/ws-chat
```

### Gio hang/dat hang bi loi RabbitMQ

Kiem tra RabbitMQ dang chay port `5672`. Neu RabbitMQ tat, don hang van co the bi loi khi publish stock event.

### Nhac nen khong phat ngay

Trinh duyet co the chan autoplay. Hay click hoac scroll trang mot lan, hoac bam nut nhac o goc trai duoi.

## 9. Ghi Chu Bao Mat

Khong commit file `.env` that, API key that, password database ca nhan hoac log runtime len GitHub. Repo da co `.gitignore`, nhung nen kiem tra lai truoc khi push.
