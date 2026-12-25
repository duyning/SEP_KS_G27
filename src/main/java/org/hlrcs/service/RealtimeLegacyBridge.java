/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cập nhật thời gian thực.
 * Phụ thuộc nội bộ gồm «PostRepository.java», «PropertyRepository.java», «RealtimeOutbox.java».
 * Điểm đọc đầu tiên gồm «RealtimeLegacyBridge», «viewing», «community», «messages».
 * RealtimeLegacyBridge.java · F01827 · docs/modules/M10.md. Bảng liên quan gồm posts. Điểm kích hoạt ngoài HTTP gồm RealtimeLegacyBridge.viewing, RealtimeLegacyBridge.community, RealtimeLegacyBridge.messages.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.PropertyRepository;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import java.util.*;

/* Cung cấp «RealtimeLegacyBridge» trong phạm vi cập nhật thời gian thực. */
/** Adapters collect metadata in the transaction; they never send on the request thread. */
@Component @RequiredArgsConstructor
public class RealtimeLegacyBridge {
    private final RealtimeOutbox outbox;
    private final org.hlrcs.repository.PostRepository posts;
    /*
     * Thao tác chính đi qua «event.type», «outbox.record», «event.resourceId», «event.userId».
     * Đầu vào gồm «event» · sự kiện (ViewingUpdates.Changed).
     */
    @EventListener public void viewing(ViewingUpdates.Changed event){if(event.type()!=null)outbox.record(event.type(),event.resourceId(),List.of("user:"+event.userId()));}
    /*
     * Thao tác chính đi qua «event.publicAudience», «event.type», «event.postId», «posts.existsByPostIdAndStatus», «scope.add».
     * Đầu vào gồm «event» · sự kiện (CommunityRealtimeEvent).
     * H08534 · posts.
     */
    @EventListener public void community(CommunityRealtimeEvent event){
        var scope=new HashSet<String>();
        // A moderator may hide a comment on an already hidden post. Do not reveal its id publicly.
        boolean publicAudience=event.publicAudience()&&(!"comments".equals(event.type())||event.postId()!=null&&posts.existsByPostIdAndStatus(event.postId(),org.hlrcs.entity.enums.PostStatus.APPROVED));
        if(publicAudience)scope.add("public");if(event.recipientId()!=null)scope.add("user:"+event.recipientId());if(event.staff())scope.add("operations");if(event.admin())scope.add("admin");
        String type=switch(event.type()){case "posts"->"community.post.updated";case "comments"->"community.comment.updated";case "notifications"->"notification.changed";case "reports","comment-reports"->"community.report.updated";default->"community.changed";};
        outbox.record(type,event.postId()==null?"feed":event.postId(),scope);
    }
    /*
     * Thao tác chính đi qua «outbox.record», «event.conversationId», «event.firstUserId», «event.secondUserId».
     * Đầu vào gồm «event» · sự kiện (MessagingChanged).
     */
    @EventListener public void messages(MessagingChanged event){outbox.record("message.created",event.conversationId(),List.of("user:"+event.firstUserId(),"user:"+event.secondUserId()));}
}
