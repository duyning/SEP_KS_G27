/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho ngân hàng · dịch vụ.
 * Phụ thuộc nội bộ gồm «Bank.java», «Service.java», «BankAccountRepository.java», «BankRepository.java», «InvoicePaymentSnapshotRepository.java».
 * Được tham chiếu từ «BankDirectoryController.java», «BankAccountService.java», «PaymentSettingsAndVietQrTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankDirectoryService», «BankView», «ExternalBankPayload», «SyncOutcome», «listBanks», «findSupportedBankByBinOrCode», «scheduledDailySync».
 * BankDirectoryService.java · F01730 · docs/modules/M02.md. Bảng liên quan gồm banks, bank_accounts, invoice_payment_snapshots. Điểm kích hoạt ngoài HTTP gồm BankDirectoryService.scheduledDailySync.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.Bank;
import org.hlrcs.repository.BankAccountRepository;
import org.hlrcs.repository.BankRepository;
import org.hlrcs.repository.InvoicePaymentSnapshotRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.atomic.AtomicReference;

/* Cung cấp «BankDirectoryService» trong phạm vi ngân hàng · dịch vụ. */
/**
 * Manages the supported Vietnamese bank directory synced from GET https://api.vietqr.io/v2/banks.
 * Caches in DB + memory, retries with bounded attempts and timeout, refreshes daily,
 * falls back gracefully to cache when the external API is unavailable, and never deletes referenced banks.
 */
@Service
@RequiredArgsConstructor
public class BankDirectoryService {
    private static final Logger log = LoggerFactory.getLogger(BankDirectoryService.class);
    private static final int MAX_SYNC_ATTEMPTS = 2;

    private final BankRepository banks;
    private final BankAccountRepository bankAccounts;
    private final InvoicePaymentSnapshotRepository snapshots;
    private final ObjectMapper json;

    @Value("${app.vietqr.banks-api-url:https://api.vietqr.io/v2/banks}")
    private String banksApiUrl;

    @Value("${app.vietqr.banks-sync-enabled:true}")
    private boolean syncEnabled;

    @Value("${app.vietqr.banks-connect-timeout-ms:4000}")
    private int connectTimeoutMs;

    @Value("${app.vietqr.banks-read-timeout-ms:6000}")
    private int readTimeoutMs;

