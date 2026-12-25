/*
 * Module Quảng cáo Nhà trọ & Phòng trọ · Chính sách phân cấp ưu tiên, ánh xạ nhà trọ <-> loại phòng
 * và luân phiên công bằng 30 phút cho cả Trang chủ (/api/public/properties) và Trang Tìm phòng (/api/properties/search).
 *
 * Quy tắc nghiệp vụ cốt lõi:
 *   1. Xác định cấp độ hoàn toàn từ dữ liệu cấu hình thực tế của gói (priorityWeight + displayStyle),
 *      TUYỆT ĐỐI không hardcode ID gói, tên gói tiếng Việt hay giá tiền.
 *   2. Không bao giờ cộng dồn priority khi cùng tồn tại nhiều chiến dịch (nhà trọ + loại phòng):
 *      chỉ chọn 1 chiến dịch hợp lệ có độ ưu tiên cao nhất.
 *   3. Khi chủ trọ mua quảng cáo TOÀN BỘ NHÀ TRỌ (targetSubId == null):
 *      - Trên Trang chủ: áp dụng cho chính nhà trọ đó.
 *      - Trên Trang Tìm phòng: chọn DUY NHẤT 1 loại phòng đại diện phù hợp bộ lọc (ưu tiên phòng còn trống
 *        và đứng đầu theo tiêu chí sắp xếp hiện tại) để hưởng quyền lợi quảng cáo — không để 1 gói nhà trọ
 *        chiếm nhiều slot bằng toàn bộ loại phòng của mình.
 *   4. Khi chủ trọ mua quảng cáo MỘT LOẠI PHÒNG CỤ THỂ (targetSubId != null):
 *      - Trên Trang Tìm phòng: chỉ loại phòng đó được hưởng nhận diện & ưu tiên.
 *      - Trên Trang chủ: nhà trọ được ưu tiên theo chiến dịch đó và trả kèm targetRoomTypeId để hiển thị đúng
 *        ảnh, giá, thông tin và điều hướng về chính loại phòng được quảng cáo.
 *   5. Thứ tự ưu tiên BẮT BUỘC xử lý TRƯỚC KHI PHÂN TRANG:
 *      PREMIUM (300) > FEATURED (200) > BASIC (100) > NORMAL (0).
 *   6. Chỉ tối đa 1 kết quả Cao cấp (PREMIUM) đầu tiên trong toàn bộ danh sách (trang 0, index 0) được gắn isHero = true,
 *      luân phiên xác định mỗi 30 phút theo giờ server để công bằng và ổn định xuyên suốt phiên phân trang.
 */
package org.hlrcs.service;

import org.hlrcs.entity.AdvertisementCampaign;
import org.hlrcs.entity.RoomType;

import java.util.*;
import java.util.function.Function;
import java.util.function.ToIntFunction;

public final class PropertyAdTierPolicy {

    public static final String SCOPE_PROPERTY = "PROPERTY";
    public static final String SCOPE_ROOM_TYPE = "ROOM_TYPE";

    private PropertyAdTierPolicy() {}

    /**
     * Metadata quảng cáo công khai trả về Frontend cho Nhà trọ (Trang chủ) và Loại phòng (Trang Tìm phòng).
     * Tuyệt đối không chứa thông tin thanh toán, mã đơn hàng hay tài khoản ngân hàng của chủ trọ.
     */
    public record PropertyAdView(
            Long campaignId,
            String packageName,
            String tier,
            int priority,
            String displayStyle,
            String badgeLabel,
            boolean isHero,
            String targetType,
            Integer targetRoomTypeId
    ) {}

    /**
     * Kết quả ghép chiến dịch hợp lệ cao nhất cho một Nhà trọ hoặc một Loại phòng.
     */
    public record MatchedCampaign(
            ServiceAdTierPolicy.ResolvedTier resolved,
            String targetScope,
            Integer targetRoomTypeId
    ) {
        public int priority() {
            return resolved == null ? 0 : resolved.priority();
        }

        public boolean isPremium() {
            return resolved != null && resolved.isPremium();
        }

        public PropertyAdView toView(boolean isHero) {
            if (resolved == null || resolved.priority() <= 0) return null;
            boolean effectiveHero = isHero && resolved.isPremium();
            return new PropertyAdView(
                    resolved.campaignId(),
                    resolved.packageName(),
                    resolved.tier(),
                    resolved.priority(),
                    resolved.displayStyle().name(),
                    resolved.badgeLabel(),
                    effectiveHero,
                    targetScope,
                    targetRoomTypeId
            );
        }
    }

