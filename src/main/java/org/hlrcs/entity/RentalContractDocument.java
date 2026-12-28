/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «RentalContractDocument» tới bảng «rental_contract_documents».
 * Được tham chiếu từ «RentalContractDocumentRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RentalContractDocument».
 * RentalContractDocument.java · F01554 · docs/modules/M03.md. Bảng liên quan gồm rental_contract_documents.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi thuê phòng · hợp đồng · tài liệu được JPA ánh xạ tới bảng «rental_contract_documents». */
/** Private immutable archive of original uploaded external contract pages/PDFs. */
@Entity
@Table(
        name = "rental_contract_documents",
        indexes = {
                @Index(name = "ix_rc_doc_contract_order", columnList = "contract_id,page_order"),
                @Index(name = "ix_rc_doc_owner", columnList = "owner_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class RentalContractDocument {
    /* Định danh bản ghi trong bảng «rental_contract_documents». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu hợp đồng trong cột «contract_id». Cột được khai báo không nhận NULL. */
    @Column(name = "contract_id", nullable = false)
    private Long contractId;

    /* Lưu chủ sở hữu trong cột «owner_id». Cột được khai báo không nhận NULL. */
    @Column(name = "owner_id", nullable = false)
    private Integer ownerId;

    /* Lưu phòng cần xử lý trong cột «room_id». Cột được khai báo không nhận NULL. */
    @Column(name = "room_id", nullable = false)
    private Integer roomId;

    /* Lưu giá trị «pageOrder» trong cột «page_order». Cột được khai báo không nhận NULL. */
    @Column(name = "page_order", nullable = false)
    private int pageOrder;

    /* Lưu giá trị «fileName» trong cột «file_name». Cột được khai báo không nhận NULL. */
    @Column(name = "file_name", nullable = false, length = 200)
    private String fileName;

    /* Lưu loại trong cột «content_type». Cột được khai báo không nhận NULL. */
    @Column(name = "content_type", nullable = false, length = 100)
    private String contentType;

    /* Lưu giá trị «fileSize» trong cột «file_size». Cột được khai báo không nhận NULL. */
    @Column(name = "file_size", nullable = false)
    private long fileSize;

    /* Lưu giá trị «sha256Hash» trong cột «sha256_hash». Cột được khai báo không nhận NULL. */
    @Column(name = "sha256_hash", nullable = false, length = 64)
    private String sha256Hash;

    /* Lưu tài khoản trong cột «uploaded_by_user_id». Cột được khai báo không nhận NULL. */
    @Column(name = "uploaded_by_user_id", nullable = false)
    private Integer uploadedByUserId;

    /* Lưu giá trị «uploadedAt» trong cột «uploaded_at». */
    @CreationTimestamp
    @Column(name = "uploaded_at", updatable = false)
    private LocalDateTime uploadedAt;

    /* Lưu giá trị «fileContent» trong cột «file_content». Cột được khai báo không nhận NULL. Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Lob
    @Basic(fetch = FetchType.LAZY)
    @Column(name = "file_content", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] fileContent;
}