    private final AtomicReference<List<BankView>> memoryCache = new AtomicReference<>(List.of());
    private volatile Instant lastSyncAttempt;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý ngân hàng. */
    public record BankView(
            String bin,
            String bankCode,
            String name,
            String shortName,
            String logoUrl,
            boolean transferSupported,
            boolean lookupSupported,
            boolean active
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý ngân hàng. */
    public record ExternalBankPayload(
            String bin,
            String code,
            String name,
            String shortName,
            String logoUrl,
            boolean transferSupported,
            boolean lookupSupported
    ) {}

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SyncOutcome». */
    public record SyncOutcome(boolean syncedFromApi, int totalBanks, boolean usedCacheFallback, String message) {}

    private static final List<ExternalBankPayload> BASELINE_SEED = List.of(
            new ExternalBankPayload("970436", "VCB", "Ngân hàng TMCP Ngoại thương Việt Nam", "Vietcombank", "https://api.vietqr.io/img/VCB.png", true, true),
            new ExternalBankPayload("970422", "MB", "Ngân hàng TMCP Quân đội", "MBBank", "https://api.vietqr.io/img/MB.png", true, true),
            new ExternalBankPayload("970407", "TCB", "Ngân hàng TMCP Kỹ thương Việt Nam", "Techcombank", "https://api.vietqr.io/img/TCB.png", true, true),
            new ExternalBankPayload("970418", "BIDV", "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam", "BIDV", "https://api.vietqr.io/img/BIDV.png", true, true),
            new ExternalBankPayload("970415", "ICB", "Ngân hàng TMCP Công thương Việt Nam", "VietinBank", "https://api.vietqr.io/img/ICB.png", true, true),
            new ExternalBankPayload("970416", "ACB", "Ngân hàng TMCP Á Châu", "ACB", "https://api.vietqr.io/img/ACB.png", true, true),
            new ExternalBankPayload("970432", "VPB", "Ngân hàng TMCP Việt Nam Thịnh Vượng", "VPBank", "https://api.vietqr.io/img/VPB.png", true, true),
            new ExternalBankPayload("970423", "TPB", "Ngân hàng TMCP Tiên Phong", "TPBank", "https://api.vietqr.io/img/TPB.png", true, true),
            new ExternalBankPayload("970403", "STB", "Ngân hàng TMCP Sài Gòn Thương Tín", "Sacombank", "https://api.vietqr.io/img/STB.png", true, true),
            new ExternalBankPayload("970441", "VIB", "Ngân hàng TMCP Quốc tế Việt Nam", "VIB", "https://api.vietqr.io/img/VIB.png", true, true),
            new ExternalBankPayload("970437", "HDB", "Ngân hàng TMCP Phát triển TP.HCM", "HDBank", "https://api.vietqr.io/img/HDB.png", true, true),
            new ExternalBankPayload("970443", "SHB", "Ngân hàng TMCP Sài Gòn - Hà Nội", "SHB", "https://api.vietqr.io/img/SHB.png", true, true),
            new ExternalBankPayload("970426", "MSB", "Ngân hàng TMCP Hàng Hải Việt Nam", "MSB", "https://api.vietqr.io/img/MSB.png", true, true),
            new ExternalBankPayload("970448", "OCB", "Ngân hàng TMCP Phương Đông", "OCB", "https://api.vietqr.io/img/OCB.png", true, true),
            new ExternalBankPayload("970449", "LPB", "Ngân hàng TMCP Lộc Phát Việt Nam", "LPBank", "https://api.vietqr.io/img/LPB.png", true, true),
            new ExternalBankPayload("970405", "VBA", "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam", "Agribank", "https://api.vietqr.io/img/VBA.png", true, true),
            new ExternalBankPayload("970406", "DOB", "Ngân hàng TMCP Đông Á", "DongABank", "https://api.vietqr.io/img/DOB.png", true, false),
            new ExternalBankPayload("970431", "EIB", "Ngân hàng TMCP Xuất Nhập khẩu Việt Nam", "Eximbank", "https://api.vietqr.io/img/EIB.png", true, true),
            new ExternalBankPayload("970428", "NAB", "Ngân hàng TMCP Nam Á", "NamABank", "https://api.vietqr.io/img/NAB.png", true, true),
            new ExternalBankPayload("970429", "SCB", "Ngân hàng TMCP Sài Gòn", "SCB", "https://api.vietqr.io/img/SCB.png", true, false),
            new ExternalBankPayload("970440", "SEAB", "Ngân hàng TMCP Đông Nam Á", "SeABank", "https://api.vietqr.io/img/SEAB.png", true, true),
            new ExternalBankPayload("970414", "OCEANBANK", "Ngân hàng TMCP Đại Dương", "OceanBank", "https://api.vietqr.io/img/OCEANBANK.png", true, false),
            new ExternalBankPayload("970454", "VCCB", "Ngân hàng TMCP Bản Việt", "BVBank", "https://api.vietqr.io/img/VCCB.png", true, true),
            new ExternalBankPayload("970438", "BVB", "Ngân hàng TMCP Bảo Việt", "BaoVietBank", "https://api.vietqr.io/img/BVB.png", true, true),
            new ExternalBankPayload("970424", "SHBVN", "Ngân hàng TNHH MTV Shinhan Việt Nam", "ShinhanBank", "https://api.vietqr.io/img/SHBVN.png", true, true)
    );

    /*
     * Thao tác chính đi qua «ensureInitialized», «memoryCache.get», «cached.isEmpty», «reloadCacheFromDb», «query.isBlank».
     * Đầu vào gồm «query» · truy vấn (String).
     * Trả về «List<BankView>» với các giá trị trực tiếp như «cached».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(query == null || query.isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «BankDirectoryController.list».
     */
    @Transactional
    public List<BankView> listBanks(String query) {
        ensureInitialized();
        List<BankView> cached = memoryCache.get();
        if (cached.isEmpty()) {
            cached = reloadCacheFromDb();
        }
        if (query == null || query.isBlank()) {
            return cached;
        }
        String needle = query.trim().toLowerCase(Locale.ROOT);
        return cached.stream()
                .filter(b -> b.bin().toLowerCase(Locale.ROOT).contains(needle)
                        || b.bankCode().toLowerCase(Locale.ROOT).contains(needle)
                        || b.shortName().toLowerCase(Locale.ROOT).contains(needle)
                        || b.name().toLowerCase(Locale.ROOT).contains(needle))
                .toList();
    }

    /*
     * Thao tác chính đi qua «binOrCode.isBlank», «Optional.empty», «ensureInitialized», «binOrCode.trim», «banks.findByBin».
     * Đầu vào gồm «binOrCode» (String).
     * Trả về «Optional<Bank>» với các giá trị trực tiếp như «byBin».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(binOrCode == null || binOrCode.isBlank()) → trả về sớm», «(byBin.isPresent()) → trả về sớm».
     * Điểm gọi trong mã gồm «BankAccountService.createAccount», «BankAccountService.updateAccount», «BankAccountService.validateSupportedBank».
     * H07576 · banks.
     */
    @Transactional
    public Optional<Bank> findSupportedBankByBinOrCode(String binOrCode) {
        if (binOrCode == null || binOrCode.isBlank()) return Optional.empty();
        ensureInitialized();
        String clean = binOrCode.trim();
        Optional<Bank> byBin = banks.findByBin(clean);
        if (byBin.isPresent()) return byBin;
        return banks.findByBankCodeIgnoreCase(clean);
    }

    /*
     * Thao tác chính đi qua «syncFromExternalApi».
     * Thực thi trong transaction do Spring quản lý.
     * Spring gọi định kỳ theo cấu hình trong @Scheduled.
     * Điểm dừng trong thân hàm gồm «(!syncEnabled) → trả về sớm».
     */
    @Scheduled(cron = "0 0 3 * * *", zone = "Asia/Ho_Chi_Minh")
    @Transactional
    public void scheduledDailySync() {
        if (!syncEnabled) return;
        syncFromExternalApi();
    }

    /*
     * Thao tác chính đi qua «Instant.now», «seedBaselineIfEmpty», «reloadCacheFromDb», «cached.size», «fetchWithRetry».
     * Trả về «SyncOutcome».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «BankDirectoryController.sync», «BankDirectoryService.scheduledDailySync», «BankDirectoryService.ensureInitialized».
     */
    @Transactional
    public SyncOutcome syncFromExternalApi() {
        lastSyncAttempt = Instant.now();
        if (!syncEnabled) {
            seedBaselineIfEmpty();
            List<BankView> cached = reloadCacheFromDb();
            return new SyncOutcome(false, cached.size(), true, "Đồng bộ API ngân hàng bên ngoài đang tắt; dùng danh mục lưu cục bộ.");
        }
        try {
            List<ExternalBankPayload> fetched = fetchWithRetry();
            if (!fetched.isEmpty()) {
                upsertBanks(fetched, true);
                List<BankView> refreshed = reloadCacheFromDb();
                return new SyncOutcome(true, refreshed.size(), false, "Đã đồng bộ danh sách ngân hàng từ VietQR.");
            }
        } catch (Exception ex) {
            log.warn("VietQR bank directory sync failed; falling back to local cache: {}", ex.getMessage());
        }
        seedBaselineIfEmpty();
        List<BankView> cached = reloadCacheFromDb();
        return new SyncOutcome(false, cached.size(), true, "API danh sách ngân hàng tạm thời không khả dụng; đang sử dụng dữ liệu cache.");
    }

    /*
     * Thao tác chính đi qua «Instant.now», «fetcher.get», «fetched.isEmpty», «upsertBanks», «reloadCacheFromDb».
     * Đầu vào gồm «fetcher» (java.util.function.Supplier<List<ExternalBankPayload>>).
     * Trả về «SyncOutcome».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite».
     */
    /**
     * Allows deterministic testing of external API failure / fallback without hitting external network.
     */
    @Transactional
    public SyncOutcome syncWithFetcher(java.util.function.Supplier<List<ExternalBankPayload>> fetcher) {
        lastSyncAttempt = Instant.now();
        try {
            List<ExternalBankPayload> fetched = fetcher.get();
            if (fetched != null && !fetched.isEmpty()) {
                upsertBanks(fetched, true);
                List<BankView> refreshed = reloadCacheFromDb();
                return new SyncOutcome(true, refreshed.size(), false, "Đã đồng bộ danh sách ngân hàng.");
            }
        } catch (Exception ex) {
            log.warn("Custom bank directory sync failed; falling back to cache: {}", ex.getMessage());
        }
        seedBaselineIfEmpty();
        List<BankView> cached = reloadCacheFromDb();
        return new SyncOutcome(false, cached.size(), true, "Không thể kết nối API danh sách ngân hàng; đang dùng cache.");
    }

    /*
     * Thao tác chính đi qua «memoryCache.get», «banks.count», «syncFromExternalApi», «seedBaselineIfEmpty», «reloadCacheFromDb».
     * Điểm dừng trong thân hàm gồm «(!memoryCache.get().isEmpty() && banks.count() > 0) → trả về sớm».
     * Điểm gọi trong mã gồm «BankDirectoryService.listBanks», «BankDirectoryService.findSupportedBankByBinOrCode».
     * H07580 · banks.
     */
    private void ensureInitialized() {
        if (!memoryCache.get().isEmpty() && banks.count() > 0) {
            return;
        }
        if (banks.count() == 0) {
            if (syncEnabled && lastSyncAttempt == null) {
                syncFromExternalApi();
            } else {
                seedBaselineIfEmpty();
                reloadCacheFromDb();
            }
            return;
        }
        reloadCacheFromDb();
    }

    /*
     * Thao tác chính đi qua «banks.count», «upsertBanks».
     * Điểm dừng trong thân hàm gồm «(banks.count() > 0) → trả về sớm».
     * Điểm gọi trong mã gồm «BankDirectoryService.syncFromExternalApi», «BankDirectoryService.syncWithFetcher», «BankDirectoryService.ensureInitialized».
     * H07581 · banks.
     */
    private void seedBaselineIfEmpty() {
        if (banks.count() > 0) return;
        upsertBanks(BASELINE_SEED, false);
    }

    /*
     * Thao tác chính đi qua «fetchOnce», «Thread.sleep», «Thread.currentThread», «lastError.getMessage».
     * Trả về «List<ExternalBankPayload>».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «BankDirectoryService.syncFromExternalApi».
     */
    private List<ExternalBankPayload> fetchWithRetry() {
        Exception lastError = null;
        for (int attempt = 1; attempt <= MAX_SYNC_ATTEMPTS; attempt++) {
            try {
                return fetchOnce();
            } catch (Exception ex) {
                lastError = ex;
                if (attempt < MAX_SYNC_ATTEMPTS) {
                    try {
                        Thread.sleep(300L * attempt);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        throw new IllegalStateException("Bị gián đoạn khi đồng bộ danh sách ngân hàng.", ie);
                    }
                }
            }
        }
        throw new IllegalStateException("Đồng bộ danh sách ngân hàng thất bại: " + (lastError != null ? lastError.getMessage() : "unknown"), lastError);
    }

    /*
     * Thao tác chính đi qua «factory.setConnectTimeout», «factory.setReadTimeout», «RestClient.builder», «client.get», «raw.isBlank».
     * Trả về «List<ExternalBankPayload>» với các giá trị trực tiếp như «result».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm dừng trong thân hàm gồm «(raw == null || raw.isBlank()) → dừng bằng ngoại lệ», «(!data.isArray() || data.isEmpty()) → dừng bằng ngoại lệ», «(!bin.matches(…) || code.isBlank() || name.isBlank()) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «BankDirectoryService.fetchWithRetry».
     */
    private List<ExternalBankPayload> fetchOnce() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(connectTimeoutMs);
        factory.setReadTimeout(readTimeoutMs);
        RestClient client = RestClient.builder().requestFactory(factory).build();
        String raw = client.get()
                .uri(banksApiUrl)
                .header("Accept", "application/json")
                .retrieve()
                .body(String.class);
        if (raw == null || raw.isBlank()) {
            throw new IllegalStateException("Phản hồi rỗng từ API danh sách ngân hàng.");
        }
        JsonNode root = json.readTree(raw);
        JsonNode data = root.path("data");
        if (!data.isArray() || data.isEmpty()) {
            throw new IllegalStateException("Định dạng phản hồi API danh sách ngân hàng không hợp lệ.");
        }
        List<ExternalBankPayload> result = new ArrayList<>();
        for (JsonNode item : data) {
            String bin = item.path("bin").asText("").replaceAll("[^0-9]", "");
            String code = item.path("code").asText("").trim();
            String name = item.path("name").asText("").trim();
            String shortName = item.path("shortName").asText(item.path("short_name").asText(code)).trim();
            String logo = item.path("logo").asText("").trim();
            boolean transferSupported = item.path("transferSupported").asInt(1) == 1 || item.path("transferSupported").asBoolean(false);
            boolean lookupSupported = item.path("lookupSupported").asInt(0) == 1 || item.path("lookupSupported").asBoolean(false);
            if (!bin.matches("\\d{6}") || code.isBlank() || name.isBlank()) {
                continue;
            }
            result.add(new ExternalBankPayload(
                    bin,
                    code.toUpperCase(Locale.ROOT),
                    name,
                    shortName.isBlank() ? code : shortName,
                    logo.isBlank() ? null : logo,
                    transferSupported,
                    lookupSupported
            ));
        }
        return result;
    }

