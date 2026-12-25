package org.hlrcs.service;

import org.hlrcs.entity.AdvertisementCampaign;
import org.hlrcs.entity.Property;
import org.hlrcs.entity.RoomType;
import org.hlrcs.entity.enums.AdDisplayStyle;
import org.hlrcs.entity.enums.AdTargetType;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Kiểm thử đơn vị cho chính sách phân tầng quảng cáo Nhà trọ & Phòng trọ:
 *   - Ưu tiên PREMIUM > FEATURED > BASIC > NORMAL TRƯỚC KHI PHÂN TRANG (sửa lỗi nhà trọ tài trợ nằm trang 5).
 *   - Quảng cáo toàn nhà trọ chỉ chọn 1 loại phòng đại diện trên Trang Tìm phòng, không chiếm nhiều slot.
 *   - Quảng cáo 1 loại phòng chỉ áp dụng cho đúng loại phòng đó.
 *   - Đồng thời có cả quảng cáo nhà trọ & loại phòng -> lấy priority cao nhất, không cộng dồn.
 *   - Sắp xếp phụ (giá tăng/giảm) luôn áp dụng BÊN TRONG từng nhóm ưu tiên.
 *   - Luân phiên công bằng mỗi 30 phút cho các gói cùng cấp.
 */
class PropertyAdTierPolicyTests {

    private static RoomType makeRoomType(int propertyId, int roomTypeId, long priceVnd) {
        Property prop = new Property();
        prop.setPropertyId(propertyId);
        prop.setName("Nhà trọ #" + propertyId);

        RoomType rt = new RoomType();
        rt.setRoomTypeId(roomTypeId);
        rt.setProperty(prop);
        rt.setRoomType("Loại phòng #" + roomTypeId);
        rt.setPrice(BigDecimal.valueOf(priceVnd));
        rt.setAreaSqm(25f);
        return rt;
    }

    private static AdvertisementCampaign makeCampaign(long id, int propId, Integer roomTypeId,
                                                      int priority, AdDisplayStyle style) {
        return AdvertisementCampaign.builder()
                .campaignId(id)
                .targetType(AdTargetType.PROPERTY)
                .targetId(propId)
                .targetSubId(roomTypeId)
                .priorityWeightSnapshot(priority)
                .displayStyleSnapshot(style)
                .packageNameSnapshot(style.name())
                .build();
    }

    @Test
    void promotesPageFivePropertyToFirstSlotBeforePagination() {
        // Tạo 30 loại phòng (5 trang × 6 phòng); Nhà trọ An Khang có roomTypeId=1 (trước đây bị đẩy xuống trang 5 vì sort newest)
        List<RoomType> allRooms = new ArrayList<>();
        Map<Integer, Long> vacancies = new HashMap<>();
        for (int i = 1; i <= 30; i++) {
            allRooms.add(makeRoomType(i, i, 2_000_000L + i * 50_000L));
            vacancies.put(i, 2L);
        }

        // Nhà trọ #1 (An Khang) mua PREMIUM (300), #2 mua FEATURED (200), #3 mua BASIC (100)
        List<AdvertisementCampaign> activeAds = List.of(
                makeCampaign(101L, 1, null, 300, AdDisplayStyle.GOLD),
                makeCampaign(102L, 2, null, 200, AdDisplayStyle.PURPLE),
                makeCampaign(103L, 3, null, 100, AdDisplayStyle.TEAL)
        );

        Comparator<RoomType> newest = Comparator.comparing(RoomType::getRoomTypeId, Comparator.reverseOrder());
        var adByRoomType = PropertyAdTierPolicy.resolveSearchRoomTypeCampaigns(allRooms, activeAds, newest, vacancies);
        var ordered = allRooms.stream()
                .sorted(PropertyAdTierPolicy.buildSearchComparator("newest", 42L, rt -> adByRoomType.get(rt.getRoomTypeId()), newest))
                .toList();

        // Trang 1 (6 phần tử đầu): An Khang PREMIUM đứng vị trí 0, tiếp theo là FEATURED (#2), BASIC (#3), rồi tin thường mới nhất (#30, #29, #28)
        List<RoomType> page0 = ordered.subList(0, 6);
        assertEquals(List.of(1, 2, 3, 30, 29, 28), page0.stream().map(RoomType::getRoomTypeId).toList());
        assertTrue(adByRoomType.get(1).isPremium());
        assertEquals("PREMIUM", adByRoomType.get(1).toView(true).tier());
        assertTrue(adByRoomType.get(1).toView(true).isHero());
        assertFalse(adByRoomType.get(2).toView(true).isHero());
    }