    /**
     * Xác định chiến dịch hợp lệ ưu tiên cao nhất cho từng Nhà trọ (dùng trên Trang chủ /api/public/properties).
     * Xét cả chiến dịch toàn nhà trọ (targetSubId == null) lẫn chiến dịch loại phòng (targetSubId != null):
     *   - Lấy chiến dịch có priority cao nhất, KHÔNG cộng dồn.
     *   - Nếu cùng priority: ưu tiên chiến dịch toàn nhà trọ (targetSubId == null), sau đó campaignId nhỏ hơn (ổn định).
     */
    public static Map<Integer, MatchedCampaign> selectBestCampaignByProperty(List<AdvertisementCampaign> activeCampaigns) {
        Map<Integer, MatchedCampaign> bestByProperty = new HashMap<>();
        if (activeCampaigns == null || activeCampaigns.isEmpty()) return bestByProperty;

        for (AdvertisementCampaign campaign : activeCampaigns) {
            if (campaign == null || campaign.getTargetId() == null) continue;
            ServiceAdTierPolicy.ResolvedTier resolved = ServiceAdTierPolicy.resolveFromCampaign(campaign);
            if (resolved == null || resolved.priority() <= 0) continue;

            String scope = campaign.getTargetSubId() == null ? SCOPE_PROPERTY : SCOPE_ROOM_TYPE;
            MatchedCampaign incoming = new MatchedCampaign(resolved, scope, campaign.getTargetSubId());

            bestByProperty.merge(campaign.getTargetId(), incoming, (existing, candidate) -> {
                if (candidate.priority() != existing.priority()) {
                    return candidate.priority() > existing.priority() ? candidate : existing;
                }
                // Cùng độ ưu tiên trên Trang chủ: ưu tiên quảng cáo toàn nhà trọ hơn loại phòng lẻ
                boolean existingPropWide = SCOPE_PROPERTY.equals(existing.targetScope());
                boolean candidatePropWide = SCOPE_PROPERTY.equals(candidate.targetScope());
                if (candidatePropWide != existingPropWide) {
                    return candidatePropWide ? candidate : existing;
                }
                return compareCampaignId(candidate, existing) < 0 ? candidate : existing;
            });
        }
        return bestByProperty;
    }

