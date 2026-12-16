package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.PropertyGroupInvitation;
import org.hlrcs.entity.PropertyGroupInvitation.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PropertyGroupInvitationRepository extends JpaRepository<PropertyGroupInvitation, Long> {

    Optional<PropertyGroupInvitation> findByTokenHash(String tokenHash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from PropertyGroupInvitation i where i.tokenHash = :tokenHash")
    Optional<PropertyGroupInvitation> lockByTokenHash(@Param("tokenHash") String tokenHash);

    List<PropertyGroupInvitation> findByContractIdOrderByCreatedAtDescIdDesc(Long contractId);

    Optional<PropertyGroupInvitation> findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc(
            Long contractId, Status status);

    List<PropertyGroupInvitation> findByEmailIgnoreCaseAndStatus(String email, Status status);

    List<PropertyGroupInvitation> findByGroup_IdAndStatusOrderByCreatedAtDesc(Long groupId, Status status);
}
