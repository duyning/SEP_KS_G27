package org.hlrcs.document.repository;

import org.hlrcs.document.entity.ContractTemplateAsset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ContractTemplateAssetRepository extends JpaRepository<ContractTemplateAsset, Long> {
    Optional<ContractTemplateAsset> findByTemplateCode(String templateCode);
    List<ContractTemplateAsset> findByOwnerUserIdOrSystemDefaultTrueOrderByUpdatedAtDesc(Integer ownerUserId);
}
