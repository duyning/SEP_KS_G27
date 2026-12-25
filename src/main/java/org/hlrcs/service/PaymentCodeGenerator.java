/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho thanh toán.
 * Phụ thuộc nội bộ gồm «Service.java», «InvoicePaymentSnapshotRepository.java», «RoomBillRepository.java».
 * Được tham chiếu từ «BillingNotificationService.java», «PropertyBillingConfigService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentCodeGenerator», «generateUniqueCode», «normalizePrefix», «randomToken».
 * PaymentCodeGenerator.java · F01802 · docs/modules/M02.md. Bảng liên quan gồm invoice_payment_snapshots, room_bills.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.InvoicePaymentSnapshotRepository;
import org.hlrcs.repository.RoomBillRepository;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Locale;

/* Cung cấp «PaymentCodeGenerator» trong phạm vi thanh toán. */
/**
 * Generates globally unique, high-entropy uppercase ASCII payment codes (e.g. NH8F2K91).
 * Never embeds room numbers, CCCD, tenant names, or phone numbers.
 */
@Service
@RequiredArgsConstructor
public class PaymentCodeGenerator {

    private static final String ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // 32 unambiguous uppercase ASCII chars
    private static final int RANDOM_LENGTH = 6; // 32^6 = 1,073,741,824 combinations
    private static final int MAX_ATTEMPTS = 24;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final InvoicePaymentSnapshotRepository snapshots;
    private final RoomBillRepository bills;

    /*
     * Thao tác chính đi qua «generateUniqueCode».
     * Trả về «String».
     * Điểm gọi trong mã gồm «BillingNotificationService.ensureCode», «PaymentCodeGenerator.generateUniqueCode», «PropertyBillingConfigService.ensurePaymentCode».
     */
    public String generateUniqueCode() {
        return generateUniqueCode("NH");
    }

    /*
     * Thao tác chính đi qua «normalizePrefix», «randomToken», «snapshots.existsByPaymentCodeIgnoreCase», «bills.existsByPaymentCodeIgnoreCase».
     * Đầu vào gồm «rawPrefix» (String).
     * Trả về «String» với các giá trị trực tiếp như «candidate», «fallback».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm dừng trong thân hàm gồm «(!snapshots.existsByPaymentCodeIgnoreCase(candidate) && !bills.existsByPaymentCodeIgnoreCase(candidate)) → trả về sớm», «(snapshots.existsByPaymentCodeIgnoreCase(fallback) || bills.existsByPaymentCodeIgnoreCase(fallback)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BillingNotificationService.ensureCode», «PaymentCodeGenerator.generateUniqueCode», «PropertyBillingConfigService.ensurePaymentCode».
     * H08274 · invoice_payment_snapshots, room_bills.
     */
    public String generateUniqueCode(String rawPrefix) {
        String prefix = normalizePrefix(rawPrefix);
        for (int attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            String candidate = prefix + randomToken(RANDOM_LENGTH);
            if (!snapshots.existsByPaymentCodeIgnoreCase(candidate)
                    && !bills.existsByPaymentCodeIgnoreCase(candidate)) {
                return candidate;
            }
        }
        // Fallback with 8 random chars if collision loop exhausts (astronomically unlikely)
        String fallback = prefix + randomToken(RANDOM_LENGTH + 2);
        if (snapshots.existsByPaymentCodeIgnoreCase(fallback)
                || bills.existsByPaymentCodeIgnoreCase(fallback)) {
            throw new IllegalStateException("Không thể tạo mã thanh toán duy nhất sau nhiều lần thử.");
        }
        return fallback;
    }

    /*
     * Thao tác chính đi qua «rawPrefix.isBlank», «rawPrefix.trim», «clean.length», «clean.substring».
     * Đầu vào gồm «rawPrefix» (String).
     * Trả về «String».
     * Điểm dừng trong thân hàm gồm «(rawPrefix == null || rawPrefix.isBlank()) → trả về sớm», «(clean.length() < 2) → trả về sớm».
     * Điểm gọi trong mã gồm «PaymentCodeGenerator.generateUniqueCode».
     */
    public static String normalizePrefix(String rawPrefix) {
        if (rawPrefix == null || rawPrefix.isBlank()) return "NH";
        String clean = rawPrefix.trim().toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]", "");
        if (clean.length() < 2) return "NH";
        return clean.length() > 6 ? clean.substring(0, 6) : clean;
    }

    /*
     * Thao tác chính đi qua «sb.append», «ALPHABET.charAt», «RANDOM.nextInt», «ALPHABET.length», «sb.toString».
     * Đầu vào gồm «length» (int).
     * Trả về «String».
     * Điểm gọi trong mã gồm «PaymentCodeGenerator.generateUniqueCode».
     */
    private static String randomToken(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }
}
