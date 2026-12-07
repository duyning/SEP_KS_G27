package org.hlrcs.service;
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
@Service @RequiredArgsConstructor
public class HostPlanService {
 public enum Feature { SHEET_SYNC,UTILITY_BILLING,E_INVOICE,ROOM_DEPOSIT }
 private final HostPlanRepository plans;
 private final HostSubscriptionRepository subscriptions;
 private final UserRepository users;
 private final AuthService auth;
 private final RoomRepository rooms;
 private final PropertyRegistrationRepository registrations;
 private final HostApplicationRepository hostApplications;
 private final org.springframework.context.ApplicationEventPublisher events;
 private static final Set<Feature> LEGACY_FEATURES = Set.of(Feature.SHEET_SYNC, Feature.UTILITY_BILLING, Feature.E_INVOICE);
 private LocalDateTime legacyHostCutoff;
 private Instant legacyAccessUntil;

 @org.springframework.beans.factory.annotation.Autowired
 void configureLegacyAccess(
         @org.springframework.beans.factory.annotation.Value("${app.host-plans.legacy-host-cutoff}") String cutoff,
         @org.springframework.beans.factory.annotation.Value("${app.host-plans.legacy-access-until:}") String until) {
  legacyHostCutoff = LocalDateTime.parse(cutoff);
  legacyAccessUntil = until.isBlank() ? null : Instant.parse(until);
 }
 public record Access(Long planId,String name,String type,Instant startsAt,Instant expiresAt,Set<Feature> features,String description,Integer maxProperties,Integer maxRooms,Integer maxImages){}
 public record PlanInput(String name,String type,BigDecimal price,int durationDays,String description,boolean active,Set<Feature> features,Long revision,Integer maxProperties,Integer maxRooms,Integer maxImages){}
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
 public boolean has(int host,Feature feature){return access(host).features().contains(feature);}
 public void require(int host,Feature feature){if(!has(host,feature))throw new AppException("Gói hiện tại chưa hỗ trợ tính năng này ("+feature+"). Vui lòng liên hệ quản trị viên để được cấp gói phù hợp.",HttpStatus.FORBIDDEN);}
 @Transactional(readOnly=true) public Object allPlans(){return plans.findAll().stream().sorted(Comparator.comparing(HostPlan::getId)).toList();}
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
  p.setMaxProperties(input.maxProperties());p.setMaxRooms(input.maxRooms());p.setMaxImages(input.maxImages());p.setName(input.name().strip());p.setType(input.type());p.setPrice(input.price());p.setDurationDays(input.durationDays());p.setDescription(input.description());p.setActive(input.active());p.setSheetSync(flags.contains(Feature.SHEET_SYNC));p.setUtilityBilling(flags.contains(Feature.UTILITY_BILLING));p.setEInvoice(flags.contains(Feature.E_INVOICE));p.setRoomDeposit(flags.contains(Feature.ROOM_DEPOSIT));return plans.saveAndFlush(p);
 }
 @Transactional public Object grant(int host,long planId,Integer days,String note,LocalDate startDate){
  var owner=users.findForRegistrationUpdate(host).orElseThrow(()->bad("Không tìm thấy chủ trọ."));
  if(owner.getRole()!=UserRole.ROOM_HOST||owner.getStatus()!=UserStatus.ACTIVE)throw bad("Chỉ cấp gói cho chủ trọ đang hoạt động.");
  var p=plans.findById(planId).filter(HostPlan::isActive).orElseThrow(()->bad("Gói không còn được cung cấp."));
  var today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));if(startDate==null)startDate=today;
  if(startDate.isBefore(today)||startDate.isAfter(today.plusYears(1))||note==null||note.strip().isEmpty()||note.length()>500)throw bad("Ngày bắt đầu không được trong quá khứ/quá 1 năm; lý do cấp gói là bắt buộc (tối đa 500 ký tự).");
  int duration=days==null?p.getDurationDays():days;if(!"FREE".equals(p.getType())&&(duration<1||duration>3650))throw bad("Thời hạn 1–3650 ngày.");
  Instant start=startDate.equals(today)?Instant.now():startDate.atStartOfDay(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant();
  for(var old:subscriptions.findByHostIdAndRevokedAtIsNull(host)){if(old.getSupersededAt()==null||old.getSupersededAt().isAfter(start))old.setSupersededAt(start);old.setActiveHostId(null);}subscriptions.flush();
  var s=new HostSubscription();s.setHostId(host);s.setPlanId(p.getId());s.setPlanName(p.getName());s.setPlanType(p.getType());s.setPrice(p.getPrice());s.setSheetSync(p.isSheetSync());s.setUtilityBilling(p.isUtilityBilling());s.setEInvoice(p.isEInvoice());s.setRoomDeposit(p.isRoomDeposit());s.setMaxProperties(p.getMaxProperties());s.setMaxRooms(p.getMaxRooms());s.setMaxImages(p.getMaxImages());s.setStartsAt(start);s.setExpiresAt("FREE".equals(p.getType())?null:start.plus(Duration.ofDays(duration)));s.setGrantedBy(auth.getCurrentUser().getUserId());s.setNote(note.strip());subscriptions.saveAndFlush(s);events.publishEvent(new ViewingUpdates.Changed(host));return access(host);
 }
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
  events.publishEvent(new ViewingUpdates.Changed(host));
  return access(host);
 }
 @Transactional(readOnly=true) public Object history(int host){return subscriptions.findTop50ByHostIdOrderByIdDesc(host);}
 private Access freeAccess(){var p=plans.findByCode("FREE_DEFAULT").orElse(null);return new Access(p==null?null:p.getId(),"Free","FREE",null,null,Set.of(),p==null?"Đăng ký nhà trọ và quản lý phòng cơ bản.":p.getDescription(),p==null?null:p.getMaxProperties(),p==null?null:p.getMaxRooms(),p==null?null:p.getMaxImages());}
 @Transactional public void ensureFree(){if(plans.findByCode("FREE_DEFAULT").isEmpty()){var p=plans.findAll().stream().filter(row->"FREE".equals(row.getType())).findFirst().orElseGet(HostPlan::new);p.setCode("FREE_DEFAULT");p.setName("Free");p.setType("FREE");p.setPrice(BigDecimal.ZERO);p.setDurationDays(0);p.setActive(true);p.setDescription("Đăng ký nhà trọ, quản lý phòng và cập nhật trạng thái thủ công.");plans.saveAndFlush(p);}}
 @Transactional(readOnly=true) public Object overview(){var hosts=users.findByRoleAndStatusOrderByUserIdAsc(UserRole.ROOM_HOST,UserStatus.ACTIVE);var rows=hosts.stream().map(u->Map.of("id",u.getUserId(),"name",Objects.toString(u.getFullName(),""),"email",Objects.toString(u.getEmail(),""),"access",access(u.getUserId()))).toList();return Map.of("grantsTotal",subscriptions.count(),"offered",plans.findAll().stream().filter(HostPlan::isActive).count(),"hosts",rows,"history",subscriptions.findTop500ByOrderByIdDesc());}
 public void checkRooms(int owner){Integer limit=access(owner).maxRooms();if(limit!=null&&rooms.countByProperty_Owner_UserId(owner)>limit)throw bad("Đã vượt hạn mức "+limit+" phòng của gói. Vui lòng nâng cấp trước khi thêm phòng.");}
 public void checkProperty(int owner){Integer limit=access(owner).maxProperties();if(limit!=null&&registrations.findByUser_UserIdOrderByCreatedAtDesc(owner).stream().filter(r->r.getTargetPropertyId()==null&&r.getStatus()!=RegistrationStatus.REJECTED).count()>=limit)throw bad("Đã đạt hạn mức "+limit+" nhà trọ/hồ sơ của gói.");}
 public void checkImages(int owner,int count,int previous){Integer limit=access(owner).maxImages();if(limit!=null&&count>previous&&count>limit)throw bad("Gói hiện tại cho phép tối đa "+limit+" ảnh mỗi loại phòng.");}
 private static AppException bad(String message){return new AppException(message,HttpStatus.BAD_REQUEST);}
}
