/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho hóa đơn và công nợ · dịch vụ.
 * Phụ thuộc nội bộ gồm «RentalContractRequest.java», «RoomBillingRequest.java», «BankAccount.java», «RoomBill.java», «RoomBillItem.java», «RoomTenancy.java», «RoomUtilityMeterBaseline.java».
 * Được tham chiếu từ «BillingTestDataRunner.java», «BillingSeedAndEmailAllowlistTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingTestDataService», «Mode», «EnvironmentInfo», «ScenarioRecord», «VerificationReport», «ExecutionReport», «inspectAndAssertSafeEnvironment».
 * BillingTestDataService.java · F01721 · docs/modules/M02.md. Bảng liên quan gồm rental_contracts, room_tenancies, room_bills, users.
 */
package org.hlrcs.seed;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RentalContractRequest;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.entity.*;
import org.hlrcs.entity.BankAccount.SetupMethod;
import org.hlrcs.entity.RoomBill.DispatchStatus;
import org.hlrcs.entity.RoomBill.EmailStatus;
import org.hlrcs.entity.RoomBill.InvoiceType;
import org.hlrcs.entity.RoomBill.Kind;
import org.hlrcs.entity.RoomBillItem.ItemType;
import org.hlrcs.entity.RoomUtilityReading.ReadingStatus;
import org.hlrcs.entity.RoomUtilityReading.WaterMode;
import org.hlrcs.entity.enums.UserRole;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.repository.*;
import org.hlrcs.service.BillingNotificationService;
import org.hlrcs.service.InvoicePaymentSnapshotService;
import org.hlrcs.service.PaymentAccountResolver;
import org.hlrcs.service.RoomBillingService;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import javax.imageio.ImageIO;
import javax.sql.DataSource;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Connection;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.List;

/* Cung cấp «BillingTestDataService» trong phạm vi hóa đơn và công nợ · dịch vụ. */
/**
 * Safe, repeatable, transactional Reset + Comprehensive Seed + Verification service
 * for NestHub Billing, Contracts, Electricity, Water, Debt, and Manual Payment Testing.
 *
 * Safety invariants:
 * - Strictly refuses to execute on non-local / production databases.
 * - Never drops databases, never disables FK constraints, never deletes preserved tables
 *   (users, properties, room_types, rooms, banks, services, amenities, etc.).
 * - Never sends real emails during reset or seed.
 * - Uses existing property IDs, room IDs, room prices, and existing test tenant accounts.
 */
@Service
@RequiredArgsConstructor
public class BillingTestDataService {

    /* Tập giá trị được dùng cho «Mode» trong các phép so sánh hoặc chuyển trạng thái. */
    public enum Mode {
        /* DRY_RUN — xem trước thao tác. */
        DRY_RUN,
        /* RESET_ONLY — chỉ đặt lại. */
        RESET_ONLY,
        /* SEED_ONLY — chỉ tạo dữ liệu mẫu. */
        SEED_ONLY,
        /* RESET_AND_SEED — đặt lại rồi tạo mẫu. */
        RESET_AND_SEED,
        /* VERIFY_DATA — kiểm tra dữ liệu. */
        VERIFY_DATA
    }

    public static final String TENANT_01_NAME = "Đào Duy Ninh";
    public static final String TENANT_01_EMAIL = "duyning28012004@gmail.com";
    public static final String TENANT_01_FALLBACK_PHONE = "0395363248";

    public static final String TENANT_02_NAME = "Duy Ninh";
    public static final String TENANT_02_EMAIL = "ninhddhe186113@fpt.edu.vn";
    public static final String TENANT_02_FALLBACK_PHONE = "0900000113";

    public static final Set<String> TEST_EMAIL_ALLOWLIST = Set.of(
            TENANT_01_EMAIL.toLowerCase(Locale.ROOT),
            TENANT_02_EMAIL.toLowerCase(Locale.ROOT)
    );

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    /**
     * Exact child-to-parent deletion order respecting all FK constraints without disabling FK checks.
     */
    public static final List<String> RESET_TABLES_ORDERED = List.of(
            "room_bill_notification_logs",
            "room_bill_payment_proofs",
            "room_bill_payments",
            "room_bill_items",
            "invoice_payment_snapshots",
            "bank_reconciliation_transactions",
            "room_bills",
            "room_utility_readings",
            "room_utility_meter_baselines",
            "property_utility_configs",
            "rental_contract_documents",
            "room_occupants",
            "room_tenancies",
            "rental_contracts",
            "property_payment_settings",
            "property_billing_configs",
            "invoice_payment_settings",
            "bank_accounts",
            "payment_qr_assets",
            "payment_audit_logs",
            "bankhub_webhook_events",
            "bankhub_link_sessions",
            "host_bankhub_companies"
    );

