package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.BillingNotificationService;
import org.hlrcs.service.RoomBillingService;
import org.hlrcs.service.CheckoutSettlements;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/host/room-billing")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class RoomBillingController {
    private final RoomBillingService billing;
    private final CheckoutSettlements settlements;
    private final BillingNotificationService notifications;

    @PostMapping("/settlements/{tenancyId}/approve")
    public ApiResponse<CheckoutSettlements.Statement> approveSettlement(@PathVariable Long tenancyId,
            @RequestParam Integer propertyId, @RequestBody CheckoutSettlements.Totals totals) {
        return ApiResponse.success(settlements.approve(propertyId, tenancyId, totals));
    }

    @GetMapping
    public ApiResponse<RoomBillingService.Ledger> list(@RequestParam Integer propertyId, @RequestParam String month) {
        return ApiResponse.success(billing.list(propertyId, month));
    }

    @PutMapping("/schedule")
    public ApiResponse<RoomBillingService.Ledger> schedule(@Valid @RequestBody RoomBillingRequest.Schedule request) {
        return ApiResponse.success(billing.setSchedule(request));
    }

    @PutMapping("/draft")
    public ApiResponse<RoomBillingService.Bill> draft(@Valid @RequestBody RoomBillingRequest.Draft request) {
        return ApiResponse.success(billing.draft(request));
    }

    @PostMapping("/bulk-create")
    public ApiResponse<RoomBillingService.BulkCreateResult> bulkCreate(@Valid @RequestBody RoomBillingRequest.BulkCreate request) {
        return ApiResponse.success(billing.bulkCreate(request));
    }

    /**
     * Orchestrates batch invoice creation/issuance in its own DB transaction,
     * and dispatches HTML emails + in-app notifications ONLY AFTER the DB commit succeeds.
     */
    @PostMapping("/bulk-create-and-send")
    public ApiResponse<BulkCreateAndSendResponse> bulkCreateAndSend(@Valid @RequestBody RoomBillingRequest.BulkCreate request) {
        var createResult = billing.bulkCreate(request);
        BillingNotificationService.BatchSendResult dispatchResult = null;
        if (request.issueImmediately() && !Boolean.FALSE.equals(request.sendEmail())) {
            List<Long> issuedIds = createResult.items().stream()
                    .filter(item -> "ISSUED".equals(item.outcome()) && item.billId() != null)
                    .map(RoomBillingService.BulkCreateItem::billId)
                    .toList();
            if (!issuedIds.isEmpty()) {
                String reqKey = request.requestKey() != null && !request.requestKey().isBlank()
                        ? request.requestKey().trim()
                        : UUID.randomUUID().toString();
                dispatchResult = notifications.sendBatch(issuedIds, List.of("EMAIL", "IN_APP"), reqKey);
            }
        }
        return ApiResponse.success(new BulkCreateAndSendResponse(createResult, dispatchResult));
    }

    public record BulkCreateAndSendResponse(
            RoomBillingService.BulkCreateResult createResult,
            BillingNotificationService.BatchSendResult dispatchResult
    ) {}

    @GetMapping("/{id}")
    public ApiResponse<RoomBillingService.Detail> detail(@PathVariable Long id) {
        return ApiResponse.success(billing.detail(id));
    }

    @PostMapping("/{id}/issue")
    public ApiResponse<RoomBillingService.Bill> issue(@PathVariable Long id, @Valid @RequestBody RoomBillingRequest.Issue request) {
        return ApiResponse.success(billing.issue(id, request));
    }

    @PostMapping("/{id}/issue-and-send")
    public ApiResponse<IssueAndSendResponse> issueAndSend(@PathVariable Long id, @Valid @RequestBody RoomBillingRequest.IssueAndSend request) {
        var issuedBill = billing.issue(id, new RoomBillingRequest.Issue(request.revision()));
        var sendResult = notifications.sendSingle(issuedBill.id(), request.channels(), request.requestKey());
        return ApiResponse.success(new IssueAndSendResponse(issuedBill, sendResult));
    }

    public record IssueAndSendResponse(RoomBillingService.Bill bill, BillingNotificationService.SendResult dispatch) {}

    @PostMapping("/{id}/cancel")
    public ApiResponse<RoomBillingService.Bill> cancel(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) RoomBillingRequest.CancelBill request) {
        return ApiResponse.success("Đã hủy hóa đơn.", billing.cancelBill(id, request != null ? request.reason() : null));
    }

    @PostMapping("/{id}/payments")
    public ApiResponse<RoomBillingService.Detail> payment(@PathVariable Long id, @Valid @RequestBody RoomBillingRequest.Payment request) {
        return ApiResponse.success(billing.pay(id, request));
    }

    @GetMapping("/{id}/dispatch-preview")
    public ApiResponse<BillingNotificationService.SinglePreview> dispatchPreview(@PathVariable Long id) {
        return ApiResponse.success(notifications.previewSingle(id));
    }

    @PostMapping("/dispatch-preview")
    public ApiResponse<BillingNotificationService.BatchPreview> batchDispatchPreview(@Valid @RequestBody RoomBillingRequest.DispatchPreview request) {
        return ApiResponse.success(notifications.previewBatch(request.billIds()));
    }

    @PostMapping("/{id}/send")
    public ApiResponse<BillingNotificationService.SendResult> send(@PathVariable Long id, @Valid @RequestBody RoomBillingRequest.SendBill request) {
        return ApiResponse.success(notifications.sendSingle(id, request.channels(), request.requestKey()));
    }

    @PostMapping("/{id}/send-email")
    public ApiResponse<BillingNotificationService.SendResult> sendEmail(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) RoomBillingRequest.EmailAction request) {
        String key = request != null && request.requestKey() != null && !request.requestKey().isBlank()
                ? request.requestKey().trim()
                : UUID.randomUUID().toString();
        return ApiResponse.success(notifications.sendInvoiceEmail(id, false, key));
    }

    @PostMapping("/{id}/remind-email")
    public ApiResponse<BillingNotificationService.SendResult> remindEmail(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) RoomBillingRequest.EmailAction request) {
        String key = request != null && request.requestKey() != null && !request.requestKey().isBlank()
                ? request.requestKey().trim()
                : UUID.randomUUID().toString();
        return ApiResponse.success(notifications.sendInvoiceEmail(id, true, key));
    }

    @PostMapping("/send-batch")
    public ApiResponse<BillingNotificationService.BatchSendResult> sendBatch(@Valid @RequestBody RoomBillingRequest.SendBatch request) {
        return ApiResponse.success(notifications.sendBatch(request.billIds(), request.channels(), request.requestKey()));
    }

    @PatchMapping("/tenancies/{tenancyId}/billing-email")
    public ApiResponse<Map<String, Object>> updateTenancyBillingEmail(
            @PathVariable Long tenancyId,
            @Valid @RequestBody RoomBillingRequest.UpdateBillingEmail request) {
        return ApiResponse.success("Đã cập nhật email nhận hóa đơn cho người thuê.",
                billing.updateTenancyBillingEmail(tenancyId, request.email()));
    }

    @PostMapping("/{id}/proofs/{proofId}/approve")
    public ApiResponse<RoomBillingService.Detail> approveProof(
            @PathVariable Long id,
            @PathVariable Long proofId,
            @Valid @RequestBody(required = false) RoomBillingRequest.ProofReview request) {
        return ApiResponse.success(billing.approveProof(id, proofId, request));
    }

    @PostMapping("/{id}/proofs/{proofId}/reject")
    public ApiResponse<RoomBillingService.Detail> rejectProof(
            @PathVariable Long id,
            @PathVariable Long proofId,
            @Valid @RequestBody(required = false) RoomBillingRequest.ProofReview request) {
        return ApiResponse.success(billing.rejectProof(id, proofId, request));
    }
}
