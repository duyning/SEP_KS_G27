/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhắn tin · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «UserStatus.java», «DirectConversationRepository.java», «DirectMessageRepository.java», «UserRepository.java», «AuthService.java», «MessagingMediaService.java».
 * Được tham chiếu từ «MessagingController.java», «MessagingHubController.java», «BillingEmailService.java», «IncidentReportService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MessagingService», «Context», «Reference», «Peer», «Reply», «Message», «Conversation».
 * MessagingService.java · F01794 · docs/modules/M13.md. Bảng liên quan gồm messaging_conversations, messaging_messages, users.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;

/* Cung cấp «MessagingService» trong phạm vi nhắn tin · dịch vụ. */
@Service @RequiredArgsConstructor
public class MessagingService {
    private final DirectConversationRepository conversations;
    private final DirectMessageRepository messages;
    private final UserRepository users;
    private final AuthService auth;
    private final ApplicationEventPublisher events;
    private final List<MessagingContextResolver> resolvers;
    private final MessagingMediaService media;

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Context». */
    public record Context(String kind,Integer referenceId) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Reference». */
    public record Reference(String kind,Integer referenceId,String title,String url,boolean available,Integer imageId,String subtitle) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Peer». */
    public record Peer(Integer id,String name,boolean active) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Reply». */
    public record Reply(Long id,long sequence,Integer senderId,String senderName,String content) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý tin nhắn. */
    public record Message(Long id,long sequence,Integer senderId,String clientMessageId,String content,LocalDateTime createdAt,Reference context,Reply replyTo,List<MessagingMediaService.Attachment> attachments) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý hội thoại. */
    public record Conversation(Long id,Peer peer,long unreadCount,long lastSequence,long readSequence,long peerReadSequence,
                               String lastMessage,LocalDateTime updatedAt) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Opened». */
    public record Opened(Conversation conversation,Reference context) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Inbox». */
    public record Inbox(List<Conversation> items,boolean hasMore,long unreadCount) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «History». */
    public record History(Conversation conversation,List<Message> items,boolean hasMore) {}

