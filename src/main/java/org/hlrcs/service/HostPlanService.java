/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · gói sử dụng · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «AppException.java», «HostApplicationRepository.java», «HostPlanRepository.java», «HostSubscriptionRepository.java», «PropertyRegistrationRepository.java», «UserRepository.java».
 * Được tham chiếu từ «HostPlanConfiguration.java», «HostPlanDefaults.java», «HostPlanController.java», «HostPlanDescriptionService.java», «HostPlanPurchaseService.java», «HostRoomTypeService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPlanService», «planChanged», «Feature», «configureLegacyAccess», «Access», «Usage», «AccessStatus».
 * HostPlanService.java · F01779 · docs/modules/M07.md. Bảng liên quan gồm users, host_applications, property_registrations.
 */
package org.hlrcs.service;
import com.fasterxml.jackson.annotation.JsonUnwrapped;
import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.exception.AppException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.math.BigDecimal;
import java.util.*;
/* Cung cấp «HostPlanService» trong phạm vi chủ trọ · gói sử dụng · dịch vụ. */
@Service @RequiredArgsConstructor
public class HostPlanService {
 @org.springframework.beans.factory.annotation.Autowired private RealtimeOutbox realtime;
 @org.springframework.beans.factory.annotation.Autowired private RealtimeDeadlines deadlines;
 @org.springframework.beans.factory.annotation.Autowired private RoomRealtime roomRealtime;
 /*
  * Thao tác chính đi qua «realtime.record», «roomRealtime.entitlement».
  * Đầu vào gồm «owner» (int).
  * Điểm gọi trong mã gồm «HostPlanService.grant», «HostPlanService.activatePurchase», «HostPlanService.revoke».
  */
 private void planChanged(int owner){if(realtime!=null)realtime.record("host.plan.changed",owner,List.of("user:"+owner,"admin"));if(roomRealtime!=null)roomRealtime.entitlement(owner);}
 /* Tập giá trị được dùng cho «Feature» trong các phép so sánh hoặc chuyển trạng thái. */
 /* Feature · SHEET_SYNC — đồng bộ bảng tính · UTILITY_BILLING — tính điện nước · E_INVOICE — hóa đơn điện tử · ROOM_DEPOSIT — nhận cọc phòng. */
 public enum Feature { SHEET_SYNC,UTILITY_BILLING,E_INVOICE,ROOM_DEPOSIT }
 private final HostPlanRepository plans;
 private final HostSubscriptionRepository subscriptions;
 private final UserRepository users;
 private final AuthService auth;
 private final RoomRepository rooms;
 private final PropertyRegistrationRepository registrations;
 private final HostApplicationRepository hostApplications;
 private final org.springframework.context.ApplicationEventPublisher events;
 private final PropertyRepository properties;
 private static final int FREE_MAX_PROPERTIES = 1;
 private static final int FREE_MAX_ROOMS = 20;
 private static final Set<Feature> LEGACY_FEATURES = Set.of(Feature.SHEET_SYNC, Feature.UTILITY_BILLING, Feature.E_INVOICE);
 private LocalDateTime legacyHostCutoff;
 private Instant legacyAccessUntil;

 /*
  * Thao tác chính đi qua «LocalDateTime.parse», «until.isBlank», «Instant.parse».
  * Đầu vào gồm «cutoff» (String @org.springframework.beans.factory.annotation.Value(…)), «until» (String @org.springframework.beans.factory.annotation.Value(…)).
  * Điểm gọi trong mã gồm «HostPlanTransitionTests.setUp», «HostPlanTransitionTests.previousSubscriptionOrTransitionEndBringsHostBackToFree».
  */
 @org.springframework.beans.factory.annotation.Autowired
 void configureLegacyAccess(
         @org.springframework.beans.factory.annotation.Value("${app.host-plans.legacy-host-cutoff}") String cutoff,
         @org.springframework.beans.factory.annotation.Value("${app.host-plans.legacy-access-until:}") String until) {
  legacyHostCutoff = LocalDateTime.parse(cutoff);
  legacyAccessUntil = until.isBlank() ? null : Instant.parse(until);
 }
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Access». */
 public record Access(Long planId,String name,String type,Instant startsAt,Instant expiresAt,Set<Feature> features,String description,Integer maxProperties,Integer maxRooms,Integer maxImages){}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Usage». */
 public record Usage(long properties, long rooms) {}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «AccessStatus». */
 public record AccessStatus(@JsonUnwrapped Access access, Usage usage) {}

