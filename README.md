# MarketGrid 3.0 — Distributed SOA E-Commerce & Autonomous Resilience Platform

MarketGrid 3.0 is a full-stack, Service-Oriented Architecture (SOA) e-commerce platform built with **Spring Boot 3**, **Spring Cloud (Netflix Eureka & Reactive API Gateway)**, **PostgreSQL**, **Resilience4j**, and **React 19 (Vite)**.

Beyond standard multi-role e-commerce workflows, MarketGrid 3.0 embeds an **Autonomous Intelligence & Resilience Suite** directly into the service mesh—providing live topological observability, controlled chaos engineering, automated self-healing, natural-language product discovery, and a cryptographically chained audit ledger.

---

## 💡 Key Idea & Vision

Modern distributed commerce systems fail in subtle ways: cascading timeouts, downstream inventory saturation, opaque failure states, and unverified audit trails. **MarketGrid 3.0** addresses these challenges by treating **resilience, observability, and auditability as first-class domain capabilities** rather than afterthoughts:

1. **Decoupled SOA Core**: Independent microservices (`user`, `vendor`, `product`, `order`) with segregated PostgreSQL schemas, dynamic Eureka discovery, and a single Reactive WebFlux API Gateway enforcing stateless JWT & RBAC security.
2. **Closed-Loop Self-Healing**: Instead of waiting for manual intervention when a downstream service degrades, a **Digital Twin** continuously probes mesh health, **Chaos Lab** safely stress-tests Resilience4j circuit breakers, and **Resilience Autopilot** diagnoses root causes and executes mitigations (`OBSERVE` → `RECOMMEND` → `APPROVED_AUTOMATION`).
3. **Transparent Intent Commerce**: Shoppers can search using natural language (e.g., *"Best developer laptop under $1500 with 16GB RAM"*) via the **Intent Engine**, receiving ranked matches with explicit constraint-verification checklists.
4. **Cryptographic Trust**: Every critical commerce and resilience event—orders, status transitions, chaos experiments, and autopilot remediations—is recorded in an append-only, SHA-256 hash-chained **Trust Ledger** whose integrity can be verified from Genesis to head.

---

## ✨ Core Features

### E-Commerce & Multi-Role Portals
- **Customer Portal (`USER`)**: Browse & filter catalog, run natural-language Intent Search, manage a persistent shopping cart, place transactional orders with atomic stock deduction, and track order history.
- **Merchant Studio (`VENDOR`)**: Manage store profile & embedded `BusinessAddress`, create/update/delete products with ownership enforcement, monitor inventory levels, and view incoming orders.
- **Master Admin Console (`ADMIN`)**: Cluster-wide management of users, vendors, products, and orders, plus full access to the MarketGrid 3.0 Intelligence Suite.

### MarketGrid 3.0 Intelligence Suite
- **Digital Twin** (`/intelligence/digital-twin`): Live service mesh topology graph probing actuator health and latency across `:8761`, `:8089`, `:8081`–`:8084`, PostgreSQL connection health, JVM memory telemetry, and Resilience4j circuit breaker state.
- **Chaos Lab** (`/intelligence/chaos/*`): Admin-controlled fault injection testbed (`LATENCY_INJECTION`, `SERVICE_DOWN_SIMULATION`, `TRAFFIC_SPIKE`, `CIRCUIT_TRIP_TEST`) with bounded execution (max 60s), emergency abort, and Trust Ledger logging.
- **Resilience Autopilot** (`/intelligence/autopilot/*`): Telemetry-driven RCA and mitigation engine supporting three modes (`OBSERVE`, `RECOMMEND`, `APPROVED_AUTOMATION`) and protocols including `ENABLE_FALLBACK_CACHE`, `RESET_CIRCUIT_BREAKER`, and `SHED_NON_CRITICAL_TRAFFIC`.
- **Intent Engine** (`/products/intent-search`): Deterministic natural-language query parser extracting budget bounds, categories, hardware specs, and target use-cases, scoring products with weighted criteria and match explanations.
- **Trust Ledger** (`/intelligence/ledger/*`): Immutable SHA-256 hash-chained audit stream (`H_n = SHA-256(H_{n-1} + eventId + corrId + timestamp + eventType + payloadJson)`) with full-chain verification.

