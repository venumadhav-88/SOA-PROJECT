package com.marketgrid.order.intelligence.service;

import com.marketgrid.order.intelligence.entity.ChaosExperiment;
import com.marketgrid.order.intelligence.repository.ChaosExperimentRepository;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ChaosLabServiceTest {

    @Mock
    private ChaosExperimentRepository repository;

    @Mock
    private TrustLedgerService trustLedgerService;

    @Mock
    private CircuitBreakerRegistry circuitBreakerRegistry;

    @Mock
    private CircuitBreaker circuitBreaker;

    @InjectMocks
    private ChaosLabService chaosLabService;

    @BeforeEach
    void setUp() {
        lenient().when(circuitBreakerRegistry.circuitBreaker(anyString())).thenReturn(circuitBreaker);
    }

    @Test
    @DisplayName("Should retrieve experiment history sorted")
    void getHistory_Success() {
        ChaosExperiment exp = new ChaosExperiment();
        exp.setExperimentId("CHAOS-001");
        exp.setName("Latency Probe");
        exp.setStatus("COMPLETED");

        when(repository.findAllByOrderByStartedAtDesc()).thenReturn(List.of(exp));

        List<ChaosExperiment> history = chaosLabService.getHistory();

        assertThat(history).hasSize(1);
        assertThat(history.get(0).getExperimentId()).isEqualTo("CHAOS-001");
    }

    @Test
    @DisplayName("Should return active experiment status idle when no experiment running")
    void getActiveExperimentStatus_Idle() {
        Map<String, Object> status = chaosLabService.getActiveExperimentStatus();

        assertThat(status).isNotNull();
        assertThat(status.get("isRunning")).isEqualTo(false);
    }

    @Test
    @DisplayName("Should successfully launch a latency injection chaos experiment")
    void startExperiment_Success() {
        when(repository.save(any(ChaosExperiment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Map<String, Object> response = chaosLabService.startExperiment(
                "Product Service Latency Test",
                "marketgrid-product",
                "LATENCY_INJECTION",
                50,
                2000,
                15,
                "admin@marketgrid.com"
        );

        assertThat(response).isNotNull();
        assertThat(response.get("success")).isEqualTo(true);
        ChaosExperiment exp = (ChaosExperiment) response.get("experiment");
        assertThat(exp).isNotNull();
        assertThat(exp.getStatus()).isEqualTo("RUNNING");
        assertThat(exp.getExperimentId()).isNotBlank();

        // Verify ledger event was recorded
        verify(trustLedgerService, atLeastOnce()).appendEvent(
                eq("CHAOS_EXPERIMENT_INITIATED"),
                eq("admin@marketgrid.com"),
                eq("ADMIN"),
                eq("ChaosLab"),
                anyString(),
                anyString(),
                anyMap()
        );

        // Clean up experiment
        chaosLabService.abortExperiment(exp.getExperimentId(), "admin@marketgrid.com");
    }
}
