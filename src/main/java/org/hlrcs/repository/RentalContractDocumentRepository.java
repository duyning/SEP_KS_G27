package org.hlrcs.repository;

import org.hlrcs.entity.RentalContractDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RentalContractDocumentRepository extends JpaRepository<RentalContractDocument, Long> {
    List<RentalContractDocument> findByContractIdOrderByPageOrderAscIdAsc(Long contractId);
    List<RentalContractDocument> findByContractIdInOrderByContractIdAscPageOrderAscIdAsc(Collection<Long> contractIds);
    Optional<RentalContractDocument> findByIdAndContractIdAndOwnerId(Long id, Long contractId, Integer ownerId);
    long countByContractId(Long contractId);
}
