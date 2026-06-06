# TechPunkStore

TechPunkStore is a full-stack e-commerce system for high-end technology products, built as a microservices project with a React frontend and Spring Boot backend services.

The project is designed to demonstrate practical full-stack skills: authentication, product catalog management, cart and checkout flows, order/payment handling, admin management, live chat, AI shopping assistance, API gateway routing, caching, and event-driven stock updates.

## Highlights

- Microservices architecture with Spring Boot and Spring Cloud Gateway
- React + Vite storefront with customer and admin workflows
- JWT authentication and Google sign-in support
- Product catalog, categories, reviews, cart, checkout, order history, and payment flow
- Redis caching for product data
- RabbitMQ event publishing for asynchronous stock updates
- WebSocket-based live chat service
- AI shopping assistant service
- MySQL database scripts with seed data

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Axios, React Router |
| Backend | Java 17, Spring Boot 3, Spring Security, Spring Data JPA |
| API Gateway | Spring Cloud Gateway |
| Database | MySQL |
| Cache | Redis |
| Messaging | RabbitMQ |
| Realtime | WebSocket |
| AI | Spring AI compatible chat service |

## Services

| Service | Port | Responsibility |
| --- | ---: | --- |
| GatewayService | 8080 | Central API routing |
| AuthService | 8081 | Register, login, JWT, Google login, user profile |
| ProjectService | 8082 | Products, categories, reviews, stock handling |
| OrderService | 8083 | Cart/order creation and order status |
| PaymentService | 8084 | Payment records and payment status |
| AIService | 8085 | AI shopping assistant |
| ChatService | 8086 | Live customer/admin chat |
| techpunk-store | 5173 | React storefront |

## Architecture

```mermaid
flowchart LR
    UI["React Frontend"] --> GW["API Gateway :8080"]
    GW --> AUTH["AuthService :8081"]
    GW --> PRODUCT["ProjectService :8082"]
    GW --> ORDER["OrderService :8083"]
    GW --> PAYMENT["PaymentService :8084"]
    GW --> AI["AIService :8085"]
    GW --> CHAT["ChatService :8086"]

    AUTH --> MYSQL["MySQL"]
    PRODUCT --> MYSQL
    ORDER --> MYSQL
    PAYMENT --> MYSQL
    CHAT --> MYSQL

    PRODUCT --> REDIS["Redis"]
    ORDER --> MQ["RabbitMQ"]
    MQ --> PRODUCT
```

## Main Features

- Customer registration, login, Google login, and profile update
- Product browsing, filtering, detail pages, and reviews
- Cart management and checkout
- Order history and payment page
- Admin product management and order management
- AI assistant widget for shopping consultation
- Live chat widget for customer support

## Local Setup

For a step-by-step Vietnamese guide, see [HUONG_DAN_CHAY.md](./HUONG_DAN_CHAY.md).

For a quick overview of the folder layout, see [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md).

### Prerequisites

- Java 17
- Node.js and npm
- MySQL
- Docker, recommended for Redis and RabbitMQ
- Redis on port `6379`
- RabbitMQ on ports `5672` and `15672`

### Database

Import the database script:

```powershell
mysql -u root -p < full_system_database.sql
```

The SQL script creates the base product set. When `ProjectService` starts, `ExpandedProductDataInitializer` automatically expands `product_db.products` to **267 products**.

Verify after starting `ProjectService`:

```sql
USE product_db;
SELECT COUNT(*) AS total_products FROM products;
```

### Environment

Use [.env.example](./.env.example) as the reference for required runtime values. The current local `application.yml` files are configured for a local development machine, but production-ready deployments should inject secrets through environment variables.

### Start Backend Services

From the repository root:

```powershell
.\start-all-services.ps1
```

Or start each service manually:

```powershell
cd AuthService
.\mvnw.cmd spring-boot:run
```

Repeat for each service directory.

### Start Frontend

```powershell
cd techpunk-store
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

## Useful URLs

| URL | Purpose |
| --- | --- |
| `http://localhost:5173` | Frontend app |
| `http://localhost:8080/api/v1` | Gateway API base |
| `http://localhost:15672` | RabbitMQ dashboard |

RabbitMQ default local credentials:

```text
guest / guest
```

## Verification

Frontend production build:

```powershell
cd techpunk-store
npm.cmd run build
```

Backend compile/test from a service directory:

```powershell
.\mvnw.cmd test
```

## Portfolio Notes

This project is suitable for internship applications because it shows more than CRUD:

- Service decomposition and API gateway routing
- Authentication and role-based frontend routing
- E-commerce domain flow from product browsing to checkout
- Asynchronous communication with RabbitMQ
- Redis-backed caching
- Realtime chat and AI integration

Recommended next improvements:

- Move all secrets from `application.yml` into environment variables
- Add backend unit/integration tests for Auth, Product, and Order services
- Add GitHub Actions for frontend build and backend tests
- Add Docker Compose for MySQL, Redis, RabbitMQ, and services
- Harden backend authorization for admin-only APIs
