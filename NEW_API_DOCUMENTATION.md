# MARKETGRID 3.0: NEW API SPECIFICATION & REFERENCE

All endpoints are exposed through the API Gateway on port `8089`.

---

## 1. Digital Twin API

### `GET /intelligence/digital-twin`
Returns the real-time operational service mesh topology, nodes, edges, JVM statistics, and circuit breaker telemetry.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Sample Response**:
```json
{
  "success": true,
  "message": "Digital Twin Topology retrieved",
  "data": {
    "timestamp": "2026-11-28T23:06:29.123",
    "clusterId": "marketgrid-mesh-primary",
    "clusterHealthScore": 85.7,
    "totalNodes": 7,
    "activeEdges": 12,
    "circuitBreaker": {
      "name": "productService",
      "state": "CLOSED",
      "failureRate": 0.0,
      "slidingWindowSize": 10,
      "failureRateThreshold": 50
    },
    "jvmStats": {
      "totalMemoryMB": 512,
      "freeMemoryMB": 240,
      "maxMemoryMB": 4096,
      "availableProcessors": 12
    },
    "nodes": [
      {
        "id": "marketgrid-gateway",
        "label": "API Gateway Edge",
        "type": "GATEWAY",
        "port": 8089,
        "status": "UP",
        "latencyMs": 4,
        "description": "Spring Cloud Gateway WebFlux with JWT Auth & CORS",
        "metadata": { "routes": 5, "reactive": true }
      }
    ],
    "edges": [
      {
        "id": "edge-order-product",
        "source": "marketgrid-order",
        "target": "marketgrid-product",
        "protocol": "RESILIENT_REST",
        "label": "Stock Decrement [Circuit: CLOSED]",
        "status": "ACTIVE",
        "trafficWeight": 14
      }
    ]
  }
}
```

---

## 2. Trust Ledger API

### `GET /intelligence/ledger/events`
Fetches verified audit events from the immutable SHA-256 event ledger.
- **Query Parameters**:
  - `correlationId` (optional): Filter events belonging to a specific transaction lifecycle.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Sample Response**:
```json
{
  "success": true,
  "message": "Trust Ledger events retrieved",
  "data": [
    {
      "id": 6,
      "eventId": "EVT-C481A02F",
      "timestamp": "2026-11-28T05:06:03",
      "correlationId": "TX-51B42D19",
      "eventType": "AUTOPILOT_BASELINE_ESTABLISHED",
      "actorEmail": "autopilot@marketgrid.internal",
      "actorRole": "SYSTEM",
      "targetEntity": "AutopilotPolicy",
      "targetId": "RESILIENCE-BASE",
      "previousHash": "a1f9e2...",
      "currentHash": "b2e1adb7c33fccc317ffdba062b4cfe30ea8d89abc03ede95d8b9856f51458a8",
      "verified": true
    }
  ]
}
```

### `GET /intelligence/ledger/verify`
Performs an end-to-end cryptographic verification of the SHA-256 block chain from Genesis block (ID 1) to the head.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Sample Response**:
```json
{
  "success": true,
  "message": "Cryptographic chain verification completed",
  "data": {
    "chainValid": true,
    "totalBlocksVerified": 6,
    "headHash": "b2e1adb7c33fccc317ffdba062b4cfe30ea8d89abc03ede95d8b9856f51458a8",
    "genesisHash": "0000000000000000000000000000000000000000000000000000000000000000",
    "algorithm": "SHA-256",
    "verificationTimestamp": "2026-11-28T23:06:18.851",
    "brokenAtEventId": null,
    "statusMessage": "All cryptographic block hashes and chain links are 100% intact and untampered."
  }
}
```

### `POST /intelligence/ledger/event`
Appends a custom administrative or infrastructure event to the Trust Ledger.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Body**:
```json
{
  "eventType": "SECURITY_POLICY_OVERRIDE",
  "targetEntity": "GatewayRoute",
  "targetId": "marketgrid-product",
  "correlationId": "SEC-AUDIT-901",
  "payload": { "reason": "Authorized operator maintenance window" }
}
```

---

## 3. Chaos Lab API

### `POST /intelligence/chaos/start`
Initiates a controlled chaos experiment with automated safety expiry timer.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Request Body**:
```json
{
  "name": "Simulated Product Latency Surge",
  "targetService": "marketgrid-product",
  "experimentType": "LATENCY_INJECTION",
  "intensityPercent": 65,
  "latencyMs": 3000,
  "durationSeconds": 20
}
```
- **Response**: Returns the created `ChaosExperiment` entity with `experimentId` (e.g. `CHAOS-BD35D32E`).

