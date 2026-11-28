package com.marketgrid.order.intelligence.repository;

import com.marketgrid.order.intelligence.entity.ChaosExperiment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChaosExperimentRepository extends JpaRepository<ChaosExperiment, Long> {
    Optional<ChaosExperiment> findByExperimentId(String experimentId);
    List<ChaosExperiment> findAllByOrderByStartedAtDesc();
    Optional<ChaosExperiment> findFirstByStatusOrderByStartedAtDesc(String status);
}
