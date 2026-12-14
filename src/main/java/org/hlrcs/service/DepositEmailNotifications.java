package org.hlrcs.service;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hlrcs.entity.DepositLog;
import org.hlrcs.exception.AppException;
import org.hlrcs.repository.DepositLogRepository;
import org.hlrcs.repository.RoomRepository;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/** Durable email queue stored with the deposit. SMTP failures cannot undo a cancellation. */
@Service
@lombok.extern.slf4j.Slf4j
public class DepositEmailNotifications {
    private final DepositLogRepository deposits;
    private final RoomRepository rooms;
    private final ObjectProvider<JavaMailSender> mailSender;
    private final BillingEmailService settings;
    private final ApplicationEventPublisher events;
    private final TransactionTemplate transaction;
    private final boolean enabled;
    private final RealtimeOutbox realtime;
    private final jakarta.validation.Validator validator;
    private record Contact(@NotBlank @Email @Size(max = 254) String email) {}

    public DepositEmailNotifications(DepositLogRepository deposits, RoomRepository rooms,
            ObjectProvider<JavaMailSender> mailSender, BillingEmailService settings,
            ApplicationEventPublisher events, PlatformTransactionManager manager, jakarta.validation.Validator validator, RealtimeOutbox realtime,
            @Value("${app.deposits.email.enabled:true}") boolean enabled) {
        this.deposits = deposits;
        this.rooms = rooms;
        this.mailSender = mailSender;
        this.settings = settings;
        this.events = events;
        this.transaction = new TransactionTemplate(manager);
        this.validator = validator;
        this.realtime = realtime;
        this.enabled = enabled;
    }

    public String normalizeEmail(String email) {
        String normalized = email == null ? "" : email.strip();
        if (!validator.validate(new Contact(normalized)).isEmpty()
                || !BillingEmailService.isValidEmail(normalized)) {
            throw new AppException("Vui lòng nhập địa chỉ email hợp lệ (tối đa 254 ký tự).", HttpStatus.BAD_REQUEST);
        }
        return normalized;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void enqueueCashRejection(DepositLog row) {
        if (row.getCashRejectionEmailStatus() != null) return;
        try {
            row.setTenantEmail(normalizeEmail(row.getTenantEmail()));
        } catch (AppException ex) {
            row.setCashRejectionEmailStatus("UNAVAILABLE"); // Legacy deposit with no usable email.
            return;
        }
        row.setCashRejectionEmailStatus("PENDING");
        row.setCashRejectionEmailAttempts(0);
        row.setNextEmailAttemptAt(Instant.now());
    }

    @Scheduled(fixedDelayString = "${app.deposits.email.interval-ms:15000}", initialDelay = 15000)
    public void dispatch() {
        if (!enabled) return;
        var due = deposits.findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc("PENDING", Instant.now());
        for (var row : due) {
            try {
                transaction.executeWithoutResult(status -> deliver(row.getId()));
            } catch (RuntimeException ex) {
                log.warn("Could not process deposit email queue entry {} ({})", row.getId(), ex.getClass().getSimpleName());
            }
        }
    }

    private void deliver(Long id) {
        // Serializes concurrent workers and repeated host requests. Only committed cancellations are visible.
        var row = deposits.lockForEmail(id).orElse(null);
        if (row == null || !"PENDING".equals(row.getCashRejectionEmailStatus())
                || row.getNextEmailAttemptAt() == null || row.getNextEmailAttemptAt().isAfter(Instant.now())) return;
        if (!"CANCELLED".equals(row.getStatus()) || !"CASH".equals(row.getPaymentMethod())
                || !"CASH_NOT_RECEIVED".equals(row.getCancellationReason())) {
            row.setCashRejectionEmailStatus("SKIPPED");row.setNextEmailAttemptAt(null);return;
        }
        int attempts = row.getCashRejectionEmailAttempts() == null ? 1 : row.getCashRejectionEmailAttempts() + 1;
        row.setCashRejectionEmailAttempts(attempts);
        try {
            var sender = mailSender.getIfAvailable();
            if (sender == null || !settings.isConfigured() || !settings.isRecipientAllowed(row.getTenantEmail())) {
                throw new IllegalStateException("Email delivery unavailable");
            }
            sender.send(message(row));
            row.setCashRejectionEmailStatus("SENT");row.setEmailSentAt(Instant.now());row.setNextEmailAttemptAt(null);
        } catch (RuntimeException ex) {
            row.setCashRejectionEmailStatus(attempts >= 5 ? "FAILED" : "PENDING");
            row.setNextEmailAttemptAt(attempts >= 5 ? null : Instant.now().plusSeconds(30L * (1L << (attempts - 1))));
            log.warn("Deposit cancellation email not confirmed for {} (attempt {})", id, attempts);
        }
        events.publishEvent(new DepositStreams.Changed(row.getHouseId()));
        realtime.record("deposit.updated",row.getId(),java.util.List.of("deposit:"+row.getId(),"user:"+row.getOwnerId()));
    }

    private SimpleMailMessage message(DepositLog row) {
        var room = rooms.findById(row.getRoomId()).orElseThrow();
        String time = row.getCancelledAt().atZone(ZoneId.of("Asia/Ho_Chi_Minh"))
                .format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"));
        var message = new SimpleMailMessage();
        message.setFrom(settings.effectiveFrom());message.setTo(row.getTenantEmail());
        message.setSubject((settings.isTestMode() ? "[TEST] " : "") + "[NestHub] Chủ trọ chưa xác nhận tiền cọc - " + row.getOrderCode());
        message.setText("""
                Chào %s,

                Chủ trọ đã chọn “Chưa nhận tiền mặt” và hủy đơn đặt cọc của bạn trên NestHub.

                Mã đơn: %s
                Nhà trọ: %s
                Phòng: %s
                Tiền cọc: %s đ
                Phương thức: Tiền mặt
                Thời gian hủy: %s (giờ Việt Nam)

                Lượt giữ phòng của đơn này đã được giải phóng. Đây là thao tác do chủ trọ ghi nhận, không phải xác nhận của ngân hàng.
                Nếu bạn đã giao tiền hoặc nghi ngờ chủ trọ bấm nhầm, hãy liên hệ trực tiếp chủ trọ để kiểm tra trước khi đặt cọc hoặc thanh toán lại.
                NestHub không tự hoàn tiền mặt. Nếu bạn chưa giao tiền, bạn có thể chọn phòng và tạo đơn mới.

                NestHub
                """.formatted(row.getTenantName(), row.getOrderCode(), room.getProperty().getName(), room.getRoomNumber(),
                        java.text.NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN")).format(row.getAmount()), time));
        return message;
    }
}
