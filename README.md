# MarketGrid — Service-Oriented Microservices E-Commerce Platform

A production-grade, distributed Service-Oriented Architecture (SOA) e-commerce system built with **Spring Boot 3**, **Spring Cloud (Eureka & API Gateway)**, **PostgreSQL**, **Resilience4j**, and **JWT-based Role-Based Access Control (RBAC)**.

---

## 🏛 System Architecture Overview

```
                                      [ Clients / Frontend ]
                                                 │
                                                 ▼
                        ┌──────────────────────────────────────────────────┐
                        │        marketgrid-gateway (Port 8089)            │
                        │  - Reactive WebFlux Spring Cloud Gateway         │
                        │  - JWT Authentication & RBAC Authorization        │
                        │  - Global CORS Configuration                     │
                        │  - Header Sanitation (Drops X-Internal-Service)  │
                        └────────────────────────┬─────────────────────────┘
                                                 │ (Service Discovery via Eureka :8761)
            ┌────────────────────────────────────┼────────────────────────────────────┐
            ▼                                    ▼                                    ▼
┌─────────────────────────┐          ┌─────────────────────────┐          ┌─────────────────────────┐
│     marketgrid-user     │          │    marketgrid-vendor    │          │   marketgrid-product    │
│       (Port 8081)       │          │       (Port 8082)       │          │       (Port 8083)       │
│  - User Auth & RBAC     │          │  - Vendor Profiles      │          │  - Catalog Management   │
│  - BCrypt Passwords     │          │  - Address Embedding    │          │  - Stock Reduction API  │
│  - JWT Generation       │          │  - Ownership Enforced   │          │  - Custom JPA Queries   │
└─────────────────────────┘          └─────────────────────────┘          └────────────┬────────────┘
                                                                                       ▲ (Internal Call)
                                                                                       │
                                                                          ┌────────────┴────────────┐
                                                                          │    marketgrid-order     │
                                                                          │       (Port 8084)       │
                                                                          │  - Order Placement Flow │
                                                                          │  - OneToMany OrderItems │
                                                                          │  - Resilience4j Circuit │
                                                                          └─────────────────────────┘
```

---

## 👥 Team Responsibilities & Contributions

| Team Member | Module / Role | Key Responsibilities & Contributions |
| :--- | :--- | :--- |
| **Member 1** | Service Discovery & Gateway | Eureka registry configuration, Spring Cloud Gateway routes, JWT reactive filters, CORS configurations, header sanitation |
| **Member 2** | User Service & Security | JWT generation, BCrypt password hashing, user registration, role validation, Actuator health endpoints |
| **Member 3** | Vendor Service & JPA Modeling | Vendor CRUD operations, ownership verification, embedded `BusinessAddress` entity, custom JPA search queries |
| **Member 4** | Product Service & Catalog | Product CRUD, stock deduction endpoint, price/category filters, inter-service HTTP client |
| **Member 5** | Order Service & Resilience | Order workflow orchestration, `@OneToMany` relational mapping (`Order` $\rightarrow$ `OrderItem`), Resilience4j circuit breaking & fallback |

---

## 📦 Microservices Breakdown

### 1. Eureka Discovery Server (`marketgrid-eureka`)
- **Port**: `8761`
- **Role**: High-availability service discovery and health monitoring.

### 2. API Gateway (`marketgrid-gateway`)
- **Port**: `8089`
- **Role**: Single entry-point with JWT authorization filter, CORS policy (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`), and internal header stripping.

### 3. User Service (`marketgrid-user`)
- **Port**: `8081` | **Database**: PostgreSQL (`marketgrid_user`)
- **Endpoints**:
  - `POST /users/signup` (Status: `201 Created`, bean validation)
  - `POST /users/login` (Status: `200 OK`, generates JWT)
  - `GET /users/by-email?email=...` (Protected lookup)

### 4. Vendor Service (`marketgrid-vendor`)
- **Port**: `8082` | **Database**: PostgreSQL (`marketgrid_vendor`)
- **Endpoints**:
  - `POST /vendors` (Status: `201 Created`, creates profile with embedded address)
  - `GET /vendors/{id}` (Vendor self-profile access)
  - `GET /vendors` (Admin only: list or search with `?search=...`)
  - `DELETE /vendors/{id}` (Vendor owner or Admin)

### 5. Product Service (`marketgrid-product`)
- **Port**: `8083` | **Database**: PostgreSQL (`marketgrid_product`)
- **Endpoints**:
  - `GET /products` (Public catalog; supports `?search=...` and `?category=...`)
  - `GET /products/{id}` (Public product details)
  - `POST /products` (Vendor only: creates item bound to vendor identity)
  - `PUT /products/{id}` (Vendor only: updates existing product)
  - `DELETE /products/{id}` (Vendor only: removes product)
  - `PUT /products/{id}/stock` (Internal stock reduction via `X-Internal-Service: order-service`)

### 6. Order Service (`marketgrid-order`)
- **Port**: `8084` | **Database**: PostgreSQL (`marketgrid_order`)
- **Key Features**:
  - Relational `@OneToMany` mapping between `Order` and `OrderItem`.
  - Transactional order creation (`@Transactional`).
  - Resilience4j Circuit Breaker with graceful degradation fallback.
- **Endpoints**:
  - `POST /orders` (Status: `201 Created`, places order and reduces inventory)
  - `GET /orders` (User only: lists user's order history)
  - `GET /orders/{id}` (User only: order details with line items)

---

## 🛠 Standardized Response Format

Every API endpoint responds with the standardized `ApiResponse<T>` envelope:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2026-11-28T18:45:00"
}
```

In the event of validation errors:
```json
{
  "success": false,
  "message": "Validation failed",
  "data": {
    "price": "Price must be greater than 0",
    "name": "Product name cannot be blank"
  },
  "timestamp": "2026-11-28T18:45:00"
}
```

---

## 🚀 How to Run the Project

### Prerequisites
1. **Java 17+** (JDK 17 or JDK 21/24)
2. **Maven 3.8+**
3. **PostgreSQL** running on `localhost:5432` with databases created:
   - `marketgrid_user`
   - `marketgrid_vendor`
   - `marketgrid_product`
   - `marketgrid_order`

### Startup Sequence
Run each service in separate terminal windows in this exact order:
1. **Eureka Server**:
   ```bash
   cd backend/marketgrid-eureka
   mvn spring-boot:run
   ```
   *Verify registry is live at http://localhost:8761*

2. **Core Microservices**:
   ```bash
   cd backend/marketgrid-user && mvn spring-boot:run
   cd backend/marketgrid-vendor && mvn spring-boot:run
   cd backend/marketgrid-product && mvn spring-boot:run
   cd backend/marketgrid-order && mvn spring-boot:run
   ```

3. **API Gateway**:
   ```bash
   cd backend/marketgrid-gateway
   mvn spring-boot:run
   ```
