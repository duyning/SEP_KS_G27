package org.hlrcs.service;

import jakarta.annotation.PreDestroy;
import jakarta.validation.constraints.*;
import org.hlrcs.entity.*;
import org.hlrcs.repository.*;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.*;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

/** Outcome mail is committed with the deposit. SMTP runs outside its transaction. */
@Service @lombok.extern.slf4j.Slf4j
public class DepositEmailNotifications {
    private final DepositLogRepository deposits;
    private final DepositEmailDeliveryRepository deliveries;
    private final RoomRepository rooms;
    private final ObjectProvider<JavaMailSender> mailSender;
    private final BillingEmailService settings;
    private final ApplicationEventPublisher events;
    private final TransactionTemplate transaction;
    private final boolean enabled;
    private final RealtimeOutbox realtime;
    private final jakarta.validation.Validator validator;
    private final SingleDueWakeup wakeup;
    public record Ready() {}
    private record Contact(@NotBlank @Email @Size(max=254) String email) {}
    private record Claimed(Long id,Long depositId,String token,String recipient,String subject,String body) {}

    public DepositEmailNotifications(DepositLogRepository deposits,DepositEmailDeliveryRepository deliveries,RoomRepository rooms,
            ObjectProvider<JavaMailSender> mailSender,BillingEmailService settings,ApplicationEventPublisher events,
            PlatformTransactionManager manager,jakarta.validation.Validator validator,RealtimeOutbox realtime,
            @Value("${app.deposits.email.enabled:true}") boolean enabled){
        this.deposits=deposits;this.deliveries=deliveries;this.rooms=rooms;this.mailSender=mailSender;this.settings=settings;
        this.events=events;this.transaction=new TransactionTemplate(manager);this.validator=validator;this.realtime=realtime;this.enabled=enabled;
        this.wakeup=new SingleDueWakeup("deposit-email-due",this::drain);
    }

    public String normalizeEmail(String email){
        String normalized=email==null?"":email.strip();
        if(!validator.validate(new Contact(normalized)).isEmpty()||!BillingEmailService.isValidEmail(normalized))
            throw new AppException("Vui lòng nhập địa chỉ email hợp lệ (tối đa 254 ký tự).",HttpStatus.BAD_REQUEST);
        return normalized;
    }

    @Transactional(propagation=Propagation.MANDATORY)
    public void enqueueCashRejection(DepositLog row){enqueue(row,"CASH_REJECTED",null);}

