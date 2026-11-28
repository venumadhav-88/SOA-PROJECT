# MARKETGRID CHAOS LAB: FAULT INJECTION & RESILIENCE REPORT

## 1. Feature Purpose
The MarketGrid Chaos Lab enables engineers and administrators to inject controlled latency, simulate microservice outages, and generate high-concurrency traffic bursts to verify the platform's self-healing capabilities before encountering real-world production outages.

---

## 2. Visual Representation & Browser Verification

![MarketGrid Chaos Lab](/qa_chaos_lab.png)

### Key UI Features
- **Experiment Configuration Wizard**:
  - Target selector (`marketgrid-product`, `marketgrid-order`, `marketgrid-vendor`, `marketgrid-user`).
  - Experiment types (`LATENCY_INJECTION`, `SERVICE_DOWN_SIMULATION`, `TRAFFIC_SPIKE`, `CIRCUIT_TRIP_TEST`).
  - Sliders for Latency (500ms - 8000ms), Intensity (10% - 100%), and Duration (10s - 60s).
- **Blast Radius & Safety Boundaries**:
  - Explains isolation boundaries to operators before execution.
  - Highlights the automatic 60-second ceiling timeout ensuring zero persistent production disruption.
- **Active Experiment Telemetry**:
  - Countdown clock with real-time seconds remaining.
  - Injected requests counter, successful requests, and simulated drops.
  - Circuit Breaker Tripped indicator (`CLOSED` vs `TRIPPED`).
  - Emergency Stop / "ABORT EXPERIMENT" button for immediate manual cancellation.
- **Historical Reports Table**:
  - Persists all past experiments in PostgreSQL with duration, requests passed/failed, and calculated resilience score (0 - 100%).

---

## 3. Backend Implementation Details
- **Location**: `com.marketgrid.order.intelligence.service.ChaosLabService`
- **Persistence**: `chaos_experiments` table in `marketgrid_order` database managed via Spring Data JPA.
- **Concurrency & Safety**:
  - Uses `AtomicBoolean` to prevent concurrent colliding chaos tests.
  - Runs a dual-thread scheduled executor (`ScheduledExecutorService`):
    - Ticker thread updating live telemetry every 1 second.
    - Safety timer thread executing automatic expiry upon reaching `durationSeconds`.
- **Trust Ledger Integration**: Automatically records `CHAOS_EXPERIMENT_INITIATED`, `CHAOS_EXPERIMENT_TERMINATED`, and `CHAOS_EXPERIMENT_ABORTED` into the cryptographic Trust Ledger.