    public static final List<String> PRESERVED_TABLES = List.of(
            "users",
            "properties",
            "room_types",
            "rooms",
            "banks",
            "services",
            "service_categories",
            "capabilities",
            "user_capabilities"
    );

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «EnvironmentInfo». */
    public record EnvironmentInfo(String activeProfiles, String jdbcUrl, String databaseName, String productName) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «ScenarioRecord». */
    public record ScenarioRecord(
            String code,
            Integer propertyId,
            String propertyName,
            Integer roomId,
            String roomNumber,
            String tenantName,
            String tenantEmail,
            Long contractId,
            String cycleLabel,
            Long invoiceId,
            String invoiceType,
            String billingMonth,
            String statusLabel,
            String totalAmount,
            String paidAmount,
            String outstanding,
            String summary,
            String uiTestSteps,
            String expectedResult
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý xác minh · báo cáo. */
    public record VerificationReport(
            boolean passed,
            Map<String, Long> preservedCounts,
            Map<String, Long> businessCounts,
            List<String> checksPassed,
            List<String> violations
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý báo cáo. */
    public record ExecutionReport(
            Mode mode,
            LocalDate referenceDate,
            EnvironmentInfo envInfo,
            Map<String, Long> countsBefore,
            Map<String, Long> countsAfter,
            Map<String, Long> preservedBefore,
            Map<String, Long> preservedAfter,
            boolean skippedSeedBecauseAlreadyPresent,
            List<ScenarioRecord> scenarios,
            VerificationReport verification
    ) {}

    private final DataSource dataSource;
    private final JdbcTemplate jdbc;
    private final Environment env;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper json;

    private final UserRepository users;
    private final PropertyRepository properties;
    private final RoomRepository rooms;
    private final RentalContractRepository contracts;
    private final RentalContractDocumentRepository contractDocuments;
    private final RoomTenancyRepository tenancies;
    private final PropertyUtilityConfigRepository utilityConfigs;
    private final RoomUtilityReadingRepository utilityReadings;
    private final RoomUtilityMeterBaselineRepository meterBaselines;
    private final RoomBillRepository bills;
    private final RoomBillItemRepository billItems;
    private final RoomBillPaymentRepository payments;
    private final RoomBillPaymentProofRepository proofs;
    private final RoomBillNotificationLogRepository notificationLogs;
    private final PaymentQrAssetRepository qrAssets;
    private final BankAccountRepository bankAccounts;
    private final PropertyPaymentSettingRepository propertyPaymentSettings;
    private final InvoicePaymentSettingRepository invoicePaymentSettings;
    private final InvoicePaymentSnapshotService snapshotService;
    private final PaymentAccountResolver paymentAccountResolver;

    /*
     * Thao tác chính đi qua «env.getActiveProfiles», «activeProfiles.isBlank», «env.getDefaultProfiles», «dataSource.getConnection», «conn.getMetaData».
     * Trả về «EnvironmentInfo».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm dừng trong thân hàm gồm «(!isLocalhost || looksLikeProd) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BillingTestDataService.execute».
     */
    public EnvironmentInfo inspectAndAssertSafeEnvironment() {
        String activeProfiles = String.join(",", env.getActiveProfiles());
        if (activeProfiles.isBlank()) {
            activeProfiles = String.join(",", env.getDefaultProfiles());
        }
        String jdbcUrl;
        String dbName;
        String product;
        try (Connection conn = dataSource.getConnection()) {
            var meta = conn.getMetaData();
            jdbcUrl = meta.getURL() != null ? meta.getURL() : "";
            dbName = conn.getCatalog() != null ? conn.getCatalog() : "";
            product = meta.getDatabaseProductName() + " " + meta.getDatabaseProductVersion();
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể kiểm tra kết nối database trước khi reset: " + ex.getMessage(), ex);
        }

        String lowerUrl = jdbcUrl.toLowerCase(Locale.ROOT);
        String lowerDb = dbName.toLowerCase(Locale.ROOT);
        String lowerProfiles = activeProfiles.toLowerCase(Locale.ROOT);

        boolean isLocalhost = lowerUrl.contains("127.0.0.1")
                || lowerUrl.contains("localhost")
                || lowerUrl.startsWith("jdbc:h2:");
        boolean looksLikeProd = lowerProfiles.contains("prod")
                || lowerDb.contains("prod")
                || lowerUrl.contains("prod");

        if (!isLocalhost || looksLikeProd) {
            throw new IllegalStateException(
                    "CHẶN AN TOÀN: Không được phép reset/seed trên môi trường không phải Local/Development! "
                            + "profile=" + activeProfiles + ", url=" + jdbcUrl + ", db=" + dbName);
        }
        return new EnvironmentInfo(activeProfiles, jdbcUrl, dbName, product);
    }

    /*
     * Thao tác chính đi qua «jdbc.queryForObject».
     * Đầu vào gồm «tableName» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «true», «false».
     * Điểm gọi trong mã gồm «BillingTestDataService.countTable», «BillingTestDataService.execute», «BillingTestDataService.resetBusinessTablesInternal».
     */
    private boolean tableExists(String tableName) {
        try {
            jdbc.queryForObject("SELECT COUNT(*) FROM " + tableName + " WHERE 1=0", Long.class);
            return true;
        } catch (Exception ex) {
            return false;
        }
    }

    /*
     * Thao tác chính đi qua «tableExists», «jdbc.queryForObject».
     * Đầu vào gồm «tableName» (String).
     * Trả về «long».
     * Điểm dừng trong thân hàm gồm «(!tableExists(tableName)) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingTestDataService.snapshotCounts».
     */
    private long countTable(String tableName) {
        if (!tableExists(tableName)) return -1L;
        Long c = jdbc.queryForObject("SELECT COUNT(*) FROM " + tableName, Long.class);
        return c != null ? c : 0L;
    }

    /*
     * Thao tác chính đi qua «countTable», «map.put».
     * Đầu vào gồm «tables» (List<String>).
     * Trả về «Map<String, Long>» với các giá trị trực tiếp như «map».
     * Điểm gọi trong mã gồm «BillingTestDataService.execute», «BillingTestDataService.verifyIntegrity», «BillingTestDataService.verifyPreservedOnly».
     */
    public Map<String, Long> snapshotCounts(List<String> tables) {
        var map = new LinkedHashMap<String, Long>();
        for (String t : tables) {
            long c = countTable(t);
            if (c >= 0) map.put(t, c);
        }
        return map;
    }

    /*
     * Thao tác chính đi qua «inspectAndAssertSafeEnvironment», «LocalDate.now», «snapshotCounts», «tableExists», «jdbc.queryForObject».
     * Đầu vào gồm «mode» (Mode), «referenceDate» (LocalDate).
     * Trả về «ExecutionReport».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(mode == Mode.DRY_RUN) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingTestDataRunner.run», «BillingSeedAndEmailAllowlistTests.resetSeedIdempotencyAndIntegrityVerificationOnIsolatedTestDb».
     * H07453 · rental_contracts, room_tenancies, room_bills.
     */
    @Transactional
    public ExecutionReport execute(Mode mode, LocalDate referenceDate) {
        EnvironmentInfo envInfo = inspectAndAssertSafeEnvironment();
        LocalDate refDate = referenceDate != null ? referenceDate : LocalDate.now(VN_ZONE);

        Map<String, Long> preservedBefore = snapshotCounts(PRESERVED_TABLES);
        Map<String, Long> countsBefore = snapshotCounts(RESET_TABLES_ORDERED);
        if (tableExists("user_notices")) {
            Long bn = jdbc.queryForObject("SELECT COUNT(*) FROM user_notices WHERE category = 'BILLING'", Long.class);
            countsBefore.put("user_notices(BILLING)", bn != null ? bn : 0L);
        }

        if (mode == Mode.DRY_RUN) {
            return new ExecutionReport(mode, refDate, envInfo, countsBefore, countsBefore,
                    preservedBefore, preservedBefore, false, List.of(), null);
        }

        if (mode == Mode.VERIFY_DATA) {
            VerificationReport vr = verifyIntegrity(preservedBefore);
            return new ExecutionReport(mode, refDate, envInfo, countsBefore, countsBefore,
                    preservedBefore, preservedBefore, false, List.of(), vr);
        }

        if (mode == Mode.RESET_ONLY || mode == Mode.RESET_AND_SEED) {
            resetBusinessTablesInternal();
        }

        List<ScenarioRecord> scenarios = List.of();
        boolean skippedSeed = false;
        if (mode == Mode.SEED_ONLY || mode == Mode.RESET_AND_SEED) {
            if (mode == Mode.SEED_ONLY && (contracts.count() > 0 || tenancies.count() > 0 || bills.count() > 0)) {
                skippedSeed = true;
            } else {
                scenarios = seedComprehensiveDataInternal(refDate);
            }
        }

        Map<String, Long> preservedAfter = snapshotCounts(PRESERVED_TABLES);
        Map<String, Long> countsAfter = snapshotCounts(RESET_TABLES_ORDERED);
        if (tableExists("user_notices")) {
            Long bn = jdbc.queryForObject("SELECT COUNT(*) FROM user_notices WHERE category = 'BILLING'", Long.class);
            countsAfter.put("user_notices(BILLING)", bn != null ? bn : 0L);
        }

        VerificationReport verification = (mode == Mode.RESET_AND_SEED || mode == Mode.SEED_ONLY)
                ? verifyIntegrity(preservedBefore)
                : verifyPreservedOnly(preservedBefore);

        return new ExecutionReport(mode, refDate, envInfo, countsBefore, countsAfter,
                preservedBefore, preservedAfter, skippedSeed, scenarios, verification);
    }

    /*
     * Thao tác chính đi qua «tableExists», «jdbc.update».
     * Điểm gọi trong mã gồm «BillingTestDataService.execute».
     */
    private void resetBusinessTablesInternal() {
        for (String table : RESET_TABLES_ORDERED) {
            if (tableExists(table)) {
                jdbc.update("DELETE FROM " + table);
            }
        }
        if (tableExists("user_notices")) {
            jdbc.update("DELETE FROM user_notices WHERE category = 'BILLING'");
        }
        // Reset room occupancy & lease dates cleanly without altering room IDs, room types, or prices
        jdbc.update("UPDATE rooms SET status = 'VACANT', lease_start_date = NULL, lease_end_date = NULL");
    }

    /*
     * Thao tác chính đi qua «users.findByEmail», «users.save», «User.builder», «passwordEncoder.encode».
     * Đầu vào gồm «email» · địa chỉ thư điện tử (String), «fullName» · họ tên (String), «fallbackPhone» (String).
     * Trả về «User».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07455 · users.
     */
    private User ensureTestTenant(String email, String fullName, String fallbackPhone) {
        return users.findByEmail(email).orElseGet(() -> users.save(User.builder()
                .email(email)
                .fullName(fullName)
                .phoneNumber(fallbackPhone)
                .passwordHash(passwordEncoder.encode("NestHubTest@2026"))
                .role(UserRole.USER)
                .status(UserStatus.ACTIVE)
                .build()));
    }

    /*
     * Thao tác chính đi qua «properties.findAll», «p.getOwner», «p.getStatus».
     * Trả về «User».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07456 · properties.
     */
    private User resolvePrimaryHost() {
        return properties.findAll().stream()
                .filter(p -> p.getOwner() != null && "ACTIVE".equalsIgnoreCase(p.getStatus()))
                .map(Property::getOwner)
                .findFirst()
                .orElseGet(() -> properties.findAll().stream()
                        .map(Property::getOwner)
                        .filter(Objects::nonNull)
                        .findFirst()
                        .orElseThrow(() -> new IllegalStateException("Không tìm thấy nhà trọ nào trong database để seed.")));
    }

    /*
     * Thao tác chính đi qua «YearMonth.from», «resolvePrimaryHost», «ensureTestTenant», «tenant1.getPhoneNumber», «tenant2.getPhoneNumber».
     * Đầu vào gồm «refDate» (LocalDate).
     * Trả về «List<ScenarioRecord>» với các giá trị trực tiếp như «scenarios».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm dừng trong thân hàm gồm «(hostProps.isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «BillingTestDataService.execute».
     * H07457 · properties, bank_accounts, property_payment_settings.
     */
    private List<ScenarioRecord> seedComprehensiveDataInternal(LocalDate refDate) {
        YearMonth curYm = YearMonth.from(refDate);
        User host = resolvePrimaryHost();
        User tenant1 = ensureTestTenant(TENANT_01_EMAIL, TENANT_01_NAME, TENANT_01_FALLBACK_PHONE);
        User tenant2 = ensureTestTenant(TENANT_02_EMAIL, TENANT_02_NAME, TENANT_02_FALLBACK_PHONE);

        String phone1 = tenant1.getPhoneNumber() != null && !tenant1.getPhoneNumber().isBlank()
                ? tenant1.getPhoneNumber() : TENANT_01_FALLBACK_PHONE;
        String phone2 = tenant2.getPhoneNumber() != null && !tenant2.getPhoneNumber().isBlank()
                ? tenant2.getPhoneNumber() : TENANT_02_FALLBACK_PHONE;

        List<Property> hostProps = properties.findAll().stream()
                .filter(p -> p.getOwner() != null && p.getOwner().getUserId().equals(host.getUserId()))
                .sorted(Comparator.comparing(Property::getPropertyId))
                .toList();
        if (hostProps.isEmpty()) {
            throw new IllegalStateException("Chủ trọ không có nhà trọ nào để seed.");
        }

        Property prop1 = hostProps.get(0);
        Property prop2 = hostProps.size() > 1 ? hostProps.get(1) : null;

        // --- 1. SEED SAFE TEST PAYMENT SETTINGS (NO REAL BANK TRANSFER QR!) ---
        Instant now = Instant.now();
        PaymentQrAsset testQrDefault = createTestQrAsset(host.getUserId(),
                "NESTHUB-TEST-QR-DEFAULT | KHONG CHUYEN TIEN | " + prop1.getName(),
                "TEST QR - KHONG CHUYEN TIEN (MAC DINH)",
                "nesthub-test-qr-default.png", now);
        PaymentQrAsset testQrProp2 = createTestQrAsset(host.getUserId(),
                "NESTHUB-TEST-QR-PROP2 | KHONG CHUYEN TIEN | " + (prop2 != null ? prop2.getName() : "NHA TRO 2"),
                "TEST QR - KHONG CHUYEN TIEN (RIENG)",
                "nesthub-test-qr-custom.png", now);

        BankAccount defaultAcc = new BankAccount();
        defaultAcc.setLandlordId(host.getUserId());
        defaultAcc.setSetupMethod(SetupMethod.UPLOADED_QR);
        defaultAcc.setBankBin("970436");
        defaultAcc.setBankCode("VCB");
        defaultAcc.setBankName("Ngân hàng TEST - Vietcombank (Không chuyển tiền)");
        defaultAcc.setAccountNumber("000000001111");
        defaultAcc.setAccountHolder("TEST CHU TRO AN KHANG KHONG CHUYEN TIEN");
        defaultAcc.setNickname("QR thử nghiệm mặc định (TEST)");
        defaultAcc.setQrImageId(testQrDefault.getId());
        defaultAcc.setQrImageUrl("/api/payment-qr-assets/" + testQrDefault.getId());
        defaultAcc.setDefaultAccount(true);
        defaultAcc.setStatus(BankAccount.Status.ACTIVE);
        defaultAcc.syncDefaultGuard();
        defaultAcc.setCreatedAt(now);
        defaultAcc.setUpdatedAt(now);
        defaultAcc = bankAccounts.saveAndFlush(defaultAcc);

        BankAccount customAcc = new BankAccount();
        customAcc.setLandlordId(host.getUserId());
        customAcc.setSetupMethod(SetupMethod.UPLOADED_QR);
        customAcc.setBankBin("970422");
        customAcc.setBankCode("MB");
        customAcc.setBankName("Ngân hàng TEST - MBBank (Không chuyển tiền)");
        customAcc.setAccountNumber("000000002222");
        customAcc.setAccountHolder("TEST CHU TRO MINH PHUC KHONG CHUYEN TIEN");
        customAcc.setNickname("QR thử nghiệm nhà trọ riêng (TEST)");
        customAcc.setQrImageId(testQrProp2.getId());
        customAcc.setQrImageUrl("/api/payment-qr-assets/" + testQrProp2.getId());
        customAcc.setDefaultAccount(false);
        customAcc.setStatus(BankAccount.Status.ACTIVE);
        customAcc.syncDefaultGuard();
        customAcc.setCreatedAt(now);
        customAcc.setUpdatedAt(now);
        customAcc = bankAccounts.saveAndFlush(customAcc);

        BankAccount manualTestAcc = new BankAccount();
        manualTestAcc.setLandlordId(host.getUserId());
        manualTestAcc.setSetupMethod(SetupMethod.MANUAL_ACCOUNT);
        manualTestAcc.setBankBin("970407");
        manualTestAcc.setBankCode("TCB");
        manualTestAcc.setBankName("Ngân hàng TEST - Techcombank (Nhập thủ công)");
        manualTestAcc.setAccountNumber("000000003333");
        manualTestAcc.setAccountHolder("TEST TAI KHOAN THU CONG KHONG CHUYEN TIEN");
        manualTestAcc.setNickname("TK nhập thủ công (TEST - Ngừng dùng)");
        manualTestAcc.setDefaultAccount(false);
        manualTestAcc.setStatus(BankAccount.Status.INACTIVE);
        manualTestAcc.syncDefaultGuard();
        manualTestAcc.setCreatedAt(now);
        manualTestAcc.setUpdatedAt(now);
        bankAccounts.saveAndFlush(manualTestAcc);

        var pps1 = new PropertyPaymentSetting();
        pps1.setPropertyId(prop1.getPropertyId());
        pps1.setLandlordId(host.getUserId());
        pps1.setUseDefaultAccount(true);
        pps1.setBankAccountId(null);
        pps1.setCreatedAt(now);
        pps1.setUpdatedAt(now);
        propertyPaymentSettings.saveAndFlush(pps1);

        if (prop2 != null) {
            var pps2 = new PropertyPaymentSetting();
            pps2.setPropertyId(prop2.getPropertyId());
            pps2.setLandlordId(host.getUserId());
            pps2.setUseDefaultAccount(false);
            pps2.setBankAccountId(customAcc.getId());
            pps2.setCreatedAt(now);
            pps2.setUpdatedAt(now);
            propertyPaymentSettings.saveAndFlush(pps2);
        }

        var invPaySetting = new InvoicePaymentSetting();
        invPaySetting.setLandlordId(host.getUserId());
        invPaySetting.setAllowedPaymentMethods(InvoicePaymentSetting.AllowedPaymentMethods.BOTH);
        invPaySetting.setShowQr(true);
        invPaySetting.setShowBankInformation(true);
        invPaySetting.setShowTransferContent(true);
        invPaySetting.setPaymentInstruction("ĐÂY LÀ DỮ LIỆU KIỂM THỬ. Vui lòng không chuyển khoản tiền thật.");
        invPaySetting.setCreatedAt(now);
        invPaySetting.setUpdatedAt(now);
        invoicePaymentSettings.saveAndFlush(invPaySetting);

        // --- 2. SEED UTILITY CONFIGS FOR PROPERTIES ---
        saveUtilityConfig(prop1.getPropertyId(), host.getUserId(), new BigDecimal("3500"),
                PropertyUtilityConfig.WaterCalculationMethod.METER_BASED, new BigDecimal("15000"), curYm.minusMonths(7).atDay(1));
        if (prop2 != null) {
            saveUtilityConfig(prop2.getPropertyId(), host.getUserId(), new BigDecimal("3500"),
                    PropertyUtilityConfig.WaterCalculationMethod.PER_PERSON, new BigDecimal("50000"), curYm.minusMonths(7).atDay(1));
        }

        // --- 3. ALLOCATE ROOMS DYNAMICALLY (ZERO HARDCODED IDs!) ---
        List<Room> p1Rooms = rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(
                prop1.getPropertyId(), host.getUserId());
        List<Room> p2Rooms = prop2 != null
                ? rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc(prop2.getPropertyId(), host.getUserId())
                : List.of();

        var scenarios = new ArrayList<ScenarioRecord>();

        // =========================================================================
        // PROPERTY 1 SCENARIOS (10 rooms in Nhà trọ An Khang)
        // =========================================================================

        // SC-01 (Room 0, e.g. P.101): MANDATORY 3-MONTH PREPAID CYCLE (2.2M + 150k x 3 = 7.05M)
        // Paid in M-1 (2 installments -> multi-payment); M & M+1 = PREPAID; M+2 = READY_TO_BILL;
        // Independent finalized Electricity (1200->1350 kWh = 525k) & Water METER (100->108 m3 = 120k) in M!
        if (p1Rooms.size() > 0) {
            Room r = p1Rooms.get(0);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(1).atDay(1);
            LocalDate end = curYm.plusMonths(10).atEndOfMonth();
            var svcs = List.of(new RentalContractRequest.ContractServiceItem(
                    "SERVICE", "Phí dịch vụ", new BigDecimal("150000"), "FIXED", 3, null));
            var ct = seedActiveContract(host, prop1, r, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                    start, end, rent, 3, 5, start.plusDays(4), svcs, List.of(), new BigDecimal("3500"), new BigDecimal("15000"), "m3", true);

            // Q1 bill in M-1: paid in full across 2 confirmed payments!
            YearMonth m1 = curYm.minusMonths(1);
            LocalDate q1From = m1.atDay(1);
            LocalDate q1Through = curYm.plusMonths(1).atEndOfMonth();
            BigDecimal rent3m = rent.multiply(BigDecimal.valueOf(3));
            BigDecimal svc3m = new BigDecimal("450000");
            RoomBill q1Bill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                    TENANT_01_NAME, TENANT_01_EMAIL, m1, m1.atDay(5), q1From, q1Through, 3, rent, rent3m,
                    List.of(new ServiceItemSpec("SERVICE", "Phí dịch vụ", "FIXED", 3, q1From, q1Through,
                            BigDecimal.valueOf(3), new BigDecimal("150000"), svc3m)),
                    EmailStatus.SENT, false);
            BigDecimal half1 = new BigDecimal("3550000");
            BigDecimal half2 = q1Bill.getTotalAmount().subtract(half1);
            recordSeedPayment(host, q1Bill, half1, m1.atDay(3), RoomBillPayment.Method.TRANSFER, "Đóng đợt 1 chu kỳ 3 tháng");
            recordSeedPayment(host, q1Bill, half2, m1.atDay(5), RoomBillPayment.Method.TRANSFER, "Đóng đủ phần còn lại chu kỳ 3 tháng");

            // Consecutive electricity & water readings M-1 (billed & PAID) -> M (1200->1350 = 525k, 100->108 = 120k, FINALIZED & READY!)
            RoomUtilityReading rdPrev = saveUtilityReading(host, r, ct.tenancy(), m1, m1.atDay(1), m1.atEndOfMonth(),
                    new BigDecimal("1080"), new BigDecimal("1200"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                    WaterMode.METER, new BigDecimal("92"), new BigDecimal("100"), new BigDecimal("15000"), 1, ReadingStatus.FINALIZED);
            RoomBill uPrev = createIssuedUtilityBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                    TENANT_01_NAME, TENANT_01_EMAIL, m1, curYm.atDay(5), rdPrev, true, true, EmailStatus.SENT);
            recordSeedPayment(host, uPrev, uPrev.getTotalAmount(), curYm.atDay(4), RoomBillPayment.Method.TRANSFER, "Thanh toán điện nước kỳ trước");

            saveUtilityReading(host, r, ct.tenancy(), curYm, curYm.atDay(1), refDate,
                    new BigDecimal("1200"), new BigDecimal("1350"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                    WaterMode.METER, new BigDecimal("100"), new BigDecimal("108"), new BigDecimal("15000"), 1, ReadingStatus.FINALIZED);

            scenarios.add(new ScenarioRecord("SC-01", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_01_NAME, TENANT_01_EMAIL, ct.contract().getId(), "Mỗi 3 tháng",
                    q1Bill.getId(), "RENT_AND_SERVICE", m1.toString(), "Đã đóng trước (M & M+1) + Sẵn sàng ĐN (M)",
                    q1Bill.getTotalAmount().toPlainString(), q1Bill.getPaidAmount().toPlainString(), "0",
                    "Chu kỳ 3 tháng đã thanh toán đủ (2 lần thu). Tháng hiện tại & tháng sau hiển thị Đã đóng trước; Điện (525k) & Nước đồng hồ (120k) sẵn sàng lập hóa đơn điện nước độc lập.",
                    "Mở Hóa đơn & công nợ -> chọn Nhà trọ An Khang -> xem tháng " + curYm + " (thấy badge Đã đóng trước, bấm Xem hóa đơn gốc) -> chuyển sang tab Tiền điện & nước để Tạo & gửi hóa đơn 645.000đ -> chuyển tháng " + curYm.plusMonths(2) + " để xem Đến kỳ lập hóa đơn mới.",
                    "Tháng " + curYm + " & " + curYm.plusMonths(1) + " hiện Đã đóng trước (không cho tạo trùng tiền phòng, không cộng trùng doanh thu), vẫn tạo & gửi email hóa đơn điện nước bình thường."));
        }

        // SC-02 (Room 1, e.g. P.102): 1-MONTH CYCLE + MULTIPLE SERVICES (FIXED & PER_PERSON) + READY TO BILL & SEND TO GMAIL
        if (p1Rooms.size() > 1) {
            Room r = p1Rooms.get(1);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(5).atDay(1);
            LocalDate end = curYm.plusMonths(6).atEndOfMonth();
            var svcs = List.of(
                    new RentalContractRequest.ContractServiceItem("INTERNET", "Internet", new BigDecimal("100000"), "FIXED", 1, null),
                    new RentalContractRequest.ContractServiceItem("CLEANING", "Vệ sinh", new BigDecimal("50000"), "PER_PERSON", 1, null),
                    new RentalContractRequest.ContractServiceItem("PARKING", "Gửi xe", new BigDecimal("120000"), "FIXED", 1, null)
            );
            var ct = seedActiveContract(host, prop1, r, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                    start, end, rent, 1, 5, start.plusDays(4), svcs,
                    List.<String[]>of(new String[]{"Nguyễn Minh Quân (Bạn cùng phòng)", "0900000202"}),
                    new BigDecimal("3500"), new BigDecimal("50000"), "người", false);

            // Historical 3 consecutive months M-3, M-2, M-1 PAID with continuous meter readings
            BigDecimal eCursor = new BigDecimal("500");
            for (int back = 3; back >= 1; back--) {
                YearMonth hm = curYm.minusMonths(back);
                BigDecimal nextE = eCursor.add(new BigDecimal("100"));
                RoomBill rb = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                        TENANT_01_NAME, TENANT_01_EMAIL, hm, hm.atDay(5), hm.atDay(1), hm.atEndOfMonth(), 1, rent, rent,
                        List.of(
                                new ServiceItemSpec("INTERNET", "Internet", "FIXED", 1, hm.atDay(1), hm.atEndOfMonth(), BigDecimal.ONE, new BigDecimal("100000"), new BigDecimal("100000")),
                                new ServiceItemSpec("CLEANING", "Vệ sinh", "PER_PERSON", 1, hm.atDay(1), hm.atEndOfMonth(), BigDecimal.valueOf(2), new BigDecimal("50000"), new BigDecimal("100000")),
                                new ServiceItemSpec("PARKING", "Gửi xe", "FIXED", 1, hm.atDay(1), hm.atEndOfMonth(), BigDecimal.ONE, new BigDecimal("120000"), new BigDecimal("120000"))
                        ), EmailStatus.SENT, false);
                recordSeedPayment(host, rb, rb.getTotalAmount(), hm.atDay(4), RoomBillPayment.Method.TRANSFER, "Thanh toán kỳ " + hm);

                RoomUtilityReading rd = saveUtilityReading(host, r, ct.tenancy(), hm, hm.atDay(1), hm.atEndOfMonth(),
                        eCursor, nextE, new BigDecimal("3500"), ReadingStatus.FINALIZED,
                        WaterMode.PER_PERSON, null, null, new BigDecimal("50000"), 2, ReadingStatus.FINALIZED);
                RoomBill ub = createIssuedUtilityBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                        TENANT_01_NAME, TENANT_01_EMAIL, hm, hm.plusMonths(1).atDay(5), rd, true, true, EmailStatus.SENT);
                recordSeedPayment(host, ub, ub.getTotalAmount(), hm.plusMonths(1).atDay(4), RoomBillPayment.Method.TRANSFER, "Thanh toán điện nước " + hm);
                eCursor = nextE;
            }
            // Current month M: Finalized utilities (800->880 kWh = 280k, Water PER_PERSON 2x50k = 100k) -> BOTH tabs READY to create & send email to Gmail!
            saveUtilityReading(host, r, ct.tenancy(), curYm, curYm.atDay(1), refDate,
                    eCursor, eCursor.add(new BigDecimal("80")), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                    WaterMode.PER_PERSON, null, null, new BigDecimal("50000"), 2, ReadingStatus.FINALIZED);

            BigDecimal estRs = rent.add(new BigDecimal("320000"));
            scenarios.add(new ScenarioRecord("SC-02", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_01_NAME, TENANT_01_EMAIL, ct.contract().getId(), "Hằng tháng",
                    null, "RENT_AND_SERVICE & UTILITIES", curYm.toString(), "Sẵn sàng lập hóa đơn (Gmail)",
                    estRs.toPlainString(), "0", estRs.toPlainString(),
                    "Hợp đồng 1 tháng + 3 dịch vụ (Internet, Vệ sinh theo 2 người, Gửi xe) + Nước theo người (2×50k=100k). Cả 2 tab đều sẵn sàng bấm Tạo & gửi email về Gmail.",
                    "Tại tháng " + curYm + ", bấm Tạo & gửi ở tab Tiền phòng & dịch vụ (" + estRs + "đ) và tab Tiền điện & nước (380.000đ) để kiểm thử gửi 2 mẫu email HTML khác nhau tới " + TENANT_01_EMAIL + ".",
                    "Hệ thống phát hành 2 hóa đơn độc lập và gửi 2 email [TEST] có mã QR thử nghiệm tới Gmail."));
        }

        // SC-03 (Room 2, e.g. P.103): 3-MONTH CYCLE WITH PARTIAL PAYMENT & CARRYOVER DEBT INTO NEW CYCLE + UTILITIES READY TO SEND TO FPT
        if (p1Rooms.size() > 2) {
            Room r = p1Rooms.get(2);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(3).atDay(1);
            LocalDate end = curYm.plusMonths(8).atEndOfMonth();
            var svcs = List.of(new RentalContractRequest.ContractServiceItem("SERVICE", "Phí dịch vụ", new BigDecimal("150000"), "FIXED", 3, null));
            var ct = seedActiveContract(host, prop1, r, tenant2, TENANT_02_NAME, phone2, TENANT_02_EMAIL,
                    start, end, rent, 3, 5, start.plusDays(4), svcs, List.of(), new BigDecimal("3500"), new BigDecimal("15000"), "m3", false);

            YearMonth q1m = curYm.minusMonths(3);
            LocalDate q1From = q1m.atDay(1);
            LocalDate q1Through = curYm.minusMonths(1).atEndOfMonth();
            BigDecimal rent3m = rent.multiply(BigDecimal.valueOf(3));
            BigDecimal svc3m = new BigDecimal("450000");
            RoomBill q1Bill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant2,
                    TENANT_02_NAME, TENANT_02_EMAIL, q1m, q1m.atDay(5), q1From, q1Through, 3, rent, rent3m,
                    List.of(new ServiceItemSpec("SERVICE", "Phí dịch vụ", "FIXED", 3, q1From, q1Through,
                            BigDecimal.valueOf(3), new BigDecimal("150000"), svc3m)),
                    EmailStatus.SENT, false);
            recordSeedPayment(host, q1Bill, new BigDecimal("3000000"), q1m.atDay(6), RoomBillPayment.Method.TRANSFER, "Thanh toán 1 phần quý 1");

            // Utilities in M: already issued UNPAID & NOT_SENT -> ready to click "Gửi email" to FPT!
            RoomUtilityReading rdM = saveUtilityReading(host, r, ct.tenancy(), curYm, curYm.atDay(1), refDate,
                    new BigDecimal("400"), new BigDecimal("510"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                    WaterMode.METER, new BigDecimal("50"), new BigDecimal("56"), new BigDecimal("15000"), 1, ReadingStatus.FINALIZED);
            RoomBill utilM = createIssuedUtilityBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant2,
                    TENANT_02_NAME, TENANT_02_EMAIL, curYm, curYm.plusMonths(1).atDay(5), rdM, true, true, EmailStatus.NOT_SENT);

            BigDecimal openQ1 = q1Bill.getTotalAmount().subtract(q1Bill.getPaidAmount());
            scenarios.add(new ScenarioRecord("SC-03", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_02_NAME, TENANT_02_EMAIL, ct.contract().getId(), "Mỗi 3 tháng",
                    q1Bill.getId(), "RENT_AND_SERVICE (Q1 nợ) + UTILITIES (M)", curYm.toString(), "Nợ kỳ cũ (" + openQ1 + "đ) + Đến kỳ mới",
                    q1Bill.getTotalAmount().toPlainString(), q1Bill.getPaidAmount().toPlainString(), openQ1.toPlainString(),
                    "Quý 1 mới đóng 1 phần 3.000.000đ (còn nợ tồn đọng " + openQ1 + "đ). Tháng hiện tại đến chu kỳ 3 tháng mới + có sẵn hóa đơn điện nước #" + utilM.getId() + " (475.000đ) chưa gửi email tới FPT.",
                    "Xem cảnh báo Công nợ kỳ trước tại tháng " + curYm + ", lập hóa đơn chu kỳ mới cho P.103, và ở tab Tiền điện & nước bấm Gửi email tới " + TENANT_02_EMAIL + ".",
                    "Công nợ cũ giữ nguyên độc lập, lập được chu kỳ mới và gửi thành công email điện nước tới FPT."));
        }