    @Test
    void propertyWideAdSelectsOnlyOneRepresentativeRoomTypeAndDoesNotFlood() {
        RoomType rt10 = makeRoomType(25, 10, 2_200_000L);
        RoomType rt11 = makeRoomType(25, 11, 1_800_000L);
        RoomType rt12 = makeRoomType(25, 12, 2_600_000L);
        Map<Integer, Long> vacancies = Map.of(10, 3L, 11, 0L, 12, 2L);

        // Quảng cáo toàn nhà trọ (targetSubId = null) cho property #25
        List<AdvertisementCampaign> ads = List.of(makeCampaign(201L, 25, null, 300, AdDisplayStyle.GOLD));
        Comparator<RoomType> priceAsc = Comparator.comparing(RoomType::getPrice);

        var resolved = PropertyAdTierPolicy.resolveSearchRoomTypeCampaigns(List.of(rt10, rt11, rt12), ads, priceAsc, vacancies);

        // Chỉ đúng 1 loại phòng đại diện được gắn quảng cáo (ưu tiên còn phòng trống -> rt10 giá 2.2tr < rt12 giá 2.6tr; rt11 hết phòng đứng sau)
        assertEquals(1, resolved.size());
        assertTrue(resolved.containsKey(10));
        assertFalse(resolved.containsKey(11));
        assertFalse(resolved.containsKey(12));
    }

    @Test
    void roomTypeSpecificAdAppliesOnlyToThatRoomTypeAndNeverStacksWithPropertyWideAd() {
        RoomType studio = makeRoomType(25, 101, 2_200_000L);
        RoomType standard = makeRoomType(25, 102, 1_800_000L);
        Map<Integer, Long> vacancies = Map.of(101, 2L, 102, 2L);

        // Chỉ mua gói Cao cấp cho riêng Studio (101)
        var onlyRoomType = PropertyAdTierPolicy.resolveSearchRoomTypeCampaigns(
                List.of(studio, standard),
                List.of(makeCampaign(301L, 25, 101, 300, AdDisplayStyle.GOLD)),
                Comparator.comparing(RoomType::getRoomTypeId),
                vacancies
        );
        assertEquals(1, onlyRoomType.size());
        assertEquals(300, onlyRoomType.get(101).priority());
        assertEquals(PropertyAdTierPolicy.SCOPE_ROOM_TYPE, onlyRoomType.get(101).targetScope());
        assertNull(onlyRoomType.get(102));

        // Khi nhà trọ có cả quảng cáo Cơ bản toàn nhà trọ (100) + Studio có Cao cấp (300) -> không cộng dồn thành 400!
        var dual = PropertyAdTierPolicy.resolveSearchRoomTypeCampaigns(
                List.of(studio, standard),
                List.of(
                        makeCampaign(301L, 25, 101, 300, AdDisplayStyle.GOLD),
                        makeCampaign(302L, 25, null, 100, AdDisplayStyle.TEAL)
                ),
                Comparator.comparing(RoomType::getRoomTypeId),
                vacancies
        );
        assertEquals(300, dual.get(101).priority());
        assertEquals(301L, dual.get(101).resolved().campaignId());
    }

    @Test
    void secondaryPriceSortOperatesStrictlyInsideEachTier() {
        RoomType premExpensive = makeRoomType(1, 1, 3_500_000L);
        RoomType premCheap = makeRoomType(2, 2, 2_200_000L);
        RoomType featExpensive = makeRoomType(3, 3, 2_800_000L);
        RoomType featCheap = makeRoomType(4, 4, 1_900_000L);
        RoomType normalCheap = makeRoomType(5, 5, 1_200_000L);

        List<RoomType> all = List.of(normalCheap, featExpensive, premExpensive, featCheap, premCheap);
        List<AdvertisementCampaign> ads = List.of(
                makeCampaign(1L, 1, null, 300, AdDisplayStyle.GOLD),
                makeCampaign(2L, 2, null, 300, AdDisplayStyle.GOLD),
                makeCampaign(3L, 3, null, 200, AdDisplayStyle.PURPLE),
                makeCampaign(4L, 4, null, 200, AdDisplayStyle.PURPLE)
        );
        Comparator<RoomType> priceAsc = Comparator.comparing(RoomType::getPrice);
        var adMap = PropertyAdTierPolicy.resolveSearchRoomTypeCampaigns(all, ads, priceAsc, Map.of());

        var sorted = all.stream()
                .sorted(PropertyAdTierPolicy.buildSearchComparator("price-asc", 10L, rt -> adMap.get(rt.getRoomTypeId()), priceAsc))
                .map(RoomType::getRoomTypeId)
                .toList();

        // PREMIUM giá tăng dần (2 -> 1), rồi FEATURED giá tăng dần (4 -> 3), cuối cùng NORMAL (5 dù rẻ nhất)
        assertEquals(List.of(2, 1, 4, 3, 5), sorted);
    }

    @Test
    void homeBestCampaignPerPropertySelectsHighestPriorityWithoutStacking() {
        List<AdvertisementCampaign> ads = List.of(
                makeCampaign(11L, 7, null, 100, AdDisplayStyle.TEAL),
                makeCampaign(12L, 7, 701, 300, AdDisplayStyle.GOLD),
                makeCampaign(13L, 8, null, 200, AdDisplayStyle.PURPLE)
        );
        var byProp = PropertyAdTierPolicy.selectBestCampaignByProperty(ads);

        assertEquals(300, byProp.get(7).priority());
        assertEquals(701, byProp.get(7).targetRoomTypeId());
        assertEquals(PropertyAdTierPolicy.SCOPE_ROOM_TYPE, byProp.get(7).targetScope());
        assertEquals(200, byProp.get(8).priority());
        assertNull(byProp.get(8).targetRoomTypeId());
    }
}
