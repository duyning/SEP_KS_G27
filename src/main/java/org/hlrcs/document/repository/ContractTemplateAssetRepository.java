/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho hợp đồng · tệp trong tầng repository.
 * Phụ thuộc nội bộ gồm «ContractTemplateAsset.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractTemplateAssetRepository», «findByTemplateCode», «findByOwnerUserIdOrSystemDefaultTrueOrderByUpdatedAtDesc».
 * ContractTemplateAssetRepository.java · F01429 · docs/modules/M03.md.
 */
package org.hlrcs.document.repository;

import org.hlrcs.document.entity.ContractTemplateAsset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu hợp đồng · tệp qua Spring Data. */
public interface ContractTemplateAssetRepository extends JpaRepository<ContractTemplateAsset, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTemplateCode».
     * Đầu vào gồm «templateCode» (String).
     * Trả về «Optional<ContractTemplateAsset>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.uploadContractTemplate», «DocumentProcessingOrchestrator.resolveTemplateBytes».
     */
    Optional<ContractTemplateAsset> findByTemplateCode(String templateCode);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByOwnerUserIdOrSystemDefaultTrueOrderByUpdatedAtDesc».
     * Đầu vào gồm «ownerUserId» (Integer).
     * Trả về «List<ContractTemplateAsset>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.listTemplates».
     */
    List<ContractTemplateAsset> findByOwnerUserIdOrSystemDefaultTrueOrderByUpdatedAtDesc(Integer ownerUserId);
}
