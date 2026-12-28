/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của điện thoại · xác minh qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «PhoneOtpProvider.java».
 * Điểm đọc đầu tiên gồm «PhoneVerificationTests», «call», «prepare», «clean», «send», «check», «save».
 * PhoneVerificationTests.java · F01923 · docs/modules/M04.md. Bảng liên quan gồm users, phone_verifications.
 */
package org.hlrcs;

import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.service.PhoneOtpProvider;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import tools.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.*;
import java.time.Instant;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của điện thoại · xác minh. */
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@TestPropertySource("classpath:application-test.properties")
class PhoneVerificationTests {
 @Autowired Environment env;
 @Autowired ObjectMapper json;
 @Autowired UserRepository users;
 @Autowired PhoneVerificationRepository challenges;
 @Autowired PasswordEncoder encoder;
 @MockitoBean PhoneOtpProvider provider;
 private final HttpClient http=HttpClient.newHttpClient();
 String token;User user;
 final String phone="0934567812",sid="VE"+"1".repeat(32);
 /*
  * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «env.getProperty», «b.header», «HttpRequest.BodyPublishers.noBody».
  * Đầu vào gồm «method» (String), «path» (String), «data» (Object), «bearer» (String).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «PhoneVerificationTests.prepare», «PhoneVerificationTests.send», «PhoneVerificationTests.check».
  */
 HttpResponse<String> call(String method,String path,Object data,String bearer)throws Exception{
  var b=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+env.getProperty("local.server.port")+"/api/auth"+path));
  if(bearer!=null)b.header("Authorization","Bearer "+bearer);
  b.header("Content-Type","application/json").method(method,data==null?HttpRequest.BodyPublishers.noBody():HttpRequest.BodyPublishers.ofString(json.writeValueAsString(data)));
  return http.send(b.build(),HttpResponse.BodyHandlers.ofString());
 }
 /* Thao tác chính đi qua «users.save», «User.builder», «UUID.randomUUID», «encoder.encode», «call». H09852 · users. */
 @BeforeEach void prepare()throws Exception{
  user=users.save(User.builder().email(UUID.randomUUID()+"@example.com").fullName("Google OTP test").passwordHash(encoder.encode("Test123456")).role(UserRole.USER).status(UserStatus.ACTIVE).authProvider("GOOGLE").googleSubject(UUID.randomUUID().toString()).build());
  var login=call("POST","/login",Map.of("email",user.getEmail(),"password","Test123456"),null);
  assertEquals(200,login.statusCode(),login.body());token=json.readTree(login.body()).path("data").path("accessToken").asString();
  when(provider.send(anyString())).thenReturn(new PhoneOtpProvider.SentOtp(sid,null));when(provider.check(sid,"123456")).thenReturn(true);
 }
 /* Thao tác chính đi qua «challenges.deleteById», «user.getUserId», «users.deleteById». H09853 · phone_verifications, users. */
 @AfterEach void clean(){challenges.deleteById(user.getUserId());users.deleteById(user.getUserId());}
 /*
  * Thao tác chính đi qua «call».
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «PhoneVerificationTests.hostRegistrationPopupConfirmsOnlyItsVerifiedPhoneWithoutOverwritingProfile», «PhoneVerificationTests.localAccountCanVerifyItsExistingUnverifiedPhoneInTheSamePopup», «PhoneVerificationTests.otpGatesProfileAndSuccessfulProofIsConsumed».
  */
 HttpResponse<String> send()throws Exception{return call("POST","/profile/phone/send-otp",Map.of("phoneNumber",phone),token);}
 /*
  * Thao tác chính đi qua «call».
  * Đầu vào gồm «code» · mã (String).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «PhoneVerificationTests.hostRegistrationPopupConfirmsOnlyItsVerifiedPhoneWithoutOverwritingProfile», «PhoneVerificationTests.localAccountCanVerifyItsExistingUnverifiedPhoneInTheSamePopup», «PhoneVerificationTests.otpGatesProfileAndSuccessfulProofIsConsumed».
  */
 HttpResponse<String> check(String code)throws Exception{return call("POST","/profile/phone/verify-otp",Map.of("phoneNumber",phone,"code",code),token);}
 /*
  * Thao tác chính đi qua «call».
  * Đầu vào gồm «value» (String).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «PhoneVerificationTests.otpGatesProfileAndSuccessfulProofIsConsumed», «PhoneVerificationTests.limitsAndExpiryPersistAcrossRequests», «PhoneVerificationTests.providerFailureDoesNotPretendToSendOrChangeProfile».
  */
 HttpResponse<String> save(String value)throws Exception{return call("PUT","/profile",Map.of("fullName","Updated","phoneNumber",value),token);}
 /* Thao tác chính đi qua «assertEquals», «call», «send», «check», «response.statusCode». H09857 · users. T01004 đối chiếu qua assertEquals, check, assertNotNull. */
 @Test void hostRegistrationPopupConfirmsOnlyItsVerifiedPhoneWithoutOverwritingProfile()throws Exception{
  assertEquals(400,call("POST","/profile/phone/confirm",Map.of("phoneNumber",phone),token).statusCode());
  assertEquals(200,send().statusCode());assertEquals(200,check("123456").statusCode());
  assertEquals(400,call("POST","/profile/phone/confirm",Map.of("phoneNumber","0934567813"),token).statusCode());
  var response=call("POST","/profile/phone/confirm",Map.of("phoneNumber",phone),token);assertEquals(200,response.statusCode(),response.body());
  var saved=users.findById(user.getUserId()).orElseThrow();assertEquals(phone,saved.getPhoneNumber());assertNotNull(saved.getPhoneVerifiedAt());
  assertEquals("Google OTP test",saved.getFullName());
  assertEquals(400,call("POST","/profile/phone/confirm",Map.of("phoneNumber",phone),token).statusCode());
 }
 /* Thao tác chính đi qua «user.setAuthProvider», «user.setGoogleSubject», «user.setPhoneNumber», «users.save», «assertEquals». H09858 · users. T01005 đối chiếu qua assertEquals, check, assertNotNull. */
 @Test void localAccountCanVerifyItsExistingUnverifiedPhoneInTheSamePopup()throws Exception{
  user.setAuthProvider("LOCAL");user.setGoogleSubject(null);user.setPhoneNumber(phone);users.save(user);
  assertEquals(200,send().statusCode());assertEquals(200,check("123456").statusCode());
  assertEquals(200,call("POST","/profile/phone/confirm",Map.of("phoneNumber",phone),token).statusCode());
  assertNotNull(users.findById(user.getUserId()).orElseThrow().getPhoneVerifiedAt());
  assertEquals(400,send().statusCode());
 }
 /* Thao tác chính đi qua «assertEquals», «save», «assertNull», «users.findById», «user.getUserId». H09859 · users, phone_verifications. T01006 đối chiếu qua assertEquals, assertNull, verify. */
 @Test void otpGatesProfileAndSuccessfulProofIsConsumed()throws Exception{
  assertEquals(400,save(phone).statusCode());assertNull(users.findById(user.getUserId()).orElseThrow().getPhoneNumber());
  assertEquals(200,send().statusCode());verify(provider).send("+84934567812");
  assertEquals(400,check("000000").statusCode());assertEquals(1,challenges.findById(user.getUserId()).orElseThrow().getAttempts());
  assertEquals(200,check("123456").statusCode());assertNull(users.findById(user.getUserId()).orElseThrow().getPhoneNumber());
  assertEquals(200,save("+84934567812").statusCode());
  var saved=users.findById(user.getUserId()).orElseThrow();assertEquals(phone,saved.getPhoneNumber());assertNotNull(saved.getPhoneVerifiedAt());
  assertNull(challenges.findById(user.getUserId()).orElseThrow().getVerifiedAt());
  assertEquals(200,save(phone).statusCode());assertEquals(400,save("0934567813").statusCode());
 }
 /* Thao tác chính đi qua «assertEquals», «send», «check», «verify», «times». H09860 · phone_verifications. T01007 đối chiếu qua assertEquals, check, verify. */
 @Test void limitsAndExpiryPersistAcrossRequests()throws Exception{
  assertEquals(200,send().statusCode());assertEquals(429,send().statusCode());
  for(int i=0;i<5;i++)assertEquals(400,check("000000").statusCode());
  assertEquals(400,check("123456").statusCode());verify(provider,times(5)).check(sid,"000000");verify(provider,never()).check(sid,"123456");
  var c=challenges.findById(user.getUserId()).orElseThrow();c.setAttempts(0);c.setExpiresAt(Instant.now().minusSeconds(1));challenges.save(c);
  assertEquals(400,check("123456").statusCode());assertEquals(400,save(phone).statusCode());
 }
 /* Thao tác chính đi qua «assertEquals», «call», «send», «json.readTree», «verify». T01008 đối chiếu qua assertEquals, verify. */
 @Test void anonymousCrossAccountAndDifferentPhoneCannotApprove()throws Exception{
  assertEquals(401,call("POST","/profile/phone/send-otp",Map.of("phoneNumber",phone),null).statusCode());
  assertEquals(200,send().statusCode());
  assertEquals(400,call("POST","/profile/phone/verify-otp",Map.of("phoneNumber","0934567813","code","123456"),token).statusCode());
  String other=json.readTree(call("POST","/login",Map.of("email","user@hlrcs.com","password","123456"),null).body()).path("data").path("accessToken").asString();
  assertEquals(400,call("POST","/profile/phone/verify-otp",Map.of("phoneNumber",phone,"code","123456"),other).statusCode());
  verify(provider,never()).check(anyString(),anyString());
 }
 /* Thao tác chính đi qua «when», «provider.send», «anyString», «assertEquals», «send». H09862 · phone_verifications. T01009 đối chiếu qua assertEquals, assertFalse. Thiết lập phụ thuộc qua when. */
 @Test void providerFailureDoesNotPretendToSendOrChangeProfile()throws Exception{
  when(provider.send(anyString())).thenThrow(new org.hlrcs.exception.AppException("SMS chưa cấu hình",org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE));
  assertEquals(503,send().statusCode());assertFalse(challenges.existsById(user.getUserId()));assertEquals(400,save(phone).statusCode());
 }
 /* Thao tác chính đi qua «when», «provider.send», «anyString», «encoder.encode», «assertEquals». H09863 · phone_verifications, users. T01010 đối chiếu qua assertEquals, assertNotNull, assertNotEquals. Thiết lập phụ thuộc qua when. */
 @Test void esmsHashRejectsWrongAndOldCodesAndIsConsumedOnlyAfterApproval()throws Exception{
  when(provider.send(anyString())).thenReturn(new PhoneOtpProvider.SentOtp("esms-first",encoder.encode("123456")));
  assertEquals(200,send().statusCode());
  var first=challenges.findById(user.getUserId()).orElseThrow();assertNotNull(first.getOtpHash());assertNotEquals("123456",first.getOtpHash());
  assertEquals(400,check("000000").statusCode());assertEquals(400,save(phone).statusCode());
  first=challenges.findById(user.getUserId()).orElseThrow();first.setSentAt(Instant.now().minusSeconds(61));challenges.save(first);
  when(provider.send(anyString())).thenReturn(new PhoneOtpProvider.SentOtp("esms-second",encoder.encode("654321")));
  assertEquals(200,send().statusCode());assertEquals(400,check("123456").statusCode());assertEquals(200,check("654321").statusCode());
  verify(provider,never()).check(anyString(),anyString());assertNull(challenges.findById(user.getUserId()).orElseThrow().getOtpHash());
  assertEquals(200,save(phone).statusCode());assertNotNull(users.findById(user.getUserId()).orElseThrow().getPhoneVerifiedAt());
 }
}
