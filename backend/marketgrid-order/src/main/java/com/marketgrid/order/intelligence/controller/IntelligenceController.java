package com.marketgrid.order.intelligence.controller;

import com.marketgrid.order.config.JwtUtil;
import com.marketgrid.order.dto.ApiResponse;
import com.marketgrid.order.intelligence.entity.ChaosExperiment;
import com.marketgrid.order.intelligence.entity.TrustLedgerEvent;
import com.marketgrid.order.intelligence.service.AutopilotService;
import com.marketgrid.order.intelligence.service.ChaosLabService;
import com.marketgrid.order.intelligence.service.DigitalTwinService;
import com.marketgrid.order.intelligence.service.TrustLedgerService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/intelligence")
public class IntelligenceController {

    private final DigitalTwinService digitalTwinService;
    private final TrustLedgerService trustLedgerService;
    private final ChaosLabService chaosLabService;
    private final AutopilotService autopilotService;
    private final JwtUtil jwtUtil;

    public IntelligenceController(DigitalTwinService digitalTwinService,
                                  TrustLedgerService trustLedgerService,
                                  ChaosLabService chaosLabService,
                                  AutopilotService autopilotService,
                                  JwtUtil jwtUtil) {
        this.digitalTwinService = digitalTwinService;
        this.trustLedgerService = trustLedgerService;
        this.chaosLabService = chaosLabService;
        this.autopilotService = autopilotService;
        this.jwtUtil = jwtUtil;
    }

    private String getActorEmail(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                return jwtUtil.getEmailFromToken(header.substring(7));
            } catch (Exception ignored) {}
        }
        return "admin@marketgrid.com";
    }

    // ----------------------------------------------------
    // DIGITAL TWIN
    // ----------------------------------------------------
    @GetMapping("/digital-twin")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDigitalTwinTopology() {
        return ResponseEntity.ok(ApiResponse.success("Digital Twin Topology retrieved", digitalTwinService.getTopology()));
    }

    // ----------------------------------------------------
    // TRUST LEDGER
    // ----------------------------------------------------
    @GetMapping("/ledger/events")
    public ResponseEntity<ApiResponse<List<TrustLedgerEvent>>> getLedgerEvents(
            @RequestParam(required = false) String correlationId) {
        List<TrustLedgerEvent> events = (correlationId != null && !correlationId.isBlank())
                ? trustLedgerService.getEventsByCorrelationId(correlationId)
                : trustLedgerService.getAllEvents();
        return ResponseEntity.ok(ApiResponse.success("Trust Ledger events retrieved", events));
    }

    @GetMapping("/ledger/verify")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyLedgerIntegrity() {
        return ResponseEntity.ok(ApiResponse.success("Cryptographic chain verification completed", trustLedgerService.verifyChainIntegrity()));
    }

    @PostMapping("/ledger/event")
    public ResponseEntity<ApiResponse<TrustLedgerEvent>> recordCustomEvent(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        String eventType = (String) body.getOrDefault("eventType", "ADMIN_AUDIT_LOG");
        String targetEntity = (String) body.getOrDefault("targetEntity", "Infrastructure");
        String targetId = (String) body.getOrDefault("targetId", "CUSTOM");
        String correlationId = (String) body.get("correlationId");
        Object payload = body.getOrDefault("payload", Map.of("note", "Custom admin audit event"));

        TrustLedgerEvent event = trustLedgerService.appendEvent(
                eventType, getActorEmail(request), "ADMIN", targetEntity, targetId, correlationId, payload
        );
        return ResponseEntity.ok(ApiResponse.success("Event appended to immutable Trust Ledger", event));
    }

    // ----------------------------------------------------
    // CHAOS LAB
    // ----------------------------------------------------
    @PostMapping("/chaos/start")
    public ResponseEntity<ApiResponse<Map<String, Object>>> startChaosExperiment(
            @RequestBody Map<String, Object> body,
            HttpServletRequest request) {
        String name = (String) body.get("name");
        String targetService = (String) body.get("targetService");
        String experimentType = (String) body.get("experimentType");
        Integer intensityPercent = body.get("intensityPercent") != null ? Integer.valueOf(body.get("intensityPercent").toString()) : 50;
        Integer latencyMs = body.get("latencyMs") != null ? Integer.valueOf(body.get("latencyMs").toString()) : 2000;
        Integer durationSeconds = body.get("durationSeconds") != null ? Integer.valueOf(body.get("durationSeconds").toString()) : 20;

        Map<String, Object> result = chaosLabService.startExperiment(
                name, targetService, experimentType, intensityPercent, latencyMs, durationSeconds, getActorEmail(request)
        );
        return ResponseEntity.ok(ApiResponse.success("Chaos experiment initiated", result));
    }

    @PostMapping("/chaos/abort")
    public ResponseEntity<ApiResponse<Map<String, Object>>> abortChaosExperiment(
            @RequestBody(required = false) Map<String, String> body,
            HttpServletRequest request) {
        String expId = body != null ? body.get("experimentId") : null;
        Map<String, Object> result = chaosLabService.abortExperiment(expId, getActorEmail(request));
        return ResponseEntity.ok(ApiResponse.success("Chaos experiment abort signal processed", result));
    }

    @GetMapping("/chaos/active")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getActiveChaosExperiment() {
        return ResponseEntity.ok(ApiResponse.success("Active chaos status", chaosLabService.getActiveExperimentStatus()));
    }

    @GetMapping("/chaos/history")
    public ResponseEntity<ApiResponse<List<ChaosExperiment>>> getChaosHistory() {
        return ResponseEntity.ok(ApiResponse.success("Chaos history retrieved", chaosLabService.getHistory()));
    }

    // ----------------------------------------------------
    // RESILIENCE AUTOPILOT
    // ----------------------------------------------------
    @GetMapping("/autopilot/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAutopilotStatus() {
        return ResponseEntity.ok(ApiResponse.success("Resilience Autopilot telemetry retrieved", autopilotService.getAutopilotStatus()));
    }

    @PostMapping("/autopilot/mode")
    public ResponseEntity<ApiResponse<Map<String, Object>>> setAutopilotMode(
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {
        String mode = body.getOrDefault("mode", "RECOMMEND");
        Map<String, Object> result = autopilotService.setMode(mode, getActorEmail(request));
        return ResponseEntity.ok(ApiResponse.success("Autopilot mode updated", result));
    }

    @PostMapping("/autopilot/mitigate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> executeMitigation(
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {
        String actionType = body.getOrDefault("actionType", "ENABLE_FALLBACK_CACHE");
        String target = body.getOrDefault("target", "marketgrid-product");
        String reason = body.getOrDefault("reason", "Operator mitigation triggered via console");

        Map<String, Object> result = autopilotService.executeMitigation(actionType, target, getActorEmail(request), reason);
        return ResponseEntity.ok(ApiResponse.success("Mitigation action processed", result));
    }
}
