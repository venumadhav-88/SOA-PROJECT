# MARKETGRID TRUST LEDGER: IMMUTABLE AUDIT TRAIL REPORT

## 1. Feature Purpose
The MarketGrid Trust Ledger is a cryptographically chained, append-only event store that provides zero-trust traceability across all commerce operations, inventory mutations, merchant profile updates, chaos experiments, and autopilot mitigations.

---

## 2. Visual Representation & Browser Verification

![MarketGrid Trust Ledger](/qa_trust_ledger.png)

### Key UI Features
- **Cryptographic Verification Status Banner**:
  - Highlights `100% UNTAMPERED` chain integrity status.
  - Displays total blocks verified, hashing algorithm (`SHA-256 Chained`), and current Ledger Head Hash.
  - Interactive "Verify Cryptographic Chain" button that triggers live on-demand chain verification.
- **Search & Filter Controls**:
  - Search input filtering by Correlation ID, Event Type, Actor, or Hash signature.
  - Category filter pills: `All Events`, `Commerce & Orders`, `Chaos Simulations`, `Autopilot Actions`, `IAM & System`.
- **Event Stream Table**:
  - Displays Event ID, Timestamp, Event Type pill with domain color coding, Correlation ID, Actor & Role, Target Entity & ID, and truncated SHA-256 block hash.
- **Cryptographic Event Proof Modal**:
  - Clicking any event row opens a detailed proof modal showing the current block SHA-256 signature, previous block parent hash, actor credentials, and pretty-printed JSON payload.

---

## 3. Backend Implementation & Cryptographic Chaining
- **Location**: `com.marketgrid.order.intelligence.service.TrustLedgerService`
- **Persistence**: `trust_ledger_events` table in `marketgrid_order` database.
- **Hashing Formula**:
  $$H_n = \text{SHA-256}(H_{n-1} + \text{eventId} + \text{correlationId} + \text{timestamp} + \text{eventType} + \text{payloadJson})$$
- **Genesis Block**: Seeded with genesis parent hash `0000000000000000000000000000000000000000000000000000000000000000`.
- **Integrity Verification**: `verifyChainIntegrity()` method walks the chain from ID 1 to $N$, re-computing SHA-256 hashes at every step and asserting $H_{n-1} = H_{\text{prev}}$ and $H_n = \text{computed}$.
- **Commerce Hook**: `OrderService.createOrder` and `OrderService.updateOrderStatus` automatically record tamper-evident events with unique correlation IDs upon transaction completion.