    /*
     * Thao tác chính đi qua «Instant.now», «incomingBins.add», «item.bin», «banks.findByBin», «b.setBin».
     * Đầu vào gồm «items» (List<ExternalBankPayload>), «markSynced» (boolean).
     * Điểm gọi trong mã gồm «BankDirectoryService.syncFromExternalApi», «BankDirectoryService.syncWithFetcher», «BankDirectoryService.seedBaselineIfEmpty».
     * H07584 · banks, bank_accounts, invoice_payment_snapshots.
     */
    private void upsertBanks(List<ExternalBankPayload> items, boolean markSynced) {
        Instant now = Instant.now();
        Set<String> incomingBins = new HashSet<>();
        for (ExternalBankPayload item : items) {
            incomingBins.add(item.bin());
            Bank entity = banks.findByBin(item.bin()).orElseGet(() -> {
                Bank b = new Bank();
                b.setBin(item.bin());
                b.setCreatedAt(now);
                return b;
            });
            entity.setBankCode(item.code());
            entity.setName(item.name());
            entity.setShortName(item.shortName());
            entity.setLogoUrl(item.logoUrl());
            entity.setTransferSupported(item.transferSupported());
            entity.setLookupSupported(item.lookupSupported());
            entity.setActive(true);
            if (markSynced) {
                entity.setSyncedAt(now);
            }
            entity.setUpdatedAt(now);
            banks.save(entity);
        }

        // Never delete banks referenced by accounts or snapshots; if absent from upstream, keep active if referenced or mark inactive safely.
        if (markSynced && !incomingBins.isEmpty()) {
            for (Bank existing : banks.findAll()) {
                if (!incomingBins.contains(existing.getBin()) && existing.isActive()) {
                    boolean referenced = bankAccounts.existsByBankBin(existing.getBin())
                            || snapshots.existsByBankBin(existing.getBin());
                    if (!referenced) {
                        existing.setActive(false);
                        existing.setUpdatedAt(now);
                        banks.save(existing);
                    }
                }
            }
        }
        banks.flush();
    }

    /*
     * Thao tác chính đi qua «banks.findByActiveTrueOrderByShortNameAsc», «b.getBin», «b.getBankCode», «b.getName», «b.getShortName».
     * Trả về «List<BankView>» với các giá trị trực tiếp như «list».
     * Điểm gọi trong mã gồm «BankDirectoryService.listBanks», «BankDirectoryService.syncFromExternalApi», «BankDirectoryService.syncWithFetcher».
     * H07585 · banks.
     */
    private List<BankView> reloadCacheFromDb() {
        List<BankView> list = banks.findByActiveTrueOrderByShortNameAsc().stream()
                .map(b -> new BankView(
                        b.getBin(),
                        b.getBankCode(),
                        b.getName(),
                        b.getShortName(),
                        b.getLogoUrl(),
                        b.isTransferSupported(),
                        b.isLookupSupported(),
                        b.isActive()
                ))
                .toList();
        memoryCache.set(list);
        return list;
    }
}
