/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «HostApplicationIdentityRepository.java», «HostApplicationRepository.java», «ModerationLogRepository.java», «UserRepository.java», «AuthService.java», «NoticeService.java».
 * Được tham chiếu từ «HostApplicationController.java», «HostViewingController.java», «HostOnboardingService.java», «ViewingService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostApplicationService», «Submission», «Decision», «View», «view», «current», «submit».
 * HostApplicationService.java · F01773 · docs/modules/M04.md. Bảng liên quan gồm host_application_identity, host_applications, users, moderation_logs.
 */
package org.hlrcs.service;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.repository.*;
import org.hlrcs.exception.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.*;
import java.time.LocalDateTime;
import java.util.*;
/* Cung cấp «HostApplicationService» trong phạm vi chủ trọ · dịch vụ. */
@Service @RequiredArgsConstructor
public class HostApplicationService {
 private final RealtimeOutbox realtime;
 private final NoticeService notices;
 private final AuthService auth;
 private final UserRepository users;
 private final HostApplicationRepository applications;
 private final ModerationLogRepository logs;
 private final HostApplicationIdentityRepository identities;
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Submission». */
 public record Submission(@Size(max=100) String targetCommune,@Size(max=100) String expectedScale,@Size(max=1000) String introduction,@NotNull @AssertTrue Boolean agreementAccepted,Long version,@Size(max=40) String applicantCapacity,@Size(max=30) String rentalExperience,@Size(max=7_000_000) String identityImage,@Size(max=7_000_000) String identityBackImage) {}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Decision». */
 public record Decision(@NotBlank @Pattern(regexp="APPROVED|NEEDS_CHANGES|REJECTED") String decision,@Size(max=2000) String note,Boolean allowResubmit,@NotNull Long version,@Size(max=8) List<@NotBlank String> requestedFields) {}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «View». */
 public record View(Integer id,Integer userId,String userName,String userPhone,String userEmail,String targetCommune,String expectedScale,String introduction,String status,boolean allowResubmit,String reviewerNote,String reviewedBy,LocalDateTime submittedAt,LocalDateTime reviewedAt,LocalDateTime updatedAt,Long version,List<String> requestedFields,String applicantCapacity,String rentalExperience,boolean hasIdentityImage,boolean userPhoneVerified,boolean hasIdentityBackImage) {}
 /*
  * Thao tác chính đi qua «a.getUser», «a.getId», «u.getUserId», «u.getFullName», «u.getPhoneNumber».
  * Đầu vào gồm «a» (HostApplication).
  * Trả về «View».
  * Điểm gọi trong mã gồm «HostApplicationService.submit», «HostApplicationService.detail», «HostApplicationService.review».
  * H08027 · host_application_identity.
  */
 private View view(HostApplication a){var u=a.getUser();return new View(a.getId(),u.getUserId(),u.getFullName(),u.getPhoneNumber(),u.getEmail(),a.getTargetCommune(),a.getExpectedScale(),a.getIntroduction(),a.getStatus(),a.isAllowResubmit(),a.getReviewerNote(),a.getReviewedBy()==null?null:a.getReviewedBy().getFullName(),a.getSubmittedAt(),a.getReviewedAt(),a.getUpdatedAt(),a.getVersion(),a.getRequestedFields()==null||a.getRequestedFields().isBlank()?List.of():List.of(a.getRequestedFields().split(",")),a.getApplicantCapacity(),a.getRentalExperience(),identities.existsById(a.getId()),u.getPhoneVerifiedAt()!=null,identities.existsByApplicationIdAndBackContentIsNotNull(a.getId()));}
 /*
  * Thao tác chính đi qua «applications.findByUser_UserId», «auth.getCurrentUser».
  * Trả về «View».
  * Thực thi trong transaction chỉ đọc.
  * Điểm gọi trong mã gồm «HostApplicationController.current», «HostOnboardingService.current».
  * H08028 · host_applications.
  */
 @Transactional(readOnly=true) public View current(){return applications.findByUser_UserId(auth.getCurrentUser().getUserId()).map(this::view).orElse(null);}
 /*
  * Thao tác chính đi qua «submit».
  * Đầu vào gồm «input» (Submission).
  * Trả về «View».
  * Thực thi trong transaction do Spring quản lý.
  * Điểm gọi trong mã gồm «HostApplicationController.submit», «HostApplicationService.submit», «HostApplicationService.submitCombined».
  */
 @Transactional public View submit(Submission input){
  return submit(input,false);
 }
 /*
  * Thao tác chính đi qua «submit».
  * Đầu vào gồm «input» (Submission).
  * Trả về «View».
  * Thực thi trong transaction do Spring quản lý.
  * Điểm gọi trong mã gồm «HostOnboardingService.submit».
  */
 @Transactional public View submitCombined(Submission input){return submit(input,true);}
 /*
  * Thao tác chính đi qua «auth.getCurrentUser», «users.findForRegistrationUpdate», «me.getUserId», «user.getRole», «user.getStatus».
  * Đầu vào gồm «input» (Submission), «combined» (boolean).
  * Trả về «View».
  * Có nhánh phát sinh «AppException», «BadRequestException».
  * Điểm dừng trong thân hàm gồm «(user.getRole() != UserRole.USER || user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ», «(!Boolean.TRUE.equals(input.agreementAccepted())) → dừng bằng ngoại lệ», «(!(combined ? Set.of(…, …, …, …) : Set.of(…, …)).contains(a.getStatus()) || !a.isAllowResubmit()) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostApplicationController.submit», «HostApplicationService.submit», «HostApplicationService.submitCombined».
  * H08031 · users, host_applications, host_application_identity.
  */
 private View submit(Submission input,boolean combined){
  var me=auth.getCurrentUser();var user=users.findForRegistrationUpdate(me.getUserId()).orElseThrow();
  if(user.getRole()!=UserRole.USER||user.getStatus()!=UserStatus.ACTIVE)throw new AppException("Chỉ người dùng đang hoạt động mới có thể đăng ký làm chủ trọ.",HttpStatus.FORBIDDEN);
  if(user.getFullName()==null||user.getFullName().isBlank()||user.getPhoneNumber()==null||!user.getPhoneNumber().matches("^(0|\\+84)[35789][0-9]{8}$"))throw new BadRequestException("Vui lòng cập nhật họ tên và số điện thoại hợp lệ tại Hồ sơ cá nhân trước khi đăng ký.");
  if(!Boolean.TRUE.equals(input.agreementAccepted()))throw new BadRequestException("Vui lòng đồng ý quy chế đối tác.");
  var image=HostIdentityImages.parse(input.identityImage());
  var backImage=HostIdentityImages.parse(input.identityBackImage());
  var existing=applications.findByUser_UserId(user.getUserId());
  HostApplication a=existing.orElseGet(HostApplication::new);
  if(existing.isPresent()){
   if(!(combined?Set.of("PENDING_REVIEW","NEEDS_CHANGES","REJECTED","MERGED"):Set.of("NEEDS_CHANGES","REJECTED")).contains(a.getStatus())||!a.isAllowResubmit())throw new AppException("Hồ sơ hiện tại không thể gửi thêm hoặc chỉnh sửa.",HttpStatus.CONFLICT);
   if(!Objects.equals(a.getVersion(),input.version()))throw new AppException("Hồ sơ đã thay đổi. Vui lòng tải lại trang trước khi gửi.",HttpStatus.CONFLICT);
  }
  var savedIdentity=a.getId()==null?null:identities.findById(a.getId()).orElse(null);
  if(image==null&&savedIdentity==null)throw new BadRequestException("Vui lòng cung cấp ảnh mặt trước CCCD.");
  if(backImage==null&&(savedIdentity==null||savedIdentity.getBackContent()==null))throw new BadRequestException("Vui lòng cung cấp ảnh mặt sau CCCD.");
  a.setUser(user);a.setIntroduction(input.introduction()==null?"":input.introduction().strip());a.setAgreementAccepted(true);a.setStatus("PENDING_REVIEW");a.setSubmittedAt(LocalDateTime.now());a.setUpdatedAt(LocalDateTime.now());a.setReviewedBy(null);a.setReviewedAt(null);a.setReviewerNote(null);a.setRequestedFields(null);a.setAllowResubmit(true);
  applications.saveAndFlush(a);
  realtime.record("host.application.updated",a.getId(),List.of("operations","user:"+a.getUser().getUserId()));
  if(combined){a.setStatus("MERGED");applications.saveAndFlush(a);}
  if(image!=null||backImage!=null){var document=savedIdentity==null?new HostApplicationIdentity():savedIdentity;document.setApplication(a);if(image!=null){document.setContentType(image.contentType());document.setContent(image.bytes());}if(backImage!=null){document.setBackContentType(backImage.contentType());document.setBackContent(backImage.bytes());}document.setUploadedAt(LocalDateTime.now());identities.saveAndFlush(document);}
  return view(a);
 }
 /*
  * Thao tác chính đi qua «identity».
  * Đầu vào gồm «id» · định danh (Integer).
  * Trả về «IdentityContent».
  * Thực thi trong transaction chỉ đọc.
  * Điểm gọi trong mã gồm «HostApplicationController.identity», «HostApplicationService.identity».
  */
 @Transactional(readOnly=true) public IdentityContent identity(Integer id){return identity(id,"front");}
 /*
  * Thao tác chính đi qua «auth.getCurrentUser», «applications.findById», «me.getStatus», «me.getUserId», «a.getUser».
  * Đầu vào gồm «id» · định danh (Integer), «side» (String).
  * Trả về «IdentityContent».
  * Thực thi trong transaction chỉ đọc.
  * Có nhánh phát sinh «AppException», «BadRequestException», «ResourceNotFoundException».
  * Điểm dừng trong thân hàm gồm «(!Set.of(…, …).contains(side)) → dừng bằng ngoại lệ», «(image.getBackContent() == null) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostApplicationController.identity», «HostApplicationService.identity».
  * H08033 · host_applications, host_application_identity.
  */
 @Transactional(readOnly=true) public IdentityContent identity(Integer id,String side){
  var me=auth.getCurrentUser();var a=applications.findById(id).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy hồ sơ."));
  if(me.getStatus()!=UserStatus.ACTIVE||(!me.getUserId().equals(a.getUser().getUserId())&&!Set.of(UserRole.STAFF,UserRole.ADMIN).contains(me.getRole())))throw new AppException("Bạn không có quyền xem ảnh định danh này.",HttpStatus.FORBIDDEN);
  var image=identities.findById(id).orElseThrow(()->new ResourceNotFoundException("Hồ sơ này chưa có ảnh định danh"));
  if(!Set.of("front","back").contains(side))throw new BadRequestException("Mặt CCCD không hợp lệ.");
  if("back".equals(side)){
   if(image.getBackContent()==null)throw new ResourceNotFoundException("Hồ sơ này chưa có ảnh mặt sau CCCD.");
   return new IdentityContent(image.getBackContentType(),image.getBackContent());
  }
  return new IdentityContent(image.getContentType(),image.getContent());
 }
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý định danh. */
 public record IdentityContent(String contentType,byte[] content) {}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Stats». */
 public record Stats(long total,long pending,long needsChanges,long approved,long rejected) {}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Queue». */
 public record Queue(List<View> content,long totalElements,int totalPages,int number,int size,Stats stats) {}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Event». */
 public record Event(String action,String note,String reviewer,LocalDateTime createdAt) {}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Detail». */
 public record Detail(View application,List<Event> history) {}
 /*
  * Thao tác chính đi qua «applications.findById», «logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc», «view».
  * Đầu vào gồm «id» · định danh (Integer).
  * Trả về «Detail».
  * Thực thi trong transaction chỉ đọc.
  * Điểm gọi trong mã gồm «HostApplicationController.detail».
  * H08034 · host_applications, moderation_logs.
  */
 @Transactional(readOnly=true) public Detail detail(Integer id){
  var a=applications.findById(id).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy hồ sơ đăng ký chủ trọ"));
  var history=logs.findByTargetTypeAndTargetIdOrderByCreatedAtDesc("HOST_APPLICATION",id).stream().map(log->new Event(log.getAction(),log.getNote(),log.getStaff().getFullName(),log.getCreatedAt())).toList();
  return new Detail(view(a),history);
 }
 /*
  * Thao tác chính đi qua «predicates.add», «cb.notEqual», «root.get», «status.equals», «cb.equal».
  * Đầu vào gồm «status» · trạng thái (String), «search» (String), «sort» (String), «page» · trang kết quả (int), «size» · kích thước (int).
  * Trả về «Queue».
  * Thực thi trong transaction chỉ đọc.
  * Có nhánh phát sinh «BadRequestException».
  * Điểm dừng trong thân hàm gồm «(status != null && !Set.of(…, …, …, …, …, …).contains(status)) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostApplicationController.queue».
  * H08035 · host_applications.
  */
 @Transactional(readOnly=true) public Queue queue(String status,String search,String sort,int page,int size){
  if(status!=null&&!Set.of("ALL","PENDING_REVIEW","NEEDS_CHANGES","APPROVED","REJECTED","PROCESSED").contains(status))throw new BadRequestException("Trạng thái bộ lọc không hợp lệ");
  org.springframework.data.jpa.domain.Specification<HostApplication> spec=(root,query,cb)->{
   var predicates=new ArrayList<jakarta.persistence.criteria.Predicate>();
   predicates.add(cb.notEqual(root.get("status"),"MERGED"));
   if("PROCESSED".equals(status))predicates.add(root.get("status").in("APPROVED","REJECTED"));
   else if(status!=null&&!status.equals("ALL"))predicates.add(cb.equal(root.get("status"),status));
   if(search!=null&&!search.isBlank()){
    String term=search.strip().toLowerCase(java.util.Locale.ROOT);
    if(term.matches("hreg-[0-9]+")){
     try{predicates.add(cb.equal(root.get("id"),Integer.parseInt(term.substring(5))));}catch(NumberFormatException ex){predicates.add(cb.disjunction());}
    }else{
     String escaped="%"+term.replace("!","!!").replace("%","!%").replace("_","!_")+"%";
     var user=root.join("user");
     predicates.add(cb.or(cb.like(cb.lower(user.get("fullName")),escaped,'!'),cb.like(cb.lower(user.get("email")),escaped,'!'),cb.like(cb.lower(user.get("phoneNumber")),escaped,'!')));
    }
   }
   return cb.and(predicates.toArray(jakarta.persistence.criteria.Predicate[]::new));
  };
  var ordering=switch(sort==null?"NEWEST":sort){case "NEWEST"->Sort.by("submittedAt").descending();case "OLDEST"->Sort.by("submittedAt");case "UPDATED"->Sort.by("updatedAt").descending();case "NAME_ASC"->Sort.by("user.fullName");default->throw new BadRequestException("Thứ tự sắp xếp không hợp lệ");};
  var result=applications.findAll(spec,PageRequest.of(Math.max(0,page),Math.max(1,Math.min(size,50)),ordering.and(Sort.by("id"))));
  var stats=new Stats(applications.count()-applications.countByStatus("MERGED"),applications.countByStatus("PENDING_REVIEW"),applications.countByStatus("NEEDS_CHANGES"),applications.countByStatus("APPROVED"),applications.countByStatus("REJECTED"));
  return new Queue(result.map(this::view).getContent(),result.getTotalElements(),result.getTotalPages(),result.getNumber(),result.getSize(),stats);
 }
 /*
  * Thao tác chính đi qua «auth.getCurrentUser», «applications.findForReview», «a.getUser», «reviewer.getUserId», «a.getStatus».
  * Đầu vào gồm «id» · định danh (Integer), «input» (Decision).
  * Trả về «View».
  * Thực thi trong transaction do Spring quản lý.
  * Có nhánh phát sinh «AppException», «BadRequestException».
  * Điểm dừng trong thân hàm gồm «(a.getUser().getUserId().equals(reviewer.getUserId())) → dừng bằng ngoại lệ», «(!a.getStatus().equals(…) || !Objects.equals(a.getVersion(), input.version())) → dừng bằng ngoại lệ», «(owner.getRole() != UserRole.USER || owner.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «HostApplicationController.review».
  * H08036 · host_applications, users, moderation_logs.
  */
 @Transactional public View review(Integer id,Decision input){
  var reviewer=auth.getCurrentUser();
  var a=applications.findForReview(id).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy đơn đăng ký chủ trọ"));
  if(a.getUser().getUserId().equals(reviewer.getUserId()))throw new AppException("Không thể tự xét duyệt hồ sơ của mình.",HttpStatus.FORBIDDEN);
  if(!a.getStatus().equals("PENDING_REVIEW")||!Objects.equals(a.getVersion(),input.version()))throw new AppException("Hồ sơ đã được xử lý hoặc đã thay đổi. Vui lòng tải lại.",HttpStatus.CONFLICT);
  var owner=users.findForRegistrationUpdate(a.getUser().getUserId()).orElseThrow();
  if(owner.getRole()!=UserRole.USER||owner.getStatus()!=UserStatus.ACTIVE)throw new AppException("Tài khoản đăng ký không còn đủ điều kiện xét duyệt.",HttpStatus.CONFLICT);
  if(!input.decision().equals("APPROVED")&&(input.note()==null||input.note().isBlank()))throw new BadRequestException("Vui lòng nêu rõ lý do hoặc yêu cầu bổ sung.");
  var fields=input.requestedFields()==null?List.<String>of():input.requestedFields().stream().distinct().toList();
  if(fields.size()>8||!Set.of("targetCommune","expectedScale","introduction","accPhone","accFullName","accEmail","applicantCapacity","rentalExperience","identityImage").containsAll(fields))throw new BadRequestException("Mục yêu cầu bổ sung không hợp lệ");
  a.setRequestedFields(input.decision().equals("NEEDS_CHANGES")?String.join(",",fields):null);
  a.setStatus(input.decision());a.setReviewerNote(input.note()==null?null:input.note().strip());a.setReviewedBy(reviewer);a.setReviewedAt(LocalDateTime.now());a.setUpdatedAt(LocalDateTime.now());a.setAllowResubmit(!input.decision().equals("APPROVED")&&!Boolean.FALSE.equals(input.allowResubmit()));
  if(input.decision().equals("APPROVED")){owner.setRole(UserRole.ROOM_HOST);users.save(owner);}
  logs.save(ModerationLog.builder().staff(reviewer).targetType("HOST_APPLICATION").targetId(id).action(input.decision()).note(a.getReviewerNote()).build());
  notices.send(a.getUser(),"APPLICATION",a.getStatus().equals("NEEDS_CHANGES")?"NEEDS_SUPPLEMENT":a.getStatus(),"Đăng ký chủ trọ",a.getReviewerNote(),null,"/become-host",id,null,null);
  applications.saveAndFlush(a);realtime.record("host.application.updated",a.getId(),List.of("operations","user:"+a.getUser().getUserId()));return view(a);
 }
}
