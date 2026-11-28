package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.InvoicePaymentSnapshotRepository;
import org.hlrcs.repository.RoomBillRepository;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Locale;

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

    public String generateUniqueCode() {
        return generateUniqueCode("NH");
    }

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

    public static String normalizePrefix(String rawPrefix) {
        if (rawPrefix == null || rawPrefix.isBlank()) return "NH";
        String clean = rawPrefix.trim().toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9]", "");
        if (clean.length() < 2) return "NH";
        return clean.length() > 6 ? clean.substring(0, 6) : clean;
    }

    private static String randomToken(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }
}