        // SC-04 (Room 3, e.g. P.104): 3-MONTH UNPAID + PENDING PAYMENT CONFIRMATION + REJECTED PROOF + MISSING ELECTRICITY IN M
        if (p1Rooms.size() > 3) {
            Room r = p1Rooms.get(3);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(1).atDay(1);
            LocalDate end = curYm.plusMonths(10).atEndOfMonth();
            var svcs = List.of(new RentalContractRequest.ContractServiceItem("MGMT", "Phí quản lý", new BigDecimal("150000"), "FIXED", 3, null));
            var ct = seedActiveContract(host, prop1, r, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                    start, end, rent, 3, 5, curYm.atDay(15), svcs, List.of(), new BigDecimal("3500"), new BigDecimal("30000"), "phòng", false);

            YearMonth m1 = curYm.minusMonths(1);
            LocalDate q1From = m1.atDay(1);
            LocalDate q1Through = curYm.plusMonths(1).atEndOfMonth();
            RoomBill q1Bill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                    TENANT_01_NAME, TENANT_01_EMAIL, m1, curYm.atDay(28), q1From, q1Through, 3, rent, rent.multiply(BigDecimal.valueOf(3)),
                    List.of(new ServiceItemSpec("MGMT", "Phí quản lý", "FIXED", 3, q1From, q1Through,
                            BigDecimal.valueOf(3), new BigDecimal("150000"), new BigDecimal("450000"))),
                    EmailStatus.SENT, false);

            // 1 Rejected proof + 1 Pending proof awaiting host manual confirmation!
            createSeedProof(q1Bill, tenant1, new BigDecimal("1000000"), refDate.minusDays(3), "Chuyển nhầm số tiền",
                    RoomBillPaymentProof.Status.REJECTED, host.getUserId(), "Chưa nhận được giao dịch khớp trên sao kê");
            createSeedProof(q1Bill, tenant1, q1Bill.getTotalAmount(), refDate.minusDays(1), "Em đã chuyển đủ tiền quý 1, nhờ chủ trọ xác nhận",
                    RoomBillPaymentProof.Status.PENDING, null, null);

            // Utilities M: Missing electricity (UNRECORDED), Water FIXED 30k FINALIZED -> blocks utility creation!
            saveUtilityReading(host, r, ct.tenancy(), curYm, curYm.atDay(1), refDate,
                    null, null, new BigDecimal("3500"), ReadingStatus.UNRECORDED,
                    WaterMode.FIXED, null, null, new BigDecimal("30000"), 1, ReadingStatus.FINALIZED);

