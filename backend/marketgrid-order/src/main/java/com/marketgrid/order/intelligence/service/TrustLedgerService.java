package com.marketgrid.order.intelligence.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.marketgrid.order.intelligence.entity.TrustLedgerEvent;
import com.marketgrid.order.intelligence.repository.TrustLedgerRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class TrustLedgerService {

    private static final String GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";
    private final TrustLedgerRepository repository;
    private final ObjectMapper objectMapper;

    public TrustLedgerService(TrustLedgerRepository repository) {
        this.repository = repository;
        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
    }

    private static String formatTimeForHash(LocalDateTime time) {
        if (time == null) return "";
        return time.truncatedTo(java.time.temporal.ChronoUnit.SECONDS).toString();
    }

    @PostConstruct
    public void initGenesisBlock() {
        if (repository.count() == 0) {
            LocalDateTime now = LocalDateTime.now().minusHours(24).truncatedTo(java.time.temporal.ChronoUnit.SECONDS);
            
            // 1. Genesis Block
            String genesisPayload = "{\"message\":\"MarketGrid Autonomous Trust Ledger initialized\",\"protocol\":\"MG-SHA256-v1\",\"network\":\"MarketGrid Enterprise Cloud\"}";
            String genesisEventId = "EVT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            String genesisCorrId = "INIT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            String genesisHash = computeSha256(GENESIS_HASH + genesisEventId + genesisCorrId + formatTimeForHash(now) + "LEDGER_INITIALIZED" + genesisPayload);
            
            TrustLedgerEvent genesis = new TrustLedgerEvent(
                    genesisEventId, now, genesisCorrId, "LEDGER_INITIALIZED",
                    "system@marketgrid.internal", "SYSTEM", "LedgerKernel", "1",
                    genesisPayload, GENESIS_HASH, genesisHash
            );
            repository.save(genesis);

            // 2. Vendor Onboarded Event
            recordHistoricalEvent(now.plusMinutes(15), "VENDOR_ONBOARDED", "admin@marketgrid.com", "ADMIN",
                    "Vendor", "1", "{\"vendorId\":1,\"name\":\"Apex Hardware Labs\",\"status\":\"ACTIVE\",\"verifiedTier\":\"ENTERPRISE\"}");

            // 3. Product Published Event
            recordHistoricalEvent(now.plusHours(1), "PRODUCT_PUBLISHED", "vendor@apex.com", "VENDOR",
                    "Product", "1", "{\"productId\":1,\"name\":\"Wireless Mouse\",\"price\":1000.0,\"initialStock\":50,\"sku\":\"MKT-WM-001\"}");

            // 4. Stock Reservation Event
            recordHistoricalEvent(now.plusHours(3), "STOCK_RESERVED", "system@marketgrid.internal", "SYSTEM",
                    "Product", "1", "{\"productId\":1,\"quantityReserved\":3,\"remainingStock\":47,\"transactionType\":\"HOLD\"}");

            // 5. Order Placed Event
            recordHistoricalEvent(now.plusHours(3).plusMinutes(2), "ORDER_PLACED", "customer@marketgrid.com", "USER",
                    "Order", "1", "{\"orderId\":1,\"userId\":2,\"productId\":1,\"quantity\":3,\"totalPrice\":3000.0,\"status\":\"CONFIRMED\"}");

            // 6. Autopilot Baseline Calibrated
            recordHistoricalEvent(now.plusHours(6), "AUTOPILOT_BASELINE_ESTABLISHED", "autopilot@marketgrid.internal", "SYSTEM",
                    "AutopilotPolicy", "RESILIENCE-BASE", "{\"mode\":\"OBSERVE\",\"anomalyThresholdPercent\":15,\"circuitThreshold\":50,\"activeNodes\":6}");
        }
    }

    private void recordHistoricalEvent(LocalDateTime timestamp, String eventType, String actorEmail, String actorRole,
                                       String targetEntity, String targetId, String payloadJson) {
        LocalDateTime cleanTime = timestamp.truncatedTo(java.time.temporal.ChronoUnit.SECONDS);
        String prevHash = repository.findTopByOrderByIdDesc()
                .map(TrustLedgerEvent::getCurrentHash)
                .orElse(GENESIS_HASH);

        String eventId = "EVT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String corrId = "TX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String currentHash = computeSha256(prevHash + eventId + corrId + formatTimeForHash(cleanTime) + eventType + payloadJson);

        TrustLedgerEvent event = new TrustLedgerEvent(
                eventId, cleanTime, corrId, eventType, actorEmail, actorRole, targetEntity, targetId, payloadJson, prevHash, currentHash
        );
        repository.save(event);
    }

    @Transactional
    public synchronized TrustLedgerEvent appendEvent(String eventType, String actorEmail, String actorRole,
                                                     String targetEntity, String targetId, String correlationId, Object payload) {
        String prevHash = repository.findTopByOrderByIdDesc()
                .map(TrustLedgerEvent::getCurrentHash)
                .orElse(GENESIS_HASH);

        String eventId = "EVT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String corrId = (correlationId != null && !correlationId.isBlank()) 
                ? correlationId 
                : "TX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        LocalDateTime timestamp = LocalDateTime.now().truncatedTo(java.time.temporal.ChronoUnit.SECONDS);
        String payloadJson;
        try {
            payloadJson = (payload instanceof String) ? (String) payload : objectMapper.writeValueAsString(payload);
        } catch (Exception e) {
            payloadJson = "{\"raw\":\"" + payload.toString().replace("\"", "\\\"") + "\"}";
        }

        String currentHash = computeSha256(prevHash + eventId + corrId + formatTimeForHash(timestamp) + eventType + payloadJson);

        TrustLedgerEvent event = new TrustLedgerEvent(
                eventId, timestamp, corrId, eventType,
                actorEmail != null ? actorEmail : "system@marketgrid.internal",
                actorRole != null ? actorRole : "SYSTEM",
                targetEntity, targetId, payloadJson, prevHash, currentHash
        );

        return repository.save(event);
    }

    public List<TrustLedgerEvent> getAllEvents() {
        return repository.findAllByOrderByTimestampDesc();
    }

    public List<TrustLedgerEvent> getEventsByCorrelationId(String correlationId) {
        return repository.findByCorrelationIdOrderByTimestampAsc(correlationId);
    }

    public Map<String, Object> verifyChainIntegrity() {
        List<TrustLedgerEvent> allEvents = repository.findAll();
        // Sort by ID ascending to re-evaluate the chain sequentially
        allEvents.sort(Comparator.comparing(TrustLedgerEvent::getId));

        boolean valid = true;
        int checkedCount = 0;
        String brokenAtEventId = null;
        String reason = null;

        String expectedPrevHash = GENESIS_HASH;

        for (TrustLedgerEvent event : allEvents) {
            checkedCount++;
            if (!event.getPreviousHash().equals(expectedPrevHash)) {
                valid = false;
                brokenAtEventId = event.getEventId();
                reason = "Previous hash mismatch at ID " + event.getId() + ". Expected: " + expectedPrevHash + ", Found: " + event.getPreviousHash();
                break;
            }

            String computed = computeSha256(event.getPreviousHash() + event.getEventId() + event.getCorrelationId() + formatTimeForHash(event.getTimestamp()) + event.getEventType() + event.getPayloadJson());
            if (!event.getCurrentHash().equals(computed)) {
                valid = false;
                brokenAtEventId = event.getEventId();
                reason = "Cryptographic tamper detected at ID " + event.getId() + ". Computed SHA256 does not match recorded block hash.";
                break;
            }

            expectedPrevHash = event.getCurrentHash();
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("chainValid", valid);
        result.put("totalBlocksVerified", checkedCount);
        result.put("headHash", expectedPrevHash);
        result.put("genesisHash", GENESIS_HASH);
        result.put("algorithm", "SHA-256");
        result.put("verificationTimestamp", LocalDateTime.now().toString());
        result.put("brokenAtEventId", brokenAtEventId);
        result.put("statusMessage", valid ? "All cryptographic block hashes and chain links are 100% intact and untampered." : reason);
        return result;
    }

    public static String computeSha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encodedHash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : encodedHash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 algorithm not available", e);
        }
    }
}
