package org.hlrcs.service;

import org.hlrcs.entity.AdvertisementPackage;
import org.hlrcs.entity.enums.AdDisplayStyle;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.exception.BadRequestException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class AdPricingCalculatorTests {

    private static AdvertisementPackage perDayPkg(long dailyPrice, int priority, AdDisplayStyle style) {
        return AdvertisementPackage.builder()
                .code("SVC_TEST")
                .targetType(AdTargetType.SERVICE_POST)
                .name("Gói thử nghiệm")
                .durationDays(1)
                .billingMode(AdPricingCalculator.BILLING_PER_DAY)
                .minDays(1)
                .maxDays(60)
                .price(BigDecimal.valueOf(dailyPrice))
                .priorityWeight(priority)
                .displayStyle(style)
                .build();
    }

    @Test
    void chargesFullDailyPriceForEveryDurationWithoutRoundingDown() {
        var pkg = perDayPkg(15_125, 100, AdDisplayStyle.TEAL);
        for (int days = 1; days <= 60; days++) {
            var quote = AdPricingCalculator.computeQuote(pkg, days);
            assertEquals(days, quote.durationDays());
            assertEquals(BigDecimal.valueOf(15_125L * days), quote.finalAmount());
        }
        assertEquals(BigDecimal.valueOf(15_125L * 7), AdPricingCalculator.computeQuote(pkg, null).finalAmount());
    }

    @Test
    void rejectsOutOfRangeDaysAndSupportsLegacyFixedPackages() {
        AdvertisementPackage premium = perDayPkg(49_000, 300, AdDisplayStyle.GOLD);
        assertThrows(BadRequestException.class, () -> AdPricingCalculator.computeQuote(premium, 0));
        assertThrows(BadRequestException.class, () -> AdPricingCalculator.computeQuote(premium, 61));

        // Gói FIXED cũ vẫn hoạt động bình thường không ảnh hưởng đơn/chiến dịch lịch sử
        AdvertisementPackage legacy = AdvertisementPackage.builder()
                .code("SVC_7D")
                .targetType(AdTargetType.SERVICE_POST)
                .name("Gói cũ 7 ngày")
                .billingMode(AdPricingCalculator.BILLING_FIXED)
                .durationDays(7)
                .price(BigDecimal.valueOf(99_000))
                .build();
        var qLegacy = AdPricingCalculator.computeQuote(legacy, 30);
        assertEquals(7, qLegacy.durationDays());
        assertEquals(BigDecimal.valueOf(99_000), qLegacy.finalAmount());
    }
}
