/*
 * Module Hợp đồng, thuê phòng và định danh · Backend Spring Boot.
 * Ánh xạ «ContractTemplateAsset» tới bảng «contract_template_assets».
 * Được tham chiếu từ «ContractTemplateAssetRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContractTemplateAsset».
 * ContractTemplateAsset.java · F01416 · docs/modules/M03.md. Bảng liên quan gồm contract_template_assets.
 */
package org.hlrcs.document.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/* Biểu diễn bản ghi hợp đồng · tệp được JPA ánh xạ tới bảng «contract_template_assets». */
@Entity
@Table(
        name = "contract_template_assets",
        indexes = @Index(name = "ix_contract_template_owner", columnList = "owner_user_id")
)
@Getter
@Setter
@NoArgsConstructor
public class ContractTemplateAsset {
    /* Định danh bản ghi trong bảng «contract_template_assets». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu giá trị «templateCode» trong cột «template_code». Cột được khai báo không nhận NULL. */
    @Column(name = "template_code", nullable = false, unique = true, length = 80)
    private String templateCode;

    /* Lưu tài khoản trong cột «owner_user_id». */
    @Column(name = "owner_user_id")
    private Integer ownerUserId;

    /* Lưu tên trong cột «name». Cột được khai báo không nhận NULL. */
    @Column(name = "name", nullable = false, length = 180)
    private String name;

    /* Lưu mô tả trong cột «description». */
    @Column(name = "description", length = 500)
    private String description;

    /* Lưu giá trị «systemDefault» trong cột «is_system_default». Cột được khai báo không nhận NULL. */
    @Column(name = "is_system_default", nullable = false)
    private Boolean systemDefault = false;

    /* Lưu giá trị «activeVersionNumber» trong cột «active_version_number». Cột được khai báo không nhận NULL. */
    @Column(name = "active_version_number", nullable = false)
    private Integer activeVersionNumber = 1;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /* Lưu thời điểm cập nhật trong cột «updated_at». Cột được khai báo không nhận NULL. */
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
