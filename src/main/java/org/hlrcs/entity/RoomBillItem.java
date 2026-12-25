/*
 * Module Nhà trọ, phòng và tìm kiếm · Backend Spring Boot.
 * Ánh xạ «RoomBillItem» tới bảng «room_bill_items».
 * Được tham chiếu từ «RoomBillItemRepository.java», «BillingTestDataService.java», «RoomBillingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomBillItem», «ItemType».
 * RoomBillItem.java · F01558 · docs/modules/M05.md. Bảng liên quan gồm room_bill_items.
 */
package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

/* Biểu diễn bản ghi phòng · hóa đơn được JPA ánh xạ tới bảng «room_bill_items». */
/**
 * Normalized invoice line item storing exact amount, calculation metadata, and deterministic obligation source key
 * so rent cycles, contract services (with independent cycles), electricity readings, and water readings
 * can never be double-billed across invoices.
 */
@Entity
@Table(name = "room_bill_items", indexes = {
        @Index(name = "ix_room_bill_items_bill", columnList = "bill_id"),
        @Index(name = "ix_room_bill_items_source", columnList = "source_type,source_key")
})
@Getter
@Setter
public class RoomBillItem {

    /* Tập giá trị được dùng cho loại trong các phép so sánh hoặc chuyển trạng thái. */
    public enum ItemType {
        /* RENT — tiền thuê. */
        RENT,
        /* CONTRACT_SERVICE — dịch vụ trong hợp đồng. */
        CONTRACT_SERVICE,
        /* ELECTRICITY — điện. */
        ELECTRICITY,
        /* WATER — nước. */
        WATER
    }

    /* Định danh bản ghi trong bảng «room_bill_items». */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* Lưu hóa đơn trong cột «bill_id». Cột được khai báo không nhận NULL. */
    @Column(name = "bill_id", nullable = false)
    private Long billId;

    /* Lưu loại trong cột «item_type». Cột được khai báo không nhận NULL. */
    @Enumerated(EnumType.STRING)
    @Column(name = "item_type", nullable = false, length = 24)
    private ItemType itemType;

    /* Lưu giá trị «label» trong cột «label». Cột được khai báo không nhận NULL. */
    @Column(name = "label", nullable = false, length = 160)
    private String label;

    /* Lưu hóa đơn và công nợ trong cột «billing_method». */
    @Column(name = "billing_method", length = 32)
    private String billingMethod;

    /* Lưu giá trị «cycleMonths» trong cột «cycle_months». */
    @Column(name = "cycle_months")
    private Integer cycleMonths;

    /* Lưu giá trị «periodFrom» trong cột «period_from». */
    @Column(name = "period_from")
    private LocalDate periodFrom;

    /* Lưu giá trị «periodThrough» trong cột «period_through». */
    @Column(name = "period_through")
    private LocalDate periodThrough;

    /* Lưu giá trị «quantity» trong cột «quantity». */
    @Column(name = "quantity", precision = 12, scale = 3)
    private BigDecimal quantity;

    /* Lưu giá trị «unitPrice» trong cột «unit_price». */
    @Column(name = "unit_price", precision = 20, scale = 0)
    private BigDecimal unitPrice;

    /* Lưu số tiền trong cột «amount». Cột được khai báo không nhận NULL. */
    @Column(name = "amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal amount;

    /* Lưu loại trong cột «source_type». */
    @Column(name = "source_type", length = 32)
    private String sourceType;

    /* Lưu giá trị «sourceKey» trong cột «source_key». */
    @Column(name = "source_key", length = 160)
    private String sourceKey;

    /* Lưu giá trị «metadataJson» trong cột «metadata_json». */
    @Column(name = "metadata_json", columnDefinition = "TEXT")
    private String metadataJson;
}
