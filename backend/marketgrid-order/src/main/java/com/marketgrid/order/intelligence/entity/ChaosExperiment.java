package com.marketgrid.order.intelligence.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chaos_experiments")
public class ChaosExperiment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String experimentId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String targetService;

    @Column(nullable = false)
    private String experimentType;

    @Column(nullable = false)
    private Integer intensityPercent;

    @Column(nullable = false)
    private Integer latencyMs;

    @Column(nullable = false)
    private Integer durationSeconds;

    @Column(nullable = false)
    private LocalDateTime startedAt;

    @Column
    private LocalDateTime completedAt;

    @Column(nullable = false)
    private String status; // RUNNING, COMPLETED, ABORTED

    @Column
    private Integer requestsInjected = 0;

    @Column
    private Integer requestsSuccessful = 0;

    @Column
    private Integer requestsFailed = 0;

    @Column
    private Boolean circuitBreakerTripped = false;

    @Column
    private Double recoveryTimeSeconds = 0.0;

    @Column
    private Double resilienceScore = 100.0;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public ChaosExperiment() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getExperimentId() {
        return experimentId;
    }

    public void setExperimentId(String experimentId) {
        this.experimentId = experimentId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getTargetService() {
        return targetService;
    }

    public void setTargetService(String targetService) {
        this.targetService = targetService;
    }

    public String getExperimentType() {
        return experimentType;
    }

    public void setExperimentType(String experimentType) {
        this.experimentType = experimentType;
    }

    public Integer getIntensityPercent() {
        return intensityPercent;
    }

    public void setIntensityPercent(Integer intensityPercent) {
        this.intensityPercent = intensityPercent;
    }

    public Integer getLatencyMs() {
        return latencyMs;
    }

    public void setLatencyMs(Integer latencyMs) {
        this.latencyMs = latencyMs;
    }

    public Integer getDurationSeconds() {
        return durationSeconds;
    }

    public void setDurationSeconds(Integer durationSeconds) {
        this.durationSeconds = durationSeconds;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getRequestsInjected() {
        return requestsInjected;
    }

    public void setRequestsInjected(Integer requestsInjected) {
        this.requestsInjected = requestsInjected;
    }

    public Integer getRequestsSuccessful() {
        return requestsSuccessful;
    }

    public void setRequestsSuccessful(Integer requestsSuccessful) {
        this.requestsSuccessful = requestsSuccessful;
    }

    public Integer getRequestsFailed() {
        return requestsFailed;
    }

    public void setRequestsFailed(Integer requestsFailed) {
        this.requestsFailed = requestsFailed;
    }

    public Boolean getCircuitBreakerTripped() {
        return circuitBreakerTripped;
    }

    public void setCircuitBreakerTripped(Boolean circuitBreakerTripped) {
        this.circuitBreakerTripped = circuitBreakerTripped;
    }

    public Double getRecoveryTimeSeconds() {
        return recoveryTimeSeconds;
    }

    public void setRecoveryTimeSeconds(Double recoveryTimeSeconds) {
        this.recoveryTimeSeconds = recoveryTimeSeconds;
    }

    public Double getResilienceScore() {
        return resilienceScore;
    }

    public void setResilienceScore(Double resilienceScore) {
        this.resilienceScore = resilienceScore;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
