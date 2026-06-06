# TechPunkStore Project Structure

TechPunkStore is organized as a microservices e-commerce project. Each backend service owns a clear responsibility and the React app consumes APIs through the Gateway.

## Root Layout

```text
TechPunkStore/
├── AuthService/          User registration, login, JWT, profile
├── ProjectService/       Products, categories, reviews, stock data
├── OrderService/         Cart, checkout orders, order status, admin stats
├── PaymentService/       Payment records and payment status
├── ChatService/          Customer-admin live chat
├── AIService/            AI shopping assistant
├── GatewayService/       Central API gateway on port 8080
├── techpunk-store/       React + Vite frontend
├── full_system_database.sql
├── start-all-services.ps1
├── start-frontend.ps1
├── README.md
└── HUONG_DAN_CHAY.md
```

## Frontend Layout

```text
techpunk-store/src/
├── api/                  Axios clients grouped by service domain
├── assets/               Static frontend assets
│   └── music/            Background music files
├── components/           Shared UI widgets and layout
│   ├── AI/               PunkAI assistant widget
│   ├── Chat/             Live chat widget
│   ├── Common/           Reusable visual components
│   └── Layout/           Header, footer
├── features/             Feature modules
│   ├── Admin/            Admin dashboard, product/order management
│   ├── Auth/             Login, register, profile
│   ├── Cart/             Cart context and cart page
│   ├── Catalog/          Product list/detail/cards
│   └── Checkout/         Checkout, payment, order history
├── hooks/                Custom React hooks
├── routes/               Route-related helpers
├── store/                Client state helpers
└── utils/                Shared utility functions
```

## Backend Service Pattern

Most Spring Boot services follow this structure:

```text
src/main/java/.../
├── config/               Service configuration
├── controller/           REST API endpoints
├── dto/                  Request/response DTOs and events
├── entity/               JPA entities
├── repository/           Spring Data repositories
└── service/              Business logic
```

## Key API Flow

```text
React frontend
  -> GatewayService :8080
  -> AuthService / ProjectService / OrderService / PaymentService / AIService / ChatService
  -> MySQL / Redis / RabbitMQ
```

## Notes For Reviewers

- Admin pages are protected on the frontend by `AdminRoute`.
- Product variants are persisted in the backend and affect cart/checkout pricing.
- Order dashboard statistics are calculated from real order and order item data.
- Chat messages are stored in the database and synchronized through WebSocket.
- AI assistant calls the AI service and can fall back to product database search when the AI provider is unavailable.
