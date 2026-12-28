/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho thông báo · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «NoticeReadRepository.java», «UserNoticeRepository.java», «ViewingNotificationRepository.java», «AuthService.java», «RealtimeOutbox.java».
 * Được tham chiếu từ «NoticeController.java», «NoticeReadRepository.java», «BillingNotificationService.java», «CommunityCommentReportService.java», «CommunityReportService.java», «HostApplicationService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «NoticeService», «Item», «Feed», «send», «trim», «item», «feed».
 * NoticeService.java · F01796 · docs/modules/M10.md. Bảng liên quan gồm user_notices, viewing_notifications.
 */
package org.hlrcs.service;
import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.repository.*;
import org.hlrcs.exception.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import java.time.*;
import java.util.*;
/* Cung cấp «NoticeService» trong phạm vi thông báo · dịch vụ. */
@Service @RequiredArgsConstructor
public class NoticeService {
 private final UserNoticeRepository notices;
 private final ViewingNotificationRepository viewings;
 private final AuthService auth;
 private final ApplicationEventPublisher events;
 private final RealtimeOutbox realtime;
 private final NoticeReadRepository reads;
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Item». */
 public record Item(String id,String category,String kind,String title,String content,String quote,String target,
   Integer referenceId,Integer postId,Integer commentId,boolean read,LocalDateTime createdAt) {}
 /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Feed». */
 public record Feed(List<Item> items,String nextCursor,long unreadCount,Map<String,Long> counts) {}
 /*
  * Thao tác chính đi qua «n.setRecipient», «n.setCategory», «n.setKind», «n.setTitle», «title.isBlank».
  * Đầu vào gồm «recipient» (User), «category» (String), «kind» (String), «title» · tiêu đề (String), «content» (String), «quote» (String), «target» (String), «reference» (Integer), «post» (Integer), «comment» (Integer).
  * Thực thi trong transaction do Spring quản lý.
  * Điểm gọi trong mã gồm «NoticeController.admin», «BillingNotificationService.notifyUtilityReadings», «BillingNotificationService.notifyPaymentConfirmed».
  * H08237 · user_notices.
  */
 @Transactional
 public void send(User recipient,String category,String kind,String title,String content,String quote,String target,Integer reference,Integer post,Integer comment) {
  var n=new UserNotice(); n.setRecipient(recipient); n.setCategory(category);n.setKind(kind);n.setTitle(title==null||title.isBlank()?"Thông báo":title.substring(0,Math.min(255,title.length())));
  n.setContent(trim(content));n.setQuote(trim(quote));n.setTarget(target);n.setReferenceId(reference);n.setPostId(post);n.setCommentId(comment);
  n.setCreatedAt(LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")));notices.save(n);
  realtime.record("notification.changed","n"+n.getId(),List.of("user:"+recipient.getUserId()));
  if("BILLING".equals(category)&&reference!=null){String type=switch(kind){case "UTILITY_READING"->"utility.reading.recorded";case "INVOICE_ISSUED"->"invoice.issued";case "PAYMENT_CONFIRMED"->"invoice.payment.recorded";default->"invoice.updated";};realtime.record(type,reference,List.of("user:"+recipient.getUserId()));}
  events.publishEvent(new ViewingUpdates.Changed(recipient.getUserId()));
 }
 /*
  * Thao tác chính đi qua «value.substring», «value.length».
  * Đầu vào gồm «value» (String).
  * Trả về «String».
  * Điểm gọi trong mã gồm «NoticeService.send».
  */
 private String trim(String value){return value==null?null:value.substring(0,Math.min(4000,value.length()));}
 /*
  * Thao tác chính đi qua «n.getId», «n.getCategory», «n.getKind», «n.getTitle», «n.getContent».
  * Đầu vào gồm «n» (UserNotice).
  * Trả về «Item».
  * Điểm gọi trong mã gồm «NoticeService.read».
  */
 private Item item(UserNotice n){return new Item("n"+n.getId(),n.getCategory(),n.getKind(),n.getTitle(),n.getContent(),n.getQuote(),n.getTarget(),n.getReferenceId(),n.getPostId(),n.getCommentId(),n.isRead(),n.getCreatedAt());}
 /*
  * Thao tác chính đi qua «n.getBooking», «b.getRoomType», «auth.getCurrentUser», «n.getNotificationId», «n.getEvent».
  * Đầu vào gồm «n» (ViewingNotification).
  * Trả về «Item».
  * Điểm gọi trong mã gồm «NoticeService.read».
  */
 private Item item(ViewingNotification n){var b=n.getBooking();boolean host=b.getRoomType().getProperty().getOwner().getUserId().equals(auth.getCurrentUser().getUserId());return new Item("v"+n.getNotificationId(),"VIEWING",n.getEvent().name(),b.getRoomType().getProperty().getName(),n.getContent(),null,(host?"/host/viewings?id=":"/bookings?id=")+b.getBookingId(),b.getBookingId(),null,null,n.isRead(),n.getCreatedAt());}
 /*
  * Thao tác chính đi qua «q.length», «auth.getCurrentUser», «reads.counts», «before.isBlank», «before.split».
  * Đầu vào gồm «category» (String), «kind» (String), «q» (String), «before» (String).
  * Trả về «Feed».
  * Thực thi trong transaction chỉ đọc.
  * Có nhánh phát sinh «BadRequestException».
  * Điểm dừng trong thân hàm gồm «(q.length() > 100) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «NoticeController.feed».
  */
 @Transactional(readOnly=true)
 public Feed feed(String category,String kind,String q,String before){
  if(q.length()>100)throw new BadRequestException("Từ khóa tối đa 100 ký tự.");
  int user=auth.getCurrentUser().getUserId();var counts=reads.counts(user);
  LocalDateTime time=null;String key="";
  if(!before.isBlank())try{var parts=before.split("\\|",2);time=LocalDateTime.parse(parts[0]);key=parts[1];}catch(Exception e){throw new BadRequestException("Con trỏ không hợp lệ.");}
  var selected=reads.page(user,category,kind,q.strip(),time,key);
  var page=selected.stream().limit(20).toList();var last=page.isEmpty()?null:page.get(page.size()-1);
  return new Feed(page,selected.size()>20?last.createdAt()+"|"+last.id():null,counts.getOrDefault("UNREAD",0L),counts);
 }
 /*
  * Thao tác chính đi qua «auth.getCurrentUser», «key.startsWith», «viewings.findByNotificationIdAndRecipient_UserId», «Integer.parseInt», «key.substring».
  * Đầu vào gồm «key» (String).
  * Trả về «Item».
  * Thực thi trong transaction do Spring quản lý.
  * Có nhánh phát sinh «BadRequestException», «ResourceNotFoundException».
  * Điểm gọi trong mã gồm «NoticeController.read».
  * H08242 · viewing_notifications, user_notices.
  */
 @Transactional public Item read(String key){int user=auth.getCurrentUser().getUserId();try{
  if(key.startsWith("v")){var n=viewings.findByNotificationIdAndRecipient_UserId(Integer.parseInt(key.substring(1)),user).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy thông báo."));n.setRead(true);changed();return item(n);}
  if(key.startsWith("n")){var n=notices.findByIdAndRecipient_UserId(Long.parseLong(key.substring(1)),user).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy thông báo."));n.setRead(true);changed();return item(n);}
 }catch(NumberFormatException ex){throw new BadRequestException("Mã thông báo không hợp lệ.");}throw new ResourceNotFoundException("Không tìm thấy thông báo.");}
 /*
  * Thao tác chính đi qua «auth.getCurrentUser», «notices.markAllRead», «viewings.markAllRead», «changed».
  * Thực thi trong transaction do Spring quản lý.
  * Điểm gọi trong mã gồm «NoticeController.all».
  * H08243 · user_notices, viewing_notifications.
  */
 @Transactional public void readAll(){int user=auth.getCurrentUser().getUserId();notices.markAllRead(user);viewings.markAllRead(user);changed();}
 /*
  * Thao tác chính đi qua «reads.counts», «auth.getCurrentUser».
  * Trả về «Map<String, Long>».
  * Thực thi trong transaction chỉ đọc.
  * Điểm gọi trong mã gồm «NoticeController.counts».
  */
 @Transactional(readOnly=true) public Map<String,Long> counts(){return reads.counts(auth.getCurrentUser().getUserId());}
 /*
  * Thao tác chính đi qua «key.matches», «viewings.findByNotificationIdAndRecipient_UserId», «Integer.parseInt», «key.substring», «auth.getCurrentUser».
  * Đầu vào gồm «key» (String).
  * Trả về «org.hlrcs.dto.response.ViewingResponses.Viewing».
  * Thực thi trong transaction chỉ đọc.
  * Có nhánh phát sinh «BadRequestException».
  * Điểm dừng trong thân hàm gồm «(!key.matches(…)) → dừng bằng ngoại lệ».
  * Điểm gọi trong mã gồm «NoticeController.viewing».
  * H08245 · viewing_notifications.
  */
 @Transactional(readOnly=true) public org.hlrcs.dto.response.ViewingResponses.Viewing viewing(String key){
  if(!key.matches("v[0-9]+"))throw new BadRequestException("Không phải thông báo lịch hẹn.");
  var n=viewings.findByNotificationIdAndRecipient_UserId(Integer.parseInt(key.substring(1)),auth.getCurrentUser().getUserId()).orElseThrow(()->new ResourceNotFoundException("Không tìm thấy thông báo."));
  return org.hlrcs.dto.response.ViewingResponses.Viewing.from(n.getBooking());
 }
 /*
  * Thao tác chính đi qua «auth.getCurrentUser», «realtime.record», «events.publishEvent».
  * Điểm gọi trong mã gồm «NoticeService.read», «NoticeService.readAll».
  */
 private void changed(){int user=auth.getCurrentUser().getUserId();realtime.record("notification.changed","all",List.of("user:"+user));events.publishEvent(new ViewingUpdates.Changed(user));}
}