    @Transactional(propagation=Propagation.MANDATORY)
    public void enqueue(DepositLog row,String kind,String source){
        String key=row.getId()+":"+kind+(source==null?"":":"+SepayLinkService.hash(source));
        if(deliveries.existsByEventKey(key))return;
        var entry=new DepositEmailDelivery();entry.setDepositId(row.getId());entry.setKind(kind);entry.setEventKey(key);
        entry.setCreatedAt(Instant.now());entry.setStatus("PENDING");entry.setNextAttemptAt(Instant.now());
        try{entry.setRecipient(normalizeEmail(row.getTenantEmail()));}
        catch(AppException legacy){entry.setStatus("UNAVAILABLE");entry.setNextAttemptAt(null);}
        var room=rooms.findById(row.getRoomId()).orElse(null);
        String title=switch(kind){
            case "CREATED"->"Đã tạo yêu cầu đặt cọc";
            case "PAID"->"Đặt cọc thành công";
            case "CASH_REJECTED"->"Chủ trọ chưa xác nhận tiền cọc";
            case "EXPIRED"->"Hết thời gian giữ phòng";
            default->"Đặt cọc cần đối soát";
        };
        String detail=switch(kind){
            case "CREATED"->"Yêu cầu đặt cọc đã được tạo trên NestHub. Đây là thư ghi nhận yêu cầu ban đầu, không phải xác nhận đã nhận tiền. Kết quả xử lý sẽ được gửi bằng email riêng; vui lòng xem trạng thái mới nhất trên hệ thống.";
            case "PAID"->"Đã xác nhận đủ tiền cọc. Phòng đã được đặt cọc cho bạn; đây chưa phải xác nhận đã nhận phòng hoặc hợp đồng thuê. Vui lòng liên hệ chủ trọ để hoàn tất thủ tục nhận phòng.";
            case "CASH_REJECTED"->"Chủ trọ đã chọn Chưa nhận tiền mặt và hủy đơn. Lượt giữ phòng đã được giải phóng. Nếu đã giao tiền hoặc nghi ngờ chủ trọ bấm nhầm, hãy liên hệ chủ trọ kiểm tra trước khi thanh toán lại. NestHub không tự hoàn tiền mặt.";
            case "EXPIRED"->"Lượt giữ phòng đã hết hạn khi hệ thống chưa xác nhận đủ tiền cọc. Nếu đã giao tiền hoặc chuyển khoản, hãy liên hệ chủ trọ để đối soát trước khi tạo đơn hoặc thanh toán lại. Thông báo này không có nghĩa ngân hàng đã hoàn tiền.";
            case "UNDERPAID"->"Đã ghi nhận giao dịch này nhưng số tiền chưa đủ để tự xác nhận đặt cọc. Kết quả của các giao dịch khác (nếu có) không bị thay đổi. Hãy xem trạng thái đơn mới nhất và liên hệ chủ trọ để đối soát trước khi chuyển thêm tiền.";
            case "ACCOUNT_MISMATCH"->"Giao dịch có mã đơn nhưng không khớp tài khoản nhận tiền hoặc phương thức thanh toán. Chưa thể xác nhận giao dịch này cho đơn. Hãy liên hệ chủ trọ để đối soát.";
            case "ROOM_CHANGED"->"Đã ghi nhận tiền nhưng tình trạng phòng hoặc hồ sơ thuê đã thay đổi. Chưa thể xác nhận giữ phòng; cần chủ trọ đối soát và liên hệ bạn. NestHub không tự hoàn tiền.";
            case "TRANSFER_REVIEW"->"Có giao dịch bổ sung hoặc giao dịch đến sau khi đơn đã được xử lý/hết hạn. Giao dịch này cần chủ trọ đối soát; trạng thái đã xác nhận trước đó (nếu có) được giữ nguyên. Không tự giữ thêm phòng hoặc hoàn tiền. Hãy liên hệ chủ trọ trước khi thanh toán tiếp.";
            default->throw new IllegalArgumentException("Unknown deposit email kind");
        };
        String time=Instant.now().atZone(ZoneId.of("Asia/Ho_Chi_Minh")).format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"));
        entry.setSubject("[NestHub] "+title+" - "+row.getOrderCode());
        var money=java.text.NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN"));
        String method=switch(row.getPaymentMethod()){
            case "CASH" -> "Tiền mặt";
            case "MIXED" -> row.getCashAmount()==null ? "Tiền mặt và chuyển khoản"
                    : "Tiền mặt đã nhận "+money.format(row.getCashAmount())+" đ, phần chuyển khoản "+money.format(row.transferAmount())+" đ";
            default -> "Chuyển khoản ngân hàng";
        };
        entry.setBody("Chào "+row.getTenantName()+",\n\n"+detail+"\n\nMã đơn: "+row.getOrderCode()
                +"\nNhà trọ: "+(room==null?"#"+row.getHouseId():room.getProperty().getName())
                +"\nPhòng: "+(room==null?"#"+row.getRoomId():room.getRoomNumber())
                +"\nTiền cọc: "+money.format(row.getAmount())+" đ"
                +"\nPhương thức: "+method
                +"\nThời gian cập nhật: "+time+" (giờ Việt Nam)\n\nNestHub\n");
        deliveries.save(entry);row.setNotificationEmailKey(key);row.setNotificationEmailStatus(entry.getStatus());
        if("CASH_REJECTED".equals(kind)){row.setCashRejectionEmailStatus(entry.getStatus());row.setCashRejectionEmailAttempts(0);row.setNextEmailAttemptAt(null);}
        events.publishEvent(new Ready());
    }

