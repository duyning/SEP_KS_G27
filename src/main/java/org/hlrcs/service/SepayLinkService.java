/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho SePay · dịch vụ.
 * Phụ thuộc nội bộ gồm «BankAccount.java», «SepayConnection.java», «Service.java», «AppException.java», «BankAccountRepository.java», «DepositLogRepository.java», «InvoicePaymentSnapshotRepository.java».
 * Được tham chiếu từ «RoomDepositController.java», «RoomDepositService.java», «SepayDepositSyncService.java», «UnifiedPropertyPaymentAccountTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SepayLinkService», «base», «hash», «crypt», «checkedToken», «get», «linked».
 * SepayLinkService.java · F01850 · docs/modules/M02.md. Bảng liên quan gồm sepay_connections, bank_accounts, users, deposit_logs.
 */
package org.hlrcs.service;

import org.hlrcs.entity.BankAccount;
import org.hlrcs.entity.SepayConnection;
import org.hlrcs.repository.*;
import org.hlrcs.exception.AppException;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import javax.crypto.*;
import javax.crypto.spec.*;
import java.security.*;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

/* Cung cấp «SepayLinkService» trong phạm vi SePay · dịch vụ. */
/** Personal SePay integration supporting multi-account reconciliation. All requests to SePay are GET requests. */
@Service
public class SepayLinkService {
    private final SepayConnectionRepository repository;
    private final DepositLogRepository deposits;
    private final UserRepository users;
    private final InvoicePaymentSnapshotRepository invoiceSnapshots;
    private final BankAccountRepository bankAccounts;
    private final org.springframework.context.ApplicationEventPublisher events;
    private final SepayBillingAccountBridge billingAccounts;
    private final String publicBase;
    private final byte[] key;
    private final RestClient client;

