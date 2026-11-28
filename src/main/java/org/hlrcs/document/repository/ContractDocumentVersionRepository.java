package org.hlrcs.document.repository;

import org.hlrcs.document.entity.ContractDocumentVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContractDocumentVersionRepository extends JpaRepository<ContractDocumentVersion, Long> {
    List<ContractDocumentVersion> findByContractIdOrderByVersionNumberDesc(Long contractId);
    Optional<ContractDocumentVersion> findFirstByContractIdOrderByVersionNumberDesc(Long contractId);
    Optional<ContractDocumentVersion> findByContractIdAndVersionNumber(Long contractId, Integer versionNumber);
}