    @TransactionalEventListener public void committed(Ready ignored){dispatch();}
    @EventListener(ApplicationReadyEvent.class) public void recover(){dispatch();}
    // Sparse recovery also imports the old cancellation-only queue. No per-second scan.
    @Scheduled(fixedDelayString="${app.deposits.email.interval-ms:60000}",initialDelayString="${app.deposits.email.interval-ms:60000}")
    public void dispatch(){if(enabled)wakeup.request();}

    private Instant drain(){
        if(!enabled)return null;
        for(var old:deposits.findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc("PENDING",Instant.now())){
            transaction.executeWithoutResult(status->{var row=deposits.lockForEmail(old.getId()).orElse(null);
                if(row!=null&&"CANCELLED".equals(row.getStatus())&&"CASH_NOT_RECEIVED".equals(row.getCancellationReason())){
                    enqueueCashRejection(row);row.setNextEmailAttemptAt(null);
                }});
        }
        for(var candidate:deliveries.findTop20ByNextAttemptAtLessThanEqualOrderByIdAsc(Instant.now())){
            Claimed claim=transaction.execute(status->{var deposit=deposits.lockForEmail(candidate.getDepositId()).orElse(null);var row=deliveries.locked(candidate.getId()).orElse(null);
                if(row==null||row.getNextAttemptAt()==null||row.getNextAttemptAt().isAfter(Instant.now()))return null;
                if(row.getAttempts()>=5){row.setStatus("FAILED");row.setNextAttemptAt(null);row.setClaimToken(null);syncStatus(deposit,row);return null;}
                row.setAttempts(row.getAttempts()+1);row.setClaimToken(UUID.randomUUID().toString());row.setNextAttemptAt(Instant.now().plusSeconds(120));
                return new Claimed(row.getId(),row.getDepositId(),row.getClaimToken(),row.getRecipient(),row.getSubject(),row.getBody());});
            if(claim==null)continue;
            boolean accepted=false;
            try{
                var sender=mailSender.getIfAvailable();
                if(sender==null||!settings.isConfigured()||!settings.isRecipientAllowed(claim.recipient()))throw new IllegalStateException("Email delivery unavailable");
                var message=new SimpleMailMessage();message.setFrom(settings.effectiveFrom());message.setTo(claim.recipient());
                message.setSubject((settings.isTestMode()?"[TEST] ":"")+claim.subject());message.setText(claim.body());
                sender.send(message);accepted=true;
            }catch(RuntimeException failure){log.warn("Deposit email not confirmed for delivery {} ({})",claim.id(),failure.getClass().getSimpleName());}
            final boolean sent=accepted;
            transaction.executeWithoutResult(status->{
                // Same deposit -> delivery lock order as enqueue; SMTP has already completed outside this transaction.
                var deposit=deposits.lockForEmail(claim.depositId()).orElse(null);
                var row=deliveries.locked(claim.id()).orElse(null);if(row==null||!Objects.equals(row.getClaimToken(),claim.token()))return;
                row.setStatus(sent?"SENT":row.getAttempts()>=5?"FAILED":"PENDING");row.setClaimToken(null);
                row.setNextAttemptAt(sent||row.getAttempts()>=5?null:Instant.now().plusSeconds(30L*(1L<<(row.getAttempts()-1))));
                if(sent)row.setSentAt(Instant.now());
                syncStatus(deposit,row);
            });
        }
        return deliveries.findFirstByNextAttemptAtIsNotNullOrderByNextAttemptAtAscIdAsc().map(DepositEmailDelivery::getNextAttemptAt).orElse(null);
    }

    private void syncStatus(DepositLog deposit,DepositEmailDelivery row){
        if(deposit==null)return;
        if(Objects.equals(deposit.getNotificationEmailKey(),row.getEventKey()))deposit.setNotificationEmailStatus(row.getStatus());
        if("CASH_REJECTED".equals(row.getKind())){deposit.setCashRejectionEmailStatus(row.getStatus());deposit.setCashRejectionEmailAttempts(row.getAttempts());deposit.setEmailSentAt(row.getSentAt());}
        realtime.record("deposit.updated",deposit.getId(),List.of("deposit:"+deposit.getId(),"user:"+deposit.getOwnerId()));
    }

    @PreDestroy public void stop(){wakeup.close();}
}
