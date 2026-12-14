package org.hlrcs.service;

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

/** Personal SePay integration. All requests to SePay are GET requests. */
@Service
public class SepayLinkService {
    private final SepayConnectionRepository repository;
    private final DepositLogRepository deposits;
    private final UserRepository users;
    private final InvoicePaymentSnapshotRepository invoiceSnapshots;
    private final org.springframework.context.ApplicationEventPublisher events;
    private final SepayBillingAccountBridge billingAccounts;
    private final String publicBase;
    private final byte[] key;
    private final RestClient client;

    public SepayLinkService(SepayConnectionRepository repository, DepositLogRepository deposits,
            UserRepository users, InvoicePaymentSnapshotRepository invoiceSnapshots, org.springframework.context.ApplicationEventPublisher events, SepayBillingAccountBridge billingAccounts, @Value("${app.public-base-url:}") String publicBase,
            @Value("${app.jwt.secret}") String secret) {
        this.repository=repository; this.deposits=deposits; this.users=users; this.invoiceSnapshots=invoiceSnapshots; this.events=events;
        this.billingAccounts=billingAccounts;
        this.publicBase=publicBase.replaceAll("/+$", "");
        try { key=MessageDigest.getInstance("SHA-256").digest(("sepay:"+secret).getBytes(StandardCharsets.UTF_8)); }
        catch(Exception e) { throw new IllegalStateException(e); }
        var factory=new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000); factory.setReadTimeout(15000);
        client=RestClient.builder().baseUrl("https://userapi.sepay.vn/v2").requestFactory(factory).build();
    }

    public String base() {
        try {
            var uri=java.net.URI.create(publicBase);
            if(!"https".equals(uri.getScheme()) || uri.getHost()==null || uri.getUserInfo()!=null
                    || uri.getQuery()!=null || uri.getFragment()!=null || !uri.getPath().isEmpty())
                throw new IllegalArgumentException();
            return uri.toString();
        } catch(IllegalArgumentException e) { throw fail("Cần cấu hình app.public-base-url là origin HTTPS công khai."); }
    }
    public static String hash(String value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); }
        catch(Exception e) { throw new IllegalStateException(e); }
    }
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
    private String checkedToken(String token) {
        if(token==null || token.strip().length()<10 || token.strip().length()>2000 || token.strip().chars().anyMatch(Character::isWhitespace))
            throw fail("API Token SePay không hợp lệ.");
        return token.strip();
    }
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
    public static boolean linked(SepayConnection c) {
        return c!=null && c.getPersonalTokenCipher()!=null && c.getPersonalAccountId()!=null && c.getAccountNumber()!=null;
    }
    public static boolean matches(SepayConnection c, String bankBin, String bankCode, String account) {
        if (!linked(c) || account == null || !account.equals(c.getAccountNumber())) return false;
        if(bankBin!=null && c.getBankBin()!=null)return bankBin.equals(c.getBankBin());
        return bankCode != null && bankCode.equalsIgnoreCase(c.getBankCode());
    }
    public static boolean availableForDeposits(SepayConnection c) {
        return linked(c) && c.getSyncError()==null;
    }
    private SepayConnection connection(int owner) {
        return repository.findById(owner).filter(SepayLinkService::linked).orElseThrow(()->fail("Chưa liên kết SePay cá nhân."));
    }
    @Transactional(readOnly=true)
    public Map<String,Object> summary(int owner) {
        var c=repository.findById(owner).orElse(null); var result=new LinkedHashMap<String,Object>();
        result.put("linked",linked(c));
        if(linked(c)) {
            result.put("bankName",c.getBankName());result.put("accountId",c.getPersonalAccountId());
            result.put("accountTail",c.getAccountNumber().substring(Math.max(0,c.getAccountNumber().length()-4)));
            result.put("lastSyncedAt",c.getLastSyncedAt()); result.put("syncError",c.getSyncError());
            result.put("lastWebhookAt",c.getLastWebhookAt());
        }
        return result;
    }
    public Object inspect(String token) { return accounts(checkedToken(token)); }
    @Transactional(readOnly=true)
    public Object accounts(int owner) { return accounts(crypt(connection(owner).getPersonalTokenCipher(),false)); }
    private Object accounts(String token) {
        var result=new ArrayList<Map<String,Object>>();
        for(int page=1;page<=100;page++) {
            var response=get(token,"/bank-accounts?active=1&per_page=100&page="+page);
            if(!response.path("data").isArray()) throw fail("Danh sách tài khoản SePay không hợp lệ.");
            for(var a:response.path("data")) if(a.path("active").asInt()==1 && !a.path("va_only").asBoolean())
                result.add(Map.of("id",a.path("id").asString(),"bank",a.path("bank_short_name").asString(),"account",a.path("account_number").asString()));
            if(!response.path("meta").path("pagination").path("has_more").asBoolean()) return result;
        }
        throw fail("Danh sách tài khoản quá lớn. Vui lòng kiểm tra tại SePay.");
    }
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
        c.setBankBin(a.path("bank_bin").asString("").matches("[0-9]{6}") ? a.path("bank_bin").asString() : null);
        String holder=a.path("account_holder_name").asString("").strip();
        c.setAccountHolder(holder.isBlank()?null:holder.substring(0,Math.min(150,holder.length())));
        c.setAccountNumber(number); c.setBankCode(bank); c.setBankName(a.path("bank_short_name").asString(bank));
        if(c.getWebhookKeyCipher()==null) c.setWebhookKeyCipher(crypt(UUID.randomUUID()+""+UUID.randomUUID(),true));
        if(changed||c.getPollFrom()==null){c.setPollFrom(Instant.now().minusSeconds(300));c.setTransactionCursor(null);c.setLastSyncedAt(null);c.setLastWebhookAt(null);}
        c.setSyncError(null); c.setNextPollAt(Instant.now());
        repository.saveAndFlush(c);
        billingAccounts.synchronize(owner);
        events.publishEvent(new ViewingUpdates.Changed(owner,"payment.connection.updated",owner));
        return summary(owner);
    }
    @Transactional(readOnly=true)
    public Object setup(int owner) {
        var c=connection(owner);
        return Map.of("webhookUrl",base()+"/api/webhook/sepay/"+owner,"apiKey",crypt(c.getWebhookKeyCipher(),false));
    }
    public void verify(int owner,String header) {
        var c=repository.findById(owner).filter(SepayLinkService::linked).orElseThrow(()->new AppException("Không xác thực được webhook.",HttpStatus.UNAUTHORIZED));
        if(c.getWebhookKeyCipher()==null)throw new AppException("Không xác thực được webhook.",HttpStatus.UNAUTHORIZED);
        String expected="Apikey "+crypt(c.getWebhookKeyCipher(),false);
        if(header==null || !MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8),header.getBytes(StandardCharsets.UTF_8)))
            throw new AppException("Không xác thực được webhook.",HttpStatus.UNAUTHORIZED);
    }
    // Internal snapshot, never serialized in an HTTP response or logged.
    public record SyncCredentials(int owner,String accountId,String token,String cursor,Instant from,String fingerprint) { @Override public String toString(){return "SePay credentials for owner "+owner;} }
    @Transactional(readOnly=true)
    public SyncCredentials credentials(int owner) {
        var c=connection(owner);
        var user=users.findById(owner).orElseThrow();if(user.getStatus()!=org.hlrcs.entity.enums.UserStatus.ACTIVE||user.getRole()!=org.hlrcs.entity.enums.UserRole.ROOM_HOST)return null;
        if(c.getNextPollAt()!=null && c.getNextPollAt().isAfter(Instant.now())) return null;
        return new SyncCredentials(owner,c.getPersonalAccountId(),crypt(c.getPersonalTokenCipher(),false),c.getTransactionCursor(),c.getPollFrom(),hash(c.getPersonalTokenCipher()));
    }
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
    public JsonNode transactions(SyncCredentials c,int page) {
        return get(c.token(),"/transactions?bank_account_id="+c.accountId()+"&transfer_type=in&transaction_date_sort=asc&per_page=100&page="+page
                +"&transaction_date_from="+java.net.URLEncoder.encode(java.time.LocalDateTime.ofInstant(c.from(),java.time.ZoneId.of("Asia/Ho_Chi_Minh")).format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")),StandardCharsets.UTF_8)
                +(c.cursor()==null?"":"&since_id="+c.cursor()));
    }
    @Transactional
    public void syncResult(SyncCredentials snapshot,String cursor,String error) {
        var c=repository.locked(snapshot.owner()).orElseThrow();
        if(!linked(c) || !Objects.equals(c.getPersonalAccountId(),snapshot.accountId()) || !hash(c.getPersonalTokenCipher()).equals(snapshot.fingerprint())
                || !Objects.equals(c.getTransactionCursor(),snapshot.cursor())) return;
        if(error==null) { boolean changed=c.getLastSyncedAt()==null||c.getSyncError()!=null; c.setTransactionCursor(cursor);c.setLastSyncedAt(Instant.now());c.setSyncError(null);c.setNextPollAt(Instant.now().plusSeconds(15)); if(changed)events.publishEvent(new ViewingUpdates.Changed(snapshot.owner(),"payment.connection.updated",snapshot.owner())); }
        else { c.setSyncError(error);c.setNextPollAt(Instant.now().plusSeconds(60)); }
    }
    @Transactional
    public Object disconnect(int owner) {
        users.findForRegistrationUpdate(owner).orElseThrow();
        var c=repository.locked(owner).orElseThrow(()->fail("Chưa liên kết SePay."));
        if(linked(c) && invoiceSnapshots.hasOutstandingSepayInvoices(owner,c.getAccountNumber(),c.getBankBin(),c.getBankCode()))
            throw fail("Còn hóa đơn chưa thanh toán nhận tiền qua SePay. Hãy đối soát trước khi ngắt liên kết.");
        if(deposits.existsByOwnerIdAndStatusIn(owner,List.of("WAITING_TRANSFER","PENDING_CASH_CONFIRM")))
            throw fail("Còn đơn cọc chờ xử lý. Hãy xử lý trước khi ngắt liên kết.");
        c.setPersonalTokenCipher(null);c.setPersonalAccountId(null);c.setWebhookKeyCipher(null);
        c.setTransactionCursor(null);c.setLastSyncedAt(null);c.setSyncError(null);
        events.publishEvent(new ViewingUpdates.Changed(owner,"payment.connection.updated",owner));
        return summary(owner);
    }
    private static AppException fail(String s) { return new AppException(s,HttpStatus.BAD_REQUEST); }
}