 /*
  * Thao tác chính đi qua «access», «propertyUsage», «rooms.countByProperty_Owner_UserId».
  * Đầu vào gồm «host» (int).
  * Trả về «AccessStatus».
  * Thực thi trong transaction chỉ đọc.
  * Điểm gọi trong mã gồm «HostPlanController.mine».
  */
 @Transactional(readOnly = true, isolation = org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
 public AccessStatus accessStatus(int host) {
  return new AccessStatus(access(host), new Usage(propertyUsage(host), rooms.countByProperty_Owner_UserId(host)));
 }
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý gói sử dụng. */
 public record PlanInput(String name,String type,BigDecimal price,int durationDays,String description,boolean active,Set<Feature> features,Long revision,Integer maxProperties,Integer maxRooms,Integer maxImages){}
 /*
  * Thao tác chính đi qua «users.findById», «user.getStatus», «freeAccess», «user.getRole», «Feature.values».
  * Đầu vào gồm «host» (int).
  * Trả về «Access».
  * Thực thi trong transaction chỉ đọc.
  * Điểm dừng trong thân hàm gồm «(user == null || user.getStatus() != UserStatus.ACTIVE) → trả về sớm», «(user.getRole() == UserRole.ADMIN) → trả về sớm», «(user.getRole() != UserRole.ROOM_HOST) → trả về sớm».
  * Điểm gọi trong mã gồm «HostPlanController.status», «HostPlanService.accessStatus», «HostPlanService.has».
  * H08071 · users.
  */
 @Transactional(readOnly=true) public Access access(int host){
  var user=users.findById(host).orElse(null);
  if(user==null||user.getStatus()!=UserStatus.ACTIVE)return freeAccess();
  if(user.getRole()==UserRole.ADMIN)return new Access(null,"Quản trị hệ thống","ADMIN",null,null,Set.of(Feature.values()),null,null,null,null);
  if(user.getRole()!=UserRole.ROOM_HOST)return freeAccess();
  var now = Instant.now();
  var s=subscriptions.effective(host,now,org.springframework.data.domain.PageRequest.of(0,1)).stream().findFirst().orElse(null);
  if (s == null) return legacyAccess(user, now);
  if ("FREE".equals(s.getPlanType())) return freeAccess();
  var flags=EnumSet.noneOf(Feature.class);if(s.isSheetSync())flags.add(Feature.SHEET_SYNC);if(s.isUtilityBilling())flags.add(Feature.UTILITY_BILLING);if(s.isEInvoice())flags.add(Feature.E_INVOICE);if(s.isRoomDeposit())flags.add(Feature.ROOM_DEPOSIT);
  return new Access(s.getPlanId(),s.getPlanName(),s.getPlanType(),s.getStartsAt(),s.getExpiresAt(),flags,null,s.getMaxProperties(),s.getMaxRooms(),s.getMaxImages());
 }
 /*
  * Thao tác chính đi qua «now.isBefore», «freeAccess», «hostApplications.findByUser_UserId», «host.getUserId», «application.getStatus».
  * Đầu vào gồm «host» (User), «now» (Instant).
  * Trả về «Access».
  * Điểm dừng trong thân hàm gồm «(legacyAccessUntil != null && !now.isBefore(legacyAccessUntil)) → trả về sớm».
  * Điểm gọi trong mã gồm «HostPlanService.access».
  * H08072 · host_applications.
  */
 private Access legacyAccess(User host, Instant now) {
  if (legacyAccessUntil != null && !now.isBefore(legacyAccessUntil)) return freeAccess();
  // Host approval, when recorded, is more recent and relevant than account creation.
  var hostSince = hostApplications.findByUser_UserId(host.getUserId())
          .filter(application -> "APPROVED".equals(application.getStatus()))
          .map(HostApplication::getReviewedAt).orElse(host.getCreatedAt());
  if (hostSince == null || !hostSince.isBefore(legacyHostCutoff)
          || subscriptions.existsByHostIdAndStartsAtLessThanEqual(host.getUserId(), now)) return freeAccess();
  return new Access(null, "Quyền chuyển tiếp", "LEGACY", null, legacyAccessUntil, LEGACY_FEATURES,
          "Giữ quyền hóa đơn, điện nước và đồng bộ Google Sheets cho chủ trọ hiện tại.", null, null, null);
 }
 /*
  * Thao tác chính đi qua «access».
  * Đầu vào gồm «host» (int), «feature» (Feature).
  * Trả về «boolean».
  * Điểm gọi trong mã gồm «HostPlanConfiguration.addInterceptors», «HostPlanConfiguration.preHandle», «HostPlanService.require».
  */
 public boolean has(int host,Feature feature){return access(host).features().contains(feature);}
 /*
  * Thao tác chính đi qua «has».
  * Đầu vào gồm «host» (int), «feature» (Feature).
  * Có nhánh phát sinh «AppException».
  * Điểm dừng trong thân hàm gồm «(!has(host, feature)) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostPlanConfiguration.addInterceptors», «HostPlanConfiguration.preHandle», «RoomDepositService.create».
  */
 public void require(int host,Feature feature){if(!has(host,feature))throw new AppException("Gói hiện tại chưa hỗ trợ tính năng này ("+feature+"). Vui lòng liên hệ quản trị viên để được cấp gói phù hợp.",HttpStatus.FORBIDDEN);}
 /*
  * Thao tác chính đi qua «plans.findAll», «Comparator.comparing».
  * Trả về «Object».
  * Thực thi trong transaction chỉ đọc.
  * Điểm gọi trong mã gồm «HostPlanController.catalog», «HostPlanController.list».
  */
 @Transactional(readOnly=true) public Object allPlans(){return plans.findAll().stream().sorted(Comparator.comparing(HostPlan::getId)).toList();}
 /*
  * Thao tác chính đi qua «input.name», «input.price», «input.durationDays», «input.type», «input.description».
  * Đầu vào gồm «id» · định danh (Long), «input» (PlanInput).
  * Trả về «Object» với các giá trị trực tiếp như «saved».
  * Thực thi trong transaction do Spring quản lý.
  * Có nhánh phát sinh «AppException».
  * Điểm dừng trong thân hàm gồm «(limit != null && (limit < 1 || limit > 1000000)) → dừng bằng ngoại lệ», «(input.maxImages() != null && input.maxImages() > 10) → dừng bằng ngoại lệ», «(….equals(input.type()) && (input.price().signum() != 0 || !flags.isEmpty())) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostPlanController.create», «HostPlanController.update».
  */
 @Transactional public Object save(Long id,PlanInput input){
  if(input.name()==null||input.name().strip().isEmpty()||input.name().length()>100||input.price()==null||input.price().signum()<0||input.price().compareTo(new BigDecimal("99999999999999"))>0||input.price().stripTrailingZeros().scale()>0||input.durationDays()<0||input.durationDays()>3650||!Set.of("FREE","PAID").contains(Objects.toString(input.type(),""))||input.description()!=null&&input.description().length()>1000)throw bad("Tên, giá VND nguyên, loại gói hoặc thời hạn 1–3650 ngày không hợp lệ.");
  for(Integer limit:Arrays.asList(input.maxProperties(),input.maxRooms(),input.maxImages()))if(limit!=null&&(limit<1||limit>1000000))throw bad("Hạn mức phải là số nguyên dương hoặc bỏ trống để không giới hạn.");
  if(input.maxImages()!=null&&input.maxImages()>10)throw bad("Mỗi loại phòng tối đa 10 ảnh tải lên.");
  var flags=input.features()==null?Set.<Feature>of():input.features();
  if("FREE".equals(input.type())&&(input.price().signum()!=0||!flags.isEmpty()))throw bad("Gói Free phải có giá 0 và chỉ gồm quản lý cơ bản.");
  if("PAID".equals(input.type())&&(input.price().signum()<=0||input.durationDays()<1))throw bad("Gói trả phí cần giá lớn hơn 0.");
  var p=id==null?new HostPlan():plans.findById(id).orElseThrow(()->bad("Không tìm thấy gói."));
  if(id==null&&"FREE".equals(input.type()))throw bad("Chỉ có một gói Free mặc định.");
  if("FREE_DEFAULT".equals(p.getCode())&&(!"Free".equals(input.name())||!"FREE".equals(input.type())||!input.active()||input.durationDays()!=0))throw bad("Free là gói mặc định bị khóa; chỉ sửa mô tả và hạn mức.");
  if(id!=null&&!Objects.equals(p.getRevision(),input.revision()))throw new AppException("Gói đã được sửa. Vui lòng tải lại.",HttpStatus.CONFLICT);
  p.setMaxProperties(input.maxProperties());p.setMaxRooms(input.maxRooms());p.setMaxImages(input.maxImages());p.setName(input.name().strip());p.setType(input.type());p.setPrice(input.price());p.setDurationDays(input.durationDays());p.setDescription(input.description());p.setActive(input.active());p.setSheetSync(flags.contains(Feature.SHEET_SYNC));p.setUtilityBilling(flags.contains(Feature.UTILITY_BILLING));p.setEInvoice(flags.contains(Feature.E_INVOICE));p.setRoomDeposit(flags.contains(Feature.ROOM_DEPOSIT));
  if ("FREE_DEFAULT".equals(p.getCode())) applyFreeQuotaDefaults(p);
  var saved=plans.saveAndFlush(p);if(realtime!=null)realtime.record("host.plan.catalog.changed",saved.getId(),List.of("public","admin"));return saved;
 }
 /*
  * Thao tác chính đi qua «users.findForRegistrationUpdate», «bad», «owner.getRole», «owner.getStatus», «plans.findById».
  * Đầu vào gồm «host» (int), «planId» (long), «days» (Integer), «note» (String), «startDate» · ngày bắt đầu (LocalDate).
  * Trả về «Object».
  * Thực thi trong transaction do Spring quản lý.
  * Điểm dừng trong thân hàm gồm «(owner.getRole() != UserRole.ROOM_HOST || owner.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ», «(!….equals(p.getType()) && (duration < 1 || duration > 3650)) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostPlanController.grant».
  * H08077 · users.
  */
 @Transactional public Object grant(int host,long planId,Integer days,String note,LocalDate startDate){
  var owner=users.findForRegistrationUpdate(host).orElseThrow(()->bad("Không tìm thấy chủ trọ."));
  if(owner.getRole()!=UserRole.ROOM_HOST||owner.getStatus()!=UserStatus.ACTIVE)throw bad("Chỉ cấp gói cho chủ trọ đang hoạt động.");
  var p=plans.findById(planId).filter(HostPlan::isActive).orElseThrow(()->bad("Gói không còn được cung cấp."));
  var today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));if(startDate==null)startDate=today;
  if(startDate.isBefore(today)||startDate.isAfter(today.plusYears(1))||note==null||note.strip().isEmpty()||note.length()>500)throw bad("Ngày bắt đầu không được trong quá khứ/quá 1 năm; lý do cấp gói là bắt buộc (tối đa 500 ký tự).");
  int duration=days==null?p.getDurationDays():days;if(!"FREE".equals(p.getType())&&(duration<1||duration>3650))throw bad("Thời hạn 1–3650 ngày.");
  Instant start=startDate.equals(today)?Instant.now():startDate.atStartOfDay(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant();
  for(var old:subscriptions.findByHostIdAndRevokedAtIsNull(host)){if(old.getSupersededAt()==null||old.getSupersededAt().isAfter(start))old.setSupersededAt(start);old.setActiveHostId(null);if(deadlines!=null)deadlines.schedule(old);}subscriptions.flush();
  var s=new HostSubscription();s.setHostId(host);s.setPlanId(p.getId());s.setPlanName(p.getName());s.setPlanType(p.getType());s.setPrice(p.getPrice());s.setSheetSync(p.isSheetSync());s.setUtilityBilling(p.isUtilityBilling());s.setEInvoice(p.isEInvoice());s.setRoomDeposit(p.isRoomDeposit());s.setMaxProperties(p.getMaxProperties());s.setMaxRooms(p.getMaxRooms());s.setMaxImages(p.getMaxImages());s.setStartsAt(start);s.setExpiresAt("FREE".equals(p.getType())?null:start.plus(Duration.ofDays(duration)));s.setGrantedBy(auth.getCurrentUser().getUserId());s.setNote(note.strip());subscriptions.saveAndFlush(s);if(deadlines!=null)deadlines.schedule(s);planChanged(host);events.publishEvent(new ViewingUpdates.Changed(host));return access(host);
 }
 /*
  * Thao tác chính đi qua «purchase.getHostId», «subscriptions.findByHostIdAndRevokedAtIsNull», «s.getPlanType», «s.getExpiresAt», «s.getSupersededAt».
  * Đầu vào gồm «purchase» (HostPlanPurchase), «now» (Instant).
  * Trả về «HostSubscription» với các giá trị trực tiếp như «saved».
  * Điểm gọi trong mã gồm «HostPlanPurchaseService.recordPayment».
  */
 HostSubscription activatePurchase(HostPlanPurchase purchase, Instant now) {
  int host = purchase.getHostId();
  /* Tìm mốc kết thúc còn hiệu lực muộn nhất sau khi xét thay thế. Nếu không có mốc nào phía trước thì bắt đầu ngay. */
  Instant start = subscriptions.findByHostIdAndRevokedAtIsNull(host).stream()
          .filter(s -> "PAID".equals(s.getPlanType()) && s.getExpiresAt() != null)
          .filter(s -> s.getSupersededAt() == null || s.getSupersededAt().isAfter(s.getStartsAt()))
          .map(s -> s.getSupersededAt() != null && s.getSupersededAt().isBefore(s.getExpiresAt())
                  ? s.getSupersededAt() : s.getExpiresAt())
          .filter(end -> end.isAfter(now)).max(Comparator.naturalOrder()).orElse(now);
  var subscription = new HostSubscription();
  subscription.setHostId(host);
  subscription.setPlanId(purchase.getPlanId());
  subscription.setPlanName(purchase.getPlanName());
  subscription.setPlanType("PAID");
  subscription.setPrice(BigDecimal.valueOf(purchase.getAmount()));
  subscription.setSheetSync(purchase.isSheetSync());
  subscription.setUtilityBilling(purchase.isUtilityBilling());
  subscription.setEInvoice(purchase.isEInvoice());
  subscription.setRoomDeposit(purchase.isRoomDeposit());
  subscription.setMaxProperties(purchase.getMaxProperties());
  subscription.setMaxRooms(purchase.getMaxRooms());
  subscription.setMaxImages(purchase.getMaxImages());
  subscription.setStartsAt(start);
  subscription.setExpiresAt(start.plus(Duration.ofDays(purchase.getDurationDays())));
  subscription.setNote("Thanh toán payOS · Đơn " + purchase.getOrderCode());
  var saved = subscriptions.saveAndFlush(subscription);
  if(deadlines!=null)deadlines.schedule(saved);planChanged(host);
  planChanged(host);events.publishEvent(new ViewingUpdates.Changed(host));
  return saved;
 }
 /*
  * Thao tác chính đi qua «users.findForRegistrationUpdate», «bad», «Instant.now», «auth.getCurrentUser», «access».
  * Đầu vào gồm «host» (int).
  * Trả về «Object».
  * Thực thi trong transaction do Spring quản lý.
  * Điểm gọi trong mã gồm «HostPlanController.revoke», «HostPlanTransitionTests.adminCanRevokeTransitionAccessWithoutAnExistingSubscription».
  * H08079 · users.
  */
 @Transactional
 public Object revoke(int host) {
  users.findForRegistrationUpdate(host).orElseThrow(() -> bad("Không tìm thấy chủ trọ."));
  var now = Instant.now();
  var adminId = auth.getCurrentUser().getUserId();
  var current = access(host);
  for (var subscription : subscriptions.findByHostIdAndRevokedAtIsNull(host)) {
   subscription.setActiveHostId(null);
   subscription.setRevokedAt(now);
   subscription.setRevokedBy(adminId);
   if(deadlines!=null)deadlines.schedule(subscription);
  }
  if ("LEGACY".equals(current.type())) {
   // Record an explicit revocation even though transition access has no subscription row.
   var revoked = new HostSubscription();
   revoked.setHostId(host);
   revoked.setPlanName(current.name());
   revoked.setPlanType(current.type());
   revoked.setPrice(BigDecimal.ZERO);
   revoked.setStartsAt(now);
   revoked.setRevokedAt(now);
   revoked.setRevokedBy(adminId);
   subscriptions.save(revoked);
  }
  subscriptions.flush();
  planChanged(host);events.publishEvent(new ViewingUpdates.Changed(host));
  return access(host);
 }
 /*
  * Thao tác chính đi qua «subscriptions.findTop50ByHostIdOrderByIdDesc».
  * Đầu vào gồm «host» (int).
  * Trả về «Object».
  * Thực thi trong transaction chỉ đọc.
  * Điểm gọi trong mã gồm «HostPlanController.status».
  */
 @Transactional(readOnly=true) public Object history(int host){return subscriptions.findTop50ByHostIdOrderByIdDesc(host);}
 /*
  * Thao tác chính đi qua «plans.findByCode», «plan.getId», «plan.getDescription», «plan.getMaxProperties», «plan.getMaxRooms».
  * Trả về «Access».
  * Điểm gọi trong mã gồm «HostPlanService.access», «HostPlanService.legacyAccess».
  */
 private Access freeAccess() {
  var plan = plans.findByCode("FREE_DEFAULT").orElse(null);
  return new Access(plan == null ? null : plan.getId(), "Free", "FREE", null, null, Set.of(),
          plan == null ? "Đăng ký nhà trọ và quản lý phòng cơ bản." : plan.getDescription(),
          plan == null || plan.getMaxProperties() == null ? FREE_MAX_PROPERTIES : plan.getMaxProperties(),
          plan == null || plan.getMaxRooms() == null ? FREE_MAX_ROOMS : plan.getMaxRooms(),
          plan == null ? null : plan.getMaxImages());
 }