    /*
     * Khởi tạo «SepayLinkService» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «repository» (SepayConnectionRepository), «deposits» (DepositLogRepository), «users» (UserRepository), «invoiceSnapshots» (InvoicePaymentSnapshotRepository), «bankAccounts» (BankAccountRepository), «events» (org.springframework.context.ApplicationEventPublisher), «billingAccounts» (SepayBillingAccountBridge), «publicBase» (String @Value(…)), «secret» (String @Value(…)).
     * Thao tác chính đi qua «publicBase.replaceAll», «MessageDigest.getInstance», «factory.setConnectTimeout», «factory.setReadTimeout», «RestClient.builder».
     * Có nhánh phát sinh «IllegalStateException».
     */
    public SepayLinkService(SepayConnectionRepository repository, DepositLogRepository deposits,
            UserRepository users, InvoicePaymentSnapshotRepository invoiceSnapshots,
            BankAccountRepository bankAccounts,
            org.springframework.context.ApplicationEventPublisher events,
            SepayBillingAccountBridge billingAccounts,
            @Value("${app.public-base-url:}") String publicBase,
            @Value("${app.jwt.secret}") String secret) {
        this.repository=repository; this.deposits=deposits; this.users=users; this.invoiceSnapshots=invoiceSnapshots;
        this.bankAccounts=bankAccounts;
        this.events=events;
        this.billingAccounts=billingAccounts;
        this.publicBase=publicBase.replaceAll("/+$", "");
        try { key=MessageDigest.getInstance("SHA-256").digest(("sepay:"+secret).getBytes(StandardCharsets.UTF_8)); }
        catch(Exception e) { throw new IllegalStateException(e); }
        var factory=new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000); factory.setReadTimeout(15000);
        client=RestClient.builder().baseUrl("https://userapi.sepay.vn/v2").requestFactory(factory).build();
    }

    /*
     * Thao tác chính đi qua «java.net.URI.create», «uri.getScheme», «uri.getHost», «uri.getUserInfo», «uri.getQuery».
     * Trả về «String».
     * Có nhánh phát sinh «IllegalArgumentException».
     * Điểm gọi trong mã gồm «SepayLinkService.setup».
     */
    public String base() {
        try {
            var uri=java.net.URI.create(publicBase);
            if(!"https".equals(uri.getScheme()) || uri.getHost()==null || uri.getUserInfo()!=null
                    || uri.getQuery()!=null || uri.getFragment()!=null || !uri.getPath().isEmpty())
                throw new IllegalArgumentException();
            return uri.toString();
        } catch(IllegalArgumentException e) { throw fail("Cần cấu hình app.public-base-url là origin HTTPS công khai."); }
    }
    /*
     * Thao tác chính đi qua «HexFormat.of», «MessageDigest.getInstance», «value.getBytes».
     * Đầu vào gồm «value» (String).
     * Trả về «String».
     * Có nhánh phát sinh «IllegalStateException».
     * Điểm gọi trong mã gồm «SepayLinkService.credentials», «SepayLinkService.allAccountCredentials», «SepayLinkService.refreshBankDetails».
     */
    public static String hash(String value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); }
        catch(Exception e) { throw new IllegalStateException(e); }
    }
    /*
     * Thao tác chính đi qua «Cipher.getInstance», «cipher.init», «cipher.doFinal», «value.getBytes», «System.arraycopy».
     * Đầu vào gồm «value» (String), «encrypt» (boolean).
     * Trả về «String».
     * Điểm gọi trong mã gồm «SepayLinkService.accounts», «SepayLinkService.connectToken», «SepayLinkService.select».
     */
    private String crypt(String value, boolean encrypt) {
        try {
            var cipher=Cipher.getInstance("AES/GCM/NoPadding");
            if(encrypt) {
                byte[] iv=new byte[12]; new SecureRandom().nextBytes(iv);
                cipher.init(Cipher.ENCRYPT_MODE,new SecretKeySpec(key,"AES"),new GCMParameterSpec(128,iv));
                byte[] encrypted=cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
                byte[] data=new byte[12+encrypted.length];
                System.arraycopy(iv,0,data,0,12); System.arraycopy(encrypted,0,data,12,encrypted.length);
                return Base64.getEncoder().encodeToString(data);
            }
            byte[] data=Base64.getDecoder().decode(value);
            cipher.init(Cipher.DECRYPT_MODE,new SecretKeySpec(key,"AES"),new GCMParameterSpec(128,Arrays.copyOf(data,12)));
            return new String(cipher.doFinal(Arrays.copyOfRange(data,12,data.length)),StandardCharsets.UTF_8);
        } catch(Exception e) { throw fail("Không đọc được liên kết SePay. Vui lòng nhập lại API Token."); }
    }
    /*
     * Thao tác chính đi qua «token.strip», «fail».
     * Đầu vào gồm «token» (String).
     * Trả về «String».
     * Điểm gọi trong mã gồm «SepayLinkService.inspect», «SepayLinkService.connectToken», «SepayLinkService.select».
     */
    private String checkedToken(String token) {
        if(token==null || token.strip().length()<10 || token.strip().length()>2000 || token.strip().chars().anyMatch(Character::isWhitespace))
            throw fail("API Token SePay không hợp lệ.");
        return token.strip();
    }
    /*
     * Thao tác chính đi qua «client.get», «h.setBearerAuth», «data.path», «fail», «e.getStatusCode».
     * Đầu vào gồm «token» (String), «path» (String).
     * Trả về «JsonNode» với các giá trị trực tiếp như «data».
     * Điểm dừng trong thân hàm gồm «(data == null || !….equals(data.path(…).asString()) || data.path(…).isMissingNode()) → dừng bằng ngoại lệ», «(e.getStatusCode().value() == 401 || e.getStatusCode().value() == 403) → dừng bằng ngoại lệ», «(e.getStatusCode().value() == 429) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «SepayLinkService.fetchDetailedAccounts», «SepayLinkService.connectToken», «SepayLinkService.enrichSingleAccountIfNeeded».
     */
    private JsonNode get(String token, String path) {
        try {
            var data=client.get().uri(path).headers(h->h.setBearerAuth(token)).retrieve().body(JsonNode.class);
            if(data==null || !"success".equals(data.path("status").asString()) || data.path("data").isMissingNode())
                throw fail("SePay không trả dữ liệu hợp lệ.");
            return data;
        } catch(AppException e) { throw e; }
        catch(RestClientResponseException e) {
            if(e.getStatusCode().value()==401 || e.getStatusCode().value()==403)
                throw fail("API Token không hợp lệ, đã bị thu hồi hoặc không đúng môi trường Production.");
            if(e.getStatusCode().value()==429) throw fail("SePay đang giới hạn lượt gọi. Vui lòng thử lại sau.");
            throw fail("Không đọc được dữ liệu SePay. Vui lòng thử lại sau.");
        } catch(Exception e) { throw fail("Không kết nối được SePay. Vui lòng thử lại sau."); }
    }
    /*
     * Thao tác chính đi qua «c.getPersonalTokenCipher», «c.getPersonalAccountId», «c.getAccountNumber».
     * Đầu vào gồm «c» (SepayConnection).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «SepayLinkService.matches», «SepayLinkService.matchesAny», «SepayLinkService.availableForDeposits».
     */
    public static boolean linked(SepayConnection c) {
        return c!=null && c.getPersonalTokenCipher()!=null && c.getPersonalAccountId()!=null && c.getAccountNumber()!=null;
    }
    /*
     * Thao tác chính đi qua «linked», «account.equals», «c.getAccountNumber», «c.getBankBin», «bankBin.equals».
     * Đầu vào gồm «c» (SepayConnection), «bankBin» (String), «bankCode» (String), «account» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false».
     * Điểm dừng trong thân hàm gồm «(!linked(c) || account == null || !account.equals(c.getAccountNumber())) → trả về sớm», «(bankBin != null && c.getBankBin() != null) → trả về sớm».
     * Điểm gọi trong mã gồm «SepayLinkService.matchesAny».
     */
    public static boolean matches(SepayConnection c, String bankBin, String bankCode, String account) {
        if (!linked(c) || account == null || !account.equals(c.getAccountNumber())) return false;
        if(bankBin!=null && c.getBankBin()!=null)return bankBin.equals(c.getBankBin());
        return bankCode != null && bankCode.equalsIgnoreCase(c.getBankCode());
    }
    /*
     * Thao tác chính đi qua «linked», «account.isBlank», «matches», «sepayAccounts.isEmpty», «acc.isSepaySupported».
     * Đầu vào gồm «c» (SepayConnection), «sepayAccounts» (Collection<BankAccount>), «bankBin» (String), «bankCode» (String), «account» (String).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm dừng trong thân hàm gồm «(!linked(c) || account == null || account.isBlank()) → trả về sớm», «(matches(c, bankBin, bankCode, account)) → trả về sớm», «(sepayAccounts == null || sepayAccounts.isEmpty()) → trả về sớm».
     */
    public static boolean matchesAny(SepayConnection c, Collection<BankAccount> sepayAccounts,
                                     String bankBin, String bankCode, String account) {
        if (!linked(c) || account == null || account.isBlank()) return false;
        if (matches(c, bankBin, bankCode, account)) return true;
        if (sepayAccounts == null || sepayAccounts.isEmpty()) return false;
        for (BankAccount acc : sepayAccounts) {
            if (acc == null || !acc.isSepaySupported()) continue;
            if (!account.equals(acc.getAccountNumber())) continue;
            if (bankBin != null && acc.getBankBin() != null) {
                if (bankBin.equals(acc.getBankBin())) return true;
            } else if (bankCode != null && acc.getBankCode() != null && bankCode.equalsIgnoreCase(acc.getBankCode())) {
                return true;
            } else if (bankBin == null && bankCode == null) {
                return true;
            }
        }
        return false;
    }
    /*
     * Thao tác chính đi qua «linked», «c.getSyncError».
     * Đầu vào gồm «c» (SepayConnection).
     * Trả về «boolean».
     */
    public static boolean availableForDeposits(SepayConnection c) {
        return linked(c) && c.getSyncError()==null;
    }
    /*
     * Thao tác chính đi qua «repository.findById», «fail».
     * Đầu vào gồm «owner» (int).
     * Trả về «SepayConnection».
     * Điểm gọi trong mã gồm «SepayLinkService.accounts», «SepayLinkService.setup», «SepayLinkService.credentials».
     * H08952 · sepay_connections.
     */
    private SepayConnection connection(int owner) {
        return repository.findById(owner).filter(SepayLinkService::linked).orElseThrow(()->fail("Chưa liên kết SePay cá nhân."));
    }
    /*
     * Thao tác chính đi qua «repository.findById», «result.put», «linked», «c.getBankName», «c.getPersonalAccountId».
     * Đầu vào gồm «owner» (int).
     * Trả về «Map<String, Object>» với các giá trị trực tiếp như «result».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(!acc.isActive()) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «RoomDepositController.summary», «SepayDepositSyncService.sync», «SepayLinkService.connectToken».
     * H08953 · sepay_connections, bank_accounts.
     */
    @Transactional(readOnly=true)
    public Map<String,Object> summary(int owner) {
        var c=repository.findById(owner).orElse(null); var result=new LinkedHashMap<String,Object>();
        result.put("linked",linked(c));
        if(linked(c)) {
            result.put("bankName",c.getBankName());result.put("accountId",c.getPersonalAccountId());
            result.put("accountTail",c.getAccountNumber().substring(Math.max(0,c.getAccountNumber().length()-4)));
            result.put("lastSyncedAt",c.getLastSyncedAt()); result.put("syncError",c.getSyncError());
            result.put("lastWebhookAt",c.getLastWebhookAt());
            List<BankAccount> linkedBanks = bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull(owner);
            List<Map<String,Object>> supported = new ArrayList<>();
            for (BankAccount acc : linkedBanks) {
                if (!acc.isActive()) continue;
                var item = new LinkedHashMap<String,Object>();
                item.put("bankAccountId", acc.getId());
                item.put("sepayAccountId", acc.getSepayAccountId());
                item.put("bankCode", acc.getBankCode());
                item.put("bankName", acc.getBankName());
                item.put("accountHolder", acc.getAccountHolder());
                item.put("maskedAccountNumber", BankAccount.maskAccountNumber(acc.getAccountNumber()));
                item.put("lastSyncedAt", acc.getSepayLastSyncedAt());
                supported.add(item);
            }
            if (supported.isEmpty()) {
                var fallback = new LinkedHashMap<String,Object>();
                fallback.put("bankAccountId", null);
                fallback.put("sepayAccountId", c.getPersonalAccountId());
                fallback.put("bankCode", c.getBankCode());
                fallback.put("bankName", c.getBankName());
                fallback.put("accountHolder", c.getAccountHolder());
                fallback.put("maskedAccountNumber", BankAccount.maskAccountNumber(c.getAccountNumber()));
                fallback.put("lastSyncedAt", c.getLastSyncedAt());
                supported.add(fallback);
            }
            result.put("supportedAccountCount", supported.size());
            result.put("supportedAccounts", supported);
        } else {
            result.put("supportedAccountCount", 0);
            result.put("supportedAccounts", List.of());
        }
        return result;
    }
    /*
     * Thao tác chính đi qua «accounts», «checkedToken».
     * Đầu vào gồm «token» (String).
     * Trả về «Object».
     * Điểm gọi trong mã gồm «RoomDepositController.inspect».
     */
    public Object inspect(String token) { return accounts(checkedToken(token)); }
    /*
     * Thao tác chính đi qua «accounts», «crypt», «connection».
     * Đầu vào gồm «owner» (int).
     * Trả về «Object».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «RoomDepositController.accounts», «SepayLinkService.inspect», «SepayLinkService.accounts».
     */
    @Transactional(readOnly=true)
    public Object accounts(int owner) { return accounts(crypt(connection(owner).getPersonalTokenCipher(),false)); }
    /*
     * Thao tác chính đi qua «fetchDetailedAccounts», «result.add», «meta.sepayAccountId», «meta.bankName», «meta.accountNumber».
     * Đầu vào gồm «token» (String).
     * Trả về «Object» với các giá trị trực tiếp như «result».
     * Điểm gọi trong mã gồm «RoomDepositController.accounts», «SepayLinkService.inspect», «SepayLinkService.accounts».
     */
    private Object accounts(String token) {
        var result=new ArrayList<Map<String,Object>>();
        for(var meta : fetchDetailedAccounts(token)) {
            result.add(Map.of("id", meta.sepayAccountId(), "bank", meta.bankName(), "account", meta.accountNumber()));
        }
        return result;
    }
    /*
     * Thao tác chính đi qua «get», «response.path», «fail», «a.path», «binRaw.matches».
     * Đầu vào gồm «token» (String).
     * Trả về «List<SepayBillingAccountBridge.SepayBankAccountMetadata>» với các giá trị trực tiếp như «result».
     * Điểm dừng trong thân hàm gồm «(!response.path(…).isArray()) → dừng bằng ngoại lệ», «(!response.path(…).path(…).path(…).asBoolean()) → trả về sớm».
     * Điểm gọi trong mã gồm «SepayLinkService.accounts», «SepayLinkService.connectToken», «SepayLinkService.select».
     */
    private List<SepayBillingAccountBridge.SepayBankAccountMetadata> fetchDetailedAccounts(String token) {
        var result=new ArrayList<SepayBillingAccountBridge.SepayBankAccountMetadata>();
        for(int page=1;page<=100;page++) {
            var response=get(token,"/bank-accounts?active=1&per_page=100&page="+page);
            if(!response.path("data").isArray()) throw fail("Danh sách tài khoản SePay không hợp lệ.");
            for(var a:response.path("data")) {
                if(a.path("active").asInt()==1 && !a.path("va_only").asBoolean()) {
                    String id = a.path("id").asString("");
                    String number = a.path("account_number").asString("");
                    String bankCode = a.path("bank_code").asString("");
                    String bankName = a.path("bank_short_name").asString(bankCode);
                    String binRaw = a.path("bank_bin").asString("");
                    String bin = binRaw.matches("[0-9]{6}") ? binRaw : null;
                    String holder = a.path("account_holder_name").asString("").strip();
                    if (!id.isBlank() && number.matches("[0-9]{4,40}")) {
                        result.add(new SepayBillingAccountBridge.SepayBankAccountMetadata(
                                id, bin, bankCode, bankName, number,
                                holder.isBlank() ? null : holder.substring(0, Math.min(150, holder.length()))));
                    }
                }
            }
            if(!response.path("meta").path("pagination").path("has_more").asBoolean()) return result;
        }
        throw fail("Danh sách tài khoản quá lớn. Vui lòng kiểm tra tại SePay.");
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «fail», «repository.locked», «n.setOwnerId», «checkedToken».
     * Đầu vào gồm «owner» (int), «token» (String).
     * Trả về «Object» với các giá trị trực tiếp như «n».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(detailed.isEmpty()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomDepositController.connect».
     */
    /**
     * Connects or updates the landlord's SePay Personal API Token and synchronizes ALL active
     * non-VA bank accounts on SePay so each property can independently choose its unified payment account.
     */
    @Transactional
    public Object connectToken(int owner, String token) {
        users.findForRegistrationUpdate(owner).orElseThrow(()->fail("Không tìm thấy tài khoản chủ trọ."));
        var c=repository.locked(owner).orElseGet(()->{var n=new SepayConnection();n.setOwnerId(owner);return n;});
        String credential = checkedToken(token);
        List<SepayBillingAccountBridge.SepayBankAccountMetadata> detailed = fetchDetailedAccounts(credential);
        if (detailed.isEmpty()) {
            throw fail("Không tìm thấy tài khoản ngân hàng hoạt động nào trên SePay cá nhân.");
        }
        // Keep currently linked accountId if still active under this token; otherwise anchor to first active account.
        SepayBillingAccountBridge.SepayBankAccountMetadata anchor = detailed.stream()
                .filter(m -> Objects.equals(m.sepayAccountId(), c.getPersonalAccountId()))
                .findFirst()
                .orElse(detailed.get(0));
        // Verify read permission on transactions for the anchor account
        get(credential, "/transactions?bank_account_id=" + anchor.sepayAccountId() + "&transfer_type=in&per_page=1");
        // Verify we have bankBin & holder for anchor if list endpoint omitted them
        var fullAnchor = enrichSingleAccountIfNeeded(credential, anchor);
        boolean changed = !Objects.equals(c.getPersonalAccountId(), fullAnchor.sepayAccountId());
        c.setPersonalTokenCipher(crypt(credential, true));
        c.setPersonalAccountId(fullAnchor.sepayAccountId());
        c.setBankBin(fullAnchor.bankBin());
        c.setAccountHolder(fullAnchor.accountHolder());
        c.setAccountNumber(fullAnchor.accountNumber());
        c.setBankCode(fullAnchor.bankCode());
        c.setBankName(fullAnchor.bankName());
        if (c.getWebhookKeyCipher() == null) {
            c.setWebhookKeyCipher(crypt(UUID.randomUUID() + "" + UUID.randomUUID(), true));
        }
        if (changed || c.getPollFrom() == null) {
            c.setPollFrom(Instant.now().minusSeconds(300));
            c.setTransactionCursor(null);
        }
        c.setSyncError(null);
        c.setNextPollAt(Instant.now());
        repository.saveAndFlush(c);

        List<SepayBillingAccountBridge.SepayBankAccountMetadata> enrichedAll = new ArrayList<>();
        for (var m : detailed) {
            enrichedAll.add(m.sepayAccountId().equals(fullAnchor.sepayAccountId()) ? fullAnchor : m);
        }
        billingAccounts.synchronizeAll(owner, enrichedAll);
        events.publishEvent(new ViewingUpdates.Changed(owner, "payment.connection.updated", owner));
        return summary(owner);
    }

    /*
     * Thao tác chính đi qua «meta.bankBin», «meta.accountHolder», «get», «meta.sepayAccountId», «a.path».
     * Đầu vào gồm «token» (String), «meta» (SepayBillingAccountBridge.SepayBankAccountMetadata).
     * Trả về «SepayBillingAccountBridge.SepayBankAccountMetadata» với các giá trị trực tiếp như «meta».
     * Điểm dừng trong thân hàm gồm «(meta.bankBin() != null && meta.accountHolder() != null && !meta.accountHolder().isBlank()) → trả về sớm».
     * Điểm gọi trong mã gồm «SepayLinkService.connectToken».
     */
    private SepayBillingAccountBridge.SepayBankAccountMetadata enrichSingleAccountIfNeeded(
            String token, SepayBillingAccountBridge.SepayBankAccountMetadata meta) {
        if (meta.bankBin() != null && meta.accountHolder() != null && !meta.accountHolder().isBlank()) {
            return meta;
        }
        try {
            var a = get(token, "/bank-accounts/" + meta.sepayAccountId()).path("data");
            String bin = a.path("bank_bin").asString("").matches("[0-9]{6}") ? a.path("bank_bin").asString() : meta.bankBin();
            String holder = a.path("account_holder_name").asString("").strip();
            String resolvedHolder = !holder.isBlank() ? holder.substring(0, Math.min(150, holder.length())) : meta.accountHolder();
            return new SepayBillingAccountBridge.SepayBankAccountMetadata(
                    meta.sepayAccountId(), bin, meta.bankCode(), meta.bankName(), meta.accountNumber(), resolvedHolder);
        } catch (Exception ignored) {
            return meta;
        }
    }

    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «fail», «repository.locked», «n.setOwnerId», «token.isBlank».
     * Đầu vào gồm «owner» (int), «token» (String), «accountId» (String).
     * Trả về «Object» với các giá trị trực tiếp như «n».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(!Objects.equals(c.getPersonalAccountId(), accountId) && deposits.existsByOwnerIdAndStatusIn(owner, List.of(…))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomDepositController.select».
     * H08960 · users, sepay_connections, deposit_logs.
     */
    @Transactional
    public Object select(int owner, String token, String accountId) {
        // Lock the user too, so first-time linking cannot race with another link request.
        users.findForRegistrationUpdate(owner).orElseThrow(()->fail("Không tìm thấy tài khoản chủ trọ."));
        var c=repository.locked(owner).orElseGet(()->{var n=new SepayConnection();n.setOwnerId(owner);return n;});
        String credential=token==null || token.isBlank() ? (linked(c)?crypt(c.getPersonalTokenCipher(),false):checkedToken(token)) : checkedToken(token);
        try { UUID.fromString(accountId); } catch(Exception e) { throw fail("Chọn tài khoản ngân hàng hợp lệ."); }
        if(!Objects.equals(c.getPersonalAccountId(),accountId)&&deposits.existsByOwnerIdAndStatusIn(owner,List.of("WAITING_TRANSFER")))
            throw fail("Còn đơn cọc chuyển khoản chờ xử lý. Hãy xử lý trước khi đổi tài khoản.");
        if(linked(c) && !Objects.equals(c.getPersonalAccountId(),accountId) && invoiceSnapshots.hasOutstandingSepayInvoices(owner,c.getAccountNumber(),c.getBankBin(),c.getBankCode()))
            throw fail("Còn hóa đơn chưa thanh toán nhận tiền qua tài khoản SePay này. Hãy đối soát trước khi đổi tài khoản.");
        var a=get(credential,"/bank-accounts/"+accountId).path("data");
        String number=a.path("account_number").asString(""); String bank=a.path("bank_code").asString("");
        if(!accountId.equals(a.path("id").asString()) || a.path("active").asInt()!=1 || a.path("va_only").asBoolean()
                || !number.matches("[0-9]{4,40}") || !bank.matches("[A-Za-z0-9]{2,30}"))
            throw fail("Tài khoản không hoạt động hoặc chỉ hỗ trợ VA; hãy chọn tài khoản nhận chuyển khoản trực tiếp.");
        get(credential,"/transactions?bank_account_id="+accountId+"&transfer_type=in&per_page=1");
        boolean changed=!Objects.equals(c.getPersonalAccountId(),accountId);
        c.setPersonalTokenCipher(crypt(credential,true)); c.setPersonalAccountId(accountId);
        String resolvedBin = a.path("bank_bin").asString("").matches("[0-9]{6}") ? a.path("bank_bin").asString() : null;
        c.setBankBin(resolvedBin);
        String holder=a.path("account_holder_name").asString("").strip();
        String resolvedHolder = holder.isBlank()?null:holder.substring(0,Math.min(150,holder.length()));
        c.setAccountHolder(resolvedHolder);
        c.setAccountNumber(number); c.setBankCode(bank); c.setBankName(a.path("bank_short_name").asString(bank));
        if(c.getWebhookKeyCipher()==null) c.setWebhookKeyCipher(crypt(UUID.randomUUID()+""+UUID.randomUUID(),true));
        if(changed||c.getPollFrom()==null){c.setPollFrom(Instant.now().minusSeconds(300));c.setTransactionCursor(null);c.setLastSyncedAt(null);c.setLastWebhookAt(null);}
        c.setSyncError(null); c.setNextPollAt(Instant.now());
        repository.saveAndFlush(c);
        try {
            var allMeta = new ArrayList<SepayBillingAccountBridge.SepayBankAccountMetadata>();
            var fetched = fetchDetailedAccounts(credential);
            boolean containsSelected = false;
            for (var m : fetched) {
                if (accountId.equals(m.sepayAccountId())) {
                    allMeta.add(new SepayBillingAccountBridge.SepayBankAccountMetadata(
                            accountId, resolvedBin != null ? resolvedBin : m.bankBin(), bank, c.getBankName(), number,
                            resolvedHolder != null ? resolvedHolder : m.accountHolder()));
                    containsSelected = true;
                } else {
                    allMeta.add(m);
                }
            }
            if (!containsSelected) {
                allMeta.add(new SepayBillingAccountBridge.SepayBankAccountMetadata(
                        accountId, resolvedBin, bank, c.getBankName(), number, resolvedHolder));
            }
            billingAccounts.synchronizeAll(owner, allMeta);
        } catch (Exception ignored) {
            billingAccounts.synchronize(owner);
        }
        events.publishEvent(new ViewingUpdates.Changed(owner,"payment.connection.updated",owner));
        return summary(owner);
    }
    /*
     * Thao tác chính đi qua «connection», «base», «crypt», «c.getWebhookKeyCipher».
     * Đầu vào gồm «owner» (int).
     * Trả về «Object».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «RoomDepositController.setup».
     */
    @Transactional(readOnly=true)
    public Object setup(int owner) {
        var c=connection(owner);
        return Map.of("webhookUrl",base()+"/api/webhook/sepay/"+owner,"apiKey",crypt(c.getWebhookKeyCipher(),false));
    }
    /*
     * Thao tác chính đi qua «repository.findById», «c.getWebhookKeyCipher», «crypt», «MessageDigest.isEqual», «expected.getBytes».
     * Đầu vào gồm «owner» (int), «header» (String).
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(c.getWebhookKeyCipher() == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomDepositService.webhook».
     * H08962 · sepay_connections.
     */
    public void verify(int owner,String header) {
        var c=repository.findById(owner).filter(SepayLinkService::linked).orElseThrow(()->new AppException("Không xác thực được webhook.",HttpStatus.UNAUTHORIZED));
        if(c.getWebhookKeyCipher()==null)throw new AppException("Không xác thực được webhook.",HttpStatus.UNAUTHORIZED);
        String expected="Apikey "+crypt(c.getWebhookKeyCipher(),false);
        if(header==null || !MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8),header.getBytes(StandardCharsets.UTF_8)))
            throw new AppException("Không xác thực được webhook.",HttpStatus.UNAUTHORIZED);
    }
    // Internal snapshot, never serialized in an HTTP response or logged.
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «SyncCredentials». */
    public record SyncCredentials(int owner,String accountId,String token,String cursor,Instant from,String fingerprint,Long bankAccountId) {
        /*
         * Khởi tạo «SyncCredentials» và nhận cấu hình hoặc phụ thuộc qua tham số.
         * Đầu vào gồm «owner» (int), «accountId» (String), «token» (String), «cursor» (String), «from» (Instant), «fingerprint» (String).
         * Thao tác chính đi qua «this».
         */
        public SyncCredentials(int owner,String accountId,String token,String cursor,Instant from,String fingerprint) {
            this(owner, accountId, token, cursor, from, fingerprint, null);
        }
        /*
         * Chuẩn hóa hoặc chuyển đổi «toString» trong phạm vi «SyncCredentials».
         * Trả về «String».
         */
        @Override public String toString(){return "SePay credentials for owner "+owner;}
    }
    /*
     * Thao tác chính đi qua «connection», «users.findById», «user.getStatus», «user.getRole», «c.getNextPollAt».
     * Đầu vào gồm «owner» (int).
     * Trả về «SyncCredentials» với các giá trị trực tiếp như «null».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(c.getNextPollAt() != null && c.getNextPollAt().isAfter(Instant.now())) → trả về sớm».
     * Điểm gọi trong mã gồm «SepayDepositSyncService.sync».
     * H08965 · users.
     */
    @Transactional(readOnly=true)
    public SyncCredentials credentials(int owner) {
        var c=connection(owner);
        var user=users.findById(owner).orElseThrow();if(user.getStatus()!=org.hlrcs.entity.enums.UserStatus.ACTIVE||user.getRole()!=org.hlrcs.entity.enums.UserRole.ROOM_HOST)return null;
        if(c.getNextPollAt()!=null && c.getNextPollAt().isAfter(Instant.now())) return null;
        return new SyncCredentials(owner,c.getPersonalAccountId(),crypt(c.getPersonalTokenCipher(),false),c.getTransactionCursor(),c.getPollFrom(),hash(c.getPersonalTokenCipher()),null);
    }
    /*
     * Thao tác chính đi qua «repository.findById», «users.findById», «user.getStatus», «user.getRole», «c.getNextPollAt».
     * Đầu vào gồm «owner» (int).
     * Trả về «List<SyncCredentials>» với các giá trị trực tiếp như «result».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(c == null) → trả về sớm», «(c.getNextPollAt() != null && c.getNextPollAt().isAfter(Instant.now())) → trả về sớm», «(!acc.isSepaySupported()) → bỏ qua lượt này».
     * Điểm gọi trong mã gồm «SepayDepositSyncService.sync».
     * H08966 · sepay_connections, users, bank_accounts.
     */
    @Transactional(readOnly=true)
    public List<SyncCredentials> allAccountCredentials(int owner) {
        var c=repository.findById(owner).filter(SepayLinkService::linked).orElse(null);
        if(c==null) return List.of();
        var user=users.findById(owner).orElseThrow();
        if(user.getStatus()!=org.hlrcs.entity.enums.UserStatus.ACTIVE||user.getRole()!=org.hlrcs.entity.enums.UserRole.ROOM_HOST) return List.of();
        if(c.getNextPollAt()!=null && c.getNextPollAt().isAfter(Instant.now())) return List.of();
        String token = crypt(c.getPersonalTokenCipher(), false);
        String fp = hash(c.getPersonalTokenCipher());
        Instant defaultFrom = c.getPollFrom() != null ? c.getPollFrom() : Instant.now().minusSeconds(300);

        List<SyncCredentials> result = new ArrayList<>();
        Set<String> seenAccountIds = new HashSet<>();
        for (BankAccount acc : bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull(owner)) {
            if (!acc.isSepaySupported()) continue;
            // Poll active accounts AND any inactive account that still has outstanding unpaid invoices or pending transfer deposits
            if (!acc.isActive()) {
                boolean hasUnpaid = invoiceSnapshots.hasOutstandingSepayInvoices(owner, acc.getAccountNumber(), acc.getBankBin(), acc.getBankCode());
                boolean hasPendingDeposit = acc.getAccountNumber() != null
                        && deposits.existsByOwnerIdAndAccountNumberAndStatusIn(owner, acc.getAccountNumber(), List.of("WAITING_TRANSFER"));
                if (!hasUnpaid && !hasPendingDeposit) continue;
            }
            if (seenAccountIds.add(acc.getSepayAccountId())) {
                String cursor = acc.getSepayCursor();
                if (cursor == null && Objects.equals(acc.getSepayAccountId(), c.getPersonalAccountId())) {
                    cursor = c.getTransactionCursor();
                }
                Instant from = acc.getSepayPollFrom() != null ? acc.getSepayPollFrom() : defaultFrom;
                result.add(new SyncCredentials(owner, acc.getSepayAccountId(), token, cursor, from, fp, acc.getId()));
            }
        }
        if (c.getPersonalAccountId() != null && seenAccountIds.add(c.getPersonalAccountId())) {
            result.add(new SyncCredentials(owner, c.getPersonalAccountId(), token, c.getTransactionCursor(), defaultFrom, fp, null));
        }
        return result;
    }
    /*
     * Thao tác chính đi qua «repository.findById», «snapshot.owner», «existing.getBankBin», «existing.getAccountHolder», «get».
     * Đầu vào gồm «snapshot» (SyncCredentials).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(existing == null || existing.getBankBin() != null && existing.getAccountHolder() != null) → trả về sớm», «(!c.getAccountNumber().equals(data.path(…).asString()) || data.path(…).asInt() != 1) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «SepayDepositSyncService.sync».
     * H08967 · sepay_connections.
     */
    @Transactional
    public void refreshBankDetails(SyncCredentials snapshot) {
        var existing=repository.findById(snapshot.owner()).orElse(null);
        if(existing==null || existing.getBankBin()!=null && existing.getAccountHolder()!=null)return;
        var data=get(snapshot.token(),"/bank-accounts/"+snapshot.accountId()).path("data");
        var c=repository.locked(snapshot.owner()).orElseThrow();
        if(!Objects.equals(c.getPersonalAccountId(),snapshot.accountId()) || !hash(c.getPersonalTokenCipher()).equals(snapshot.fingerprint()))return;
        if(!c.getAccountNumber().equals(data.path("account_number").asString()) || data.path("active").asInt()!=1)
            throw fail("Tài khoản SePay đã thay đổi hoặc không còn hoạt động. Vui lòng liên kết lại.");
        String bin=data.path("bank_bin").asString("");
        if(bin.matches("[0-9]{6}"))c.setBankBin(bin);
        String holder=data.path("account_holder_name").asString("").strip();
        if(!holder.isBlank())c.setAccountHolder(holder.substring(0,Math.min(150,holder.length())));
    }
    /*
     * Thao tác chính đi qua «c.from», «Instant.now», «get», «c.token», «c.accountId».
     * Đầu vào gồm «c» (SyncCredentials), «page» · trang kết quả (int).
     * Trả về «JsonNode».
     * Điểm gọi trong mã gồm «SepayDepositSyncService.sync».
     */
    public JsonNode transactions(SyncCredentials c,int page) {
        Instant from = c.from() != null ? c.from() : Instant.now().minusSeconds(300);
        return get(c.token(),"/transactions?bank_account_id="+c.accountId()+"&transfer_type=in&transaction_date_sort=asc&per_page=100&page="+page
                +"&transaction_date_from="+java.net.URLEncoder.encode(java.time.LocalDateTime.ofInstant(from,java.time.ZoneId.of("Asia/Ho_Chi_Minh")).format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")),StandardCharsets.UTF_8)
                +(c.cursor()==null?"":"&since_id="+c.cursor()));
    }
    /*
     * Thao tác chính đi qua «repository.locked», «snapshot.owner», «linked», «hash», «c.getPersonalTokenCipher».
     * Đầu vào gồm «snapshot» (SyncCredentials), «cursor» (String).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(!linked(c) || !hash(c.getPersonalTokenCipher()).equals(snapshot.fingerprint())) → trả về sớm».
     * Điểm gọi trong mã gồm «SepayDepositSyncService.sync».
     * H08969 · sepay_connections, bank_accounts.
     */
    @Transactional
    public void syncAccountResult(SyncCredentials snapshot, String cursor) {
        var c = repository.locked(snapshot.owner()).orElseThrow();
        if (!linked(c) || !hash(c.getPersonalTokenCipher()).equals(snapshot.fingerprint())) return;
        Instant now = Instant.now();
        if (snapshot.bankAccountId() != null) {
            bankAccounts.findByIdAndLandlordId(snapshot.bankAccountId(), snapshot.owner()).ifPresent(acc -> {
                if (Objects.equals(acc.getSepayAccountId(), snapshot.accountId())) {
                    acc.setSepayCursor(cursor);
                    acc.setSepayLastSyncedAt(now);
                    acc.setUpdatedAt(now);
                    bankAccounts.save(acc);
                }
            });
        }
        if (Objects.equals(c.getPersonalAccountId(), snapshot.accountId())) {
            c.setTransactionCursor(cursor);
        }
    }
    /*
     * Thao tác chính đi qua «repository.locked», «linked», «hash», «c.getPersonalTokenCipher», «c.getLastSyncedAt».
     * Đầu vào gồm «owner» (int), «fingerprint» (String), «error» (String).
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(!linked(c) || !hash(c.getPersonalTokenCipher()).equals(fingerprint)) → trả về sớm».
     * Điểm gọi trong mã gồm «SepayDepositSyncService.sync».
     * H08970 · sepay_connections.
     */
    @Transactional
    public void finishOwnerSync(int owner, String fingerprint, String error) {
        var c = repository.locked(owner).orElseThrow();
        if (!linked(c) || !hash(c.getPersonalTokenCipher()).equals(fingerprint)) return;
        if (error == null) {
            boolean changed = c.getLastSyncedAt() == null || c.getSyncError() != null;
            c.setLastSyncedAt(Instant.now());
            c.setSyncError(null);
            c.setNextPollAt(Instant.now().plusSeconds(15));
            if (changed) events.publishEvent(new ViewingUpdates.Changed(owner, "payment.connection.updated", owner));
        } else {
            c.setSyncError(error);
            c.setNextPollAt(Instant.now().plusSeconds(60));
        }
    }
    /*
     * Thao tác chính đi qua «repository.locked», «snapshot.owner», «linked», «c.getPersonalAccountId», «snapshot.accountId».
     * Đầu vào gồm «snapshot» (SyncCredentials), «cursor» (String), «error» (String).
     * Thực thi trong transaction do Spring quản lý.
     * H08971 · sepay_connections.
     */
    @Transactional
    public void syncResult(SyncCredentials snapshot,String cursor,String error) {
        var c=repository.locked(snapshot.owner()).orElseThrow();
        if(!linked(c) || !Objects.equals(c.getPersonalAccountId(),snapshot.accountId()) || !hash(c.getPersonalTokenCipher()).equals(snapshot.fingerprint())
                || !Objects.equals(c.getTransactionCursor(),snapshot.cursor())) return;
        if(error==null) { boolean changed=c.getLastSyncedAt()==null||c.getSyncError()!=null; c.setTransactionCursor(cursor);c.setLastSyncedAt(Instant.now());c.setSyncError(null);c.setNextPollAt(Instant.now().plusSeconds(15)); if(changed)events.publishEvent(new ViewingUpdates.Changed(snapshot.owner(),"payment.connection.updated",snapshot.owner())); }
        else { c.setSyncError(error);c.setNextPollAt(Instant.now().plusSeconds(60)); }
    }
    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «repository.locked», «fail», «linked», «invoiceSnapshots.hasOutstandingSepayInvoices».
     * Đầu vào gồm «owner» (int).
     * Trả về «Object».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm dừng trong thân hàm gồm «(invoiceSnapshots.hasOutstandingSepayInvoices(owner, acc.getAccountNumber(), acc.getBankBin(), acc.getBankCode())) → dừng bằng ngoại lệ», «(deposits.existsByOwnerIdAndStatusIn(owner, List.of(…, …))) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «RoomDepositController.disconnect».
     * H08972 · users, sepay_connections, invoice_payment_snapshots.
     */
    @Transactional
    public Object disconnect(int owner) {
        users.findForRegistrationUpdate(owner).orElseThrow();
        var c=repository.locked(owner).orElseThrow(()->fail("Chưa liên kết SePay."));
        if(linked(c) && invoiceSnapshots.hasOutstandingSepayInvoices(owner,c.getAccountNumber(),c.getBankBin(),c.getBankCode()))
            throw fail("Còn hóa đơn chưa thanh toán nhận tiền qua SePay. Hãy đối soát trước khi ngắt liên kết.");
        List<BankAccount> linkedBanks = bankAccounts.findByLandlordIdAndSepayAccountIdIsNotNull(owner);
        for (BankAccount acc : linkedBanks) {
            if (invoiceSnapshots.hasOutstandingSepayInvoices(owner, acc.getAccountNumber(), acc.getBankBin(), acc.getBankCode())) {
                throw fail("Còn hóa đơn chưa thanh toán nhận tiền qua tài khoản SePay " + BankAccount.maskAccountNumber(acc.getAccountNumber()) + ". Hãy đối soát trước khi ngắt liên kết.");
            }
        }
        if(deposits.existsByOwnerIdAndStatusIn(owner,List.of("WAITING_TRANSFER","PENDING_CASH_CONFIRM")))
            throw fail("Còn đơn cọc chờ xử lý. Hãy xử lý trước khi ngắt liên kết.");
        Instant now = Instant.now();
        for (BankAccount acc : linkedBanks) {
            acc.setSepayAccountId(null);
            acc.setSepayCursor(null);
            acc.setUpdatedAt(now);
            bankAccounts.save(acc);
        }
        c.setPersonalTokenCipher(null);c.setPersonalAccountId(null);c.setWebhookKeyCipher(null);
        c.setTransactionCursor(null);c.setLastSyncedAt(null);c.setSyncError(null);
        events.publishEvent(new ViewingUpdates.Changed(owner,"payment.connection.updated",owner));
        return summary(owner);
    }
    /*
     * Xử lý «fail» trong phạm vi SePay · dịch vụ.
     * Đầu vào gồm «s» (String).
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «SepayLinkService.base», «SepayLinkService.crypt», «SepayLinkService.checkedToken».
     */
    private static AppException fail(String s) { return new AppException(s,HttpStatus.BAD_REQUEST); }
}
