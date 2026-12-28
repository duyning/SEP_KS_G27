/*
 * Module Tài khoản và phân quyền · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho điện thoại · OTP.
 * Phụ thuộc nội bộ gồm «AppException.java», «PhoneOtpProvider.java».
 * Điểm đọc đầu tiên gồm «TwilioPhoneOtpProvider», «post», «send», «check», «sendMessage».
 * TwilioPhoneOtpProvider.java · F01878 · docs/modules/M06.md.
 */
package org.hlrcs.service.impl;

import org.hlrcs.service.PhoneOtpProvider;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;

/* Cung cấp «TwilioPhoneOtpProvider» trong phạm vi điện thoại · OTP. */
@Component
@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(name="app.phone-otp.provider",havingValue="twilio")
public class TwilioPhoneOtpProvider implements PhoneOtpProvider {
    private final String account, token, service, messagingService;
    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    /*
     * Khởi tạo «TwilioPhoneOtpProvider» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «account» (String @Value(…)), «token» (String @Value(…)), «service» (String @Value(…)), «messagingService» (String @Value(…)), «json» (ObjectMapper).
     */
    public TwilioPhoneOtpProvider(@Value("${app.phone-otp.twilio.account-sid:}") String account,
            @Value("${app.phone-otp.twilio.auth-token:}") String token,
            @Value("${app.phone-otp.twilio.service-sid:}") String service,
            @Value("${app.phone-otp.twilio.messaging-service-sid:}") String messagingService, ObjectMapper json) {
        this.account=account; this.token=token; this.service=service; this.messagingService=messagingService; this.json=json;
    }
    /*
     * Thao tác chính đi qua «account.matches», «token.isBlank», «service.matches», «post», «URI.create».
     * Đầu vào gồm «resource» (String), «body» · nội dung gửi (String), «checking» (boolean).
     * Trả về «tools.jackson.databind.JsonNode».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!account.matches(…) || token.isBlank() || !service.matches(…)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TwilioPhoneOtpProvider.post», «TwilioPhoneOtpProvider.send», «TwilioPhoneOtpProvider.check».
     */
    private tools.jackson.databind.JsonNode post(String resource, String body, boolean checking) {
        if (!account.matches("AC[0-9a-fA-F]{32}") || token.isBlank() || !service.matches("VA[0-9a-fA-F]{32}"))
            throw new AppException("Dịch vụ SMS chưa được cấu hình. Vui lòng liên hệ quản trị viên để xác minh số điện thoại.", HttpStatus.SERVICE_UNAVAILABLE);
        return post(URI.create("https://verify.twilio.com/v2/Services/"+service+"/"+resource),body,checking);
    }

