# MARKETGRID 3.0: DISTRIBUTED INTELLIGENCE & RESILIENCE ARCHITECTURE

## Executive Overview
MarketGrid 3.0 elevates the microservices e-commerce platform into an autonomous, self-healing, and cryptographically auditable commerce ecosystem. The architecture introduces five tightly integrated innovation subsystems:
1. **MarketGrid Digital Twin**: Live topological twin mirroring runtime microservices, database schemas, inter-service HTTP routing, and real-time latency telemetry.
2. **MarketGrid Chaos Lab**: Administrator-controlled fault injection testbed for verifying Resilience4j circuit breakers, SLA compliance, and graceful degradation under pressure.
3. **MarketGrid Resilience Autopilot**: Autonomous telemetry-driven resilience engine featuring three operational modes (`OBSERVE`, `RECOMMEND`, `APPROVED_AUTOMATION`) with automated root-cause analysis (RCA) and mitigation execution.
4. **MarketGrid Intent Engine**: Multi-dimensional natural language product discovery system for shoppers that parses budget limits, product categories, hardware specifications, and workload intents with transparent match explanations.
5. **MarketGrid Trust Ledger**: Chained SHA-256 append-only immutable ledger recording commerce transactions, inventory state mutations, chaos experiments, and autopilot remediation actions.

---

## Architectural Topology Diagram

```mermaid
flowchart TD
    subgraph Edge Layer
        GW["API Gateway (:8089)<br/>Spring Cloud Gateway WebFlux<br/>HMAC-SHA256 JWT Security"]
    end

    subgraph Service Discovery
        EUK["Netflix Eureka Registry (:8761)<br/>Dynamic Service Heartbeats"]
    end

    subgraph Core Domain Microservices
        US["User Service (:8081)<br/>IAM & Role Authorization"]
        VS["Vendor Service (:8082)<br/>Merchant Profiles & Brands"]
        PS["Product Service (:8083)<br/>Catalog & Intent Engine"]
        OS["Order Service (:8084)<br/>Transaction Core & Resilience Engine"]
    end

    subgraph Intelligence Subsystems (Order Service Host)
        DT["Digital Twin Service<br/>Live Topology & Mesh Probing"]
        CL["Chaos Lab Service<br/>Controlled Fault Injection & Safe Expiry"]
        AP["Resilience Autopilot<br/>RCA & Self-Healing Actions"]
        TL["Trust Ledger Service<br/>Chained SHA-256 Audit Stream"]
    end

    subgraph Persistence Layer (PostgreSQL :5432)
        DB_U[("marketgrid_user")]
        DB_V[("marketgrid_vendor")]
        DB_P[("marketgrid_product")]
        DB_O[("marketgrid_order<br/>+ trust_ledger_events<br/>+ chaos_experiments")]
    end

    GW -->|Heartbeat & Resolution| EUK
    GW -->|/users/**| US
    GW -->|/vendors/**| VS
    GW -->|/products/**| PS
    GW -->|/orders/** & /intelligence/**| OS

    US --> DB_U
    VS --> DB_V
    PS --> DB_P
    OS --> DB_O

    OS -.->|Resilience4j Circuit Breaker| PS
    OS -.->|Identity Validation| US
    PS -.->|Merchant Verification| VS

    OS --- DT
    OS --- CL
    OS --- AP
    OS --- TL
```

---

## Component Deep Dive

### 1. MarketGrid Digital Twin
- **Role**: Continuous observability and runtime topology graph aggregation.
- **Probe Mechanism**: Actively probes actuator endpoints across local ports (`:8761`, `:8089`, `:8081`, `:8082`, `:8083`, `:8084`), checks PostgreSQL database connection pool health via HikariCP, and polls Resilience4j circuit breaker state metrics.
- **Data Model**: Returns structured graph nodes (id, type, port, status, latencyMs, memory metrics) and edges (traffic weight, protocol, route predicate, circuit status).

### 2. MarketGrid Chaos Lab
- **Role**: Failure engineering and resilience benchmarking.
- **Supported Experiments**:
  - `LATENCY_INJECTION`: Simulates downstream processing delay (500ms - 8000ms).
  - `SERVICE_DOWN_SIMULATION`: Emulates HTTP 503 unavailability to test fallback pathways.
  - `TRAFFIC_SPIKE`: Burst request generation evaluating connection pool saturation.
  - `CIRCUIT_TRIP_TEST`: Forces call failure thresholds to transition Resilience4j into `OPEN` state.
- **Safety Guarantee**: In-memory scheduled cancellation guarantees automated termination after the configured duration (maximum 60 seconds). Every experiment start, termination, and emergency abort is committed to the Trust Ledger.

### 3. MarketGrid Resilience Autopilot
- **Role**: AI-driven anomaly diagnosis, root-cause analysis (RCA), and remediation orchestration.
- **3 Operating Modes**:
  1. `OBSERVE`: Passive telemetry collection; records anomalies without modifying cluster state.
  2. `RECOMMEND`: Diagnoses degradation, publishes structured RCA cards, and presents 1-click mitigation actions for operator sign-off.
  3. `APPROVED_AUTOMATION`: Self-healing mode; automatically trips circuit breakers, sheds non-critical edge traffic, or activates the catalog fallback cache upon SLA threshold breach.
- **Remediation Protocols**:
  - `ENABLE_FALLBACK_CACHE` / `DISABLE_FALLBACK_CACHE`
  - `RESET_CIRCUIT_BREAKER`
  - `SHED_NON_CRITICAL_TRAFFIC` / `DISABLE_TRAFFIC_SHEDDING`

### 4. MarketGrid Intent Engine
- **Role**: Conversational natural language product search with deterministic semantic matching.
- **Architecture**:
  - Multi-dimensional regular expression and keyword extraction parser for budget caps, categories, specs, and use-cases.
  - Weighted catalog ranking formula (Budget 35%, Category 25%, Hardware Specs 25%, Use-Case 15%).
  - Transparent match explanation generator presenting constraint verification checklists (`[✓]` / `[!]`) and trade-off summaries.

### 5. MarketGrid Trust Ledger
- **Role**: Cryptographically tamper-evident audit ledger.
- **Security Mechanism**:
  - Blocks are chained via SHA-256 hashes: $H_n = \text{SHA-256}(H_{n-1} + \text{eventId} + \text{corrId} + \text{timestamp} + \text{eventType} + \text{payloadJson})$.
  - Genesis block initialized with protocol hash `0000000000000000000000000000000000000000000000000000000000000000`.
  - Full-chain verification endpoint walks the entire repository from block 1 to $N$, verifying hash invariance and link integrity.
