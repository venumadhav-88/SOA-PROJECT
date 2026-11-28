package com.marketgrid.order.intelligence.repository;

import com.marketgrid.order.intelligence.entity.TrustLedgerEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TrustLedgerRepository extends JpaRepository<TrustLedgerEvent, Long> {
    Optional<TrustLedgerEvent> findTopByOrderByIdDesc();
    List<TrustLedgerEvent> findAllByOrderByTimestampDesc();
    List<TrustLedgerEvent> findByCorrelationIdOrderByTimestampAsc(String correlationId);
    List<TrustLedgerEvent> findByEventTypeOrderByTimestampDesc(String eventType);
    List<TrustLedgerEvent> findByTargetEntityOrderByTimestampDesc(String targetEntity);
}
