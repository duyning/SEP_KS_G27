/*
 * Module Gói chủ trọ và quản trị · Kiểm thử.
 * Bao phủ các hành vi của quản trị qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «ModerationLogRepository.java», «PropertyRegistrationRepository.java», «UserRepository.java», «JwtTokenProvider.java», «EsmsSmsClient.java».
 * Điểm đọc đầu tiên gồm «AdminOverviewTests», «fixtures», «account», «get», «adminReadEndpointsRejectGuestsOtherRolesAndInactiveAccounts», «overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails», «accountsSearchRoleAndPaginationReturnOnlySafeDtoFields».
 * AdminOverviewTests.java · F01885 · docs/modules/M07.md. Bảng liên quan gồm users, property_registrations, moderation_logs, properties.
 */
package org.hlrcs;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.security.JwtTokenProvider;
import org.hlrcs.service.EsmsSmsClient;
import tools.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/* Kiểm thử các trường hợp của quản trị. */
@SpringBootTest(webEnvironment=SpringBootTest.WebEnvironment.RANDOM_PORT, properties={
 "app.registration.mail-from=nesthub@test.local",
 "app.staff-invitation.sms-template=NestHub: TK {username}. MK tam {password}. Doi mat khau lan dau."
}) @ActiveProfiles("test")
class AdminOverviewTests {
 @Autowired Environment environment;
 @Autowired UserRepository users;
 @Autowired PropertyRegistrationRepository registrations;
 @Autowired PropertyRepository properties;
 @Autowired ModerationLogRepository logs;
 @Autowired JwtTokenProvider tokens;
 @Autowired ObjectMapper json;
 @Autowired PasswordEncoder passwords;
 @MockitoBean JavaMailSender mail;
 @MockitoBean EsmsSmsClient sms;
 private final HttpClient client=HttpClient.newHttpClient();
 private User admin,staff,host,member;
 private String prefix;
 /* Thao tác chính đi qua «UUID.randomUUID», «account». */
 @BeforeEach void fixtures(){prefix="admin-read-"+UUID.randomUUID();admin=account(UserRole.ADMIN);staff=account(UserRole.STAFF);host=account(UserRole.ROOM_HOST);member=account(UserRole.USER);}
 /*
  * Thao tác chính đi qua «users.saveAndFlush», «User.builder», «UUID.randomUUID».
  * Đầu vào gồm «role» (UserRole).
  * Trả về «User».
  * Điểm gọi trong mã gồm «AdminOverviewTests.fixtures», «AdminOverviewTests.onlyAnActiveAdminCanChangeAnotherAccountsStatus».
  * H09291 · users.
  */
 private User account(UserRole role) {
  return users.saveAndFlush(User.builder()
    .fullName(prefix + " " + role)
    .email(prefix + "-" + UUID.randomUUID() + "@test.local")
    .passwordHash("private-password-hash")
    .role(role)
    .status(UserStatus.ACTIVE)
    .build());
 }
 /*
  * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «environment.getProperty», «request.header», «tokens.generateTokenFromUser».
  * Đầu vào gồm «actor» (User), «path» (String).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «AdminOverviewTests.adminReadEndpointsRejectGuestsOtherRolesAndInactiveAccounts», «AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails», «AdminOverviewTests.accountsSearchRoleAndPaginationReturnOnlySafeDtoFields».
  */
 private HttpResponse<String> get(User actor,String path) throws Exception {
  var request=HttpRequest.newBuilder(URI.create("http://127.0.0.1:"+environment.getProperty("local.server.port")+"/api/admin/"+path));
  if(actor!=null)request.header("Authorization","Bearer "+tokens.generateTokenFromUser(actor));
  return client.send(request.GET().build(),HttpResponse.BodyHandlers.ofString());
 }
 /* Thao tác chính đi qua «assertEquals», «get», «admin.setStatus», «users.saveAndFlush». H09293 · users. T00729 đối chiếu qua assertEquals. */
 @Test void adminReadEndpointsRejectGuestsOtherRolesAndInactiveAccounts() throws Exception {
  for(var path:List.of("dashboard","accounts","assignments","activity")){
   assertEquals(401,get(null,path).statusCode());for(var actor:List.of(staff,host,member))assertEquals(403,get(actor,path).statusCode());assertEquals(200,get(admin,path).statusCode());
  }
  admin.setStatus(UserStatus.INACTIVE);users.saveAndFlush(admin);assertEquals(401,get(admin,"dashboard").statusCode());
 }
 /* Thao tác chính đi qua «registrations.saveAndFlush», «PropertyRegistration.builder», «logs.count», «get», «assertEquals». H09294 · property_registrations, moderation_logs, users. T00730 đối chiếu qua assertEquals, assertFalse. */
 @Test void overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails() throws Exception {
  var registration=registrations.saveAndFlush(PropertyRegistration.builder().user(host).name(prefix).registrationDetails("private-structured-submission").status(RegistrationStatus.PENDING).build());
  var before=logs.count();var response=get(admin,"dashboard");assertEquals(200,response.statusCode(),response.body());var data=json.readTree(response.body()).path("data");
  assertEquals(users.count(),data.path("totalAccounts").asLong());assertEquals(users.countByStatus(UserStatus.ACTIVE),data.path("activeAccounts").asLong());assertEquals(properties.count(),data.path("totalProperties").asLong());
  assertEquals(registrations.countByStatus(RegistrationStatus.PENDING),data.path("pendingVerifications").asLong());assertEquals(registrations.countByAssignedStaffIsNullAndStatus(RegistrationStatus.PENDING),data.path("unassignedVerifications").asLong());
  assertFalse(response.body().contains("private-password-hash"));assertFalse(response.body().contains("passwordHash"));assertFalse(response.body().contains("private-structured-submission"));assertFalse(data.path("fetchedAt").isNull());assertEquals(before,logs.count());
 }
 /* Thao tác chính đi qua «get», «assertEquals», «result.statusCode», «result.body», «json.readTree». T00731 đối chiếu qua assertEquals, assertFalse. */
 @Test void accountsSearchRoleAndPaginationReturnOnlySafeDtoFields() throws Exception {
  var result=get(admin,"accounts?q="+prefix+"&role=STAFF&size=1");assertEquals(200,result.statusCode(),result.body());var data=json.readTree(result.body()).path("data");assertEquals(1,data.path("totalElements").asInt());assertEquals(1,data.path("content").size());assertEquals(staff.getUserId(),data.path("content").get(0).path("userId").asInt());assertFalse(result.body().contains("password"));
  assertEquals(400,get(admin,"accounts?role=UNKNOWN").statusCode());assertEquals(400,get(admin,"accounts?page=-1").statusCode());assertEquals(400,get(admin,"accounts?size=101").statusCode());
  var page=get(admin,"accounts?q="+prefix+"&size=2&page=1");assertEquals(2,json.readTree(page.body()).path("data").path("content").size());
 }
 /* Thao tác chính đi qua «member.getUserId», «assertEquals», «changeStatus», «admin.getUserId», «users.findById». H09296 · users. T00732 đối chiếu qua assertEquals. */
 @Test void onlyAnActiveAdminCanChangeAnotherAccountsStatus() throws Exception {
  int target = member.getUserId();
  String inactive = "{\"status\":\"INACTIVE\"}";
  assertEquals(401, changeStatus(null, target, inactive).statusCode());
  for (var actor : List.of(staff, host, member)) {
   assertEquals(403, changeStatus(actor, target, inactive).statusCode());
  }
  assertEquals(400, changeStatus(admin, admin.getUserId(), inactive).statusCode());
  assertEquals(404, changeStatus(admin, Integer.MAX_VALUE, inactive).statusCode());
  for (var invalid : List.of("{}", "{\"status\":\"DELETED\"}", "{\"status\":1}")) {
   assertEquals(400, changeStatus(admin, target, invalid).statusCode());
  }
  assertEquals(UserStatus.ACTIVE, users.findById(target).orElseThrow().getStatus());

  var otherAdmin = account(UserRole.ADMIN);
  assertEquals(200, changeStatus(admin, otherAdmin.getUserId(), inactive).statusCode());
  assertEquals(401, changeStatus(otherAdmin, target, inactive).statusCode());
 }