    /**
     * Ánh xạ chiến dịch quảng cáo nhà trọ & loại phòng sang danh sách loại phòng khớp bộ lọc trên Trang Tìm phòng:
     *   1. Chiến dịch riêng cho loại phòng (targetSubId == roomTypeId): áp dụng cho đúng loại phòng đó.
     *   2. Chiến dịch toàn nhà trọ (targetSubId == null): chọn DUY NHẤT 1 loại phòng đại diện của nhà trọ trong
     *      tập kết quả phù hợp bộ lọc (ưu tiên còn phòng trống trước, sau đó đứng đầu theo tiêu chí sắp xếp hiện tại)
     *      để không để 1 gói nhà trọ chiếm nhiều vị trí quảng cáo.
     *   3. Nếu loại phòng đại diện đồng thời có cả chiến dịch riêng lẫn chiến dịch toàn nhà trọ:
     *      chọn chiến dịch có priority cao hơn (nếu bằng nhau ưu tiên chiến dịch riêng), KHÔNG cộng dồn.
     */
    public static Map<Integer, MatchedCampaign> resolveSearchRoomTypeCampaigns(
            List<RoomType> matchedRoomTypes,
            List<AdvertisementCampaign> activeCampaigns,
            Comparator<RoomType> secondaryComparator,
            Map<Integer, Long> vacancies
    ) {
        Map<Integer, MatchedCampaign> result = new HashMap<>();
        if (matchedRoomTypes == null || matchedRoomTypes.isEmpty()
                || activeCampaigns == null || activeCampaigns.isEmpty()) {
            return result;
        }

        // Bước 1: Gom chiến dịch tốt nhất theo từng roomTypeId (targetSubId != null) và theo từng propertyId (targetSubId == null)
        Map<Integer, MatchedCampaign> bestByRoomType = new HashMap<>();
        Map<Integer, MatchedCampaign> bestPropertyWide = new HashMap<>();

        for (AdvertisementCampaign campaign : activeCampaigns) {
            if (campaign == null || campaign.getTargetId() == null) continue;
            ServiceAdTierPolicy.ResolvedTier resolved = ServiceAdTierPolicy.resolveFromCampaign(campaign);
            if (resolved == null || resolved.priority() <= 0) continue;

            if (campaign.getTargetSubId() != null) {
                MatchedCampaign incoming = new MatchedCampaign(resolved, SCOPE_ROOM_TYPE, campaign.getTargetSubId());
                bestByRoomType.merge(campaign.getTargetSubId(), incoming, PropertyAdTierPolicy::pickHigherPriority);
            } else {
                MatchedCampaign incoming = new MatchedCampaign(resolved, SCOPE_PROPERTY, null);
                bestPropertyWide.merge(campaign.getTargetId(), incoming, PropertyAdTierPolicy::pickHigherPriority);
            }
        }

        // Bước 2: Gán trước các chiến dịch mua riêng cho từng loại phòng cụ thể
        Map<Integer, List<RoomType>> typesByProperty = new LinkedHashMap<>();
        for (RoomType roomType : matchedRoomTypes) {
            Integer rtId = roomType.getRoomTypeId();
            Integer propId = roomType.getProperty() != null ? roomType.getProperty().getPropertyId() : null;
            if (propId != null) {
                typesByProperty.computeIfAbsent(propId, k -> new ArrayList<>()).add(roomType);
            }
            MatchedCampaign direct = bestByRoomType.get(rtId);
            if (direct != null) {
                result.put(rtId, direct);
            }
        }

        // Bước 3: Với mỗi nhà trọ có chiến dịch toàn nhà trọ, chọn duy nhất 1 loại phòng đại diện phù hợp nhất
        Map<Integer, Long> safeVacancies = vacancies == null ? Map.of() : vacancies;
        Comparator<RoomType> representativeOrder = Comparator
                .comparing((RoomType rt) -> safeVacancies.getOrDefault(rt.getRoomTypeId(), 0L) > 0 ? 0 : 1)
                .thenComparing(secondaryComparator)
                .thenComparing(RoomType::getRoomTypeId);

        for (Map.Entry<Integer, MatchedCampaign> entry : bestPropertyWide.entrySet()) {
            Integer propId = entry.getKey();
            MatchedCampaign propCampaign = entry.getValue();
            List<RoomType> candidates = typesByProperty.get(propId);
            if (candidates == null || candidates.isEmpty()) continue;

            // Chọn loại phòng đại diện tốt nhất của nhà trọ trong tập kết quả khớp bộ lọc
            RoomType representative = candidates.stream().min(representativeOrder).orElse(null);
            if (representative == null) continue;

            Integer repId = representative.getRoomTypeId();
            MatchedCampaign existingDirect = result.get(repId);
            if (existingDirect == null) {
                result.put(repId, propCampaign);
            } else if (propCampaign.priority() > existingDirect.priority()) {
                // Quảng cáo toàn nhà trọ có cấp cao hơn quảng cáo loại phòng lẻ -> lấy cấp cao hơn (không cộng dồn)
                result.put(repId, propCampaign);
            }
            // Nếu quảng cáo riêng loại phòng >= quảng cáo nhà trọ: giữ chiến dịch riêng của loại phòng đại diện
        }

        return result;
    }

