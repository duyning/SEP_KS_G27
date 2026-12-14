package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.PropertyRegistration;
import org.springframework.stereotype.Component;
import java.util.*;

@Component @RequiredArgsConstructor
public class VerificationRealtime {
    private final RealtimeOutbox outbox;
    public void changed(PropertyRegistration row,Integer previousStaff){
        var scope=new HashSet<String>();scope.add("admin");scope.add("user:"+row.getUser().getUserId());
        if(previousStaff!=null)scope.add("user:"+previousStaff);
        if(row.getAssignedStaff()!=null)scope.add("user:"+row.getAssignedStaff().getUserId());
        outbox.record("property.verification.updated",row.getRegistrationId(),scope);
    }
}