### `POST /intelligence/chaos/abort`
Immediately aborts any active running chaos experiment and restores normal traffic.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Request Body**:
```json
{
  "experimentId": "CHAOS-BD35D32E"
}
```

### `GET /intelligence/chaos/active`
Retrieves live countdown, requests injected, successful, failed, and circuit breaker trip metrics of the active experiment.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)

### `GET /intelligence/chaos/history`
Retrieves all historical chaos experiments, execution metrics, resilience scores, and notes.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)

---

## 4. Resilience Autopilot API

### `GET /intelligence/autopilot/status`
Returns real-time cluster resilience index (0-100%), active anomalies, root-cause analysis (RCA), recommended mitigations, and execution audit log.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Sample Response**:
```json
{
  "success": true,
  "message": "Resilience Autopilot telemetry retrieved",
  "data": {
    "mode": "RECOMMEND",
    "resilienceScore": 98.6,
    "circuitBreakerState": "CLOSED",
    "circuitFailureRate": 0.0,
    "bufferedCalls": 10,
    "failedCalls": 0,
    "fallbackCacheActive": false,
    "trafficSheddingActive": false,
    "incidents": [],
    "recommendations": [],
    "recentAuditLogs": [
      {
        "actionId": "ACT-7A8B9C0D",
        "timestamp": "2026-11-28T21:06:03",
        "actionType": "CALIBRATE_CIRCUIT_BREAKER",
        "target": "marketgrid-product",
        "status": "SUCCESS"
      }
    ]
  }
}
```

### `POST /intelligence/autopilot/mode`
Switches the operating mode between `OBSERVE`, `RECOMMEND`, and `APPROVED_AUTOMATION`.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Request Body**:
```json
{
  "mode": "APPROVED_AUTOMATION"
}
```

### `POST /intelligence/autopilot/mitigate`
Manually or automatically applies a self-healing protocol.
- **Authorization**: `Bearer <JWT_TOKEN>` (Role: `ADMIN`)
- **Request Body**:
```json
{
  "actionType": "ENABLE_FALLBACK_CACHE",
  "target": "marketgrid-product",
  "reason": "Operator initiated catalog fallback cache"
}
```

---

## 5. Intent Engine API

### `POST /products/intent-search`
Parses plain-English product requests, extracts structured criteria, and ranks catalog items with explainable match breakdowns.
- **Authorization**: Public / Permitted to all users.
- **Request Body**:
```json
{
  "query": "Best developer laptop under 2000 with 32GB RAM"
}
```
- **Sample Response**:
```json
{
  "success": true,
  "message": "Intent analysis and catalog ranking executed",
  "data": {
    "query": "Best developer laptop under 2000 with 32GB RAM",
    "analysis": {
      "rawQuery": "Best developer laptop under 2000 with 32GB RAM",
      "extractedCategory": "Computers & Laptops",
      "extractedBudgetMax": 2000.0,
      "extractedBudgetMin": null,
      "extractedSpecs": ["32GB RAM"],
      "targetUseCase": "Software Engineering & Development",
      "sentiment": "High Purchase Intent"
    },
    "totalMatches": 13,
    "matches": [
      {
        "product": {
          "id": 2,
          "name": "Apex Pro Developer Ultrabook 16",
          "category": "Computers & Laptops",
          "price": 1899.0,
          "quantity": 15
        },
        "matchScore": 99,
        "satisfactionChecks": [
          {
            "criterion": "Budget Limit",
            "satisfied": true,
            "detail": "$1899.00 is within your $2000.00 limit ($101.00 buffer)"
          },
          {
            "criterion": "Category Match",
            "satisfied": true,
            "detail": "Exact match for Computers & Laptops"
          },
          {
            "criterion": "Specification",
            "satisfied": true,
            "detail": "Delivers requested spec: 32GB RAM"
          },
          {
            "criterion": "Use-Case Optimization",
            "satisfied": true,
            "detail": "Engineered specifically for engineering and developer workloads"
          }
        ],
        "rationale": "Recommended with 99% alignment to your intent. Matches requested category perfectly. Priced comfortably under your limit at $1899.00.",
        "tradeoffs": "Premium performance tier with higher initial capital investment."
      }
    ]
  }
}
```
