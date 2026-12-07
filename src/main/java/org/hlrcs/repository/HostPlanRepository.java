package org.hlrcs.repository;
import org.hlrcs.entity.HostPlan;
public interface HostPlanRepository extends org.springframework.data.jpa.repository.JpaRepository<HostPlan,Long>{ java.util.Optional<HostPlan> findByCode(String code); }
