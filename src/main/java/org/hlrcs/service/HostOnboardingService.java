/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho chủ trọ · đăng ký mới · dịch vụ.
 * Phụ thuộc nội bộ gồm «PropertyRegistrationRequest.java», «PropertyRegistrationResponse.java», «Service.java», «HostApplicationRepository.java», «PropertyDocumentRepository.java», «PropertyRegistrationRepository.java», «UserRepository.java».
 * Được tham chiếu từ «HostOnboardingController.java», «StaffService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostOnboardingService», «Current», «current», «submit», «requireOwned», «requirePhoto», «applicantNote».
 * HostOnboardingService.java · F01776 · docs/modules/M04.md. Bảng liên quan gồm property_registrations, users, property_documents, host_applications.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.PropertyRegistrationRequest;
import org.hlrcs.dto.response.PropertyRegistrationResponse;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.*;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;

/* Cung cấp «HostOnboardingService» trong phạm vi chủ trọ · đăng ký mới · dịch vụ. */
/** A single property decision also grants the applicant host access. */
@Service @RequiredArgsConstructor
public class HostOnboardingService {
    private final AuthService auth;
    private final UserRepository users;
    private final HostApplicationRepository applications;
    private final HostApplicationIdentityRepository identities;
    private final PropertyRegistrationRepository registrations;
    private final PropertyDocumentRepository documents;
    private final HostApplicationService accounts;
    private final PropertyRegistrationService properties;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Current». */
    public record Current(HostApplicationService.View account, PropertyRegistrationResponse registration) {}
    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «registrations.findByUser_UserIdOrderByCreatedAtDesc», «user.getUserId», «accounts.current», «latest.map».
     * Trả về «Current».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostOnboardingController.current».
     * H08041 · property_registrations.
     */
    @Transactional(readOnly=true)
    public Current current() {
        var user=auth.getCurrentUser();
        var latest=registrations.findByUser_UserIdOrderByCreatedAtDesc(user.getUserId()).stream().filter(PropertyRegistration::isHostOnboarding).findFirst();
        return new Current(accounts.current(),latest.map(PropertyRegistrationResponse::from).orElse(null));
    }
    /*
     * Thao tác chính đi qua «users.findForRegistrationUpdate», «auth.getCurrentUser», «owner.getStatus», «owner.getRole», «registrations.findByUser_UserIdOrderByCreatedAtDesc».
     * Đầu vào gồm «account» (HostApplicationService.Submission), «details» (PropertyRegistrationRequest), «photos» (List<MultipartFile>), «ownership» (MultipartFile), «fireSafety» (MultipartFile).
     * Trả về «PropertyRegistrationResponse».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(owner.getStatus() != UserStatus.ACTIVE || owner.getRole() != UserRole.USER) → dừng bằng ngoại lệ», «(registrations.findByUser_UserIdOrderByCreatedAtDesc(owner.getUserId()).stream().anyMatch((r)->r.isHostOnboarding())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «HostOnboardingController.submit».
     * H08042 · users, property_registrations.
     */
    @Transactional(rollbackFor=Exception.class,isolation=org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public PropertyRegistrationResponse submit(HostApplicationService.Submission account,PropertyRegistrationRequest details,
            List<MultipartFile> photos,MultipartFile ownership,MultipartFile fireSafety) throws IOException {
        var owner=users.findForRegistrationUpdate(auth.getCurrentUser().getUserId()).orElseThrow();
        if(owner.getStatus()!=UserStatus.ACTIVE||owner.getRole()!=UserRole.USER)
            throw new AppException("Chủ trọ đã được cấp quyền vui lòng dùng Đăng ký nhà trọ trong Host Portal.",HttpStatus.FORBIDDEN);
        if(registrations.findByUser_UserIdOrderByCreatedAtDesc(owner.getUserId()).stream().anyMatch(r->r.isHostOnboarding()))
            throw new AppException("Bạn đã có hồ sơ đăng ký. Vui lòng theo dõi hoặc bổ sung hồ sơ hiện tại.",HttpStatus.CONFLICT);
        accounts.submitCombined(account);
        return properties.submitOnboarding(details,photos,ownership,fireSafety);
    }
    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «registrations.findById», «r.isHostOnboarding», «r.getUser», «me.getUserId».
     * Đầu vào gồm «id» · định danh (Integer).
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostOnboardingController.edit», «HostOnboardingController.resubmit», «HostOnboardingService.requirePhoto».
     * H08043 · property_registrations.
     */
    @Transactional(readOnly=true)
    public void requireOwned(Integer id) {
        var me=auth.getCurrentUser();
        registrations.findById(id).filter(r->r.isHostOnboarding()&&r.getUser().getUserId().equals(me.getUserId()))
                .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy hồ sơ đăng ký của bạn."));
    }
    /*
     * Thao tác chính đi qua «documents.findById», «requireOwned», «file.getRegistration».
     * Đầu vào gồm «id» · định danh (Integer).
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «HostOnboardingController.photo».
     * H08044 · property_documents.
     */
    @Transactional(readOnly=true)
    public void requirePhoto(Integer id) {
        var file=documents.findById(id).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy ảnh."));
        requireOwned(file.getRegistration().getRegistrationId());
    }
    /*
     * Thao tác chính đi qua «registration.isHostOnboarding», «applications.findByUser_UserId», «registration.getUser».
     * Đầu vào gồm «registration» (PropertyRegistration).
     * Trả về «String».
     * Điểm gọi trong mã gồm «StaffService.detail».
     * H08045 · host_applications.
     */
    public String applicantNote(PropertyRegistration registration){
        return registration.isHostOnboarding()?applications.findByUser_UserId(registration.getUser().getUserId()).map(HostApplication::getIntroduction).orElse(""):null;
    }
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý chủ trọ · tài khoản. */
    public record HostAccountApplication(String userName,String email,String phone,String currentRole,boolean phoneVerified,
            boolean agreementAccepted,LocalDateTime submittedAt,String introduction) {}
    /*
     * Thao tác chính đi qua «registration.isHostOnboarding», «applications.findByUser_UserId», «registration.getUser», «application.getUser», «user.getFullName».
     * Đầu vào gồm «registration» (PropertyRegistration).
     * Trả về «HostAccountApplication» với các giá trị trực tiếp như «null».
     * Điểm dừng trong thân hàm gồm «(!registration.isHostOnboarding()) → trả về sớm».
     * Điểm gọi trong mã gồm «StaffService.detail».
     * H08046 · host_applications.
     */
    public HostAccountApplication accountApplication(PropertyRegistration registration){
        if(!registration.isHostOnboarding())return null;
        return applications.findByUser_UserId(registration.getUser().getUserId()).map(application->{
            var user=application.getUser();return new HostAccountApplication(user.getFullName(),user.getEmail(),user.getPhoneNumber(),
                    user.getRole().name(),user.getPhoneVerifiedAt()!=null,application.isAgreementAccepted(),application.getSubmittedAt(),application.getIntroduction());
        }).orElse(null);
    }
    // Called inside the property review transaction, after the full dossier was checked.
    /*
     * Thao tác chính đi qua «registration.isHostOnboarding», «owner.getRole», «owner.getStatus», «applications.findByUser_UserId», «owner.getUserId».
     * Đầu vào gồm «registration» (PropertyRegistration), «owner» (User), «reviewer» (User).
     * Có nhánh phát sinh «AppException», «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(!registration.isHostOnboarding()) → trả về sớm», «(owner.getRole() != UserRole.USER || owner.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «StaffService.publishApprovedProperty».
     * H08047 · host_applications, property_documents, host_application_identity.
     */
    public void approve(PropertyRegistration registration,User owner,User reviewer) {
        if(!registration.isHostOnboarding())return;
        /* Ràng buộc về trạng thái hiện tại. Nếu nhánh này chạy, ngoại lệ ngăn bước identity.setContentType phía dưới. */
        if(owner.getRole()!=UserRole.USER||owner.getStatus()!=UserStatus.ACTIVE)
            throw new AppException("Tài khoản không còn đủ điều kiện cấp quyền chủ trọ.",HttpStatus.CONFLICT);
        var account=applications.findByUser_UserId(owner.getUserId()).filter(a->"MERGED".equals(a.getStatus()))
                .orElseThrow(()->new BadRequestException("Không tìm thấy thông tin cấp quyền trong hồ sơ gộp."));
        var files=documents.findByRegistration_RegistrationId(registration.getRegistrationId());
        if(!account.isAgreementAccepted()||files.stream().noneMatch(f->"FIRE_SAFETY".equals(f.getDocumentType())&&f.getArchivedAt()==null))
            throw new BadRequestException("Hồ sơ cần đủ cam kết và tài liệu PCCC trước khi phê duyệt.");
        var front=files.stream().filter(f->"ID_CARD".equals(f.getDocumentType())&&f.getArchivedAt()==null).findFirst().orElseThrow();
        var back=files.stream().filter(f->"ID_CARD_BACK".equals(f.getDocumentType())&&f.getArchivedAt()==null).findFirst()
                .orElseThrow(()->new BadRequestException("Hồ sơ cần đủ hai mặt CCCD trước khi phê duyệt."));
        // Revalidate identity images, including replacements submitted during supplementation.
        for(var file:List.of(front,back)) HostIdentityImages.parse("data:"+file.getContentType()+";base64,"+Base64.getEncoder().encodeToString(file.getFileContent()));
        var identity=identities.findById(account.getId()).orElseThrow();
        identity.setContentType(front.getContentType());identity.setContent(front.getFileContent().clone());
        identity.setBackContentType(back.getContentType());identity.setBackContent(back.getFileContent().clone());
        identities.save(identity);
        account.setStatus("APPROVED");account.setReviewedBy(reviewer);account.setReviewedAt(LocalDateTime.now());account.setUpdatedAt(LocalDateTime.now());
        account.setReviewerNote("Đã duyệt cùng hồ sơ nhà trọ đầu tiên.");account.setAllowResubmit(false);account.setRequestedFields(null);
        applications.save(account);
        owner.setRole(UserRole.ROOM_HOST);users.save(owner);
    }
}