 /* Thao tác chính đi qua «tokens.generateTokenFromUser», «member.setStatus», «users.saveAndFlush», «assertEquals», «changeStatus». H09297 · users. T00733 đối chiếu qua assertEquals. */
 @Test void activatingAnExistingInactiveAccountDoesNotRestoreItsOldSession() throws Exception {
  String oldToken = tokens.generateTokenFromUser(member);
  member.setStatus(UserStatus.INACTIVE);
  users.saveAndFlush(member);
  assertEquals(200, changeStatus(admin, member.getUserId(), "{\"status\":\"ACTIVE\"}").statusCode());
  assertEquals(401, profile(oldToken).statusCode());
 }

 /* Thao tác chính đi qua «member.setPasswordHash», «passwords.encode», «users.saveAndFlush», «login», «assertEquals». H09298 · users, moderation_logs. T00734 đối chiếu qua assertEquals, assertFalse, assertTrue. */
 @Test void deactivationRevokesSessionsAndReactivationRequiresANewLogin() throws Exception {
  String password = "Test-only-password";
  member.setPasswordHash(passwords.encode(password));
  users.saveAndFlush(member);
  var login = login(member, password);
  assertEquals(200, login.statusCode(), login.body());
  String oldToken = json.readTree(login.body()).path("data").path("accessToken").asString();
  String legacyToken = Jwts.builder().subject(member.getEmail())
    .expiration(new Date(System.currentTimeMillis() + 60_000))
    .signWith(Keys.hmacShaKeyFor(environment.getRequiredProperty("app.jwt.secret").getBytes(StandardCharsets.UTF_8)))
    .compact();
  assertEquals(200, profile(oldToken).statusCode());
  assertEquals(200, profile(legacyToken).statusCode());
  int target = member.getUserId();

  String deactivate = "{\"status\":\"INACTIVE\"}";
  var changed = changeStatus(admin, target, deactivate);
  assertEquals(200, changed.statusCode(), changed.body());
  var data = json.readTree(changed.body()).path("data");
  assertEquals("INACTIVE", data.path("status").asString());
  assertEquals("USER", data.path("role").asString());
  assertFalse(data.has("passwordHash"));
  assertFalse(data.has("sessionVersion"));
  assertEquals("INACTIVE", json.readTree(get(admin, "accounts?q=" + member.getEmail()).body())
    .path("data").path("content").get(0).path("status").asString());
  assertEquals(200, changeStatus(admin, target, deactivate).statusCode());
  assertEquals(401, profile(oldToken).statusCode());
  assertEquals(403, login(member, password).statusCode());
  assertEquals(1, users.findById(target).orElseThrow().getSessionVersion());

  var activated = changeStatus(admin, target, "{\"status\":\"ACTIVE\"}");
  assertEquals(200, activated.statusCode(), activated.body());
  assertEquals("ACTIVE", json.readTree(activated.body()).path("data").path("status").asString());
  assertEquals(401, profile(oldToken).statusCode());
  assertEquals(401, profile(legacyToken).statusCode());
  var newLogin = login(member, password);
  assertEquals(200, newLogin.statusCode(), newLogin.body());
  assertEquals(200, profile(json.readTree(newLogin.body()).path("data").path("accessToken").asString()).statusCode());

  var audit = logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("USER_ACCOUNT", target);
  assertEquals(List.of("ACTIVATED", "DEACTIVATED"), audit.stream().map(ModerationLog::getAction).toList());
  assertTrue(audit.stream().allMatch(entry -> admin.getUserId().equals(entry.getStaff().getUserId())));
  assertTrue(logs.findVisibleForVerificationStaff(staff.getUserId()).stream()
    .noneMatch(entry -> "USER_ACCOUNT".equals(entry.getTargetType())));
 }

