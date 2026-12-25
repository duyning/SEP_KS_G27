/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho dịch vụ · cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «RealtimeOutbox.java», «ServicePublicationService.java».
 * Được tham chiếu từ «ServiceComplaintService.java», «ServiceRatingService.java», «ServiceRegistrationService.java», «ServiceRequestService.java», «ServiceReviewService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceRealtime», «isPublic», «application», «listing», «request», «complaint», «rating».
 * ServiceRealtime.java · F01857 · docs/modules/M10.md.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.springframework.stereotype.Component;
import java.util.*;

/* Cung cấp «ServiceRealtime» trong phạm vi dịch vụ · cập nhật thời gian thực. */
@Component @RequiredArgsConstructor
public class ServiceRealtime {
    private final RealtimeOutbox outbox;
    private final ServicePublicationService publication;
    /*
     * Thao tác chính đi qua «publication.isPublic».
     * Đầu vào gồm «service» (org.hlrcs.entity.Service).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «ServiceComplaintService.review», «ServiceRealtime.listing», «ServiceRealtime.rating».
     */
    public boolean isPublic(org.hlrcs.entity.Service service){return service!=null&&publication.isPublic(service);}
    /*
     * Thao tác chính đi qua «outbox.record», «row.getRegistrationId», «row.getUser».
     * Đầu vào gồm «row» (ServiceRegistration).
     * Điểm gọi trong mã gồm «ServiceRegistrationService.cancel», «ServiceRegistrationService.change», «ServiceRegistrationService.submit».
     */
    public void application(ServiceRegistration row){outbox.record("service.application.updated",row.getRegistrationId(),List.of("operations","user:"+row.getUser().getUserId()));}
    /*
     * Thao tác chính đi qua «scope.add», «service.getProvider», «isPublic», «outbox.record», «service.getServiceId».
     * Đầu vào gồm «service» (org.hlrcs.entity.Service), «previouslyPublic» (boolean).
     * Điểm gọi trong mã gồm «ServiceComplaintService.review», «ServiceRegistrationService.remove», «ServiceReviewService.review».
     */
    public void listing(org.hlrcs.entity.Service service,boolean previouslyPublic){var scope=new HashSet<String>();scope.add("operations");scope.add("user:"+service.getProvider().getUserId());if(previouslyPublic||isPublic(service))scope.add("public");outbox.record("service.listing.updated",service.getServiceId(),scope);}
    /*
     * Thao tác chính đi qua «outbox.record», «row.getRequestId», «row.getCustomer», «row.getService».
     * Đầu vào gồm «row» (ServiceRequest).
     * Điểm gọi trong mã gồm «ServiceRequestService.submit», «ServiceRequestService.respond».
     */
    public void request(ServiceRequest row){outbox.record("service.request.updated",row.getRequestId(),List.of("user:"+row.getCustomer().getUserId(),"user:"+row.getService().getProvider().getUserId()));}
    /*
     * Thao tác chính đi qua «outbox.record», «row.getComplaintId», «row.getReporter», «row.getService».
     * Đầu vào gồm «row» (ServiceComplaint).
     * Điểm gọi trong mã gồm «ServiceComplaintService.submit», «ServiceComplaintService.event».
     */
    public void complaint(ServiceComplaint row){outbox.record("service.complaint.updated",row.getComplaintId(),List.of("operations","user:"+row.getReporter().getUserId(),"user:"+row.getService().getProvider().getUserId()));}
    /*
     * Thao tác chính đi qua «scope.add», «row.getAuthor», «row.getService», «isPublic», «outbox.record».
     * Đầu vào gồm «row» (ServiceRating).
     * Điểm gọi trong mã gồm «ServiceRatingService.submit», «ServiceRatingService.reply».
     */
    public void rating(ServiceRating row){var scope=new HashSet<String>();scope.add("user:"+row.getAuthor().getUserId());scope.add("user:"+row.getService().getProvider().getUserId());if(isPublic(row.getService()))scope.add("public");outbox.record("service.rating.updated",row.getService().getServiceId(),scope);}
}
