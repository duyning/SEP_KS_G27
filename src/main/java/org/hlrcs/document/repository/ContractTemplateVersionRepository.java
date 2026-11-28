package org.hlrcs.document.repository;

import org.hlrcs.document.entity.ContractTemplateVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContractTemplateVersionRepository extends JpaRepository<ContractTemplateVersion, Long> {
    List<ContractTemplateVersion> findByTemplateIdOrderByVersionNumberDesc(Long templateId);
    Optional<ContractTemplateVersion> findByTemplateIdAndVersionNumber(Long templateId, Integer versionNumber);
}
