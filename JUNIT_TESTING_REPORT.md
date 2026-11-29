# MarketGrid Microservices — JUnit 5 Testing Suite Report

**Platform:** MarketGrid Microservices Architecture  
**Frameworks:** JUnit 5 (Jupiter), Spring Boot Test (3.2.x), Mockito, AssertJ, Spring MockMvc  
**Execution Status:** **76 Tests Run • 76 Passed • 0 Failures • 0 Errors • 0 Skipped**  
**Date:** November 29, 2026  

---

## 1. Executive Summary

A comprehensive, production-grade JUnit 5 testing suite has been implemented across the MarketGrid platform. The suite validates core domain logic, REST API contracts, security tokens, inter-service interactions, data validations, and advanced MarketGrid 3.0 intelligence capabilities (Autonomous Trust Ledger, Chaos Lab, Intent Engine).

---

## 2. Test Execution Breakdown by Service

```
========================================================================================
MODULE                  TEST CLASS                   TESTS    STATUS    ELAPSED
========================================================================================
marketgrid-user         UserServiceTest              10       PASSED    0.084s
                        UserControllerTest           7        PASSED    1.397s
                        JwtUtilTest                  4        PASSED    0.399s
                        ----------------------------------------------------------------
                        Subtotal:                    21       100% Pass 1.880s
----------------------------------------------------------------------------------------
marketgrid-product      ProductServiceTest           11       PASSED    0.025s
                        ProductControllerTest        6        PASSED    1.409s
                        IntentEngineServiceTest      2        PASSED    0.105s
                        ----------------------------------------------------------------
                        Subtotal:                    19       100% Pass 1.539s
----------------------------------------------------------------------------------------
marketgrid-vendor       VendorServiceTest            10       PASSED    0.066s
                        VendorControllerTest         4        PASSED    1.452s
                        ----------------------------------------------------------------
                        Subtotal:                    14       100% Pass 1.518s
----------------------------------------------------------------------------------------
marketgrid-order        OrderServiceTest             10       PASSED    0.037s
                        OrderControllerTest          4        PASSED    1.307s
                        TrustLedgerServiceTest       4        PASSED    0.025s
                        ChaosLabServiceTest          3        PASSED    0.185s
                        ----------------------------------------------------------------
                        Subtotal:                    21       100% Pass 1.554s
----------------------------------------------------------------------------------------
marketgrid-gateway      SecurityConfigTest           1        PASSED    0.426s
                        ----------------------------------------------------------------
                        Subtotal:                    1        100% Pass 0.426s
========================================================================================
TOTAL                   All Modules                  76       100% Pass 6.917s
========================================================================================
```

---

## 3. Detailed Test Catalog

### 3.1 `marketgrid-user` (21 Tests)
- **`UserServiceTest` (10 tests)**:
  - `signup_Success`: Password hashing and entity persistence.
  - `signup_EmailAlreadyExists_ThrowsException`: Duplicate email constraint.
  - `login_Success`: BCrypt password match & JWT token generation.
  - `login_InvalidPassword_ThrowsException`: Invalid credentials handling.
  - `login_UserNotFound_ThrowsException`: Unregistered email handling.
  - `getUserByEmail_Success`: Email query resolution.
  - `getUserByEmail_NotFound_ThrowsException`: 404 domain exception.
  - `getAllUsers_ReturnsList`: Administrative user enumeration.
  - `updateUser_Success`: Updating profile fields and optional password re-hashing.
  - `deleteUser_Success`: Deleting user record.
- **`UserControllerTest` (7 tests)**:
  - `POST /users/signup` (201 Created): Successful registration.
  - `POST /users/signup` (403 Forbidden): Rejection of illegal client-side `ADMIN` registration.
  - `POST /users/login` (200 OK): Login with JWT returned in payload.
  - `GET /users/by-email` (200 OK): Profile lookup with password stripped.
  - `GET /users` (200 OK): Admin-authenticated user list.
  - `PUT /users/{id}` (200 OK): Admin-authenticated user modification.
  - `DELETE /users/{id}` (200 OK): Admin-authenticated user deletion.
- **`JwtUtilTest` (4 tests)**:
  - `generateToken_Success`: Header, payload, and signature generation.
  - `getEmailFromToken_ExtractsCorrectEmail`: Subject extraction.
  - `validateToken_Success`: Token verification with signing key.
  - `validateToken_TamperedToken_ThrowsException`: Rejection of corrupted signature.

---

### 3.2 `marketgrid-product` (19 Tests)
- **`ProductServiceTest` (11 tests)**:
  - `createProduct_Success`: Creation of product with `imageUrl`.
  - `getAllProducts_ReturnsList`: Full catalog retrieval.
  - `searchProducts_ReturnsMatchingItems`: Case-insensitive title searching.
  - `getProductsByCategory_Success`: Filter by category.
  - `updateProduct_WithImageUrl_Success`: Mutation of details and `imageUrl`.
  - `reduceStock_Success`: Decrement stock upon order.
  - `reduceStock_InsufficientStock_ThrowsException`: Negative stock protection.
  - `getProductById_NotFound_ThrowsException`: Product 404 check.
  - `deleteProduct_Success`: Deletion of SKU.
  - `deleteProduct_NotFound_ThrowsException`: Delete non-existent product.
  - `getProductsByVendorId_Success`: Isolation of vendor products.
