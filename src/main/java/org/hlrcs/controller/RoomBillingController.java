/*
 * Module Thanh toán, hóa đơn và đặt cọc · Backend Spring Boot.
 * Tiếp nhận yêu cầu từ HTTP cho phòng · hóa đơn và công nợ rồi gọi tầng nghiệp vụ.
 * Phụ thuộc nội bộ gồm «RoomBillingRequest.java», «ApiResponse.java», «BillingNotificationService.java», «RoomBillingService.java».
 * Điểm đọc đầu tiên gồm «RoomBillingController», «list», «schedule», «draft», «bulkCreate», «bulkCreateAndSend», «BulkCreateAndSendResponse».
 * RoomBillingController.java · F01393 · docs/modules/M02.md. Tra chính sách và kiểu dữ liệu từ A00310 đến A00328 trong API_DOCUMENTATION.md.
 */
package org.hlrcs.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.request.RoomBillingRequest;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.BillingNotificationService;
import org.hlrcs.service.RoomBillingService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/* Tiếp nhận HTTP cho phòng · hóa đơn và công nợ và chuyển dữ liệu sang lớp nghiệp vụ. */
@RestController
@RequestMapping("/api/host/room-billing")
@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")
@RequiredArgsConstructor
public class RoomBillingController {
    private final RoomBillingService billing;
    private final BillingNotificationService notifications;

    /*
     * Xử lý GET /api/host/room-billing.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «propertyId» · nhà trọ (Integer @RequestParam), «month» · kỳ tháng (String @RequestParam).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Ledger>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.list».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · list».
     * H06390 · A00310.
     */
    @GetMapping
    public ApiResponse<RoomBillingService.Ledger> list(@RequestParam Integer propertyId, @RequestParam String month) {
        return ApiResponse.success(billing.list(propertyId, month));
    }

    /*
     * Xử lý PUT /api/host/room-billing/schedule.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.Schedule @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Ledger>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.setSchedule».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · schedule».
     * H06391 · A00311.
     */
    @PutMapping("/schedule")
    public ApiResponse<RoomBillingService.Ledger> schedule(@Valid @RequestBody RoomBillingRequest.Schedule request) {
        return ApiResponse.success(billing.setSchedule(request));
    }

    /*
     * Xử lý PUT /api/host/room-billing/draft.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.Draft @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Bill>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.draft».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · draft».
     * H06392 · A00312.
     */
    @PutMapping("/draft")
    public ApiResponse<RoomBillingService.Bill> draft(@Valid @RequestBody RoomBillingRequest.Draft request) {
        return ApiResponse.success(billing.draft(request));
    }

    /*
     * Xử lý POST /api/host/room-billing/bulk-create.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.BulkCreate @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.BulkCreateResult>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.bulkCreate».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · bulkCreate».
     * H06393 · A00313.
     */
    @PostMapping("/bulk-create")
    public ApiResponse<RoomBillingService.BulkCreateResult> bulkCreate(@Valid @RequestBody RoomBillingRequest.BulkCreate request) {
        return ApiResponse.success(billing.bulkCreate(request));
    }

    /*
     * Xử lý POST /api/host/room-billing/bulk-create-and-send.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.BulkCreate @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BulkCreateAndSendResponse>».
     * Thao tác chính đi qua «billing.bulkCreate», «request.issueImmediately», «Boolean.FALSE.equals», «request.sendEmail», «createResult.items».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · bulkCreateAndSend».
     */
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

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «BulkCreateAndSendResponse». */
    public record BulkCreateAndSendResponse(
            RoomBillingService.BulkCreateResult createResult,
            BillingNotificationService.BatchSendResult dispatchResult
    ) {}

    /*
     * Xử lý GET /api/host/room-billing/{id}.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.detail».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · detail».
     * H06395 · A00315.
     */
    @GetMapping("/{id}")
    public ApiResponse<RoomBillingService.Detail> detail(@PathVariable Long id) {
        return ApiResponse.success(billing.detail(id));
    }

    /*
     * Xử lý POST /api/host/room-billing/{id}/issue.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.Issue @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Bill>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.issue».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · issue».
     * H06396 · A00316.
     */
    @PostMapping("/{id}/issue")
    public ApiResponse<RoomBillingService.Bill> issue(@PathVariable Long id, @Valid @RequestBody RoomBillingRequest.Issue request) {
        return ApiResponse.success(billing.issue(id, request));
    }

