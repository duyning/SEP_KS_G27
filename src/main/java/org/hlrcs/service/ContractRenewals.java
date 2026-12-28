package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.repository.*;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.time.*;
import java.util.*;

/** Room is the common lock for publication, deposits and one-time renewal decisions. */
@Service @RequiredArgsConstructor
public class ContractRenewals {
    static final ZoneId VN=ZoneId.of("Asia/Ho_Chi_Minh");
    static final List<String> RELEASED=List.of("DECLINED","NO_RESPONSE");
    private final ContractRenewalRepository renewals;
    private final RentalContractRepository contracts;
    private final RoomRepository rooms;
    private final RoomTenancyRepository tenancies;
    private final DepositLogRepository deposits;
    private final AuthService auth;
    private final NoticeService notices;
    private final RoomRealtime realtime;
    private final RealtimeOutbox outbox;
    private final ApplicationEventPublisher events;
    private final jakarta.persistence.EntityManager em;
    private final tools.jackson.databind.ObjectMapper json;
    @Value("${app.jwt.secret}") private String tokenKey;
    public record Changed(Long contractId) {}
    public record Scheduled() {}
    public record MailJob(Long contractId,String claimId,String nonce,String email,String token,
                          String propertyName,String roomNumber,LocalDate endDate) {}
    public record View(String status,String propertyName,String roomNumber,LocalDate contractEnd,
                       Instant sentAt,Instant replyDeadline,Instant respondedAt,boolean canRespond,
                       boolean canPublishForNextTenant) {}

    public static Instant reminderAt(LocalDate end){return end.minusMonths(1).atTime(8,0).atZone(VN).toInstant();}
    static boolean withinWindow(LocalDate end,Instant now){var today=now.atZone(VN).toLocalDate();return !today.isBefore(end.minusMonths(1))&&!today.isAfter(end);}
    private String email(RoomTenancy tenancy,RentalContract contract){
        String email=Objects.toString(tenancy.getBillingEmail(),"").strip();
        if(email.isBlank())try{email=json.readTree(contract.getDetailsJson()).path("tenantEmail").asText("");}catch(Exception ignored){}
        if(email.isBlank()&&contract.getSheetMetadataJson()!=null)try{email=json.readTree(contract.getSheetMetadataJson()).path("tenantEmail").asText("");}catch(Exception ignored){}
        return email.strip().toLowerCase(Locale.ROOT);
    }