- **`ProductControllerTest` (6 tests)**:
  - `GET /products`: Endpoint retrieval.
  - `GET /products?search=...`: Search query mapping.
  - `GET /products?category=...`: Category filter query.
  - `GET /products/{id}`: Single product fetch.
  - `POST /products`: Admin creation with vendor association.
  - `PUT /products/{id}`: Modification endpoint.
- **`IntentEngineServiceTest` (2 tests)**:
  - `parseIntent_ExtractsBudgetAndCategory`: Natural language budget cap extraction (`under $1500`) and use case mapping.
  - `executeIntentSearch_ScoresAndRanksMatches`: Scoring catalog candidates and returning explanation rationale.

---

### 3.3 `marketgrid-vendor` (14 Tests)
- **`VendorServiceTest` (10 tests)**:
  - `createVendor_Success`: New merchant profile creation.
  - `createVendor_DuplicateEmail_ThrowsException`: Duplicate merchant prevention.
  - `getVendorById_Success`: Query by merchant ID.
  - `getVendorById_NotFound_ThrowsException`: Missing merchant error.
  - `getVendorByEmail_Success`: Authenticated user email lookup.
  - `getAllVendors_ReturnsList`: Full merchant portfolio.
  - `searchVendors_Success`: Searching merchants by business name.
  - `updateVendor_Success`: Address and profile updates.
  - `deleteVendor_Success`: Vendor removal.
  - `deleteVendor_NotFound_ThrowsException`: Error on deleting non-existent vendor.
- **`VendorControllerTest` (4 tests)**:
  - `GET /vendors`: Admin merchant listing.
  - `POST /vendors`: Merchant registration linked to authenticated JWT subject.
  - `GET /vendors/{id}`: Merchant profile inspection.
  - `GET /vendors/by-email`: Resolution endpoint for inter-service communication.

---

### 3.4 `marketgrid-order` (21 Tests)
- **`OrderServiceTest` (10 tests)**:
  - `getOrderById_Success`: Fetching order details.
  - `getOrderById_NotFound_ThrowsException`: 404 validation.
  - `createOrder_InvalidQuantity_ThrowsException`: Zero or negative quantity rejection.
  - `productServiceFallback_HandlesFailure`: Resilience4j circuit breaker fallback execution.
  - `getAllOrders_ReturnsList`: Administrative order aggregation.
  - `getOrdersByUserId_Success`: Customer order history.
  - `getOrdersByUserIdAndStatus_Success`: Filtering orders by status.
  - `updateOrderStatus_Success`: Status lifecycle transitions with Trust Ledger logging.
  - `deleteOrder_Success`: Order deletion.
  - `deleteOrder_NotFound_ThrowsException`: Non-existent order error.
- **`OrderControllerTest` (4 tests)**:
  - `GET /orders`: Admin retrieval.
  - `POST /orders`: Order placement.
  - `GET /orders/{id}`: Order lookup.
  - `PUT /orders/{id}/status`: Order status modification endpoint.
- **`TrustLedgerServiceTest` (4 tests)**:
  - `computeSha256_Deterministic`: Cryptographic SHA-256 consistency.
  - `verifyChainIntegrity_ValidChain`: Chain audit verification (`chainValid: true`).
  - `verifyChainIntegrity_DetectsTampering`: Tamper detection when block payload or hash is mutated.
  - `appendEvent_Success`: Block linking via `previousHash`.
- **`ChaosLabServiceTest` (3 tests)**:
  - `getHistory_Success`: Retrieval of past experiments.
  - `getActiveExperimentStatus_Idle`: Status when idle.
  - `startExperiment_Success`: Injection probe initiation and automated ledger logging.

---

### 3.5 `marketgrid-gateway` (1 Test)
- **`SecurityConfigTest` (1 test)**:
  - `corsConfigurationSource_PermitsExpectedMethods`: Reactive CORS policy verification for WebFlux Gateway.

---

## 4. How to Run Tests

### Run all tests across the entire platform:
```powershell
@("marketgrid-user", "marketgrid-product", "marketgrid-vendor", "marketgrid-order", "marketgrid-gateway") | ForEach-Object {
    mvn test -f "backend/$_/pom.xml"
}
```

### Run tests for an individual microservice:
```powershell
mvn test -f backend/marketgrid-user/pom.xml
mvn test -f backend/marketgrid-product/pom.xml
mvn test -f backend/marketgrid-vendor/pom.xml
mvn test -f backend/marketgrid-order/pom.xml
mvn test -f backend/marketgrid-gateway/pom.xml
```