 /*
  * Thao tác chính đi qua «plans.findByCode», «existing.isPresent», «applyFreeQuotaDefaults», «existing.get», «plans.findAll».
  * Thực thi trong transaction do Spring quản lý.
  * Điểm gọi trong mã gồm «HostPlanDefaults.run».
  */
 @Transactional public void ensureFree() {
  var existing = plans.findByCode("FREE_DEFAULT");
  if (existing.isPresent()) {
   applyFreeQuotaDefaults(existing.get());
   return;
  }
  var plan = plans.findAll().stream().filter(row -> "FREE".equals(row.getType())).findFirst().orElseGet(HostPlan::new);
  plan.setCode("FREE_DEFAULT");
  plan.setName("Free");
  plan.setType("FREE");
  plan.setPrice(BigDecimal.ZERO);
  plan.setDurationDays(0);
  plan.setActive(true);
  plan.setDescription("Đăng ký nhà trọ, quản lý phòng và cập nhật trạng thái thủ công.");
  applyFreeQuotaDefaults(plan);
  plans.saveAndFlush(plan);
 }

 /*
  * Thao tác chính đi qua «plan.getMaxProperties», «plan.setMaxProperties», «plan.getMaxRooms», «plan.setMaxRooms».
  * Đầu vào gồm «plan» (HostPlan).
  * Điểm gọi trong mã gồm «HostPlanService.save», «HostPlanService.ensureFree».
  */
 private static void applyFreeQuotaDefaults(HostPlan plan) {
  if (plan.getMaxProperties() == null) plan.setMaxProperties(FREE_MAX_PROPERTIES);
  if (plan.getMaxRooms() == null) plan.setMaxRooms(FREE_MAX_ROOMS);
 }
 /*
  * Thao tác chính đi qua «users.findByRoleAndStatusOrderByUserIdAsc», «hosts.stream», «u.getUserId», «u.getFullName», «u.getEmail».
  * Trả về «Object».
  * Thực thi trong transaction chỉ đọc.
  * Điểm gọi trong mã gồm «HostPlanController.overview».
  * H08084 · users.
  */
 @Transactional(readOnly=true) public Object overview(){var hosts=users.findByRoleAndStatusOrderByUserIdAsc(UserRole.ROOM_HOST,UserStatus.ACTIVE);var rows=hosts.stream().map(u->Map.of("id",u.getUserId(),"name",Objects.toString(u.getFullName(),""),"email",Objects.toString(u.getEmail(),""),"access",access(u.getUserId()))).toList();return Map.of("grantsTotal",subscriptions.count(),"offered",plans.findAll().stream().filter(HostPlan::isActive).count(),"hosts",rows,"history",subscriptions.findTop500ByOrderByIdDesc());}
 // Creation callers hold the owner's write lock until the transaction completes.
 /*
  * Thao tác chính đi qua «access», «rooms.countByProperty_Owner_UserId», «bad».
  * Đầu vào gồm «owner» (int), «additionalRooms» (int).
  * Điểm dừng trong thân hàm gồm «(additionalRooms == 0) → trả về sớm», «(limit != null && rooms.countByProperty_Owner_UserId(owner) + additionalRooms > limit) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostRoomTypeService.createWithRooms», «HostRoomsService.save», «HostRoomsService.layout».
  */
 public void checkRooms(int owner, int additionalRooms) {
  if (additionalRooms == 0) return;
  Integer limit = access(owner).maxRooms();
  if (limit != null && rooms.countByProperty_Owner_UserId(owner) + additionalRooms > limit) {
   throw bad("Gói hiện tại cho phép tối đa " + limit + " phòng. Hãy kiểm tra hạn mức trước khi thêm phòng.");
  }
 }
 /*
  * Thao tác chính đi qua «access», «propertyUsage».
  * Đầu vào gồm «owner» (int).
  * Trả về «boolean».
  * Điểm gọi trong mã gồm «HostPlanService.checkProperty», «PropertyRegistrationService.eligibility».
  */
 public boolean canCreateProperty(int owner) {
  Integer limit = access(owner).maxProperties();
  return limit == null || propertyUsage(owner) < limit;
 }
 /*
  * Thao tác chính đi qua «canCreateProperty», «bad».
  * Đầu vào gồm «owner» (int).
  * Điểm dừng trong thân hàm gồm «(!canCreateProperty(owner)) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «PropertyRegistrationService.submitInternal».
  */
 public void checkProperty(int owner) {
  if (!canCreateProperty(owner)) throw bad("Đã đạt hạn mức nhà trọ của gói hiện tại.");
 }
 /*
  * Thao tác chính đi qua «properties.countByOwner_UserId», «registrations.countNewPropertyReservations».
  * Đầu vào gồm «owner» (int).
  * Trả về «long».
  * Điểm gọi trong mã gồm «HostPlanService.accessStatus», «HostPlanService.canCreateProperty».
  * H08088 · property_registrations.
  */
 private long propertyUsage(int owner) {
  return properties.countByOwner_UserId(owner) + registrations.countNewPropertyReservations(owner);
 }
 /*
  * Thao tác chính đi qua «realtime.record», «events.publishEvent».
  * Đầu vào gồm «owner» (int).
  * Điểm gọi trong mã gồm «HostRoomTypeService.createWithRooms», «HostRoomsService.save», «HostRoomsService.layout».
  */
 void quotaChanged(int owner) {
  if(realtime!=null)realtime.record("host.plan.usage.changed",owner,List.of("user:"+owner));
  events.publishEvent(new ViewingUpdates.Changed(owner));
 }
 /*
  * Thao tác chính đi qua «access», «bad».
  * Đầu vào gồm «owner» (int), «count» (int), «previous» (int).
  * Điểm dừng trong thân hàm gồm «(limit != null && count > previous && count > limit) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostRoomTypeService.save».
  */
 public void checkImages(int owner,int count,int previous){Integer limit=access(owner).maxImages();if(limit!=null&&count>previous&&count>limit)throw bad("Gói hiện tại cho phép tối đa "+limit+" ảnh mỗi loại phòng.");}
 /*
  * Xử lý «bad» trong phạm vi chủ trọ · gói sử dụng · dịch vụ.
  * Đầu vào gồm «message» (String).
  * Trả về «AppException».
  * Điểm gọi trong mã gồm «HostPlanService.save», «HostPlanService.grant», «HostPlanService.revoke».
  */
 private static AppException bad(String message){return new AppException(message,HttpStatus.BAD_REQUEST);}
}
