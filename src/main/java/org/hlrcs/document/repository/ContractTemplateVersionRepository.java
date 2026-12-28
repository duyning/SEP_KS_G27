/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho hợp đồng trong tầng repository.
 * Phụ thuộc nội bộ gồm «ContractTemplateVersion.java».
 * Được tham chiếu từ «DocumentProcessingOrchestrator.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractTemplateVersionRepository», «findByTemplateIdOrderByVersionNumberDesc», «findByTemplateIdAndVersionNumber».
 * ContractTemplateVersionRepository.java · F01430 · docs/modules/M03.md.
 */
package org.hlrcs.document.repository;

import org.hlrcs.document.entity.ContractTemplateVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu hợp đồng qua Spring Data. */
public interface ContractTemplateVersionRepository extends JpaRepository<ContractTemplateVersion, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTemplateIdOrderByVersionNumberDesc».
     * Đầu vào gồm «templateId» (Long).
     * Trả về «List<ContractTemplateVersion>».
     */
    List<ContractTemplateVersion> findByTemplateIdOrderByVersionNumberDesc(Long templateId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByTemplateIdAndVersionNumber».
     * Đầu vào gồm «templateId» (Long), «versionNumber» (Integer).
     * Trả về «Optional<ContractTemplateVersion>».
     * Điểm gọi trong mã gồm «DocumentProcessingOrchestrator.resolveTemplateBytes».
     */
    Optional<ContractTemplateVersion> findByTemplateIdAndVersionNumber(Long templateId, Integer versionNumber);
}
