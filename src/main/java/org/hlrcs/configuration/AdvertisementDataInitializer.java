/*
 * Module Quảng cáo và Đẩy nổi bật · Backend Spring Boot.
 * Khởi tạo dữ liệu mặc định (idempotent) khi khởi động ứng dụng:
 *   - 9 gói cấp độ theo đơn giá ngày (PER_DAY, chọn linh hoạt 1–60 ngày):
 *       3 cấp (Cơ bản 100 TEAL · Nổi bật 200 PURPLE · Cao cấp 300 GOLD) × 3 loại (Nhà trọ, Dịch vụ, Cộng đồng).
 *   - Tự động chuyển các gói cố định cũ (PROP_1D..30D, SVC_1D..30D, COMM_1D..30D) sang inactive để bảo toàn khóa ngoại
 *     của lịch sử chiến dịch & đơn hàng cũ mà không gây trùng lặp trên giao diện mua gói mới.
 *   - 8 vị trí hiển thị quảng cáo cấu hình được bởi Admin.
 *   - Bản ghi cấu hình nền tảng & chính sách hoàn tiền.
 * Không bao giờ ghi đè cấu hình hay đơn giá mà Admin đã chỉnh sửa trong database.
 */
package org.hlrcs.configuration;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.AdvertisementPackage;
import org.hlrcs.entity.AdvertisementPlacement;
import org.hlrcs.entity.AdvertisementPlatformSetting;
import org.hlrcs.entity.enums.AdCampaignStatus;
import org.hlrcs.entity.enums.AdModerationStatus;
import org.hlrcs.repository.AdvertisementCampaignRepository;
import org.hlrcs.entity.enums.AdDisplayStyle;
import org.hlrcs.entity.enums.AdTargetType;
import org.hlrcs.repository.AdvertisementPackageRepository;
import org.hlrcs.repository.AdvertisementPlacementRepository;
import org.hlrcs.repository.AdvertisementPlatformSettingRepository;
import org.hlrcs.service.AdPricingCalculator;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class AdvertisementDataInitializer implements ApplicationRunner {

    /** Danh sách mã gói cố định cũ cần tắt khi nâng cấp sang mô hình 3 cấp gói tính theo ngày (giữ nguyên bản ghi bảo toàn FK). */
    public static final Set<String> LEGACY_FIXED_PACKAGE_CODES = Set.of(
            "PROP_1D", "PROP_3D", "PROP_7D", "PROP_15D", "PROP_30D",
            "SVC_1D", "SVC_3D", "SVC_7D", "SVC_15D", "SVC_30D",
            "COMM_1D", "COMM_3D", "COMM_7D", "COMM_15D", "COMM_30D"
    );

    private final AdvertisementCampaignRepository campaigns;
    private final AdvertisementPackageRepository packages;
    private final AdvertisementPlacementRepository placements;
    private final AdvertisementPlatformSettingRepository platformSettings;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedPackages();
        seedPlacements();
        seedPlatformSettings();
        // Preserve historical records without activating or charging unsubmitted purchases.
        campaigns.findUnpaidLegacyReviewRequests().forEach(c -> {
            c.setStatus(AdCampaignStatus.CANCELLED);
            c.setModerationStatus(AdModerationStatus.NOT_REQUIRED);
            c.setCancellationNote("Đã chuyển sang mua trực tiếp. Vui lòng chọn lại gói để thanh toán.");
        });
        // Older installations enabled a second review for sponsored community posts.
        packages.findAll().stream().filter(AdvertisementPackage::isRequiresModeration)
                .forEach(pkg -> pkg.setRequiresModeration(false));
        platformSettings.findById(1).ifPresent(settings -> {
            settings.setPropertyRequiresModeration(false);
            settings.setServiceRequiresModeration(false);
            settings.setCommunityRequiresModeration(false);
        });
    }

    private void seedPackages() {
        List<AdvertisementPackage> defaults = List.of(
                // === NHÀ TRỌ / PHÒNG TRỌ (PROPERTY) — 3 cấp độ × chọn 1–60 ngày ===
                tierPkg("PROP_BASIC", AdTargetType.PROPERTY, "Nhà trọ · Cơ bản",
                        "Ưu tiên hiển thị nhà trọ trên nhóm tin thường tại Tìm phòng và Bản đồ với chi phí tiết kiệm.",
                        25000, 100, AdDisplayStyle.TEAL, 1,
                        "[\"Huy hiệu Tài trợ · Cơ bản với viền xanh teal\",\"Ưu tiên hiển thị trên toàn bộ nhà trọ thường\",\"Thống kê lượt hiển thị và lượt click theo ngày\"]"),
                tierPkg("PROP_FEATURED", AdTargetType.PROPERTY, "Nhà trọ · Nổi bật",
                        "Nổi bật rõ rệt trên Trang chủ, Tìm phòng & Bản đồ, đứng trên toàn bộ gói Cơ bản.",
                        45000, 200, AdDisplayStyle.PURPLE, 2,
                        "[\"Huy hiệu Tài trợ · Nổi bật với viền tím thu hút\",\"Luôn đứng trên gói Cơ bản và tin thường\",\"Ưu tiên ghim nổi bật trên Bản đồ Hòa Lạc & Báo cáo CTR\"]"),
                tierPkg("PROP_PREMIUM", AdTargetType.PROPERTY, "Nhà trọ · Cao cấp",
                        "Cấp độ cao nhất — luôn dẫn đầu danh sách Nhà trọ và tối đa lượt đặt lịch xem phòng.",
                        75000, 300, AdDisplayStyle.GOLD, 3,
                        "[\"Huy hiệu Tài trợ · Cao cấp viền vàng kim sang trọng\",\"Luôn nằm trong nhóm ưu tiên cao nhất mọi vị trí Nhà trọ\",\"Gia hạn linh hoạt 1–60 ngày\"]"),

                // === BÀI VIẾT DỊCH VỤ (SERVICE_POST) — thanh toán ngay, 3 cấp độ × chọn 1–60 ngày ===
                tierPkg("SVC_BASIC", AdTargetType.SERVICE_POST, "Dịch vụ · Cơ bản",
                        "Ưu tiên dịch vụ trước toàn bộ dịch vụ thường trong cùng danh mục và khu vực.",
                        15000, 100, AdDisplayStyle.TEAL, 1,
                        "[\"Huy hiệu Tài trợ · Cơ bản trên góc ảnh dịch vụ\",\"Viền xanh teal nổi bật, đứng trên dịch vụ miễn phí\",\"Thống kê lượt xem, lượt mở chi tiết và lượt liên hệ\"]"),
                tierPkg("SVC_FEATURED", AdTargetType.SERVICE_POST, "Dịch vụ · Nổi bật",
                        "Tăng mạnh độ nhận diện và lượt gọi với thẻ viền tím, đứng trên toàn bộ gói Cơ bản.",
                        29000, 200, AdDisplayStyle.PURPLE, 2,
                        "[\"Huy hiệu Tài trợ · Nổi bật với biểu tượng Sao trên ảnh\",\"Viền tím sang trọng, luôn ưu tiên trên gói Cơ bản\",\"Luân phiên công bằng trong nhóm Nổi bật & báo cáo CTR\"]"),
                tierPkg("SVC_PREMIUM", AdTargetType.SERVICE_POST, "Dịch vụ · Cao cấp",
                        "Vị trí dẫn đầu danh sách Dịch vụ với giao diện vàng kim nổi bật nhất hệ thống.",
                        49000, 300, AdDisplayStyle.GOLD, 3,
                        "[\"Huy hiệu Tài trợ · Cao cấp với biểu tượng Vương miện\",\"Viền vàng kim & nền gradient sang trọng, luôn nằm nhóm đầu\",\"Tối ưu tiếp cận sinh viên & cư dân Hòa Lạc\"]"),

                // === BÀI VIẾT CỘNG ĐỒNG (COMMUNITY_POST) — 3 cấp độ × chọn 1–60 ngày ===
                tierPkg("COMM_BASIC", AdTargetType.COMMUNITY_POST, "Cộng đồng · Cơ bản",
                        "Đẩy bài pass phòng, tìm bạn ở ghép hoặc thanh lý đồ lên nhóm tin tài trợ cơ bản.",
                        9000, 100, AdDisplayStyle.TEAL, 1,
                        "[\"Huy hiệu Tài trợ · Cơ bản trên bảng tin Cộng đồng\",\"Hiển thị đúng chuyên mục và bộ lọc người đọc\",\"Giữ nguyên tương tác bình luận & chia sẻ\"]"),
                tierPkg("COMM_FEATURED", AdTargetType.COMMUNITY_POST, "Cộng đồng · Nổi bật",
                        "Ưu tiên phân phối bài viết cao hơn gói Cơ bản trên Bảng tin và Chuyên mục.",
                        19000, 200, AdDisplayStyle.PURPLE, 2,
                        "[\"Huy hiệu Tài trợ · Nổi bật thu hút ánh nhìn\",\"Độ ưu tiên phân phối cao hơn gói Cơ bản\",\"Thống kê lượt hiển thị và lượt liên hệ theo ngày\"]"),
                tierPkg("COMM_PREMIUM", AdTargetType.COMMUNITY_POST, "Cộng đồng · Cao cấp",
                        "Cấp độ hiển thị cao nhất cho bài viết cộng đồng cần tiếp cận nhanh trong thời gian ngắn.",
                        35000, 300, AdDisplayStyle.GOLD, 3,
                        "[\"Huy hiệu Tài trợ · Cao cấp nổi bật nhất bảng tin\",\"Luôn dẫn đầu hàng đợi phân phối bài viết Cộng đồng\",\"Chọn linh hoạt 1–60 ngày\"]")
        );

        for (AdvertisementPackage item : defaults) {
            var existing = packages.findByCode(item.getCode()).orElse(null);
            if (existing == null) {
                packages.save(item);
            } else if (existing.getBenefitsJson() != null && item.getCode().endsWith("_PREMIUM")) {
                // Chỉ bỏ lời hứa giảm giá cũ, giữ các quyền lợi khác do quản trị viên chỉnh sửa.
                String benefits = existing.getBenefitsJson();
                String updated = benefits
                        .replace("Gia hạn linh hoạt 1–60 ngày, ưu đãi lên tới 40%", "Gia hạn linh hoạt 1–60 ngày")
                        .replace("Tối ưu tiếp cận sinh viên & cư dân Hòa Lạc, giảm đến 40%", "Tối ưu tiếp cận sinh viên & cư dân Hòa Lạc")
                        .replace("Chọn linh hoạt 1–60 ngày với ưu đãi dài ngày đến 40%", "Chọn linh hoạt 1–60 ngày");
                if (!updated.equals(benefits)) existing.setBenefitsJson(updated);
            }
        }

        // Chuyển các gói cố định cũ sang inactive + FIXED (không xóa để bảo toàn FK của lịch sử đơn hàng cũ)
        for (String legacyCode : LEGACY_FIXED_PACKAGE_CODES) {
            packages.findByCode(legacyCode).ifPresent(oldPkg -> {
                boolean changed = false;
                if (oldPkg.isActive()) {
                    oldPkg.setActive(false);
                    changed = true;
                }
                if (!AdPricingCalculator.BILLING_FIXED.equalsIgnoreCase(oldPkg.getBillingMode())) {
                    oldPkg.setBillingMode(AdPricingCalculator.BILLING_FIXED);
                    changed = true;
                }
                if (changed) {
                    packages.save(oldPkg);
                }
            });
        }
    }

    private void seedPlacements() {
        List<AdvertisementPlacement> defaults = List.of(
                placement("HOME_PROPERTY", "Trang chủ · Nhà trọ nổi bật", AdTargetType.PROPERTY, 4, null, "PRIORITY_WEIGHTED",
                        "Ưu tiên hiển thị các nhà trọ đang quảng cáo tại khu vực Trang chủ."),
                placement("SEARCH_PROPERTY", "Trang tìm phòng · Kết quả ưu tiên", AdTargetType.PROPERTY, 4, null, "PRIORITY_WEIGHTED",
                        "Đẩy nhà trọ khớp bộ lọc tìm kiếm lên nhóm đầu danh sách theo cấp gói mà không phá vỡ bộ lọc."),
                placement("MAP_PROPERTY", "Bản đồ · Danh sách & Marker nổi bật", AdTargetType.PROPERTY, 4, null, "PRIORITY_WEIGHTED",
                        "Làm nổi bật nhà trọ được tài trợ trong danh sách bản đồ và ghim giá trên bản đồ."),
                placement("SUGGESTED_PROPERTY", "Khu vực Nhà trọ gợi ý", AdTargetType.PROPERTY, 3, null, "PRIORITY_WEIGHTED",
                        "Luân phiên giới thiệu nhà trọ tài trợ trong danh sách gợi ý phù hợp."),
                placement("HOME_SERVICE", "Trang chủ · Dịch vụ nổi bật", AdTargetType.SERVICE_POST, 3, null, "PRIORITY_WEIGHTED",
                        "Hiển thị dịch vụ được tài trợ tại khu vực dịch vụ trên Trang chủ."),
                placement("SERVICE_LIST", "Trang dịch vụ & Danh mục dịch vụ", AdTargetType.SERVICE_POST, 12, null, "PRIORITY_WEIGHTED",
                        "Ưu tiên toàn bộ dịch vụ tài trợ theo cấp gói trong cùng danh mục và bộ lọc khu vực."),
                placement("SUGGESTED_SERVICE", "Khu vực Dịch vụ gợi ý", AdTargetType.SERVICE_POST, 3, null, "PRIORITY_WEIGHTED",
                        "Đề xuất dịch vụ tài trợ liên quan tại trang chi tiết dịch vụ."),
                placement("COMMUNITY_FEED", "Bảng tin Cộng đồng", AdTargetType.COMMUNITY_POST, 2, 6, "PRIORITY_WEIGHTED",
                        "Chèn bài viết cộng đồng được tài trợ theo cấp gói sau mỗi 6 bài viết thường.")
        );

        for (AdvertisementPlacement item : defaults) {
            if (placements.findByCode(item.getCode()).isEmpty()) {
                placements.save(item);
            }
        }
    }

    private void seedPlatformSettings() {
        if (platformSettings.findById(1).isEmpty()) {
            platformSettings.save(AdvertisementPlatformSetting.builder()
                    .settingId(1)
                    .orderExpiryMinutes(30)
                    .propertyRequiresModeration(false)
                    .serviceRequiresModeration(false)
                    .communityRequiresModeration(false)
                    .refundPolicyText("""
                            1. Hủy trước khi thanh toán: Người dùng có thể hủy miễn phí bất kỳ lúc nào; đơn QR chưa thanh toán sẽ tự hết hiệu lực.
                            2. Hủy sau khi thanh toán nhưng chưa kích hoạt: Ghi nhận yêu cầu hoàn tiền để Admin kiểm tra đối soát ngân hàng thực tế trước khi hoàn trả.
                            3. Dừng chiến dịch đang chạy: Cho phép tạm dừng hoặc kết thúc sớm theo chính sách; phần thời gian đã phân phối không tự động hoàn tiền.
                            4. Đình chỉ do vi phạm nội dung: Không hoàn tiền cho thời gian vi phạm chính sách cộng đồng/nhà trọ/dịch vụ.
                            5. Lỗi hiển thị do hệ thống NestHub: Admin xác minh nhật ký hệ thống để bù thời gian hiển thị hoặc xử lý hoàn tiền sau khi xác nhận giao dịch thực tế.
                            """)
                    .build());
        }
    }

    private static AdvertisementPackage tierPkg(String code, AdTargetType targetType, String name, String description,
                                                long dailyPriceVnd, int priorityWeight, AdDisplayStyle displayStyle,
                                                int displayOrder, String benefitsJson) {
        return AdvertisementPackage.builder()
                .code(code)
                .targetType(targetType)
                .name(name)
                .description(description)
                .durationDays(1)
                .billingMode(AdPricingCalculator.BILLING_PER_DAY)
                .minDays(AdPricingCalculator.DEFAULT_MIN_DAYS)
                .maxDays(AdPricingCalculator.DEFAULT_MAX_DAYS)
                .price(BigDecimal.valueOf(dailyPriceVnd))
                .priorityWeight(priorityWeight)
                .displayStyle(displayStyle)
                .requiresModeration(false)
                .active(true)
                .displayOrder(displayOrder)
                .benefitsJson(benefitsJson)
                .build();
    }

    private static AdvertisementPlacement placement(String code, String name, AdTargetType targetType,
                                                    int maxSlots, Integer feedInterval, String rotationMode,
                                                    String description) {
        return AdvertisementPlacement.builder()
                .code(code)
                .name(name)
                .targetType(targetType)
                .maxSlots(maxSlots)
                .feedInterval(feedInterval)
                .rotationMode(rotationMode)
                .enabled(true)
                .description(description)
                .build();
    }

    public static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Không thể băm SHA-256", e);
        }
    }
}
