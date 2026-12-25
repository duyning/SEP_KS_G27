package org.hlrcs.service;

import org.hlrcs.entity.AdvertisementPackage;
import org.hlrcs.exception.BadRequestException;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class AdPricingCalculator {

    public static final String BILLING_PER_DAY = "PER_DAY";
    public static final String BILLING_FIXED = "FIXED";
    public static final int DEFAULT_MIN_DAYS = 1;
    public static final int DEFAULT_MAX_DAYS = 60;
    public static final int DEFAULT_DAYS_FALLBACK = 7;

    private AdPricingCalculator() {}

    public record Quote(int durationDays, BigDecimal finalAmount) {}

    /** Gói theo ngày tính theo đơn giá × số ngày. Gói cố định giữ nguyên giá trọn gói. */
    public static Quote computeQuote(AdvertisementPackage pkg, Integer requestedDays) {
        if (pkg == null) {
            throw new BadRequestException("Gói quảng cáo không hợp lệ.");
        }
        if (!BILLING_PER_DAY.equalsIgnoreCase(pkg.getBillingMode())) {
            int fixedDays = pkg.getDurationDays() != null && pkg.getDurationDays() > 0 ? pkg.getDurationDays() : 1;
            BigDecimal fixedPrice = pkg.getPrice() != null ? pkg.getPrice().setScale(0, RoundingMode.HALF_UP) : BigDecimal.ZERO;
            return new Quote(fixedDays, fixedPrice);
        }

        int minDays = pkg.getMinDays() != null && pkg.getMinDays() >= 1 ? pkg.getMinDays() : DEFAULT_MIN_DAYS;
        int maxDays = pkg.getMaxDays() != null && pkg.getMaxDays() >= minDays ? pkg.getMaxDays() : DEFAULT_MAX_DAYS;
        int days = requestedDays != null ? requestedDays : DEFAULT_DAYS_FALLBACK;

        if (days < minDays || days > maxDays) {
            throw new BadRequestException("Số ngày quảng cáo phải nằm trong khoảng từ " + minDays + " đến " + maxDays + " ngày.");
        }

        return computeDailyRateQuote(pkg.getPrice(), days);
    }

    /**
     * Hàm thuần tính giá từ đơn giá/ngày và số ngày (dùng cho kiểm thử & dự toán).
     */
    public static Quote computeDailyRateQuote(BigDecimal dailyPrice, int durationDays) {
        if (dailyPrice == null || dailyPrice.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Đơn giá gói quảng cáo không hợp lệ.");
        }
        if (durationDays < DEFAULT_MIN_DAYS || durationDays > DEFAULT_MAX_DAYS) {
            throw new BadRequestException("Số ngày quảng cáo phải từ " + DEFAULT_MIN_DAYS + " đến " + DEFAULT_MAX_DAYS + " ngày.");
        }

        BigDecimal unit = dailyPrice.setScale(0, RoundingMode.HALF_UP);
        return new Quote(durationDays, unit.multiply(BigDecimal.valueOf(durationDays)));
    }
}