 /*
  * Thao tác chính đi qua «request», «request.header», «tokens.generateTokenFromUser», «client.send», «HttpRequest.BodyPublishers.ofString».
  * Đầu vào gồm «actor» (User), «userId» · tài khoản (int), «body» · nội dung gửi (String).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «AdminOverviewTests.onlyAnActiveAdminCanChangeAnotherAccountsStatus», «AdminOverviewTests.activatingAnExistingInactiveAccountDoesNotRestoreItsOldSession», «AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin».
  */
 private HttpResponse<String> changeStatus(User actor, int userId, String body) throws Exception {
  var request = request("/api/admin/accounts/" + userId + "/status");
  if (actor != null) request.header("Authorization", "Bearer " + tokens.generateTokenFromUser(actor));
  return client.send(request.header("Content-Type", "application/json")
    .method("PATCH", HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
 }

 /*
  * Thao tác chính đi qua «json.writeValueAsString», «user.getEmail», «client.send», «request», «HttpRequest.BodyPublishers.ofString».
  * Đầu vào gồm «user» (User), «password» (String).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin», «AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange».
  */
 private HttpResponse<String> login(User user, String password) throws Exception {
  String body = json.writeValueAsString(Map.of("email", user.getEmail(), "password", password));
  return client.send(request("/api/auth/login").header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
 }

 /*
  * Thao tác chính đi qua «client.send», «request», «HttpResponse.BodyHandlers.ofString».
  * Đầu vào gồm «token» (String).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «AdminOverviewTests.activatingAnExistingInactiveAccountDoesNotRestoreItsOldSession», «AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin», «AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange».
  */
 private HttpResponse<String> profile(String token) throws Exception {
  return client.send(request("/api/auth/me").header("Authorization", "Bearer " + token)
    .GET().build(), HttpResponse.BodyHandlers.ofString());
 }

 /*
  * Thao tác chính đi qua «HttpRequest.newBuilder», «URI.create», «environment.getProperty».
  * Đầu vào gồm «path» (String).
  * Trả về «HttpRequest.Builder».
  * Điểm gọi trong mã gồm «AdminOverviewTests.changeStatus», «AdminOverviewTests.login», «AdminOverviewTests.profile».
  */
 private HttpRequest.Builder request(String path) {
  return HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + environment.getProperty("local.server.port") + path));
 }

 /* Thao tác chính đi qua «registrations.saveAndFlush», «PropertyRegistration.builder», «get», «assertEquals», «response.statusCode». H09303 · property_registrations. T00735 đối chiếu qua assertEquals. */
 @Test void assignmentOverviewIsReadOnlyAndUnassignedFilterMatchesPendingOnly() throws Exception {
  registrations.saveAndFlush(PropertyRegistration.builder().user(host).name(prefix+" pending").status(RegistrationStatus.PENDING).build());
  registrations.saveAndFlush(PropertyRegistration.builder().user(host).name(prefix+" approved").status(RegistrationStatus.APPROVED).build());
  var response=get(admin,"assignments?q="+prefix+"&unassigned=true");assertEquals(200,response.statusCode(),response.body());assertEquals(1,json.readTree(response.body()).path("data").path("totalElements").asInt());
  assertEquals("PENDING",json.readTree(response.body()).path("data").path("content").get(0).path("status").asString());
  assertEquals(2,json.readTree(get(admin,"assignments?q="+prefix).body()).path("data").path("totalElements").asInt());
 }

 /* Thao tác chính đi qua «email.toUpperCase», «assertEquals», «createStaff», «verifyNoInteractions», «response.statusCode». H09304 · users, moderation_logs. T00736 đối chiếu qua assertEquals, verifyNoInteractions, assertFalse. Thiết lập phụ thuộc qua org.mockito.ArgumentCaptor.forClass. */
 @Test void adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange() throws Exception {
  String email = prefix + "@test.local";
  var payload = Map.of("identifier", email.toUpperCase(Locale.ROOT), "fullName", "New Staff", "role", "ADMIN");
  assertEquals(401, createStaff(null, payload).statusCode());
  assertEquals(403, createStaff(staff, payload).statusCode());
  assertEquals(400, createStaff(admin, Map.of("identifier", "invalid email")).statusCode());
  verifyNoInteractions(mail, sms);

  var response = createStaff(admin, payload);
  assertEquals(201, response.statusCode(), response.body());
  var data = json.readTree(response.body()).path("data");
  assertEquals("STAFF", data.path("role").asString());
  assertEquals("EMAIL", data.path("channel").asString());
  assertEquals(email, data.path("identifier").asString());
  assertFalse(data.has("password"));
  assertFalse(data.has("passwordHash"));
  var invitation = org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);
  verify(mail).send(invitation.capture());
  assertArrayEquals(new String[]{email}, invitation.getValue().getTo());
  String text = invitation.getValue().getText();
  assertTrue(text.contains(email));
  String temporary = text.lines().filter(line -> line.startsWith("Mật khẩu tạm thời: "))
    .findFirst().orElseThrow().substring("Mật khẩu tạm thời: ".length());
  assertTrue(temporary.matches("(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[A-Za-z0-9]{18}"));

  var account = users.findByEmail(email).orElseThrow();
  assertTrue(account.isPasswordChangeRequired());
  assertTrue(passwords.matches(temporary, account.getPasswordHash()));
  var audit = logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("USER_ACCOUNT", account.getUserId());
  assertEquals(List.of("CREATED"), audit.stream().map(ModerationLog::getAction).toList());
  assertNull(audit.get(0).getNote());
  assertEquals(409, createStaff(admin, payload).statusCode());
  verifyNoMoreInteractions(mail);

  var firstLogin = login(account, temporary);
  assertEquals(200, firstLogin.statusCode(), firstLogin.body());
  var session = json.readTree(firstLogin.body()).path("data");
  assertTrue(session.path("passwordChangeRequired").asBoolean());
  String token = session.path("accessToken").asString();
  assertTrue(json.readTree(profile(token).body()).path("data").path("passwordChangeRequired").asBoolean());
  assertEquals(403, send("GET", "/api/test/staff", token, null).statusCode());
  assertEquals(403, send("PUT", "/api/auth/profile", token, Map.of("fullName", "Blocked")).statusCode());
  String endpoint = "/api/auth/change-password";
  assertEquals(400, send("PUT", endpoint, token, Map.of("oldPassword", temporary, "newPassword", "weakpass")).statusCode());
  assertEquals(400, send("PUT", endpoint, token, Map.of("oldPassword", temporary, "newPassword", temporary)).statusCode());
  var rotation = Map.of("oldPassword", temporary, "newPassword", "NewPassword42");
  var workers = java.util.concurrent.Executors.newFixedThreadPool(2);
  try {
   var change = workers.submit(() -> send("PUT", endpoint, token, rotation).statusCode());
   var concurrent = workers.submit(() -> send("PUT", endpoint, token, rotation).statusCode());
   assertEquals(List.of(200, 401), java.util.stream.Stream.of(change.get(), concurrent.get()).sorted().toList());
  } finally {
   workers.shutdownNow();
  }
  assertEquals(401, profile(token).statusCode());
  assertEquals(401, login(account, temporary).statusCode());
  var next = login(account, "NewPassword42");
  assertEquals(200, next.statusCode(), next.body());
  var newSession = json.readTree(next.body()).path("data");
  assertFalse(newSession.path("passwordChangeRequired").asBoolean());
  assertEquals(200, send("GET", "/api/test/staff", newSession.path("accessToken").asString(), null).statusCode());
 }