    /*
     * Thao tác chính đi qua «HttpRequest.newBuilder», «Duration.ofSeconds», «Base64.getEncoder», «HttpRequest.BodyPublishers.ofString», «http.send».
     * Đầu vào gồm «endpoint» (URI), «body» · nội dung gửi (String), «checking» (boolean).
     * Trả về «tools.jackson.databind.JsonNode».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(checking && response.statusCode() == 404) → trả về sớm», «(response.statusCode() == 429) → dừng bằng ngoại lệ», «(response.statusCode() < 200 || response.statusCode() >= 300) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «TwilioPhoneOtpProvider.post», «TwilioPhoneOtpProvider.send», «TwilioPhoneOtpProvider.check».
     */
    private tools.jackson.databind.JsonNode post(URI endpoint, String body, boolean checking) {
        try {
            var request=HttpRequest.newBuilder(endpoint)
                .timeout(Duration.ofSeconds(12)).header("Authorization", "Basic "+Base64.getEncoder().encodeToString((account+":"+token).getBytes(StandardCharsets.UTF_8)))
                .header("Content-Type","application/x-www-form-urlencoded").POST(HttpRequest.BodyPublishers.ofString(body)).build();
            var response=http.send(request,HttpResponse.BodyHandlers.ofString());
            if (checking && response.statusCode()==404) return json.readTree("{\"status\":\"expired\"}");
            if (response.statusCode()==429) throw new AppException("Bạn đã yêu cầu OTP quá nhiều lần. Vui lòng thử lại sau.",HttpStatus.TOO_MANY_REQUESTS);
            if (response.statusCode()<200 || response.statusCode()>=300)
                throw new AppException("Dịch vụ SMS chưa xử lý được yêu cầu. Vui lòng thử lại sau hoặc liên hệ quản trị viên.",HttpStatus.BAD_GATEWAY);
            return json.readTree(response.body());
        } catch (AppException ex) { throw ex; }
        catch (InterruptedException ex) {Thread.currentThread().interrupt();throw new AppException("Yêu cầu SMS bị gián đoạn. Vui lòng thử lại.",HttpStatus.SERVICE_UNAVAILABLE);}
        catch (Exception ex) {throw new AppException("Không thể kết nối dịch vụ SMS. Vui lòng thử lại sau.",HttpStatus.SERVICE_UNAVAILABLE);}
    }
    /*
     * Thao tác chính đi qua «post», «URLEncoder.encode», «result.path», «sid.matches».
     * Đầu vào gồm «phone» · điện thoại (String).
     * Trả về «SentOtp».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!….equals(result.path(…).asString()) || !sid.matches(…)) → dừng bằng ngoại lệ».
     */
    @Override public SentOtp send(String phone) {
        var result=post("Verifications","To="+URLEncoder.encode(phone,StandardCharsets.UTF_8)+"&Channel=sms",false);
        String sid=result.path("sid").asString("");
        if (!"pending".equals(result.path("status").asString()) || !sid.matches("VE[0-9a-fA-F]{32}"))
            throw new AppException("Dịch vụ SMS chưa xác nhận yêu cầu gửi mã. Vui lòng thử lại.",HttpStatus.BAD_GATEWAY);
        return new SentOtp(sid,null);
    }
    /*
     * Thao tác chính đi qua «post», «URLEncoder.encode», «result.path», «sid.equals».
     * Đầu vào gồm «sid» (String), «code» · mã (String).
     * Trả về «boolean».
     */
    @Override public boolean check(String sid, String code) {
        var result=post("VerificationCheck","VerificationSid="+URLEncoder.encode(sid,StandardCharsets.UTF_8)+"&Code="+URLEncoder.encode(code,StandardCharsets.UTF_8),true);
        return "approved".equals(result.path("status").asString()) && sid.equals(result.path("sid").asString());
    }

    /*
     * Thao tác chính đi qua «account.matches», «token.isBlank», «messagingService.matches», «URI.create», «post».
     * Đầu vào gồm «phone» · điện thoại (String), «content» (String).
     * Trả về «String» với các giá trị trực tiếp như «sid».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!account.matches(…) || token.isBlank() || !messagingService.matches(…)) → dừng bằng ngoại lệ», «(!sid.matches(…) || !java.util.Set.of(…, …, …, …, …).contains(result.path(…).asString(…))) → dừng bằng ngoại lệ».
     */
    @Override public String sendMessage(String phone, String content) {
        if (!account.matches("AC[0-9a-fA-F]{32}") || token.isBlank() || !messagingService.matches("MG[0-9a-fA-F]{32}")) {
            throw new AppException("Dịch vụ gửi SMS hợp đồng chưa được cấu hình.", HttpStatus.SERVICE_UNAVAILABLE);
        }
        var uri=URI.create("https://api.twilio.com/2010-04-01/Accounts/"+account+"/Messages.json");
        var result=post(uri,"To="+URLEncoder.encode(phone,StandardCharsets.UTF_8)
                +"&MessagingServiceSid="+messagingService+"&Body="+URLEncoder.encode(content,StandardCharsets.UTF_8),false);
        String sid=result.path("sid").asString("");
        if (!sid.matches("SM[0-9a-fA-F]{32}") || !java.util.Set.of("accepted","queued","sending","sent","delivered")
                .contains(result.path("status").asString(""))) {
            throw new AppException("Dịch vụ SMS chưa xác nhận gửi tin.", HttpStatus.BAD_GATEWAY);
        }
        return sid;
    }
}
