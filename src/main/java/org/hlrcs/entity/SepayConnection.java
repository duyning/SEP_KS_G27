/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Ánh xạ «SepayConnection» tới bảng «sepay_connections».
 * Được tham chiếu từ «SepayConnectionRepository.java», «SepayLinkService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SepayConnection».
 * SepayConnection.java · F01573 · docs/modules/M02.md. Bảng liên quan gồm sepay_connections.
 */
package org.hlrcs.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
/* Biểu diễn bản ghi SePay được JPA ánh xạ tới bảng «sepay_connections». */
@Entity @Table(name="sepay_connections",indexes=@Index(name="ix_sepay_reconcile_due",columnList="nextPollAt,ownerId")) @Getter @Setter @NoArgsConstructor
public class SepayConnection {
    /* Định danh bản ghi trong bảng «sepay_connections». */
    @Id private Integer ownerId;
    /* Lưu token trong cột «personal_token_cipher». Chỉ tham chiếu giá trị qua luồng xử lý được phép. */
    @Column(length=4000) private String personalTokenCipher;
    /* Lưu tài khoản trong cột «personal_account_id». */
    @Column(length=36) private String personalAccountId;
    /* Lưu ngân hàng trong cột «bank_bin». */
    @Column(length=10) private String bankBin;
    /* Lưu tài khoản trong cột «account_holder». */
    @Column(length=150) private String accountHolder;
    /* Lưu ngân hàng trong cột «bank_code». */
    private String bankCode;
    /* Lưu ngân hàng trong cột «bank_name». */
    private String bankName;
    /* Lưu tài khoản trong cột «account_number». */
    private String accountNumber;
    /* Lưu webhook trong cột «webhook_key_cipher». */
    @Column(length=500) private String webhookKeyCipher;
    /* Lưu webhook trong cột «last_webhook_at». */
    private Instant lastWebhookAt;
    /* Lưu giá trị «pollFrom» trong cột «poll_from». */
    private Instant pollFrom;
    /* Lưu giá trị «transactionCursor» trong cột «transaction_cursor». */
    @Column(length=36) private String transactionCursor;
    /* Lưu giá trị «lastSyncedAt» trong cột «last_synced_at». */
    private Instant lastSyncedAt;
    /* Lưu giá trị «syncError» trong cột «sync_error». */
    @Column(length=500) private String syncError;
    /* Lưu giá trị «nextPollAt» trong cột «next_poll_at». */
    private Instant nextPollAt;
}