 /* Thao tác chính đi qua «when», «sms.send», «eq», «any», «createStaff». H09305 · moderation_logs, users. T00737 đối chiếu qua assertEquals, verify, assertTrue. Thiết lập phụ thuộc qua when, org.mockito.ArgumentCaptor.forClass. */
 @Test void phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit() throws Exception {
  String phone = "0354278196";
  when(sms.send(eq(phone), any())).thenReturn("accepted-test-sms");
  var response = createStaff(admin, Map.of("identifier", "+84354278196"));
  assertEquals(201, response.statusCode(), response.body());
  var payload = json.readTree(response.body()).path("data");
  assertEquals("SMS", payload.path("channel").asString());
  assertEquals(phone, payload.path("identifier").asString());
  var message = org.mockito.ArgumentCaptor.forClass(String.class);
  verify(sms).send(eq(phone), message.capture());
  assertTrue(message.getValue().contains("TK " + phone + "."));
  var password = message.getValue().split("MK tam ")[1].split("\\.")[0];
  var signIn = send("POST", "/api/auth/login", null, Map.of("email", "+84354278196", "password", password));
  assertEquals(200, signIn.statusCode(), signIn.body());
  assertEquals(409, createStaff(admin, Map.of("identifier", phone)).statusCode());

  long auditCount = logs.count();
  String email = prefix + "@test.local";
  doThrow(new MailSendException("test SMTP rejection")).when(mail).send(any(SimpleMailMessage.class));
  assertEquals(502, createStaff(admin, Map.of("identifier", email)).statusCode());
  assertFalse(users.existsByEmail(email));
  assertEquals(auditCount, logs.count());
 }