            scenarios.add(new ScenarioRecord("SC-04", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_01_NAME, TENANT_01_EMAIL, ct.contract().getId(), "Mỗi 3 tháng",
                    q1Bill.getId(), "RENT_AND_SERVICE", m1.toString(), "Chờ xác nhận thanh toán (1 PENDING, 1 REJECTED) + Thiếu điện",
                    q1Bill.getTotalAmount().toPlainString(), "0", q1Bill.getTotalAmount().toPlainString(),
                    "Hóa đơn 3 tháng chưa thu tiền, có 1 yêu cầu xác nhận bị từ chối và 1 yêu cầu đang chờ duyệt. Tab Điện & nước thiếu chỉ số điện.",
                    "Tại tháng " + curYm + ", mở chi tiết hóa đơn gốc #" + q1Bill.getId() + " để Duyệt hoặc Từ chối minh chứng chuyển khoản; kiểm tra tab Điện & nước hiện cảnh báo Thiếu chỉ số điện.",
                    "Trước khi duyệt vẫn giữ nguyên UNPAID và paidThroughDate = null; sau khi duyệt đủ mới chuyển sang Đã đóng trước và gửi email xác nhận thanh toán."));
        }

        // SC-05 (Room 4, e.g. P.105): 3-MONTH PREPAID RENT + MONTHLY SERVICES (DIFFERENT CYCLE!) + 0 kWh ELECTRICITY + FIXED WATER 30k
        if (p1Rooms.size() > 4) {
            Room r = p1Rooms.get(4);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(1).atDay(1);
            LocalDate end = curYm.plusMonths(10).atEndOfMonth();
            var svcs = List.of(
                    new RentalContractRequest.ContractServiceItem("INTERNET", "Internet", new BigDecimal("100000"), "FIXED", 1, null),
                    new RentalContractRequest.ContractServiceItem("PARKING", "Gửi xe", new BigDecimal("120000"), "FIXED", 1, null)
            );
            var ct = seedActiveContract(host, prop1, r, tenant2, TENANT_02_NAME, phone2, TENANT_02_EMAIL,
                    start, end, rent, 3, 5, start.plusDays(4), svcs, List.of(), new BigDecimal("3500"), new BigDecimal("30000"), "phòng", false);

            YearMonth m1 = curYm.minusMonths(1);
            LocalDate q1From = m1.atDay(1);
            LocalDate q1Through = curYm.plusMonths(1).atEndOfMonth();
            RoomBill q1Bill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant2,
                    TENANT_02_NAME, TENANT_02_EMAIL, m1, m1.atDay(5), q1From, q1Through, 3, rent, rent.multiply(BigDecimal.valueOf(3)),
                    List.of(
                            new ServiceItemSpec("INTERNET", "Internet", "FIXED", 1, m1.atDay(1), m1.atEndOfMonth(), BigDecimal.ONE, new BigDecimal("100000"), new BigDecimal("100000")),
                            new ServiceItemSpec("PARKING", "Gửi xe", "FIXED", 1, m1.atDay(1), m1.atEndOfMonth(), BigDecimal.ONE, new BigDecimal("120000"), new BigDecimal("120000"))
                    ), EmailStatus.SENT, false);
            recordSeedPayment(host, q1Bill, q1Bill.getTotalAmount(), m1.atDay(4), RoomBillPayment.Method.TRANSFER, "Thanh toán đủ quý 1");

            // Utilities M: 0 kWh electricity (1500 -> 1500 = 0đ) + FIXED water 30,000đ -> total 30,000đ READY!
            saveUtilityReading(host, r, ct.tenancy(), curYm, curYm.atDay(1), refDate,
                    new BigDecimal("1500"), new BigDecimal("1500"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                    WaterMode.FIXED, null, null, new BigDecimal("30000"), 1, ReadingStatus.FINALIZED);

            scenarios.add(new ScenarioRecord("SC-05", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_02_NAME, TENANT_02_EMAIL, ct.contract().getId(), "Phòng 3 tháng · Dịch vụ 1 tháng",
                    q1Bill.getId(), "RENT_AND_SERVICE", curYm.toString(), "Tiền phòng đóng trước + Dịch vụ lẻ đến hạn (220k) + Điện 0 kWh",
                    "220000", "0", "220000",
                    "Tiền phòng 3 tháng đã đóng trước đến " + q1Through + ", nhưng Internet (100k) + Gửi xe (120k) thu theo tháng nên có nút Lập HĐ dịch vụ. Tab Điện nước kiểm thử điện tiêu thụ 0 kWh + nước cố định 30k.",
                    "Tại tháng " + curYm + ", bấm Lập HĐ dịch vụ (220.000đ, tiền phòng = 0đ) và kiểm tra tab Điện & nước (30.000đ).",
                    "Tạo riêng hóa đơn dịch vụ 220.000đ mà không tính trùng tiền phòng."));
        }

        // SC-06 (Room 5, e.g. P.106): 2-MONTH CYCLE + OVERDUE + EMAIL FAILED (TEST RESEND & REMINDER) + UNFINALIZED UTILITIES (SAVED)
        if (p1Rooms.size() > 5) {
            Room r = p1Rooms.get(5);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(2).atDay(1);
            LocalDate end = curYm.plusMonths(9).atEndOfMonth();
            var svcs = List.of(new RentalContractRequest.ContractServiceItem("INTERNET", "Internet", new BigDecimal("100000"), "FIXED", 2, null));
            var ct = seedActiveContract(host, prop1, r, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                    start, end, rent, 2, 5, start.plusDays(4), svcs, List.of(), new BigDecimal("3500"), new BigDecimal("15000"), "m3", false);

            YearMonth m2 = curYm.minusMonths(2);
            RoomBill prevBill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                    TENANT_01_NAME, TENANT_01_EMAIL, m2, m2.atDay(5), m2.atDay(1), curYm.minusMonths(1).atEndOfMonth(), 2, rent, rent.multiply(BigDecimal.valueOf(2)),
                    List.of(new ServiceItemSpec("INTERNET", "Internet", "FIXED", 2, m2.atDay(1), curYm.minusMonths(1).atEndOfMonth(),
                            BigDecimal.valueOf(2), new BigDecimal("100000"), new BigDecimal("200000"))),
                    EmailStatus.SENT, false);
            recordSeedPayment(host, prevBill, prevBill.getTotalAmount(), m2.atDay(4), RoomBillPayment.Method.CASH, "Đã thu chu kỳ 2 tháng trước");

            // Current 2-month cycle M..M+1 issued with dueDate in the past (M-05) -> OVERDUE + EMAIL FAILED!
            LocalDate overdueDue = curYm.atDay(5).isBefore(refDate) ? curYm.atDay(5) : refDate.minusDays(5);
            RoomBill curBill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                    TENANT_01_NAME, TENANT_01_EMAIL, curYm, overdueDue, curYm.atDay(1), curYm.plusMonths(1).atEndOfMonth(), 2, rent, rent.multiply(BigDecimal.valueOf(2)),
                    List.of(new ServiceItemSpec("INTERNET", "Internet", "FIXED", 2, curYm.atDay(1), curYm.plusMonths(1).atEndOfMonth(),
                            BigDecimal.valueOf(2), new BigDecimal("100000"), new BigDecimal("200000"))),
                    EmailStatus.FAILED, false);
            curBill.setEmailLastError("Lỗi giả lập kết nối SMTP (test retry gửi lại email)");
            bills.saveAndFlush(curBill);

            // Utilities M: SAVED (not yet finalized!) -> tests unfinalized reading guard
            saveUtilityReading(host, r, ct.tenancy(), curYm, curYm.atDay(1), refDate,
                    new BigDecimal("200"), new BigDecimal("260"), new BigDecimal("3500"), ReadingStatus.SAVED,
                    WaterMode.METER, new BigDecimal("20"), new BigDecimal("25"), new BigDecimal("15000"), 1, ReadingStatus.SAVED);

            scenarios.add(new ScenarioRecord("SC-06", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_01_NAME, TENANT_01_EMAIL, ct.contract().getId(), "Mỗi 2 tháng",
                    curBill.getId(), "RENT_AND_SERVICE", curYm.toString(), "Quá hạn + Gửi email lỗi + Chỉ số điện nước chưa chốt",
                    curBill.getTotalAmount().toPlainString(), "0", curBill.getTotalAmount().toPlainString(),
                    "Hóa đơn chu kỳ 2 tháng quá hạn và đang ở trạng thái Gửi email lỗi (FAILED). Điện nước đã lưu nhưng chưa chốt (SAVED).",
                    "Bấm Gửi lại email trên dòng " + r.getRoomNumber() + ", sau đó bấm Nhắc thanh toán để test Email Loại 3 tới " + TENANT_01_EMAIL + ".",
                    "Gửi lại email thành công chuyển sang SENT; Nhắc thanh toán gửi subject [TEST] [NestHub] Nhắc thanh toán hóa đơn."));
        }

        // SC-07 (Room 6, e.g. P.203): 6-MONTH CYCLE CROSSING NEW YEAR, NO CONTRACT SERVICES, PREPAID + PAID UTILITIES
        if (p1Rooms.size() > 6) {
            Room r = p1Rooms.get(6);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(2).atDay(1);
            LocalDate end = curYm.plusMonths(10).atEndOfMonth();
            var ct = seedActiveContract(host, prop1, r, tenant2, TENANT_02_NAME, phone2, TENANT_02_EMAIL,
                    start, end, rent, 6, 5, start.plusDays(4), List.of(), List.of(), new BigDecimal("3500"), new BigDecimal("15000"), "m3", false);

            YearMonth m2 = curYm.minusMonths(2);
            RoomBill semBill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant2,
                    TENANT_02_NAME, TENANT_02_EMAIL, m2, m2.atDay(5), m2.atDay(1), curYm.plusMonths(3).atEndOfMonth(), 6,
                    rent, rent.multiply(BigDecimal.valueOf(6)), List.of(), EmailStatus.SENT, false);
            recordSeedPayment(host, semBill, semBill.getTotalAmount(), m2.atDay(4), RoomBillPayment.Method.TRANSFER, "Thanh toán đủ 6 tháng");

            RoomUtilityReading rdM = saveUtilityReading(host, r, ct.tenancy(), curYm, curYm.atDay(1), refDate,
                    new BigDecimal("900"), new BigDecimal("960"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                    WaterMode.METER, new BigDecimal("40"), new BigDecimal("44"), new BigDecimal("15000"), 1, ReadingStatus.FINALIZED);
            RoomBill uM = createIssuedUtilityBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant2,
                    TENANT_02_NAME, TENANT_02_EMAIL, curYm, curYm.plusMonths(1).atDay(5), rdM, true, true, EmailStatus.SENT);
            recordSeedPayment(host, uM, uM.getTotalAmount(), refDate, RoomBillPayment.Method.CASH, "Đã thu điện nước tháng này");

            scenarios.add(new ScenarioRecord("SC-07", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_02_NAME, TENANT_02_EMAIL, ct.contract().getId(), "Mỗi 6 tháng",
                    semBill.getId(), "RENT_AND_SERVICE", m2.toString(), "Đã đóng trước 6 tháng (qua năm mới) + ĐN Đã thanh toán",
                    semBill.getTotalAmount().toPlainString(), semBill.getPaidAmount().toPlainString(), "0",
                    "Hợp đồng 6 tháng không có dịch vụ, đi qua năm mới, đã đóng đủ 6 tháng; hóa đơn điện nước tháng hiện tại đã thanh toán.",
                    "Kiểm tra trạng thái Đã đóng trước tại tháng " + curYm + " và các tháng tiếp theo tới " + curYm.plusMonths(3) + "; kiểm tra tháng " + curYm.plusMonths(4) + " đến kỳ mới.",
                    "Không cộng trùng doanh thu 6 tháng; điện nước tháng hiện tại hiển thị Đã thanh toán độc lập."));
        }

        // SC-08 (Room 7, e.g. P.204): 12-MONTH ANNUAL CYCLE (CROSS-YEAR) — PARTIALLY PAID
        if (p1Rooms.size() > 7) {
            Room r = p1Rooms.get(7);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(1).atDay(1);
            LocalDate end = curYm.plusMonths(10).atEndOfMonth();
            var ct = seedActiveContract(host, prop1, r, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                    start, end, rent, 12, 10, curYm.plusMonths(1).atDay(10), List.of(), List.of(), new BigDecimal("3500"), new BigDecimal("15000"), "m3", false);

            YearMonth m1 = curYm.minusMonths(1);
            RoomBill yrBill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                    TENANT_01_NAME, TENANT_01_EMAIL, m1, curYm.plusMonths(1).atDay(10), start, end, 12,
                    rent, rent.multiply(BigDecimal.valueOf(12)), List.of(), EmailStatus.SENT, false);
            recordSeedPayment(host, yrBill, new BigDecimal("10000000"), m1.atDay(10), RoomBillPayment.Method.TRANSFER, "Thanh toán trước 10 triệu gói 12 tháng");

            scenarios.add(new ScenarioRecord("SC-08", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_01_NAME, TENANT_01_EMAIL, ct.contract().getId(), "Mỗi 12 tháng",
                    yrBill.getId(), "RENT_AND_SERVICE", m1.toString(), "Thanh toán một phần (Chu kỳ 12 tháng)",
                    yrBill.getTotalAmount().toPlainString(), yrBill.getPaidAmount().toPlainString(),
                    yrBill.getTotalAmount().subtract(yrBill.getPaidAmount()).toPlainString(),
                    "Hợp đồng chu kỳ 12 tháng thanh toán 1 phần 10.000.000đ -> paidThroughDate phải giữ là Chưa có và hiển thị công nợ gốc.",
                    "Xem dòng " + r.getRoomNumber() + " tại tháng " + curYm + ", bấm Thu tiền để thanh toán nốt phần còn lại và kiểm tra chuyển sang Đã đóng trước.",
                    "Không suy luận Đã đóng trước khi mới trả 1 phần; chỉ cập nhật Đã thanh toán đến " + end + " khi xác nhận đủ 100%."));
        }

        // SC-09 (Room 8, e.g. P.302): MID-MONTH START (15th) + DRAFT BILL IN M + CANCELLED BILL IN M-1
        if (p1Rooms.size() > 8) {
            Room r = p1Rooms.get(8);
            BigDecimal rent = roomPrice(r);
            LocalDate start = curYm.minusMonths(2).atDay(15);
            LocalDate end = curYm.plusMonths(10).atDay(14);
            var ct = seedActiveContract(host, prop1, r, tenant2, TENANT_02_NAME, phone2, TENANT_02_EMAIL,
                    start, end, rent, 1, 15, start, List.of(), List.of(), new BigDecimal("3500"), new BigDecimal("15000"), "m3", false);

            // M-1: CANCELLED bill (proves cancelled bills do not block or enter KPIs)
            YearMonth m1 = curYm.minusMonths(1);
            RoomBill cancelledBill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant2,
                    TENANT_02_NAME, TENANT_02_EMAIL, m1, m1.atDay(15), m1.atDay(15), curYm.atDay(14), 1,
                    rent, rent, List.of(), EmailStatus.NOT_SENT, false);
            cancelledBill.setCancelledAt(now.minusSeconds(3600));
            bills.saveAndFlush(cancelledBill);

            // M: DRAFT bill (not yet issued -> excluded from issued KPI!)
            RoomBill draftBill = createIssuedRentServiceBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant2,
                    TENANT_02_NAME, TENANT_02_EMAIL, curYm, curYm.atDay(15), curYm.atDay(15), curYm.plusMonths(1).atDay(14), 1,
                    rent, rent, List.of(), EmailStatus.NOT_SENT, true);

            scenarios.add(new ScenarioRecord("SC-09", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    TENANT_02_NAME, TENANT_02_EMAIL, ct.contract().getId(), "Hằng tháng (bắt đầu ngày 15)",
                    draftBill.getId(), "RENT_AND_SERVICE", curYm.toString(), "Bản nháp (M) + Đã hủy (M-1)",
                    draftBill.getTotalAmount().toPlainString(), "0", "0",
                    "Hợp đồng bắt đầu giữa tháng (ngày 15). Tháng hiện tại có hóa đơn nháp (không tính vào KPI phát hành); tháng trước có hóa đơn đã hủy.",
                    "Mở nháp hóa đơn #" + draftBill.getId() + " tại tháng " + curYm + ", kiểm tra KPI không tính bản nháp, sau đó bấm Phát hành & gửi email.",
                    "Kỳ tiền phòng đúng 15/" + curYm.getMonthValue() + " – 14/" + curYm.plusMonths(1).getMonthValue() + "; sau khi phát hành mới cộng vào KPI."));
        }

        // SC-10 (Room 9, e.g. P.303): VACANT ROOM + CLOSED HISTORICAL TENANCY (MID-MONTH MOVE-OUT)
        if (p1Rooms.size() > 9) {
            Room r = p1Rooms.get(9);
            BigDecimal rent = roomPrice(r);
            LocalDate histStart = curYm.minusMonths(6).atDay(1);
            LocalDate histEnd = curYm.minusMonths(2).atDay(15);
            var ct = seedClosedHistoricalContract(host, prop1, r, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                    histStart, curYm.plusMonths(5).atEndOfMonth(), histEnd, rent, 1, 5);

            YearMonth closeYm = curYm.minusMonths(2);
            RoomUtilityReading rdClose = saveUtilityReading(host, r, ct.tenancy(), closeYm, closeYm.atDay(1), histEnd,
                    new BigDecimal("300"), new BigDecimal("345"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                    WaterMode.METER, new BigDecimal("15"), new BigDecimal("18"), new BigDecimal("15000"), 1, ReadingStatus.FINALIZED);
            RoomBill closeUtil = createIssuedUtilityBill(host, prop1, r, ct.tenancy(), ct.contract(), tenant1,
                    TENANT_01_NAME, TENANT_01_EMAIL, closeYm, histEnd.plusDays(2), rdClose, true, true, EmailStatus.SENT);
            recordSeedPayment(host, closeUtil, closeUtil.getTotalAmount(), histEnd, RoomBillPayment.Method.CASH, "Tất toán điện nước trả phòng");

            scenarios.add(new ScenarioRecord("SC-10", prop1.getPropertyId(), prop1.getName(), r.getRoomId(), r.getRoomNumber(),
                    "— (Phòng trống)", TENANT_01_EMAIL, ct.contract().getId(), "Đã trả phòng giữa kỳ (" + histEnd + ")",
                    closeUtil.getId(), "UTILITIES (Lịch sử)", closeYm.toString(), "Phòng trống (VACANT)",
                    closeUtil.getTotalAmount().toPlainString(), closeUtil.getPaidAmount().toPlainString(), "0",
                    "Phòng có lịch sử thuê đã trả phòng giữa kỳ (" + histEnd + ") và hiện đang VACANT, không có hợp đồng hoạt động.",
                    "Mở Quản lý phòng kiểm tra P.303 ở trạng thái Trống; xem lại tháng " + closeYm + " để tra cứu hóa đơn trả phòng đã tất toán.",
                    "Không xuất hiện hợp đồng mồ côi trong tháng hiện tại; lịch sử thanh toán cũ được bảo toàn."));
        }

        // =========================================================================
        // PROPERTY 2 SCENARIOS (6 rooms in Nhà trọ Minh Phúc)
        // =========================================================================
        if (prop2 != null && !p2Rooms.isEmpty()) {
            // SC-11 (Room 0, EX2510.301): MISSING CYCLE CONFIGURATION (rentCycleMonths = null) + UTILITIES READY!
            Room r0 = p2Rooms.get(0);
            var ct11 = seedActiveContract(host, prop2, r0, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                    curYm.minusMonths(1).atDay(1), curYm.plusMonths(10).atEndOfMonth(), roomPrice(r0),
                    null, null, null, List.of(), List.of(), new BigDecimal("3500"), new BigDecimal("50000"), "người", false);
            saveUtilityReading(host, r0, ct11.tenancy(), curYm, curYm.atDay(1), refDate,
                    new BigDecimal("100"), new BigDecimal("190"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                    WaterMode.PER_PERSON, null, null, new BigDecimal("50000"), 2, ReadingStatus.FINALIZED);
            scenarios.add(new ScenarioRecord("SC-11", prop2.getPropertyId(), prop2.getName(), r0.getRoomId(), r0.getRoomNumber(),
                    TENANT_01_NAME, TENANT_01_EMAIL, ct11.contract().getId(), "Chưa thiết lập chu kỳ",
                    null, "UTILITIES sẵn sàng / RENT thiếu cấu hình", curYm.toString(), "Thiếu cấu hình (MISSING_CONFIGURATION)",
                    "415000", "0", "415000",
                    "Chưa thiết lập chu kỳ tiền phòng -> Tab Phòng & dịch vụ hiện Thiếu cấu hình, nhưng Tab Điện & nước vẫn sẵn sàng lập hóa đơn 415.000đ độc lập.",
                    "Mở Nhà trọ Minh Phúc -> tháng " + curYm + ": bấm Thiết lập chu kỳ cho " + r0.getRoomNumber() + "; kiểm tra tab Điện & nước lập được ngay mà không bị chặn.",
                    "Chặn lập tiền phòng cho tới khi thiết lập chu kỳ; Điện & nước vẫn hoạt động độc lập."));

            // SC-12 (Room 1, EX2510.302): EXPIRING MID-CYCLE (3-month cycle ending on M+1 day 15 -> prorated!)
            if (p2Rooms.size() > 1) {
                Room r1 = p2Rooms.get(1);
                LocalDate start12 = curYm.atDay(1);
                LocalDate end12 = curYm.plusMonths(1).atDay(15);
                var ct12 = seedActiveContract(host, prop2, r1, tenant2, TENANT_02_NAME, phone2, TENANT_02_EMAIL,
                        start12, end12, roomPrice(r1), 3, 5, start12.plusDays(4), List.of(), List.of(),
                        new BigDecimal("3500"), new BigDecimal("50000"), "người", false);
                scenarios.add(new ScenarioRecord("SC-12", prop2.getPropertyId(), prop2.getName(), r1.getRoomId(), r1.getRoomNumber(),
                        TENANT_02_NAME, TENANT_02_EMAIL, ct12.contract().getId(), "Mỗi 3 tháng (Sắp hết hạn " + end12 + ")",
                        null, "RENT_AND_SERVICE", curYm.toString(), "Đến kỳ lập hóa đơn (Hết hạn giữa chu kỳ)",
                        "Prorated", "0", "Prorated",
                        "Hợp đồng sắp hết hạn vào " + end12 + " (giữa chu kỳ 3 tháng) -> tiền phòng tự động tính tỷ lệ thực tế đến " + end12 + ", Kỳ tiếp theo = Hết hợp đồng.",
                        "Mở Nhà trọ Minh Phúc -> tháng " + curYm + " -> kiểm tra khoảng thời gian kỳ thu kết thúc đúng " + end12 + " và cột Kỳ tiếp theo báo Hết hợp đồng.",
                        "Không thu thừa tháng sau ngày kết thúc hợp đồng."));
            }

            // SC-13 (Room 2, EX2510.303): MONTH-END START (31st) + OCCUPANT COUNT CHANGE ACROSS MONTHS FOR PER_PERSON WATER
            if (p2Rooms.size() > 2) {
                Room r2 = p2Rooms.get(2);
                LocalDate start13 = curYm.minusMonths(3).atEndOfMonth(); // e.g. 31/08/2026
                LocalDate end13 = curYm.plusMonths(9).atEndOfMonth();
                var ct13 = seedActiveContract(host, prop2, r2, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                        start13, end13, roomPrice(r2), 1, 31, start13, List.of(),
                        List.<String[]>of(new String[]{"Trần Hoàng Nam", "0900000303"}),
                        new BigDecimal("3500"), new BigDecimal("50000"), "người", false);
                // Adjust second occupant joined date to M-1 to reflect occupant change (1 -> 2 people)
                if (ct13.tenancy().getOccupants().size() > 1) {
                    ct13.tenancy().getOccupants().get(1).setJoinedOn(curYm.minusMonths(1).atDay(1));
                    tenancies.saveAndFlush(ct13.tenancy());
                }
                // M-2: 1 person (50k), M-1: 2 people (100k), M: 2 people (100k, FINALIZED)
                saveUtilityReading(host, r2, ct13.tenancy(), curYm.minusMonths(2), curYm.minusMonths(2).atDay(1), curYm.minusMonths(2).atEndOfMonth(),
                        new BigDecimal("600"), new BigDecimal("650"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                        WaterMode.PER_PERSON, null, null, new BigDecimal("50000"), 1, ReadingStatus.FINALIZED);
                saveUtilityReading(host, r2, ct13.tenancy(), curYm.minusMonths(1), curYm.minusMonths(1).atDay(1), curYm.minusMonths(1).atEndOfMonth(),
                        new BigDecimal("650"), new BigDecimal("720"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                        WaterMode.PER_PERSON, null, null, new BigDecimal("50000"), 2, ReadingStatus.FINALIZED);
                saveUtilityReading(host, r2, ct13.tenancy(), curYm, curYm.atDay(1), refDate,
                        new BigDecimal("720"), new BigDecimal("800"), new BigDecimal("3500"), ReadingStatus.FINALIZED,
                        WaterMode.PER_PERSON, null, null, new BigDecimal("50000"), 2, ReadingStatus.FINALIZED);
                scenarios.add(new ScenarioRecord("SC-13", prop2.getPropertyId(), prop2.getName(), r2.getRoomId(), r2.getRoomNumber(),
                        TENANT_01_NAME, TENANT_01_EMAIL, ct13.contract().getId(), "Hằng tháng (bắt đầu cuối tháng " + start13 + ")",
                        null, "RENT_AND_SERVICE & UTILITIES", curYm.toString(), "Sẵn sàng lập hóa đơn (Đổi số người 1→2)",
                        roomPrice(r2).toPlainString(), "0", roomPrice(r2).toPlainString(),
                        "Hợp đồng bắt đầu ngày cuối tháng (ngày 31) và thay đổi số người ở từ 1 sang 2 người -> nước theo người tăng từ 50k lên 100k.",
                        "Mở Nhà trọ Minh Phúc -> kiểm tra hạn thu cuối tháng và tiền nước theo người (2 × 50.000 = 100.000đ) ở tab Điện & nước.",
                        "Quy tắc ngày cuối tháng hoạt động chính xác (không lỗi tháng 30/28 ngày); tiền nước tính đúng theo số người từng kỳ."));
            }

            // SC-14 (Room 3, EX2510.401): NEWLY OCCUPIED IN CURRENT MONTH + UTILITIES NOT_APPLICABLE (0đ)
            if (p2Rooms.size() > 3) {
                Room r3 = p2Rooms.get(3);
                LocalDate start14 = curYm.atDay(1);
                LocalDate end14 = curYm.plusMonths(11).atEndOfMonth();
                var ct14 = seedActiveContract(host, prop2, r3, tenant2, TENANT_02_NAME, phone2, TENANT_02_EMAIL,
                        start14, end14, roomPrice(r3), 1, 5, start14.plusDays(4), List.of(), List.of(),
                        BigDecimal.ZERO, BigDecimal.ZERO, "phòng", false);
                scenarios.add(new ScenarioRecord("SC-14", prop2.getPropertyId(), prop2.getName(), r3.getRoomId(), r3.getRoomNumber(),
                        TENANT_02_NAME, TENANT_02_EMAIL, ct14.contract().getId(), "Hằng tháng (Vừa nhận khách)",
                        null, "RENT_AND_SERVICE", curYm.toString(), "Vừa nhận khách + Không áp dụng điện/nước",
                        roomPrice(r3).toPlainString(), "0", roomPrice(r3).toPlainString(),
                        "Phòng vừa nhận khách tháng hiện tại, đơn giá điện = 0 và nước = 0 -> Tab Điện & nước hiển thị Không áp dụng.",
                        "Mở Nhà trọ Minh Phúc -> tháng " + curYm + ": kiểm tra tab Điện & nước hiển thị Không áp dụng và tab Phòng & dịch vụ sẵn sàng lập hóa đơn đầu tiên.",
                        "Không báo thiếu chỉ số điện nước đối với phòng miễn phí điện nước."));
            }

            // SC-15 (Room 4, EX2510.402): RENEWED CONTRACT + CYCLE CHANGED FROM 3 MONTHS TO 1 MONTH!
            if (p2Rooms.size() > 4) {
                Room r4 = p2Rooms.get(4);
                BigDecimal rent = roomPrice(r4);
                LocalDate start15 = curYm.minusMonths(4).atDay(1);
                LocalDate end15 = curYm.plusMonths(8).atEndOfMonth();
                var ct15 = seedActiveContract(host, prop2, r4, tenant1, TENANT_01_NAME, phone1, TENANT_01_EMAIL,
                        start15, end15, rent, 3, 5, start15.plusDays(4), List.of(), List.of(),
                        new BigDecimal("3500"), new BigDecimal("50000"), "người", false);

                // Q1 (M-4 .. M-2, 3 months) PAID
                YearMonth m4 = curYm.minusMonths(4);
                LocalDate q1Through = curYm.minusMonths(2).atEndOfMonth();
                RoomBill q1 = createIssuedRentServiceBill(host, prop2, r4, ct15.tenancy(), ct15.contract(), tenant1,
                        TENANT_01_NAME, TENANT_01_EMAIL, m4, m4.atDay(5), m4.atDay(1), q1Through, 3,
                        rent, rent.multiply(BigDecimal.valueOf(3)), List.of(), EmailStatus.SENT, false);
                recordSeedPayment(host, q1, q1.getTotalAmount(), m4.atDay(4), RoomBillPayment.Method.TRANSFER, "Thanh toán đủ kỳ 3 tháng đầu");

                // Switch cycle from 3 months -> 1 month effective from M-1-01!
                LocalDate effFrom = curYm.minusMonths(1).atDay(1);
                ct15.tenancy().setRentCycleMonths(1);
                ct15.tenancy().setRentCycleEffectiveFrom(effFrom);
                tenancies.saveAndFlush(ct15.tenancy());

                // M-1 (1 month) PAID under new cycle!
                YearMonth m1 = curYm.minusMonths(1);
                RoomBill m1Bill = createIssuedRentServiceBill(host, prop2, r4, ct15.tenancy(), ct15.contract(), tenant1,
                        TENANT_01_NAME, TENANT_01_EMAIL, m1, m1.atDay(5), m1.atDay(1), m1.atEndOfMonth(), 1,
                        rent, rent, List.of(), EmailStatus.SENT, false);
                recordSeedPayment(host, m1Bill, m1Bill.getTotalAmount(), m1.atDay(4), RoomBillPayment.Method.TRANSFER, "Thanh toán kỳ 1 tháng sau đổi chu kỳ");

                scenarios.add(new ScenarioRecord("SC-15", prop2.getPropertyId(), prop2.getName(), r4.getRoomId(), r4.getRoomNumber(),
                        TENANT_01_NAME, TENANT_01_EMAIL, ct15.contract().getId(), "Đã đổi chu kỳ: 3 tháng → 1 tháng (Gia hạn)",
                        m1Bill.getId(), "RENT_AND_SERVICE", curYm.toString(), "Sẵn sàng lập hóa đơn 1 tháng (chu kỳ mới)",
                        rent.toPlainString(), "0", rent.toPlainString(),
                        "Hợp đồng gia hạn và đổi chu kỳ từ 3 tháng sang 1 tháng (hiệu lực từ " + effFrom + "). Hóa đơn 3 tháng cũ giữ nguyên, tháng hiện tại lập đúng 1 tháng.",
                        "Mở Nhà trọ Minh Phúc -> xem tháng " + m4 + " (3 tháng PAID), tháng " + m1 + " (1 tháng PAID), và tháng " + curYm + " (Sẵn sàng lập 1 tháng).",
                        "Đổi chu kỳ không làm sai lệch lịch sử; QR sử dụng tài khoản riêng của Nhà trọ Minh Phúc."));
            }

            // SC-16 (Room 5, EX2510.403): COMPLETELY VACANT ROOM FOR CREATING NEW CONTRACT FROM SCRATCH
            if (p2Rooms.size() > 5) {
                Room r5 = p2Rooms.get(5);
                scenarios.add(new ScenarioRecord("SC-16", prop2.getPropertyId(), prop2.getName(), r5.getRoomId(), r5.getRoomNumber(),
                        "— (Phòng trống)", "—", null, "Chưa có hợp đồng",
                        null, "—", curYm.toString(), "Phòng trống (VACANT)",
                        "0", "0", "0",
                        "Phòng trống sạch 100% tại Nhà trọ Minh Phúc để kiểm thử luồng tạo hợp đồng mới, ghi chỉ số đầu kỳ và lập hóa đơn đầu tiên.",
                        "Mở Danh sách phòng -> Nhà trọ Minh Phúc -> chọn " + r5.getRoomNumber() + " -> Tạo hợp đồng mới.",
                        "Tạo hợp đồng thành công và phòng tự động chuyển sang OCCUPIED."));
            }
        }

        return scenarios;
    }

    /*
     * Thao tác chính đi qua «snapshotCounts», «preservedBefore.get», «preservedAfter.get», «violations.add», «passed.add».
     * Đầu vào gồm «preservedBefore» (Map<String, Long>).
     * Trả về «VerificationReport».
     * Điểm gọi trong mã gồm «BillingTestDataService.execute».
     */
    private VerificationReport verifyIntegrity(Map<String, Long> preservedBefore) {
        var passed = new ArrayList<String>();
        var violations = new ArrayList<String>();
        Map<String, Long> preservedAfter = snapshotCounts(PRESERVED_TABLES);
        Map<String, Long> businessAfter = snapshotCounts(RESET_TABLES_ORDERED);

        // 1. Preserved counts untouched (users may stay equal or +1/+2 if test tenants didn't exist)
        for (String t : List.of("properties", "room_types", "rooms", "banks", "services", "service_categories")) {
            Long b = preservedBefore.get(t);
            Long a = preservedAfter.get(t);
            if (!Objects.equals(b, a)) {
                violations.add("Bảng bảo tồn " + t + " bị thay đổi số lượng: trước=" + b + ", sau=" + a);
            } else {
                passed.add("Bảo toàn nguyên vẹn bảng " + t + " (" + a + " bản ghi)");
            }
        }
        Long usersBefore = preservedBefore.getOrDefault("users", 0L);
        Long usersAfter = preservedAfter.getOrDefault("users", 0L);
        if (usersAfter < usersBefore) {
            violations.add("Mất tài khoản trong bảng users: trước=" + usersBefore + ", sau=" + usersAfter);
        } else {
            passed.add("Không mất tài khoản users (trước=" + usersBefore + ", sau=" + usersAfter + ")");
        }

        // 2. Zero orphan records
        long orphanOccupants = scalarLong("SELECT COUNT(*) FROM room_occupants o LEFT JOIN room_tenancies t ON o.tenancy_id = t.id WHERE t.id IS NULL");
        long orphanItems = scalarLong("SELECT COUNT(*) FROM room_bill_items i LEFT JOIN room_bills b ON i.bill_id = b.id WHERE b.id IS NULL");
        long orphanPayments = scalarLong("SELECT COUNT(*) FROM room_bill_payments p LEFT JOIN room_bills b ON p.bill_id = b.id WHERE b.id IS NULL");
        long orphanProofs = scalarLong("SELECT COUNT(*) FROM room_bill_payment_proofs p LEFT JOIN room_bills b ON p.bill_id = b.id WHERE b.id IS NULL");
        long orphanSnaps = scalarLong("SELECT COUNT(*) FROM invoice_payment_snapshots s LEFT JOIN room_bills b ON s.invoice_id = b.id WHERE b.id IS NULL");
        if (orphanOccupants + orphanItems + orphanPayments + orphanProofs + orphanSnaps > 0) {
            violations.add("Tồn tại bản ghi mồ côi: occupants=" + orphanOccupants + ", items=" + orphanItems
                    + ", payments=" + orphanPayments + ", proofs=" + orphanProofs + ", snapshots=" + orphanSnaps);
        } else {
            passed.add("0 bản ghi mồ côi trên occupants, bill_items, payments, proofs, snapshots");
        }

        // 3. Room status strictly matches active tenancy
        long occupiedWithoutTenancy = scalarLong("SELECT COUNT(*) FROM rooms r WHERE r.status = 'OCCUPIED' AND NOT EXISTS (SELECT 1 FROM room_tenancies t WHERE t.active_room_id = r.room_id AND t.closed_date IS NULL)");
        long vacantWithActiveTenancy = scalarLong("SELECT COUNT(*) FROM rooms r WHERE r.status = 'VACANT' AND EXISTS (SELECT 1 FROM room_tenancies t WHERE t.active_room_id = r.room_id AND t.closed_date IS NULL)");
        if (occupiedWithoutTenancy + vacantWithActiveTenancy > 0) {
            violations.add("Trạng thái phòng lệch hợp đồng: occupiedWithoutTenancy=" + occupiedWithoutTenancy + ", vacantWithActiveTenancy=" + vacantWithActiveTenancy);
        } else {
            passed.add("100% trạng thái phòng khớp chính xác với đợt thuê đang hoạt động");
        }

        // 4. Duplicate active source_keys check
        long dupSourceKeys = scalarLong("SELECT COUNT(*) FROM (SELECT i.source_key FROM room_bill_items i JOIN room_bills b ON b.id = i.bill_id WHERE b.cancelled_at IS NULL AND i.source_key IS NOT NULL GROUP BY i.source_key HAVING COUNT(*) > 1) x");
        if (dupSourceKeys > 0) {
            violations.add("Phát hiện " + dupSourceKeys + " nghĩa vụ thanh toán bị trùng source_key");
        } else {
            passed.add("0 nghĩa vụ thanh toán trùng lặp (source_key duy nhất)");
        }

        // 5. Bill total == SUM(bill_items.amount)
        long mismatchedTotals = scalarLong("SELECT COUNT(*) FROM room_bills b WHERE b.cancelled_at IS NULL AND b.total_amount <> COALESCE((SELECT SUM(i.amount) FROM room_bill_items i WHERE i.bill_id = b.id), 0)");
        if (mismatchedTotals > 0) {
            violations.add("Có " + mismatchedTotals + " hóa đơn có total_amount khác tổng room_bill_items");
        } else {
            passed.add("100% hóa đơn có total_amount khớp chính xác tổng room_bill_items");
        }

        // 6. Bill paid_amount == SUM(room_bill_payments.amount) & no negative debt
        long mismatchedPaid = scalarLong("SELECT COUNT(*) FROM room_bills b WHERE b.paid_amount <> COALESCE((SELECT SUM(p.amount) FROM room_bill_payments p WHERE p.bill_id = b.id), 0)");
        long negativeDebt = scalarLong("SELECT COUNT(*) FROM room_bills b WHERE b.paid_amount > b.total_amount OR b.paid_amount < 0");
        if (mismatchedPaid + negativeDebt > 0) {
            violations.add("Lệch thanh toán/công nợ: mismatchedPaid=" + mismatchedPaid + ", negativeDebt=" + negativeDebt);
        } else {
            passed.add("100% paid_amount khớp chính xác tổng room_bill_payments và không có công nợ âm");
        }

        // 7. Utility reading continuity across consecutive months for same tenancy (ANSI SQL + Java, H2 & MySQL portable)
        long discontinuity = countElectricityContinuityViolations();
        if (discontinuity > 0) {
            violations.add("Phát hiện " + discontinuity + " cặp kỳ điện có chỉ số đầu kỳ không nối tiếp cuối kỳ trước");
        } else {
            passed.add("100% chỉ số điện liên tục giữa các kỳ liền kề");
        }

        // 8. No overlapping active tenancies on same room
        long overlappingActive = scalarLong("SELECT COUNT(*) FROM room_tenancies t1 JOIN room_tenancies t2 ON t1.room_id = t2.room_id AND t1.id < t2.id WHERE t1.closed_date IS NULL AND t2.closed_date IS NULL");
        if (overlappingActive > 0) {
            violations.add("Phát hiện " + overlappingActive + " cặp hợp đồng đang hoạt động chồng lấn trên cùng phòng");
        } else {
            passed.add("0 hợp đồng đang hoạt động chồng lấn trên cùng phòng");
        }

        // 9. Allowlist email check on all seeded tenancies & bills
        long outsideAllowlistBills = scalarLong("SELECT COUNT(*) FROM room_bills WHERE email_recipient IS NOT NULL AND LOWER(TRIM(email_recipient)) NOT IN ('duyning28012004@gmail.com', 'ninhddhe186113@fpt.edu.vn')");
        long outsideAllowlistTenancies = scalarLong("SELECT COUNT(*) FROM room_tenancies WHERE billing_email IS NOT NULL AND LOWER(TRIM(billing_email)) NOT IN ('duyning28012004@gmail.com', 'ninhddhe186113@fpt.edu.vn')");
        if (outsideAllowlistBills + outsideAllowlistTenancies > 0) {
            violations.add("Phát hiện email ngoài allowlist: bills=" + outsideAllowlistBills + ", tenancies=" + outsideAllowlistTenancies);
        } else {
            passed.add("100% email người nhận nằm trong allowlist (Gmail & FPT)");
        }

        return new VerificationReport(violations.isEmpty(), preservedAfter, businessAfter, passed, violations);
    }

    /*
     * Thao tác chính đi qua «snapshotCounts», «preservedBefore.get», «preservedAfter.get», «violations.add», «passed.add».
     * Đầu vào gồm «preservedBefore» (Map<String, Long>).
     * Trả về «VerificationReport».
     * Điểm gọi trong mã gồm «BillingTestDataService.execute».
     */
    private VerificationReport verifyPreservedOnly(Map<String, Long> preservedBefore) {
        var passed = new ArrayList<String>();
        var violations = new ArrayList<String>();
        Map<String, Long> preservedAfter = snapshotCounts(PRESERVED_TABLES);
        Map<String, Long> businessAfter = snapshotCounts(RESET_TABLES_ORDERED);
        for (String t : PRESERVED_TABLES) {
            if (!Objects.equals(preservedBefore.get(t), preservedAfter.get(t))) {
                violations.add("Bảng bảo tồn " + t + " bị thay đổi sau reset");
            } else {
                passed.add("Bảo toàn " + t + " (" + preservedAfter.get(t) + ")");
            }
        }
        return new VerificationReport(violations.isEmpty(), preservedAfter, businessAfter, passed, violations);
    }

    /*
     * Thao tác chính đi qua «jdbc.query», «rs.getLong», «rs.getObject», «rs.getString», «rs.getBigDecimal».
     * Trả về «long» với các giá trị trực tiếp như «violations».
     * Điểm gọi trong mã gồm «BillingTestDataService.verifyIntegrity».
     */
    private long countElectricityContinuityViolations() {
        /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chỉ số. */
        record ReadingPoint(Long tenancyId, LocalDate month, String status, BigDecimal startVal, BigDecimal endVal) {}
        List<ReadingPoint> rows = jdbc.query(
                "SELECT tenancy_id, billing_month, electricity_status, electricity_start, electricity_end "
                        + "FROM room_utility_readings ORDER BY tenancy_id, billing_month",
                (rs, i) -> new ReadingPoint(
                        rs.getLong("tenancy_id"),
                        rs.getObject("billing_month", LocalDate.class),
                        rs.getString("electricity_status"),
                        rs.getBigDecimal("electricity_start"),
                        rs.getBigDecimal("electricity_end")
                )
        );
        long violations = 0;
        ReadingPoint prev = null;
        for (ReadingPoint curr : rows) {
            if (prev != null
                    && Objects.equals(prev.tenancyId(), curr.tenancyId())
                    && prev.month() != null
                    && curr.month() != null
                    && YearMonth.from(curr.month()).equals(YearMonth.from(prev.month()).plusMonths(1))
                    && !"UNRECORDED".equalsIgnoreCase(prev.status())
                    && !"UNRECORDED".equalsIgnoreCase(curr.status())
                    && prev.endVal() != null
                    && curr.startVal() != null
                    && prev.endVal().compareTo(curr.startVal()) != 0) {
                violations++;
            }
            prev = curr;
        }
        return violations;
    }

    /*
     * Thao tác chính đi qua «jdbc.queryForObject».
     * Đầu vào gồm «sql» (String).
     * Trả về «long».
     * Điểm gọi trong mã gồm «BillingTestDataService.verifyIntegrity».
     */
    private long scalarLong(String sql) {
        Long val = jdbc.queryForObject(sql, Long.class);
        return val != null ? val : 0L;
    }

    // ---- Domain Seed Helpers ----

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hợp đồng · đợt thuê. */
    private record ContractTenancyPair(RentalContract contract, RoomTenancy tenancy) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý dịch vụ. */
    private record ServiceItemSpec(String code, String name, String method, int cycleMonths,
                                   LocalDate from, LocalDate through, BigDecimal qty, BigDecimal unitPrice, BigDecimal amount) {}

    /*
     * Thao tác chính đi qua «room.getRoomType».
     * Đầu vào gồm «room» (Room).
     * Trả về «BigDecimal».
     * Điểm dừng trong thân hàm gồm «(room.getRoomType() != null && room.getRoomType().getPrice() != null && room.getRoomType().getPrice().signum() > 0) → trả về sớm».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     */
    private BigDecimal roomPrice(Room room) {
        if (room.getRoomType() != null && room.getRoomType().getPrice() != null && room.getRoomType().getPrice().signum() > 0) {
            return room.getRoomType().getPrice().setScale(0, RoundingMode.HALF_UP);
        }
        return new BigDecimal("2200000");
    }

    /*
     * Thao tác chính đi qua «room.getRoomId», «host.getFullName», «host.getPhoneNumber», «startDate.toString», «extraOccupants.size».
     * Đầu vào gồm «host» (User), «prop» (Property), «room» (Room), «tenantUser» (User), «tenantName» (String), «tenantPhone» (String), «tenantEmail» (String), «startDate» · ngày bắt đầu (LocalDate), «endDate» · ngày kết thúc (LocalDate), «monthlyRent» (BigDecimal), «cycleMonths» (Integer), «dueDay» (Integer), «firstDueDate» (LocalDate), «services» (List<RentalContractRequest.ContractServiceItem>), «extraOccupants» (List<String[]>), «elecPrice» (BigDecimal), «waterPrice» (BigDecimal), «waterUnit» (String), «attachSamplePdf» (boolean).
     * Trả về «ContractTenancyPair».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07463 · rental_contracts, rental_contract_documents, room_tenancies.
     */
    private ContractTenancyPair seedActiveContract(
            User host, Property prop, Room room, User tenantUser,
            String tenantName, String tenantPhone, String tenantEmail,
            LocalDate startDate, LocalDate endDate, BigDecimal monthlyRent,
            Integer cycleMonths, Integer dueDay, LocalDate firstDueDate,
            List<RentalContractRequest.ContractServiceItem> services,
            List<String[]> extraOccupants,
            BigDecimal elecPrice, BigDecimal waterPrice, String waterUnit,
            boolean attachSamplePdf) {
        var dto = new RentalContractRequest(
                room.getRoomId(), "BASIC", host.getFullName(), host.getPhoneNumber(),
                tenantName, tenantPhone, "001204000999", "Hòa Lạc, Thạch Thất, Hà Nội",
                monthlyRent, monthlyRent, dueDay != null ? dueDay : 5,
                "Hợp đồng thuê phòng kiểm thử NestHub.", null, true,
                startDate.toString(), null, null, null, null, null, null, null, null,
                "Chuyển khoản", null, null, null, null, null,
                elecPrice, waterPrice, waterUnit, null, null,
                1 + (extraOccupants != null ? extraOccupants.size() : 0),
                firstDueDate != null ? firstDueDate.toString() : null, null,
                cycleMonths == null ? null : (cycleMonths == 1 ? "Hằng tháng" : cycleMonths + " tháng"),
                false, startDate, endDate, "HD-TEST-" + room.getRoomNumber(),
                List.of(), services != null ? services : List.of(), tenantEmail
        );
        var contract = new RentalContract();
        contract.setRoomId(room.getRoomId());
        contract.setOwnerId(host.getUserId());
        contract.setStatus("ACTIVE");
        contract.setPropertyName(prop.getName());
        contract.setRoomNumber(room.getRoomNumber());
        contract.setStartDate(startDate);
        contract.setEndDate(endDate);
        contract.setContractNumber("HD-TEST-" + room.getRoomNumber());
        contract.setPropertyAddress(prop.getAddress());
        contract.setDetailsJson(json.writeValueAsString(dto));
        contract = contracts.saveAndFlush(contract);

        if (attachSamplePdf) {
            byte[] pdfBytes = minimalSamplePdf("NestHub Test Contract - " + prop.getName() + " - " + room.getRoomNumber());
            var doc = new RentalContractDocument();
            doc.setContractId(contract.getId());
            doc.setOwnerId(host.getUserId());
            doc.setRoomId(room.getRoomId());
            doc.setPageOrder(1);
            doc.setFileName("hop-dong-mau-" + room.getRoomNumber().replaceAll("[^A-Za-z0-9._-]", "_") + ".pdf");
            doc.setContentType("application/pdf");
            doc.setFileSize(pdfBytes.length);
            doc.setSha256Hash(sha256Hex(pdfBytes));
            doc.setUploadedByUserId(host.getUserId());
            doc.setFileContent(pdfBytes);
            contractDocuments.saveAndFlush(doc);
        }

        var tenancy = new RoomTenancy();
        tenancy.setRoomId(room.getRoomId());
        tenancy.setOwnerId(host.getUserId());
        tenancy.setActiveRoomId(room.getRoomId());
        tenancy.setContractId(contract.getId());
        tenancy.setStartDate(startDate);
        tenancy.setEndDate(endDate);
        tenancy.setMonthlyRent(monthlyRent);
        tenancy.setDeposit(monthlyRent);
        tenancy.setRentCycleMonths(cycleMonths);
        tenancy.setRentDueDay(dueDay);
        tenancy.setFirstRentDueDate(firstDueDate);
        tenancy.setBillingEmail(tenantEmail);
        tenancy.addOccupant(tenantName, tenantPhone, startDate, true);
        if (extraOccupants != null) {
            for (String[] occ : extraOccupants) {
                tenancy.addOccupant(occ[0], occ[1], startDate, false);
            }
        }
        tenancy = tenancies.saveAndFlush(tenancy);

        room.setStatus("OCCUPIED");
        room.setLeaseStartDate(startDate);
        room.setLeaseEndDate(endDate);
        rooms.saveAndFlush(room);

        return new ContractTenancyPair(contract, tenancy);
    }

    /*
     * Thao tác chính đi qua «room.getRoomId», «host.getFullName», «host.getPhoneNumber», «startDate.toString», «startDate.plusDays».
     * Đầu vào gồm «host» (User), «prop» (Property), «room» (Room), «tenantUser» (User), «tenantName» (String), «tenantPhone» (String), «tenantEmail» (String), «startDate» · ngày bắt đầu (LocalDate), «endDate» · ngày kết thúc (LocalDate), «closedDate» (LocalDate), «monthlyRent» (BigDecimal), «cycleMonths» (int), «dueDay» (int).
     * Trả về «ContractTenancyPair».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07464 · rental_contracts, room_tenancies, rooms.
     */
    private ContractTenancyPair seedClosedHistoricalContract(
            User host, Property prop, Room room, User tenantUser,
            String tenantName, String tenantPhone, String tenantEmail,
            LocalDate startDate, LocalDate endDate, LocalDate closedDate,
            BigDecimal monthlyRent, int cycleMonths, int dueDay) {
        var dto = new RentalContractRequest(
                room.getRoomId(), "BASIC", host.getFullName(), host.getPhoneNumber(),
                tenantName, tenantPhone, "001204000888", "Hòa Lạc, Hà Nội",
                monthlyRent, monthlyRent, dueDay, "Hợp đồng đã thanh lý.", null, true,
                startDate.toString(), null, null, null, null, null, null, null, null,
                "Chuyển khoản", null, null, null, null, null,
                new BigDecimal("3500"), new BigDecimal("15000"), "m3", null, null, 1,
                startDate.plusDays(4).toString(), null, cycleMonths == 1 ? "Hằng tháng" : cycleMonths + " tháng",
                false, startDate, endDate, "HD-CLOSED-" + room.getRoomNumber(),
                List.of(), List.of(), tenantEmail
        );
        var contract = new RentalContract();
        contract.setRoomId(room.getRoomId());
        contract.setOwnerId(host.getUserId());
        contract.setStatus("TERMINATED");
        contract.setPropertyName(prop.getName());
        contract.setRoomNumber(room.getRoomNumber());
        contract.setStartDate(startDate);
        contract.setEndDate(endDate);
        contract.setDetailsJson(json.writeValueAsString(dto));
        contract = contracts.saveAndFlush(contract);

        var tenancy = new RoomTenancy();
        tenancy.setRoomId(room.getRoomId());
        tenancy.setOwnerId(host.getUserId());
        tenancy.setActiveRoomId(null); // Closed -> NOT active!
        tenancy.setContractId(contract.getId());
        tenancy.setStartDate(startDate);
        tenancy.setEndDate(endDate);
        tenancy.setClosedDate(closedDate);
        tenancy.setMonthlyRent(monthlyRent);
        tenancy.setDeposit(monthlyRent);
        tenancy.setRentCycleMonths(cycleMonths);
        tenancy.setRentDueDay(dueDay);
        tenancy.setFirstRentDueDate(startDate.plusDays(4));
        tenancy.setBillingEmail(tenantEmail);
        tenancy.addOccupant(tenantName, tenantPhone, startDate, true);
        tenancy.getOccupants().get(0).setLeftOn(closedDate);
        tenancy = tenancies.saveAndFlush(tenancy);

        room.setStatus("VACANT");
        room.setLeaseStartDate(null);
        room.setLeaseEndDate(null);
        rooms.saveAndFlush(room);

        return new ContractTenancyPair(contract, tenancy);
    }

    /*
     * Thao tác chính đi qua «cfg.setPropertyId», «cfg.setOwnerId», «cfg.setElectricityUnitPrice», «cfg.setWaterCalculationMethod», «cfg.setWaterUnitPrice».
     * Đầu vào gồm «propertyId» · nhà trọ (Integer), «ownerId» · chủ sở hữu (Integer), «elecPrice» (BigDecimal), «waterMethod» (PropertyUtilityConfig.WaterCalculationMethod), «waterPrice» (BigDecimal), «effectiveFrom» (LocalDate).
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07465 · property_utility_configs.
     */
    private void saveUtilityConfig(Integer propertyId, Integer ownerId, BigDecimal elecPrice,
                                   PropertyUtilityConfig.WaterCalculationMethod waterMethod,
                                   BigDecimal waterPrice, LocalDate effectiveFrom) {
        var cfg = new PropertyUtilityConfig();
        cfg.setPropertyId(propertyId);
        cfg.setOwnerId(ownerId);
        cfg.setElectricityUnitPrice(elecPrice);
        cfg.setWaterCalculationMethod(waterMethod);
        cfg.setWaterUnitPrice(waterPrice);
        cfg.setEffectiveFrom(effectiveFrom);
        utilityConfigs.saveAndFlush(cfg);
    }

    /*
     * Thao tác chính đi qua «r.setTenancyId», «tenancy.getId», «r.setRoomId», «room.getRoomId», «r.setOwnerId».
     * Đầu vào gồm «host» (User), «room» (Room), «tenancy» (RoomTenancy), «ym» (YearMonth), «periodStart» (LocalDate), «readOn» (LocalDate), «eStart» (BigDecimal), «eEnd» (BigDecimal), «eRate» (BigDecimal), «eStatus» (ReadingStatus), «wMode» (WaterMode), «wStart» (BigDecimal), «wEnd» (BigDecimal), «wRate» (BigDecimal), «occupants» (Integer), «wStatus» (ReadingStatus).
     * Trả về «RoomUtilityReading».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07466 · room_utility_readings.
     */
    private RoomUtilityReading saveUtilityReading(
            User host, Room room, RoomTenancy tenancy, YearMonth ym, LocalDate periodStart, LocalDate readOn,
            BigDecimal eStart, BigDecimal eEnd, BigDecimal eRate, ReadingStatus eStatus,
            WaterMode wMode, BigDecimal wStart, BigDecimal wEnd, BigDecimal wRate, Integer occupants, ReadingStatus wStatus) {
        var r = new RoomUtilityReading();
        r.setTenancyId(tenancy.getId());
        r.setRoomId(room.getRoomId());
        r.setOwnerId(host.getUserId());
        r.setBillingMonth(ym.atDay(1));
        r.setPeriodStart(periodStart);
        r.setReadOn(readOn);

        r.setElectricityStatus(eStatus);
        r.setElectricityRate(eRate);
        if (eStart != null && eEnd != null && eStatus != ReadingStatus.UNRECORDED) {
            BigDecimal cons = eEnd.subtract(eStart).max(BigDecimal.ZERO);
            r.setElectricityStart(eStart);
            r.setElectricityEnd(eEnd);
            r.setElectricityConsumption(cons);
            r.setElectricityAmount(cons.multiply(eRate).setScale(0, RoundingMode.HALF_UP));
            r.setElectricityReadOn(readOn);
            if (eStatus == ReadingStatus.FINALIZED) r.setElectricityFinalizedAt(Instant.now());
        } else {
            r.setElectricityStart(BigDecimal.ZERO);
            r.setElectricityEnd(BigDecimal.ZERO);
            r.setElectricityConsumption(BigDecimal.ZERO);
            r.setElectricityAmount(BigDecimal.ZERO);
        }

        r.setWaterStatus(wStatus);
        r.setWaterMode(wMode);
        r.setWaterRate(wRate);
        r.setOccupantCount(occupants);
        if (wStatus != ReadingStatus.UNRECORDED) {
            BigDecimal wAmt;
            if (wMode == WaterMode.METER && wStart != null && wEnd != null) {
                BigDecimal wCons = wEnd.subtract(wStart).max(BigDecimal.ZERO);
                r.setWaterStart(wStart);
                r.setWaterEnd(wEnd);
                r.setWaterConsumption(wCons);
                wAmt = wCons.multiply(wRate).setScale(0, RoundingMode.HALF_UP);
            } else if (wMode == WaterMode.PER_PERSON) {
                wAmt = wRate.multiply(BigDecimal.valueOf(occupants != null ? occupants : 1)).setScale(0, RoundingMode.HALF_UP);
            } else {
                wAmt = wRate.setScale(0, RoundingMode.HALF_UP);
            }
            r.setWaterAmount(wAmt);
            r.setWaterReadOn(readOn);
            if (wStatus == ReadingStatus.FINALIZED) r.setWaterFinalizedAt(Instant.now());
        } else {
            r.setWaterAmount(BigDecimal.ZERO);
        }
        return utilityReadings.saveAndFlush(r);
    }

    /*
     * Thao tác chính đi qua «bill.setOwnerId», «host.getUserId», «bill.setPropertyId», «prop.getPropertyId», «bill.setRoomId».
     * Đầu vào gồm «host» (User), «prop» (Property), «room» (Room), «tenancy» (RoomTenancy), «contract» (RentalContract), «tenantUser» (User), «tenantName» (String), «tenantEmail» (String), «ym» (YearMonth), «dueDate» (LocalDate), «rentFrom» (LocalDate), «rentThrough» (LocalDate), «cycleMonths» (int), «monthlyRent» (BigDecimal), «rentAmount» (BigDecimal), «services» (List<ServiceItemSpec>), «emailStatus» (EmailStatus), «draftOnly» (boolean).
     * Trả về «RoomBill» với các giá trị trực tiếp như «bill».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07467 · room_bills, room_bill_items.
     */
    private RoomBill createIssuedRentServiceBill(
            User host, Property prop, Room room, RoomTenancy tenancy, RentalContract contract, User tenantUser,
            String tenantName, String tenantEmail, YearMonth ym, LocalDate dueDate,
            LocalDate rentFrom, LocalDate rentThrough, int cycleMonths,
            BigDecimal monthlyRent, BigDecimal rentAmount,
            List<ServiceItemSpec> services, EmailStatus emailStatus, boolean draftOnly) {
        var bill = new RoomBill();
        bill.setOwnerId(host.getUserId());
        bill.setPropertyId(prop.getPropertyId());
        bill.setRoomId(room.getRoomId());
        bill.setTenancyId(tenancy.getId());
        bill.setContractId(contract.getId());
        bill.setTenantUserId(tenantUser != null ? tenantUser.getUserId() : null);
        bill.setRoomNumber(room.getRoomNumber());
        bill.setTenantName(tenantName);
        bill.setBillingMonth(ym.atDay(1));
        bill.setKind(Kind.MAIN);
        bill.setInvoiceType(InvoiceType.RENT_AND_SERVICE);
        bill.setDueDate(dueDate);
        bill.setRentFrom(rentFrom);
        bill.setRentThrough(rentThrough);
        bill.setRentAmount(rentAmount);
        bill.setIncludesElectricity(false);
        bill.setIncludesWater(false);
        bill.setElectricityAmount(BigDecimal.ZERO);
        bill.setWaterAmount(BigDecimal.ZERO);

        var charges = services.stream().map(s -> new RoomBillingRequest.Charge(s.name(), s.amount())).toList();
        bill.setChargesJson(json.writeValueAsString(charges));
        BigDecimal svcSum = services.stream().map(ServiceItemSpec::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
        bill.setTotalAmount(rentAmount.add(svcSum));
        bill.setPaidAmount(BigDecimal.ZERO);
        bill.setEmailRecipient(tenantEmail);

        if (!draftOnly) {
            Instant issuedAt = Instant.now().minus(1, ChronoUnit.DAYS);
            bill.setIssuedAt(issuedAt);
            String code = "NHTEST" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase(Locale.ROOT);
            bill.setPaymentCode(code);
            bill.setDispatchStatus(emailStatus == EmailStatus.SENT ? DispatchStatus.SENT : DispatchStatus.NOT_SENT);
            bill.setEmailStatus(emailStatus);
            if (emailStatus == EmailStatus.SENT) {
                bill.setEmailSentAt(issuedAt);
                bill.setEmailSendCount(1);
                bill.setLastSentAt(issuedAt);
                bill.setSendCount(1);
            }
        } else {
            bill.setDispatchStatus(DispatchStatus.NOT_SENT);
            bill.setEmailStatus(EmailStatus.NOT_SENT);
        }

        bill = bills.saveAndFlush(bill);

        var items = new ArrayList<RoomBillItem>();
        if (rentAmount.signum() > 0 && rentFrom != null && rentThrough != null) {
            var ri = new RoomBillItem();
            ri.setBillId(bill.getId());
            ri.setItemType(ItemType.RENT);
            ri.setLabel("Tiền phòng");
            ri.setBillingMethod("CYCLE");
            ri.setCycleMonths(cycleMonths);
            ri.setPeriodFrom(rentFrom);
            ri.setPeriodThrough(rentThrough);
            ri.setQuantity(monthlyRent.signum() > 0 ? rentAmount.divide(monthlyRent, 2, RoundingMode.HALF_UP) : BigDecimal.ONE);
            ri.setUnitPrice(monthlyRent);
            ri.setAmount(rentAmount);
            ri.setSourceType("CONTRACT_RENT");
            ri.setSourceKey("RENT:" + tenancy.getId() + ":" + rentFrom + ":" + rentThrough);
            items.add(ri);
        }
        for (var s : services) {
            var si = new RoomBillItem();
            si.setBillId(bill.getId());
            si.setItemType(ItemType.CONTRACT_SERVICE);
            si.setLabel(s.name());
            si.setBillingMethod(s.method());
            si.setCycleMonths(s.cycleMonths());
            si.setPeriodFrom(s.from());
            si.setPeriodThrough(s.through());
            si.setQuantity(s.qty());
            si.setUnitPrice(s.unitPrice());
            si.setAmount(s.amount());
            si.setSourceType("CONTRACT_SERVICE");
            si.setSourceKey("SVC:" + tenancy.getId() + ":" + s.code() + ":" + s.from() + ":" + s.through());
            items.add(si);
        }
        if (!items.isEmpty()) {
            billItems.saveAll(items);
            billItems.flush();
        }

        if (!draftOnly) {
            var resolved = paymentAccountResolver.resolveForProperty(prop.getPropertyId(), host.getUserId());
            if (resolved.isValid()) {
                snapshotService.createSnapshotIfAbsent(bill, resolved, bill.getPaymentCode());
            }
        }
        return bill;
    }

    /*
     * Thao tác chính đi qua «bill.setOwnerId», «host.getUserId», «bill.setPropertyId», «prop.getPropertyId», «bill.setRoomId».
     * Đầu vào gồm «host» (User), «prop» (Property), «room» (Room), «tenancy» (RoomTenancy), «contract» (RentalContract), «tenantUser» (User), «tenantName» (String), «tenantEmail» (String), «ym» (YearMonth), «dueDate» (LocalDate), «reading» (RoomUtilityReading), «takeElec» (boolean), «takeWater» (boolean), «emailStatus» (EmailStatus).
     * Trả về «RoomBill» với các giá trị trực tiếp như «bill».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07468 · room_bills, room_bill_items.
     */
    private RoomBill createIssuedUtilityBill(
            User host, Property prop, Room room, RoomTenancy tenancy, RentalContract contract, User tenantUser,
            String tenantName, String tenantEmail, YearMonth ym, LocalDate dueDate,
            RoomUtilityReading reading, boolean takeElec, boolean takeWater, EmailStatus emailStatus) {
        var bill = new RoomBill();
        bill.setOwnerId(host.getUserId());
        bill.setPropertyId(prop.getPropertyId());
        bill.setRoomId(room.getRoomId());
        bill.setTenancyId(tenancy.getId());
        bill.setContractId(contract.getId());
        bill.setTenantUserId(tenantUser != null ? tenantUser.getUserId() : null);
        bill.setRoomNumber(room.getRoomNumber());
        bill.setTenantName(tenantName);
        bill.setBillingMonth(ym.atDay(1));
        bill.setKind(Kind.UTILITIES);
        bill.setInvoiceType(InvoiceType.UTILITIES);
        bill.setDueDate(dueDate);
        bill.setRentAmount(BigDecimal.ZERO);
        bill.setIncludesElectricity(takeElec);
        bill.setIncludesWater(takeWater);
        bill.setElectricityReadingId(takeElec ? reading.getId() : null);
        bill.setWaterReadingId(takeWater ? reading.getId() : null);
        bill.setUtilityReadingId(reading.getId());
        bill.setUtilityRevision(reading.getRevision());
        bill.setElectricityAmount(takeElec ? reading.getElectricityAmount() : BigDecimal.ZERO);
        bill.setWaterAmount(takeWater ? reading.getWaterAmount() : BigDecimal.ZERO);
        var snap = RoomBillingService.snapshotFromReading(reading, takeElec, takeWater);
        bill.setUtilitySnapshotJson(snap != null ? json.writeValueAsString(snap) : null);
        bill.setChargesJson("[]");
        bill.setTotalAmount(bill.getElectricityAmount().add(bill.getWaterAmount()));
        bill.setPaidAmount(BigDecimal.ZERO);
        bill.setEmailRecipient(tenantEmail);

        Instant issuedAt = Instant.now().minus(1, ChronoUnit.DAYS);
        bill.setIssuedAt(issuedAt);
        String code = "NHUTIL" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase(Locale.ROOT);
        bill.setPaymentCode(code);
        bill.setDispatchStatus(emailStatus == EmailStatus.SENT ? DispatchStatus.SENT : DispatchStatus.NOT_SENT);
        bill.setEmailStatus(emailStatus);
        if (emailStatus == EmailStatus.SENT) {
            bill.setEmailSentAt(issuedAt);
            bill.setEmailSendCount(1);
            bill.setLastSentAt(issuedAt);
            bill.setSendCount(1);
        }
        bill = bills.saveAndFlush(bill);

        var items = new ArrayList<RoomBillItem>();
        if (takeElec && reading.getElectricityAmount() != null) {
            var ei = new RoomBillItem();
            ei.setBillId(bill.getId());
            ei.setItemType(ItemType.ELECTRICITY);
            ei.setLabel("Tiền điện");
            ei.setBillingMethod("METER");
            ei.setCycleMonths(1);
            ei.setPeriodFrom(reading.getPeriodStart());
            ei.setPeriodThrough(reading.effectiveElectricityReadOn());
            ei.setQuantity(reading.effectiveElectricityConsumption());
            ei.setUnitPrice(reading.getElectricityRate());
            ei.setAmount(reading.getElectricityAmount());
            ei.setSourceType("ELECTRICITY_READING");
            ei.setSourceKey("ELEC:" + reading.getId());
            items.add(ei);
        }
        if (takeWater && reading.getWaterAmount() != null) {
            var wi = new RoomBillItem();
            wi.setBillId(bill.getId());
            wi.setItemType(ItemType.WATER);
            wi.setLabel("Tiền nước");
            wi.setBillingMethod(reading.getWaterMode() != null ? reading.getWaterMode().name() : "METER");
            wi.setCycleMonths(1);
            wi.setPeriodFrom(reading.getPeriodStart());
            wi.setPeriodThrough(reading.effectiveWaterReadOn());
            wi.setQuantity(reading.getWaterMode() == WaterMode.METER ? reading.effectiveWaterConsumption()
                    : (reading.getWaterMode() == WaterMode.PER_PERSON ? BigDecimal.valueOf(reading.getOccupantCount() != null ? reading.getOccupantCount() : 1) : BigDecimal.ONE));
            wi.setUnitPrice(reading.getWaterRate());
            wi.setAmount(reading.getWaterAmount());
            wi.setSourceType("WATER_READING");
            wi.setSourceKey("WATER:" + reading.getId());
            items.add(wi);
        }
        if (!items.isEmpty()) {
            billItems.saveAll(items);
            billItems.flush();
        }
        var resolved = paymentAccountResolver.resolveForProperty(prop.getPropertyId(), host.getUserId());
        if (resolved.isValid()) {
            snapshotService.createSnapshotIfAbsent(bill, resolved, bill.getPaymentCode());
        }
        return bill;
    }

    /*
     * Thao tác chính đi qua «Instant.now», «p.setBillId», «bill.getId», «p.setRequestKey», «UUID.randomUUID».
     * Đầu vào gồm «host» (User), «bill» (RoomBill), «amount» · số tiền (BigDecimal), «paidOn» (LocalDate), «method» (RoomBillPayment.Method), «note» (String).
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07469 · room_bill_payments, room_bills.
     */
    private void recordSeedPayment(User host, RoomBill bill, BigDecimal amount, LocalDate paidOn,
                                   RoomBillPayment.Method method, String note) {
        Instant now = Instant.now();
        var p = new RoomBillPayment();
        p.setBillId(bill.getId());
        p.setRequestKey(UUID.randomUUID().toString());
        p.setAmount(amount);
        p.setPaidOn(paidOn);
        p.setMethod(method);
        p.setPaymentSource(RoomBillPayment.Source.MANUAL_HOST);
        p.setConfirmedBy(host.getUserId());
        p.setConfirmedAt(now);
        p.setNote(note);
        p.setRecordedAt(now);
        payments.saveAndFlush(p);

        bill.setPaidAmount(bill.getPaidAmount().add(amount));
        bills.saveAndFlush(bill);
    }

    /*
     * Thao tác chính đi qua «proof.setBillId», «bill.getId», «proof.setTenantUserId», «tenant.getUserId», «bill.getOwnerId».
     * Đầu vào gồm «bill» (RoomBill), «tenant» (User), «amount» · số tiền (BigDecimal), «paidOn» (LocalDate), «note» (String), «status» · trạng thái (RoomBillPaymentProof.Status), «reviewerId» (Integer), «reviewNote» (String).
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     * H07470 · room_bill_payment_proofs.
     */
    private void createSeedProof(RoomBill bill, User tenant, BigDecimal amount, LocalDate paidOn, String note,
                                 RoomBillPaymentProof.Status status, Integer reviewerId, String reviewNote) {
        var proof = new RoomBillPaymentProof();
        proof.setBillId(bill.getId());
        proof.setTenantUserId(tenant != null ? tenant.getUserId() : bill.getOwnerId());
        proof.setAmount(amount);
        proof.setPaidOn(paidOn);
        proof.setReportedPaymentAt(Instant.now().minus(1, ChronoUnit.HOURS));
        proof.setNote(note);
        proof.setStatus(status);
        proof.setReviewedBy(reviewerId);
        proof.setReviewNote(reviewNote);
        proof.setCreatedAt(Instant.now().minus(1, ChronoUnit.HOURS));
        if (reviewerId != null) proof.setReviewedAt(Instant.now());
        proofs.saveAndFlush(proof);
    }

    /*
     * Thao tác chính đi qua «hints.put», «img.createGraphics», «g.setColor», «g.fillRect», «g.setFont».
     * Đầu vào gồm «landlordId» (Integer), «qrText» (String), «bannerLabel» (String), «filename» (String), «now» (Instant).
     * Trả về «PaymentQrAsset».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedComprehensiveDataInternal».
     */
    /**
     * Generates a non-banking TEST QR PNG image (encoding plain warning text, NEVER EMVCo/NAPAS bank transfer data)
     * with visible "TEST QR - KHONG CHUYEN TIEN" label for safe upload/preview/email inline CID testing.
     */
    private PaymentQrAsset createTestQrAsset(Integer landlordId, String qrText, String bannerLabel, String filename, Instant now) {
        try {
            Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class);
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M);
            hints.put(EncodeHintType.MARGIN, 4);
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            BitMatrix matrix = new QRCodeWriter().encode(qrText, BarcodeFormat.QR_CODE, 280, 280, hints);
            BufferedImage img = new BufferedImage(320, 340, BufferedImage.TYPE_INT_RGB);
            Graphics2D g = img.createGraphics();
            g.setColor(Color.WHITE);
            g.fillRect(0, 0, 320, 340);
            g.setColor(new Color(0x0D9488));
            g.fillRect(0, 0, 320, 36);
            g.setColor(Color.WHITE);
            g.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 12));
            g.drawString(bannerLabel, 14, 23);
            for (int y = 0; y < 280; y++) {
                for (int x = 0; x < 280; x++) {
                    if (matrix.get(x, y)) {
                        img.setRGB(x + 20, y + 48, 0x0F2924);
                    }
                }
            }
            g.dispose();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            ImageIO.write(img, "png", out);
            byte[] bytes = out.toByteArray();

            var asset = new PaymentQrAsset();
            asset.setId("test-qr-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16));
            asset.setLandlordId(landlordId);
            asset.setOriginalFilename(filename);
            asset.setContentType("image/png");
            asset.setSizeBytes(bytes.length);
            asset.setSha256Hex(sha256Hex(bytes));
            asset.setImageBytes(bytes);
            asset.setCreatedAt(now);
            return qrAssets.saveAndFlush(asset);
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể tạo ảnh QR thử nghiệm: " + ex.getMessage(), ex);
        }
    }

    /*
     * Thao tác chính đi qua «title.replaceAll», «safe.length», «content.getBytes».
     * Đầu vào gồm «title» · tiêu đề (String).
     * Trả về «byte[]».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedActiveContract».
     */
    private static byte[] minimalSamplePdf(String title) {
        String safe = title.replaceAll("[^A-Za-z0-9 ._-]", "");
        String content = "%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n"
                + "2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n"
                + "3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj\n"
                + "4 0 obj<< /Length " + (44 + safe.length()) + " >>stream\nBT /F1 14 Tf 50 780 Td (" + safe + ") Tj ET\nendstream endobj\n"
                + "5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj\n"
                + "xref\n0 6\n0000000000 65535 f \ntrailer<< /Size 6 /Root 1 0 R >>\nstartxref\n320\n%%EOF\n";
        return content.getBytes(StandardCharsets.ISO_8859_1);
    }

    /*
     * Thao tác chính đi qua «MessageDigest.getInstance», «sb.append», «sb.toString».
     * Đầu vào gồm «bytes» (byte[]).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «BillingTestDataService.seedActiveContract», «BillingTestDataService.createTestQrAsset».
     */
    private static String sha256Hex(byte[] bytes) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(bytes);
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception ex) {
            throw new IllegalStateException(ex);
        }
    }
}