### Security & Platform Engineering
- **API Gateway (`:8089`)**: Reactive Spring Cloud Gateway with HMAC-SHA256 JWT validation, role-based route protection (`ADMIN`, `VENDOR`, `USER`), global CORS, and `RemoveRequestHeader=X-Internal-Service` edge sanitization.
- **Inter-Service Resilience**: `OrderService` protects `marketgrid-product` calls with a Resilience4j `@CircuitBreaker` (`productService`) and graceful fallback handling.
- **Standardized API Envelope**: Uniform `ApiResponse<T>` JSON structure (`success`, `message`, `data`, `timestamp`) across all services and global exception handlers.

---

## 🏛 System Architecture

```mermaid
flowchart TD
    Client["React 19 + Vite Frontend (:3000)"] --> GW

    subgraph Edge["Edge & Discovery"]
        GW["marketgrid-gateway (:8089)<br/>Spring Cloud Gateway WebFlux<br/>JWT Auth, RBAC & Header Sanitation"]
        EUK["marketgrid-eureka (:8761)<br/>Netflix Eureka Service Registry"]
    end

    subgraph Core["Core Domain Microservices"]
        US["marketgrid-user (:8081)<br/>Auth, BCrypt & RBAC"]
        VS["marketgrid-vendor (:8082)<br/>Merchant Profiles & Addresses"]
        PS["marketgrid-product (:8083)<br/>Catalog, Stock & Intent Engine"]
        OS["marketgrid-order (:8084)<br/>Orders, Circuit Breaker & Intelligence Suite"]
    end

    subgraph Intel["Intelligence Subsystems (hosted in Order Service)"]
        DT["Digital Twin"]
        CL["Chaos Lab"]
        AP["Resilience Autopilot"]
        TL["Trust Ledger (SHA-256)"]
    end

    subgraph DB["PostgreSQL (:5432)"]
        DB_U[("marketgrid_user")]
        DB_V[("marketgrid_vendor")]
        DB_P[("marketgrid_product")]
        DB_O[("marketgrid_order")]
    end

    GW <-->|Service Discovery| EUK
    GW -->|/users/**| US
    GW -->|/vendors/**| VS
    GW -->|/products/**| PS
    GW -->|/orders/** & /intelligence/**| OS

    OS -.->|Resilience4j Circuit Breaker| PS
    OS -.->|Identity Lookup| US
    PS -.->|Vendor Verification| VS

    OS --- DT & CL & AP & TL

    US --> DB_U
    VS --> DB_V
    PS --> DB_P
    OS --> DB_O
```

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 17+, Spring Boot 3, Spring Cloud (Eureka Server/Client, Gateway WebFlux), Spring Data JPA, Spring Security, Resilience4j, JJWT, Maven |
| **Database** | PostgreSQL (4 segregated databases: `marketgrid_user`, `marketgrid_vendor`, `marketgrid_product`, `marketgrid_order`) |
| **Frontend** | React 19, Vite 8, Framer Motion, Lucide React |
| **Testing** | JUnit 5, Mockito, Spring Boot Test |

---

## 📡 API Reference (via Gateway `:8089`)

