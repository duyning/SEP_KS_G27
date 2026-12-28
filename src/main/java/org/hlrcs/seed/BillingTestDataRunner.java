/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «BillingTestDataService.java».
 * Điểm đọc đầu tiên gồm «BillingTestDataRunner», «run».
 * BillingTestDataRunner.java · F01720 · docs/modules/M02.md.
 */
package org.hlrcs.seed;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;

/* Cung cấp «BillingTestDataRunner» trong phạm vi hóa đơn và công nợ. */
/**
 * Explicit opt-in runner for NestHub Billing Test Data Reset & Seeding.
 * NEVER executes on normal application startup: only activates when
 * `--app.seed.billing.mode=<DRY_RUN|RESET_ONLY|SEED_ONLY|RESET_AND_SEED|VERIFY_DATA>` is passed.
 */
@Component
@RequiredArgsConstructor
public class BillingTestDataRunner implements CommandLineRunner {

    private final BillingTestDataService testDataService;
    private final ApplicationContext context;
    private final ObjectMapper json;

    @Value("${app.seed.billing.mode:}")
    private String modeRaw;

    @Value("${app.seed.billing.reference-date:}")
    private String referenceDateRaw;

    @Value("${app.seed.billing.report-file:}")
    private String reportFileRaw;

    @Value("${app.seed.billing.exit-after-run:true}")
    private boolean exitAfterRun;

    /*
     * Thao tác chính đi qua «modeRaw.isBlank», «BillingTestDataService.Mode.valueOf», «modeRaw.trim», «referenceDateRaw.isBlank», «LocalDate.parse».
     * Đầu vào gồm «args» (String[]).
     * Điểm dừng trong thân hàm gồm «(modeRaw == null || modeRaw.isBlank()) → trả về sớm».
     */
    @Override
    public void run(String... args) throws Exception {
        if (modeRaw == null || modeRaw.isBlank()) {
            return; // Normal Spring Boot startup: do NOTHING!
        }

        BillingTestDataService.Mode mode = BillingTestDataService.Mode.valueOf(modeRaw.trim().toUpperCase());
        LocalDate refDate = (referenceDateRaw != null && !referenceDateRaw.isBlank())
                ? LocalDate.parse(referenceDateRaw.trim())
                : null;

        System.out.println("=========================================================================");
        System.out.println("NESTHUB BILLING TEST DATA MANAGER — MODE: " + mode);
        System.out.println("=========================================================================");

        var report = testDataService.execute(mode, refDate);
        System.out.println("Profile  : " + report.envInfo().activeProfiles());
        System.out.println("JDBC URL : " + report.envInfo().jdbcUrl());
        System.out.println("Database : " + report.envInfo().databaseName() + " (" + report.envInfo().productName() + ")");
        System.out.println("Ref Date : " + report.referenceDate());
        System.out.println("Preserved Before -> After : " + report.preservedBefore() + " -> " + report.preservedAfter());
        System.out.println("Business  Before -> After : " + report.countsBefore() + " -> " + report.countsAfter());
        if (report.skippedSeedBecauseAlreadyPresent()) {
            System.out.println("SEED_SKIPPED: Dữ liệu kiểm thử đã tồn tại (idempotent, 0 bản ghi trùng).");
        }
        if (!report.scenarios().isEmpty()) {
            System.out.println("Seeded Scenarios (" + report.scenarios().size() + "):");
            for (var s : report.scenarios()) {
                System.out.printf("  [%s] Prop#%d (%s) | Room#%d (%s) | Tenant=%s (%s) | Contract=%s | Bill=%s | %s%n",
                        s.code(), s.propertyId(), s.propertyName(), s.roomId(), s.roomNumber(),
                        s.tenantName(), s.tenantEmail(), s.contractId(), s.invoiceId(), s.statusLabel());
            }
        }
        if (report.verification() != null) {
            System.out.println("Verification PASSED: " + report.verification().passed());
            for (String ok : report.verification().checksPassed()) {
                System.out.println("  [OK] " + ok);
            }
            for (String err : report.verification().violations()) {
                System.out.println("  [FAIL] " + err);
            }
        }
        if (reportFileRaw != null && !reportFileRaw.isBlank()) {
            Path outPath = Path.of(reportFileRaw.trim());
            if (outPath.getParent() != null) Files.createDirectories(outPath.getParent());
            Files.writeString(outPath, json.writerWithDefaultPrettyPrinter().writeValueAsString(report));
            System.out.println("Report JSON saved: " + outPath.toAbsolutePath());
        }
        System.out.println("=========================================================================");

        int exitCode = (report.verification() != null && !report.verification().passed()) ? 2 : 0;
        if (exitAfterRun) {
            int code = SpringApplication.exit(context, () -> exitCode);
            System.exit(code);
        }
    }
}