    /**
     * Bộ so sánh chuẩn cho Trang Tìm phòng (chạy trên TOÀN BỘ kết quả khớp bộ lọc TRƯỚC KHI PHÂN TRANG):
     *   1. effectiveAdPriority DESC (PREMIUM 300 > FEATURED 200 > BASIC 100 > NORMAL 0).
     *   2. Trong cùng cấp quảng cáo (priority > 0):
     *      - Chế độ Đề xuất / Mới nhất: luân phiên công bằng mỗi 30 phút dựa trên (roomTypeId, rotationBucket)
     *        để nhiều nhà trọ cùng gói chia sẻ cơ hội đứng đầu / banner mà vẫn ổn định khi chuyển trang.
     *      - Các chế độ sắp xếp theo giá / diện tích / đánh giá / khoảng cách: giữ tiêu chí sắp xếp người dùng
     *        chọn trong từng nhóm cấp độ quảng cáo (không để sort phụ phá vỡ phân tầng quảng cáo).
     *   3. Nhóm thông thường (priority == 0): áp dụng chính xác tiêu chí sắp xếp của người dùng.
     *   4. Tie-breaker ổn định: roomTypeId DESC.
     */
    public static Comparator<RoomType> buildSearchComparator(
            String sortMode,
            long rotationBucket,
            Function<RoomType, MatchedCampaign> matchFn,
            Comparator<RoomType> secondaryComparator
    ) {
        boolean rotateSponsored = "recommended".equals(sortMode) || "newest".equals(sortMode);
        return (a, b) -> {
            MatchedCampaign mA = matchFn.apply(a);
            MatchedCampaign mB = matchFn.apply(b);
            int prioA = mA == null ? 0 : Math.max(0, mA.priority());
            int prioB = mB == null ? 0 : Math.max(0, mB.priority());
            if (prioA != prioB) {
                return Integer.compare(prioB, prioA);
            }

            if (prioA > 0 && rotateSponsored) {
                long rotA = ServiceAdTierPolicy.deterministicRotationKey(a.getRoomTypeId(), rotationBucket);
                long rotB = ServiceAdTierPolicy.deterministicRotationKey(b.getRoomTypeId(), rotationBucket);
                int rotCmp = Long.compareUnsigned(rotA, rotB);
                if (rotCmp != 0) return rotCmp;
            }

            int sec = secondaryComparator.compare(a, b);
            if (sec != 0) return sec;
            return Integer.compare(b.getRoomTypeId(), a.getRoomTypeId());
        };
    }

    /**
     * Bộ so sánh chuẩn cho danh sách Nhà trọ nổi bật trên Trang chủ (/api/public/properties):
     *   1. effectiveAdPriority DESC (Cao cấp > Nổi bật > Cơ bản > Thông thường).
     *   2. Trong cùng cấp quảng cáo (priority > 0): luân phiên xác định mỗi 30 phút theo (propertyId, rotationBucket).
     *   3. Nhóm thông thường: propertyId DESC (nhà trọ mới nhất trước).
     */
    public static <T> Comparator<T> buildHomePropertyComparator(
            long rotationBucket,
            ToIntFunction<T> priorityFn,
            ToIntFunction<T> propertyIdFn
    ) {
        return (a, b) -> {
            int prioA = Math.max(0, priorityFn.applyAsInt(a));
            int prioB = Math.max(0, priorityFn.applyAsInt(b));
            if (prioA != prioB) {
                return Integer.compare(prioB, prioA);
            }
            if (prioA > 0) {
                long rotA = ServiceAdTierPolicy.deterministicRotationKey(propertyIdFn.applyAsInt(a), rotationBucket);
                long rotB = ServiceAdTierPolicy.deterministicRotationKey(propertyIdFn.applyAsInt(b), rotationBucket);
                int rotCmp = Long.compareUnsigned(rotA, rotB);
                if (rotCmp != 0) return rotCmp;
            }
            return Integer.compare(propertyIdFn.applyAsInt(b), propertyIdFn.applyAsInt(a));
        };
    }

    private static MatchedCampaign pickHigherPriority(MatchedCampaign existing, MatchedCampaign incoming) {
        if (incoming.priority() != existing.priority()) {
            return incoming.priority() > existing.priority() ? incoming : existing;
        }
        return compareCampaignId(incoming, existing) < 0 ? incoming : existing;
    }

    private static int compareCampaignId(MatchedCampaign a, MatchedCampaign b) {
        long idA = a.resolved() != null && a.resolved().campaignId() != null ? a.resolved().campaignId() : Long.MAX_VALUE;
        long idB = b.resolved() != null && b.resolved().campaignId() != null ? b.resolved().campaignId() : Long.MAX_VALUE;
        return Long.compare(idA, idB);
    }
}