 /*
  * Thao tác chính đi qua «send», «tokens.generateTokenFromUser».
  * Đầu vào gồm «actor» (User), «payload» (Map<String, String>).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange», «AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit».
  */
 private HttpResponse<String> createStaff(User actor, Map<String, String> payload) throws Exception {
  return send("POST", "/api/admin/accounts/staff", actor == null ? null : tokens.generateTokenFromUser(actor), payload);
 }

 /*
  * Thao tác chính đi qua «request», «builder.header», «HttpRequest.BodyPublishers.noBody», «HttpRequest.BodyPublishers.ofString», «json.writeValueAsString».
  * Đầu vào gồm «method» (String), «path» (String), «token» (String), «body» · nội dung gửi (Map<String, String>).
  * Trả về «HttpResponse<String>».
  * Điểm gọi trong mã gồm «AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange», «AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit», «AdminOverviewTests.createStaff».
  */
 private HttpResponse<String> send(String method, String path, String token, Map<String, String> body) throws Exception {
  var builder = request(path);
  if (token != null) builder.header("Authorization", "Bearer " + token);
  if (body != null) builder.header("Content-Type", "application/json");
  var publisher = body == null ? HttpRequest.BodyPublishers.noBody()
    : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body));
  return client.send(builder.method(method, publisher).build(), HttpResponse.BodyHandlers.ofString());
 }
}