    @Transactional(propagation=Propagation.REQUIRES_NEW,isolation=Isolation.READ_COMMITTED)
    public void sync(Long contractId){
        var contract=contracts.findById(contractId).orElse(null);if(contract==null)return;
        var room=rooms.lockDepositRoom(contract.getRoomId()).orElse(null);if(room==null)return;
        em.refresh(contract);
        var existing=renewals.locked(contractId).orElse(null);
        if(existing!=null)em.refresh(existing);
        var tenancy=tenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(),contract.getOwnerId()).orElse(null);
        boolean active="OCCUPIED".equals(room.getStatus())&&"ACTIVE".equals(contract.getStatus())&&Objects.equals(room.getProperty().getOwner().getUserId(),contract.getOwnerId())
                &&tenancy!=null&&Objects.equals(tenancy.getContractId(),contractId)&&tenancy.getClosedDate()==null
                &&!contract.getEndDate().isBefore(LocalDate.now(VN));
        if(!active){if(existing!=null&&!"CANCELLED".equals(existing.getStatus())){existing.setStatus("CANCELLED");existing.setNextDueAt(null);changed(existing,room);}return;}
        if(existing!=null&&same(existing,contract,tenancy)&&!"CANCELLED".equals(existing.getStatus()))return;
        var row=existing==null?new ContractRenewal():existing;
        row.setContractId(contractId);row.setRoomId(room.getRoomId());row.setOwnerId(contract.getOwnerId());
        row.setTenancyId(tenancy.getId());row.setContractEnd(contract.getEndDate());row.setTenantEmail(email(tenancy,contract));
        row.setReminderOn(contract.getEndDate().minusMonths(1));
        row.setStatus("PLANNED");row.setNonce(UUID.randomUUID().toString());row.setTokenHash(hash(token(row)));
        row.setAttempts(0);row.setClaimId(null);row.setSentAt(null);row.setRespondedAt(null);row.setReplyDeadline(null);
        row.setNextDueAt(reminderAt(contract.getEndDate()));renewals.save(row);
        // A previous tenant's public flag must not silently publish this occupied room for the next tenant.
        if("OCCUPIED".equals(room.getStatus())&&room.isPublicVisible()){realtime.room(room);room.setPublicVisible(false);}
        changed(row,room);
    }

    private boolean same(ContractRenewal row,RentalContract c,RoomTenancy t){
        return Objects.equals(row.getOwnerId(),c.getOwnerId())&&Objects.equals(row.getRoomId(),c.getRoomId())
                &&Objects.equals(row.getContractEnd(),c.getEndDate())&&Objects.equals(row.getTenancyId(),t.getId())
                &&Objects.equals(row.getTenantEmail(),email(t,c));
    }
    private boolean current(ContractRenewal row,Room room){
        var c=contracts.findById(row.getContractId()).orElse(null);
        var t=tenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(),row.getOwnerId()).orElse(null);
        return "OCCUPIED".equals(room.getStatus())&&c!=null&&"ACTIVE".equals(c.getStatus())&&t!=null&&t.getClosedDate()==null
                &&Objects.equals(t.getContractId(),c.getId())&&Objects.equals(room.getProperty().getOwner().getUserId(),row.getOwnerId())&&same(row,c,t);
    }

    /** Called while the caller holds the room lock when used for writes. */
    public boolean canOffer(Room room,RentalContract c,RoomTenancy t){
        if(t.getClosedDate()!=null||!withinWindow(c.getEndDate(),Instant.now()))return false;
        return renewals.findById(c.getId()).filter(r->same(r,c,t)&&RELEASED.contains(r.getStatus())).isPresent();
    }
    public void requirePublicationAllowed(Room room){
        rooms.lockDepositRoom(room.getRoomId()).orElseThrow(ContractRenewals::invalid);
        em.refresh(room);
        if(!"OCCUPIED".equals(room.getStatus()))return;
        var t=tenancies.findByActiveRoomIdAndOwnerId(room.getRoomId(),room.getProperty().getOwner().getUserId()).orElse(null);
        var c=t==null||t.getContractId()==null?null:contracts.findById(t.getContractId()).orElse(null);
        if(c==null||!"ACTIVE".equals(c.getStatus())||!canOffer(room,c,t))throw conflict("Chưa thể công khai phòng đang thuê: cần người thuê chọn Không gia hạn hoặc hết 7 ngày phản hồi email gia hạn.");
    }

    @Transactional(isolation=Isolation.READ_COMMITTED)
    public MailJob claim(Long id,Instant now){
        var snapshot=renewals.findById(id).orElse(null);if(snapshot==null)return null;
        var room=rooms.lockDepositRoom(snapshot.getRoomId()).orElse(null);
        if(room==null){var orphan=renewals.locked(id).orElse(null);if(orphan!=null){orphan.setStatus("CANCELLED");orphan.setNextDueAt(null);}return null;}
        var row=renewals.locked(id).orElseThrow();
        em.refresh(row);
        if(row.getNextDueAt()==null||row.getNextDueAt().isAfter(now))return null;
        if(!current(row,room)||!withinWindow(row.getContractEnd(),now)){row.setStatus("CANCELLED");row.setNextDueAt(null);changed(row,room);return null;}
        if("WAITING".equals(row.getStatus())){
            row.setStatus("NO_RESPONSE");row.setNextDueAt(null);
            notice(row,room,"NO_RESPONSE","Người thuê chưa phản hồi sau 7 ngày. Bạn có thể bật công khai phòng để nhận khách cho lượt thuê tiếp theo; hợp đồng hiện tại vẫn giữ nguyên.");
            changed(row,room);return null;
        }
        if(!Set.of("PLANNED","SENDING").contains(row.getStatus())){row.setNextDueAt(null);return null;}
        if(!BillingEmailService.isValidEmail(row.getTenantEmail())){
            row.setStatus("MISSING_EMAIL");row.setNextDueAt(null);
            notice(row,room,"MISSING_EMAIL","Chưa thể gửi lời mời gia hạn vì hồ sơ đợt thuê thiếu email hợp lệ. Hãy cập nhật email nhận hóa đơn của người thuê. Phòng chưa được mở nhận cọc khác.");
            changed(row,room);return null;
        }
        row.setStatus("SENDING");row.setClaimId(UUID.randomUUID().toString());row.setAttempts(row.getAttempts()+1);
        row.setTokenHash(hash(token(row)));
        row.setNextDueAt(now.plusSeconds(300)); // Persisted lease recovers a crashed sender.
        return new MailJob(id,row.getClaimId(),row.getNonce(),row.getTenantEmail(),token(row),room.getProperty().getName(),room.getRoomNumber(),row.getContractEnd());
    }

    @Transactional(isolation=Isolation.READ_COMMITTED)
    public void delivered(MailJob job,boolean success,Instant now){
        var snapshot=renewals.findById(job.contractId()).orElse(null);if(snapshot==null)return;
        var room=rooms.lockDepositRoom(snapshot.getRoomId()).orElse(null);if(room==null)return;
        var row=renewals.locked(job.contractId()).orElseThrow();
        em.refresh(row);
        if(!"SENDING".equals(row.getStatus())||!Objects.equals(row.getClaimId(),job.claimId())||!Objects.equals(row.getNonce(),job.nonce()))return;
        if(!current(row,room)){row.setStatus("CANCELLED");row.setNextDueAt(null);changed(row,room);return;}
        row.setClaimId(null);
        if(success){row.setStatus("WAITING");row.setSentAt(now);row.setReplyDeadline(now.plus(Duration.ofDays(7)));row.setNextDueAt(row.getReplyDeadline());}
        else{
            row.setStatus("PLANNED");row.setNextDueAt(now.plusSeconds(Math.min(3600,60L<<(Math.min(6,row.getAttempts()-1)))));
            if(row.getAttempts()==1)notice(row,room,"EMAIL_FAILED","Chưa gửi được email gia hạn. Hệ thống sẽ thử lại; thời hạn 7 ngày chưa bắt đầu và chưa mở nhận cọc khác.");
        }
        changed(row,room);
    }

    @Transactional(readOnly=true)
    public View open(String token){
        var row=byToken(token);var room=rooms.findById(row.getRoomId()).orElseThrow(ContractRenewals::invalid);
        if(!current(row,room)||"CANCELLED".equals(row.getStatus()))throw invalid();
        return view(row,room,Instant.now());
    }
    @Transactional(isolation=Isolation.READ_COMMITTED)
    public View respond(String token,String decision){
        String choice=switch(decision){case "RENEW"->"RENEW_REQUESTED";case "DECLINE"->"DECLINED";default->throw conflict("Lựa chọn không hợp lệ.");};
        var snapshot=byToken(token);var room=rooms.lockDepositRoom(snapshot.getRoomId()).orElseThrow(ContractRenewals::invalid);
        var row=renewals.locked(snapshot.getContractId()).orElseThrow(ContractRenewals::invalid);
        em.refresh(row);
        if(!Objects.equals(row.getTokenHash(),hash(token))||!current(row,room))throw invalid();
        if(row.getRespondedAt()!=null){if(choice.equals(row.getStatus()))return view(row,room,Instant.now());throw conflict("Lời mời đã được xác nhận một lần. Vui lòng liên hệ chủ trọ nếu cần thay đổi.");}
        var now=Instant.now();
        if(!"WAITING".equals(row.getStatus())||row.getReplyDeadline()==null||!now.isBefore(row.getReplyDeadline()))throw conflict("Lời mời đã hết hạn hoặc chưa sẵn sàng. Vui lòng liên hệ chủ trọ.");
        if(deposits.existsByActiveRoomId(room.getRoomId()))throw conflict("Phòng đã có giao dịch cọc. Vui lòng liên hệ chủ trọ để xử lý.");
        row.setStatus(choice);row.setRespondedAt(now);row.setNextDueAt(null);
        notice(row,room,choice,"RENEW_REQUESTED".equals(choice)
                ?"Người thuê muốn gia hạn. Vui lòng liên hệ và hoàn tất hợp đồng gia hạn; hệ thống chưa tự đổi kỳ hạn hoặc giá thuê và chưa mở nhận cọc khác."
                :"Người thuê xác nhận Không gia hạn. Bạn có thể bật công khai phòng để nhận lịch xem và cọc cho lượt thuê tiếp theo. Hợp đồng hiện tại vẫn có hiệu lực đến ngày hết hạn.");
        changed(row,room);return view(row,room,now);
    }
    @Transactional(readOnly=true)
    public View hostView(Integer roomId){
        var room=rooms.findById(roomId).filter(r->Objects.equals(r.getProperty().getOwner().getUserId(),auth.getCurrentUser().getUserId())).orElseThrow(ContractRenewals::invalid);
        var t=tenancies.findByActiveRoomIdAndOwnerId(roomId,room.getProperty().getOwner().getUserId()).orElse(null);
        var row=t==null||t.getContractId()==null?null:renewals.findById(t.getContractId()).orElse(null);
        if(row==null||!current(row,room))return new View("UNAVAILABLE",room.getProperty().getName(),room.getRoomNumber(),t==null?null:t.getEndDate(),null,null,null,false,false);
        return view(row,room,Instant.now());
    }
    private View view(ContractRenewal r,Room room,Instant now){
        boolean waiting="WAITING".equals(r.getStatus())&&r.getReplyDeadline()!=null&&now.isBefore(r.getReplyDeadline());
        String status="WAITING".equals(r.getStatus())&&!waiting?"NO_RESPONSE":r.getStatus();
        return new View(status,room.getProperty().getName(),room.getRoomNumber(),r.getContractEnd(),r.getSentAt(),r.getReplyDeadline(),r.getRespondedAt(),waiting,
                RELEASED.contains(r.getStatus())&&withinWindow(r.getContractEnd(),now));
    }
    private ContractRenewal byToken(String token){if(token==null||!token.matches("[A-Za-z0-9_-]{43}"))throw invalid();return renewals.findByTokenHash(hash(token)).orElseThrow(ContractRenewals::invalid);}
    private void notice(ContractRenewal r,Room room,String kind,String message){
        notices.send(room.getProperty().getOwner(),"DEPOSIT","CONTRACT_RENEWAL_"+kind,"Gia hạn · Phòng "+room.getRoomNumber(),message,null,
                "/host/rooms?propertyId="+room.getProperty().getPropertyId()+"&detailRoomId="+room.getRoomId(),room.getRoomId(),null,null);
    }
    private void changed(ContractRenewal r,Room room){outbox.record("contract.renewal.updated",r.getContractId(),List.of("user:"+r.getOwnerId()));realtime.room(room);events.publishEvent(new Scheduled());}
    private String token(ContractRenewal row){try{
        var mac=Mac.getInstance("HmacSHA256");mac.init(new SecretKeySpec(tokenKey.getBytes(StandardCharsets.UTF_8),"HmacSHA256"));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(("nesthub:contract-renewal:v1:"+row.getContractId()+":"+row.getNonce()).getBytes(StandardCharsets.UTF_8)));
    }catch(java.security.GeneralSecurityException e){throw new IllegalStateException("Cannot prepare renewal link",e);}}
    private static String hash(String token){try{return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));}catch(java.security.NoSuchAlgorithmException e){throw new IllegalStateException(e);}}
    private static AppException invalid(){return new AppException("Lời mời gia hạn không còn hợp lệ hoặc không tồn tại.",HttpStatus.NOT_FOUND);}
    private static AppException conflict(String message){return new AppException(message,HttpStatus.CONFLICT);}
}