    /*
     * Xử lý POST /api/host/room-billing/{id}/issue-and-send.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.IssueAndSend @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<IssueAndSendResponse>».
     * Thao tác chính đi qua «billing.issue», «request.revision», «notifications.sendSingle», «issuedBill.id», «request.channels».
     * H06397 · A00317.
     */
    @PostMapping("/{id}/issue-and-send")
    public ApiResponse<IssueAndSendResponse> issueAndSend(@PathVariable Long id, @Valid @RequestBody RoomBillingRequest.IssueAndSend request) {
        var issuedBill = billing.issue(id, new RoomBillingRequest.Issue(request.revision()));
        var sendResult = notifications.sendSingle(issuedBill.id(), request.channels(), request.requestKey());
        return ApiResponse.success(new IssueAndSendResponse(issuedBill, sendResult));
    }

    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «IssueAndSendResponse». */
    public record IssueAndSendResponse(RoomBillingService.Bill bill, BillingNotificationService.SendResult dispatch) {}

    /*
     * Xử lý POST /api/host/room-billing/{id}/cancel.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.CancelBill @Valid @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Bill>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.cancelBill», «request.reason».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · cancel».
     * H06398 · A00318.
     */
    @PostMapping("/{id}/cancel")
    public ApiResponse<RoomBillingService.Bill> cancel(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) RoomBillingRequest.CancelBill request) {
        return ApiResponse.success("Đã hủy hóa đơn.", billing.cancelBill(id, request != null ? request.reason() : null));
    }

    /*
     * Xử lý POST /api/host/room-billing/{id}/payments.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.Payment @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.pay».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · payment».
     * H06399 · A00319.
     */
    @PostMapping("/{id}/payments")
    public ApiResponse<RoomBillingService.Detail> payment(@PathVariable Long id, @Valid @RequestBody RoomBillingRequest.Payment request) {
        return ApiResponse.success(billing.pay(id, request));
    }

    /*
     * Xử lý GET /api/host/room-billing/{id}/dispatch-preview.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BillingNotificationService.SinglePreview>».
     * Thao tác chính đi qua «ApiResponse.success», «notifications.previewSingle».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · dispatchPreview».
     * H06400 · A00320.
     */
    @GetMapping("/{id}/dispatch-preview")
    public ApiResponse<BillingNotificationService.SinglePreview> dispatchPreview(@PathVariable Long id) {
        return ApiResponse.success(notifications.previewSingle(id));
    }

    /*
     * Xử lý POST /api/host/room-billing/dispatch-preview.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.DispatchPreview @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BillingNotificationService.BatchPreview>».
     * Thao tác chính đi qua «ApiResponse.success», «notifications.previewBatch», «request.billIds».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · batchDispatchPreview».
     * H06401 · A00321.
     */
    @PostMapping("/dispatch-preview")
    public ApiResponse<BillingNotificationService.BatchPreview> batchDispatchPreview(@Valid @RequestBody RoomBillingRequest.DispatchPreview request) {
        return ApiResponse.success(notifications.previewBatch(request.billIds()));
    }

    /*
     * Xử lý POST /api/host/room-billing/{id}/send.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.SendBill @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BillingNotificationService.SendResult>».
     * Thao tác chính đi qua «ApiResponse.success», «notifications.sendSingle», «request.channels», «request.requestKey».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · send».
     * H06402 · A00322.
     */
    @PostMapping("/{id}/send")
    public ApiResponse<BillingNotificationService.SendResult> send(@PathVariable Long id, @Valid @RequestBody RoomBillingRequest.SendBill request) {
        return ApiResponse.success(notifications.sendSingle(id, request.channels(), request.requestKey()));
    }

    /*
     * Xử lý POST /api/host/room-billing/{id}/send-email.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.EmailAction @Valid @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BillingNotificationService.SendResult>».
     * Thao tác chính đi qua «request.requestKey», «UUID.randomUUID», «ApiResponse.success», «notifications.sendInvoiceEmail».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · sendEmail».
     * H06403 · A00323.
     */
    @PostMapping("/{id}/send-email")
    public ApiResponse<BillingNotificationService.SendResult> sendEmail(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) RoomBillingRequest.EmailAction request) {
        String key = request != null && request.requestKey() != null && !request.requestKey().isBlank()
                ? request.requestKey().trim()
                : UUID.randomUUID().toString();
        return ApiResponse.success(notifications.sendInvoiceEmail(id, false, key));
    }

    /*
     * Xử lý POST /api/host/room-billing/{id}/remind-email.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.EmailAction @Valid @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BillingNotificationService.SendResult>».
     * Thao tác chính đi qua «request.requestKey», «UUID.randomUUID», «ApiResponse.success», «notifications.sendInvoiceEmail».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · remindEmail».
     * H06404 · A00324.
     */
    @PostMapping("/{id}/remind-email")
    public ApiResponse<BillingNotificationService.SendResult> remindEmail(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) RoomBillingRequest.EmailAction request) {
        String key = request != null && request.requestKey() != null && !request.requestKey().isBlank()
                ? request.requestKey().trim()
                : UUID.randomUUID().toString();
        return ApiResponse.success(notifications.sendInvoiceEmail(id, true, key));
    }

    /*
     * Xử lý POST /api/host/room-billing/send-batch.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «request» · yêu cầu (RoomBillingRequest.SendBatch @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<BillingNotificationService.BatchSendResult>».
     * Thao tác chính đi qua «ApiResponse.success», «notifications.sendBatch», «request.billIds», «request.channels», «request.requestKey».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · sendBatch».
     * H06405 · A00325.
     */
    @PostMapping("/send-batch")
    public ApiResponse<BillingNotificationService.BatchSendResult> sendBatch(@Valid @RequestBody RoomBillingRequest.SendBatch request) {
        return ApiResponse.success(notifications.sendBatch(request.billIds(), request.channels(), request.requestKey()));
    }

    /*
     * Xử lý PATCH /api/host/room-billing/tenancies/{tenancyId}/billing-email.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «tenancyId» · đợt thuê (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.UpdateBillingEmail @Valid @RequestBody).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<Map<String, Object>>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.updateTenancyBillingEmail», «request.email».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · updateTenancyBillingEmail».
     * H06406 · A00326.
     */
    @PatchMapping("/tenancies/{tenancyId}/billing-email")
    public ApiResponse<Map<String, Object>> updateTenancyBillingEmail(
            @PathVariable Long tenancyId,
            @Valid @RequestBody RoomBillingRequest.UpdateBillingEmail request) {
        return ApiResponse.success("Đã cập nhật email nhận hóa đơn cho người thuê.",
                billing.updateTenancyBillingEmail(tenancyId, request.email()));
    }

    /*
     * Xử lý POST /api/host/room-billing/{id}/proofs/{proofId}/approve.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «proofId» (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.ProofReview @Valid @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.approveProof».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · approveProof».
     * H06407 · A00327.
     */
    @PostMapping("/{id}/proofs/{proofId}/approve")
    public ApiResponse<RoomBillingService.Detail> approveProof(
            @PathVariable Long id,
            @PathVariable Long proofId,
            @Valid @RequestBody(required = false) RoomBillingRequest.ProofReview request) {
        return ApiResponse.success(billing.approveProof(id, proofId, request));
    }

    /*
     * Xử lý POST /api/host/room-billing/{id}/proofs/{proofId}/reject.
     * Quy tắc HTTP theo SecurityConfig — ROOM_HOST, ADMIN. Đối chiếu thêm điều kiện nghiệp vụ trong docs/API_MAPPING.md.
     * Đầu vào gồm «id» · định danh (Long @PathVariable), «proofId» (Long @PathVariable), «request» · yêu cầu (RoomBillingRequest.ProofReview @Valid @RequestBody(required = false)).
     * Quyền khai báo tại lớp hoặc phương thức qua @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')").
     * Trả về «ApiResponse<RoomBillingService.Detail>».
     * Thao tác chính đi qua «ApiResponse.success», «billing.rejectProof».
     * Lời gọi cùng phương thức và đường dẫn gồm «room-billing.js · rejectProof».
     * H06408 · A00328.
     */
    @PostMapping("/{id}/proofs/{proofId}/reject")
    public ApiResponse<RoomBillingService.Detail> rejectProof(
            @PathVariable Long id,
            @PathVariable Long proofId,
            @Valid @RequestBody(required = false) RoomBillingRequest.ProofReview request) {
        return ApiResponse.success(billing.rejectProof(id, proofId, request));
    }
}
