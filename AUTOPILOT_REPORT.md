# MARKETGRID RESILIENCE AUTOPILOT: INTELLIGENT RECOVERY REPORT

## 1. Feature Purpose
MarketGrid Resilience Autopilot provides automated, intelligent recovery for microservices. It bridges the gap between passive alerting and active remediation by diagnosing SLA anomalies, generating actionable root-cause analysis (RCA), and executing prophylactic circuit breaking or fallback caching.

---

## 2. Visual Representation & Browser Verification

![MarketGrid Resilience Autopilot](/qa_resilience_autopilot.png)

### Key UI Features
- **3-Mode Operational Switcher**:
  - `OBSERVE`: Passive telemetry capture and baseline calibration.
  - `RECOMMEND`: Guided human-in-the-loop approval with 1-click execution.
  - `APPROVED_AUTOMATION`: Self-healing autonomous remediation without manual delays.
- **Resilience Telemetry Dashboard**:
  - Autopilot Health Index (98.6%).
  - Operating mode indicator.
  - Catalog Cache Fallback status (`STANDBY` vs `ENGAGED`).
  - Ingress Traffic Shedding status (`STANDBY` vs `ACTIVE`).
- **Proactive Mitigation Overrides**:
  - One-click buttons to "Engage Fallback Cache", "Reset Circuit Breaker", and "Shed Ingress Traffic".
- **Incident Diagnostics & RCA**:
  - Displays detected incidents with target microservice, detected timestamp, impact severity (`HIGH`/`CRITICAL`), and root-cause analysis.
- **Action Execution Audit Log**:
  - Full tabular log of all executed mitigations, target microservice, operating mode at execution, and initiator.

---

## 3. Backend Implementation Details
- **Location**: `com.marketgrid.order.intelligence.service.AutopilotService`
- **Anomaly Detection**: Evaluates Resilience4j circuit breaker sliding window metrics, inter-service call failure rates, and downstream latency spikes.
- **Self-Healing Loop**:
  - In `APPROVED_AUTOMATION` mode, automatically engages read-only fallback caching when error rates cross nominal thresholds.
  - Proactively opens circuit breakers to prevent thread pool exhaustion.
- **Trust Ledger Integration**: Every mode change and mitigation action appends an immutable record with a unique correlation ID to the Trust Ledger.
