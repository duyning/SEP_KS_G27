/*
 * Kiểm thử đơn vị cho chính sách phân cấp ưu tiên quảng cáo dịch vụ (ServiceAdTierPolicy):
 *   - Thứ tự ưu tiên GOLD (300) > PURPLE (200) > TEAL (100) > NORMAL (0), không hardcode tên/ID/giá.
 *   - Nhiều chiến dịch cùng hiệu lực trên 1 dịch vụ -> chỉ lấy priority cao nhất, không cộng dồn, không trùng dịch vụ.
 *   - Phân trang khi số dịch vụ quảng cáo > kích thước trang (20 quảng cáo, 12/trang -> trang 1 chứa đủ 12 quảng cáo cao nhất).
 *   - Sắp xếp theo giá (price-asc / price-desc) và mới nhất (newest) áp dụng bên trong từng nhóm cùng priority.
 *   - Luân phiên công bằng mỗi 30 phút cho các dịch vụ cùng cấp ở chế độ Đề xuất (ổn định trong cùng cửa sổ 30 phút).
 */
package org.hlrcs.service;

import org.hlrcs.entity.AdvertisementCampaign;
import org.hlrcs.entity.enums.AdDisplayStyle;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class ServiceAdTierPolicyTests {

    private record MockService(int id, int priority, String pricingType, BigDecimal price) {}

    @Test
    void selectsHighestPriorityWithoutSummingOrDuplicatingService() {
        AdvertisementCampaign basic = AdvertisementCampaign.builder()
                .campaignId(10L).targetId(48).packageNameSnapshot("Gói A").priorityWeightSnapshot(100)
                .displayStyleSnapshot(AdDisplayStyle.TEAL).build();
        AdvertisementCampaign premium = AdvertisementCampaign.builder()
                .campaignId(11L).targetId(48).packageNameSnapshot("Gói B").priorityWeightSnapshot(300)
                .displayStyleSnapshot(AdDisplayStyle.GOLD).build();
        AdvertisementCampaign featured = AdvertisementCampaign.builder()
                .campaignId(12L).targetId(48).packageNameSnapshot("Gói C").priorityWeightSnapshot(200)
                .displayStyleSnapshot(AdDisplayStyle.PURPLE).build();

        Map<Integer, ServiceAdTierPolicy.ResolvedTier> map =
                ServiceAdTierPolicy.selectHighestPriorityByService(List.of(basic, premium, featured));

        assertEquals(1, map.size());
        ServiceAdTierPolicy.ResolvedTier resolved = map.get(48);
        assertNotNull(resolved);
        // Phải lấy đúng 300 (cao nhất), tuyệt đối không cộng dồn thành 600
        assertEquals(300, resolved.priority());
        assertEquals(AdDisplayStyle.GOLD, resolved.displayStyle());
        assertEquals("Tài trợ · Cao cấp", resolved.badgeLabel());
        assertEquals(11L, resolved.campaignId());
    }

    @Test
    void ordersTiersStrictlyBeforePaginationEvenWhenAdsExceedPageSize() {
        // Tạo 20 dịch vụ quảng cáo (6 GOLD, 7 PURPLE, 7 TEAL) + 5 dịch vụ thường = 25 dịch vụ, 12 dịch vụ/trang
        List<MockService> all = new ArrayList<>();
        for (int i = 1; i <= 5; i++) all.add(new MockService(i, 0, "FIXED", BigDecimal.valueOf(50_000)));
        for (int i = 6; i <= 12; i++) all.add(new MockService(i, 100, "FIXED", BigDecimal.valueOf(100_000)));
        for (int i = 13; i <= 19; i++) all.add(new MockService(i, 200, "FIXED", BigDecimal.valueOf(150_000)));
        for (int i = 20; i <= 25; i++) all.add(new MockService(i, 300, "FIXED", BigDecimal.valueOf(200_000)));

        long bucket = ServiceAdTierPolicy.currentRotationBucket(Instant.parse("2026-12-23T09:10:00Z"));
        all.sort(ServiceAdTierPolicy.buildServiceComparator(
                "recommended", bucket, MockService::priority, MockService::id, MockService::pricingType, MockService::price));

        // Trang 1 (12 phần tử đầu): 6 GOLD + 6 PURPLE, không có dịch vụ thường nào lọt lên trang 1
        List<MockService> page1 = all.subList(0, 12);
        assertTrue(page1.subList(0, 6).stream().allMatch(s -> s.priority() == 300));
        assertTrue(page1.subList(6, 12).stream().allMatch(s -> s.priority() == 200));

        // Trang 2 (12 phần tử tiếp): 1 PURPLE + 7 TEAL + 4 NORMAL
        List<MockService> page2 = all.subList(12, 24);
        assertEquals(200, page2.get(0).priority());
        assertTrue(page2.subList(1, 8).stream().allMatch(s -> s.priority() == 100));
        assertTrue(page2.subList(8, 12).stream().allMatch(s -> s.priority() == 0));
    }

    @Test
    void priceAndNewestSortingApplyWithinEachAdPriorityGroup() {
        List<MockService> items = new ArrayList<>(List.of(
                new MockService(1, 0, "FIXED", BigDecimal.valueOf(10_000)),
                new MockService(2, 100, "FIXED", BigDecimal.valueOf(90_000)),
                new MockService(3, 100, "FIXED", BigDecimal.valueOf(40_000)),
                new MockService(4, 300, "FIXED", BigDecimal.valueOf(300_000)),
                new MockService(5, 300, "NEGOTIABLE", null),
                new MockService(6, 300, "FIXED", BigDecimal.valueOf(120_000))
        ));

        items.sort(ServiceAdTierPolicy.buildServiceComparator(
                "price-asc", 100L, MockService::priority, MockService::id, MockService::pricingType, MockService::price));

        // Nhóm 300: 120k -> 300k -> thỏa thuận (null cuối nhóm); Nhóm 100: 40k -> 90k; Nhóm 0: 10k cuối cùng
        assertEquals(List.of(6, 4, 5, 3, 2, 1), items.stream().map(MockService::id).toList());

        items.sort(ServiceAdTierPolicy.buildServiceComparator(
                "newest", 100L, MockService::priority, MockService::id, MockService::pricingType, MockService::price));
        assertEquals(List.of(6, 5, 4, 3, 2, 1), items.stream().map(MockService::id).toList());
    }

    @Test
    void rotationIsStableWithin30MinuteWindowAndDeterministicallyRotatesAcrossBuckets() {
        long bucketA1 = ServiceAdTierPolicy.currentRotationBucket(Instant.parse("2026-12-23T09:01:00Z"));
        long bucketA2 = ServiceAdTierPolicy.currentRotationBucket(Instant.parse("2026-12-23T09:29:59Z"));
        long bucketB = ServiceAdTierPolicy.currentRotationBucket(Instant.parse("2026-12-23T09:30:01Z"));

        assertEquals(bucketA1, bucketA2);
        assertNotEquals(bucketA1, bucketB);

        List<MockService> sameTier = new ArrayList<>();
        for (int i = 1; i <= 8; i++) {
            sameTier.add(new MockService(i, 200, "FIXED", BigDecimal.valueOf(50_000)));
        }

        List<MockService> run1 = new ArrayList<>(sameTier);
        List<MockService> run2 = new ArrayList<>(sameTier);
        List<MockService> runNextWindow = new ArrayList<>(sameTier);

        run1.sort(ServiceAdTierPolicy.buildServiceComparator(
                "recommended", bucketA1, MockService::priority, MockService::id, MockService::pricingType, MockService::price));
        run2.sort(ServiceAdTierPolicy.buildServiceComparator(
                "recommended", bucketA2, MockService::priority, MockService::id, MockService::pricingType, MockService::price));
        runNextWindow.sort(ServiceAdTierPolicy.buildServiceComparator(
                "recommended", bucketB, MockService::priority, MockService::id, MockService::pricingType, MockService::price));

        // Ổn định hoàn toàn trong cùng cửa sổ 30 phút
        assertEquals(run1.stream().map(MockService::id).toList(), run2.stream().map(MockService::id).toList());
        // Thay đổi thứ tự xác định khi sang cửa sổ 30 phút kế tiếp
        assertNotEquals(run1.stream().map(MockService::id).toList(), runNextWindow.stream().map(MockService::id).toList());
    }

    @Test
    void mapsLegacyWeightsAndExplicitDisplayStylesWithoutUsingPackageNamesOrPrices() {
        assertEquals(300, ServiceAdTierPolicy.resolveEffectivePriority(5, null));
        assertEquals(AdDisplayStyle.GOLD, ServiceAdTierPolicy.resolveDisplayStyle(5, null));
        assertEquals(200, ServiceAdTierPolicy.resolveEffectivePriority(3, null));
        assertEquals(AdDisplayStyle.PURPLE, ServiceAdTierPolicy.resolveDisplayStyle(3, null));
        assertEquals(100, ServiceAdTierPolicy.resolveEffectivePriority(1, null));
        assertEquals(AdDisplayStyle.TEAL, ServiceAdTierPolicy.resolveDisplayStyle(1, null));

        // Admin có thể gán priority tùy chỉnh kèm displayStyle độc lập tên gói
        assertEquals(450, ServiceAdTierPolicy.resolveEffectivePriority(450, AdDisplayStyle.GOLD));
        assertEquals(AdDisplayStyle.PURPLE, ServiceAdTierPolicy.resolveDisplayStyle(120, AdDisplayStyle.PURPLE));
        assertEquals(0, ServiceAdTierPolicy.resolveEffectivePriority(0, AdDisplayStyle.DEFAULT));
        assertEquals(AdDisplayStyle.DEFAULT, ServiceAdTierPolicy.resolveDisplayStyle(0, null));
    }
}
