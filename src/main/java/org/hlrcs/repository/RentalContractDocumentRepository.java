/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho thuê phòng · hợp đồng · tài liệu trong tầng repository.
 * Phụ thuộc nội bộ gồm «RentalContractDocument.java».
 * Điểm đọc đầu tiên gồm «RentalContractDocumentRepository», «findByContractIdOrderByPageOrderAscIdAsc», «findByContractIdInOrderByContractIdAscPageOrderAscIdAsc», «findByIdAndContractIdAndOwnerId», «countByContractId».
 * RentalContractDocumentRepository.java · F01677 · docs/modules/M03.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.RentalContractDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/* Cổng truy cập dữ liệu thuê phòng · hợp đồng · tài liệu qua Spring Data. */
public interface RentalContractDocumentRepository extends JpaRepository<RentalContractDocument, Long> {
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByContractIdOrderByPageOrderAscIdAsc».
     * Đầu vào gồm «contractId» · hợp đồng (Long).
     * Trả về «List<RentalContractDocument>».
     */
    List<RentalContractDocument> findByContractIdOrderByPageOrderAscIdAsc(Long contractId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByContractIdInOrderByContractIdAscPageOrderAscIdAsc».
     * Đầu vào gồm «contractIds» (Collection<Long>).
     * Trả về «List<RentalContractDocument>».
     */
    List<RentalContractDocument> findByContractIdInOrderByContractIdAscPageOrderAscIdAsc(Collection<Long> contractIds);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByIdAndContractIdAndOwnerId».
     * Đầu vào gồm «id» · định danh (Long), «contractId» · hợp đồng (Long), «ownerId» · chủ sở hữu (Integer).
     * Trả về «Optional<RentalContractDocument>».
     */
    Optional<RentalContractDocument> findByIdAndContractIdAndOwnerId(Long id, Long contractId, Integer ownerId);
    /*
     * Xử lý «countByContractId» trong phạm vi hợp đồng.
     * Đầu vào gồm «contractId» · hợp đồng (Long).
     * Trả về «long».
     */
    long countByContractId(Long contractId);
}
