package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.springframework.stereotype.Component;
import java.util.*;

@Component @RequiredArgsConstructor
public class ServiceRealtime {
    private final RealtimeOutbox outbox;
    private final ServicePublicationService publication;
    public boolean isPublic(org.hlrcs.entity.Service service){return service!=null&&publication.isPublic(service);}
    public void application(ServiceRegistration row){outbox.record("service.application.updated",row.getRegistrationId(),List.of("operations","user:"+row.getUser().getUserId()));}
    public void listing(org.hlrcs.entity.Service service,boolean previouslyPublic){var scope=new HashSet<String>();scope.add("operations");scope.add("user:"+service.getProvider().getUserId());if(previouslyPublic||isPublic(service))scope.add("public");outbox.record("service.listing.updated",service.getServiceId(),scope);}
    public void request(ServiceRequest row){outbox.record("service.request.updated",row.getRequestId(),List.of("user:"+row.getCustomer().getUserId(),"user:"+row.getService().getProvider().getUserId()));}
    public void complaint(ServiceComplaint row){outbox.record("service.complaint.updated",row.getComplaintId(),List.of("operations","user:"+row.getReporter().getUserId(),"user:"+row.getService().getProvider().getUserId()));}
    public void rating(ServiceRating row){var scope=new HashSet<String>();scope.add("user:"+row.getAuthor().getUserId());scope.add("user:"+row.getService().getProvider().getUserId());if(isPublic(row.getService()))scope.add("public");outbox.record("service.rating.updated",row.getService().getServiceId(),scope);}
}
