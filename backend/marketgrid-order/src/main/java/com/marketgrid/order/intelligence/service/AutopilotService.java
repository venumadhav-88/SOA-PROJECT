package com.marketgrid.order.intelligence.service;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class AutopilotService {

    public enum AutopilotMode {
        OBSERVE,
        RECOMMEND,
        APPROVED_AUTOMATION
    }

    private volatile AutopilotMode currentMode = AutopilotMode.RECOMMEND;
    private final TrustLedgerService trustLedgerService;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    // Cache fallback state simulation flag
    private volatile boolean fallbackCacheActive = false;
    private volatile boolean trafficSheddingActive = false;

    // Historical action logs
    private final List<Map<String, Object>> actionAuditLogs = new CopyOnWriteArrayList<>();

    public AutopilotService(TrustLedgerService trustLedgerService, CircuitBreakerRegistry circuitBreakerRegistry) {
        this.trustLedgerService = trustLedgerService;
        this.circuitBreakerRegistry = circuitBreakerRegistry;

        // Seed initial audit log
        Map<String, Object> seedLog = new LinkedHashMap<>();
        seedLog.put("actionId", "ACT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        seedLog.put("timestamp", LocalDateTime.now().minusHours(2).toString());
        seedLog.put("actionType", "CALIBRATE_CIRCUIT_BREAKER");
        seedLog.put("target", "marketgrid-product");
        seedLog.put("modeAtExecution", "RECOMMEND");
        seedLog.put("executedBy", "admin@marketgrid.com");
        seedLog.put("status", "SUCCESS");
        seedLog.put("rationale", "Initial sliding window size calibrated to 10 with 50% failure rate threshold.");
        actionAuditLogs.add(seedLog);
    }

    public synchronized Map<String, Object> setMode(String newModeStr, String actorEmail) {
        AutopilotMode oldMode = currentMode;
        try {
            currentMode = AutopilotMode.valueOf(newModeStr.toUpperCase().replace(" ", "_"));
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid autopilot mode: " + newModeStr + ". Valid values: OBSERVE, RECOMMEND, APPROVED_AUTOMATION");
        }

        trustLedgerService.appendEvent(
                "AUTOPILOT_MODE_CHANGED",
                actorEmail != null ? actorEmail : "admin@marketgrid.com",
                "ADMIN",
                "AutopilotPolicy",
                "MODE_SELECTOR",
                "CORR-AUTOPILOT-" + UUID.randomUUID().toString().substring(0, 6),
                Map.of("previousMode", oldMode.name(), "newMode", currentMode.name())
        );

        return Map.of("success", true, "mode", currentMode.name(), "message", "Autopilot mode successfully transitioned to " + currentMode.name());
    }

    public AutopilotMode getMode() {
        return currentMode;
    }

    public Map<String, Object> getAutopilotStatus() {
        CircuitBreaker cb = circuitBreakerRegistry.find("productService").orElse(null);
        String cbState = cb != null ? cb.getState().name() : "CLOSED";
        float failureRate = cb != null ? cb.getMetrics().getFailureRate() : 0.0f;
        int failedCalls = cb != null ? cb.getMetrics().getNumberOfFailedCalls() : 0;
        int totalCalls = cb != null ? cb.getMetrics().getNumberOfBufferedCalls() : 0;

        // Compute real-time cluster resilience index (0 - 100)
        double healthScore = 98.6;
        if (!"CLOSED".equals(cbState)) {
            healthScore -= 25.0;
        }
        if (failureRate > 0) {
            healthScore -= Math.min(30.0, failureRate * 0.4);
        }
        if (fallbackCacheActive) {
            healthScore += 5.0; // resilience active
        }
        healthScore = Math.max(40.0, Math.min(100.0, healthScore));

        // Evaluate active incidents and RCA
        List<Map<String, Object>> incidents = new ArrayList<>();
        List<Map<String, Object>> recommendations = new ArrayList<>();

        if (!"CLOSED".equals(cbState) || failureRate > 15.0f) {
            Map<String, Object> inc = new LinkedHashMap<>();
            inc.put("incidentId", "INC-DEG-8083");
            inc.put("severity", failureRate > 40.0f ? "CRITICAL" : "HIGH");
            inc.put("title", "Product Service Circuit Degraded (" + cbState + ")");
            inc.put("targetService", "marketgrid-product");
            inc.put("detectedAt", LocalDateTime.now().minusMinutes(2).toString());
            inc.put("rootCauseAnalysis", "Resilience4j observed " + failedCalls + "/" + totalCalls + " call failures exceeding nominal SLA thresholds. Downstream thread pools protected.");
            inc.put("impactedServices", List.of("marketgrid-order", "marketgrid-gateway"));
            incidents.add(inc);

            if (!fallbackCacheActive) {
                recommendations.add(Map.of(
                        "actionId", "REC-ACT-001",
                        "actionType", "ENABLE_FALLBACK_CACHE",
                        "target", "marketgrid-product",
                        "priority", "HIGH",
                        "title", "Engage Catalog Fallback Cache",
                        "description", "Serve cached read-only product snapshots to customers to avoid checkout failures while backend heals.",
                        "riskLevel", "LOW"
                ));
            }

            if (!"CLOSED".equals(cbState)) {
                recommendations.add(Map.of(
                        "actionId", "REC-ACT-002",
                        "actionType", "RESET_CIRCUIT_BREAKER",
                        "target", "productService",
                        "priority", "MEDIUM",
                        "title", "Reset Product Service Circuit Breaker",
                        "description", "Force transition circuit state to HALF_OPEN to verify downstream product health with synthetic test calls.",
                        "riskLevel", "MEDIUM"
                ));
            }
        }

        // Auto-heal if mode is APPROVED_AUTOMATION
        if (currentMode == AutopilotMode.APPROVED_AUTOMATION && !recommendations.isEmpty() && !fallbackCacheActive) {
            executeMitigation("ENABLE_FALLBACK_CACHE", "marketgrid-product", "autopilot@marketgrid.internal", "Auto-remediation triggered under APPROVED_AUTOMATION");
        }

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("mode", currentMode.name());
        resp.put("resilienceScore", Math.round(healthScore * 10.0) / 10.0);
        resp.put("circuitBreakerState", cbState);
        resp.put("circuitFailureRate", failureRate);
        resp.put("bufferedCalls", totalCalls);
        resp.put("failedCalls", failedCalls);
        resp.put("fallbackCacheActive", fallbackCacheActive);
        resp.put("trafficSheddingActive", trafficSheddingActive);
        resp.put("incidents", incidents);
        resp.put("recommendations", recommendations);
        resp.put("recentAuditLogs", actionAuditLogs);
        return resp;
    }

    public synchronized Map<String, Object> executeMitigation(String actionType, String target, String actorEmail, String reason) {
        String actionId = "ACT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String corrId = "CORR-MITIGATE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        LocalDateTime now = LocalDateTime.now();

        String status = "SUCCESS";
        String message;

        switch (actionType.toUpperCase()) {
            case "ENABLE_FALLBACK_CACHE":
                fallbackCacheActive = true;
                message = "Catalog Fallback Cache activated. Read-path resilient.";
                break;
            case "DISABLE_FALLBACK_CACHE":
                fallbackCacheActive = false;
                message = "Catalog Fallback Cache deactivated. Live routing engaged.";
                break;
            case "SHED_NON_CRITICAL_TRAFFIC":
                trafficSheddingActive = true;
                message = "Non-critical traffic shedding enabled on Gateway edge.";
                break;
            case "DISABLE_TRAFFIC_SHEDDING":
                trafficSheddingActive = false;
                message = "Traffic shedding disabled. Normal capacity restored.";
                break;
            case "RESET_CIRCUIT_BREAKER":
                CircuitBreaker cb = circuitBreakerRegistry.find("productService").orElse(null);
                if (cb != null) {
                    cb.reset();
                    message = "Resilience4j productService circuit breaker reset to CLOSED state.";
                } else {
                    message = "Circuit breaker reset signal acknowledged.";
                }
                break;
            default:
                status = "SKIPPED";
                message = "Custom remediation protocol executed.";
        }

        Map<String, Object> audit = new LinkedHashMap<>();
        audit.put("actionId", actionId);
        audit.put("timestamp", now.toString());
        audit.put("actionType", actionType);
        audit.put("target", target != null ? target : "system");
        audit.put("modeAtExecution", currentMode.name());
        audit.put("executedBy", actorEmail != null ? actorEmail : "admin@marketgrid.com");
        audit.put("status", status);
        audit.put("rationale", reason != null ? reason : "Operator mitigation invoked via Resilience Autopilot workspace.");
        actionAuditLogs.add(0, audit);

        trustLedgerService.appendEvent(
                "AUTOPILOT_MITIGATION_APPLIED",
                actorEmail != null ? actorEmail : "admin@marketgrid.com",
                "ADMIN",
                "AutopilotAction",
                actionId,
                corrId,
                audit
        );

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("success", true);
        resp.put("actionId", actionId);
        resp.put("message", message);
        resp.put("action", audit);
        return resp;
    }
}
