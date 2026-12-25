/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «PaymentQrAsset» tới bảng «payment_qr_assets».
 * Được tham chiếu từ «PaymentQrAssetRepository.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentQrAsset».
 * PaymentQrAsset.java · F01532 · docs/modules/M02.md. Bảng liên quan gồm payment_qr_assets.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/* Biểu diễn bản ghi thanh toán · mã QR · tệp được JPA ánh xạ tới bảng «payment_qr_assets». */
/**
 * Stores validated landlord-uploaded payment QR images safely on the server.
 * Referenced by BankAccount (current QR) and InvoicePaymentSnapshot (immutable snapshot QR).
 * Assets referenced by any issued invoice snapshot are retained permanently even after replacement.
 */
@Entity
@Table(name = "payment_qr_assets",
        indexes = {
                @Index(name = "ix_pqa_landlord", columnList = "landlord_id,created_at")
        })
@Getter
@Setter
public class PaymentQrAsset {

    /* Định danh bản ghi trong bảng «payment_qr_assets». */
    @Id
    @Column(name = "id", nullable = false, length = 64)
    private String id;

    /* Lưu chủ trọ trong cột «landlord_id». Cột được khai báo không nhận NULL. */
    @Column(name = "landlord_id", nullable = false)
    private Integer landlordId;

    /* Lưu giá trị «originalFilename» trong cột «original_filename». */
    @Column(name = "original_filename", length = 255)
    private String originalFilename;

    /* Lưu loại trong cột «content_type». Cột được khai báo không nhận NULL. */
    @Column(name = "content_type", nullable = false, length = 64)
    private String contentType;

    /* Lưu giá trị «sizeBytes» trong cột «size_bytes». Cột được khai báo không nhận NULL. */
    @Column(name = "size_bytes", nullable = false)
    private long sizeBytes;

    /* Lưu giá trị «sha256Hex» trong cột «sha256_hex». Cột được khai báo không nhận NULL. */
    @Column(name = "sha256_hex", nullable = false, length = 64)
    private String sha256Hex;

    /* Lưu giá trị «imageBytes» trong cột «image_bytes». Cột được khai báo không nhận NULL. */
    @Lob
    @Basic(fetch = FetchType.LAZY)
    @Column(name = "image_bytes", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] imageBytes;

    /* Lưu thời điểm tạo trong cột «created_at». Cột được khai báo không nhận NULL. */
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
