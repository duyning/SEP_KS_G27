package org.hlrcs.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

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

    public enum ItemType {
        RENT,
        CONTRACT_SERVICE,
        ELECTRICITY,
        WATER
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bill_id", nullable = false)
    private Long billId;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_type", nullable = false, length = 24)
    private ItemType itemType;

    @Column(name = "label", nullable = false, length = 160)
    private String label;

    @Column(name = "billing_method", length = 32)
    private String billingMethod;

    @Column(name = "cycle_months")
    private Integer cycleMonths;

    @Column(name = "period_from")
    private LocalDate periodFrom;

    @Column(name = "period_through")
    private LocalDate periodThrough;

    @Column(name = "quantity", precision = 12, scale = 3)
    private BigDecimal quantity;

    @Column(name = "unit_price", precision = 20, scale = 0)
    private BigDecimal unitPrice;

    @Column(name = "amount", nullable = false, precision = 20, scale = 0)
    private BigDecimal amount;

    @Column(name = "source_type", length = 32)
    private String sourceType;

    @Column(name = "source_key", length = 160)
    private String sourceKey;

    @Column(name = "metadata_json", columnDefinition = "TEXT")
    private String metadataJson;
}
