package com.marketgrid.order.intelligence.service;

import com.marketgrid.order.intelligence.entity.TrustLedgerEvent;
import com.marketgrid.order.intelligence.repository.TrustLedgerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TrustLedgerServiceTest {

    @Mock
    private TrustLedgerRepository repository;

    @InjectMocks
    private TrustLedgerService trustLedgerService;

    private static final String GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";

    @Test
    @DisplayName("Should produce consistent SHA-256 hash for identical input")
    void computeSha256_Deterministic() {
        String hash1 = TrustLedgerService.computeSha256("MarketGrid-Trust-Ledger-Block-0");
        String hash2 = TrustLedgerService.computeSha256("MarketGrid-Trust-Ledger-Block-0");

        assertThat(hash1).isNotBlank();
        assertThat(hash1).hasSize(64); // 256 bits = 64 hex chars
        assertThat(hash1).isEqualTo(hash2);
    }

    @Test
    @DisplayName("Should verify chain integrity as valid when all blocks and hashes match")
    void verifyChainIntegrity_ValidChain() {
        LocalDateTime now = LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS);
        String eventId = "EVT-101";
        String corrId = "CORR-101";
        String payload = "{\"status\":\"PLACED\"}";
        String timeStr = now.toString();

        String blockHash = TrustLedgerService.computeSha256(GENESIS_HASH + eventId + corrId + timeStr + "ORDER_PLACED" + payload);

        TrustLedgerEvent event = new TrustLedgerEvent(
                eventId, now, corrId, "ORDER_PLACED",
                "customer@marketgrid.com", "USER", "Order", "1",
                payload, GENESIS_HASH, blockHash
        );
        event.setId(1L);

        List<TrustLedgerEvent> chain = new ArrayList<>(List.of(event));
        when(repository.findAll()).thenReturn(chain);

        Map<String, Object> audit = trustLedgerService.verifyChainIntegrity();

        assertThat(audit.get("chainValid")).isEqualTo(true);
        assertThat(audit.get("totalBlocksVerified")).isEqualTo(1);
        assertThat(audit.get("algorithm")).isEqualTo("SHA-256");
        assertThat((String) audit.get("statusMessage")).contains("100% intact and untampered");
    }

    @Test
    @DisplayName("Should detect cryptographic tampering when block payload or hash is modified (Negative Test)")
    void verifyChainIntegrity_DetectsTampering() {
        LocalDateTime now = LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS);
        String eventId = "EVT-102";
        String corrId = "CORR-102";
        String payload = "{\"amount\":100.00}";
        String timeStr = now.toString();

        String genuineHash = TrustLedgerService.computeSha256(GENESIS_HASH + eventId + corrId + timeStr + "PAYMENT" + payload);

        // Attacker attempts to tamper with payload without valid private key / hash recalculation
        TrustLedgerEvent tamperedEvent = new TrustLedgerEvent(
                eventId, now, corrId, "PAYMENT",
                "customer@marketgrid.com", "USER", "Payment", "1",
                "{\"amount\":99999.00}", GENESIS_HASH, genuineHash
        );
        tamperedEvent.setId(1L);

        when(repository.findAll()).thenReturn(new ArrayList<>(List.of(tamperedEvent)));

        Map<String, Object> audit = trustLedgerService.verifyChainIntegrity();

        assertThat(audit.get("chainValid")).isEqualTo(false);
        assertThat(audit.get("brokenAtEventId")).isEqualTo(eventId);
        assertThat((String) audit.get("statusMessage")).contains("Cryptographic tamper detected");
    }

    @Test
    @DisplayName("Should append new event and link previous block hash correctly")
    void appendEvent_Success() {
        TrustLedgerEvent prevBlock = new TrustLedgerEvent();
        prevBlock.setId(1L);
        prevBlock.setCurrentHash("abc123previoushash45678901234567890123456789012345678901234567890");

        when(repository.findTopByOrderByIdDesc()).thenReturn(java.util.Optional.of(prevBlock));
        when(repository.save(any(TrustLedgerEvent.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TrustLedgerEvent saved = trustLedgerService.appendEvent(
                "STOCK_REDUCED",
                "service@marketgrid.internal",
                "SYSTEM",
                "Product",
                "15",
                "CORR-STK-15",
                Map.of("reducedBy", 2, "remainingStock", 23)
        );

        assertThat(saved).isNotNull();
        assertThat(saved.getEventType()).isEqualTo("STOCK_REDUCED");
        assertThat(saved.getPreviousHash()).isEqualTo("abc123previoushash45678901234567890123456789012345678901234567890");
        assertThat(saved.getCurrentHash()).isNotBlank();
        verify(repository, times(1)).save(any(TrustLedgerEvent.class));
    }
}
