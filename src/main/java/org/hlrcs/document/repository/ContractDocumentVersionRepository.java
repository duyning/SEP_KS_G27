/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho hợp đồng · tài liệu trong tầng repository.
 * Phụ thuộc nội bộ gồm «ContractDocumentVersion.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractDocumentVersionRepository», «findByContractIdOrderByVersionNumberDesc», «findFirstByContractIdOrderByVersionNumberDesc», «findByContractIdAndVersionNumber».
 * ContractDocumentVersionRepository.java · F01428 · docs/modules/M03.md.
 */
package org.hlrcs.document.repository;

import org.hlrcs.document.entity.ContractDocumentVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu hợp đồng · tài liệu qua Spring Data. */
public interface ContractDocumentVersionRepository extends JpaRepository<ContractDocumentVersion, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByContractIdOrderByVersionNumberDesc».
     * Đầu vào gồm «contractId» · hợp đồng (Long).
     * Trả về «List<ContractDocumentVersion>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.listContractVersions».
     */
    List<ContractDocumentVersion> findByContractIdOrderByVersionNumberDesc(Long contractId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findFirstByContractIdOrderByVersionNumberDesc».
     * Đầu vào gồm «contractId» · hợp đồng (Long).
     * Trả về «Optional<ContractDocumentVersion>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.generateContractDocument», «DocumentProcessingOrchestrator.downloadContractVersion».
     */
    Optional<ContractDocumentVersion> findFirstByContractIdOrderByVersionNumberDesc(Long contractId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByContractIdAndVersionNumber».
     * Đầu vào gồm «contractId» · hợp đồng (Long), «versionNumber» (Integer).
     * Trả về «Optional<ContractDocumentVersion>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.downloadContractVersion».
     */
    Optional<ContractDocumentVersion> findByContractIdAndVersionNumber(Long contractId, Integer versionNumber);
}
