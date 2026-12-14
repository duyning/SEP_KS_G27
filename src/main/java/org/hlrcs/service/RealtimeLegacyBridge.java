package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.repository.PropertyRepository;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import java.util.*;

/** Adapters collect metadata in the transaction; they never send on the request thread. */
@Component @RequiredArgsConstructor
public class RealtimeLegacyBridge {
    private final RealtimeOutbox outbox;
    private final org.hlrcs.repository.PostRepository posts;
    @EventListener public void viewing(ViewingUpdates.Changed event){if(event.type()!=null)outbox.record(event.type(),event.resourceId(),List.of("user:"+event.userId()));}
    @EventListener public void community(CommunityRealtimeEvent event){
        var scope=new HashSet<String>();
        // A moderator may hide a comment on an already hidden post. Do not reveal its id publicly.
        boolean publicAudience=event.publicAudience()&&(!"comments".equals(event.type())||event.postId()!=null&&posts.existsByPostIdAndStatus(event.postId(),org.hlrcs.entity.enums.PostStatus.APPROVED));
        if(publicAudience)scope.add("public");if(event.recipientId()!=null)scope.add("user:"+event.recipientId());if(event.staff())scope.add("operations");if(event.admin())scope.add("admin");
        String type=switch(event.type()){case "posts"->"community.post.updated";case "comments"->"community.comment.updated";case "notifications"->"notification.changed";case "reports","comment-reports"->"community.report.updated";default->"community.changed";};
        outbox.record(type,event.postId()==null?"feed":event.postId(),scope);
    }
    @EventListener public void messages(MessagingChanged event){outbox.record("message.created",event.conversationId(),List.of("user:"+event.firstUserId(),"user:"+event.secondUserId()));}
}