    /*
     * Thao tác chính đi qua «auth.getCurrentUser», «user.getStatus».
     * Trả về «User» với các giá trị trực tiếp như «user».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(user.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingService.open», «MessagingService.inbox», «MessagingService.history».
     */
    private User viewer() {
        User user=auth.getCurrentUser();
        if(user.getStatus()!=UserStatus.ACTIVE) throw new AppException("Tài khoản không hoạt động.",HttpStatus.FORBIDDEN);
        return user;
    }
    /*
     * Thao tác chính đi qua «conversations.lock», «conversations.findById», «c.getLowUser», «c.getHighUser».
     * Đầu vào gồm «id» · định danh (Long), «viewer» (Integer), «lock» (boolean).
     * Trả về «DirectConversation» với các giá trị trực tiếp như «c».
     * Có nhánh phát sinh «ResourceNotFoundException».
     * Điểm dừng trong thân hàm gồm «(!c.getLowUser().getUserId().equals(viewer) && !c.getHighUser().getUserId().equals(viewer)) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingService.history», «MessagingService.send», «MessagingService.attachment».
     * H08217 · messaging_conversations.
     */
    private DirectConversation owned(Long id,Integer viewer,boolean lock) {
        var c=(lock?conversations.lock(id):conversations.findById(id)).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy hội thoại."));
        if(!c.getLowUser().getUserId().equals(viewer)&&!c.getHighUser().getUserId().equals(viewer))
            throw new ResourceNotFoundException("Không tìm thấy hội thoại.");
        return c;
    }
    /*
     * Thao tác chính đi qua «c.getLowUser».
     * Đầu vào gồm «c» (DirectConversation), «id» · định danh (Integer).
     * Trả về «boolean».
     * Điểm gọi trong mã gồm «MessagingService.peer», «MessagingService.read», «MessagingService.markRead».
     */
    private boolean low(DirectConversation c,Integer id){return c.getLowUser().getUserId().equals(id);}
    /*
     * Thao tác chính đi qua «low», «c.getHighUser», «c.getLowUser».
     * Đầu vào gồm «c» (DirectConversation), «id» · định danh (Integer).
     * Trả về «User».
     * Điểm gọi trong mã gồm «MessagingService.view», «MessagingService.history», «MessagingService.send».
     */
    private User peer(DirectConversation c,Integer id){return low(c,id)?c.getHighUser():c.getLowUser();}
    /*
     * Thao tác chính đi qua «low», «c.getLowReadSequence», «c.getHighReadSequence».
     * Đầu vào gồm «c» (DirectConversation), «id» · định danh (Integer).
     * Trả về «long».
     * Điểm gọi trong mã gồm «MessagingService.view», «MessagingService.markRead».
     */
    private long read(DirectConversation c,Integer id){return low(c,id)?c.getLowReadSequence():c.getHighReadSequence();}
    /*
     * Thao tác chính đi qua «peer», «c.getId», «other.getUserId», «other.getFullName», «other.getStatus».
     * Đầu vào gồm «c» (DirectConversation), «id» · định danh (Integer).
     * Trả về «Conversation».
     * Điểm gọi trong mã gồm «MessagingService.open», «MessagingService.inbox», «MessagingService.history».
     * H08221 · messaging_messages.
     */
    private Conversation view(DirectConversation c,Integer id) {
        User other=peer(c,id);
        return new Conversation(c.getId(),new Peer(other.getUserId(),other.getFullName()==null?"Tài khoản":other.getFullName(),other.getStatus()==UserStatus.ACTIVE),
                messages.unreadIn(c.getId(),id,read(c,id)),c.getLastSequence(),read(c,id),read(c,other.getUserId()),
                messages.findFirstByConversation_IdOrderBySequenceNumberDesc(c.getId()).map(m->m.getContent().isEmpty()?"Đã gửi tệp đính kèm":m.getContent()).orElse("Chưa có tin nhắn"),c.getUpdatedAt());
    }
    /*
     * Thao tác chính đi qua «context.referenceId», «resolvers.stream», «r.kind», «context.kind».
     * Đầu vào gồm «context» · ngữ cảnh (Context), «viewer» (Integer), «peer» (Integer), «sending» (boolean).
     * Trả về «Reference» với các giá trị trực tiếp như «null».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(context == null) → trả về sớm», «(context.referenceId() == null || context.referenceId() < 1) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingService.message», «MessagingService.open», «MessagingService.send».
     */
    private Reference reference(Context context,Integer viewer,Integer peer,boolean sending) {
        if(context==null)return null;
        if(context.referenceId()==null||context.referenceId()<1)throw new BadRequestException("Tham chiếu không hợp lệ.");
        return resolvers.stream().filter(r->r.kind().equals(context.kind())).findFirst()
                .orElseThrow(()->new BadRequestException("Loại tham chiếu chưa được hỗ trợ.")).resolve(context.referenceId(),viewer,peer,sending);
    }
    /*
     * Thao tác chính đi qua «m.getReplyTo», «parent.getId», «parent.getSequenceNumber», «parent.getSender», «parent.getContent».
     * Đầu vào gồm «m» (DirectMessage), «viewer» (Integer), «other» (Integer).
     * Trả về «Message».
     * Điểm gọi trong mã gồm «MessagingService.history», «MessagingService.send», «MessagingService.searchMessages».
     */
    private Message message(DirectMessage m,Integer viewer,Integer other) {
        var parent=m.getReplyTo();
        var reply=parent==null?null:new Reply(parent.getId(),parent.getSequenceNumber(),parent.getSender().getUserId(),parent.getSender().getFullName(),
                parent.getContent().isEmpty()?"Tệp đính kèm":parent.getContent().substring(0,Math.min(180,parent.getContent().length())));
        return new Message(m.getId(),m.getSequenceNumber(),m.getSender().getUserId(),m.getClientMessageId(),m.getContent(),m.getCreatedAt(),
                reference(m.getContextKind()==null?null:new Context(m.getContextKind(),m.getContextReferenceId()),viewer,other,false),reply,media.metadata(m.getId()));
    }
    /*
     * Thao tác chính đi qua «events.publishEvent», «c.getId», «c.getLowUser», «c.getHighUser».
     * Đầu vào gồm «c» (DirectConversation).
     * Điểm gọi trong mã gồm «MessagingService.send», «MessagingService.markRead».
     */
    private void changed(DirectConversation c){events.publishEvent(new MessagingChanged(c.getId(),c.getLowUser().getUserId(),c.getHighUser().getUserId()));}