### Core Domain Endpoints
- **User Service (`/users`)**: `POST /users/signup`, `POST /users/login`, `GET /users/by-email`, `GET /users` *(Admin)*, `GET/PUT/DELETE /users/{id}` *(Admin)*
- **Vendor Service (`/vendors`)**: `POST /vendors`, `GET /vendors` *(Admin)*, `GET/PUT/DELETE /vendors/{id}`, `GET /vendors/by-email`
- **Product Service (`/products`)**: `GET /products` *(supports `?search=` & `?category=`)*, `GET /products/{id}`, `POST /products` *(Vendor/Admin)*, `PUT/DELETE /products/{id}` *(Vendor/Admin)*, `PUT /products/{id}/stock` *(Internal)*, `POST/GET /products/intent-search` *(Public)*
- **Order Service (`/orders`)**: `POST /orders`, `GET /orders`, `GET /orders/{id}`, `PUT /orders/{id}/status` *(Admin)*, `DELETE /orders/{id}` *(Admin)*

### Intelligence Endpoints (`/intelligence/**`, `ADMIN` role required)
- **Digital Twin**: `GET /intelligence/digital-twin`
- **Chaos Lab**: `POST /intelligence/chaos/start`, `POST /intelligence/chaos/abort`, `GET /intelligence/chaos/active`, `GET /intelligence/chaos/history`
- **Resilience Autopilot**: `GET /intelligence/autopilot/status`, `POST /intelligence/autopilot/mode`, `POST /intelligence/autopilot/mitigate`
- **Trust Ledger**: `GET /intelligence/ledger/events`, `GET /intelligence/ledger/verify`, `POST /intelligence/ledger/event`

---

## 📁 Project Structure

```text
SOA-PROJECT/
├── backend/
│   ├── marketgrid-eureka/     # Service Discovery Server (:8761)
│   ├── marketgrid-gateway/    # Reactive API Gateway & JWT Security (:8089)
│   ├── marketgrid-user/       # User Auth & RBAC Service (:8081)
│   ├── marketgrid-vendor/     # Merchant Profile Service (:8082)
│   ├── marketgrid-product/    # Catalog, Stock & Intent Engine (:8083)
│   └── marketgrid-order/      # Orders, Resilience4j & Intelligence Suite (:8084)
└── frontend/
    ├── public/                # Static assets & product imagery
    └── src/
        ├── api.js             # Gateway API client
        ├── App.jsx            # Root layout, auth state & role routing
        └── components/        # Landing, Auth, Dashboards & Intelligence views
```

---

## 🚀 Getting Started

### Prerequisites
- **Java 17+** (JDK 17 or newer)
- **Maven 3.8+**
- **Node.js 18+** & **npm**
- **PostgreSQL** running on `localhost:5432`

### 1. Database Setup
Create the four PostgreSQL databases:
```sql
CREATE DATABASE marketgrid_user;
CREATE DATABASE marketgrid_vendor;
CREATE DATABASE marketgrid_product;
CREATE DATABASE marketgrid_order;
```
*(Update `spring.datasource.username` and `spring.datasource.password` in each service's `src/main/resources/application.properties` if your local credentials differ.)*

### 2. Start Backend Services
Run each service in a separate terminal in this order:

1. **Eureka Registry (`:8761`)**:
   ```bash
   cd backend/marketgrid-eureka
   mvn spring-boot:run
   ```
2. **Core Microservices (`:8081`–`:8084`)**:
   ```bash
   cd backend/marketgrid-user && mvn spring-boot:run
   cd backend/marketgrid-vendor && mvn spring-boot:run
   cd backend/marketgrid-product && mvn spring-boot:run
   cd backend/marketgrid-order && mvn spring-boot:run
   ```
3. **API Gateway (`:8089`)**:
   ```bash
   cd backend/marketgrid-gateway
   mvn spring-boot:run
   ```

### 3. Start Frontend (`:3000`)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

### Default Credentials
On startup, `marketgrid-user` automatically seeds a Master Admin account via `DataInitializer`:
- **Email**: `admin@marketgrid.com`
- **Password**: `admin123`

Customers (`USER`) and Merchants (`VENDOR`) can register directly through the Sign Up screen.

---

## 🧪 Running Tests

Each backend microservice includes JUnit 5 & Mockito unit/controller tests. Run tests in any service directory with:
```bash
mvn test
```