    /*
     * Thao tác chính đi qua «viewer», «recipientId.equals», «user.getUserId», «users.findById», «u.getStatus».
     * Đầu vào gồm «recipientId» (Integer), «context» · ngữ cảnh (Context).
     * Trả về «Opened».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(recipientId == null || recipientId.equals(user.getUserId())) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingController.open», «IncidentReportService.createReport».
     * H08225 · users, messaging_conversations.
     */
    @Transactional
    public Opened open(Integer recipientId,Context context) {
        User user=viewer();
        if(recipientId==null||recipientId.equals(user.getUserId()))throw new BadRequestException("Hãy chọn một tài khoản khác để nhắn tin.");
        User other=users.findById(recipientId).filter(u->u.getStatus()==UserStatus.ACTIVE)
                .orElseThrow(()->new ResourceNotFoundException("Không thể liên hệ tài khoản này."));
        Reference ref=reference(context,user.getUserId(),recipientId,true);
        int low=Math.min(user.getUserId(),recipientId),high=Math.max(user.getUserId(),recipientId);
        // Serialize creation on the same canonical member, including the first conversation.
        users.findForRegistrationUpdate(low).orElseThrow(()->new ResourceNotFoundException("Không thể mở hội thoại."));
        var c=conversations.findByLowUser_UserIdAndHighUser_UserId(low,high).orElseGet(()->{
            LocalDateTime now=LocalDateTime.now();
            return conversations.save(DirectConversation.builder().lowUser(low==user.getUserId()?user:other)
                    .highUser(high==user.getUserId()?user:other).createdAt(now).updatedAt(now).build());
        });
        return new Opened(view(c,user.getUserId()),ref);
    }
    /*
     * Thao tác chính đi qua «viewer», «query.length», «query.strip», «conversations.inbox», «user.getUserId».
     * Đầu vào gồm «page» · trang kết quả (int), «query» · truy vấn (String).
     * Trả về «Inbox».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(page < 0 || page > 100000 || query == null || query.length() > 100) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingController.inbox».
     * H08226 · messaging_conversations, messaging_messages.
     */
    @Transactional(readOnly=true)
    public Inbox inbox(int page,String query) {
        User user=viewer();
        if(page<0||page>100000||query==null||query.length()>100)throw new BadRequestException("Bộ lọc không hợp lệ.");
        String term="%"+query.strip().toLowerCase(Locale.ROOT).replace("!","!!").replace("%","!%").replace("_","!_")+"%";
        var rows=conversations.inbox(user.getUserId(),term,PageRequest.of(page,20));
        return new Inbox(rows.stream().map(c->view(c,user.getUserId())).toList(),rows.hasNext(),messages.unread(user.getUserId()));
    }
    /*
     * Thao tác chính đi qua «viewer», «owned», «user.getUserId», «messages.history», «PageRequest.of».
     * Đầu vào gồm «id» · định danh (Long), «before» (long).
     * Trả về «History».
     * Thực thi trong transaction chỉ đọc.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(before < 1) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingController.history».
     * H08227 · messaging_messages.
     */
    @Transactional(readOnly=true)
    public History history(Long id,long before) {
        User user=viewer();var c=owned(id,user.getUserId(),false);
        if(before<1)throw new BadRequestException("Mốc tin nhắn không hợp lệ.");
        var rows=messages.history(id,before,PageRequest.of(0,51));
        boolean more=rows.size()>50;
        var result=new ArrayList<>(rows.subList(0,Math.min(50,rows.size())));Collections.reverse(result);
        return new History(view(c,user.getUserId()),result.stream().map(m->message(m,user.getUserId(),peer(c,user.getUserId()).getUserId())).toList(),more);
    }
    /*
     * Tin nhắn thuộc cuộc trò chuyện của người đang đăng nhập. Luồng lưu tra theo cuộc trò chuyện, người gửi và mã gửi để xử lý thử lại mà không nhân đôi tin.
     * Đầu vào gồm «id» · định danh (Long), «clientKey» (String), «text» (String), «context» · ngữ cảnh (Context).
     * Trả về «Message».
     * Thao tác chính đi qua «send».
     * Thực thi trong transaction do Spring quản lý.
     * Điểm gọi trong mã gồm «MessagingController.send», «MessagingController.upload», «IncidentReportService.createReport».
     */
    @Transactional
    public Message send(Long id,String clientKey,String text,Context context) {
        return send(id,clientKey,text,context,null,List.of());
    }
    /*
     * Tin nhắn thuộc cuộc trò chuyện của người đang đăng nhập. Luồng lưu tra theo cuộc trò chuyện, người gửi và mã gửi để xử lý thử lại mà không nhân đôi tin.
     * Đầu vào gồm «id» · định danh (Long), «clientKey» (String), «text» (String), «context» · ngữ cảnh (Context), «replyToId» (Long), «files» · các tệp (List<org.springframework.web.multipart.MultipartFile>).
     * Trả về «Message».
     * Thao tác chính đi qua «viewer», «owned», «user.getUserId», «clientKey.matches», «clientKey.toLowerCase».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException», «AppException».
     * Điểm dừng trong thân hàm gồm «(clientKey == null || !clientKey.matches(…)) → dừng bằng ngoại lệ», «(other.getStatus() != UserStatus.ACTIVE) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingController.send», «MessagingController.upload», «IncidentReportService.createReport».
     * H08229 · messaging_messages.
     */
    @Transactional
    public Message send(Long id,String clientKey,String text,Context context,Long replyToId,List<org.springframework.web.multipart.MultipartFile> files) {
        User user=viewer();var c=owned(id,user.getUserId(),true);
        if(clientKey==null||!clientKey.matches("[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"))
            throw new BadRequestException("Mã gửi tin không hợp lệ.");
        clientKey=clientKey.toLowerCase(Locale.ROOT);
        String content=text==null?"":text.strip();
        var uploads=media.validate(files);
        if(content.isEmpty()&&uploads.isEmpty()||content.length()>2000||content.chars().anyMatch(ch->ch<32&&ch!='\n'&&ch!='\t'))
            throw new BadRequestException("Tin nhắn cần từ 1–2.000 ký tự.");
        var previous=messages.findByConversation_IdAndSender_UserIdAndClientMessageId(id,user.getUserId(),clientKey);
        if(previous.isPresent()) {
            var m=previous.get();
            if(!m.getContent().equals(content)||!Objects.equals(m.getContextKind(),context==null?null:context.kind())
                    ||!Objects.equals(m.getContextReferenceId(),context==null?null:context.referenceId())
                    ||!Objects.equals(m.getReplyTo()==null?null:m.getReplyTo().getId(),replyToId)||!media.matches(m.getId(),uploads))
                throw new AppException("Mã gửi này đã được dùng cho một nội dung khác.",HttpStatus.CONFLICT);
            return message(m,user.getUserId(),peer(c,user.getUserId()).getUserId());
        }
        User other=peer(c,user.getUserId());
        if(other.getStatus()!=UserStatus.ACTIVE)throw new AppException("Tài khoản này hiện không nhận tin nhắn.",HttpStatus.FORBIDDEN);
        reference(context,user.getUserId(),other.getUserId(),true);
        DirectMessage replyTo=replyToId==null?null:messages.findById(replyToId)
                .filter(m->m.getConversation().getId().equals(id))
                .orElseThrow(()->new BadRequestException("Tin nhắn trả lời không thuộc hội thoại này."));
        c.setLastSequence(c.getLastSequence()+1);c.setUpdatedAt(LocalDateTime.now());
        var m=messages.save(DirectMessage.builder().conversation(c).sender(user).sequenceNumber(c.getLastSequence())
                .clientMessageId(clientKey).content(content).contextKind(context==null?null:context.kind())
                .contextReferenceId(context==null?null:context.referenceId()).replyTo(replyTo).createdAt(c.getUpdatedAt()).build());
        media.save(m,uploads);
        changed(c);return message(m,user.getUserId(),other.getUserId());
    }
    /*
     * Thao tác chính đi qua «viewer», «owned», «user.getUserId», «media.content».
     * Đầu vào gồm «id» · định danh (Long), «attachmentId» (Long).
     * Trả về «CommunityImageService.ImageContent».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «MessagingController.attachment».
     */
    @Transactional(readOnly=true)
    public CommunityImageService.ImageContent attachment(Long id,Long attachmentId){
        User user=viewer();owned(id,user.getUserId(),false);return media.content(id,attachmentId);
    }
    /*
     * Thao tác chính đi qua «viewer», «owned», «user.getUserId», «query.trim», «clean.isEmpty».
     * Đầu vào gồm «id» · định danh (Long), «query» · truy vấn (String).
     * Trả về «List<Message>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm dừng trong thân hàm gồm «(clean.isEmpty() || clean.length() > 100) → trả về sớm».
     * Điểm gọi trong mã gồm «MessagingHubController.searchDirect».
     * H08231 · messaging_messages.
     */
    @Transactional(readOnly=true)
    public List<Message> searchMessages(Long id,String query){
        User user=viewer();var c=owned(id,user.getUserId(),false);
        String clean=query==null?"":query.trim();
        if(clean.isEmpty()||clean.length()>100)return List.of();
        String term="%"+clean.toLowerCase(Locale.ROOT).replace("!","!!").replace("%","!%").replace("_","!_")+"%";
        Integer peerId=peer(c,user.getUserId()).getUserId();
        return messages.search(id,term,PageRequest.of(0,40)).stream().map(m->message(m,user.getUserId(),peerId)).toList();
    }
    /*
     * Thao tác chính đi qua «viewer», «owned», «user.getUserId», «media.sharedInConversation».
     * Đầu vào gồm «id» · định danh (Long).
     * Trả về «List<MessagingMediaService.Attachment>».
     * Thực thi trong transaction chỉ đọc.
     * Điểm gọi trong mã gồm «MessagingHubController.directAttachments».
     */
    @Transactional(readOnly=true)
    public List<MessagingMediaService.Attachment> sharedAttachments(Long id){
        User user=viewer();owned(id,user.getUserId(),false);
        return media.sharedInConversation(id);
    }
    /*
     * Thao tác chính đi qua «viewer», «owned», «user.getUserId», «c.getLastSequence», «read».
     * Đầu vào gồm «id» · định danh (Long), «through» (long).
     * Trả về «Conversation».
     * Thực thi trong transaction do Spring quản lý.
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(through < 0 || through > c.getLastSequence()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingController.read».
     */
    @Transactional
    public Conversation markRead(Long id,long through) {
        User user=viewer();var c=owned(id,user.getUserId(),true);
        if(through<0||through>c.getLastSequence())throw new BadRequestException("Mốc đã đọc không hợp lệ.");
        if(through>read(c,user.getUserId())){
            if(low(c,user.getUserId()))c.setLowReadSequence(through);else c.setHighReadSequence(through);
            changed(c);
        }
        return view(c,user.getUserId());
    }
}
