# Từ mô hình Java đến dữ liệu

Phạm vi là ánh xạ trong mã. Không kết nối cơ sở dữ liệu của người dùng. Đọc bảng cùng entity, repository và script vì lược đồ ở máy triển khai có thể khác. Cột không có name tường minh dùng cách đổi camelCase sang snake_case để tra cứu. Kiểm tra chiến lược đặt tên lúc chạy nếu có khác biệt. Quan hệ collection có thể dùng cột bên đối diện. Hậu tố Id một mình không xác lập khóa ngoại.

## Các điểm cần bảo toàn

- Nhà trọ, loại phòng và phòng phải cùng phạm vi quản lý. Nhánh ghi kiểm tra chủ sở hữu trước khi thay đổi. Trạng thái thuê và cờ cho phép hiển thị phục vụ hai quyết định riêng.
- Hồ sơ thuê nối với hợp đồng qua mã hợp đồng. Bảng room_occupants ghi người ở. Trong thời gian chờ kích hoạt, có hồ sơ chưa đủ để suy ra phòng đã OCCUPIED.
- Đơn giữ phòng dùng activeRoomId để nhận diện chỗ giữ còn hiệu lực. Tác vụ hết hạn trả trường này về null. Mã tham chiếu giao dịch giúp xử lý lần báo lại từ nhà cung cấp.
- Tách room_bills, room_bill_items, room_bill_payments, room_bill_payment_proofs và room_bill_notification_logs để phân biệt nghĩa vụ, chi tiết, tiền đã thu, bằng chứng và lần gửi. Không cộng tiền từ nhật ký gửi.
- messaging_conversations và messaging_messages phục vụ cặp người dùng. property_group_members kiểm soát tư cách nhóm. Tệp nhắn riêng và tệp nhóm có kho riêng.

## Quan hệ được khai báo trong JPA

Mũi tên từ field đến entity đích. Sơ đồ chỉ chọn một phần liên kết có kiểu đối tượng để dễ đọc.

~~~mermaid
flowchart LR
  Booking -->|renter| User
  Booking -->|roomType| RoomType
  Booking -->|processedBy| User
  Comment -->|post| Post
  Comment -->|author| User
  DirectMessage -->|conversation| DirectConversation
  DirectMessage -->|sender| User
  DirectMessage -->|replyTo| DirectMessage
  Feedback -->|user| User
  Feedback -->|property| Property
  Post -->|author| User
  Post -->|reviewer| User
  Property -->|owner| User
  Property -->|registration| PropertyRegistration
  PropertyGroupMember -->|group| PropertyGroupChat
  PropertyRegistration -->|user| User
  PropertyRegistration -->|reviewer| User
  PropertyRegistration -->|assignedStaff| User
  Room -->|property| Property
  Room -->|roomType| RoomType
  RoomOccupant -->|tenancy| RoomTenancy
  RoomType -->|property| Property
  RoomType -->|availabilityConfirmedBy| User
  Service -->|provider| User
  Service -->|category| ServiceCategory
  Service -->|registration| ServiceRegistration
  UserCapability -->|user| User
  UserCapability -->|capability| Capability
~~~

## Tra cứu các phương thức repository

Dùng tên hàm để mở điều kiện WHERE, khóa và tập cột được chọn. Tên hàm findBy mô tả điều kiện dẫn xuất khi không có truy vấn khai báo riêng. Với @Query hãy đọc chính câu truy vấn. @Lock cần được đối chiếu cùng transaction tại nơi gọi.

| Repository và bảng | Phương thức khai báo | Nơi gọi tĩnh |
|---|---|---|
| [ContractDocumentVersionRepository](../src/main/java/org/hlrcs/document/repository/ContractDocumentVersionRepository.java#L25) `contract_document_versions` | `findByContractIdOrderByVersionNumberDesc` | `DocumentProcessingOrchestrator.listContractVersions` |
| [ContractDocumentVersionRepository](../src/main/java/org/hlrcs/document/repository/ContractDocumentVersionRepository.java#L32) `contract_document_versions` | `findFirstByContractIdOrderByVersionNumberDesc` | `DocumentProcessingOrchestrator.generateContractDocument` · `DocumentProcessingOrchestrator.downloadContractVersion` |
| [ContractDocumentVersionRepository](../src/main/java/org/hlrcs/document/repository/ContractDocumentVersionRepository.java#L39) `contract_document_versions` | `findByContractIdAndVersionNumber` | `DocumentProcessingOrchestrator.downloadContractVersion` |
| [ContractTemplateAssetRepository](../src/main/java/org/hlrcs/document/repository/ContractTemplateAssetRepository.java#L25) `contract_template_assets` | `findByTemplateCode` | `DocumentProcessingOrchestrator.uploadContractTemplate` · `DocumentProcessingOrchestrator.resolveTemplateBytes` |
| [ContractTemplateAssetRepository](../src/main/java/org/hlrcs/document/repository/ContractTemplateAssetRepository.java#L32) `contract_template_assets` | `findByOwnerUserIdOrSystemDefaultTrueOrderByUpdatedAtDesc` | `DocumentProcessingOrchestrator.listTemplates` |
| [ContractTemplateVersionRepository](../src/main/java/org/hlrcs/document/repository/ContractTemplateVersionRepository.java#L24) `contract_template_versions` | `findByTemplateIdOrderByVersionNumberDesc` | — |
| [ContractTemplateVersionRepository](../src/main/java/org/hlrcs/document/repository/ContractTemplateVersionRepository.java#L31) `contract_template_versions` | `findByTemplateIdAndVersionNumber` | `DocumentProcessingOrchestrator.resolveTemplateBytes` |
| [DocumentAuditLogRepository](../src/main/java/org/hlrcs/document/repository/DocumentAuditLogRepository.java#L23) `document_audit_logs` | `findTop50ByDocumentIdOrderByCreatedAtDesc` | — |
| [DocumentProcessingJobRepository](../src/main/java/org/hlrcs/document/repository/DocumentProcessingJobRepository.java#L24) `document_processing_jobs` | `findByJobUuid` | — |
| [DocumentProcessingJobRepository](../src/main/java/org/hlrcs/document/repository/DocumentProcessingJobRepository.java#L31) `document_processing_jobs` | `findFirstByDocumentIdOrderByCreatedAtDesc` | `DocumentProcessingOrchestrator.reprocessDocument` · `DocumentProcessingOrchestrator.requireLatestJob` |
| [DocumentProcessingJobRepository](../src/main/java/org/hlrcs/document/repository/DocumentProcessingJobRepository.java#L38) `document_processing_jobs` | `findFirstByOwnerUserIdAndIdempotencyKeyOrderByCreatedAtDesc` | `DocumentProcessingOrchestrator.startAsyncProcessing` |
| [DocumentProcessingJobRepository](../src/main/java/org/hlrcs/document/repository/DocumentProcessingJobRepository.java#L45) `document_processing_jobs` | `findByDocumentIdOrderByCreatedAtDesc` | — |
| [DocumentRecordRepository](../src/main/java/org/hlrcs/document/repository/DocumentRecordRepository.java#L24) `document_records` | `findByDocumentUuid` | `DocumentProcessingOrchestrator.requireOwnedDocument` |
| [DocumentRecordRepository](../src/main/java/org/hlrcs/document/repository/DocumentRecordRepository.java#L31) `document_records` | `findFirstByOwnerUserIdAndSha256ChecksumAndDocumentTypeOrderByCreatedAtDesc` | `DocumentProcessingOrchestrator.uploadDocument` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L27) `bank_accounts` | `findByLandlordIdOrderByDefaultAccountDescStatusAscCreatedAtDesc` | `SepayBillingAccountBridge.upsertSepayBankAccount` · `PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L34) `bank_accounts` | `findByLandlordIdAndStatusOrderByDefaultAccountDescCreatedAtDesc` | `PropertyPaymentSettingsService.listForLandlord` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L41) `bank_accounts` | `findByIdAndLandlordId` | `PaymentAccountResolver.resolveForProperty` · `PropertyPaymentSettingsService.validateTargetAccount` · `SepayLinkService.syncAccountResult` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L48) `bank_accounts` | `findByLandlordIdAndDefaultAccountTrueAndStatus` | `PaymentAccountResolver.resolveForProperty` · `SepayBillingAccountBridge.upsertSepayBankAccount` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L54) `bank_accounts` | `existsByLandlordIdAndBankBinAndAccountNumber` | — |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L60) `bank_accounts` | `existsByLandlordIdAndBankBinAndAccountNumberAndIdNot` | — |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L67) `bank_accounts` | `existsByBankBin` | `BankDirectoryService.upsertBanks` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L74) `bank_accounts` | `existsByQrImageId` | `PaymentQrAssetService.deleteIfUnreferenced` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L81) `bank_accounts` | `existsByQrImageIdAndIdNot` | `PaymentQrAssetService.deleteIfUnreferenced` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L87) `bank_accounts` | `findByIdInAndLandlordId` | — |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L94) `bank_accounts` | `findByLandlordIdAndSepayAccountIdIsNotNull` | `BillingNotificationService.buildQrView` · `InvoiceTransferContentService.usesSepay` · `PropertyBillingConfigService.sepaySummary` · `PropertyBillingConfigService.buildPaymentQrForBill` |
| [BankAccountRepository](../src/main/java/org/hlrcs/repository/BankAccountRepository.java#L100) `bank_accounts` | `findByLandlordIdAndSepayAccountId` | — |
| [BankReconciliationTransactionRepository](../src/main/java/org/hlrcs/repository/BankReconciliationTransactionRepository.java#L25) `bank_reconciliation_transactions` | `findByPropertyIdAndExternalTxId` | `PropertyBillingConfigService.processWebhook` |
| [BankReconciliationTransactionRepository](../src/main/java/org/hlrcs/repository/BankReconciliationTransactionRepository.java#L32) `bank_reconciliation_transactions` | `findByIdAndOwnerId` | `PropertyBillingConfigService.assignUnmatchedTransaction` |
| [BankReconciliationTransactionRepository](../src/main/java/org/hlrcs/repository/BankReconciliationTransactionRepository.java#L39) `bank_reconciliation_transactions` | `findTop50ByPropertyIdAndOwnerIdOrderByReceivedAtDescIdDesc` | `PropertyBillingConfigService.getSettings` |
| [BankReconciliationTransactionRepository](../src/main/java/org/hlrcs/repository/BankReconciliationTransactionRepository.java#L46) `bank_reconciliation_transactions` | `countByPropertyIdAndOwnerIdAndStatus` | `PropertyBillingConfigService.summaryForProperty` · `PropertyBillingConfigService.getSettings` |
| [BankRepository](../src/main/java/org/hlrcs/repository/BankRepository.java#L24) `banks` | `findByActiveTrueOrderByShortNameAsc` | `BankDirectoryService.reloadCacheFromDb` |
| [BankRepository](../src/main/java/org/hlrcs/repository/BankRepository.java#L31) `banks` | `findByBin` | `BankAccountService.getMyAccountDetail` · `BankAccountService.setDefaultAccount` · `BankAccountService.deactivateAccount` · `BankAccountService.generateStaticQrPreview` |
| [BankRepository](../src/main/java/org/hlrcs/repository/BankRepository.java#L38) `banks` | `findByBankCodeIgnoreCase` | `BankDirectoryService.findSupportedBankByBinOrCode` · `PaymentAccountResolver.resolveForProperty` · `SepayBillingAccountBridge.resolveBankBin` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L34) `bookings` | `findReviewDueIds` `@Query` | `ViewingService.expirePending` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L43) `bookings` | `findOfferDueIds` `@Query` | `ViewingService.expirePending` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L52) `bookings` | `searchMine` `@Query` | `ViewingService.list` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L64) `bookings` | `countMine` `@Query` | `ViewingService.list` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L73) `bookings` | `countByRenter_UserIdAndStatusAndScheduledDateAfter` | `ViewingService.list` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L80) `bookings` | `findDueIds` `@Query` | — |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L93) `bookings` | `findForDecision` `@Lock` · `@Query` | `ViewingService.update` · `ViewingService.cancel` · `ViewingService.applyAvailability` · `ViewingService.respondOffer` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L102) `bookings` | `findByRenter_UserId` | — |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L110) `bookings` | `findByRenter_UserIdAndStatus` | — |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L119) `bookings` | `findByBookingIdAndRenter_UserId` | `ViewingService.detail` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L127) `bookings` | `existsByBookingIdAndRenter_UserId` | `ViewingService.update` · `ViewingService.cancel` · `ViewingService.respondOffer` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L135) `bookings` | `findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndStatusOrderByBookingIdDesc` | `ViewingService.pendingFor` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L143) `bookings` | `existsByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateAndStatusInAndBookingIdNot` | — |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L152) `bookings` | `findByBookingIdAndRoomType_Property_Owner_UserId` | `HostViewingService.detail` · `HostViewingService.availableRooms` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L160) `bookings` | `existsByBookingIdAndRoomType_Property_Owner_UserId` | `ViewingService.applyAvailability` · `ViewingService.decide` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L167) `bookings` | `findFirstByRenter_UserIdAndRoomType_RoomTypeIdAndScheduledDateOrderByBookingIdDesc` | — |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L176) `bookings` | `existsByRoomType_RoomTypeId` | `HostRoomTypeService.delete` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L183) `bookings` | `countByRoomType_Property_PropertyIdAndStatus` | `HostPropertyService.detail` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L190) `bookings` | `findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc` | `HostViewingService.getViewings` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L199) `bookings` | `countByRoomType_Property_Owner_UserIdAndStatus` | `HostDashboardService.getDashboard` |
| [BookingRepository](../src/main/java/org/hlrcs/repository/BookingRepository.java#L207) `bookings` | `findTop5ByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc` | `HostDashboardService.getDashboard` |
| [CapabilityRepository](../src/main/java/org/hlrcs/repository/CapabilityRepository.java#L27) `capabilities` | `findByCode` | `ServiceReviewService.review` · `ServiceRegistrationTests.existingCapabilityAllowsMoreServicesWhileSupplementBlocksUnapprovedApplicant` · `ServiceReviewUnitTests.setUp` · `ServiceReviewUnitTests.prepare` |
| [CapabilityRepository](../src/main/java/org/hlrcs/repository/CapabilityRepository.java#L34) `capabilities` | `existsByCode` | — |
| [CollectedPostRepository](../src/main/java/org/hlrcs/repository/CollectedPostRepository.java#L24) `collected_posts` | `existsByExternalId` | — |
| [CollectedPostRepository](../src/main/java/org/hlrcs/repository/CollectedPostRepository.java#L31) `collected_posts` | `findByExternalId` | `CollectedPostTests.importsEveryImageAndEnrichesExistingDraftWithoutChangingPublishedPosts` |
| [CollectedPostRepository](../src/main/java/org/hlrcs/repository/CollectedPostRepository.java#L40) `collected_posts` | `lockByExternalId` `@Lock` · `@Query` | `CollectedPostService.store` |
| [CollectedPostRepository](../src/main/java/org/hlrcs/repository/CollectedPostRepository.java#L50) `collected_posts` | `feed` `@Query` | `CollectedPostService.feed` |
| [CollectedPostRepository](../src/main/java/org/hlrcs/repository/CollectedPostRepository.java#L60) `collected_posts` | `lockAll` `@Lock` · `@Query` | `CollectedPostService.publish` · `CollectedPostService.delete` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L31) `comments` | `findForModeration` `@Query` | `CommunityCommentReportAssistant.retry` · `CommunityCommentReportAssistant.claim` · `CommunityCommentReportAssistant.finish` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L41) `comments` | `countRootsBefore` `@Query` | `CommunityNotificationService.destination` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L52) `comments` | `countVisibleRootsBefore` `@Query` | `CommunityNotificationService.destination` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L77) `comments` | `countForPosts` `@Query` | `CommunityService.responses` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L88) `comments` | `countByPost_PostId` | `CommunityCommentService.page` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L97) `comments` | `countVisibleByPost` `@Query` | `CommunityCommentService.page` · `CommunityService.response` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L122) `comments` | `countForParents` `@Query` | `CommunityCommentService.page` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L132) `comments` | `countVisibleForParents` `@Query` | `CommunityCommentService.page` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L141) `comments` | `findByCommentIdIn` | `CommunityCommentService.page` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L150) `comments` | `countByPost_PostIdAndParentCommentId` | `CommunityCommentService.response` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L158) `comments` | `findByPost_PostIdAndParentCommentIdIsNull` | `CommunityCommentService.reviewList` · `CommunityCommentService.list` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L167) `comments` | `findByPost_PostIdAndParentCommentIdIsNullAndHiddenByPostAuthorAtIsNull` | `CommunityCommentService.list` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L176) `comments` | `findByPost_PostIdAndParentCommentId` | `CommunityCommentService.reviewList` · `CommunityCommentService.replies` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L185) `comments` | `findByPost_PostIdAndParentCommentIdAndHiddenByPostAuthorAtIsNull` | `CommunityCommentService.replies` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L194) `comments` | `deleteReplies` `@Modifying` · `@Query` | `CommunityCommentService.delete` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L204) `comments` | `clearReplyTargets` `@Modifying` · `@Query` | `CommunityCommentService.delete` |
| [CommentRepository](../src/main/java/org/hlrcs/repository/CommentRepository.java#L214) `comments` | `findByCommentIdAndPost_PostId` | `CommunityCommentHistoryService.history` · `CommunityCommentReportAssistant.view` · `CommunityCommentReportAssistant.replyContext` · `CommunityCommentReportAssistant.eligible` |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L29) `community_comment_reports` | `aiCandidates` `@Query` | `CommunityCommentReportAssistant.claim` |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L37) `community_comment_reports` | `findByPostId` | `CommunityReportArchive.preserve` |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L47) `community_comment_reports` | `locate` `@Query` | `CommunityCommentReportAssistant.retry` · `CommunityCommentReportAssistant.claim` |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L63) `community_comment_reports` | `grouped` `@Query` | — |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L84) `community_comment_reports` | `groupedPosts` `@Query` | — |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L99) `community_comment_reports` | `lockForComment` `@Lock` · `@Query` | `CommunityCommentReportAssistant.retry` · `CommunityCommentReportAssistant.claim` · `CommunityCommentReportAssistant.finish` |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L108) `community_comment_reports` | `findByCommentIdOrderByIdDesc` | `CommunityCommentReportAssistant.view` |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L118) `community_comment_reports` | `totals` `@Query` | — |
| [CommunityCommentReportRepository](../src/main/java/org/hlrcs/repository/CommunityCommentReportRepository.java#L128) `community_comment_reports` | `findReportedCommentIds` `@Query` | `CommunityCommentService.reportedCommentIds` |
| [CommunityCommentRevisionRepository](../src/main/java/org/hlrcs/repository/CommunityCommentRevisionRepository.java#L21) `community_comment_revisions` | `existsByCommentId` | `CommunityCommentHistoryService.record` |
| [CommunityCommentRevisionRepository](../src/main/java/org/hlrcs/repository/CommunityCommentRevisionRepository.java#L28) `community_comment_revisions` | `findByCommentIdAndPostIdOrderByIdDesc` | `CommunityCommentHistoryService.history` |
| [CommunityNotificationRepository](../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L26) `community_notifications` | `findByRecipient_UserId` | `CommunityNotificationService.inbox` |
| [CommunityNotificationRepository](../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L33) `community_notifications` | `findByRecipient_UserIdAndReadFalse` | `CommunityNotificationService.inbox` |
| [CommunityNotificationRepository](../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L40) `community_notifications` | `countByRecipient_UserIdAndReadFalse` | `CommunityNotificationService.inbox` · `CommunityNotificationService.unread` |
| [CommunityNotificationRepository](../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L47) `community_notifications` | `existsByRecipient_UserIdAndEventKey` | `CommunityNotificationService.record` |
| [CommunityNotificationRepository](../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L54) `community_notifications` | `findByNotificationIdAndRecipient_UserId` | `CommunityNotificationService.owned` · `F.F` |
| [CommunityNotificationRepository](../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L62) `community_notifications` | `readAll` `@Modifying` · `@Query` | `CommunityNotificationService.readAll` |
| [CommunityNotificationRepository](../src/main/java/org/hlrcs/repository/CommunityNotificationRepository.java#L72) `community_notifications` | `deleteRead` `@Modifying` · `@Query` | `CommunityNotificationService.deleteRead` |
| [CommunityReportAnalysisRepository](../src/main/java/org/hlrcs/repository/CommunityReportAnalysisRepository.java#L28) `community_report_analyses` | `findFirstByStateOrderByRequestedAtAscReportIdAsc` | `CommunityReportAssistant.claim` · `F.F` |
| [CommunityReportAnalysisRepository](../src/main/java/org/hlrcs/repository/CommunityReportAnalysisRepository.java#L35) `community_report_analyses` | `findByPostId` | `CommunityReportAssistant.view` · `F.F` |
| [CommunityReportAnalysisRepository](../src/main/java/org/hlrcs/repository/CommunityReportAnalysisRepository.java#L44) `community_report_analyses` | `lockById` `@Lock` · `@Query` | `CommunityReportAssistant.request` · `CommunityReportAssistant.claim` · `CommunityReportAssistant.current` · `CommunityReportAssistant.progress` |
| [CommunityReportAnalysisRepository](../src/main/java/org/hlrcs/repository/CommunityReportAnalysisRepository.java#L54) `community_report_analyses` | `expire` `@Modifying` · `@Query` | `CommunityReportAssistant.claim` |
| [CommunityScanRepository](../src/main/java/org/hlrcs/repository/CommunityScanRepository.java#L30) `community_scans` | `findFirstByStateOrderByIdAsc` | `CommunityAutoModeration.claim` · `F.F` |
| [CommunityScanRepository](../src/main/java/org/hlrcs/repository/CommunityScanRepository.java#L37) `community_scans` | `findByPostIdOrderByRevisionDesc` | `CommunityService.detail` · `CommunityAutoBacklogTests.disabledOrUnconfiguredAiDoesNotExposeExistingScanInReviewDetail` · `CommunityAutoBacklogTests.autoProcessesPostsSubmittedWhileOffWithoutDuplicateJobs` · `CommunityAutoBacklogTests.assistClearIsRescannedAndOnlyFreshResultCanDecide` |
| [CommunityScanRepository](../src/main/java/org/hlrcs/repository/CommunityScanRepository.java#L44) `community_scans` | `findByPostIdAndRevision` | `CommunityAutoModeration.queueBacklogBatch` · `CommunityAutoBacklogTests.backlogSkipsOtherStatusesAndUsesOnlyCurrentRevision` · `CommunityAutoBacklogTests.scan` |
| [CommunityScanRepository](../src/main/java/org/hlrcs/repository/CommunityScanRepository.java#L54) `community_scans` | `lockById` `@Lock` · `@Query` | `CommunityAutoModeration.queueBacklogBatch` · `CommunityAutoModeration.claim` · `CommunityAutoModeration.finish` · `F.F` |
| [CommunityScanRepository](../src/main/java/org/hlrcs/repository/CommunityScanRepository.java#L64) `community_scans` | `deleteForPost` `@Modifying` · `@Query` | `CommunityService.delete` |
| [CommunityScanRepository](../src/main/java/org/hlrcs/repository/CommunityScanRepository.java#L74) `community_scans` | `expire` `@Modifying` · `@Query` | `CommunityAutoModeration.processNext` |
| [DepositEmailDeliveryRepository](../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java#L25) `deposit_email_deliveries` | `existsByEventKey` | `DepositEmailNotifications.enqueue` |
| [DepositEmailDeliveryRepository](../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java#L32) `deposit_email_deliveries` | `findTop20ByNextAttemptAtLessThanEqualOrderByIdAsc` | `DepositEmailNotifications.drain` |
| [DepositEmailDeliveryRepository](../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java#L38) `deposit_email_deliveries` | `findFirstByNextAttemptAtIsNotNullOrderByNextAttemptAtAscIdAsc` | `DepositEmailNotifications.drain` |
| [DepositEmailDeliveryRepository](../src/main/java/org/hlrcs/repository/DepositEmailDeliveryRepository.java#L47) `deposit_email_deliveries` | `locked` `@Lock` · `@Query` | `DepositEmailNotifications.drain` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L23) `deposit_logs` | `lockForEmail` `@Lock` · `@Query` | `DepositEmailNotifications.drain` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L32) `deposit_logs` | `findTop20ByCashRejectionEmailStatusAndNextEmailAttemptAtLessThanEqualOrderByIdAsc` | `DepositEmailNotifications.drain` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L39) `deposit_logs` | `existsByActiveRoomId` | `HostRoomsService.delete` · `RoomDepositService.publicRoom` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L46) `deposit_logs` | `existsByActiveRoomIdAndStatus` | `RoomDepositReservations.afterCheckout` · `RoomDepositReservations.checkEdit` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L54) `deposit_logs` | `paidReservationRooms` `@Query` | `RoomMapping.summary` · `RoomMapping.summaries` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L62) `deposit_logs` | `existsByOwnerIdAndPaymentMethodAndCreatedAtAfter` | `SepayDepositSyncService.sync` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L69) `deposit_logs` | `findByActiveRoomId` | `RoomDepositReservations.completeWhenOccupied` · `RoomDepositService.create` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L76) `deposit_logs` | `findTop100ByStatusInAndExpiresAtBefore` | `DepositExpiryJob.expire` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L83) `deposit_logs` | `countByTenantPhoneAndCreatedAtAfter` | `RoomDepositService.create` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L90) `deposit_logs` | `findByOrderCode` | `RoomDepositService.receipt` · `RoomDepositService.updateContact` · `RoomDepositService.recordTransfer` · `UnifiedPropertyPaymentAccountTests.unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L96) `deposit_logs` | `findByBankRefCode` | — |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L103) `deposit_logs` | `findByOwnerIdOrderByIdDesc` | `RoomDepositService.pending` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L110) `deposit_logs` | `existsByOwnerIdAndStatusIn` | `SepayLinkService.select` · `SepayLinkService.disconnect` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L117) `deposit_logs` | `countByOwnerIdAndAccountNumberAndStatusIn` | `BankAccountService.countActiveTransferDeposits` |
| [DepositLogRepository](../src/main/java/org/hlrcs/repository/DepositLogRepository.java#L124) `deposit_logs` | `existsByOwnerIdAndAccountNumberAndStatusIn` | `SepayBillingAccountBridge.synchronizeAll` · `SepayLinkService.allAccountCredentials` |
| [DirectConversationRepository](../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L26) `messaging_conversations` | `findByLowUser_UserIdAndHighUser_UserId` `@Lock` | `MessagingService.open` · `PropertyGroupLifecycleService.findTenantLandlordContacts` · `PropertyGroupLifecycleService.findHostTenantContacts` |
| [DirectConversationRepository](../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L36) `messaging_conversations` | `lock` `@Lock` · `@Query` | `MessagingService.owned` |
| [DirectConversationRepository](../src/main/java/org/hlrcs/repository/DirectConversationRepository.java#L46) `messaging_conversations` | `inbox` `@Query` | `MessagingService.inbox` |
| [DirectMessageAttachmentRepository](../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L26) `messaging_attachments` | `metadata` `@Query` | `MessagingMediaService.metadata` · `MessagingMediaService.matches` |
| [DirectMessageAttachmentRepository](../src/main/java/org/hlrcs/repository/DirectMessageAttachmentRepository.java#L35) `messaging_attachments` | `sharedInConversation` `@Query` | `MessagingMediaService.sharedInConversation` |
| [DirectMessageRepository](../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L25) `messaging_messages` | `findByConversation_IdAndSender_UserIdAndClientMessageId` `@Lock` | `MessagingService.send` |
| [DirectMessageRepository](../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L33) `messaging_messages` | `findFirstByConversation_IdOrderBySequenceNumberDesc` | `MessagingService.view` |
| [DirectMessageRepository](../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L41) `messaging_messages` | `history` `@Query` | `MessagingService.history` |
| [DirectMessageRepository](../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L50) `messaging_messages` | `search` `@Query` | `MessagingService.searchMessages` |
| [DirectMessageRepository](../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L59) `messaging_messages` | `unreadIn` `@Query` | `MessagingService.view` |
| [DirectMessageRepository](../src/main/java/org/hlrcs/repository/DirectMessageRepository.java#L68) `messaging_messages` | `unread` `@Query` | `MessagingService.inbox` |
| [FeedbackRepository](../src/main/java/org/hlrcs/repository/FeedbackRepository.java#L28) `feedbacks` | `publicRatingCounts` `@Query` | `AccommodationService.reviews` |
| [FeedbackRepository](../src/main/java/org/hlrcs/repository/FeedbackRepository.java#L39) `feedbacks` | `publicLatest` `@Query` | `AccommodationService.reviews` |
| [HostApplicationIdentityRepository](../src/main/java/org/hlrcs/repository/HostApplicationIdentityRepository.java#L20) `host_application_identity` | `existsByApplicationIdAndBackContentIsNotNull` | `HostApplicationService.view` · `PropertyRegistrationService.eligibility` |
| [HostApplicationRepository](../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L24) `host_applications` | `countByStatus` | `HostApplicationService.queue` |
| [HostApplicationRepository](../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L31) `host_applications` | `findByUser_UserId` | `HostApplicationService.current` · `HostApplicationService.submit` · `HostOnboardingService.applicantNote` · `HostOnboardingService.accountApplication` |
| [HostApplicationRepository](../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L40) `host_applications` | `findForReview` `@Lock` · `@Query` | `HostApplicationService.review` |
| [HostApplicationRepository](../src/main/java/org/hlrcs/repository/HostApplicationRepository.java#L47) `host_applications` | `findByStatus` | — |
| [HostPlanPurchaseRepository](../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L30) `host_plan_purchases` | `findByOrderCodeAndHostId` | `HostPlanPurchaseService.status` |
| [HostPlanPurchaseRepository](../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L38) `host_plan_purchases` | `findFirstByHostIdAndPlanIdAndStatusOrderByCreatedAtDesc` | `HostPlanPurchaseService.reserve` |
| [HostPlanPurchaseRepository](../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L47) `host_plan_purchases` | `findTop10ByStatusAndNextCheckAtLessThanEqualOrderByNextCheckAtAsc` | `HostPlanPurchaseService.reconcileOpenOrders` |
| [HostPlanPurchaseRepository](../src/main/java/org/hlrcs/repository/HostPlanPurchaseRepository.java#L58) `host_plan_purchases` | `lockByOrderCode` `@Lock` · `@Query` | `HostPlanPurchaseService.start` · `HostPlanPurchaseService.reconcileOpenOrders` · `HostPlanPurchaseService.reconcile` · `HostPlanPurchaseService.apply` |
| [HostPlanRepository](../src/main/java/org/hlrcs/repository/HostPlanRepository.java#L12) — | `findByCode` | `HostPlanService.freeAccess` · `HostPlanService.ensureFree` |
| [HostSubscriptionRepository](../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L20) — | `futureTransitions` | `RealtimeDeadlines.initializeFutureTransitions` |
| [HostSubscriptionRepository](../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L28) — | `findByHostIdAndRevokedAtIsNull` | `HostPlanService.grant` · `HostPlanService.activatePurchase` · `HostPlanService.revoke` |
| [HostSubscriptionRepository](../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L35) — | `existsByHostIdAndStartsAtLessThanEqual` | `HostPlanService.legacyAccess` · `HostPlanTransitionTests.previousSubscriptionOrTransitionEndBringsHostBackToFree` · `HostPlanTransitionTests.adminCanRevokeTransitionAccessWithoutAnExistingSubscription` |
| [HostSubscriptionRepository](../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L41) — | `findTop500ByOrderByIdDesc` | `HostPlanService.overview` |
| [HostSubscriptionRepository](../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L48) — | `effective` | `HostPlanService.access` · `HostPlanTransitionTests.effectiveSubscriptionReplacesTransitionRights` |
| [HostSubscriptionRepository](../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L55) — | `findByActiveHostId` | — |
| [HostSubscriptionRepository](../src/main/java/org/hlrcs/repository/HostSubscriptionRepository.java#L62) — | `findTop50ByHostIdOrderByIdDesc` | `HostPlanService.history` · `HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce` · `HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod` |
| [IncidentReportAttachmentRepository](../src/main/java/org/hlrcs/repository/IncidentReportAttachmentRepository.java#L61) `incident_report_attachments` | `metadata` `@Query` | — |
| [IncidentReportHistoryRepository](../src/main/java/org/hlrcs/repository/IncidentReportHistoryRepository.java#L24) `incident_report_history` | `findByReport_IdOrderByCreatedAtAscIdAsc` | `IncidentReportService.buildDetail` |
| [IncidentReportRepository](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L33) `incident_reports` | `findByReportCode` | — |
| [IncidentReportRepository](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L41) `incident_reports` | `findByReporterIdOrderByCreatedAtDescIdDesc` | `IncidentReportService.listMyTenantReports` · `IncidentReportService.listForDirectConversation` |
| [IncidentReportRepository](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L49) `incident_reports` | `findByPropertyIdOrderByCreatedAtDescIdDesc` | `IncidentReportService.listForGroup` |
| [IncidentReportRepository](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L56) `incident_reports` | `findByPropertyIdAndVisibilityOrderByCreatedAtDescIdDesc` | — |
| [IncidentReportRepository](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L65) `incident_reports` | `countByLandlordId` | `IncidentReportService.getLandlordDashboard` |
| [IncidentReportRepository](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L73) `incident_reports` | `countByLandlordIdAndStatus` | `IncidentReportService.getLandlordDashboard` · `IncidentReportService.countPendingForLandlord` |
| [IncidentReportRepository](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L81) `incident_reports` | `countByLandlordIdAndStatusIn` | `IncidentReportService.getLandlordDashboard` |
| [IncidentReportRepository](../src/main/java/org/hlrcs/repository/IncidentReportRepository.java#L90) `incident_reports` | `searchForLandlord` `@Query` | `IncidentReportService.getLandlordDashboard` |
| [InvoicePaymentSettingRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSettingRepository.java#L24) `invoice_payment_settings` | `findByLandlordId` | `InvoicePaymentSettingsService.getForLandlordId` · `InvoicePaymentSettingsService.resolveEntityForLandlord` · `InvoicePaymentSettingsService.updateForCurrentLandlord` · `InvoicePaymentSettingsService.resetToDefault` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L28) `invoice_payment_snapshots` | `hasOutstandingSepayInvoices` `@Query` | `SepayBillingAccountBridge.synchronizeAll` · `SepayLinkService.select` · `SepayLinkService.allAccountCredentials` · `SepayLinkService.disconnect` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L37) `invoice_payment_snapshots` | `findByInvoiceId` | `BillingNotificationService.dispatchBillInternal` · `BillingNotificationService.buildQrView` · `InvoicePaymentService.getInvoicePaymentQr` · `InvoicePaymentService.buildUnifiedPaymentQrView` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L43) `invoice_payment_snapshots` | `findByPaymentCodeIgnoreCase` | — |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L50) `invoice_payment_snapshots` | `existsByPaymentCodeIgnoreCase` | `PaymentCodeGenerator.generateUniqueCode` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L57) `invoice_payment_snapshots` | `existsByBankAccountId` | `BankAccountService.getMyAccountDetail` · `BankAccountService.updateAccount` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L64) `invoice_payment_snapshots` | `existsByBankBin` | `BankDirectoryService.upsertBanks` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L71) `invoice_payment_snapshots` | `existsByQrImageId` | `PaymentQrAssetService.deleteIfUnreferenced` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L78) `invoice_payment_snapshots` | `findByQrImageId` | `PaymentQrAssetService.isTenantAuthorizedForAsset` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L87) `invoice_payment_snapshots` | `countUnpaidInvoicesByBankAccountId` `@Query` | `BankAccountService.listMyAccounts` · `BankAccountService.getMyAccountDetail` · `BankAccountService.updateAccount` · `BankAccountService.setDefaultAccount` |
| [InvoicePaymentSnapshotRepository](../src/main/java/org/hlrcs/repository/InvoicePaymentSnapshotRepository.java#L98) `invoice_payment_snapshots` | `findUnpaidInvoiceIdsByBankAccountId` `@Query` | — |
| [ModerationLogRepository](../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L22) `moderation_logs` | `findVisibleForVerificationStaff` `@Query` | `StaffService.dashboard` · `AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin` |
| [ModerationLogRepository](../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L30) `moderation_logs` | `findAllByOrderByCreatedAtDesc` | `StaffService.dashboard` |
| [ModerationLogRepository](../src/main/java/org/hlrcs/repository/ModerationLogRepository.java#L38) `moderation_logs` | `findByTargetTypeAndTargetIdOrderByCreatedAtDesc` | `CommunityService.detail` · `HostApplicationService.detail` · `ServiceReviewService.detail` · `StaffService.detail` |
| [NoticeReadRepository](../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L50) — | `counts` | `NoticeService.feed` · `NoticeService.counts` |
| [NoticeReadRepository](../src/main/java/org/hlrcs/repository/NoticeReadRepository.java#L61) — | `page` | `NoticeService.feed` |
| [PasswordResetChallengeRepository](../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java#L28) `password_reset_challenges` | `findLocked` `@Lock` · `@Query` | `PasswordResetService.send` · `PasswordResetService.verify` · `PasswordResetService.confirm` |
| [PasswordResetChallengeRepository](../src/main/java/org/hlrcs/repository/PasswordResetChallengeRepository.java#L37) `password_reset_challenges` | `deleteExpiredBefore` `@Modifying` · `@Query` | `PasswordResetService.deleteExpired` |
| [PaymentAuditLogRepository](../src/main/java/org/hlrcs/repository/PaymentAuditLogRepository.java#L26) `payment_audit_logs` | `findTop100ByLandlordIdOrderByCreatedAtDescIdDesc` | `PaymentAuditService.recentForLandlord` · `ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E` · `PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite` |
| [PaymentAuditLogRepository](../src/main/java/org/hlrcs/repository/PaymentAuditLogRepository.java#L35) `payment_audit_logs` | `findRentScheduleOverrides` `@Query` | `PaymentAuditService.rentScheduleOverrides` |
| [PaymentQrAssetRepository](../src/main/java/org/hlrcs/repository/PaymentQrAssetRepository.java#L24) `payment_qr_assets` | `findByIdAndLandlordId` | `PaymentQrAssetService.readRecipient` · `PaymentQrAssetService.requireOwnedAsset` · `PaymentQrAssetService.deleteIfUnreferenced` |
| [PostMediaRepository](../src/main/java/org/hlrcs/repository/PostMediaRepository.java#L26) `post_media` | `findByPost_PostIdOrderByMediaIdAsc` | `CommunityAutoModeration.claim` |
| [PostMediaRepository](../src/main/java/org/hlrcs/repository/PostMediaRepository.java#L32) `post_media` | `idsForPost` | — |
| [PostMediaRepository](../src/main/java/org/hlrcs/repository/PostMediaRepository.java#L40) `post_media` | `findByPost_PostIdAndMediaTypeAndFileContentIsNotNullOrderByMediaIdAsc` | `CommunityImageService.metadata` · `CommunityMessagingContext.resolve` · `CommunityVideoService.metadata` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L25) `posts` | `existsByPostIdAndStatus` | `RealtimeLegacyBridge.community` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L32) `posts` | `latestPostId` `@Query` | `CommunityAutoModeration.prepareBacklog` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L42) `posts` | `pendingBacklogIds` `@Query` | `CommunityAutoModeration.queueBacklogBatch` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L52) `posts` | `countByAuthor_UserId` | `CommunityFeedService.mineCount` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L58) `posts` | `findAllByOrderByCreatedAtAsc` | `StaffService.dashboard` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L67) `posts` | `findByStatusOrderByCreatedAtDescPostIdDesc` | `CommunityService.published` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L76) `posts` | `findByAuthor_UserIdOrderByCreatedAtDescPostIdDesc` | `CommunityService.mine` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L84) `posts` | `findAllByOrderByCreatedAtDescPostIdDesc` | `CommunityService.moderationList` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L95) `posts` | `findForReview` `@Lock` · `@Query` | `CommunityAutoModeration.queueBacklogBatch` · `CommunityAutoModeration.claim` · `CommunityAutoModeration.finish` · `CommunityCommentReportAssistant.retry` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L105) `posts` | `deleteCommentsForPost` `@Modifying` · `@Query` | `CommunityService.delete` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L115) `posts` | `deleteMediaForPost` `@Modifying` · `@Query` | `CommunityService.delete` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L125) `posts` | `deleteRoommateDetailForPost` `@Modifying` · `@Query` | `CommunityService.delete` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L135) `posts` | `deleteRoomTransferDetailForPost` `@Modifying` · `@Query` | `CommunityService.delete` |
| [PostRepository](../src/main/java/org/hlrcs/repository/PostRepository.java#L145) `posts` | `deleteItemDetailForPost` `@Modifying` · `@Query` | `CommunityService.delete` |
| [PropertyAssignmentEventRepository](../src/main/java/org/hlrcs/repository/PropertyAssignmentEventRepository.java#L21) `property_assignment_events` | `lastAssignedAt` | `AutomaticVerificationAssignment.assign` |
| [PropertyAssignmentEventRepository](../src/main/java/org/hlrcs/repository/PropertyAssignmentEventRepository.java#L29) `property_assignment_events` | `findByRegistration_RegistrationIdOrderByAssignmentVersionAsc` | `DevelopmentVerificationAssignments.apply` · `AutomaticVerificationAssignmentTests.leastWorkloadIncludesSupplementButExcludesCompletedAndWritesAuditOnce` · `PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish` · `SharedVerificationQueueTests.unassignedApplicationIsVisibleAndReviewableByBothStaffWithoutCreatingAssignment` |
| [PropertyBillingConfigRepository](../src/main/java/org/hlrcs/repository/PropertyBillingConfigRepository.java#L24) `property_billing_configs` | `existsByOwnerIdAndAccountNumberIsNotNull` | `SepayBillingAccountBridge.upsertSepayBankAccount` |
| [PropertyBillingConfigRepository](../src/main/java/org/hlrcs/repository/PropertyBillingConfigRepository.java#L31) `property_billing_configs` | `findByPropertyId` | `BillingNotificationService.previewSingle` · `BillingNotificationService.previewBatch` · `BillingNotificationService.dispatchBillInternal` · `InvoiceTransferContentService.paymentMemo` |
| [PropertyBillingConfigRepository](../src/main/java/org/hlrcs/repository/PropertyBillingConfigRepository.java#L38) `property_billing_configs` | `findByPropertyIdAndOwnerId` | `PaymentAccountResolver.resolveForProperty` · `PropertyBillingConfigService.summaryForProperty` · `PropertyBillingConfigService.getSettings` · `PropertyBillingConfigService.saveSettings` |
| [PropertyDocumentRepository](../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L61) `property_documents` | `findByRegistration_RegistrationIdOrderByDocumentIdAsc` | `AccommodationService.fullDetail` · `AutomaticPropertyVerification.snapshot` · `HostPropertyService.detail` · `PublicPropertyService.list` |
| [PropertyDocumentRepository](../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L69) `property_documents` | `existsByRegistration_RegistrationIdAndDocumentTypeAndFileContentIsNotNull` | `StaffService.publishApprovedProperty` · `HostDashboardTests.pcccIsRequiredAndNewCommonFacilitiesAndRulesArePersisted` |
| [PropertyDocumentRepository](../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L77) `property_documents` | `findByRegistration_RegistrationId` | `HostOnboardingService.approve` · `StaffService.publishApprovedProperty` · `SharedVerificationQueueTests.unassignedApplicationIsVisibleAndReviewableByBothStaffWithoutCreatingAssignment` · `AutomaticPropertyVerificationTests.approvesVerifiedSubmissionOnceWithoutActingAsStaff` |
| [PropertyDocumentRepository](../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L84) `property_documents` | `findByRegistration_RegistrationIdAndDocumentTypeInAndArchivedAtIsNullOrderByDocumentIdDesc` | — |
| [PropertyDocumentRepository](../src/main/java/org/hlrcs/repository/PropertyDocumentRepository.java#L92) `property_documents` | `countByRegistration_RegistrationId` | `HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory` · `HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments` |
| [PropertyGroupAttachmentRepository](../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L67) `property_group_attachments` | `metadata` `@Query` | — |
| [PropertyGroupAttachmentRepository](../src/main/java/org/hlrcs/repository/PropertyGroupAttachmentRepository.java#L82) `property_group_attachments` | `sharedInGroup` `@Query` | — |
| [PropertyGroupChatRepository](../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L30) `property_group_chats` | `findByPropertyId` | `PropertyGroupLifecycleService.ensurePropertyGroup` |
| [PropertyGroupChatRepository](../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L40) `property_group_chats` | `lock` `@Lock` · `@Query` | `PropertyGroupLifecycleService.appendSystemMessage` · `PropertyGroupService.sendMessage` · `PropertyGroupService.renameGroup` · `PropertyGroupService.postIncidentCardInGroup` |
| [PropertyGroupChatRepository](../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L51) `property_group_chats` | `lockByPropertyId` `@Lock` · `@Query` | — |
| [PropertyGroupChatRepository](../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L60) `property_group_chats` | `findByOwnerIdOrderByUpdatedAtDescIdDesc` | — |
| [PropertyGroupChatRepository](../src/main/java/org/hlrcs/repository/PropertyGroupChatRepository.java#L67) `property_group_chats` | `findByPropertyIdIn` | — |
| [PropertyGroupInvitationRepository](../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L30) `property_group_invitations` | `findByTokenHash` | — |
| [PropertyGroupInvitationRepository](../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L40) `property_group_invitations` | `lockByTokenHash` `@Lock` · `@Query` | `PropertyGroupLifecycleService.acceptInvitation` |
| [PropertyGroupInvitationRepository](../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L50) `property_group_invitations` | `findByContractIdOrderByCreatedAtDescIdDesc` | `PropertyGroupLifecycleService.syncContract` · `PropertyGroupLifecycleService.grantOrRefreshTenantMembership` · `PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse` |
| [PropertyGroupInvitationRepository](../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L58) `property_group_invitations` | `findFirstByContractIdAndStatusOrderByCreatedAtDescIdDesc` | `PropertyGroupLifecycleService.ensurePendingInvitation` · `PropertyGroupLifecycleService.buildContractStatusView` |
| [PropertyGroupInvitationRepository](../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L67) `property_group_invitations` | `findByEmailIgnoreCaseAndStatus` | `PropertyGroupLifecycleService.syncForVerifiedUser` |
| [PropertyGroupInvitationRepository](../src/main/java/org/hlrcs/repository/PropertyGroupInvitationRepository.java#L75) `property_group_invitations` | `findByGroup_IdAndStatusOrderByCreatedAtDesc` | `PropertyGroupService.getGroupDetail` |
| [PropertyGroupMemberRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L28) `property_group_members` | `findByGroup_IdAndUserId` | `PropertyGroupLifecycleService.ensureOwnerMember` · `PropertyGroupLifecycleService.grantOrRefreshTenantMembership` · `PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract` |
| [PropertyGroupMemberRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L36) `property_group_members` | `findByGroup_IdAndUserIdAndMembershipStatus` | `IncidentReportService.listForGroup` · `IncidentReportService.verifyReadAccess` · `PropertyGroupLifecycleService.buildContractStatusView` |
| [PropertyGroupMemberRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L45) `property_group_members` | `findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc` | `PropertyGroupLifecycleService.syncContract` · `PropertyGroupLifecycleService.findHostTenantContacts` |
| [PropertyGroupMemberRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L53) `property_group_members` | `findByUserIdAndMembershipStatusOrderByGroup_UpdatedAtDesc` | — |
| [PropertyGroupMemberRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L61) `property_group_members` | `countByGroup_IdAndMembershipStatus` | — |
| [PropertyGroupMemberRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L70) `property_group_members` | `findActiveMembershipsWithGroup` `@Query` | `IncidentReportService.getEligibleRoomsForTenant` · `PropertyGroupLifecycleService.findTenantLandlordContacts` |
| [PropertyGroupMemberRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMemberRepository.java#L85) `property_group_members` | `findActiveUserIds` `@Query` | `IncidentReportService.emitIncidentRealtime` · `PropertyGroupLifecycleService.broadcastGroupUpdate` |
| [PropertyGroupMessageRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L32) `property_group_messages` | `findByGroup_IdAndSenderIdAndClientMessageId` `@Lock` | `PropertyGroupService.sendMessage` |
| [PropertyGroupMessageRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L42) `property_group_messages` | `findFirstByGroup_IdOrderBySequenceNumberDesc` | `PropertyGroupService.toSummary` |
| [PropertyGroupMessageRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L51) `property_group_messages` | `history` `@Query` | `PropertyGroupService.getHistory` |
| [PropertyGroupMessageRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L61) `property_group_messages` | `search` `@Query` | `PropertyGroupService.searchMessages` |
| [PropertyGroupMessageRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L74) `property_group_messages` | `findByGroup_IdAndPinnedTrueOrderByPinnedAtDescIdDesc` | `PropertyGroupService.getGroupDetail` · `PropertyGroupService.toSummary` |
| [PropertyGroupMessageRepository](../src/main/java/org/hlrcs/repository/PropertyGroupMessageRepository.java#L83) `property_group_messages` | `unreadIn` `@Query` | `PropertyGroupService.toSummary` |
| [PropertyPaymentSettingRepository](../src/main/java/org/hlrcs/repository/PropertyPaymentSettingRepository.java#L26) `property_payment_settings` | `findByPropertyId` | `BankAccountService.assignAccountToProperties` · `PaymentAccountResolver.resolveForProperty` · `PropertyPaymentSettingsService.updateSingle` · `PropertyPaymentSettingsService.updateBulk` |
| [PropertyPaymentSettingRepository](../src/main/java/org/hlrcs/repository/PropertyPaymentSettingRepository.java#L32) `property_payment_settings` | `findByPropertyIdAndLandlordId` | — |
| [PropertyPaymentSettingRepository](../src/main/java/org/hlrcs/repository/PropertyPaymentSettingRepository.java#L39) `property_payment_settings` | `findByLandlordId` | `BankAccountService.listMyAccounts` · `PropertyPaymentSettingsService.listForLandlord` |
| [PropertyPaymentSettingRepository](../src/main/java/org/hlrcs/repository/PropertyPaymentSettingRepository.java#L46) `property_payment_settings` | `findByLandlordIdAndBankAccountId` | `BankAccountService.deactivateAccount` |
| [PropertyPaymentSettingRepository](../src/main/java/org/hlrcs/repository/PropertyPaymentSettingRepository.java#L52) `property_payment_settings` | `findByPropertyIdInAndLandlordId` | — |
| [PropertyPaymentSettingRepository](../src/main/java/org/hlrcs/repository/PropertyPaymentSettingRepository.java#L58) `property_payment_settings` | `countByLandlordIdAndBankAccountIdAndUseDefaultAccountFalse` | — |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L23) `property_registrations` | `findWaitingAssignmentIds` | `AutomaticVerificationAssignment.retryWaiting` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L31) `property_registrations` | `countByStatus` | `AdminOverviewService.overview` · `AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L36) `property_registrations` | `countByAssignedStaffIsNull` | — |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L43) `property_registrations` | `countByAssignedStaffIsNullAndStatus` | `AdminOverviewService.overview` · `AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L50) `property_registrations` | `countByAssignedStaff_UserId` | `AdminOverviewService.overview` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L57) `property_registrations` | `countByAssignedStaff_UserIdAndStatus` | `AdminOverviewService.overview` · `AutomaticVerificationAssignment.assign` · `AutomaticVerificationAssignmentTests.concurrentWorkersBalanceAssignmentsAndNeverDuplicateAssignmentEvents` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L82) `property_registrations` | `findAdminAssignments` | `AdminOverviewService.overview` · `AdminOverviewService.assignments` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L92) `property_registrations` | `findSharedQueue` | `PropertyVerificationAccess.list` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L101) `property_registrations` | `findSharedQueueById` | `PropertyVerificationAccess.read` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L113) `property_registrations` | `findAssigned` | `PropertyVerificationAccess.list` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L123) `property_registrations` | `findAssignedById` | `PropertyVerificationAccess.read` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L131) `property_registrations` | `findOwnerId` | `DevelopmentVerificationAssignments.apply` · `StaffService.review` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L138) `property_registrations` | `findAllByOrderByCreatedAtDesc` | `PropertyVerificationAccess.list` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L147) `property_registrations` | `findForReview` | `AutomaticPropertyVerification.verify` · `AutomaticVerificationAssignment.assign` · `DevelopmentVerificationAssignments.apply` · `PropertyEditService.submit` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L156) `property_registrations` | `findByUser_UserIdOrderByCreatedAtDesc` | `HostOnboardingService.current` · `HostOnboardingService.submit` · `HostPropertyService.getProperties` · `HostPropertyService.detail` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L163) `property_registrations` | `countNewPropertyReservations` | `HostPlanService.propertyUsage` |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L175) `property_registrations` | `findFirstByUser_UserIdAndStatusOrderByCreatedAtDesc` | — |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L181) `property_registrations` | `findFirstByUser_UserIdAndHostOnboardingTrueAndStatusOrderByRegistrationIdDesc` | — |
| [PropertyRegistrationRepository](../src/main/java/org/hlrcs/repository/PropertyRegistrationRepository.java#L189) `property_registrations` | `countByUser_UserIdAndStatus` | `HostDashboardService.getDashboard` · `HostRoomTypeService.getRoomTypes` · `HostViewingService.getViewings` · `HostDashboardTests.failedRegistrationDoesNotPersistAnything` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L23) `properties` | `publicHouseIdsForOwner` | `RoomRealtime.entitlement` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L33) `properties` | `dashboardRows` | `HostDashboardService.getDashboard` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L40) `properties` | `findOwnerIdForRealtime` | — |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L50) `properties` | `publicViewingHeader` | `RealtimeGateway.session` · `RoomDepositService.list` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L58) `properties` | `findForVerificationReview` | `PropertyVerificationAccess.decision` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L68) `properties` | `findByRegistration_RegistrationId` | `PropertyVerificationAccess.decision` · `PropertyVerificationAccess.canReview` · `StaffService.summary` · `PropertyAssignmentSecurityTests.onlyPublishedPropertiesExposePublicPhotosAndKeepPrivateDocumentsRestricted` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L75) `properties` | `countActiveForAssignedStaff` | `StaffService.dashboard` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L84) `properties` | `findPublicProfiles` | `AccommodationService.list` · `AccommodationService.amenityFilter` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L92) `properties` | `findByStatusOrderByPropertyIdDesc` | `PublicPropertyService.list` · `PublicPropertyService.photo` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L100) `properties` | `existsByRegistration_RegistrationId` | `StaffService.publishApprovedProperty` · `PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval` · `PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish` · `PropertyAssignmentSecurityTests.assignmentAndReviewTransactionsRollbackStateAndAuditTogether` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L107) `properties` | `findByOwner_UserIdOrderByPropertyIdAsc` | `BankAccountService.listMyAccounts` · `BankAccountService.resolveOwnedProperties` · `BankAccountService.resolveAssignedPropertiesForAccount` · `HostPropertyService.getProperties` |
| [PropertyRepository](../src/main/java/org/hlrcs/repository/PropertyRepository.java#L113) `properties` | `countByOwner_UserId` | — |
| [PropertySubmissionEventRepository](../src/main/java/org/hlrcs/repository/PropertySubmissionEventRepository.java#L21) `property_submission_events` | `findByRegistration_RegistrationIdOrderByCreatedAtAsc` | `StaffService.detail` |
| [PropertyUtilityConfigRepository](../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L26) `property_utility_configs` | `findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc` | `PropertyUtilityConfigService.saveConfig` · `PropertyUtilityConfigService.buildView` |
| [PropertyUtilityConfigRepository](../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L33) `property_utility_configs` | `findByPropertyIdAndOwnerIdAndEffectiveFrom` | `PropertyUtilityConfigService.saveConfig` |
| [PropertyUtilityConfigRepository](../src/main/java/org/hlrcs/repository/PropertyUtilityConfigRepository.java#L39) `property_utility_configs` | `findFirstByPropertyIdAndOwnerIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDescIdDesc` | — |
| [RealtimeDeadlineRepository](../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L24) `realtime_deadlines` | `findTop100ByDueAtLessThanEqualOrderByDueAtAscTaskKeyAsc` | — |
| [RealtimeDeadlineRepository](../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L30) `realtime_deadlines` | `findFirstByDueAtIsNotNullOrderByDueAtAscTaskKeyAsc` | `RealtimeDeadlines.drainAndFindNext` |
| [RealtimeDeadlineRepository](../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L38) `realtime_deadlines` | `dueKeys` `@Query` | `RealtimeDeadlines.due` |
| [RealtimeDeadlineRepository](../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L48) `realtime_deadlines` | `locked` `@Lock` · `@Query` | `RealtimeDeadlines.due` |
| [RealtimeDeadlineRepository](../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L56) `realtime_deadlines` | `ensure` `@Modifying` · `@Query` | `RealtimeDeadlines.reschedule` · `RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm` · `RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim` |
| [RealtimeDeadlineRepository](../src/main/java/org/hlrcs/repository/RealtimeDeadlineRepository.java#L64) `realtime_deadlines` | `seed` `@Modifying` · `@Query` | `RealtimeDeadlines.reschedule` |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L25) `realtime_event_log` | `findByScopeKeyAndScopeSequenceGreaterThanOrderByScopeSequence` | — |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L32) `realtime_event_log` | `firstReplaySequence` `@Query` | — |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L40) `realtime_event_log` | `findTop100ByDispatchAtLessThanEqualOrderByIdAsc` | `RealtimeDispatcher.drainOutbox` |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L46) `realtime_event_log` | `findFirstByDispatchAtIsNotNullOrderByDispatchAtAscIdAsc` | `RealtimeDispatcher.drainOutbox` |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L53) `realtime_event_log` | `findTop20ByNextPushAtLessThanEqualOrderByIdAsc` | `RealtimeDispatcher.deliverPush` |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L59) `realtime_event_log` | `findFirstByNextPushAtIsNotNullOrderByNextPushAtAscIdAsc` | `RealtimeDispatcher.deliverPush` |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L67) `realtime_event_log` | `claimPush` `@Modifying` · `@Query` | `RealtimeDispatcher.deliverPush` · `RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease` |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L76) `realtime_event_log` | `finishPush` `@Modifying` · `@Query` | `RealtimeDispatcher.deliverPush` · `RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease` |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L85) `realtime_event_log` | `dispatched` `@Modifying` · `@Query` | `RealtimeDispatcher.drainOutbox` |
| [RealtimeEventLogRepository](../src/main/java/org/hlrcs/repository/RealtimeEventLogRepository.java#L94) `realtime_event_log` | `prune` `@Modifying` · `@Query` | `RealtimeDispatcher.prune` |
| [RealtimeScopeRepository](../src/main/java/org/hlrcs/repository/RealtimeScopeRepository.java#L22) `realtime_scopes` | `ensure` `@Modifying` · `@Query` | — |
| [RealtimeScopeRepository](../src/main/java/org/hlrcs/repository/RealtimeScopeRepository.java#L31) `realtime_scopes` | `locked` `@Lock` · `@Query` | — |
| [RegistrationOtpRepository](../src/main/java/org/hlrcs/repository/RegistrationOtpRepository.java#L32) `registration_otps` | `findLocked` `@Lock` · `@Query` | `RegistrationOtpService.send` · `RegistrationOtpService.verify` · `RegistrationOtpService.consume` |
| [RegistrationOtpRepository](../src/main/java/org/hlrcs/repository/RegistrationOtpRepository.java#L42) `registration_otps` | `deleteExpiredBefore` `@Modifying` · `@Query` | `RegistrationOtpService.deleteExpired` |
| [RentalContractDocumentRepository](../src/main/java/org/hlrcs/repository/RentalContractDocumentRepository.java#L24) `rental_contract_documents` | `findByContractIdOrderByPageOrderAscIdAsc` | — |
| [RentalContractDocumentRepository](../src/main/java/org/hlrcs/repository/RentalContractDocumentRepository.java#L30) `rental_contract_documents` | `findByContractIdInOrderByContractIdAscPageOrderAscIdAsc` | — |
| [RentalContractDocumentRepository](../src/main/java/org/hlrcs/repository/RentalContractDocumentRepository.java#L36) `rental_contract_documents` | `findByIdAndContractIdAndOwnerId` | — |
| [RentalContractDocumentRepository](../src/main/java/org/hlrcs/repository/RentalContractDocumentRepository.java#L42) `rental_contract_documents` | `countByContractId` | — |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L43) `rental_contracts` | `summariesForRooms` `@Query` | `RoomMapping.summary` · `RoomMapping.summaries` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L77) `rental_contracts` | `findDueActivations` `@Query` | `RentalContractService.activateScheduledContracts` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L98) `rental_contracts` | `findByRoomIdOrderByCreatedAtDesc` | `DocumentBusinessValidator.validateContractFields` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L105) `rental_contracts` | `findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc` | `RentalContractService.list` · `RoomTenancyService.profile` · `RoomTenancyService.checkSheetHistory` · `RentalContractLocalSigningTests.localLinkOpensAndSupportsOtpOnTheSameMachineWithoutSendingAnInvite` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L112) `rental_contracts` | `findByRoomIdAndOwnerIdAndStatus` | `RentalContractService.exportToSheet` · `RoomSheetSyncTests.exportsMappedContractFieldsOnWebOccupancyAndDoesNotImportItsOwnWrites` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L119) `rental_contracts` | `existsByRoomIdAndOwnerIdAndStatus` | `RoomDepositService.eligible` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L126) `rental_contracts` | `findByRoomIdAndOwnerIdAndStatusIn` | `RentalContractService.createExternal` · `RentalContractService.validateDates` · `RentalContractService.record` · `RoomTenancyService.requireNoCurrent` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L133) `rental_contracts` | `findByOwnerIdAndRoomIdIn` | `RoomUtilityService.scope` · `UtilityModuleService.loadScope` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L140) `rental_contracts` | `findByOwnerIdAndRoomIdInAndStatusIn` | `IncidentReportService.getEligibleRoomsForTenant` · `PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L147) `rental_contracts` | `existsBySheetLeaseKey` | `RentalContractService.alreadyImported` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L155) `rental_contracts` | `findBySheetLeaseKeyAndOwnerIdAndStatus` `@Lock` | `RentalContractService.fillMissingSheetIdentity` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L165) `rental_contracts` | `findByIdAndOwnerId` `@Lock` | `PropertyGroupLifecycleService.getContractGroupStatus` · `PropertyGroupLifecycleService.resendContractInvitation` · `RentalContractService.activateScheduledContract` · `RentalContractService.ownedContractForUpdate` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L175) `rental_contracts` | `findDetailsJsonByIdAndOwnerId` `@Query` | `BillingNotificationService.contractTenantEmail` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L184) `rental_contracts` | `findBySigningTokenHash` | `RentalContractService.openAsTenant` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L193) `rental_contracts` | `findForUpdateBySigningTokenHash` `@Lock` | `RentalContractService.sendTenantSigningOtp` · `RentalContractService.signAsTenant` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L204) `rental_contracts` | `lockActiveForRoom` `@Lock` · `@Query` | `RentalContractService.close` · `RoomTenancyService.lockLegacyContract` |
| [RentalContractRepository](../src/main/java/org/hlrcs/repository/RentalContractRepository.java#L214) `rental_contracts` | `findByStatusOrderByIdDesc` | `PropertyGroupLifecycleService.syncForVerifiedUser` · `PropertyGroupLifecycleService.findHostTenantContacts` |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L31) `reports` | `findByTargetTypeNotOrderByCreatedAtAsc` | `StaffService.dashboard` |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L41) `reports` | `lockByReporter` `@Lock` · `@Query` | — |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L83) `reports` | `communityTotals` `@Query` | — |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L92) `reports` | `groupByPost` `@Query` | — |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L115) `reports` | `findByTargetTypeAndTargetId` | `CommunityReportAssistant.view` · `F.F` |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L123) `reports` | `findByTargetTypeAndReporter_UserId` | — |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L131) `reports` | `findByReportIdAndTargetType` | `CommunityReportAssistant.report` · `F.F` |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L140) `reports` | `findTargetId` `@Query` | `CommunityReportAssistant.request` · `CommunityReportAssistant.claim` · `F.F` |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L151) `reports` | `lockForTarget` `@Lock` · `@Query` | `CommunityReportArchive.preserve` · `CommunityReportAssistant.request` · `CommunityReportAssistant.claim` · `CommunityReportAssistant.current` |
| [ReportRepository](../src/main/java/org/hlrcs/repository/ReportRepository.java#L162) `reports` | `findReportedTargetIds` `@Query` | `CommunityService.reportedPostIds` |
| [RoomBillItemRepository](../src/main/java/org/hlrcs/repository/RoomBillItemRepository.java#L27) `room_bill_items` | `findByBillIdOrderByIdAsc` | `BillingNotificationService.dispatchBillInternal` · `RoomBillingService.view` · `TenantBillingService.buildDetail` · `SeparatedInvoicesE2ETests.rentCyclesIndependentServicesAndUtilityIndependenceE2E` |
| [RoomBillItemRepository](../src/main/java/org/hlrcs/repository/RoomBillItemRepository.java#L35) `room_bill_items` | `findByBillIdInOrderByIdAsc` | `RoomBillingService.ledger` |
| [RoomBillItemRepository](../src/main/java/org/hlrcs/repository/RoomBillItemRepository.java#L42) `room_bill_items` | `deleteByBillId` | `RoomBillingService.syncBillItems` |
| [RoomBillItemRepository](../src/main/java/org/hlrcs/repository/RoomBillItemRepository.java#L51) `room_bill_items` | `existsActiveBySourceKey` `@Query` | `RoomBillingService.draft` · `RoomBillingService.bulkCreate` |
| [RoomBillItemRepository](../src/main/java/org/hlrcs/repository/RoomBillItemRepository.java#L66) `room_bill_items` | `findActiveSourceKeysIn` `@Query` | — |
| [RoomBillNotificationLogRepository](../src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java#L25) `room_bill_notification_logs` | `findByBillIdOrderBySentAtDescIdDesc` | `BillingNotificationService.logsForBill` · `InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd` |
| [RoomBillNotificationLogRepository](../src/main/java/org/hlrcs/repository/RoomBillNotificationLogRepository.java#L32) `room_bill_notification_logs` | `findByBillIdAndChannelAndRequestKey` | `BillingNotificationService.dispatchBillInternal` |
| [RoomBillPaymentProofRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java#L28) `room_bill_payment_proofs` | `findByBillIdOrderByCreatedAtDescIdDesc` | `InvoicePaymentService.submitTenantPaymentConfirmation` · `InvoicePaymentService.buildPaymentDetails` · `RoomBillingService.detail` · `TenantBillingService.submitPaymentProof` |
| [RoomBillPaymentProofRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java#L35) `room_bill_payment_proofs` | `findByIdAndBillId` | `RoomBillingService.approveProof` · `RoomBillingService.rejectProof` |
| [RoomBillPaymentProofRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java#L42) `room_bill_payment_proofs` | `findByBillIdAndIdempotencyKey` | `InvoicePaymentService.submitTenantPaymentConfirmation` · `TenantBillingService.submitPaymentProof` |
| [RoomBillPaymentProofRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java#L49) `room_bill_payment_proofs` | `countByBillIdAndStatus` | `RoomBillingService.view` |
| [RoomBillPaymentProofRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java#L56) `room_bill_payment_proofs` | `findByBillIdInAndStatus` | `RoomBillingService.ledger` · `TenantBillingService.listMyBills` · `TenantBillingService.getMyBalanceSummary` |
| [RoomBillPaymentProofRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java#L63) `room_bill_payment_proofs` | `findByBillIdInOrderByCreatedAtDescIdDesc` | `TenantBillingService.getMyPaymentHistory` |
| [RoomBillPaymentProofRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentProofRepository.java#L72) `room_bill_payment_proofs` | `findForLandlord` `@Query` | `RoomBillingService.listSubmissions` |
| [RoomBillPaymentRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentRepository.java#L27) `room_bill_payments` | `findByBillIdOrderByPaidOnDescIdDesc` | `InvoicePaymentService.buildPaymentDetails` · `ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E` |
| [RoomBillPaymentRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentRepository.java#L33) `room_bill_payments` | `findByBillIdInOrderByPaidOnDescIdDesc` | — |
| [RoomBillPaymentRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentRepository.java#L40) `room_bill_payments` | `findByBillIdAndRequestKey` | `PropertyBillingConfigService.applyTransactionToBill` |
| [RoomBillPaymentRepository](../src/main/java/org/hlrcs/repository/RoomBillPaymentRepository.java#L48) `room_bill_payments` | `findPaymentsWithBillInRange` `@Query` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L29) `room_bills` | `findByIdAndOwnerId` | `BillingNotificationService.previewSingle` · `BillingNotificationService.sendSingle` · `BillingNotificationService.sendInvoiceEmail` · `InvoicePaymentService.getHostPaymentPreview` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L36) `room_bills` | `findByPropertyIdAndPaymentCodeIgnoreCase` | `PropertyBillingConfigService.findMatchingBill` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L43) `room_bills` | `findByOwnerIdAndPaymentCodeIgnoreCase` | `PropertyBillingConfigService.processSepayTransfer` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L51) `room_bills` | `lockForReconciliation` `@Query` | `PropertyBillingConfigService.applyTransactionToBill` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L61) `room_bills` | `hasOutstandingInvoices` `@Query` | `SepayDepositSyncService.sync` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L69) `room_bills` | `existsByPaymentCodeIgnoreCase` | `PaymentCodeGenerator.generateUniqueCode` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L76) `room_bills` | `existsByTenancyId` | `RoomTenancyService.canReviewSheetHistory` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L83) `room_bills` | `findByOwnerIdAndIdIn` | `BillingNotificationService.previewBatch` · `BillingNotificationService.sendBatch` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L90) `room_bills` | `findByTenancyIdInAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc` | `TenantBillingService.findAccessibleBills` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L97) `room_bills` | `findByTenantUserIdAndIssuedAtIsNotNullOrderByBillingMonthDescIdDesc` | `TenantBillingService.findAccessibleBills` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L104) `room_bills` | `findByOwnerIdAndPropertyIdAndBillingMonthOrderByRoomNumberAscIdDesc` | `InvoiceTransferContentService.hasMultipleSameTypeInPeriod` · `UtilityModuleService.loadScope` · `BillingDispatchAndTenantPortalTests.fullDispatchTenantIsolationReadingNoticePushTokensAndPaymentProofWorkflow` |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L112) `room_bills` | `findEarlierDebt` `@Query` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L120) `room_bills` | `findByTenancyIdAndBillingMonthAndKind` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L127) `room_bills` | `findActiveByTenancyIdAndBillingMonthAndKind` `@Query` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L135) `room_bills` | `existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThan` `@Query` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L143) `room_bills` | `findLockedScheduleIds` `@Query` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L151) `room_bills` | `existsByTenancyIdAndIssuedAtIsNotNullAndRentAmountGreaterThanAndRentFromLessThanEqualAndRentThroughGreaterThanEqual` `@Query` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L161) `room_bills` | `findActiveRentBillsOverlapping` `@Query` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L171) `room_bills` | `findAllActiveIssuedRentBillsByTenancyIds` `@Query` | — |
| [RoomBillRepository](../src/main/java/org/hlrcs/repository/RoomBillRepository.java#L182) `room_bills` | `findLatestIssuedRentThrough` `@Query` | — |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L25) `rooms` | `inventoryCounts` `@Query` | `HostDashboardService.getDashboard` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L34) `rooms` | `inventoryByProperty` `@Query` | `HostPropertyService.detail` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L56) `rooms` | `publicViewingRows` `@Query` | `RoomDepositService.list` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L82) `rooms` | `findManagedRooms` `@Query` | `HostRoomTypeService.getRoomTypes` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L94) `rooms` | `lockDepositRoom` `@Lock` · `@Query` | `RoomDepositService.create` · `RoomDepositService.updateContact` · `RoomDepositService.cash` · `RoomDepositService.recordTransfer` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L102) `rooms` | `findByProperty_PropertyIdAndPublicVisibleTrueOrderByRoomNumberAsc` | — |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L112) `rooms` | `findForStatusUpdate` `@Lock` · `@Query` | `RentalContractService.createExternal` · `RentalContractService.activateScheduledContract` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L124) `rooms` | `findFirstByRoomTypeAndPropertyAndStatusAndPublicVisibleTrueOrderByRoomIdAsc` `@Lock` | `ViewingService.requireVacancy` · `ViewingService.decide` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L137) `rooms` | `countPublicVacancies` `@Query` | `AccommodationService.publicVacancies` · `HostViewingService.availableRooms` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L146) `rooms` | `findByRoomIdAndProperty_Owner_UserId` | `RentalContractService.owned` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L154) `rooms` | `findByProperty_Owner_UserIdOrderByRoomNumberAsc` | `HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts` · `HostDashboardTests.invalidBatchCannotLeavePartialTypesOrRooms` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L162) `rooms` | `findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc` | `BillingTestDataService.seedComprehensiveDataInternal` · `BillingNotificationService.notifyUtilityReadings` · `InvoiceTransferContentService.hasDuplicateRoomName` · `PropertyUtilityConfigService.buildView` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L170) `rooms` | `findByProperty_PropertyId` | `IncidentReportService.getEligibleRoomsForTenant` · `PropertyGroupLifecycleService.revokeMembershipIfNoRemainingActiveContract` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L177) `rooms` | `findByRoomType_RoomTypeIdOrderByRoomNumberAsc` | `HostRoomTypeService.summary` · `HostRoomTypeService.confirmAvailability` · `PublicPropertyService.list` · `AccommodationTests.recommendationsClarifyAndReturnOnlyCurrentEligibleRooms` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L185) `rooms` | `existsByRoomType_RoomTypeId` | `HostRoomTypeService.delete` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L193) `rooms` | `findRoomNumbers` `@Query` | `HostRoomTypeService.createWithRooms` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L201) `rooms` | `existsByProperty_PropertyIdAndPublicVisibleTrue` | `HostPropertyService.detail` · `PublicPropertyService.published` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L208) `rooms` | `existsByRoomType_RoomTypeIdAndPublicVisibleTrue` | `PublicPropertyService.roomImage` · `RoomRealtime.type` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L215) `rooms` | `countByProperty_PropertyId` | `PropertyPaymentSettingsService.listForLandlord` · `HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries` · `HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead` · `HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L222) `rooms` | `countByProperty_PropertyIdAndStatus` | `HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory` · `HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L229) `rooms` | `countByProperty_Owner_UserId` | `HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations` |
| [RoomRepository](../src/main/java/org/hlrcs/repository/RoomRepository.java#L235) `rooms` | `countByProperty_Owner_UserIdAndStatus` | — |
| [RoomSheetConnectionRepository](../src/main/java/org/hlrcs/repository/RoomSheetConnectionRepository.java#L30) `room_sheet_connections` | `lock` `@Lock` · `@Query` | `RoomSheetSyncService.prepare` · `RoomSheetSyncService.activate` · `RoomSheetSyncService.disconnect` · `RoomSheetSyncService.syncNow` |
| [RoomSheetConnectionRepository](../src/main/java/org/hlrcs/repository/RoomSheetConnectionRepository.java#L41) `room_sheet_connections` | `due` `@Query` | `RoomSheetSyncService.due` |
| [RoomSheetConnectionRepository](../src/main/java/org/hlrcs/repository/RoomSheetConnectionRepository.java#L51) `room_sheet_connections` | `wake` `@Modifying` · `@Query` | `RoomSheetSyncService.wake` |
| [RoomSheetConnectionRepository](../src/main/java/org/hlrcs/repository/RoomSheetConnectionRepository.java#L63) `room_sheet_connections` | `wakeNumbered` `@Modifying` · `@Query` | `RoomSheetSyncService.wake` · `RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets` |
| [RoomSheetConnectionRepository](../src/main/java/org/hlrcs/repository/RoomSheetConnectionRepository.java#L74) `room_sheet_connections` | `defer` `@Modifying` · `@Query` | `RoomSheetSyncService.deferAfterFailure` |
| [RoomTenancyRepository](../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L26) `room_tenancies` | `findByActiveRoomIdAndOwnerId` | `RentalContractService.activateScheduledContract` · `RoomDepositReservations.completeWhenOccupied` · `RoomDepositService.remaining` · `RoomDepositService.create` |
| [RoomTenancyRepository](../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L33) `room_tenancies` | `findByContractId` | `PropertyGroupLifecycleService.extractContractTenantEmail` |
| [RoomTenancyRepository](../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L40) `room_tenancies` | `findByRoomIdAndOwnerIdOrderByIdDesc` | `RentalContractService.electricityHandoverHint` · `RoomTenancyService.profile` · `RoomTenancyService.checkNoOverlappingPeriod` · `RoomTenancyService.checkSheetHistory` |
| [RoomTenancyRepository](../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L47) `room_tenancies` | `findByOwnerIdAndRoomIdIn` | `RoomUtilityService.scope` · `UtilityModuleService.loadScope` |
| [RoomTenancyRepository](../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L56) `room_tenancies` | `findWithOccupantsById` | `BillingNotificationService.resolveTenantUserForTenancy` · `BillingNotificationService.recipientInfoForBill` · `BillingNotificationService.notifyPaymentConfirmed` · `BillingNotificationService.dispatchBillInternal` |
| [RoomTenancyRepository](../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L65) `room_tenancies` | `findWithOccupantsByIdIn` | `BillingNotificationService.notifyUtilityReadings` |
| [RoomTenancyRepository](../src/main/java/org/hlrcs/repository/RoomTenancyRepository.java#L74) `room_tenancies` | `findByPrimaryTenantPhoneIn` | `TenantBillingService.findAccessibleBills` |
| [RoomTypeAmenityRepository](../src/main/java/org/hlrcs/repository/RoomTypeAmenityRepository.java#L20) `room_type_amenities` | `deleteByRoomType_RoomTypeId` | `HostRoomTypeService.delete` |
| [RoomTypeImageRepository](../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java#L25) `room_type_images` | `metadataForTypes` | `HostRoomTypeService.getRoomTypes` |
| [RoomTypeImageRepository](../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java#L35) `room_type_images` | `findPublicImageMetadata` | `AccommodationService.fullDetail` · `AccommodationService.coverImages` · `RoomDepositService.detail` |
| [RoomTypeImageRepository](../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java#L46) `room_type_images` | `findByRoomType_RoomTypeIdOrderByImageIdAsc` | `HostRoomTypeService.summary` · `HostRoomTypeService.save` · `PublicPropertyService.list` · `HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict` |
| [RoomTypeImageRepository](../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java#L53) `room_type_images` | `findFirstByRoomType_Property_PropertyIdOrderByImageIdAsc` | `PropertyPaymentSettingsService.resolveCoverImage` |
| [RoomTypeImageRepository](../src/main/java/org/hlrcs/repository/RoomTypeImageRepository.java#L59) `room_type_images` | `deleteByRoomType_RoomTypeId` | `HostRoomTypeService.delete` |
| [RoomTypeRepository](../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L28) `room_types` | `findManagedTypes` | `HostRoomTypeService.getRoomTypes` |
| [RoomTypeRepository](../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L37) `room_types` | `findByProperty_PropertyId` | `HostRoomsService.layout` · `PropertyUtilityConfigService.buildLegacyHint` · `PublicPropertyService.list` · `HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict` |
| [RoomTypeRepository](../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L44) `room_types` | `findAll` | `AccommodationService.list` · `AccommodationService.recommendationMatches` · `AccommodationService.fullDetail` · `AccommodationService.shareableProperties` |
| [RoomTypeRepository](../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L53) `room_types` | `findByProperty_Owner_UserId` | `HostPropertyService.getProperties` · `HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner` · `HostDashboardTests.roomTypeValidationAndPendingPropertyCannotCreateData` · `HostDashboardTests.concurrentTypeRequestsCannotDuplicateTheSameName` |
| [RoomTypeRepository](../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L60) `room_types` | `existsByProperty_PropertyIdAndRoomTypeIgnoreCase` | `HostRoomTypeService.save` |
| [RoomTypeRepository](../src/main/java/org/hlrcs/repository/RoomTypeRepository.java#L67) `room_types` | `existsByProperty_PropertyIdAndRoomTypeIgnoreCaseAndRoomTypeIdNot` | `HostRoomTypeService.save` |
| [RoomTypeVideoRepository](../src/main/java/org/hlrcs/repository/RoomTypeVideoRepository.java#L19) `room_type_videos` | `deleteByRoomType_RoomTypeId` | `HostRoomTypeService.delete` |
| [RoomUtilityMeterBaselineRepository](../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L26) `room_utility_meter_baselines` | `findByOwnerIdAndRoomIdInAndUtilityTypeOrderByEffectiveDateDescIdDesc` | `UtilityModuleService.loadScope` |
| [RoomUtilityMeterBaselineRepository](../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L35) `room_utility_meter_baselines` | `findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc` | `UtilityModuleService.history` |
| [RoomUtilityMeterBaselineRepository](../src/main/java/org/hlrcs/repository/RoomUtilityMeterBaselineRepository.java#L44) `room_utility_meter_baselines` | `findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc` | `UtilityModuleService.history` |
| [RoomUtilityReadingRepository](../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L26) `room_utility_readings` | `findByOwnerIdAndRoomIdInAndBillingMonthBetween` | `BillingNotificationService.notifyUtilityReadings` · `PropertyUtilityConfigService.buildView` |
| [RoomUtilityReadingRepository](../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L33) `room_utility_readings` | `findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc` | — |
| [RoomUtilityReadingRepository](../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L41) `room_utility_readings` | `findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` | `RentalContractService.electricityHandoverHint` |
| [RoomUtilityReadingRepository](../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L49) `room_utility_readings` | `findOutsideWindow` `@Query` | — |
| [RoomUtilityReadingRepository](../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L64) `room_utility_readings` | `existsByTenancyIdAndReadOnAfter` | `RoomTenancyService.close` |
| [RoomUtilityReadingRepository](../src/main/java/org/hlrcs/repository/RoomUtilityReadingRepository.java#L71) `room_utility_readings` | `existsByTenancyId` | `RoomTenancyService.canReviewSheetHistory` · `RoomTenancyService.syncDates` |
| [SepayConnectionRepository](../src/main/java/org/hlrcs/repository/SepayConnectionRepository.java#L23) `sepay_connections` | `availableForViewing` `@Query` | `RoomDepositService.list` |
| [SepayConnectionRepository](../src/main/java/org/hlrcs/repository/SepayConnectionRepository.java#L33) `sepay_connections` | `locked` `@Lock` · `@Query` | `RoomDepositService.create` · `RoomDepositService.webhook` · `RoomDepositService.apiTransfer` · `SepayLinkService.connectToken` |
| [SepayConnectionRepository](../src/main/java/org/hlrcs/repository/SepayConnectionRepository.java#L39) `sepay_connections` | `linkedOwners` `@Query` | — |
| [SepayConnectionRepository](../src/main/java/org/hlrcs/repository/SepayConnectionRepository.java#L47) `sepay_connections` | `due` `@Query` | `SepayDepositSyncService.scheduledSync` |
| [SepayConnectionRepository](../src/main/java/org/hlrcs/repository/SepayConnectionRepository.java#L56) `sepay_connections` | `defer` `@Modifying` · `@Query` | `SepayDepositSyncService.sync` |
| [ServiceCategoryRepository](../src/main/java/org/hlrcs/repository/ServiceCategoryRepository.java#L21) `service_categories` | `existsByName` | — |
| [ServiceComplaintEventRepository](../src/main/java/org/hlrcs/repository/ServiceComplaintEventRepository.java#L23) `service_complaint_events` | `findByComplaint_ComplaintIdOrderByEventIdAsc` | `ServiceComplaintService.detail` |
| [ServiceComplaintRepository](../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L23) `service_complaints` | `findAllByOrderByComplaintIdDesc` | `ServiceComplaintService.list` · `StaffService.dashboard` |
| [ServiceComplaintRepository](../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L30) `service_complaints` | `findByService_Provider_UserIdOrderByComplaintIdDesc` | `ServiceComplaintService.list` |
| [ServiceComplaintRepository](../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L37) `service_complaints` | `findByReporter_UserIdOrderByComplaintIdDesc` | `ServiceComplaintService.list` |
| [ServiceComplaintRepository](../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L44) `service_complaints` | `existsByService_ServiceIdAndReporter_UserIdAndStatusIn` | `ServiceComplaintService.submit` · `ServiceFeedbackUnitTests.rejectsComplaint` |
| [ServiceComplaintRepository](../src/main/java/org/hlrcs/repository/ServiceComplaintRepository.java#L53) `service_complaints` | `findForReview` `@Lock` · `@Query` | `ServiceComplaintService.explain` · `ServiceComplaintService.review` |
| [ServiceDocumentRepository](../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L24) `service_documents` | `findByRegistration_RegistrationIdOrderByDocumentIdAsc` | `ServiceReviewService.review` · `ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject` · `ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides` · `ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval` |
| [ServiceDocumentRepository](../src/main/java/org/hlrcs/repository/ServiceDocumentRepository.java#L30) `service_documents` | `findByDocumentIdAndRegistration_User_UserId` | — |
| [ServiceRatingRepository](../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L25) `service_ratings` | `existsByService_ServiceIdAndAuthor_UserId` | `ServiceRatingService.submit` · `ServiceFeedbackUnitTests.rejectsRating` |
| [ServiceRatingRepository](../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L32) `service_ratings` | `findByService_ServiceIdAndAuthor_UserId` | `ServiceRatingService.list` |
| [ServiceRatingRepository](../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L40) `service_ratings` | `ratings` `@Query` | `ServiceRatingService.list` |
| [ServiceRatingRepository](../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L49) `service_ratings` | `counts` `@Query` | `ServiceRatingService.list` |
| [ServiceRatingRepository](../src/main/java/org/hlrcs/repository/ServiceRatingRepository.java#L59) `service_ratings` | `findForReply` `@Lock` · `@Query` | `ServiceRatingService.reply` · `ServiceFeedbackUnitTests.prepareFixtures` · `ServiceFeedbackUnitTests.rejectsReply` |
| [ServiceRegistrationRepository](../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L24) `service_registrations` | `existsByTargetService_ServiceIdAndStatusIn` | `ServiceRegistrationService.remove` · `ServiceRegistrationService.change` · `ServiceOwnerRemovalTest.rejectsRepeatedRemovalAndPendingChanges` · `ServiceUpdateUnitTests.utc09RejectsASecondOpenProposal` |
| [ServiceRegistrationRepository](../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L31) `service_registrations` | `existsByUser_UserIdAndServiceNameIgnoreCaseAndStatusIn` | `ServiceRegistrationService.submit` |
| [ServiceRegistrationRepository](../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L38) `service_registrations` | `findForReview` | `ServiceRegistrationService.cancel` · `ServiceRegistrationService.resubmit` · `ServiceReviewService.review` · `ServiceReviewService.requestSupplement` |
| [ServiceRegistrationRepository](../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L46) `service_registrations` | `findAllByOrderByRegistrationIdDesc` | `ServiceReviewService.list` · `StaffService.dashboard` |
| [ServiceRegistrationRepository](../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L52) `service_registrations` | `findByAssignedStaff_UserIdOrderByRegistrationIdDesc` | — |
| [ServiceRegistrationRepository](../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L59) `service_registrations` | `findByUser_UserIdOrderByRegistrationIdDesc` | `ServiceRegistrationService.current` · `ServiceRegistrationService.mine` · `ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads` · `ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage` |
| [ServiceRegistrationRepository](../src/main/java/org/hlrcs/repository/ServiceRegistrationRepository.java#L66) `service_registrations` | `existsByUser_UserIdAndStatusIn` | `ServiceRegistrationService.restriction` |
| [ServiceRepository](../src/main/java/org/hlrcs/repository/ServiceRepository.java#L23) `services` | `findByProvider_UserIdOrderByServiceIdDesc` | `ServiceRegistrationService.myServices` · `ServiceRegistrationService.change` · `ServiceReviewService.review` · `ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages` |
| [ServiceRepository](../src/main/java/org/hlrcs/repository/ServiceRepository.java#L30) `services` | `existsByProvider_UserIdAndServiceNameIgnoreCaseAndStatusNot` | `ServiceRegistrationService.submit` |
| [ServiceRepository](../src/main/java/org/hlrcs/repository/ServiceRepository.java#L37) `services` | `existsByRegistration_RegistrationId` | `ServiceRegistrationService.resubmit` · `ServiceReviewService.review` · `ServiceRegistrationTests.formerAiAccountCannotReviewApplications` · `ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject` |
| [ServiceRepository](../src/main/java/org/hlrcs/repository/ServiceRepository.java#L44) `services` | `findByStatusOrderByServiceIdDesc` | `PublicServiceController.list` |
| [ServiceRepository](../src/main/java/org/hlrcs/repository/ServiceRepository.java#L51) `services` | `findByStatusAndCategory_CategoryIdOrderByServiceIdDesc` | `PublicServiceController.list` |
| [ServiceRepository](../src/main/java/org/hlrcs/repository/ServiceRepository.java#L58) `services` | `findByRegistration_RegistrationId` | `ServiceRegistrationService.info` · `ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision` · `ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval` · `ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability` |
| [ServiceRequestRepository](../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L25) `service_requests` | `findByCustomer_UserIdOrderByRequestIdDesc` | `ServiceRequestService.mine` |
| [ServiceRequestRepository](../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L32) `service_requests` | `findByService_Provider_UserIdOrderByRequestIdDesc` | `ServiceRequestService.incoming` |
| [ServiceRequestRepository](../src/main/java/org/hlrcs/repository/ServiceRequestRepository.java#L41) `service_requests` | `findForResponse` `@Lock` · `@Query` | `ServiceRequestService.respond` |
| [SupportRequestRepository](../src/main/java/org/hlrcs/repository/SupportRequestRepository.java#L20) `support_requests` | `findAllByOrderByCreatedAtAsc` | `StaffService.dashboard` |
| [UserCapabilityRepository](../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L26) `user_capabilities` | `existsByUser_UserIdAndCapability_CodeAndStatus` | `ServicePublicationService.hasCapability` · `ServicePublicationIsPublicUnitTest.UTCID01_isPublic_AllEligible` · `ServicePublicationIsPublicUnitTest.UTCID09_isPublic_MissingCapability` · `ServicePublicationIsPublicUnitTest.UTCID17_isPublic_RepositoryFailure` |
| [UserCapabilityRepository](../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L34) `user_capabilities` | `findByUser_UserId` | `ServiceReviewService.review` · `ServiceRegistrationTests.formerAiAccountCannotReviewApplications` · `ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject` · `ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision` |
| [UserCapabilityRepository](../src/main/java/org/hlrcs/repository/UserCapabilityRepository.java#L42) `user_capabilities` | `findByUser_UserIdAndStatus` | `CustomUserDetailsService.loadUserByUsername` · `AuthServiceImpl.loginWithVerifiedGoogleUser` · `AuthServiceImpl.getProfile` · `AuthServiceImpl.updateProfile` |
| [UserNoticeRepository](../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L21) `user_notices` | `markAllRead` | `NoticeService.readAll` |
| [UserNoticeRepository](../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L29) `user_notices` | `findByRecipient_UserId` | `ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E` · `ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink` · `ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers` · `ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone` |
| [UserNoticeRepository](../src/main/java/org/hlrcs/repository/UserNoticeRepository.java#L36) `user_notices` | `findByIdAndRecipient_UserId` | `NoticeService.read` |
| [UserPushTokenRepository](../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L25) `user_push_tokens` | `findByUserIdAndActiveTrue` | `PushNotificationService.activeTokens` |
| [UserPushTokenRepository](../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L32) `user_push_tokens` | `findByToken` | `PushNotificationService.registerToken` · `PushNotificationService.deactivateToken` |
| [UserPushTokenRepository](../src/main/java/org/hlrcs/repository/UserPushTokenRepository.java#L37) `user_push_tokens` | `deleteByUserIdAndToken` | — |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L29) `users` | `livePrincipals` | `RealtimeGateway.valid` · `RealtimeGateway.deliver` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L37) `users` | `countByRole` | `AdminOverviewService.overview` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L44) `users` | `countByStatus` | `AdminOverviewService.overview` · `AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L51) `users` | `findAdminAccounts` | `AdminOverviewService.accounts` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L59) `users` | `findByRoleAndStatusOrderByUserIdAsc` | `HostPlanController.hosts` · `AdminOverviewService.overview` · `AutomaticVerificationAssignment.assign` · `CommunityCommentReportService.notifyAdmins` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L67) `users` | `findForRegistrationUpdate` | `AdminOverviewService.lockAccount` · `AutomaticPropertyVerification.verify` · `AutomaticVerificationAssignment.assign` · `BankAccountService.lockLandlord` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L77) `users` | `findByGoogleSubject` | `AuthServiceImpl.loginWithVerifiedGoogleUser` · `GoogleAuthTests.createsUserWithDefaultRoleAndReusesGoogleSubject` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L85) `users` | `findByEmail` | `CustomUserDetailsService.loadUserByUsername` · `BillingTestDataService.ensureTestTenant` · `AuthServiceImpl.getCurrentUser` · `AuthServiceImpl.getCurrentUserOrNull` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L93) `users` | `findByEmailIgnoreCase` | `PropertyGroupLifecycleService.syncContract` · `PropertyGroupLifecycleService.resendContractInvitation` · `PropertyGroupLifecycleService.buildContractStatusView` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L101) `users` | `findAllByEmailIgnoreCase` | `PasswordResetService.account` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L109) `users` | `findByPhoneNumberIn` | `PasswordResetService.account` · `PasswordRecoveryTests.setup` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L117) `users` | `findByPhoneNumber` | `CustomUserDetailsService.loadUserByUsername` · `CustomUserDetailsService.findAlternatePhone` · `BillingNotificationService.resolvePrimaryTenantUser` · `PhoneVerificationService.available` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L125) `users` | `existsByEmail` | `AuthServiceImpl.loginWithVerifiedGoogleUser` · `AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit` · `GoogleAuthTests.rejectsForgedAndInvalidCredentials` · `GoogleAuthTests.expoBrowserHandoffChecksSignedNonceAndCreatesSessionOnlyAtRedemption` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L133) `users` | `existsByEmailIgnoreCase` | `RegistrationOtpService.requireAvailable` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L141) `users` | `existsByPhoneNumberIn` | `RegistrationOtpService.requireAvailable` |
| [UserRepository](../src/main/java/org/hlrcs/repository/UserRepository.java#L149) `users` | `existsByPhoneNumberInAndUserIdNot` | `AuthServiceImpl.updateProfile` |
| [VerificationAssignmentQueueRepository](../src/main/java/org/hlrcs/repository/VerificationAssignmentQueueRepository.java#L25) `verification_assignment_queue` | `lockQueue` `@Lock` · `@Query` | `AutomaticVerificationAssignment.assign` |
| [ViewingNotificationRepository](../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L26) `viewing_notifications` | `markAllRead` | `NoticeService.readAll` |
| [ViewingNotificationRepository](../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L33) `viewing_notifications` | `findAllByRecipient_UserId` | — |
| [ViewingNotificationRepository](../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L40) `viewing_notifications` | `findByRecipient_UserId` | `ViewingService.inbox` |
| [ViewingNotificationRepository](../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L47) `viewing_notifications` | `findByRecipient_UserIdAndReadFalse` | `ViewingService.inbox` |
| [ViewingNotificationRepository](../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L54) `viewing_notifications` | `countByRecipient_UserIdAndReadFalse` | `ViewingService.inbox` |
| [ViewingNotificationRepository](../src/main/java/org/hlrcs/repository/ViewingNotificationRepository.java#L61) `viewing_notifications` | `findByNotificationIdAndRecipient_UserId` | `NoticeService.read` · `NoticeService.viewing` · `ViewingService.markRead` |
| [ViewingSmsReminderRepository](../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java#L24) `viewing_sms_reminders` | `findTop20ByStateOrderByBookingId` | `ViewingSmsReminders.dispatch` |
| [ViewingSmsReminderRepository](../src/main/java/org/hlrcs/repository/ViewingSmsReminderRepository.java#L33) `viewing_sms_reminders` | `findLocked` `@Lock` · `@Query` | `ViewingSmsReminders.claim` · `ViewingSmsReminders.finish` |
| [WishlistRepository](../src/main/java/org/hlrcs/repository/WishlistRepository.java#L19) `wishlists` | `deleteByRoomType_RoomTypeId` | `HostRoomTypeService.delete` |
| [WishlistRepository](../src/main/java/org/hlrcs/repository/WishlistRepository.java#L26) `wishlists` | `findByUser_UserIdAndRoomType_RoomTypeId` | `FavoriteService.save` |
| [WishlistRepository](../src/main/java/org/hlrcs/repository/WishlistRepository.java#L33) `wishlists` | `findByWishlistIdAndUser_UserId` | `FavoriteService.own` |
| [WishlistRepository](../src/main/java/org/hlrcs/repository/WishlistRepository.java#L40) `wishlists` | `findByUser_UserId` | `FavoriteService.list` |
| [WishlistRepository](../src/main/java/org/hlrcs/repository/WishlistRepository.java#L47) `wishlists` | `findByUser_UserIdAndRoomType_RoomTypeIdIn` | `FavoriteService.state` |
| [WishlistRepository](../src/main/java/org/hlrcs/repository/WishlistRepository.java#L54) `wishlists` | `countByUser_UserId` | `FavoriteService.state` · `FavoriteTests.persistsPerRoomTypeAndReloadsCurrentPublicSummary` · `FavoriteTests.concurrentRepeatedSavesCreateExactlyOneRow` · `FavoriteTests.databaseRejectsDuplicatesEvenWhenBypassingTheService` |

## contract_document_versions

[ContractDocumentVersion](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L22) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_contract_doc_ver", columnNames = {"contract_id", "version_number"})` · `@Index(name = "ix_contract_doc_ver_owner", columnList = "owner_user_id,contract_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L33) | `id` | `Long` | `Id` · `GeneratedValue` |
| [contractId](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L38) | `contract_id` | `Long` | `Column` · `nullable = false` |
| [ownerUserId](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L42) | `owner_user_id` | `Integer` | `Column` · `nullable = false` |
| [versionNumber](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L46) | `version_number` | `Integer` | `Column` · `nullable = false` |
| [templateCode](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L50) | `template_code` | `String` | `Column` · `nullable = false` · `length = 80` |
| [templateVersion](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L54) | `template_version` | `Integer` | `Column` · `nullable = false` |
| [docxStorageKey](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L58) | `docx_storage_key` | `String` | `Column` · `nullable = false` · `length = 255` |
| [pdfStorageKey](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L62) | `pdf_storage_key` | `String` | `Column` · `length = 255` |
| [docxSha256](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L66) | `docx_sha256` | `String` | `Column` · `nullable = false` · `length = 64` |
| [pdfSha256](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L70) | `pdf_sha256` | `String` | `Column` · `length = 64` |
| [pdfRenderer](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L74) | `pdf_renderer` | `String` | `Column` · `length = 40` |
| [immutableSigned](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L78) | `immutable_signed` | `Boolean` | `Column` · `nullable = false` |
| [createdByUserId](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L82) | `created_by_user_id` | `Integer` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/document/entity/ContractDocumentVersion.java#L86) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `nullable = false` · `updatable = false` |

## contract_template_assets

[ContractTemplateAsset](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L20) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@Index(name = "ix_contract_template_owner", columnList = "owner_user_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L30) | `id` | `Long` | `Id` · `GeneratedValue` |
| [templateCode](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L35) | `template_code` | `String` | `Column` · `nullable = false` · `unique = true` · `length = 80` |
| [ownerUserId](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L39) | `owner_user_id` | `Integer` | `Column` |
| [name](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L43) | `name` | `String` | `Column` · `nullable = false` · `length = 180` |
| [description](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L47) | `description` | `String` | `Column` · `length = 500` |
| [systemDefault](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L51) | `is_system_default` | `Boolean` | `Column` · `nullable = false` |
| [activeVersionNumber](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L55) | `active_version_number` | `Integer` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L59) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/document/entity/ContractTemplateAsset.java#L64) | `updated_at` | `LocalDateTime` | `UpdateTimestamp` · `Column` · `nullable = false` |

## contract_template_versions

[ContractTemplateVersion](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L22) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_contract_template_ver", columnNames = {"template_id", "version_number"})`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L32) | `id` | `Long` | `Id` · `GeneratedValue` |
| [templateId](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L37) | `template_id` | `Long` | `Column` · `nullable = false` |
| [versionNumber](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L41) | `version_number` | `Integer` | `Column` · `nullable = false` |
| [originalFilename](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L45) | `original_filename` | `String` | `Column` · `nullable = false` · `length = 255` |
| [storageKey](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L49) | `storage_key` | `String` | `Column` · `nullable = false` · `length = 255` |
| [sha256Checksum](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L53) | `sha256_checksum` | `String` | `Column` · `nullable = false` · `length = 64` |
| [placeholdersJson](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L57) | `placeholders_json` | `String` | `Column` |
| [createdByUserId](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L61) | `created_by_user_id` | `Integer` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/document/entity/ContractTemplateVersion.java#L65) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `nullable = false` · `updatable = false` |

## document_audit_logs

[DocumentAuditLog](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L19) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@Index(name = "ix_doc_audit_actor", columnList = "actor_user_id,created_at")` · `@Index(name = "ix_doc_audit_document", columnList = "document_id,created_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L32) | `id` | `Long` | `Id` · `GeneratedValue` |
| [actorUserId](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L37) | `actor_user_id` | `Integer` | `Column` · `nullable = false` |
| [documentId](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L41) | `document_id` | `Long` | `Column` |
| [jobId](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L45) | `job_id` | `Long` | `Column` |
| [contractId](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L49) | `contract_id` | `Long` | `Column` |
| [action](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L53) | `action` | `String` | `Column` · `nullable = false` · `length = 60` |
| [outcome](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L57) | `outcome` | `String` | `Column` · `nullable = false` · `length = 30` |
| [metadataJson](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L61) | `metadata_json` | `String` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/document/entity/DocumentAuditLog.java#L65) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `nullable = false` · `updatable = false` |

## document_processing_jobs

[DocumentProcessingJob](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L22) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@Index(name = "ix_doc_jobs_document", columnList = "document_id,created_at")` · `@Index(name = "ix_doc_jobs_owner_status", columnList = "owner_user_id,status")` · `@Index(name = "ix_doc_jobs_idempotency", columnList = "owner_user_id,idempotency_key")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L36) | `id` | `Long` | `Id` · `GeneratedValue` |
| [jobUuid](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L41) | `job_uuid` | `String` | `Column` · `nullable = false` · `unique = true` · `length = 36` |
| [documentId](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L45) | `document_id` | `Long` | `Column` · `nullable = false` |
| [ownerUserId](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L49) | `owner_user_id` | `Integer` | `Column` · `nullable = false` |
| [status](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L53) | `status` | `DocumentJobStatus` | `Enumerated` · `Column` · `nullable = false` · `length = 40` |
| [pipelineMode](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L58) | `pipeline_mode` | `String` | `Column` · `nullable = false` · `length = 30` |
| [idempotencyKey](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L62) | `idempotency_key` | `String` | `Column` · `length = 120` |
| [retryCount](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L66) | `retry_count` | `Integer` | `Column` · `nullable = false` |
| [maxRetries](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L70) | `max_retries` | `Integer` | `Column` · `nullable = false` |
| [qualityJson](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L74) | `quality_json` | `String` | `Column` |
| [ocrRawJson](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L78) | `ocr_raw_json` | `String` | `Column` |
| [extractionJson](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L82) | `extraction_json` | `String` | `Column` |
| [validationJson](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L86) | `validation_json` | `String` | `Column` |
| [confirmedJson](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L90) | `confirmed_json` | `String` | `Column` |
| [errorMessage](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L94) | `error_message` | `String` | `Column` · `length = 1000` |
| [processingMs](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L98) | `processing_ms` | `Long` | `Column` |
| [startedAt](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L102) | `started_at` | `LocalDateTime` | `Column` |
| [completedAt](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L106) | `completed_at` | `LocalDateTime` | `Column` |
| [confirmedAt](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L110) | `confirmed_at` | `LocalDateTime` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L114) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/document/entity/DocumentProcessingJob.java#L119) | `updated_at` | `LocalDateTime` | `UpdateTimestamp` · `Column` · `nullable = false` |

## document_records

[DocumentRecord](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L19) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@Index(name = "ix_document_records_owner", columnList = "owner_user_id,created_at")` · `@Index(name = "ix_document_records_checksum", columnList = "owner_user_id,sha256_checksum")` · `@Index(name = "ix_document_records_contract", columnList = "contract_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L33) | `id` | `Long` | `Id` · `GeneratedValue` |
| [documentUuid](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L38) | `document_uuid` | `String` | `Column` · `nullable = false` · `unique = true` · `length = 36` |
| [ownerUserId](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L42) | `owner_user_id` | `Integer` | `Column` · `nullable = false` |
| [roomId](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L46) | `room_id` | `Integer` | `Column` |
| [contractId](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L50) | `contract_id` | `Long` | `Column` |
| [documentType](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L54) | `document_type` | `String` | `Column` · `nullable = false` · `length = 40` |
| [originalFilename](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L58) | `original_filename` | `String` | `Column` · `nullable = false` · `length = 255` |
| [mimeType](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L62) | `mime_type` | `String` | `Column` · `nullable = false` · `length = 120` |
| [fileSizeBytes](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L66) | `file_size_bytes` | `Long` | `Column` · `nullable = false` |
| [pageCount](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L70) | `page_count` | `Integer` | `Column` · `nullable = false` |
| [sha256Checksum](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L74) | `sha256_checksum` | `String` | `Column` · `nullable = false` · `length = 64` |
| [storageProvider](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L78) | `storage_provider` | `String` | `Column` · `nullable = false` · `length = 30` |
| [storageKey](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L82) | `storage_key` | `String` | `Column` · `nullable = false` · `length = 255` |
| [retentionUntil](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L86) | `retention_until` | `LocalDateTime` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/document/entity/DocumentRecord.java#L90) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `nullable = false` · `updatable = false` |

## amenities

[Amenity](../src/main/java/org/hlrcs/entity/Amenity.java#L13) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [amenityId](../src/main/java/org/hlrcs/entity/Amenity.java#L23) | `amenity_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [name](../src/main/java/org/hlrcs/entity/Amenity.java#L29) | `name` | `String` | `Column` · `nullable = false` |
| [category](../src/main/java/org/hlrcs/entity/Amenity.java#L33) | `category` | `String` | `Column` |

## banks

[Bank](../src/main/java/org/hlrcs/entity/Bank.java#L17) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@Index(name = "ix_banks_code", columnList = "bank_code")` · `@Index(name = "ix_banks_active", columnList = "active,short_name")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [bin](../src/main/java/org/hlrcs/entity/Bank.java#L27) | `bin` | `String` | `Id` · `Column` · `nullable = false` · `length = 10` |
| [bankCode](../src/main/java/org/hlrcs/entity/Bank.java#L32) | `bank_code` | `String` | `Column` · `nullable = false` · `length = 20` |
| [name](../src/main/java/org/hlrcs/entity/Bank.java#L36) | `name` | `String` | `Column` · `nullable = false` · `length = 200` |
| [shortName](../src/main/java/org/hlrcs/entity/Bank.java#L40) | `short_name` | `String` | `Column` · `nullable = false` · `length = 80` |
| [logoUrl](../src/main/java/org/hlrcs/entity/Bank.java#L44) | `logo_url` | `String` | `Column` · `length = 500` |
| [transferSupported](../src/main/java/org/hlrcs/entity/Bank.java#L48) | `transfer_supported` | `boolean` | `Column` · `nullable = false` |
| [lookupSupported](../src/main/java/org/hlrcs/entity/Bank.java#L52) | `lookup_supported` | `boolean` | `Column` · `nullable = false` |
| [active](../src/main/java/org/hlrcs/entity/Bank.java#L56) | `active` | `boolean` | `Column` · `nullable = false` |
| [syncedAt](../src/main/java/org/hlrcs/entity/Bank.java#L60) | `synced_at` | `Instant` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/Bank.java#L64) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/Bank.java#L68) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## bank_accounts

[BankAccount](../src/main/java/org/hlrcs/entity/BankAccount.java#L26) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_bank_accounts_landlord_bin_number", columnNames = {"landlord_id", "bank_bin", "account_number"})` · `@UniqueConstraint(name = "uk_bank_accounts_single_default", columnNames = {"landlord_id", "default_guard"})` · `@Index(name = "ix_bank_accounts_landlord_status", columnList = "landlord_id,status")` · `@Index(name = "ix_bank_accounts_qr_image", columnList = "qr_image_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/BankAccount.java#L49) | `id` | `Long` | `Id` · `GeneratedValue` |
| [landlordId](../src/main/java/org/hlrcs/entity/BankAccount.java#L54) | `landlord_id` | `Integer` | `Column` · `nullable = false` |
| [setupMethod](../src/main/java/org/hlrcs/entity/BankAccount.java#L58) | `setup_method` | `SetupMethod` | `Enumerated` · `Column` · `length = 24` |
| [bankBin](../src/main/java/org/hlrcs/entity/BankAccount.java#L63) | `bank_bin` | `String` | `Column` · `length = 10` |
| [bankCode](../src/main/java/org/hlrcs/entity/BankAccount.java#L67) | `bank_code` | `String` | `Column` · `length = 32` |
| [bankName](../src/main/java/org/hlrcs/entity/BankAccount.java#L71) | `bank_name` | `String` | `Column` · `length = 200` |
| [accountNumber](../src/main/java/org/hlrcs/entity/BankAccount.java#L75) | `account_number` | `String` | `Column` · `length = 32` |
| [accountHolder](../src/main/java/org/hlrcs/entity/BankAccount.java#L79) | `account_holder` | `String` | `Column` · `length = 150` |
| [nickname](../src/main/java/org/hlrcs/entity/BankAccount.java#L83) | `nickname` | `String` | `Column` · `length = 100` |
| [qrImageId](../src/main/java/org/hlrcs/entity/BankAccount.java#L87) | `qr_image_id` | `String` | `Column` · `length = 64` |
| [qrImageUrl](../src/main/java/org/hlrcs/entity/BankAccount.java#L91) | `qr_image_url` | `String` | `Column` · `length = 500` |
| [defaultAccount](../src/main/java/org/hlrcs/entity/BankAccount.java#L95) | `is_default` | `boolean` | `Column` · `nullable = false` |
| [defaultGuard](../src/main/java/org/hlrcs/entity/BankAccount.java#L103) | `default_guard` | `Integer` | `Column` |
| [status](../src/main/java/org/hlrcs/entity/BankAccount.java#L107) | `status` | `Status` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [sepayAccountId](../src/main/java/org/hlrcs/entity/BankAccount.java#L116) | `sepay_account_id` | `String` | `Column` · `length = 36` |
| [sepayCursor](../src/main/java/org/hlrcs/entity/BankAccount.java#L120) | `sepay_cursor` | `String` | `Column` · `length = 36` |
| [sepayPollFrom](../src/main/java/org/hlrcs/entity/BankAccount.java#L124) | `sepay_poll_from` | `Instant` | `Column` |
| [sepayLastSyncedAt](../src/main/java/org/hlrcs/entity/BankAccount.java#L128) | `sepay_last_synced_at` | `Instant` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/BankAccount.java#L132) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/BankAccount.java#L136) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## bank_reconciliation_transactions

[BankReconciliationTransaction](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L22) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_bank_recon_tx", columnNames = {"property_id", "external_tx_id"})` · `@Index(name = "ix_bank_recon_prop_status", columnList = "property_id,status,received_at")` · `@Index(name = "ix_bank_recon_bill", columnList = "bill_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L37) | `id` | `Long` | `Id` · `GeneratedValue` |
| [propertyId](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L42) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L46) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [billId](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L50) | `bill_id` | `Long` | `Column` |
| [externalTxId](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L54) | `external_tx_id` | `String` | `Column` · `nullable = false` · `length = 120` |
| [provider](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L58) | `provider` | `String` | `Column` · `length = 40` |
| [accountNumber](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L62) | `account_number` | `String` | `Column` · `length = 50` |
| [amount](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L66) | `amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [appliedAmount](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L70) | `applied_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [overpaymentAmount](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L74) | `overpayment_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [transferContent](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L78) | `transfer_content` | `String` | `Column` · `length = 500` |
| [matchedPaymentCode](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L82) | `matched_payment_code` | `String` | `Column` · `length = 60` |
| [status](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L86) | `status` | `Status` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [transactionDate](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L91) | `transaction_date` | `LocalDate` | `Column` · `nullable = false` |
| [receivedAt](../src/main/java/org/hlrcs/entity/BankReconciliationTransaction.java#L95) | `received_at` | `Instant` | `Column` · `nullable = false` |

## bookings

[Booking](../src/main/java/org/hlrcs/entity/Booking.java#L18) · Xem phòng và lịch hẹn. Chỉ mục và ràng buộc `@Index(name = "ix_booking_review_due", columnList = "status,scheduled_date,booking_id")` · `@Index(name = "ix_booking_offer_due", columnList = "status,offer_expires_at,booking_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [bookingId](../src/main/java/org/hlrcs/entity/Booking.java#L28) | `booking_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [renter](../src/main/java/org/hlrcs/entity/Booking.java#L34) | `renter_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [roomType](../src/main/java/org/hlrcs/entity/Booking.java#L39) | `room_type_id` → `room_types` | `RoomType` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [scheduledDate](../src/main/java/org/hlrcs/entity/Booking.java#L44) | `scheduled_date` | `LocalDateTime` | `Column` · `nullable = false` |
| [status](../src/main/java/org/hlrcs/entity/Booking.java#L48) | `status` | `BookingStatus` | `Enumerated` · `Column` · `nullable = false` |
| [note](../src/main/java/org/hlrcs/entity/Booking.java#L53) | `note` | `String` | `Column` |
| [contactName](../src/main/java/org/hlrcs/entity/Booking.java#L57) | `contact_name` | `String` | `Column` · `length = 120` |
| [contactPhone](../src/main/java/org/hlrcs/entity/Booking.java#L61) | `contact_phone` | `String` | `Column` · `length = 20` |
| [decisionReason](../src/main/java/org/hlrcs/entity/Booking.java#L65) | `decision_reason` | `String` | `Column` · `length = 500` |
| [processedBy](../src/main/java/org/hlrcs/entity/Booking.java#L69) | `processed_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [processedAt](../src/main/java/org/hlrcs/entity/Booking.java#L74) | `processed_at` | `LocalDateTime` | `Column` |
| [offerFrom](../src/main/java/org/hlrcs/entity/Booking.java#L78) | `offer_from` | `LocalDateTime` | `Column` |
| [offerTo](../src/main/java/org/hlrcs/entity/Booking.java#L81) | `offer_to` | `LocalDateTime` | `Column` |
| [offerExpiresAt](../src/main/java/org/hlrcs/entity/Booking.java#L84) | `offer_expires_at` | `LocalDateTime` | `Column` |
| [offerRevision](../src/main/java/org/hlrcs/entity/Booking.java#L87) | `offer_revision` | `long` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/Booking.java#L91) | `created_at` | `LocalDateTime` | `Column` · `updatable = false` |

## capabilities

[Capability](../src/main/java/org/hlrcs/entity/Capability.java#L14) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [capabilityId](../src/main/java/org/hlrcs/entity/Capability.java#L24) | `capability_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [name](../src/main/java/org/hlrcs/entity/Capability.java#L30) | `name` | `String` | `Column` · `nullable = false` |
| [code](../src/main/java/org/hlrcs/entity/Capability.java#L34) | `code` | `String` | `Column` · `nullable = false` · `unique = true` |

## collected_posts

[CollectedPost](../src/main/java/org/hlrcs/entity/CollectedPost.java#L19) · Cộng đồng và kiểm duyệt. Chỉ mục và ràng buộc `@Index(name = "idx_collected_visibility_id", columnList = "published,id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/CollectedPost.java#L24) | `id` | `Long` | `Id` · `GeneratedValue` |
| [externalId](../src/main/java/org/hlrcs/entity/CollectedPost.java#L27) | `external_id` | `String` | `Column` · `nullable = false` · `unique = true` · `length = 64` |
| [sourceUrl](../src/main/java/org/hlrcs/entity/CollectedPost.java#L30) | `source_url` | `String` | `Column` · `nullable = false` · `length = 512` |
| [groupUrl](../src/main/java/org/hlrcs/entity/CollectedPost.java#L33) | `group_url` | `String` | `Column` · `nullable = false` · `length = 512` |
| [author](../src/main/java/org/hlrcs/entity/CollectedPost.java#L36) | `author` | `String` | `Column` · `nullable = false` · `length = 255` |
| [caption](../src/main/java/org/hlrcs/entity/CollectedPost.java#L39) | `caption` | `String` | `Column` · `nullable = false` |
| [images](../src/main/java/org/hlrcs/entity/CollectedPost.java#L42) | `image_url` | `List<String>` | `JoinColumn` · `Column` · `fetch = FetchType.EAGER` · `length = 2048` · `nullable = false` |
| [sourcePublishedAt](../src/main/java/org/hlrcs/entity/CollectedPost.java#L48) | `source_published_at` | `Instant` | `Column` · `nullable = false` |
| [collectedAt](../src/main/java/org/hlrcs/entity/CollectedPost.java#L51) | `collected_at` | `Instant` | `Column` · `nullable = false` |
| [published](../src/main/java/org/hlrcs/entity/CollectedPost.java#L54) | `published` | `boolean` | `Column` · `nullable = false` |
| [deleted](../src/main/java/org/hlrcs/entity/CollectedPost.java#L57) | `deleted` | `boolean` | `Column` · `nullable = false` |
| [publishedAt](../src/main/java/org/hlrcs/entity/CollectedPost.java#L60) | `published_at` | `Instant` | — |
| [collectedBy](../src/main/java/org/hlrcs/entity/CollectedPost.java#L62) | `collected_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [publishedBy](../src/main/java/org/hlrcs/entity/CollectedPost.java#L66) | `published_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |

## comments

[Comment](../src/main/java/org/hlrcs/entity/Comment.java#L17) · Cộng đồng và kiểm duyệt. Chỉ mục và ràng buộc `@Index(name = "idx_comment_thread", columnList = "post_id,parent_comment_id,created_at,comment_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [commentId](../src/main/java/org/hlrcs/entity/Comment.java#L27) | `comment_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [post](../src/main/java/org/hlrcs/entity/Comment.java#L33) | `post_id` → `posts` | `Post` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [author](../src/main/java/org/hlrcs/entity/Comment.java#L38) | `author_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [content](../src/main/java/org/hlrcs/entity/Comment.java#L43) | `content` | `String` | `Column` · `nullable = false` |
| [parentCommentId](../src/main/java/org/hlrcs/entity/Comment.java#L48) | `parent_comment_id` | `Integer` | `Column` |
| [replyToCommentId](../src/main/java/org/hlrcs/entity/Comment.java#L52) | `reply_to_comment_id` | `Integer` | `Column` |
| [updatedAt](../src/main/java/org/hlrcs/entity/Comment.java#L56) | `updated_at` | `LocalDateTime` | `Column` |
| [hiddenAt](../src/main/java/org/hlrcs/entity/Comment.java#L61) | `hidden_at` | `LocalDateTime` | — |
| [hiddenBy](../src/main/java/org/hlrcs/entity/Comment.java#L64) | `hidden_by` | `Integer` | — |
| [hiddenReason](../src/main/java/org/hlrcs/entity/Comment.java#L67) | `hidden_reason` | `String` | `Column` · `length = 1000` |
| [hiddenByPostAuthorAt](../src/main/java/org/hlrcs/entity/Comment.java#L72) | `hidden_by_post_author_at` | `LocalDateTime` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/Comment.java#L76) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## community_comment_reports

[CommunityCommentReport](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L22) · Cộng đồng và kiểm duyệt. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_comment_report_member", columnNames = {"comment_id", "reporter_id"})` · `@Index(name = "idx_comment_report_queue", columnList = "status,created_at,comment_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L28) | `id` | `Integer` | `Id` · `GeneratedValue` |
| [commentId](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L32) | `comment_id` | `Integer` | `Column` · `nullable = false` |
| [postId](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L34) | `post_id` | `Integer` | `Column` · `nullable = false` |
| [postTitle](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L36) | `post_title` | `String` | — |
| [postSnapshot](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L38) | `post_snapshot` | `String` | `Column` |
| [authorName](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L40) | `author_name` | `String` | — |
| [contentSnapshot](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L42) | `content_snapshot` | `String` | `Column` · `nullable = false` |
| [commentUpdatedAt](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L44) | `comment_updated_at` | `LocalDateTime` | — |
| [reporter](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L46) | `reporter_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [reason](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L48) | `reason` | `CommunityReportReason` | `Enumerated` · `Column` · `length = 40` · `nullable = false` |
| [details](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L50) | `details` | `String` | `Column` · `length = 1000` |
| [status](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L52) | `status` | `ReportStatus` | `Enumerated` · `Column` · `length = 30` · `nullable = false` |
| [handler](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L55) | `handler_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [resolutionNote](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L57) | `resolution_note` | `String` | `Column` · `length = 1000` |
| [resolvedAt](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L59) | `resolved_at` | `LocalDateTime` | — |
| [createdAt](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L61) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## community_comment_report_analyses

[CommunityCommentReportAnalysis](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L16) · Cộng đồng và kiểm duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [reportId](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L20) | `report_id` | `Integer` | `Id` |
| [postId](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L22) | `post_id` | `Integer` | `Column` · `nullable = false` |
| [commentId](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L24) | `comment_id` | `Integer` | `Column` · `nullable = false` |
| [state](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L26) | `state` | `String` | `Column` · `nullable = false` · `length = 20` |
| [generation](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L28) | `generation` | `int` | `Column` · `nullable = false` |
| [fingerprint](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L30) | `fingerprint` | `String` | `Column` · `length = 64` |
| [rulesVersion](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L32) | `rules_version` | `String` | `Column` · `length = 40` |
| [model](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L34) | `model` | `String` | `Column` · `length = 100` |
| [recommendation](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L36) | `recommendation` | `String` | `Column` · `length = 30` |
| [finding](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L38) | `finding` | `String` | `Column` |
| [errorCode](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L40) | `error_code` | `String` | `Column` · `length = 40` |
| [requestedAt](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L42) | `requested_at` | `LocalDateTime` | — |
| [finishedAt](../src/main/java/org/hlrcs/entity/CommunityCommentReportAnalysis.java#L44) | `finished_at` | `LocalDateTime` | — |

## community_comment_revisions

[CommunityCommentRevision](../src/main/java/org/hlrcs/entity/CommunityCommentRevision.java#L15) · Cộng đồng và kiểm duyệt. Chỉ mục và ràng buộc `@Index(name = "idx_comment_revision", columnList = "comment_id,id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/CommunityCommentRevision.java#L19) | `id` | `Long` | `Id` · `GeneratedValue` |
| [commentId](../src/main/java/org/hlrcs/entity/CommunityCommentRevision.java#L21) | `comment_id` | `Integer` | `Column` · `nullable = false` |
| [postId](../src/main/java/org/hlrcs/entity/CommunityCommentRevision.java#L23) | `post_id` | `Integer` | `Column` · `nullable = false` |
| [content](../src/main/java/org/hlrcs/entity/CommunityCommentRevision.java#L25) | `content` | `String` | `Column` · `nullable = false` |
| [contentAt](../src/main/java/org/hlrcs/entity/CommunityCommentRevision.java#L27) | `content_at` | `LocalDateTime` | — |
| [original](../src/main/java/org/hlrcs/entity/CommunityCommentRevision.java#L29) | `original` | `boolean` | `Column` · `nullable = false` |

## community_notifications

[CommunityNotification](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L18) · Thông báo và realtime. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_community_notification_event", columnNames = {"recipient_id", "event_key"})` · `@Index(name = "idx_community_notification_inbox", columnList = "recipient_id,is_read,notification_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [notificationId](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L25) | `notification_id` | `Integer` | `Id` · `GeneratedValue` |
| [recipient](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L28) | `recipient_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [eventKey](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L32) | `event_key` | `String` | `Column` · `nullable = false` · `length = 100` |
| [kind](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L35) | `kind` | `String` | `Column` · `nullable = false` · `length = 30` |
| [postId](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L38) | `post_id` | `Integer` | `Column` · `nullable = false` |
| [commentId](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L41) | `comment_id` | `Integer` | — |
| [postTitle](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L43) | `post_title` | `String` | `Column` · `nullable = false` · `length = 200` |
| [actor](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L46) | `actor` | `String` | `Column` · `length = 200` |
| [reason](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L49) | `reason` | `String` | `Column` · `length = 2000` |
| [read](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L52) | `is_read` | `boolean` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L55) | `created_at` | `LocalDateTime` | `Column` · `nullable = false` · `updatable = false` |

## community_report_analyses

[CommunityReportAnalysis](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L15) · Cộng đồng và kiểm duyệt. Chỉ mục và ràng buộc `@Index(columnList = "state,report_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [reportId](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L22) | `report_id` | `Integer` | `Id` · `Column` |
| [postId](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L24) | `post_id` | `Integer` | `Column` · `nullable = false` |
| [state](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L26) | `state` | `State` | `Enumerated` · `Column` · `nullable = false` · `length = 20` |
| [generation](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L28) | `generation` | `int` | `Column` · `nullable = false` |
| [fingerprint](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L30) | `fingerprint` | `String` | `Column` · `length = 64` |
| [rulesVersion](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L32) | `rules_version` | `String` | `Column` · `length = 40` |
| [model](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L34) | `model` | `String` | `Column` · `length = 100` |
| [findings](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L36) | `findings` | `String` | `Column` |
| [recommendation](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L38) | `recommendation` | `String` | `Column` · `length = 30` |
| [errorCode](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L40) | `error_code` | `String` | `Column` · `length = 40` |
| [completedChecks](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L42) | `completed_checks` | `int` | — |
| [totalChecks](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L44) | `total_checks` | `int` | — |
| [requestedAt](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L46) | `requested_at` | `LocalDateTime` | — |
| [startedAt](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L48) | `started_at` | `LocalDateTime` | — |
| [finishedAt](../src/main/java/org/hlrcs/entity/CommunityReportAnalysis.java#L50) | `finished_at` | `LocalDateTime` | — |

## community_report_evidence

[CommunityReportEvidence](../src/main/java/org/hlrcs/entity/CommunityReportEvidence.java#L14) · Cộng đồng và kiểm duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [reportId](../src/main/java/org/hlrcs/entity/CommunityReportEvidence.java#L23) | `report_id` | `Integer` | `Id` |
| [report](../src/main/java/org/hlrcs/entity/CommunityReportEvidence.java#L27) | `report_id` → `reports` | `Report` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` |
| [fileName](../src/main/java/org/hlrcs/entity/CommunityReportEvidence.java#L33) | `file_name` | `String` | `Column` · `nullable = false` · `length = 200` |
| [contentType](../src/main/java/org/hlrcs/entity/CommunityReportEvidence.java#L37) | `content_type` | `String` | `Column` · `nullable = false` · `length = 40` |
| [fileContent](../src/main/java/org/hlrcs/entity/CommunityReportEvidence.java#L41) | `file_content` | `byte[]` | `Lob` · `Column` · `nullable = false` |

## community_scans

[CommunityScan](../src/main/java/org/hlrcs/entity/CommunityScan.java#L21) · Cộng đồng và kiểm duyệt. Chỉ mục và ràng buộc `@UniqueConstraint(columnNames = {"post_id", "revision"})` · `@Index(columnList = "state,id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/CommunityScan.java#L35) | `id` | `Integer` | `Id` · `GeneratedValue` |
| [postId](../src/main/java/org/hlrcs/entity/CommunityScan.java#L40) | `post_id` | `Integer` | `Column` · `nullable = false` |
| [revision](../src/main/java/org/hlrcs/entity/CommunityScan.java#L44) | `revision` | `int` | `Column` · `nullable = false` |
| [autoEligible](../src/main/java/org/hlrcs/entity/CommunityScan.java#L48) | `auto_eligible` | `boolean` | `Column` · `nullable = false` |
| [state](../src/main/java/org/hlrcs/entity/CommunityScan.java#L52) | `state` | `State` | `Enumerated` · `Column` · `nullable = false` |
| [findings](../src/main/java/org/hlrcs/entity/CommunityScan.java#L57) | `findings` | `String` | `Column` |
| [startedAt](../src/main/java/org/hlrcs/entity/CommunityScan.java#L60) | `started_at` | `LocalDateTime` | — |
| [finishedAt](../src/main/java/org/hlrcs/entity/CommunityScan.java#L62) | `finished_at` | `LocalDateTime` | — |
| [decision](../src/main/java/org/hlrcs/entity/CommunityScan.java#L65) | `decision` | `PostStatus` | `Enumerated` |
| [decisionNote](../src/main/java/org/hlrcs/entity/CommunityScan.java#L68) | `decision_note` | `String` | `Column` · `length = 2000` |

## deposit_email_deliveries

[DepositEmailDelivery](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L16) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@Index(name = "ix_deposit_mail_due", columnList = "nextAttemptAt,id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L20) | `id` | `Long` | `Id` · `GeneratedValue` |
| [eventKey](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L22) | `event_key` | `String` | `Column` · `nullable = false` · `unique = true` · `length = 160` |
| [depositId](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L24) | `deposit_id` | `Long` | `Column` · `nullable = false` |
| [kind](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L26) | `kind` | `String` | `Column` · `nullable = false` · `length = 40` |
| [recipient](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L28) | `recipient` | `String` | `Column` · `length = 254` |
| [subject](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L30) | `subject` | `String` | `Column` · `nullable = false` · `length = 255` |
| [body](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L32) | `body` | `String` | `Column` · `nullable = false` |
| [status](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L34) | `status` | `String` | `Column` · `nullable = false` · `length = 20` |
| [attempts](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L36) | `attempts` | `int` | — |
| [nextAttemptAt](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L38) | `next_attempt_at` | `Instant` | — |
| [claimToken](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L40) | `claim_token` | `String` | `Column` · `length = 36` |
| [createdAt](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L42) | `created_at` | `Instant` | — |
| [sentAt](../src/main/java/org/hlrcs/entity/DepositEmailDelivery.java#L44) | `sent_at` | `Instant` | — |

## deposit_logs

[DepositLog](../src/main/java/org/hlrcs/entity/DepositLog.java#L14) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@Index(name = "ix_deposit_owner", columnList = "ownerId,createdAt")` · `@Index(name = "ix_deposit_email_queue", columnList = "cashRejectionEmailStatus,nextEmailAttemptAt")` · `@Index(name = "ix_deposit_expiry_due", columnList = "status,expiresAt,id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/DepositLog.java#L18) | `id` | `Long` | `Id` · `GeneratedValue` |
| [orderCode](../src/main/java/org/hlrcs/entity/DepositLog.java#L20) | `order_code` | `String` | `Column` · `unique = true` · `nullable = false` · `length = 40` |
| [activeRoomId](../src/main/java/org/hlrcs/entity/DepositLog.java#L22) | `active_room_id` | `Integer` | `Column` · `unique = true` |
| [houseId](../src/main/java/org/hlrcs/entity/DepositLog.java#L24) | `house_id` | `Integer` | `Column` · `nullable = false` |
| [roomId](../src/main/java/org/hlrcs/entity/DepositLog.java#L26) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/DepositLog.java#L28) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [tenantName](../src/main/java/org/hlrcs/entity/DepositLog.java#L30) | `tenant_name` | `String` | `Column` · `nullable = false` · `length = 120` |
| [tenantPhone](../src/main/java/org/hlrcs/entity/DepositLog.java#L32) | `tenant_phone` | `String` | `Column` · `nullable = false` · `length = 20` |
| [tenantEmail](../src/main/java/org/hlrcs/entity/DepositLog.java#L35) | `tenant_email` | `String` | `Column` · `length = 254` |
| [cancellationReason](../src/main/java/org/hlrcs/entity/DepositLog.java#L37) | `cancellation_reason` | `String` | `Column` · `length = 30` |
| [cancelledBy](../src/main/java/org/hlrcs/entity/DepositLog.java#L39) | `cancelled_by` | `Integer` | — |
| [cancelledAt](../src/main/java/org/hlrcs/entity/DepositLog.java#L41) | `cancelled_at` | `Instant` | — |
| [cashRejectionEmailStatus](../src/main/java/org/hlrcs/entity/DepositLog.java#L43) | `cash_rejection_email_status` | `String` | `Column` · `length = 20` |
| [cashRejectionEmailAttempts](../src/main/java/org/hlrcs/entity/DepositLog.java#L45) | `cash_rejection_email_attempts` | `Integer` | — |
| [nextEmailAttemptAt](../src/main/java/org/hlrcs/entity/DepositLog.java#L47) | `next_email_attempt_at` | `Instant` | — |
| [emailSentAt](../src/main/java/org/hlrcs/entity/DepositLog.java#L49) | `email_sent_at` | `Instant` | — |
| [notificationEmailKey](../src/main/java/org/hlrcs/entity/DepositLog.java#L51) | `notification_email_key` | `String` | `Column` · `length = 160` |
| [notificationEmailStatus](../src/main/java/org/hlrcs/entity/DepositLog.java#L53) | `notification_email_status` | `String` | `Column` · `length = 20` |
| [amount](../src/main/java/org/hlrcs/entity/DepositLog.java#L55) | `amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 14` · `scale = 0` |
| [paymentMethod](../src/main/java/org/hlrcs/entity/DepositLog.java#L57) | `payment_method` | `String` | `Column` · `nullable = false` · `length = 30` |
| [status](../src/main/java/org/hlrcs/entity/DepositLog.java#L59) | `status` | `String` | `Column` · `nullable = false` · `length = 30` |
| [bankRefCode](../src/main/java/org/hlrcs/entity/DepositLog.java#L61) | `bank_ref_code` | `String` | `Column` · `unique = true` · `length = 100` |
| [bankAccountId](../src/main/java/org/hlrcs/entity/DepositLog.java#L63) | `bank_account_id` | `Long` | — |
| [accountNumber](../src/main/java/org/hlrcs/entity/DepositLog.java#L65) | `account_number` | `String` | `Column` · `length = 100` |
| [bankCode](../src/main/java/org/hlrcs/entity/DepositLog.java#L67) | `bank_code` | `String` | — |
| [receiptHash](../src/main/java/org/hlrcs/entity/DepositLog.java#L69) | `receipt_hash` | `String` | `Column` · `length = 64` · `nullable = false` |
| [confirmedBy](../src/main/java/org/hlrcs/entity/DepositLog.java#L71) | `confirmed_by` | `Integer` | — |
| [createdAt](../src/main/java/org/hlrcs/entity/DepositLog.java#L73) | `created_at` | `Instant` | — |
| [confirmedAt](../src/main/java/org/hlrcs/entity/DepositLog.java#L75) | `confirmed_at` | `Instant` | — |
| [expiresAt](../src/main/java/org/hlrcs/entity/DepositLog.java#L77) | `expires_at` | `Instant` | — |
| [initialTenancyId](../src/main/java/org/hlrcs/entity/DepositLog.java#L79) | `initial_tenancy_id` | `Long` | — |

## deposit_transaction_logs

[DepositTransactionLog](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java#L13) · Thanh toán, hóa đơn và đặt cọc.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [reference](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java#L16) | `reference` | `String` | `Id` · `Column` · `length = 100` |
| [ownerId](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java#L18) | `owner_id` | `Integer` | — |
| [orderCode](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java#L20) | `order_code` | `String` | — |
| [accountNumber](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java#L22) | `account_number` | `String` | — |
| [amount](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java#L24) | `amount` | `BigDecimal` | `Column` · `precision = 20` · `scale = 2` |
| [outcome](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java#L26) | `outcome` | `String` | — |
| [receivedAt](../src/main/java/org/hlrcs/entity/DepositTransactionLog.java#L28) | `received_at` | `Instant` | — |

## messaging_conversations

[DirectConversation](../src/main/java/org/hlrcs/entity/DirectConversation.java#L18) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_messaging_pair", columnNames = {"low_user_id", "high_user_id"})` · `@Index(columnList = "low_user_id,updated_at")` · `@Index(columnList = "high_user_id,updated_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/DirectConversation.java#L24) | `id` | `Long` | `Id` · `GeneratedValue` |
| [lowUser](../src/main/java/org/hlrcs/entity/DirectConversation.java#L26) | `low_user_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [highUser](../src/main/java/org/hlrcs/entity/DirectConversation.java#L28) | `high_user_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [lastSequence](../src/main/java/org/hlrcs/entity/DirectConversation.java#L30) | `last_sequence` | `long` | `Column` · `nullable = false` |
| [lowReadSequence](../src/main/java/org/hlrcs/entity/DirectConversation.java#L32) | `low_read_sequence` | `long` | `Column` · `nullable = false` |
| [highReadSequence](../src/main/java/org/hlrcs/entity/DirectConversation.java#L34) | `high_read_sequence` | `long` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/DirectConversation.java#L36) | `created_at` | `LocalDateTime` | `Column` · `nullable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/DirectConversation.java#L38) | `updated_at` | `LocalDateTime` | `Column` · `nullable = false` |

## messaging_messages

[DirectMessage](../src/main/java/org/hlrcs/entity/DirectMessage.java#L18) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_message_sequence", columnNames = {"conversation_id", "message_seq"})` · `@UniqueConstraint(name = "uk_message_retry", columnNames = {"conversation_id", "sender_id", "client_message_id"})` · `@Index(columnList = "conversation_id,message_seq")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/DirectMessage.java#L26) | `id` | `Long` | `Id` · `GeneratedValue` |
| [conversation](../src/main/java/org/hlrcs/entity/DirectMessage.java#L28) | `conversation_id` → `messaging_conversations` | `DirectConversation` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [sender](../src/main/java/org/hlrcs/entity/DirectMessage.java#L30) | `sender_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [sequenceNumber](../src/main/java/org/hlrcs/entity/DirectMessage.java#L32) | `message_seq` | `long` | `Column` · `nullable = false` |
| [clientMessageId](../src/main/java/org/hlrcs/entity/DirectMessage.java#L34) | `client_message_id` | `String` | `Column` · `nullable = false` · `length = 36` |
| [content](../src/main/java/org/hlrcs/entity/DirectMessage.java#L36) | `content` | `String` | `Column` · `nullable = false` · `length = 2000` |
| [contextKind](../src/main/java/org/hlrcs/entity/DirectMessage.java#L38) | `context_kind` | `String` | `Column` · `length = 40` |
| [contextReferenceId](../src/main/java/org/hlrcs/entity/DirectMessage.java#L40) | `context_reference_id` | `Integer` | — |
| [replyTo](../src/main/java/org/hlrcs/entity/DirectMessage.java#L42) | `reply_to_id` → `messaging_messages` | `DirectMessage` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [createdAt](../src/main/java/org/hlrcs/entity/DirectMessage.java#L44) | `created_at` | `LocalDateTime` | `Column` · `nullable = false` · `updatable = false` |

## messaging_attachments

[DirectMessageAttachment](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L14) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@Index(columnList = "message_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L18) | `id` | `Long` | `Id` · `GeneratedValue` |
| [message](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L20) | `message_id` → `messaging_messages` | `DirectMessage` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [type](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L22) | `type` | `String` | `Column` · `nullable = false` · `length = 10` |
| [fileName](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L24) | `file_name` | `String` | `Column` · `nullable = false` · `length = 200` |
| [contentType](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L26) | `content_type` | `String` | `Column` · `nullable = false` · `length = 50` |
| [byteSize](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L28) | `byte_size` | `long` | `Column` · `nullable = false` |
| [digest](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L30) | `digest` | `String` | `Column` · `nullable = false` · `length = 64` |
| [content](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L32) | `content` | `byte[]` | `Lob` · `Column` · `nullable = false` |

## feedbacks

[Feedback](../src/main/java/org/hlrcs/entity/Feedback.java#L17) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [feedbackId](../src/main/java/org/hlrcs/entity/Feedback.java#L27) | `feedback_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [user](../src/main/java/org/hlrcs/entity/Feedback.java#L33) | `user_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [property](../src/main/java/org/hlrcs/entity/Feedback.java#L38) | `property_id` → `properties` | `Property` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [rating](../src/main/java/org/hlrcs/entity/Feedback.java#L43) | `rating` | `Integer` | `Column` · `nullable = false` |
| [content](../src/main/java/org/hlrcs/entity/Feedback.java#L47) | `content` | `String` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/Feedback.java#L51) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## host_applications

[HostApplication](../src/main/java/org/hlrcs/entity/HostApplication.java#L16) · Khởi chạy, giao diện chung và kiểm thử. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_host_application_user", columnNames = "user_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/HostApplication.java#L21) | `id` | `Integer` | `Id` · `GeneratedValue` |
| [user](../src/main/java/org/hlrcs/entity/HostApplication.java#L23) | `user_id` → `users` | `User` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [status](../src/main/java/org/hlrcs/entity/HostApplication.java#L25) | `status` | `String` | `Column` · `nullable = false` · `length = 40` |
| [targetCommune](../src/main/java/org/hlrcs/entity/HostApplication.java#L27) | `target_commune` | `String` | `Column` · `length = 100` |
| [expectedScale](../src/main/java/org/hlrcs/entity/HostApplication.java#L29) | `expected_scale` | `String` | `Column` · `length = 100` |
| [introduction](../src/main/java/org/hlrcs/entity/HostApplication.java#L31) | `introduction` | `String` | `Column` · `nullable = false` · `length = 1000` |
| [applicantCapacity](../src/main/java/org/hlrcs/entity/HostApplication.java#L33) | `applicant_capacity` | `String` | `Column` · `length = 40` |
| [rentalExperience](../src/main/java/org/hlrcs/entity/HostApplication.java#L35) | `rental_experience` | `String` | `Column` · `length = 30` |
| [agreementAccepted](../src/main/java/org/hlrcs/entity/HostApplication.java#L37) | `agreement_accepted` | `boolean` | `Column` · `nullable = false` |
| [submittedAt](../src/main/java/org/hlrcs/entity/HostApplication.java#L39) | `submitted_at` | `LocalDateTime` | — |
| [updatedAt](../src/main/java/org/hlrcs/entity/HostApplication.java#L41) | `updated_at` | `LocalDateTime` | — |
| [reviewedBy](../src/main/java/org/hlrcs/entity/HostApplication.java#L43) | `reviewed_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [reviewedAt](../src/main/java/org/hlrcs/entity/HostApplication.java#L45) | `reviewed_at` | `LocalDateTime` | — |
| [reviewerNote](../src/main/java/org/hlrcs/entity/HostApplication.java#L47) | `reviewer_note` | `String` | `Column` · `length = 2000` |
| [allowResubmit](../src/main/java/org/hlrcs/entity/HostApplication.java#L49) | `allow_resubmit` | `boolean` | `Column` · `nullable = false` |
| [requestedFields](../src/main/java/org/hlrcs/entity/HostApplication.java#L51) | `requested_fields` | `String` | `Column` · `length = 1000` |
| [version](../src/main/java/org/hlrcs/entity/HostApplication.java#L53) | `version` | `Long` | `Version` |

## host_application_identity

[HostApplicationIdentity](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L12) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [applicationId](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L15) | `application_id` | `Integer` | `Id` |
| [application](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L17) | `application_id` → `host_applications` | `HostApplication` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [contentType](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L19) | `content_type` | `String` | `Column` · `nullable = false` · `length = 32` |
| [content](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L21) | `content` | `byte[]` | `Lob` · `Column` · `fetch = FetchType.LAZY` · `nullable = false` |
| [backContentType](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L23) | `back_content_type` | `String` | `Column` · `length = 32` |
| [backContent](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L25) | `back_content` | `byte[]` | `Lob` · `Column` · `fetch = FetchType.LAZY` |
| [uploadedAt](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L27) | `uploaded_at` | `java.time.LocalDateTime` | — |

## host_plans

[HostPlan](../src/main/java/org/hlrcs/entity/HostPlan.java#L13) · Gói chủ trọ và quản trị.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/HostPlan.java#L16) | `id` | `Long` | `Id` · `GeneratedValue` |
| [name](../src/main/java/org/hlrcs/entity/HostPlan.java#L18) | `name` | `String` | `Column` · `nullable = false` · `length = 100` |
| [code](../src/main/java/org/hlrcs/entity/HostPlan.java#L20) | `code` | `String` | `Column` · `unique = true` · `length = 30` |
| [type](../src/main/java/org/hlrcs/entity/HostPlan.java#L22) | `type` | `String` | `Column` · `nullable = false` · `length = 10` |
| [price](../src/main/java/org/hlrcs/entity/HostPlan.java#L24) | `price` | `BigDecimal` | `Column` · `nullable = false` · `precision = 14` · `scale = 0` |
| [durationDays](../src/main/java/org/hlrcs/entity/HostPlan.java#L26) | `duration_days` | `int` | — |
| [description](../src/main/java/org/hlrcs/entity/HostPlan.java#L28) | `description` | `String` | `Column` · `length = 1000` |
| [active](../src/main/java/org/hlrcs/entity/HostPlan.java#L30) | `active` | `boolean` | — |
| [maxProperties](../src/main/java/org/hlrcs/entity/HostPlan.java#L32) | `max_properties` | `Integer` | — |
| [maxRooms](../src/main/java/org/hlrcs/entity/HostPlan.java#L34) | `max_rooms` | `Integer` | — |
| [maxImages](../src/main/java/org/hlrcs/entity/HostPlan.java#L36) | `max_images` | `Integer` | — |
| [sheetSync](../src/main/java/org/hlrcs/entity/HostPlan.java#L38) | `sheet_sync` | `boolean` | — |
| [utilityBilling](../src/main/java/org/hlrcs/entity/HostPlan.java#L40) | `utility_billing` | `boolean` | — |
| [eInvoice](../src/main/java/org/hlrcs/entity/HostPlan.java#L42) | `e_invoice` | `boolean` | `Column` |
| [roomDeposit](../src/main/java/org/hlrcs/entity/HostPlan.java#L44) | `room_deposit` | `boolean` | — |
| [revision](../src/main/java/org/hlrcs/entity/HostPlan.java#L46) | `revision` | `Long` | `Version` |

## host_plan_purchases

[HostPlanPurchase](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L17) · Gói chủ trọ và quản trị. Chỉ mục và ràng buộc `@Index(name = "ix_host_plan_purchase_owner", columnList = "host_id,plan_id,status")` · `@Index(name = "ix_host_plan_purchase_due", columnList = "status,next_check_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [orderCode](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L30) | `order_code` | `Long` | `Id` |
| [version](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L33) | `version` | `Long` | `Version` |
| [hostId](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L36) | `host_id` | `Integer` | `Column` · `nullable = false` |
| [planId](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L39) | `plan_id` | `Long` | `Column` · `nullable = false` |
| [planName](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L42) | `plan_name` | `String` | `Column` · `nullable = false` · `length = 100` |
| [amount](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L45) | `amount` | `long` | `Column` · `nullable = false` |
| [durationDays](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L48) | `duration_days` | `int` | `Column` · `nullable = false` |
| [maxProperties](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L51) | `max_properties` | `Integer` | — |
| [maxRooms](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L53) | `max_rooms` | `Integer` | — |
| [maxImages](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L55) | `max_images` | `Integer` | — |
| [sheetSync](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L57) | `sheet_sync` | `boolean` | — |
| [utilityBilling](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L59) | `utility_billing` | `boolean` | — |
| [eInvoice](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L61) | `e_invoice` | `boolean` | — |
| [roomDeposit](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L63) | `room_deposit` | `boolean` | — |
| [status](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L66) | `status` | `Status` | `Enumerated` · `Column` · `nullable = false` · `length = 12` |
| [paymentLinkId](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L70) | `payment_link_id` | `String` | `Column` · `length = 80` · `unique = true` |
| [bankBin](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L73) | `bank_bin` | `String` | `Column` · `length = 6` |
| [bankAccountNumber](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L76) | `bank_account_number` | `String` | `Column` · `length = 40` |
| [bankAccountName](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L79) | `bank_account_name` | `String` | `Column` · `length = 200` |
| [transferDescription](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L82) | `transfer_description` | `String` | `Column` · `length = 100` |
| [qrPayload](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L85) | `qr_payload` | `String` | `Column` · `length = 2048` |
| [receivedAmount](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L88) | `received_amount` | `Long` | — |
| [createdAt](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L90) | `created_at` | `Instant` | `Column` · `nullable = false` |
| [expiresAt](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L93) | `expires_at` | `Instant` | `Column` · `nullable = false` |
| [nextCheckAt](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L96) | `next_check_at` | `Instant` | `Column` · `nullable = false` |
| [paidAt](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L99) | `paid_at` | `Instant` | — |
| [startsAt](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L101) | `starts_at` | `Instant` | — |
| [endsAt](../src/main/java/org/hlrcs/entity/HostPlanPurchase.java#L103) | `ends_at` | `Instant` | — |

## host_subscriptions

[HostSubscription](../src/main/java/org/hlrcs/entity/HostSubscription.java#L14) · Gói chủ trọ và quản trị.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/HostSubscription.java#L17) | `id` | `Long` | `Id` · `GeneratedValue` |
| [hostId](../src/main/java/org/hlrcs/entity/HostSubscription.java#L19) | `host_id` | `Integer` | — |
| [activeHostId](../src/main/java/org/hlrcs/entity/HostSubscription.java#L21) | `active_host_id` | `Integer` | `Column` · `unique = true` |
| [planId](../src/main/java/org/hlrcs/entity/HostSubscription.java#L23) | `plan_id` | `Long` | — |
| [planName](../src/main/java/org/hlrcs/entity/HostSubscription.java#L25) | `plan_name` | `String` | `Column` · `length = 100` |
| [planType](../src/main/java/org/hlrcs/entity/HostSubscription.java#L27) | `plan_type` | `String` | — |
| [price](../src/main/java/org/hlrcs/entity/HostSubscription.java#L29) | `price` | `BigDecimal` | `Column` · `precision = 14` · `scale = 0` |
| [maxProperties](../src/main/java/org/hlrcs/entity/HostSubscription.java#L31) | `max_properties` | `Integer` | — |
| [maxRooms](../src/main/java/org/hlrcs/entity/HostSubscription.java#L33) | `max_rooms` | `Integer` | — |
| [maxImages](../src/main/java/org/hlrcs/entity/HostSubscription.java#L35) | `max_images` | `Integer` | — |
| [sheetSync](../src/main/java/org/hlrcs/entity/HostSubscription.java#L37) | `sheet_sync` | `boolean` | — |
| [utilityBilling](../src/main/java/org/hlrcs/entity/HostSubscription.java#L39) | `utility_billing` | `boolean` | — |
| [eInvoice](../src/main/java/org/hlrcs/entity/HostSubscription.java#L41) | `e_invoice` | `boolean` | `Column` |
| [roomDeposit](../src/main/java/org/hlrcs/entity/HostSubscription.java#L43) | `room_deposit` | `boolean` | — |
| [startsAt](../src/main/java/org/hlrcs/entity/HostSubscription.java#L45) | `starts_at` | `Instant` | — |
| [expiresAt](../src/main/java/org/hlrcs/entity/HostSubscription.java#L47) | `expires_at` | `Instant` | — |
| [revokedAt](../src/main/java/org/hlrcs/entity/HostSubscription.java#L49) | `revoked_at` | `Instant` | — |
| [supersededAt](../src/main/java/org/hlrcs/entity/HostSubscription.java#L51) | `superseded_at` | `Instant` | — |
| [grantedBy](../src/main/java/org/hlrcs/entity/HostSubscription.java#L53) | `granted_by` | `Integer` | — |
| [revokedBy](../src/main/java/org/hlrcs/entity/HostSubscription.java#L55) | `revoked_by` | `Integer` | — |
| [note](../src/main/java/org/hlrcs/entity/HostSubscription.java#L57) | `note` | `String` | `Column` · `length = 500` |

## incident_reports

[IncidentReport](../src/main/java/org/hlrcs/entity/IncidentReport.java#L19) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_incident_report_code", columnNames = "report_code")` · `@Index(name = "ix_incident_landlord_status", columnList = "landlord_id,status,created_at")` · `@Index(name = "ix_incident_property_status", columnList = "property_id,status,created_at")` · `@Index(name = "ix_incident_reporter", columnList = "reporter_id,created_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/IncidentReport.java#L71) | `id` | `Long` | `Id` · `GeneratedValue` |
| [reportCode](../src/main/java/org/hlrcs/entity/IncidentReport.java#L76) | `report_code` | `String` | `Column` · `nullable = false` · `length = 32` |
| [propertyId](../src/main/java/org/hlrcs/entity/IncidentReport.java#L80) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [roomId](../src/main/java/org/hlrcs/entity/IncidentReport.java#L84) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [roomNumber](../src/main/java/org/hlrcs/entity/IncidentReport.java#L88) | `room_number` | `String` | `Column` · `nullable = false` · `length = 40` |
| [contractId](../src/main/java/org/hlrcs/entity/IncidentReport.java#L92) | `contract_id` | `Long` | `Column` |
| [reporterId](../src/main/java/org/hlrcs/entity/IncidentReport.java#L96) | `reporter_id` | `Integer` | `Column` · `nullable = false` |
| [landlordId](../src/main/java/org/hlrcs/entity/IncidentReport.java#L100) | `landlord_id` | `Integer` | `Column` · `nullable = false` |
| [category](../src/main/java/org/hlrcs/entity/IncidentReport.java#L104) | `category` | `Category` | `Enumerated` · `Column` · `nullable = false` · `length = 24` |
| [title](../src/main/java/org/hlrcs/entity/IncidentReport.java#L109) | `title` | `String` | `Column` · `nullable = false` · `length = 180` |
| [description](../src/main/java/org/hlrcs/entity/IncidentReport.java#L113) | `description` | `String` | `Column` · `nullable = false` · `length = 3000` |
| [priority](../src/main/java/org/hlrcs/entity/IncidentReport.java#L117) | `priority` | `Priority` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [status](../src/main/java/org/hlrcs/entity/IncidentReport.java#L123) | `status` | `Status` | `Enumerated` · `Column` · `nullable = false` · `length = 28` |
| [visibility](../src/main/java/org/hlrcs/entity/IncidentReport.java#L129) | `visibility` | `Visibility` | `Enumerated` · `Column` · `nullable = false` · `length = 24` |
| [resolutionNote](../src/main/java/org/hlrcs/entity/IncidentReport.java#L135) | `resolution_note` | `String` | `Column` · `length = 2000` |
| [estimatedCompletionAt](../src/main/java/org/hlrcs/entity/IncidentReport.java#L139) | `estimated_completion_at` | `Instant` | `Column` |
| [directConversationId](../src/main/java/org/hlrcs/entity/IncidentReport.java#L143) | `direct_conversation_id` | `Long` | `Column` |
| [groupId](../src/main/java/org/hlrcs/entity/IncidentReport.java#L147) | `group_id` | `Long` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/IncidentReport.java#L151) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/IncidentReport.java#L155) | `updated_at` | `Instant` | `Column` · `nullable = false` |
| [resolvedAt](../src/main/java/org/hlrcs/entity/IncidentReport.java#L159) | `resolved_at` | `Instant` | `Column` |

## incident_report_attachments

[IncidentReportAttachment](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L16) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@Index(name = "ix_incident_attach_report", columnList = "report_id,stage")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L31) | `id` | `Long` | `Id` · `GeneratedValue` |
| [report](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L36) | `report_id` → `incident_reports` | `IncidentReport` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [uploadedByUserId](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L41) | `uploaded_by_user_id` | `Integer` | `Column` · `nullable = false` |
| [stage](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L45) | `stage` | `Stage` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [fileName](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L51) | `file_name` | `String` | `Column` · `nullable = false` · `length = 200` |
| [contentType](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L55) | `content_type` | `String` | `Column` · `nullable = false` · `length = 100` |
| [byteSize](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L59) | `byte_size` | `long` | `Column` · `nullable = false` |
| [digest](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L63) | `digest` | `String` | `Column` · `nullable = false` · `length = 64` |
| [content](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L67) | `content` | `byte[]` | `Lob` · `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L72) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |

## incident_report_history

[IncidentReportHistory](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L16) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@Index(name = "ix_incident_hist_report", columnList = "report_id,created_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L27) | `id` | `Long` | `Id` · `GeneratedValue` |
| [report](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L32) | `report_id` → `incident_reports` | `IncidentReport` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [previousStatus](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L37) | `previous_status` | `IncidentReport.Status` | `Enumerated` · `Column` · `length = 28` |
| [newStatus](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L42) | `new_status` | `IncidentReport.Status` | `Enumerated` · `Column` · `nullable = false` · `length = 28` |
| [note](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L47) | `note` | `String` | `Column` · `length = 2000` |
| [changedByUserId](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L51) | `changed_by_user_id` | `Integer` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L55) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |

## invoice_payment_settings

[InvoicePaymentSetting](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L20) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_invoice_payment_settings_landlord", columnNames = {"landlord_id"})`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [DEFAULT_INSTRUCTION](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L32) | `default_instruction` | `String` | — |
| [DEFAULT_NOTE](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L35) | `default_note` | `String` | — |
| [id](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L39) | `id` | `Long` | `Id` · `GeneratedValue` |
| [landlordId](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L44) | `landlord_id` | `Integer` | `Column` · `nullable = false` |
| [showQr](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L48) | `show_qr` | `boolean` | `Column` · `nullable = false` |
| [showBankInformation](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L52) | `show_bank_information` | `boolean` | `Column` · `nullable = false` |
| [showTransferContent](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L56) | `show_transfer_content` | `boolean` | `Column` · `nullable = false` |
| [paymentInstruction](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L60) | `payment_instruction` | `String` | `Column` · `length = 500` |
| [paymentNote](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L64) | `payment_note` | `String` | `Column` · `length = 500` |
| [allowedPaymentMethods](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L68) | `allowed_payment_methods` | `AllowedPaymentMethods` | `Enumerated` · `Column` · `nullable = false` · `length = 24` |
| [createdAt](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L73) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/InvoicePaymentSetting.java#L77) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## invoice_payment_snapshots

[InvoicePaymentSnapshot](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L28) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_invoice_payment_snapshots_invoice", columnNames = {"invoice_id"})` · `@UniqueConstraint(name = "uk_invoice_payment_snapshots_code", columnNames = {"payment_code"})` · `@Index(name = "ix_ipsnap_landlord", columnList = "landlord_id")` · `@Index(name = "ix_ipsnap_bank_account", columnList = "bank_account_id")` · `@Index(name = "ix_ipsnap_qr_image", columnList = "qr_image_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L44) | `id` | `Long` | `Id` · `GeneratedValue` |
| [invoiceId](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L49) | `invoice_id` | `Long` | `Column` · `nullable = false` · `updatable = false` |
| [landlordId](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L53) | `landlord_id` | `Integer` | `Column` · `nullable = false` · `updatable = false` |
| [bankAccountId](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L57) | `bank_account_id` | `Long` | `Column` · `updatable = false` |
| [setupMethod](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L61) | `setup_method` | `SetupMethod` | `Enumerated` · `Column` · `length = 24` · `updatable = false` |
| [bankBin](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L66) | `bank_bin` | `String` | `Column` · `length = 10` · `updatable = false` |
| [bankCode](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L70) | `bank_code` | `String` | `Column` · `length = 20` · `updatable = false` |
| [bankName](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L74) | `bank_name` | `String` | `Column` · `length = 200` · `updatable = false` |
| [bankShortName](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L78) | `bank_short_name` | `String` | `Column` · `length = 80` · `updatable = false` |
| [bankLogoUrl](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L82) | `bank_logo_url` | `String` | `Column` · `length = 500` · `updatable = false` |
| [accountNumber](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L86) | `account_number` | `String` | `Column` · `length = 32` · `updatable = false` |
| [accountHolder](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L90) | `account_holder` | `String` | `Column` · `length = 150` · `updatable = false` |
| [qrImageId](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L94) | `qr_image_id` | `String` | `Column` · `length = 64` · `updatable = false` |
| [qrImageUrl](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L98) | `qr_image_url` | `String` | `Column` · `length = 500` · `updatable = false` |
| [paymentCode](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L102) | `payment_code` | `String` | `Column` · `nullable = false` · `length = 40` · `updatable = false` |
| [invoiceType](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L106) | `invoice_type` | `String` | `Column` · `length = 32` · `updatable = false` |
| [roomIdentifier](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L110) | `room_identifier` | `String` | `Column` · `length = 64` · `updatable = false` |
| [billingPeriod](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L114) | `billing_period` | `String` | `Column` · `length = 64` · `updatable = false` |
| [transferContent](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L118) | `transfer_content` | `String` | `Column` · `length = 64` · `updatable = false` |
| [currency](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L122) | `currency` | `String` | `Column` · `nullable = false` · `length = 8` · `updatable = false` |
| [originalInvoiceAmount](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L126) | `original_invoice_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` · `updatable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/InvoicePaymentSnapshot.java#L130) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |

## moderation_logs

[ModerationLog](../src/main/java/org/hlrcs/entity/ModerationLog.java#L17) · Cộng đồng và kiểm duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [logId](../src/main/java/org/hlrcs/entity/ModerationLog.java#L27) | `log_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [staff](../src/main/java/org/hlrcs/entity/ModerationLog.java#L33) | `staff_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [targetType](../src/main/java/org/hlrcs/entity/ModerationLog.java#L38) | `target_type` | `String` | `Column` · `nullable = false` |
| [targetId](../src/main/java/org/hlrcs/entity/ModerationLog.java#L42) | `target_id` | `Integer` | `Column` · `nullable = false` |
| [action](../src/main/java/org/hlrcs/entity/ModerationLog.java#L46) | `action` | `String` | `Column` · `nullable = false` |
| [note](../src/main/java/org/hlrcs/entity/ModerationLog.java#L50) | `note` | `String` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/ModerationLog.java#L54) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## pass_item_post_details

[PassItemPostDetail](../src/main/java/org/hlrcs/entity/PassItemPostDetail.java#L13) · Cộng đồng và kiểm duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [postId](../src/main/java/org/hlrcs/entity/PassItemPostDetail.java#L23) | `post_id` | `Integer` | `Id` · `Column` |
| [post](../src/main/java/org/hlrcs/entity/PassItemPostDetail.java#L28) | `post_id` → `posts` | `Post` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [itemDescription](../src/main/java/org/hlrcs/entity/PassItemPostDetail.java#L34) | `item_description` | `String` | `Column` |

## pass_room_post_details

[PassRoomPostDetail](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L15) · Nhà trọ, phòng và tìm kiếm.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [postId](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L25) | `post_id` | `Integer` | `Id` · `Column` |
| [post](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L30) | `post_id` → `posts` | `Post` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [property](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L36) | `property_id` → `properties` | `Property` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [propertyInfo](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L41) | `property_info` | `String` | `Column` |
| [description](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L45) | `description` | `String` | `Column` |
| [passReason](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L49) | `pass_reason` | `String` | `Column` |
| [availableDate](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L53) | `available_date` | `LocalDateTime` | `Column` |
| [contractExpireDate](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L57) | `contract_expire_date` | `LocalDateTime` | `Column` |

## password_reset_challenges

[PasswordResetChallenge](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L17) · Tài khoản và phân quyền.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L22) | `id` | `String` | `Id` · `Column` · `length = 64` |
| [version](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L24) | `version` | `Long` | `Version` |
| [userId](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L27) | `user_id` | `Integer` | — |
| [sessionVersion](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L29) | `session_version` | `long` | — |
| [secretHash](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L31) | `secret_hash` | `String` | `Column` · `length = 100` |
| [providerReference](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L33) | `provider_reference` | `String` | `Column` · `length = 160` |
| [sentAt](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L35) | `sent_at` | `Instant` | `Column` · `nullable = false` |
| [expiresAt](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L37) | `expires_at` | `Instant` | `Column` · `nullable = false` |
| [windowStart](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L39) | `window_start` | `Instant` | `Column` · `nullable = false` |
| [sends](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L41) | `sends` | `int` | — |
| [failedAttempts](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L43) | `failed_attempts` | `int` | — |
| [verified](../src/main/java/org/hlrcs/entity/PasswordResetChallenge.java#L45) | `verified` | `boolean` | — |

## payment_audit_logs

[PaymentAuditLog](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L17) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@Index(name = "ix_payment_audit_landlord", columnList = "landlord_id,created_at")` · `@Index(name = "ix_payment_audit_entity", columnList = "entity_type,entity_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L27) | `id` | `Long` | `Id` · `GeneratedValue` |
| [landlordId](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L32) | `landlord_id` | `Integer` | `Column` · `nullable = false` |
| [actorUserId](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L36) | `actor_user_id` | `Integer` | `Column` · `nullable = false` |
| [action](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L40) | `action` | `String` | `Column` · `nullable = false` · `length = 64` |
| [entityType](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L44) | `entity_type` | `String` | `Column` · `nullable = false` · `length = 48` |
| [entityId](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L48) | `entity_id` | `String` | `Column` · `length = 64` |
| [summary](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L52) | `summary` | `String` | `Column` · `nullable = false` · `length = 500` |
| [createdAt](../src/main/java/org/hlrcs/entity/PaymentAuditLog.java#L56) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |

## payment_qr_assets

[PaymentQrAsset](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L22) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@Index(name = "ix_pqa_landlord", columnList = "landlord_id,created_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L32) | `id` | `String` | `Id` · `Column` · `nullable = false` · `length = 64` |
| [landlordId](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L37) | `landlord_id` | `Integer` | `Column` · `nullable = false` |
| [originalFilename](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L41) | `original_filename` | `String` | `Column` · `length = 255` |
| [contentType](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L45) | `content_type` | `String` | `Column` · `nullable = false` · `length = 64` |
| [sizeBytes](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L49) | `size_bytes` | `long` | `Column` · `nullable = false` |
| [sha256Hex](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L53) | `sha256_hex` | `String` | `Column` · `nullable = false` · `length = 64` |
| [imageBytes](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L57) | `image_bytes` | `byte[]` | `Lob` · `Column` · `fetch = FetchType.LAZY` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/PaymentQrAsset.java#L63) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |

## phone_verifications

[PhoneVerification](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L16) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [userId](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L21) | `user_id` | `Integer` | `Id` |
| [phone](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L23) | `phone` | `String` | `Column` · `length = 16` |
| [providerSid](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L25) | `provider_sid` | `String` | `Column` · `length = 40` |
| [otpHash](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L27) | `otp_hash` | `String` | `Column` · `length = 100` |
| [sentAt](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L29) | `sent_at` | `Instant` | — |
| [expiresAt](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L31) | `expires_at` | `Instant` | — |
| [verifiedAt](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L33) | `verified_at` | `Instant` | — |
| [windowStart](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L35) | `window_start` | `Instant` | — |
| [sends](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L37) | `sends` | `int` | — |
| [attempts](../src/main/java/org/hlrcs/entity/PhoneVerification.java#L39) | `attempts` | `int` | — |

## posts

[Post](../src/main/java/org/hlrcs/entity/Post.java#L22) · Cộng đồng và kiểm duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [postId](../src/main/java/org/hlrcs/entity/Post.java#L32) | `post_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [author](../src/main/java/org/hlrcs/entity/Post.java#L38) | `author_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [postType](../src/main/java/org/hlrcs/entity/Post.java#L43) | `post_type` | `PostType` | `Enumerated` · `Column` · `nullable = false` |
| [title](../src/main/java/org/hlrcs/entity/Post.java#L48) | `title` | `String` | `Column` · `nullable = false` |
| [description](../src/main/java/org/hlrcs/entity/Post.java#L52) | `description` | `String` | `Column` |
| [contentFormat](../src/main/java/org/hlrcs/entity/Post.java#L56) | `content_format` | `String` | `Column` |
| [price](../src/main/java/org/hlrcs/entity/Post.java#L60) | `price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 0` |
| [location](../src/main/java/org/hlrcs/entity/Post.java#L64) | `location` | `String` | `Column` · `length = 255` |
| [contactName](../src/main/java/org/hlrcs/entity/Post.java#L68) | `contact_name` | `String` | `Column` · `length = 100` |
| [contactPhone](../src/main/java/org/hlrcs/entity/Post.java#L72) | `contact_phone` | `String` | `Column` · `length = 20` |
| [facebookUrl](../src/main/java/org/hlrcs/entity/Post.java#L76) | `facebook_url` | `String` | `Column` · `length = 500` |
| [zaloUrl](../src/main/java/org/hlrcs/entity/Post.java#L80) | `zalo_url` | `String` | `Column` · `length = 500` |
| [reviewNote](../src/main/java/org/hlrcs/entity/Post.java#L84) | `review_note` | `String` | `Column` · `length = 2000` |
| [status](../src/main/java/org/hlrcs/entity/Post.java#L88) | `status` | `PostStatus` | `Enumerated` · `Column` · `nullable = false` · `length = 50` |
| [reviewer](../src/main/java/org/hlrcs/entity/Post.java#L94) | `reviewed_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [reviewedAt](../src/main/java/org/hlrcs/entity/Post.java#L99) | `reviewed_at` | `LocalDateTime` | `Column` |
| [submissionRevision](../src/main/java/org/hlrcs/entity/Post.java#L103) | `submission_revision` | `Integer` | — |
| [createdAt](../src/main/java/org/hlrcs/entity/Post.java#L115) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/Post.java#L120) | `updated_at` | `LocalDateTime` | `UpdateTimestamp` · `Column` |

## post_media

[PostMedia](../src/main/java/org/hlrcs/entity/PostMedia.java#L16) · Cộng đồng và kiểm duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [mediaId](../src/main/java/org/hlrcs/entity/PostMedia.java#L26) | `media_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [post](../src/main/java/org/hlrcs/entity/PostMedia.java#L32) | `post_id` → `posts` | `Post` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [mediaType](../src/main/java/org/hlrcs/entity/PostMedia.java#L37) | `media_type` | `MediaType` | `Enumerated` · `Column` · `nullable = false` |
| [mediaUrl](../src/main/java/org/hlrcs/entity/PostMedia.java#L42) | `media_url` | `String` | `Column` · `nullable = false` |
| [fileName](../src/main/java/org/hlrcs/entity/PostMedia.java#L46) | `file_name` | `String` | `Column` · `length = 200` |
| [contentType](../src/main/java/org/hlrcs/entity/PostMedia.java#L50) | `content_type` | `String` | — |
| [fileContent](../src/main/java/org/hlrcs/entity/PostMedia.java#L53) | `file_content` | `byte[]` | `Lob` · `Column` |

## properties

[Property](../src/main/java/org/hlrcs/entity/Property.java#L18) · Nhà trọ, phòng và tìm kiếm.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [propertyId](../src/main/java/org/hlrcs/entity/Property.java#L28) | `property_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [owner](../src/main/java/org/hlrcs/entity/Property.java#L34) | `owner_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [registration](../src/main/java/org/hlrcs/entity/Property.java#L39) | `registration_id` → `property_registrations` | `PropertyRegistration` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [name](../src/main/java/org/hlrcs/entity/Property.java#L44) | `name` | `String` | `Column` · `nullable = false` |
| [address](../src/main/java/org/hlrcs/entity/Property.java#L48) | `address` | `String` | `Column` |
| [contactInfo](../src/main/java/org/hlrcs/entity/Property.java#L52) | `contact_info` | `String` | `Column` |
| [googleMapLink](../src/main/java/org/hlrcs/entity/Property.java#L56) | `google_map_link` | `String` | `Column` |
| [description](../src/main/java/org/hlrcs/entity/Property.java#L60) | `description` | `String` | `Column` |
| [status](../src/main/java/org/hlrcs/entity/Property.java#L64) | `status` | `String` | `Column` |
| [reverificationRequired](../src/main/java/org/hlrcs/entity/Property.java#L68) | `reverification_required` | `boolean` | `Column` · `nullable = false` |
| [reverificationReasonsJson](../src/main/java/org/hlrcs/entity/Property.java#L73) | `reverification_reasons_json` | `String` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/Property.java#L77) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/Property.java#L82) | `updated_at` | `LocalDateTime` | `UpdateTimestamp` · `Column` |

## property_assignment_events

[PropertyAssignmentEvent](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L19) · Nhà trọ, phòng và tìm kiếm. Chỉ mục và ràng buộc `@UniqueConstraint(columnNames = {"registration_id", "assignment_version"})`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [eventId](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L24) | `event_id` | `Long` | `Id` · `GeneratedValue` |
| [registration](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L27) | `registration_id` → `property_registrations` | `PropertyRegistration` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [assignmentVersion](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L30) | `assignment_version` | `long` | `Column` · `nullable = false` |
| [previousStaffId](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L33) | `previous_staff_id` | `Integer` | — |
| [newStaffId](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L35) | `new_staff_id` | `Integer` | — |
| [actor](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L37) | `actor` | `String` | `Column` · `nullable = false` · `length = 100` |
| [action](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L40) | `action` | `String` | `Column` · `nullable = false` · `length = 20` |
| [createdAt](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L43) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `nullable = false` · `updatable = false` |

## property_billing_configs

[PropertyBillingConfig](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L20) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_property_billing_config", columnNames = {"property_id"})`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L34) | `id` | `Long` | `Id` · `GeneratedValue` |
| [propertyId](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L39) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L43) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [bankCode](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L47) | `bank_code` | `String` | `Column` · `length = 20` |
| [bankBin](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L51) | `bank_bin` | `String` | `Column` · `length = 10` |
| [bankName](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L55) | `bank_name` | `String` | `Column` · `length = 120` |
| [accountNumber](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L59) | `account_number` | `String` | `Column` · `length = 50` |
| [accountHolder](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L63) | `account_holder` | `String` | `Column` · `length = 150` |
| [transferPrefix](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L67) | `transfer_prefix` | `String` | `Column` · `length = 16` |
| [requireQrBeforeSend](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L71) | `require_qr_before_send` | `boolean` | `Column` · `nullable = false` |
| [reconciliationMode](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L75) | `reconciliation_mode` | `ReconciliationMode` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [reconciliationProvider](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L80) | `reconciliation_provider` | `String` | `Column` · `length = 40` |
| [reconciliationStatus](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L84) | `reconciliation_status` | `ReconciliationStatus` | `Enumerated` · `Column` · `nullable = false` · `length = 20` |
| [webhookSecretHash](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L89) | `webhook_secret_hash` | `String` | `Column` · `length = 128` |
| [webhookSecretHint](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L93) | `webhook_secret_hint` | `String` | `Column` · `length = 20` |
| [lastWebhookAt](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L97) | `last_webhook_at` | `Instant` | `Column` |
| [lastWebhookError](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L101) | `last_webhook_error` | `String` | `Column` · `length = 400` |
| [updatedAt](../src/main/java/org/hlrcs/entity/PropertyBillingConfig.java#L105) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## property_documents

[PropertyDocument](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L14) · Hợp đồng, thuê phòng và định danh.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [documentId](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L24) | `document_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [registration](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L30) | `registration_id` → `property_registrations` | `PropertyRegistration` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [documentType](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L35) | `document_type` | `String` | `Column` |
| [documentUrl](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L39) | `document_url` | `String` | `Column` |
| [verificationStatus](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L43) | `verification_status` | `String` | `Column` |
| [fileName](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L47) | `file_name` | `String` | `Column` |
| [contentType](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L51) | `content_type` | `String` | `Column` |
| [fileSize](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L55) | `file_size` | `Long` | `Column` |
| [archivedAt](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L59) | `archived_at` | `java.time.LocalDateTime` | `Column` |
| [uploadedAt](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L63) | `uploaded_at` | `java.time.LocalDateTime` | `Column` · `updatable = false` |
| [fileContent](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L74) | `file_content` | `byte[]` | `Lob` · `Column` · `fetch = FetchType.LAZY` |

## property_group_attachments

[PropertyGroupAttachment](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L14) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@Index(name = "ix_pg_attach_message", columnList = "message_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L25) | `id` | `Long` | `Id` · `GeneratedValue` |
| [message](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L30) | `message_id` → `property_group_messages` | `PropertyGroupMessage` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [type](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L35) | `type` | `String` | `Column` · `nullable = false` · `length = 16` |
| [fileName](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L39) | `file_name` | `String` | `Column` · `nullable = false` · `length = 200` |
| [contentType](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L43) | `content_type` | `String` | `Column` · `nullable = false` · `length = 100` |
| [byteSize](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L47) | `byte_size` | `long` | `Column` · `nullable = false` |
| [digest](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L51) | `digest` | `String` | `Column` · `nullable = false` · `length = 64` |
| [content](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L55) | `content` | `byte[]` | `Lob` · `Column` · `nullable = false` |

## property_group_chats

[PropertyGroupChat](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L20) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_property_group_property", columnNames = "property_id")` · `@Index(name = "ix_property_group_owner", columnList = "owner_id,updated_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L32) | `id` | `Long` | `Id` · `GeneratedValue` |
| [propertyId](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L37) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L41) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [title](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L45) | `title` | `String` | `Column` · `nullable = false` · `length = 180` |
| [customTitle](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L49) | `custom_title` | `boolean` | `Column` · `nullable = false` |
| [lastSequence](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L54) | `last_sequence` | `long` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L59) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/PropertyGroupChat.java#L63) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## property_group_invitations

[PropertyGroupInvitation](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L19) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_pg_invite_token", columnNames = "token_hash")` · `@Index(name = "ix_pg_invite_contract", columnList = "contract_id,status")` · `@Index(name = "ix_pg_invite_email", columnList = "email,status")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L38) | `id` | `Long` | `Id` · `GeneratedValue` |
| [propertyId](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L43) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [group](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L47) | `group_id` → `property_group_chats` | `PropertyGroupChat` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [contractId](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L52) | `contract_id` | `Long` | `Column` · `nullable = false` |
| [roomId](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L56) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [roomNumber](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L60) | `room_number` | `String` | `Column` · `length = 40` |
| [email](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L64) | `email` | `String` | `Column` · `nullable = false` · `length = 255` |
| [tokenHash](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L68) | `token_hash` | `String` | `Column` · `nullable = false` · `length = 64` |
| [status](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L72) | `status` | `Status` | `Enumerated` · `Column` · `nullable = false` · `length = 20` |
| [expiresAt](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L78) | `expires_at` | `Instant` | `Column` · `nullable = false` |
| [lastSentAt](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L82) | `last_sent_at` | `Instant` | `Column` |
| [sendCount](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L86) | `send_count` | `int` | `Column` · `nullable = false` |
| [deliveryError](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L91) | `delivery_error` | `String` | `Column` · `length = 500` |
| [acceptedByUserId](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L95) | `accepted_by_user_id` | `Integer` | `Column` |
| [acceptedAt](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L99) | `accepted_at` | `Instant` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L103) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L107) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## property_group_members

[PropertyGroupMember](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L19) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_property_group_member", columnNames = {"group_id", "user_id"})` · `@Index(name = "ix_pg_member_user_status", columnList = "user_id,membership_status")` · `@Index(name = "ix_pg_member_group_status", columnList = "group_id,membership_status")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L42) | `id` | `Long` | `Id` · `GeneratedValue` |
| [group](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L47) | `group_id` → `property_group_chats` | `PropertyGroupChat` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [userId](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L52) | `user_id` | `Integer` | `Column` · `nullable = false` |
| [role](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L56) | `role` | `Role` | `Enumerated` · `Column` · `nullable = false` · `length = 20` |
| [membershipStatus](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L61) | `membership_status` | `MembershipStatus` | `Enumerated` · `Column` · `nullable = false` · `length = 20` |
| [roomId](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L67) | `room_id` | `Integer` | `Column` |
| [roomNumber](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L71) | `room_number` | `String` | `Column` · `length = 40` |
| [contractId](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L75) | `contract_id` | `Long` | `Column` |
| [lastReadSequence](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L79) | `last_read_sequence` | `long` | `Column` · `nullable = false` |
| [joinedAt](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L84) | `joined_at` | `Instant` | `Column` · `nullable = false` |
| [leftAt](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L88) | `left_at` | `Instant` | `Column` |
| [updatedAt](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L92) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## property_group_messages

[PropertyGroupMessage](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L19) · Nhắn tin, sự cố và hỗ trợ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_pg_message_seq", columnNames = {"group_id", "message_seq"})` · `@UniqueConstraint(name = "uk_pg_message_retry", columnNames = {"group_id", "sender_id", "client_message_id"})` · `@Index(name = "ix_pg_message_group_seq", columnList = "group_id,message_seq")` · `@Index(name = "ix_pg_message_pinned", columnList = "group_id,pinned,pinned_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L41) | `id` | `Long` | `Id` · `GeneratedValue` |
| [group](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L46) | `group_id` → `property_group_chats` | `PropertyGroupChat` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [senderId](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L51) | `sender_id` | `Integer` | `Column` |
| [sequenceNumber](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L55) | `message_seq` | `long` | `Column` · `nullable = false` |
| [clientMessageId](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L59) | `client_message_id` | `String` | `Column` · `length = 36` |
| [messageType](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L63) | `message_type` | `MessageType` | `Enumerated` · `Column` · `nullable = false` · `length = 24` |
| [content](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L69) | `content` | `String` | `Column` · `nullable = false` · `length = 2000` |
| [pinned](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L73) | `pinned` | `boolean` | `Column` · `nullable = false` |
| [pinnedById](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L78) | `pinned_by_id` | `Integer` | `Column` |
| [pinnedAt](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L82) | `pinned_at` | `Instant` | `Column` |
| [replyTo](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L86) | `reply_to_id` → `property_group_messages` | `PropertyGroupMessage` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [incidentReportId](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L91) | `incident_report_id` | `Long` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L95) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L99) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## property_payment_settings

[PropertyPaymentSetting](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java#L20) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_property_payment_settings_property", columnNames = {"property_id"})` · `@Index(name = "ix_pps_landlord", columnList = "landlord_id")` · `@Index(name = "ix_pps_bank_account", columnList = "bank_account_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java#L32) | `id` | `Long` | `Id` · `GeneratedValue` |
| [propertyId](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java#L37) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [landlordId](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java#L41) | `landlord_id` | `Integer` | `Column` · `nullable = false` |
| [bankAccountId](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java#L45) | `bank_account_id` | `Long` | `Column` |
| [useDefaultAccount](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java#L49) | `use_default_account` | `boolean` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java#L53) | `created_at` | `Instant` | `Column` · `nullable = false` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/PropertyPaymentSetting.java#L57) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## property_registrations

[PropertyRegistration](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L19) · Nhà trọ, phòng và tìm kiếm. Chỉ mục và ràng buộc `@Index(name = "idx_property_assignment_queue", columnList = "assigned_staff_id,created_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [registrationId](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L29) | `registration_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [user](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L35) | `user_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [name](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L40) | `name` | `String` | `Column` · `nullable = false` |
| [address](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L44) | `address` | `String` | `Column` |
| [contactInfo](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L48) | `contact_info` | `String` | `Column` |
| [googleMapLink](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L52) | `google_map_link` | `String` | `Column` |
| [status](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L56) | `status` | `RegistrationStatus` | `Enumerated` · `Column` · `nullable = false` · `length = 50` |
| [targetPropertyId](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L63) | `target_property_id` | `Integer` | — |
| [baseRegistrationId](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L65) | `base_registration_id` | `Integer` | — |
| [hostOnboarding](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L67) | `host_onboarding` | `boolean` | `Column` · `nullable = false` |
| [reverificationReasonsJson](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L71) | `reverification_reasons_json` | `String` | `Column` |
| [requestedFieldsJson](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L74) | `requested_fields_json` | `String` | `Column` |
| [fieldNotesJson](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L77) | `field_notes_json` | `String` | `Column` |
| [submittedAt](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L80) | `submitted_at` | `LocalDateTime` | `Column` |
| [reviewer](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L84) | `reviewed_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [assignedStaff](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L90) | `assigned_staff_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [assignmentVersion](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L95) | `assignment_version` | `long` | `Column` · `nullable = false` |
| [reasonNote](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L100) | `reason_note` | `String` | `Column` |
| [registrationDetails](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L104) | `registration_details` | `String` | `Column` |
| [reviewedAt](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L108) | `reviewed_at` | `LocalDateTime` | `Column` |
| [officialVerificationReference](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L112) | `official_verification_reference` | `String` | `Column` · `length = 128` |
| [createdAt](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L116) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## property_submission_events

[PropertySubmissionEvent](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L15) · Nhà trọ, phòng và tìm kiếm.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [eventId](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L19) | `event_id` | `Integer` | `Id` · `GeneratedValue` |
| [registration](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L21) | `registration_id` → `property_registrations` | `PropertyRegistration` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [actor](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L23) | `actor_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [action](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L25) | `action` | `String` | `Column` · `nullable = false` |
| [previousDetails](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L27) | `previous_details` | `String` | `Column` |
| [submittedDetails](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L29) | `submitted_details` | `String` | `Column` |
| [previousDocumentIds](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L31) | `previous_document_ids` | `String` | `Column` |
| [previousReviewNote](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L33) | `previous_review_note` | `String` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L35) | `created_at` | `LocalDateTime` | — |

## property_utility_configs

[PropertyUtilityConfig](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L24) · Điện, nước và phí dịch vụ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_property_utility_config_effective", columnNames = {"property_id", "effective_from"})` · `@Index(name = "ix_property_utility_config_prop_from", columnList = "property_id,effective_from")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L93) | `id` | `Long` | `Id` · `GeneratedValue` |
| [propertyId](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L98) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L102) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [electricityUnitPrice](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L106) | `electricity_unit_price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 0` |
| [waterCalculationMethod](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L110) | `water_calculation_method` | `WaterCalculationMethod` | `Enumerated` · `Column` · `length = 20` |
| [waterUnitPrice](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L115) | `water_unit_price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 0` |
| [waterMinimumCubicMeters](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L119) | `water_minimum_cubic_meters` | `BigDecimal` | `Column` · `precision = 9` · `scale = 3` |
| [effectiveFrom](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L123) | `effective_from` | `LocalDate` | `Column` · `nullable = false` |
| [effectiveTo](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L127) | `effective_to` | `LocalDate` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L131) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/PropertyUtilityConfig.java#L136) | `updated_at` | `LocalDateTime` | `UpdateTimestamp` · `Column` |

## realtime_deadlines

[RealtimeDeadline](../src/main/java/org/hlrcs/entity/RealtimeDeadline.java#L15) · Thông báo và realtime. Chỉ mục và ràng buộc `@Index(name = "ix_live_deadline_due", columnList = "dueAt,taskKey")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [taskKey](../src/main/java/org/hlrcs/entity/RealtimeDeadline.java#L19) | `task_key` | `String` | `Id` · `Column` · `length = 100` |
| [ownerId](../src/main/java/org/hlrcs/entity/RealtimeDeadline.java#L21) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [subscriptionId](../src/main/java/org/hlrcs/entity/RealtimeDeadline.java#L23) | `subscription_id` | `Long` | `Column` · `nullable = false` |
| [dueAt](../src/main/java/org/hlrcs/entity/RealtimeDeadline.java#L25) | `due_at` | `Instant` | — |

## realtime_event_log

[RealtimeEventLog](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L19) · Thông báo và realtime. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uq_live_scope_sequence", columnNames = {"scope_key", "scope_sequence"})` · `@Index(name = "ix_live_dispatch_due", columnList = "dispatchAt,id")` · `@Index(name = "ix_live_push_due", columnList = "nextPushAt,id")` · `@Index(name = "ix_live_retention", columnList = "occurredAt")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L26) | `id` | `Long` | `Id` · `GeneratedValue` |
| [scopeKey](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L28) | `scope_key` | `String` | `Column` · `nullable = false` · `length = 80` |
| [scopeSequence](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L30) | `scope_sequence` | `long` | `Column` · `nullable = false` |
| [eventId](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L32) | `event_id` | `String` | `Column` · `nullable = false` · `length = 36` |
| [type](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L34) | `type` | `String` | `Column` · `nullable = false` · `length = 64` |
| [resourceId](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L36) | `resource_id` | `String` | `Column` · `nullable = false` · `length = 64` |
| [occurredAt](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L38) | `occurred_at` | `Instant` | `Column` · `nullable = false` |
| [dispatchAt](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L40) | `dispatch_at` | `Instant` | — |
| [nextPushAt](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L42) | `next_push_at` | `Instant` | — |
| [pushAttempts](../src/main/java/org/hlrcs/entity/RealtimeEventLog.java#L44) | `push_attempts` | `Integer` | — |

## realtime_scopes

[RealtimeScope](../src/main/java/org/hlrcs/entity/RealtimeScope.java#L15) · Thông báo và realtime.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [scopeKey](../src/main/java/org/hlrcs/entity/RealtimeScope.java#L18) | `scope_key` | `String` | `Id` · `Column` · `length = 80` |
| [lastSequence](../src/main/java/org/hlrcs/entity/RealtimeScope.java#L20) | `last_sequence` | `long` | `Column` · `nullable = false` |

## registration_otps

[RegistrationOtp](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L23) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L30) | `id` | `String` | `Id` · `Column` · `length = 64` |
| [version](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L35) | `version` | `Long` | `Version` |
| [secretHash](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L39) | `secret_hash` | `String` | `Column` · `length = 100` |
| [providerReference](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L43) | `provider_reference` | `String` | `Column` · `length = 160` |
| [sentAt](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L47) | `sent_at` | `Instant` | `Column` · `nullable = false` |
| [expiresAt](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L51) | `expires_at` | `Instant` | `Column` · `nullable = false` |
| [failedAttempts](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L55) | `failed_attempts` | `int` | `Column` · `nullable = false` |
| [verified](../src/main/java/org/hlrcs/entity/RegistrationOtp.java#L59) | `verified` | `boolean` | `Column` · `nullable = false` |

## rental_contracts

[RentalContract](../src/main/java/org/hlrcs/entity/RentalContract.java#L20) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@Index(name = "ix_rental_contract_room_owner", columnList = "room_id,owner_id")` · `@Index(name = "ix_contract_activation_due", columnList = "status,startDate,id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RentalContract.java#L24) | `id` | `Long` | `Id` · `GeneratedValue` |
| [roomId](../src/main/java/org/hlrcs/entity/RentalContract.java#L26) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/RentalContract.java#L28) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [status](../src/main/java/org/hlrcs/entity/RentalContract.java#L30) | `status` | `String` | `Column` · `nullable = false` · `length = 20` |
| [sourceType](../src/main/java/org/hlrcs/entity/RentalContract.java#L32) | `source_type` | `ContractSource` | `Enumerated` · `Column` · `length = 30` |
| [externalSignedConfirmed](../src/main/java/org/hlrcs/entity/RentalContract.java#L35) | `external_signed_confirmed` | `Boolean` | `Column` |
| [contractNumber](../src/main/java/org/hlrcs/entity/RentalContract.java#L37) | `contract_number` | `String` | `Column` · `length = 80` |
| [uploadedByUserId](../src/main/java/org/hlrcs/entity/RentalContract.java#L39) | `uploaded_by_user_id` | `Integer` | `Column` |
| [uploadedAt](../src/main/java/org/hlrcs/entity/RentalContract.java#L41) | `uploaded_at` | `LocalDateTime` | `Column` |
| [ocrRawTranscript](../src/main/java/org/hlrcs/entity/RentalContract.java#L43) | `ocr_raw_transcript` | `String` | `Column` |
| [propertyName](../src/main/java/org/hlrcs/entity/RentalContract.java#L45) | `property_name` | `String` | `Column` · `nullable = false` · `length = 150` |
| [propertyAddress](../src/main/java/org/hlrcs/entity/RentalContract.java#L47) | `property_address` | `String` | `Column` · `length = 500` |
| [roomNumber](../src/main/java/org/hlrcs/entity/RentalContract.java#L49) | `room_number` | `String` | `Column` · `nullable = false` · `length = 30` |
| [startDate](../src/main/java/org/hlrcs/entity/RentalContract.java#L51) | `start_date` | `LocalDate` | `Column` · `nullable = false` |
| [endDate](../src/main/java/org/hlrcs/entity/RentalContract.java#L53) | `end_date` | `LocalDate` | `Column` · `nullable = false` |
| [initialElectricityReading](../src/main/java/org/hlrcs/entity/RentalContract.java#L55) | `initial_electricity_reading` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [initialWaterReading](../src/main/java/org/hlrcs/entity/RentalContract.java#L57) | `initial_water_reading` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [detailsJson](../src/main/java/org/hlrcs/entity/RentalContract.java#L59) | `details_json` | `String` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/RentalContract.java#L61) | `created_at` | `LocalDateTime` | `CreationTimestamp` |
| [closedAt](../src/main/java/org/hlrcs/entity/RentalContract.java#L63) | `closed_at` | `LocalDateTime` | — |
| [signingTokenHash](../src/main/java/org/hlrcs/entity/RentalContract.java#L65) | `signing_token_hash` | `String` | `Column` · `length = 64` · `unique = true` |
| [signingLinkExpiresAt](../src/main/java/org/hlrcs/entity/RentalContract.java#L67) | `signing_link_expires_at` | `Instant` | — |
| [signingLinkIssuedAt](../src/main/java/org/hlrcs/entity/RentalContract.java#L69) | `signing_link_issued_at` | `Instant` | — |
| [signingLinkSentAt](../src/main/java/org/hlrcs/entity/RentalContract.java#L71) | `signing_link_sent_at` | `Instant` | — |
| [signingLinkEmail](../src/main/java/org/hlrcs/entity/RentalContract.java#L73) | `signing_link_email` | `String` | `Column` · `length = 255` |
| [ownerSigningOtpJson](../src/main/java/org/hlrcs/entity/RentalContract.java#L76) | `owner_signing_otp_json` | `String` | `Column` · `length = 2000` |
| [tenantSigningOtpJson](../src/main/java/org/hlrcs/entity/RentalContract.java#L78) | `tenant_signing_otp_json` | `String` | `Column` · `length = 2000` |
| [ownerSignatureJson](../src/main/java/org/hlrcs/entity/RentalContract.java#L80) | `owner_signature_json` | `String` | `Column` |
| [tenantSignatureJson](../src/main/java/org/hlrcs/entity/RentalContract.java#L82) | `tenant_signature_json` | `String` | `Column` |
| [sheetLeaseKey](../src/main/java/org/hlrcs/entity/RentalContract.java#L84) | `sheet_lease_key` | `String` | `Column` · `length = 40` · `unique = true` |
| [sheetMetadataJson](../src/main/java/org/hlrcs/entity/RentalContract.java#L86) | `sheet_metadata_json` | `String` | `Column` |

## rental_contract_documents

[RentalContractDocument](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L20) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@Index(name = "ix_rc_doc_contract_order", columnList = "contract_id,page_order")` · `@Index(name = "ix_rc_doc_owner", columnList = "owner_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L33) | `id` | `Long` | `Id` · `GeneratedValue` |
| [contractId](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L38) | `contract_id` | `Long` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L42) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [roomId](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L46) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [pageOrder](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L50) | `page_order` | `int` | `Column` · `nullable = false` |
| [fileName](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L54) | `file_name` | `String` | `Column` · `nullable = false` · `length = 200` |
| [contentType](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L58) | `content_type` | `String` | `Column` · `nullable = false` · `length = 100` |
| [fileSize](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L62) | `file_size` | `long` | `Column` · `nullable = false` |
| [sha256Hash](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L66) | `sha256_hash` | `String` | `Column` · `nullable = false` · `length = 64` |
| [uploadedByUserId](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L70) | `uploaded_by_user_id` | `Integer` | `Column` · `nullable = false` |
| [uploadedAt](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L74) | `uploaded_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |
| [fileContent](../src/main/java/org/hlrcs/entity/RentalContractDocument.java#L79) | `file_content` | `byte[]` | `Lob` · `Column` · `fetch = FetchType.LAZY` · `nullable = false` |

## reports

[Report](../src/main/java/org/hlrcs/entity/Report.java#L20) · Khởi chạy, giao diện chung và kiểm thử. Chỉ mục và ràng buộc `@Index(name = "idx_report_target", columnList = "target_type,target_id")` · `@Index(name = "idx_report_queue", columnList = "target_type,status,created_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [reportId](../src/main/java/org/hlrcs/entity/Report.java#L33) | `report_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [reporter](../src/main/java/org/hlrcs/entity/Report.java#L39) | `reporter_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [targetType](../src/main/java/org/hlrcs/entity/Report.java#L44) | `target_type` | `ReportTargetType` | `Enumerated` · `Column` · `nullable = false` |
| [targetId](../src/main/java/org/hlrcs/entity/Report.java#L49) | `target_id` | `Integer` | `Column` · `nullable = false` |
| [reason](../src/main/java/org/hlrcs/entity/Report.java#L53) | `reason` | `String` | `Column` |
| [reasonCode](../src/main/java/org/hlrcs/entity/Report.java#L57) | `reason_code` | `String` | `Column` · `length = 40` |
| [postTitle](../src/main/java/org/hlrcs/entity/Report.java#L61) | `post_title` | `String` | — |
| [postSnapshot](../src/main/java/org/hlrcs/entity/Report.java#L64) | `post_snapshot` | `String` | `Column` |
| [status](../src/main/java/org/hlrcs/entity/Report.java#L68) | `status` | `ReportStatus` | `Enumerated` · `Column` · `nullable = false` · `length = 50` |
| [handler](../src/main/java/org/hlrcs/entity/Report.java#L74) | `handler_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [resolutionNote](../src/main/java/org/hlrcs/entity/Report.java#L79) | `resolution_note` | `String` | `Column` · `length = 1000` |
| [resolvedAt](../src/main/java/org/hlrcs/entity/Report.java#L83) | `resolved_at` | `LocalDateTime` | — |
| [createdAt](../src/main/java/org/hlrcs/entity/Report.java#L86) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## rooms

[Room](../src/main/java/org/hlrcs/entity/Room.java#L21) · Nhà trọ, phòng và tìm kiếm. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_room_property_number", columnNames = {"property_id", "room_number"})`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [roomId](../src/main/java/org/hlrcs/entity/Room.java#L26) | `room_id` | `Integer` | `Id` · `GeneratedValue` |
| [property](../src/main/java/org/hlrcs/entity/Room.java#L29) | `property_id` → `properties` | `Property` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [roomType](../src/main/java/org/hlrcs/entity/Room.java#L32) | `room_type_id` → `room_types` | `RoomType` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [roomNumber](../src/main/java/org/hlrcs/entity/Room.java#L35) | `room_number` | `String` | `Column` · `nullable = false` · `length = 30` |
| [floor](../src/main/java/org/hlrcs/entity/Room.java#L38) | `floor` | `String` | `Column` · `nullable = false` · `length = 50` |
| [status](../src/main/java/org/hlrcs/entity/Room.java#L41) | `status` | `String` | `Column` · `nullable = false` · `length = 20` |
| [customPrice](../src/main/java/org/hlrcs/entity/Room.java#L44) | `custom_price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [publicVisible](../src/main/java/org/hlrcs/entity/Room.java#L47) | `public_visible` | `boolean` | `Column` · `nullable = false` |
| [confirmedAt](../src/main/java/org/hlrcs/entity/Room.java#L51) | `confirmed_at` | `LocalDateTime` | — |
| [leaseStartDate](../src/main/java/org/hlrcs/entity/Room.java#L53) | `lease_start_date` | `java.time.LocalDate` | — |
| [leaseEndDate](../src/main/java/org/hlrcs/entity/Room.java#L55) | `lease_end_date` | `java.time.LocalDate` | — |
| [createdAt](../src/main/java/org/hlrcs/entity/Room.java#L57) | `created_at` | `LocalDateTime` | `CreationTimestamp` |
| [updatedAt](../src/main/java/org/hlrcs/entity/Room.java#L59) | `updated_at` | `LocalDateTime` | `UpdateTimestamp` |

## room_bills

[RoomBill](../src/main/java/org/hlrcs/entity/RoomBill.java#L21) · Nhà trọ, phòng và tìm kiếm. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_room_bill_period_kind", columnNames = {"tenancy_id", "billing_month", "kind"})` · `@Index(name = "ix_room_bill_property_period", columnList = "owner_id,property_id,billing_month")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomBill.java#L41) | `id` | `Long` | `Id` · `GeneratedValue` |
| [revision](../src/main/java/org/hlrcs/entity/RoomBill.java#L44) | `revision` | `Long` | `Version` |
| [ownerId](../src/main/java/org/hlrcs/entity/RoomBill.java#L47) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [propertyId](../src/main/java/org/hlrcs/entity/RoomBill.java#L50) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [roomId](../src/main/java/org/hlrcs/entity/RoomBill.java#L53) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [tenancyId](../src/main/java/org/hlrcs/entity/RoomBill.java#L56) | `tenancy_id` | `Long` | `Column` · `nullable = false` |
| [contractId](../src/main/java/org/hlrcs/entity/RoomBill.java#L59) | `contract_id` | `Long` | `Column` |
| [tenantUserId](../src/main/java/org/hlrcs/entity/RoomBill.java#L62) | `tenant_user_id` | `Integer` | `Column` |
| [roomNumber](../src/main/java/org/hlrcs/entity/RoomBill.java#L65) | `room_number` | `String` | `Column` · `nullable = false` · `length = 30` |
| [tenantName](../src/main/java/org/hlrcs/entity/RoomBill.java#L68) | `tenant_name` | `String` | `Column` · `nullable = false` · `length = 150` |
| [billingMonth](../src/main/java/org/hlrcs/entity/RoomBill.java#L71) | `billing_month` | `LocalDate` | `Column` · `nullable = false` |
| [kind](../src/main/java/org/hlrcs/entity/RoomBill.java#L74) | `kind` | `Kind` | `Enumerated` · `Column` · `nullable = false` · `length = 12` |
| [invoiceType](../src/main/java/org/hlrcs/entity/RoomBill.java#L78) | `invoice_type` | `InvoiceType` | `Enumerated` · `Column` · `length = 24` |
| [dueDate](../src/main/java/org/hlrcs/entity/RoomBill.java#L82) | `due_date` | `LocalDate` | `Column` · `nullable = false` |
| [rentFrom](../src/main/java/org/hlrcs/entity/RoomBill.java#L85) | `rent_from` | `LocalDate` | — |
| [rentThrough](../src/main/java/org/hlrcs/entity/RoomBill.java#L87) | `rent_through` | `LocalDate` | — |
| [rentAmount](../src/main/java/org/hlrcs/entity/RoomBill.java#L89) | `rent_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [utilityReadingId](../src/main/java/org/hlrcs/entity/RoomBill.java#L92) | `utility_reading_id` | `Long` | `Column` · `unique = true` |
| [utilityRevision](../src/main/java/org/hlrcs/entity/RoomBill.java#L95) | `utility_revision` | `Long` | — |
| [includesElectricity](../src/main/java/org/hlrcs/entity/RoomBill.java#L97) | `includes_electricity` | `Boolean` | `Column` |
| [includesWater](../src/main/java/org/hlrcs/entity/RoomBill.java#L100) | `includes_water` | `Boolean` | `Column` |
| [electricityReadingId](../src/main/java/org/hlrcs/entity/RoomBill.java#L103) | `electricity_reading_id` | `Long` | `Column` |
| [waterReadingId](../src/main/java/org/hlrcs/entity/RoomBill.java#L106) | `water_reading_id` | `Long` | `Column` |
| [electricityAmount](../src/main/java/org/hlrcs/entity/RoomBill.java#L109) | `electricity_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [waterAmount](../src/main/java/org/hlrcs/entity/RoomBill.java#L112) | `water_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [chargesJson](../src/main/java/org/hlrcs/entity/RoomBill.java#L133) | `charges_json` | `String` | `Column` · `nullable = false` |
| [totalAmount](../src/main/java/org/hlrcs/entity/RoomBill.java#L136) | `total_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [paidAmount](../src/main/java/org/hlrcs/entity/RoomBill.java#L139) | `paid_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [overpaidAmount](../src/main/java/org/hlrcs/entity/RoomBill.java#L142) | `overpaid_amount` | `BigDecimal` | `Column` · `precision = 20` · `scale = 0` |
| [paymentCode](../src/main/java/org/hlrcs/entity/RoomBill.java#L145) | `payment_code` | `String` | `Column` · `length = 40` · `unique = true` |
| [issuedAt](../src/main/java/org/hlrcs/entity/RoomBill.java#L148) | `issued_at` | `Instant` | — |
| [dispatchStatus](../src/main/java/org/hlrcs/entity/RoomBill.java#L150) | `dispatch_status` | `DispatchStatus` | `Enumerated` · `Column` · `length = 16` |
| [lastSentAt](../src/main/java/org/hlrcs/entity/RoomBill.java#L154) | `last_sent_at` | `Instant` | `Column` |
| [viewedAt](../src/main/java/org/hlrcs/entity/RoomBill.java#L157) | `viewed_at` | `Instant` | `Column` |
| [sendCount](../src/main/java/org/hlrcs/entity/RoomBill.java#L160) | `send_count` | `Integer` | `Column` |
| [utilitySnapshotJson](../src/main/java/org/hlrcs/entity/RoomBill.java#L163) | `utility_snapshot_json` | `String` | `Column` |
| [cancelledAt](../src/main/java/org/hlrcs/entity/RoomBill.java#L167) | `cancelled_at` | `Instant` | `Column` |
| [emailStatus](../src/main/java/org/hlrcs/entity/RoomBill.java#L171) | `email_status` | `EmailStatus` | `Enumerated` · `Column` · `length = 16` |
| [emailRecipient](../src/main/java/org/hlrcs/entity/RoomBill.java#L176) | `email_recipient` | `String` | `Column` · `length = 255` |
| [emailSentAt](../src/main/java/org/hlrcs/entity/RoomBill.java#L180) | `email_sent_at` | `Instant` | `Column` |
| [emailSendCount](../src/main/java/org/hlrcs/entity/RoomBill.java#L184) | `email_send_count` | `Integer` | `Column` |
| [emailLastError](../src/main/java/org/hlrcs/entity/RoomBill.java#L188) | `email_last_error` | `String` | `Column` · `length = 500` |

## room_bill_items

[RoomBillItem](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L23) · Nhà trọ, phòng và tìm kiếm. Chỉ mục và ràng buộc `@Index(name = "ix_room_bill_items_bill", columnList = "bill_id")` · `@Index(name = "ix_room_bill_items_source", columnList = "source_type,source_key")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L45) | `id` | `Long` | `Id` · `GeneratedValue` |
| [billId](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L50) | `bill_id` | `Long` | `Column` · `nullable = false` |
| [itemType](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L54) | `item_type` | `ItemType` | `Enumerated` · `Column` · `nullable = false` · `length = 24` |
| [label](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L59) | `label` | `String` | `Column` · `nullable = false` · `length = 160` |
| [billingMethod](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L63) | `billing_method` | `String` | `Column` · `length = 32` |
| [cycleMonths](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L67) | `cycle_months` | `Integer` | `Column` |
| [periodFrom](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L71) | `period_from` | `LocalDate` | `Column` |
| [periodThrough](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L75) | `period_through` | `LocalDate` | `Column` |
| [quantity](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L79) | `quantity` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [unitPrice](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L83) | `unit_price` | `BigDecimal` | `Column` · `precision = 20` · `scale = 0` |
| [amount](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L87) | `amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [sourceType](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L91) | `source_type` | `String` | `Column` · `length = 32` |
| [sourceKey](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L95) | `source_key` | `String` | `Column` · `length = 160` |
| [metadataJson](../src/main/java/org/hlrcs/entity/RoomBillItem.java#L99) | `metadata_json` | `String` | `Column` |

## room_bill_notification_logs

[RoomBillNotificationLog](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L20) · Thông báo và realtime. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_bill_notif_idempotency", columnNames = {"bill_id", "channel", "request_key"})` · `@Index(name = "ix_bill_notif_bill", columnList = "bill_id,sent_at")` · `@Index(name = "ix_bill_notif_owner", columnList = "owner_id,bill_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L40) | `id` | `Long` | `Id` · `GeneratedValue` |
| [billId](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L45) | `bill_id` | `Long` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L49) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [recipientUserId](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L53) | `recipient_user_id` | `Integer` | `Column` |
| [recipientName](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L57) | `recipient_name` | `String` | `Column` · `length = 150` |
| [recipientContact](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L61) | `recipient_contact` | `String` | `Column` · `length = 255` |
| [channel](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L65) | `channel` | `Channel` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [deliveryStatus](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L70) | `delivery_status` | `DeliveryStatus` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [requestKey](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L75) | `request_key` | `String` | `Column` · `nullable = false` · `length = 64` |
| [errorReason](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L79) | `error_reason` | `String` | `Column` · `length = 500` |
| [sentAt](../src/main/java/org/hlrcs/entity/RoomBillNotificationLog.java#L83) | `sent_at` | `Instant` | `Column` · `nullable = false` |

## room_bill_payments

[RoomBillPayment](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L21) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_room_bill_payment_request", columnNames = {"bill_id", "request_key"})`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L35) | `id` | `Long` | `Id` · `GeneratedValue` |
| [billId](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L38) | `bill_id` | `Long` | `Column` · `nullable = false` |
| [paymentSubmissionId](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L41) | `payment_submission_id` | `Long` | `Column` |
| [requestKey](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L44) | `request_key` | `String` | `Column` · `nullable = false` · `length = 36` |
| [amount](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L47) | `amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [paidOn](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L50) | `paid_on` | `LocalDate` | `Column` · `nullable = false` |
| [method](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L53) | `method` | `Method` | `Enumerated` · `Column` · `nullable = false` · `length = 12` |
| [paymentSource](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L57) | `payment_source` | `Source` | `Enumerated` · `Column` · `length = 24` |
| [confirmedBy](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L61) | `confirmed_by` | `Integer` | `Column` |
| [confirmedAt](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L64) | `confirmed_at` | `Instant` | `Column` |
| [note](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L67) | `note` | `String` | `Column` · `length = 400` |
| [recordedAt](../src/main/java/org/hlrcs/entity/RoomBillPayment.java#L70) | `recorded_at` | `Instant` | `Column` · `nullable = false` |

## room_bill_payment_proofs

[RoomBillPaymentProof](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L26) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_bill_proof_idempotency", columnNames = {"bill_id", "idempotency_key"})` · `@Index(name = "ix_bill_proof_bill", columnList = "bill_id,created_at")` · `@Index(name = "ix_bill_proof_tenant", columnList = "tenant_user_id,bill_id")` · `@Index(name = "ix_bill_proof_status_created", columnList = "status,created_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L44) | `id` | `Long` | `Id` · `GeneratedValue` |
| [billId](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L49) | `bill_id` | `Long` | `Column` · `nullable = false` |
| [tenantUserId](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L53) | `tenant_user_id` | `Integer` | `Column` · `nullable = false` |
| [amount](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L57) | `amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [paidOn](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L61) | `paid_on` | `LocalDate` | `Column` · `nullable = false` |
| [reportedPaymentAt](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L65) | `reported_payment_at` | `Instant` | `Column` |
| [note](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L69) | `note` | `String` | `Column` · `length = 400` |
| [proofImageData](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L73) | `proof_image_data` | `String` | `Column` |
| [status](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L77) | `status` | `Status` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [reviewedBy](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L82) | `reviewed_by` | `Integer` | `Column` |
| [reviewNote](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L86) | `review_note` | `String` | `Column` · `length = 400` |
| [reviewedAt](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L90) | `reviewed_at` | `Instant` | `Column` |
| [confirmedAmount](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L94) | `confirmed_amount` | `BigDecimal` | `Column` · `precision = 20` · `scale = 0` |
| [paymentTransactionId](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L98) | `payment_transaction_id` | `Long` | `Column` |
| [idempotencyKey](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L102) | `idempotency_key` | `String` | `Column` · `length = 64` |
| [createdAt](../src/main/java/org/hlrcs/entity/RoomBillPaymentProof.java#L106) | `created_at` | `Instant` | `Column` · `nullable = false` |

## room_occupants

[RoomOccupant](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L15) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@Index(name = "ix_occupant_tenancy", columnList = "tenancy_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L21) | `id` | `Long` | `Id` · `GeneratedValue` |
| [tenancy](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L24) | `tenancy_id` → `room_tenancies` | `RoomTenancy` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [name](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L28) | `name` | `String` | `Column` · `nullable = false` · `length = 150` |
| [phone](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L31) | `phone` | `String` | `Column` · `length = 30` |
| [joinedOn](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L34) | `joined_on` | `LocalDate` | `Column` · `nullable = false` |
| [leftOn](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L37) | `left_on` | `LocalDate` | — |
| [primaryTenant](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L39) | `primary_tenant` | `boolean` | `Column` · `nullable = false` |

## room_sheet_connections

[RoomSheetConnection](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L17) · Nhà trọ, phòng và tìm kiếm. Chỉ mục và ràng buộc `@Index(name = "ix_room_sheet_next_sync", columnList = "next_sync_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [propertyId](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L23) | `property_id` | `Integer` | `Id` |
| [spreadsheetId](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L26) | `spreadsheet_id` | `String` | `Column` · `nullable = false` · `length = 128` |
| [proofTab](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L29) | `proof_tab` | `String` | `Column` · `nullable = false` · `length = 48` |
| [sourceKey](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L32) | `source_key` | `String` | `Column` · `unique = true` · `length = 142` |
| [mappingJson](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L35) | `mapping_json` | `String` | `Column` |
| [baselineJson](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L38) | `baseline_json` | `String` | `Column` |
| [summaryJson](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L41) | `summary_json` | `String` | `Column` |
| [lastSyncAt](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L44) | `last_sync_at` | `Instant` | — |
| [nextSyncAt](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L46) | `next_sync_at` | `Instant` | — |
| [error](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L48) | `error` | `String` | `Column` · `length = 320` |
| [channelId](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L51) | `channel_id` | `String` | `Column` · `unique = true` · `length = 40` |
| [channelToken](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L54) | `channel_token` | `String` | `Column` · `length = 64` |
| [resourceId](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L57) | `resource_id` | `String` | `Column` · `length = 255` |
| [channelExpiresAt](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L60) | `channel_expires_at` | `Instant` | — |
| [nextWatchAt](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L62) | `next_watch_at` | `Instant` | — |
| [lastMessageNumber](../src/main/java/org/hlrcs/entity/RoomSheetConnection.java#L64) | `last_message_number` | `java.math.BigInteger` | `Column` · `precision = 30` · `scale = 0` |

## room_tenancies

[RoomTenancy](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L22) · Hợp đồng, thuê phòng và định danh. Chỉ mục và ràng buộc `@Index(name = "ix_tenancy_room_owner", columnList = "room_id,owner_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L28) | `id` | `Long` | `Id` · `GeneratedValue` |
| [roomId](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L31) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L34) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [activeRoomId](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L37) | `active_room_id` | `Integer` | `Column` · `unique = true` |
| [contractId](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L40) | `contract_id` | `Long` | `Column` · `unique = true` |
| [startDate](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L43) | `start_date` | `LocalDate` | `Column` · `nullable = false` |
| [endDate](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L46) | `end_date` | `LocalDate` | `Column` · `nullable = false` |
| [closedDate](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L49) | `closed_date` | `LocalDate` | — |
| [monthlyRent](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L51) | `monthly_rent` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [deposit](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L54) | `deposit` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [initialElectricityReading](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L57) | `initial_electricity_reading` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [finalElectricityReading](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L60) | `final_electricity_reading` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [initialWaterReading](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L63) | `initial_water_reading` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [finalWaterReading](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L66) | `final_water_reading` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [rentCycleMonths](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L69) | `rent_cycle_months` | `Integer` | — |
| [rentDueDay](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L71) | `rent_due_day` | `Integer` | — |
| [firstRentDueDate](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L73) | `first_rent_due_date` | `LocalDate` | — |
| [rentCycleEffectiveFrom](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L75) | `rent_cycle_effective_from` | `LocalDate` | `Column` |
| [billingEmail](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L78) | `billing_email` | `String` | `Column` · `length = 255` |
| [createdAt](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L81) | `created_at` | `LocalDateTime` | `CreationTimestamp` |
| [occupants](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L84) | Tập liên kết | `List<RoomOccupant>` | `OneToMany` · `mappedBy = "tenancy"` |

## room_types

[RoomType](../src/main/java/org/hlrcs/entity/RoomType.java#L19) · Nhà trọ, phòng và tìm kiếm.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [roomTypeId](../src/main/java/org/hlrcs/entity/RoomType.java#L29) | `room_type_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [property](../src/main/java/org/hlrcs/entity/RoomType.java#L35) | `property_id` → `properties` | `Property` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [roomType](../src/main/java/org/hlrcs/entity/RoomType.java#L40) | `room_type` | `String` | `Column` · `nullable = false` |
| [price](../src/main/java/org/hlrcs/entity/RoomType.java#L44) | `price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [areaSqm](../src/main/java/org/hlrcs/entity/RoomType.java#L48) | `area_sqm` | `Float` | `Column` |
| [servicePrice](../src/main/java/org/hlrcs/entity/RoomType.java#L52) | `service_price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [description](../src/main/java/org/hlrcs/entity/RoomType.java#L56) | `description` | `String` | `Column` |
| [capacity](../src/main/java/org/hlrcs/entity/RoomType.java#L60) | `capacity` | `Integer` | — |
| [availabilityConfirmedAt](../src/main/java/org/hlrcs/entity/RoomType.java#L64) | `availability_confirmed_at` | `java.time.Instant` | — |
| [availabilityConfirmedBy](../src/main/java/org/hlrcs/entity/RoomType.java#L67) | `availability_confirmed_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [deposit](../src/main/java/org/hlrcs/entity/RoomType.java#L72) | `deposit` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [imageUrl](../src/main/java/org/hlrcs/entity/RoomType.java#L76) | `image_url` | `String` | `Column` · `length = 1000` |
| [amenitiesJson](../src/main/java/org/hlrcs/entity/RoomType.java#L80) | `amenities_json` | `String` | `Column` |
| [electricityPrice](../src/main/java/org/hlrcs/entity/RoomType.java#L84) | `electricity_price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [waterPrice](../src/main/java/org/hlrcs/entity/RoomType.java#L88) | `water_price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [waterCalculationMethod](../src/main/java/org/hlrcs/entity/RoomType.java#L92) | `water_calculation_method` | `PropertyUtilityConfig.WaterCalculationMethod` | `Enumerated` · `Column` · `length = 20` |
| [internetPrice](../src/main/java/org/hlrcs/entity/RoomType.java#L98) | `internet_price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [createdAt](../src/main/java/org/hlrcs/entity/RoomType.java#L102) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/RoomType.java#L107) | `updated_at` | `LocalDateTime` | `UpdateTimestamp` · `Column` |

## room_type_amenities

[RoomTypeAmenity](../src/main/java/org/hlrcs/entity/RoomTypeAmenity.java#L14) · Nhà trọ, phòng và tìm kiếm.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomTypeAmenity.java#L24) | `id` | `RoomTypeAmenityId` | `EmbeddedId` |
| [roomType](../src/main/java/org/hlrcs/entity/RoomTypeAmenity.java#L28) | `room_type_id` → `room_types` | `RoomType` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [amenity](../src/main/java/org/hlrcs/entity/RoomTypeAmenity.java#L34) | `amenity_id` → `amenities` | `Amenity` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |

## room_type_images

[RoomTypeImage](../src/main/java/org/hlrcs/entity/RoomTypeImage.java#L14) · Nhà trọ, phòng và tìm kiếm.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [imageId](../src/main/java/org/hlrcs/entity/RoomTypeImage.java#L24) | `image_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [roomType](../src/main/java/org/hlrcs/entity/RoomTypeImage.java#L30) | `room_type_id` → `room_types` | `RoomType` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [imageUrl](../src/main/java/org/hlrcs/entity/RoomTypeImage.java#L35) | `image_url` | `String` | `Column` · `nullable = false` |
| [fileName](../src/main/java/org/hlrcs/entity/RoomTypeImage.java#L39) | `file_name` | `String` | `Column` · `length = 200` |
| [contentType](../src/main/java/org/hlrcs/entity/RoomTypeImage.java#L43) | `content_type` | `String` | — |
| [fileContent](../src/main/java/org/hlrcs/entity/RoomTypeImage.java#L46) | `file_content` | `byte[]` | `Lob` · `Column` |

## room_type_videos

[RoomTypeVideo](../src/main/java/org/hlrcs/entity/RoomTypeVideo.java#L14) · Nhà trọ, phòng và tìm kiếm.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [videoId](../src/main/java/org/hlrcs/entity/RoomTypeVideo.java#L24) | `video_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [roomType](../src/main/java/org/hlrcs/entity/RoomTypeVideo.java#L30) | `room_type_id` → `room_types` | `RoomType` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [videoUrl](../src/main/java/org/hlrcs/entity/RoomTypeVideo.java#L35) | `video_url` | `String` | `Column` · `nullable = false` |

## room_utility_meter_baselines

[RoomUtilityMeterBaseline](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L20) · Điện, nước và phí dịch vụ. Chỉ mục và ràng buộc `@Index(name = "ix_meter_baseline_room_type_date", columnList = "room_id,utility_type,effective_date")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L51) | `id` | `Long` | `Id` · `GeneratedValue` |
| [propertyId](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L56) | `property_id` | `Integer` | `Column` · `nullable = false` |
| [roomId](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L60) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L64) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [tenancyId](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L68) | `tenancy_id` | `Long` | `Column` |
| [contractId](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L72) | `contract_id` | `Long` | `Column` |
| [utilityType](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L76) | `utility_type` | `UtilityType` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [kind](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L81) | `kind` | `Kind` | `Enumerated` · `Column` · `nullable = false` · `length = 16` |
| [effectiveDate](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L86) | `effective_date` | `LocalDate` | `Column` · `nullable = false` |
| [oldMeterFinalReading](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L90) | `old_meter_final_reading` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [newMeterStartReading](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L94) | `new_meter_start_reading` | `BigDecimal` | `Column` · `nullable = false` · `precision = 12` · `scale = 3` |
| [reason](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L98) | `reason` | `String` | `Column` · `length = 300` |
| [recordedAt](../src/main/java/org/hlrcs/entity/RoomUtilityMeterBaseline.java#L102) | `recorded_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## room_utility_readings

[RoomUtilityReading](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L24) · Điện, nước và phí dịch vụ. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_room_utility_tenancy_month", columnNames = {"tenancy_id", "billing_month"})` · `@Index(name = "ix_room_utility_room_month", columnList = "room_id,billing_month")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L39) | `id` | `Long` | `Id` · `GeneratedValue` |
| [revision](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L42) | `revision` | `Long` | `Version` |
| [tenancyId](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L45) | `tenancy_id` | `Long` | `Column` · `nullable = false` |
| [roomId](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L48) | `room_id` | `Integer` | `Column` · `nullable = false` |
| [ownerId](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L51) | `owner_id` | `Integer` | `Column` · `nullable = false` |
| [billingMonth](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L54) | `billing_month` | `LocalDate` | `Column` · `nullable = false` |
| [periodStart](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L57) | `period_start` | `LocalDate` | `Column` · `nullable = false` |
| [readOn](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L60) | `read_on` | `LocalDate` | `Column` · `nullable = false` |
| [electricityStart](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L63) | `electricity_start` | `BigDecimal` | `Column` · `nullable = false` · `precision = 12` · `scale = 3` |
| [electricityEnd](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L66) | `electricity_end` | `BigDecimal` | `Column` · `nullable = false` · `precision = 12` · `scale = 3` |
| [electricityRate](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L69) | `electricity_rate` | `BigDecimal` | `Column` · `nullable = false` · `precision = 9` · `scale = 0` |
| [electricityAmount](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L72) | `electricity_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [electricityStatus](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L75) | `electricity_status` | `ReadingStatus` | `Enumerated` · `Column` · `length = 16` |
| [electricityReadOn](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L79) | `electricity_read_on` | `LocalDate` | `Column` |
| [electricityConsumption](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L82) | `electricity_consumption` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [electricityFinalizedAt](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L85) | `electricity_finalized_at` | `Instant` | `Column` |
| [waterMode](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L88) | `water_mode` | `WaterMode` | `Enumerated` · `Column` · `nullable = false` · `length = 14` |
| [waterStart](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L92) | `water_start` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [waterEnd](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L95) | `water_end` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [waterRate](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L98) | `water_rate` | `BigDecimal` | `Column` · `nullable = false` · `precision = 9` · `scale = 0` |
| [occupantCount](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L101) | `occupant_count` | `Integer` | — |
| [waterAmount](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L103) | `water_amount` | `BigDecimal` | `Column` · `nullable = false` · `precision = 20` · `scale = 0` |
| [waterStatus](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L106) | `water_status` | `ReadingStatus` | `Enumerated` · `Column` · `length = 16` |
| [waterReadOn](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L110) | `water_read_on` | `LocalDate` | `Column` |
| [waterConsumption](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L113) | `water_consumption` | `BigDecimal` | `Column` · `precision = 12` · `scale = 3` |
| [waterFinalizedAt](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L116) | `water_finalized_at` | `Instant` | `Column` |
| [updatedAt](../src/main/java/org/hlrcs/entity/RoomUtilityReading.java#L119) | `updated_at` | `LocalDateTime` | `UpdateTimestamp` |

## roommate_post_details

[RoommatePostDetail](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L15) · Nhà trọ, phòng và tìm kiếm.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [postId](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L25) | `post_id` | `Integer` | `Id` · `Column` |
| [post](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L30) | `post_id` → `posts` | `Post` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [roommateType](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L36) | `roommate_type` | `RoommateType` | `Enumerated` · `Column` |
| [requirements](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L41) | `requirements` | `String` | `Column` |
| [location](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L45) | `location` | `String` | `Column` |
| [property](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L49) | `property_id` → `properties` | `Property` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [propertyDescription](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L54) | `property_description` | `String` | `Column` |

## sepay_connections

[SepayConnection](../src/main/java/org/hlrcs/entity/SepayConnection.java#L13) · Thanh toán, hóa đơn và đặt cọc. Chỉ mục và ràng buộc `@Index(name = "ix_sepay_reconcile_due", columnList = "nextPollAt,ownerId")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [ownerId](../src/main/java/org/hlrcs/entity/SepayConnection.java#L16) | `owner_id` | `Integer` | `Id` |
| [personalTokenCipher](../src/main/java/org/hlrcs/entity/SepayConnection.java#L18) | `personal_token_cipher` | `String` | `Column` · `length = 4000` |
| [personalAccountId](../src/main/java/org/hlrcs/entity/SepayConnection.java#L20) | `personal_account_id` | `String` | `Column` · `length = 36` |
| [bankBin](../src/main/java/org/hlrcs/entity/SepayConnection.java#L22) | `bank_bin` | `String` | `Column` · `length = 10` |
| [accountHolder](../src/main/java/org/hlrcs/entity/SepayConnection.java#L24) | `account_holder` | `String` | `Column` · `length = 150` |
| [bankCode](../src/main/java/org/hlrcs/entity/SepayConnection.java#L26) | `bank_code` | `String` | — |
| [bankName](../src/main/java/org/hlrcs/entity/SepayConnection.java#L28) | `bank_name` | `String` | — |
| [accountNumber](../src/main/java/org/hlrcs/entity/SepayConnection.java#L30) | `account_number` | `String` | — |
| [webhookKeyCipher](../src/main/java/org/hlrcs/entity/SepayConnection.java#L32) | `webhook_key_cipher` | `String` | `Column` · `length = 500` |
| [lastWebhookAt](../src/main/java/org/hlrcs/entity/SepayConnection.java#L34) | `last_webhook_at` | `Instant` | — |
| [pollFrom](../src/main/java/org/hlrcs/entity/SepayConnection.java#L36) | `poll_from` | `Instant` | — |
| [transactionCursor](../src/main/java/org/hlrcs/entity/SepayConnection.java#L38) | `transaction_cursor` | `String` | `Column` · `length = 36` |
| [lastSyncedAt](../src/main/java/org/hlrcs/entity/SepayConnection.java#L40) | `last_synced_at` | `Instant` | — |
| [syncError](../src/main/java/org/hlrcs/entity/SepayConnection.java#L42) | `sync_error` | `String` | `Column` · `length = 500` |
| [nextPollAt](../src/main/java/org/hlrcs/entity/SepayConnection.java#L44) | `next_poll_at` | `Instant` | — |

## services

[Service](../src/main/java/org/hlrcs/entity/Service.java#L18) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [serviceId](../src/main/java/org/hlrcs/entity/Service.java#L28) | `service_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [provider](../src/main/java/org/hlrcs/entity/Service.java#L34) | `provider_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [category](../src/main/java/org/hlrcs/entity/Service.java#L39) | `category_id` → `service_categories` | `ServiceCategory` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [registration](../src/main/java/org/hlrcs/entity/Service.java#L44) | `registration_id` → `service_registrations` | `ServiceRegistration` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [serviceName](../src/main/java/org/hlrcs/entity/Service.java#L49) | `service_name` | `String` | `Column` · `nullable = false` |
| [contactInfo](../src/main/java/org/hlrcs/entity/Service.java#L53) | `contact_info` | `String` | `Column` |
| [contactEmail](../src/main/java/org/hlrcs/entity/Service.java#L57) | `contact_email` | `String` | `Column` |
| [pricingType](../src/main/java/org/hlrcs/entity/Service.java#L61) | `pricing_type` | `String` | `Column` · `length = 20` |
| [serviceArea](../src/main/java/org/hlrcs/entity/Service.java#L65) | `service_area` | `String` | `Column` · `length = 500` |
| [customServiceAreas](../src/main/java/org/hlrcs/entity/Service.java#L69) | `custom_service_areas` | `String` | `Column` · `length = 600` |
| [price](../src/main/java/org/hlrcs/entity/Service.java#L73) | `price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [priceUnit](../src/main/java/org/hlrcs/entity/Service.java#L77) | `price_unit` | `String` | `Column` · `length = 20` |
| [description](../src/main/java/org/hlrcs/entity/Service.java#L81) | `description` | `String` | `Column` |
| [status](../src/main/java/org/hlrcs/entity/Service.java#L85) | `status` | `String` | `Column` |
| [moderationHidden](../src/main/java/org/hlrcs/entity/Service.java#L89) | `moderation_hidden` | `boolean` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/Service.java#L94) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |
| [revision](../src/main/java/org/hlrcs/entity/Service.java#L99) | `revision` | `int` | `Column` · `nullable = false` |

## service_categories

[ServiceCategory](../src/main/java/org/hlrcs/entity/ServiceCategory.java#L14) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [categoryId](../src/main/java/org/hlrcs/entity/ServiceCategory.java#L24) | `category_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [name](../src/main/java/org/hlrcs/entity/ServiceCategory.java#L30) | `name` | `String` | `Column` · `nullable = false` |
| [description](../src/main/java/org/hlrcs/entity/ServiceCategory.java#L34) | `description` | `String` | `Column` |

## service_complaints

[ServiceComplaint](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L16) · Dịch vụ và xét duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [complaintId](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L20) | `complaint_id` | `Integer` | `Id` · `GeneratedValue` |
| [service](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L23) | `service_id` → `services` | `Service` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [reporter](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L26) | `reporter_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [content](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L29) | `content` | `String` | `Column` · `nullable = false` · `length = 3000` |
| [status](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L31) | `status` | `String` | `Column` · `nullable = false` · `length = 30` |
| [outcome](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L33) | `outcome` | `String` | `Column` · `length = 20` |
| [responseRequested](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L35) | `response_requested` | `Boolean` | — |
| [createdAt](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L54) | `created_at` | `Instant` | `Column` · `nullable = false` |
| [revision](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L56) | `revision` | `int` | `Column` · `nullable = false` |
| [images](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L58) | `images` | `List<ServiceImage>` | `JoinColumn` |

## service_complaint_events

[ServiceComplaintEvent](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L16) · Dịch vụ và xét duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [eventId](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L20) | `event_id` | `Integer` | `Id` · `GeneratedValue` |
| [complaint](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L23) | `complaint_id` → `service_complaints` | `ServiceComplaint` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [actor](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L26) | `actor_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [action](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L29) | `action` | `String` | `Column` · `nullable = false` · `length = 30` |
| [content](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L31) | `content` | `String` | `Column` · `nullable = false` · `length = 3000` |
| [createdAt](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L33) | `created_at` | `Instant` | `Column` · `nullable = false` |
| [images](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L35) | `images` | `List<ServiceImage>` | `JoinColumn` |

## service_documents

[ServiceDocument](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L14) · Hợp đồng, thuê phòng và định danh.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [documentId](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L24) | `document_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [registration](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L30) | `registration_id` → `service_registrations` | `ServiceRegistration` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [documentName](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L35) | `document_name` | `String` | `Column` |
| [documentType](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L40) | `document_type` | `String` | `Column` · `length = 30` |
| [documentUrl](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L44) | `document_url` | `String` | `Column` |
| [verificationStatus](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L48) | `verification_status` | `String` | `Column` |
| [contentType](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L52) | `content_type` | `String` | `Column` · `length = 100` |
| [fileContent](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L56) | `file_content` | `byte[]` | `Lob` · `Column` |

## service_ratings

[ServiceRating](../src/main/java/org/hlrcs/entity/ServiceRating.java#L19) · Dịch vụ và xét duyệt. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_service_rating_author", columnNames = {"service_id", "author_id"})`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [ratingId](../src/main/java/org/hlrcs/entity/ServiceRating.java#L24) | `rating_id` | `Integer` | `Id` · `GeneratedValue` |
| [service](../src/main/java/org/hlrcs/entity/ServiceRating.java#L27) | `service_id` → `services` | `Service` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [author](../src/main/java/org/hlrcs/entity/ServiceRating.java#L30) | `author_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [stars](../src/main/java/org/hlrcs/entity/ServiceRating.java#L33) | `stars` | `int` | `Column` · `nullable = false` |
| [content](../src/main/java/org/hlrcs/entity/ServiceRating.java#L35) | `content` | `String` | `Column` · `nullable = false` · `length = 3000` |
| [createdAt](../src/main/java/org/hlrcs/entity/ServiceRating.java#L37) | `created_at` | `Instant` | `Column` · `nullable = false` |
| [reply](../src/main/java/org/hlrcs/entity/ServiceRating.java#L39) | `reply` | `String` | `Column` · `length = 3000` |
| [repliedAt](../src/main/java/org/hlrcs/entity/ServiceRating.java#L41) | `replied_at` | `Instant` | — |
| [images](../src/main/java/org/hlrcs/entity/ServiceRating.java#L43) | `images` | `List<ServiceImage>` | `JoinColumn` |

## service_registrations

[ServiceRegistration](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L20) · Dịch vụ và xét duyệt.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [registrationId](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L30) | `registration_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [user](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L36) | `user_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [category](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L41) | `category_id` → `service_categories` | `ServiceCategory` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [serviceName](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L46) | `service_name` | `String` | `Column` · `nullable = false` |
| [contactInfo](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L50) | `contact_info` | `String` | `Column` |
| [applicantName](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L54) | `applicant_name` | `String` | `Column` · `length = 100` |
| [contactEmail](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L58) | `contact_email` | `String` | `Column` |
| [pricingType](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L62) | `pricing_type` | `String` | `Column` · `length = 20` |
| [serviceArea](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L66) | `service_area` | `String` | `Column` · `length = 500` |
| [customServiceAreas](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L70) | `custom_service_areas` | `String` | `Column` · `length = 600` |
| [price](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L74) | `price` | `BigDecimal` | `Column` · `precision = 12` · `scale = 2` |
| [priceUnit](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L78) | `price_unit` | `String` | `Column` · `length = 20` |
| [description](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L82) | `description` | `String` | `Column` |
| [status](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L86) | `status` | `RegistrationStatus` | `Enumerated` · `Column` · `nullable = false` |
| [reviewer](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L91) | `reviewed_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [assignedStaff](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L96) | `assigned_staff_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [assignedAt](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L101) | `assigned_at` | `LocalDateTime` | `Column` |
| [capabilityDecision](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L105) | `capability_decision` | `String` | `Column` · `length = 20` |
| [listingDecision](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L109) | `listing_decision` | `String` | `Column` · `length = 20` |
| [reasonNote](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L113) | `reason_note` | `String` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L117) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |
| [reviewedAt](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L122) | `reviewed_at` | `LocalDateTime` | `Column` |
| [revision](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L126) | `revision` | `int` | `Column` · `nullable = false` |
| [requestedChanges](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L131) | `requested_changes` | `String` | `Column` |
| [supplementRequestedAt](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L135) | `supplement_requested_at` | `LocalDateTime` | — |
| [resubmittedAt](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L137) | `resubmitted_at` | `LocalDateTime` | — |
| [resubmissionNote](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L140) | `resubmission_note` | `String` | `Column` · `length = 2000` |
| [targetService](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L144) | `target_service_id` → `services` | `Service` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [operation](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L149) | `operation` | `String` | `Column` · `length = 20` |
| [serviceRevision](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L154) | `service_revision` | `Integer` | — |
| [imageContent](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L157) | `image_content` | `byte[]` | `Lob` · `Column` |
| [imageContentType](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L162) | `image_content_type` | `String` | `Column` · `length = 100` |
| [additionalImages](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L166) | `additional_images` | `java.util.List<ServiceImage>` | `JoinColumn` · `fetch = FetchType.LAZY` |

## service_requests

[ServiceRequest](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L15) · Dịch vụ và xét duyệt. Chỉ mục và ràng buộc `@Index(name = "idx_service_request_customer", columnList = "customer_id,request_id")` · `@Index(name = "idx_service_request_service", columnList = "service_id,request_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [requestId](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L22) | `request_id` | `Integer` | `Id` · `GeneratedValue` |
| [service](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L25) | `service_id` → `services` | `Service` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [customer](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L28) | `customer_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [contactName](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L31) | `contact_name` | `String` | `Column` · `nullable = false` · `length = 100` |
| [contactPhone](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L33) | `contact_phone` | `String` | `Column` · `nullable = false` · `length = 20` |
| [description](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L35) | `description` | `String` | `Column` · `nullable = false` · `length = 2000` |
| [address](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L37) | `address` | `String` | `Column` · `length = 500` |
| [scheduledAt](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L39) | `scheduled_at` | `Instant` | `Column` · `nullable = false` |
| [status](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L41) | `status` | `String` | `Column` · `nullable = false` · `length = 20` |
| [createdAt](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L43) | `created_at` | `Instant` | `Column` · `nullable = false` |
| [handledBy](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L45) | `handled_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [handledAt](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L48) | `handled_at` | `Instant` | — |
| [responseReason](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L50) | `response_reason` | `String` | `Column` · `length = 2000` |
| [revision](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L52) | `revision` | `int` | `Version` |

## support_logs

[SupportLog](../src/main/java/org/hlrcs/entity/SupportLog.java#L16) · Nhắn tin, sự cố và hỗ trợ.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [logId](../src/main/java/org/hlrcs/entity/SupportLog.java#L26) | `log_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [request](../src/main/java/org/hlrcs/entity/SupportLog.java#L32) | `request_id` → `support_requests` | `SupportRequest` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [performedBy](../src/main/java/org/hlrcs/entity/SupportLog.java#L37) | `performed_by` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [actionDescription](../src/main/java/org/hlrcs/entity/SupportLog.java#L42) | `action_description` | `String` | `Column` |
| [createdAt](../src/main/java/org/hlrcs/entity/SupportLog.java#L46) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## support_requests

[SupportRequest](../src/main/java/org/hlrcs/entity/SupportRequest.java#L19) · Nhắn tin, sự cố và hỗ trợ.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [requestId](../src/main/java/org/hlrcs/entity/SupportRequest.java#L29) | `request_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [requester](../src/main/java/org/hlrcs/entity/SupportRequest.java#L35) | `requester_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [targetProperty](../src/main/java/org/hlrcs/entity/SupportRequest.java#L40) | `target_property_id` → `properties` | `Property` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [requestType](../src/main/java/org/hlrcs/entity/SupportRequest.java#L45) | `request_type` | `String` | `Column` · `nullable = false` |
| [description](../src/main/java/org/hlrcs/entity/SupportRequest.java#L49) | `description` | `String` | `Column` |
| [status](../src/main/java/org/hlrcs/entity/SupportRequest.java#L53) | `status` | `SupportStatus` | `Enumerated` · `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/SupportRequest.java#L58) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |
| [completedAt](../src/main/java/org/hlrcs/entity/SupportRequest.java#L63) | `completed_at` | `LocalDateTime` | `Column` |

## users

[User](../src/main/java/org/hlrcs/entity/User.java#L21) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [userId](../src/main/java/org/hlrcs/entity/User.java#L32) | `user_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [fullName](../src/main/java/org/hlrcs/entity/User.java#L38) | `full_name` | `String` | `Column` |
| [email](../src/main/java/org/hlrcs/entity/User.java#L42) | `email` | `String` | `Column` · `nullable = false` · `unique = true` |
| [phoneNumber](../src/main/java/org/hlrcs/entity/User.java#L46) | `phone_number` | `String` | `Column` |
| [phoneVerifiedAt](../src/main/java/org/hlrcs/entity/User.java#L50) | `phone_verified_at` | `java.time.Instant` | — |
| [passwordHash](../src/main/java/org/hlrcs/entity/User.java#L53) | `password_hash` | `String` | `Column` · `nullable = false` |
| [role](../src/main/java/org/hlrcs/entity/User.java#L57) | `role` | `UserRole` | `Enumerated` · `Column` · `nullable = false` |
| [status](../src/main/java/org/hlrcs/entity/User.java#L62) | `status` | `UserStatus` | `Enumerated` · `Column` · `nullable = false` |
| [sessionVersion](../src/main/java/org/hlrcs/entity/User.java#L67) | `session_version` | `long` | `Column` · `nullable = false` |
| [passwordChangeRequired](../src/main/java/org/hlrcs/entity/User.java#L71) | `password_change_required` | `boolean` | `Column` · `nullable = false` |
| [organization](../src/main/java/org/hlrcs/entity/User.java#L75) | `organization` | `String` | `Column` · `length = 255` |
| [preferredArea](../src/main/java/org/hlrcs/entity/User.java#L79) | `preferred_area` | `String` | `Column` · `length = 255` |
| [avatar](../src/main/java/org/hlrcs/entity/User.java#L83) | `avatar` | `String` | `Column` |
| [authProvider](../src/main/java/org/hlrcs/entity/User.java#L87) | `auth_provider` | `String` | `Column` · `length = 50` |
| [googleSubject](../src/main/java/org/hlrcs/entity/User.java#L91) | `google_subject` | `String` | `Column` · `unique = true` |
| [createdAt](../src/main/java/org/hlrcs/entity/User.java#L95) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## user_capabilities

[UserCapability](../src/main/java/org/hlrcs/entity/UserCapability.java#L16) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [userCapabilityId](../src/main/java/org/hlrcs/entity/UserCapability.java#L26) | `user_capability_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [user](../src/main/java/org/hlrcs/entity/UserCapability.java#L32) | `user_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [capability](../src/main/java/org/hlrcs/entity/UserCapability.java#L37) | `capability_id` → `capabilities` | `Capability` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [status](../src/main/java/org/hlrcs/entity/UserCapability.java#L42) | `status` | `String` | `Column` |
| [grantedAt](../src/main/java/org/hlrcs/entity/UserCapability.java#L46) | `granted_at` | `LocalDateTime` | `Column` |

## user_notices

[UserNotice](../src/main/java/org/hlrcs/entity/UserNotice.java#L13) · Thông báo và realtime. Chỉ mục và ràng buộc `@Index(name = "idx_notice_recipient", columnList = "recipient_id,created_at")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/UserNotice.java#L17) | `id` | `Long` | `Id` · `GeneratedValue` |
| [recipient](../src/main/java/org/hlrcs/entity/UserNotice.java#L19) | `recipient_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` |
| [category](../src/main/java/org/hlrcs/entity/UserNotice.java#L21) | `category` | `String` | `Column` · `nullable = false` |
| [kind](../src/main/java/org/hlrcs/entity/UserNotice.java#L23) | `kind` | `String` | `Column` · `nullable = false` |
| [title](../src/main/java/org/hlrcs/entity/UserNotice.java#L25) | `title` | `String` | `Column` · `nullable = false` |
| [content](../src/main/java/org/hlrcs/entity/UserNotice.java#L27) | `content` | `String` | `Column` · `length = 4000` |
| [quote](../src/main/java/org/hlrcs/entity/UserNotice.java#L29) | `quote` | `String` | `Column` · `length = 4000` |
| [target](../src/main/java/org/hlrcs/entity/UserNotice.java#L31) | `target` | `String` | — |
| [referenceId](../src/main/java/org/hlrcs/entity/UserNotice.java#L33) | `reference_id` | `Integer` | — |
| [postId](../src/main/java/org/hlrcs/entity/UserNotice.java#L35) | `post_id` | `Integer` | — |
| [commentId](../src/main/java/org/hlrcs/entity/UserNotice.java#L37) | `comment_id` | `Integer` | — |
| [read](../src/main/java/org/hlrcs/entity/UserNotice.java#L39) | `is_read` | `boolean` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/UserNotice.java#L41) | `created_at` | `LocalDateTime` | `Column` · `nullable = false` |

## user_push_tokens

[UserPushToken](../src/main/java/org/hlrcs/entity/UserPushToken.java#L20) · Thông báo và realtime. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_user_push_token", columnNames = {"token"})` · `@Index(name = "ix_user_push_token_user", columnList = "user_id,active")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/UserPushToken.java#L28) | `id` | `Long` | `Id` · `GeneratedValue` |
| [userId](../src/main/java/org/hlrcs/entity/UserPushToken.java#L33) | `user_id` | `Integer` | `Column` · `nullable = false` |
| [token](../src/main/java/org/hlrcs/entity/UserPushToken.java#L37) | `token` | `String` | `Column` · `nullable = false` · `length = 255` |
| [platform](../src/main/java/org/hlrcs/entity/UserPushToken.java#L41) | `platform` | `String` | `Column` · `nullable = false` · `length = 20` |
| [deviceName](../src/main/java/org/hlrcs/entity/UserPushToken.java#L45) | `device_name` | `String` | `Column` · `length = 120` |
| [active](../src/main/java/org/hlrcs/entity/UserPushToken.java#L49) | `active` | `boolean` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/UserPushToken.java#L53) | `created_at` | `Instant` | `Column` · `nullable = false` |
| [updatedAt](../src/main/java/org/hlrcs/entity/UserPushToken.java#L57) | `updated_at` | `Instant` | `Column` · `nullable = false` |

## verification_assignment_queue

[VerificationAssignmentQueue](../src/main/java/org/hlrcs/entity/VerificationAssignmentQueue.java#L15) · Khởi chạy, giao diện chung và kiểm thử.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [id](../src/main/java/org/hlrcs/entity/VerificationAssignmentQueue.java#L19) | `id` | `Integer` | `Id` |

## viewing_notifications

[ViewingNotification](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L21) · Xem phòng và lịch hẹn. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_viewing_notification_occurrence", columnNames = {"booking_id", "event_key", "occurrence"})` · `@Index(name = "idx_viewing_notification_inbox", columnList = "recipient_id,is_read,notification_id")`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [notificationId](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L32) | `notification_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [recipient](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L38) | `recipient_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [booking](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L43) | `booking_id` → `bookings` | `Booking` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `optional = false` · `nullable = false` |
| [event](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L48) | `event_key` | `Event` | `Enumerated` · `Column` · `nullable = false` · `length = 20` |
| [occurrence](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L54) | `occurrence` | `long` | `Column` · `nullable = false` |
| [content](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L58) | `content` | `String` | `Column` · `nullable = false` · `length = 500` |
| [read](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L62) | `is_read` | `boolean` | `Column` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L66) | `created_at` | `LocalDateTime` | `Column` · `nullable = false` · `updatable = false` |

## viewing_sms_reminders

[ViewingSmsReminder](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L19) · Xem phòng và lịch hẹn.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [bookingId](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L22) | `booking_id` | `Integer` | `Id` |
| [booking](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L24) | `booking_id` → `bookings` | `Booking` | `OneToOne` · `JoinColumn` · `fetch = FetchType.LAZY` |
| [state](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L28) | `state` | `State` | `Enumerated` · `Column` · `nullable = false` · `length = 20` |
| [createdAt](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L31) | `created_at` | `Instant` | `Column` · `nullable = false` |
| [attemptedAt](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L33) | `attempted_at` | `Instant` | — |
| [providerId](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L35) | `provider_id` | `String` | `Column` · `length = 40` |
| [outcome](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L37) | `outcome` | `String` | `Column` · `length = 40` |

## wishlists

[Wishlist](../src/main/java/org/hlrcs/entity/Wishlist.java#L20) · Khởi chạy, giao diện chung và kiểm thử. Chỉ mục và ràng buộc `@UniqueConstraint(name = "uk_wishlist_user_room_type", columnNames = {"user_id", "room_type_id"})`.

| Thuộc tính | Cột hoặc quan hệ | Kiểu Java | Ràng buộc khai báo |
|---|---|---|---|
| [wishlistId](../src/main/java/org/hlrcs/entity/Wishlist.java#L30) | `wishlist_id` | `Integer` | `Id` · `GeneratedValue` · `Column` |
| [user](../src/main/java/org/hlrcs/entity/Wishlist.java#L36) | `user_id` → `users` | `User` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [roomType](../src/main/java/org/hlrcs/entity/Wishlist.java#L41) | `room_type_id` → `room_types` | `RoomType` | `ManyToOne` · `JoinColumn` · `fetch = FetchType.LAZY` · `nullable = false` |
| [createdAt](../src/main/java/org/hlrcs/entity/Wishlist.java#L46) | `created_at` | `LocalDateTime` | `CreationTimestamp` · `Column` · `updatable = false` |

## Script và migration

Các mệnh đề nhận diện trực tiếp trong SQL được liệt kê theo tệp, kể cả schema.sql sinh từ ERD chỉ đọc. SQL ghép chuỗi động, thủ tục, câu lệnh nhiều dòng không theo mẫu và dữ liệu seed cần đọc trong script. Script chứa DROP TABLE có thể xóa dữ liệu. Không áp dụng tự động theo thứ tự bảng dưới đây.

| Script | Thao tác và bảng | Khóa và ràng buộc thấy trực tiếp |
|---|---|---|
| [docs/migrations/2026-11-26-utility-module-separation.sql](../docs/migrations/2026-11-26-utility-module-separation.sql#L12) | `CREATE TABLE IF NOT EXISTS property_utility_configs` | `id BIGINT AUTO_INCREMENT PRIMARY KEY,` |
| [docs/migrations/2026-11-26-utility-module-separation.sql](../docs/migrations/2026-11-26-utility-module-separation.sql#L34) | `CREATE TABLE IF NOT EXISTS room_utility_meter_baselines` | `id BIGINT AUTO_INCREMENT PRIMARY KEY,` |
| [docs/migrations/2026-11-26-utility-module-separation.sql](../docs/migrations/2026-11-26-utility-module-separation.sql#L59) | `ALTER TABLE room_utility_readings` | — |
| [docs/migrations/2026-11-26-utility-module-separation.sql](../docs/migrations/2026-11-26-utility-module-separation.sql#L71) | `UPDATE room_utility_readings` | — |
| [docs/migrations/2026-11-26-utility-module-separation.sql](../docs/migrations/2026-11-26-utility-module-separation.sql#L86) | `ALTER TABLE room_bills` | — |
| [docs/migrations/2026-11-26-utility-module-separation.sql](../docs/migrations/2026-11-26-utility-module-separation.sql#L93) | `UPDATE room_bills` | — |
| [docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql](../docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql#L8) | `ALTER TABLE room_bills` | — |
| [docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql](../docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql#L20) | `CREATE TABLE IF NOT EXISTS room_bill_notification_logs` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql](../docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql#L46) | `CREATE TABLE IF NOT EXISTS room_bill_payment_proofs` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql](../docs/migrations/2026-11-27-billing-dispatch-tenant-portal.sql#L70) | `CREATE TABLE IF NOT EXISTS user_push_tokens` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [docs/migrations/2026-11-27-billing-vietqr-reconciliation.sql](../docs/migrations/2026-11-27-billing-vietqr-reconciliation.sql#L7) | `ALTER TABLE room_bills` | — |
| [docs/migrations/2026-11-27-billing-vietqr-reconciliation.sql](../docs/migrations/2026-11-27-billing-vietqr-reconciliation.sql#L14) | `CREATE TABLE IF NOT EXISTS property_billing_configs` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [docs/migrations/2026-11-27-billing-vietqr-reconciliation.sql](../docs/migrations/2026-11-27-billing-vietqr-reconciliation.sql#L44) | `CREATE TABLE IF NOT EXISTS bank_reconciliation_transactions` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [docs/migrations/2026-11-27-contract-initial-electricity-reading.sql](../docs/migrations/2026-11-27-contract-initial-electricity-reading.sql#L14) | `ALTER TABLE rental_contracts` | — |
| [docs/migrations/2026-11-27-contract-initial-electricity-reading.sql](../docs/migrations/2026-11-27-contract-initial-electricity-reading.sql#L21) | `ALTER TABLE room_tenancies` | — |
| [docs/migrations/2026-11-27-contract-initial-electricity-reading.sql](../docs/migrations/2026-11-27-contract-initial-electricity-reading.sql#L32) | `ALTER TABLE room_utility_meter_baselines` | — |
| [sql/collected-posts-delete.sql](../sql/collected-posts-delete.sql#L6) | `ALTER TABLE collected_posts` | — |
| [sql/collected-posts.sql](../sql/collected-posts.sql#L5) | `CREATE TABLE IF NOT EXISTS collected_posts` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_collected_collector FOREIGN KEY (collected_by) REFERENCES users(user_id),` · `CONSTRAINT fk_collected_publisher FOREIGN KEY (published_by) REFERENCES users(user_id)` |
| [sql/collected-posts.sql](../sql/collected-posts.sql#L37) | `CREATE TABLE IF NOT EXISTS collected_post_images` | `PRIMARY KEY (post_id, image_order),` · `CONSTRAINT fk_collected_image_post FOREIGN KEY (post_id) REFERENCES collected_posts(id)` |
| [sql/host-application-identity.sql](../sql/host-application-identity.sql#L5) | `ALTER TABLE host_applications` | — |
| [sql/host-application-identity.sql](../sql/host-application-identity.sql#L7) | `ALTER TABLE host_applications` | — |
| [sql/host-application-identity.sql](../sql/host-application-identity.sql#L9) | `CREATE TABLE host_application_identity` | `application_id INT NOT NULL PRIMARY KEY,` · `CONSTRAINT fk_host_identity_application FOREIGN KEY (application_id) REFERENCES host_applications(id)` |
| [sql/host-identity-back.sql](../sql/host-identity-back.sql#L5) | `ALTER TABLE host_application_identity` | — |
| [sql/host-onboarding.sql](../sql/host-onboarding.sql#L5) | `ALTER TABLE property_registrations` | — |
| [sql/iteration-2-favorites.sql](../sql/iteration-2-favorites.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261028_comment_replies.sql](../sql/migrations/20261028_comment_replies.sql#L6) | `ALTER TABLE comments` | — |
| [sql/migrations/20261028_expand_post_status.sql](../sql/migrations/20261028_expand_post_status.sql#L6) | `ALTER TABLE posts` | — |
| [sql/migrations/20261101_post_social_contacts.sql](../sql/migrations/20261101_post_social_contacts.sql#L5) | `ALTER TABLE posts` | — |
| [sql/migrations/20261101_post_social_contacts.sql](../sql/migrations/20261101_post_social_contacts.sql#L7) | `ALTER TABLE posts` | — |
| [sql/migrations/20261105_post_content_format.sql](../sql/migrations/20261105_post_content_format.sql#L4) | `ALTER TABLE posts` | — |
| [sql/migrations/20261105_post_rich_text.sql](../sql/migrations/20261105_post_rich_text.sql#L4) | `ALTER TABLE posts` | — |
| [sql/migrations/20261108_viewing_cancellation_event.sql](../sql/migrations/20261108_viewing_cancellation_event.sql#L5) | `ALTER TABLE viewing_notifications` | — |
| [sql/migrations/20261111_property_reverification.sql](../sql/migrations/20261111_property_reverification.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261111_room_type_availability.sql](../sql/migrations/20261111_room_type_availability.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261114_service_custom_areas.sql](../sql/migrations/20261114_service_custom_areas.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261114_service_price_unit.sql](../sql/migrations/20261114_service_price_unit.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261114_service_registration_cancellation.sql](../sql/migrations/20261114_service_registration_cancellation.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261114_service_requests.sql](../sql/migrations/20261114_service_requests.sql#L6) | `CREATE TABLE IF NOT EXISTS service_requests` | `PRIMARY KEY (request_id),` · `CONSTRAINT fk_service_request_service FOREIGN KEY (service_id) REFERENCES services(service_id),` · `CONSTRAINT fk_service_request_customer FOREIGN KEY (customer_id) REFERENCES users(user_id),` · `CONSTRAINT fk_service_request_handler FOREIGN KEY (handled_by) REFERENCES users(user_id)` |
| [sql/migrations/20261118_service_feedback.sql](../sql/migrations/20261118_service_feedback.sql#L12) | `CREATE TABLE IF NOT EXISTS service_ratings` | `rating_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `FOREIGN KEY (service_id) REFERENCES services(service_id),` · `FOREIGN KEY (author_id) REFERENCES users(user_id)` |
| [sql/migrations/20261118_service_feedback.sql](../sql/migrations/20261118_service_feedback.sql#L26) | `CREATE TABLE IF NOT EXISTS service_rating_images` | `PRIMARY KEY (rating_id, image_position), FOREIGN KEY (rating_id) REFERENCES service_ratings(rating_id)` |
| [sql/migrations/20261118_service_feedback.sql](../sql/migrations/20261118_service_feedback.sql#L34) | `CREATE TABLE IF NOT EXISTS service_complaints` | `complaint_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `FOREIGN KEY (service_id) REFERENCES services(service_id),` · `FOREIGN KEY (reporter_id) REFERENCES users(user_id)` |
| [sql/migrations/20261118_service_feedback.sql](../sql/migrations/20261118_service_feedback.sql#L47) | `CREATE TABLE IF NOT EXISTS service_complaint_images` | `PRIMARY KEY (complaint_id, image_position), FOREIGN KEY (complaint_id) REFERENCES service_complaints(complaint_id)` |
| [sql/migrations/20261118_service_feedback.sql](../sql/migrations/20261118_service_feedback.sql#L55) | `CREATE TABLE IF NOT EXISTS service_complaint_events` | `event_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `FOREIGN KEY (complaint_id) REFERENCES service_complaints(complaint_id),` · `FOREIGN KEY (actor_id) REFERENCES users(user_id)` |
| [sql/migrations/20261118_service_feedback.sql](../sql/migrations/20261118_service_feedback.sql#L66) | `CREATE TABLE IF NOT EXISTS service_complaint_event_images` | `PRIMARY KEY (event_id, image_position), FOREIGN KEY (event_id) REFERENCES service_complaint_events(event_id)` |
| [sql/migrations/20261121_rental_contract_signatures.sql](../sql/migrations/20261121_rental_contract_signatures.sql#L5) | `ALTER TABLE rental_contracts` | — |
| [sql/migrations/20261121_room_billing.sql](../sql/migrations/20261121_room_billing.sql#L5) | `ALTER TABLE room_tenancies` | — |
| [sql/migrations/20261121_room_billing.sql](../sql/migrations/20261121_room_billing.sql#L11) | `CREATE TABLE IF NOT EXISTS room_bills` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [sql/migrations/20261121_room_billing.sql](../sql/migrations/20261121_room_billing.sql#L57) | `CREATE TABLE IF NOT EXISTS room_bill_payments` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_room_bill_payment_bill FOREIGN KEY (bill_id) REFERENCES room_bills(id)` |
| [sql/migrations/20261121_room_tenancies.sql](../sql/migrations/20261121_room_tenancies.sql#L4) | `CREATE TABLE IF NOT EXISTS room_tenancies` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [sql/migrations/20261121_room_tenancies.sql](../sql/migrations/20261121_room_tenancies.sql#L27) | `CREATE TABLE IF NOT EXISTS room_occupants` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_occupant_tenancy FOREIGN KEY (tenancy_id) REFERENCES room_tenancies (id)` |
| [sql/migrations/20261121_room_utility_readings.sql](../sql/migrations/20261121_room_utility_readings.sql#L4) | `CREATE TABLE IF NOT EXISTS room_utility_readings` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [sql/migrations/20261125_simplify_service_complaints.sql](../sql/migrations/20261125_simplify_service_complaints.sql#L6) | `UPDATE service_complaints` | — |
| [sql/migrations/20261126_rental_contract_signing_issue_time.sql](../sql/migrations/20261126_rental_contract_signing_issue_time.sql#L5) | `ALTER TABLE rental_contracts` | — |
| [sql/migrations/20261126_rental_contract_signing_otp.sql](../sql/migrations/20261126_rental_contract_signing_otp.sql#L5) | `ALTER TABLE rental_contracts` | — |
| [sql/migrations/20261127_document_intelligence.sql](../sql/migrations/20261127_document_intelligence.sql#L8) | `CREATE TABLE IF NOT EXISTS document_records` | `PRIMARY KEY (id),` · `UNIQUE KEY uk_document_records_uuid (document_uuid),` |
| [sql/migrations/20261127_document_intelligence.sql](../sql/migrations/20261127_document_intelligence.sql#L46) | `CREATE TABLE IF NOT EXISTS document_processing_jobs` | `PRIMARY KEY (id),` · `UNIQUE KEY uk_doc_jobs_uuid (job_uuid),` · `CONSTRAINT fk_doc_jobs_document FOREIGN KEY (document_id) REFERENCES document_records(id)` |
| [sql/migrations/20261127_document_intelligence.sql](../sql/migrations/20261127_document_intelligence.sql#L87) | `CREATE TABLE IF NOT EXISTS contract_template_assets` | `PRIMARY KEY (id),` · `UNIQUE KEY uk_contract_template_code (template_code),` |
| [sql/migrations/20261127_document_intelligence.sql](../sql/migrations/20261127_document_intelligence.sql#L111) | `CREATE TABLE IF NOT EXISTS contract_template_versions` | `PRIMARY KEY (id),` · `UNIQUE KEY uk_contract_template_ver (template_id, version_number),` · `CONSTRAINT fk_template_ver_asset FOREIGN KEY (template_id) REFERENCES contract_template_assets(id)` |
| [sql/migrations/20261127_document_intelligence.sql](../sql/migrations/20261127_document_intelligence.sql#L135) | `CREATE TABLE IF NOT EXISTS contract_document_versions` | `PRIMARY KEY (id),` · `UNIQUE KEY uk_contract_doc_ver (contract_id, version_number),` |
| [sql/migrations/20261127_document_intelligence.sql](../sql/migrations/20261127_document_intelligence.sql#L167) | `CREATE TABLE IF NOT EXISTS document_audit_logs` | `PRIMARY KEY (id),` |
| [sql/migrations/20261127_payment_settings_vietqr.sql](../sql/migrations/20261127_payment_settings_vietqr.sql#L7) | `CREATE TABLE IF NOT EXISTS banks` | `bin VARCHAR(10) NOT NULL PRIMARY KEY,` |
| [sql/migrations/20261127_payment_settings_vietqr.sql](../sql/migrations/20261127_payment_settings_vietqr.sql#L33) | `CREATE TABLE IF NOT EXISTS bank_accounts` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_bank_accounts_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),` · `CONSTRAINT fk_bank_accounts_bank FOREIGN KEY (bank_bin) REFERENCES banks(bin),` |
| [sql/migrations/20261127_payment_settings_vietqr.sql](../sql/migrations/20261127_payment_settings_vietqr.sql#L68) | `CREATE TABLE IF NOT EXISTS property_payment_settings` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_pps_property FOREIGN KEY (property_id) REFERENCES properties(property_id),` · `CONSTRAINT fk_pps_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),` · `CONSTRAINT fk_pps_bank_account FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id),` |
| [sql/migrations/20261127_payment_settings_vietqr.sql](../sql/migrations/20261127_payment_settings_vietqr.sql#L92) | `CREATE TABLE IF NOT EXISTS invoice_payment_settings` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_ips_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id)` |
| [sql/migrations/20261127_payment_settings_vietqr.sql](../sql/migrations/20261127_payment_settings_vietqr.sql#L116) | `CREATE TABLE IF NOT EXISTS invoice_payment_snapshots` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_ipsnap_invoice FOREIGN KEY (invoice_id) REFERENCES room_bills(id),` · `CONSTRAINT fk_ipsnap_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),` |
| [sql/migrations/20261127_payment_settings_vietqr.sql](../sql/migrations/20261127_payment_settings_vietqr.sql#L153) | `CREATE TABLE IF NOT EXISTS payment_audit_logs` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [sql/migrations/20261127_registration_sms_provider.sql](../sql/migrations/20261127_registration_sms_provider.sql#L6) | `ALTER TABLE registration_otps` | — |
| [sql/migrations/20261127_sepay_bankhub_phase2.sql](../sql/migrations/20261127_sepay_bankhub_phase2.sql#L7) | `CREATE TABLE IF NOT EXISTS host_bankhub_companies` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_bankhub_companies_host FOREIGN KEY (host_id) REFERENCES users(user_id),` |
| [sql/migrations/20261127_sepay_bankhub_phase2.sql](../sql/migrations/20261127_sepay_bankhub_phase2.sql#L35) | `ALTER TABLE bank_accounts` | — |
| [sql/migrations/20261127_sepay_bankhub_phase2.sql](../sql/migrations/20261127_sepay_bankhub_phase2.sql#L54) | `UPDATE bank_accounts` | — |
| [sql/migrations/20261127_sepay_bankhub_phase2.sql](../sql/migrations/20261127_sepay_bankhub_phase2.sql#L56) | `UPDATE bank_accounts` | — |
| [sql/migrations/20261127_sepay_bankhub_phase2.sql](../sql/migrations/20261127_sepay_bankhub_phase2.sql#L59) | `CREATE TABLE IF NOT EXISTS bankhub_link_sessions` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT fk_bankhub_sessions_host FOREIGN KEY (host_id) REFERENCES users(user_id),` · `CONSTRAINT fk_bankhub_sessions_company FOREIGN KEY (bankhub_company_id) REFERENCES host_bankhub_companies(id),` · `CONSTRAINT fk_bankhub_sessions_account FOREIGN KEY (bank_account_id) REFERENCES bank_accounts(id),` |
| [sql/migrations/20261127_sepay_bankhub_phase2.sql](../sql/migrations/20261127_sepay_bankhub_phase2.sql#L95) | `CREATE TABLE IF NOT EXISTS bankhub_webhook_events` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L9) | `CREATE TABLE IF NOT EXISTS payment_qr_assets` | `id VARCHAR(64) NOT NULL PRIMARY KEY,` · `CONSTRAINT fk_pqa_landlord FOREIGN KEY (landlord_id) REFERENCES users(user_id),` |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L31) | `ALTER TABLE bank_accounts` | — |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L43) | `UPDATE bank_accounts` | — |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L47) | `ALTER TABLE invoice_payment_snapshots` | — |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L58) | `UPDATE invoice_payment_snapshots` | — |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L62) | `ALTER TABLE room_bill_payment_proofs` | — |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L73) | `ALTER TABLE room_bill_payments` | — |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L81) | `UPDATE room_bill_payments` | — |
| [sql/migrations/20261128_manual_payment_confirmation.sql](../sql/migrations/20261128_manual_payment_confirmation.sql#L85) | `ALTER TABLE room_bills` | — |
| [sql/migrations/20261129_invoice_email_delivery.sql](../sql/migrations/20261129_invoice_email_delivery.sql#L15) | `ALTER TABLE room_bills` | — |
| [sql/migrations/20261129_invoice_email_delivery.sql](../sql/migrations/20261129_invoice_email_delivery.sql#L23) | `UPDATE room_bills` | — |
| [sql/migrations/20261129_invoice_email_delivery.sql](../sql/migrations/20261129_invoice_email_delivery.sql#L28) | `UPDATE room_bills` | — |
| [sql/migrations/20261129_invoice_email_delivery.sql](../sql/migrations/20261129_invoice_email_delivery.sql#L33) | `ALTER TABLE room_tenancies` | — |
| [sql/migrations/20261129_invoice_payment_snapshot_metadata.sql](../sql/migrations/20261129_invoice_payment_snapshot_metadata.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261129_multi_month_billing_cycle_support.sql](../sql/migrations/20261129_multi_month_billing_cycle_support.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261129_rental_contract_signing_email.sql](../sql/migrations/20261129_rental_contract_signing_email.sql#L4) | `ALTER TABLE rental_contracts` | — |
| [sql/migrations/20261129_room_sheet_sync.sql](../sql/migrations/20261129_room_sheet_sync.sql#L4) | `CREATE TABLE IF NOT EXISTS room_sheet_connections` | `property_id INT NOT NULL PRIMARY KEY,` |
| [sql/migrations/20261129_room_type_water_calculation_method.sql](../sql/migrations/20261129_room_type_water_calculation_method.sql#L5) | `ALTER TABLE room_types` | — |
| [sql/migrations/20261129_separate_rent_and_utility_invoices.sql](../sql/migrations/20261129_separate_rent_and_utility_invoices.sql#L10) | `ALTER TABLE room_bills` | — |
| [sql/migrations/20261129_separate_rent_and_utility_invoices.sql](../sql/migrations/20261129_separate_rent_and_utility_invoices.sql#L18) | `UPDATE room_bills` | — |
| [sql/migrations/20261129_separate_rent_and_utility_invoices.sql](../sql/migrations/20261129_separate_rent_and_utility_invoices.sql#L34) | `CREATE TABLE IF NOT EXISTS room_bill_items` | `PRIMARY KEY (id),` · `CONSTRAINT fk_room_bill_items_bill FOREIGN KEY (bill_id) REFERENCES room_bills (id) ON DELETE CASCADE` |
| [sql/migrations/20261129_service_identity_documents.sql](../sql/migrations/20261129_service_identity_documents.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261129_sheet_management_contracts.sql](../sql/migrations/20261129_sheet_management_contracts.sql#L4) | `ALTER TABLE rental_contracts` | — |
| [sql/migrations/20261129_viewing_availability_offers.sql](../sql/migrations/20261129_viewing_availability_offers.sql#L5) | `ALTER TABLE bookings` | — |
| [sql/migrations/20261129_viewing_availability_offers.sql](../sql/migrations/20261129_viewing_availability_offers.sql#L11) | `ALTER TABLE viewing_notifications` | — |
| [sql/migrations/20261129_viewing_availability_offers.sql](../sql/migrations/20261129_viewing_availability_offers.sql#L16) | `ALTER TABLE viewing_notifications` | — |
| [sql/migrations/20261129_viewing_availability_offers.sql](../sql/migrations/20261129_viewing_availability_offers.sql#L18) | `CREATE TABLE viewing_sms_reminders` | `booking_id INT NOT NULL PRIMARY KEY,` · `CONSTRAINT fk_viewing_sms_booking FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE` |
| [sql/migrations/20261130_comment_report_ai.sql](../sql/migrations/20261130_comment_report_ai.sql#L5) | `CREATE TABLE IF NOT EXISTS community_comment_report_analyses` | `report_id INT NOT NULL PRIMARY KEY,` |
| [sql/migrations/20261202_room_deposits.sql](../sql/migrations/20261202_room_deposits.sql#L5) | `CREATE TABLE IF NOT EXISTS sepay_connections` | `owner_id INT NOT NULL PRIMARY KEY, personal_token_cipher VARCHAR(4000),` |
| [sql/migrations/20261202_room_deposits.sql](../sql/migrations/20261202_room_deposits.sql#L15) | `CREATE TABLE IF NOT EXISTS deposit_logs` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, order_code VARCHAR(40) NOT NULL UNIQUE,` |
| [sql/migrations/20261202_room_deposits.sql](../sql/migrations/20261202_room_deposits.sql#L33) | `CREATE TABLE IF NOT EXISTS deposit_transaction_logs` | `reference VARCHAR(100) NOT NULL PRIMARY KEY, owner_id INT, order_code VARCHAR(255),` |
| [sql/migrations/20261202_sepay_personal_api.sql](../sql/migrations/20261202_sepay_personal_api.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261203_host_freemium.sql](../sql/migrations/20261203_host_freemium.sql#L5) | `CREATE TABLE IF NOT EXISTS host_plans` | `id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,` |
| [sql/migrations/20261203_host_freemium.sql](../sql/migrations/20261203_host_freemium.sql#L16) | `CREATE TABLE IF NOT EXISTS host_subscriptions` | `id BIGINT AUTO_INCREMENT PRIMARY KEY, host_id INT, active_host_id INT UNIQUE,` |
| [sql/migrations/20261203_host_plan_catalog.sql](../sql/migrations/20261203_host_plan_catalog.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261208_host_plan_payos.sql](../sql/migrations/20261208_host_plan_payos.sql#L4) | `CREATE TABLE IF NOT EXISTS host_plan_purchases` | `order_code BIGINT NOT NULL PRIMARY KEY,` |
| [sql/migrations/20261208_property_official_verification.sql](../sql/migrations/20261208_property_official_verification.sql) | Đọc trực tiếp script | — |
| [sql/migrations/20261210_deposit_cash_email.sql](../sql/migrations/20261210_deposit_cash_email.sql#L6) | `ALTER TABLE deposit_logs` | — |
| [sql/migrations/20261210_host_plan_inline_vietqr.sql](../sql/migrations/20261210_host_plan_inline_vietqr.sql#L4) | `ALTER TABLE host_plan_purchases` | — |
| [sql/migrations/20261210_realtime_outbox.sql](../sql/migrations/20261210_realtime_outbox.sql#L5) | `CREATE TABLE IF NOT EXISTS realtime_scopes` | `scope_key VARCHAR(80) PRIMARY KEY,` |
| [sql/migrations/20261210_realtime_outbox.sql](../sql/migrations/20261210_realtime_outbox.sql#L12) | `CREATE TABLE IF NOT EXISTS realtime_deadlines` | `task_key VARCHAR(100) PRIMARY KEY,` |
| [sql/migrations/20261210_realtime_outbox.sql](../sql/migrations/20261210_realtime_outbox.sql#L48) | `CREATE TABLE IF NOT EXISTS realtime_event_log` | `id BIGINT AUTO_INCREMENT PRIMARY KEY,` |
| [sql/migrations/20261210_sepay_shared_billing.sql](../sql/migrations/20261210_sepay_shared_billing.sql#L5) | `ALTER TABLE sepay_connections` | — |
| [sql/migrations/20261210_sepay_shared_billing.sql](../sql/migrations/20261210_sepay_shared_billing.sql#L7) | `ALTER TABLE sepay_connections` | — |
| [sql/migrations/20261214_deposit_outcome_emails.sql](../sql/migrations/20261214_deposit_outcome_emails.sql#L5) | `CREATE TABLE IF NOT EXISTS deposit_email_deliveries` | `id BIGINT AUTO_INCREMENT PRIMARY KEY,` |
| [sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql#L12) | `CREATE TABLE IF NOT EXISTS property_group_chats` | `PRIMARY KEY (id),` |
| [sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql#L36) | `CREATE TABLE IF NOT EXISTS property_group_members` | `PRIMARY KEY (id),` · `CONSTRAINT fk_pg_member_group FOREIGN KEY (group_id) REFERENCES property_group_chats(id) ON DELETE CASCADE,` |
| [sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql#L68) | `CREATE TABLE IF NOT EXISTS property_group_messages` | `PRIMARY KEY (id),` · `CONSTRAINT fk_pg_message_group FOREIGN KEY (group_id) REFERENCES property_group_chats(id) ON DELETE CASCADE,` · `CONSTRAINT fk_pg_message_reply FOREIGN KEY (reply_to_id) REFERENCES property_group_messages(id) ON DELETE SET NULL,` |
| [sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql#L107) | `CREATE TABLE IF NOT EXISTS property_group_attachments` | `PRIMARY KEY (id),` · `CONSTRAINT fk_pg_attach_message FOREIGN KEY (message_id) REFERENCES property_group_messages(id) ON DELETE CASCADE,` |
| [sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql#L131) | `CREATE TABLE IF NOT EXISTS property_group_invitations` | `PRIMARY KEY (id),` · `CONSTRAINT fk_pg_invite_group FOREIGN KEY (group_id) REFERENCES property_group_chats(id) ON DELETE CASCADE,` |
| [sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql#L171) | `CREATE TABLE IF NOT EXISTS incident_reports` | `PRIMARY KEY (id),` |
| [sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql#L220) | `CREATE TABLE IF NOT EXISTS incident_report_history` | `PRIMARY KEY (id),` · `CONSTRAINT fk_incident_hist_report FOREIGN KEY (report_id) REFERENCES incident_reports(id) ON DELETE CASCADE,` |
| [sql/migrations/20261214_messaging_groups_incidents.sql](../sql/migrations/20261214_messaging_groups_incidents.sql#L240) | `CREATE TABLE IF NOT EXISTS incident_report_attachments` | `PRIMARY KEY (id),` · `CONSTRAINT fk_incident_attach_report FOREIGN KEY (report_id) REFERENCES incident_reports(id) ON DELETE CASCADE,` |
| [sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql#L12) | `DROP TABLE IF EXISTS incident_report_attachments` | — |
| [sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql#L14) | `DROP TABLE IF EXISTS incident_report_history` | — |
| [sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql#L16) | `DROP TABLE IF EXISTS incident_reports` | — |
| [sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql#L18) | `DROP TABLE IF EXISTS property_group_invitations` | — |
| [sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql#L20) | `DROP TABLE IF EXISTS property_group_attachments` | — |
| [sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql#L22) | `DROP TABLE IF EXISTS property_group_messages` | — |
| [sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql#L24) | `DROP TABLE IF EXISTS property_group_members` | — |
| [sql/migrations/20261214_messaging_groups_incidents_rollback.sql](../sql/migrations/20261214_messaging_groups_incidents_rollback.sql#L26) | `DROP TABLE IF EXISTS property_group_chats` | — |
| [sql/migrations/20261214_unified_property_payment_account.sql](../sql/migrations/20261214_unified_property_payment_account.sql#L13) | `ALTER TABLE bank_accounts` | — |
| [sql/migrations/20261214_unified_property_payment_account.sql](../sql/migrations/20261214_unified_property_payment_account.sql#L24) | `ALTER TABLE deposit_logs` | — |
| [sql/migrations/20261214_unified_property_payment_account.sql](../sql/migrations/20261214_unified_property_payment_account.sql#L32) | `UPDATE bank_accounts` | — |
| [sql/migrations/20261214_unified_property_payment_audit_and_rollback.sql](../sql/migrations/20261214_unified_property_payment_audit_and_rollback.sql#L68) | `CREATE TABLE bak_20261214_bank_accounts` | — |
| [sql/migrations/20261214_unified_property_payment_audit_and_rollback.sql](../sql/migrations/20261214_unified_property_payment_audit_and_rollback.sql#L70) | `CREATE TABLE bak_20261214_property_payment_settings` | — |
| [sql/migrations/20261214_unified_property_payment_audit_and_rollback.sql](../sql/migrations/20261214_unified_property_payment_audit_and_rollback.sql#L72) | `CREATE TABLE bak_20261214_sepay_connections` | — |
| [sql/phone-verification-esms.sql](../sql/phone-verification-esms.sql#L5) | `ALTER TABLE phone_verifications` | — |
| [sql/phone-verification.sql](../sql/phone-verification.sql#L5) | `ALTER TABLE users` | — |
| [sql/phone-verification.sql](../sql/phone-verification.sql#L7) | `CREATE TABLE phone_verifications` | `user_id INT NOT NULL PRIMARY KEY,` |
| [sql/rental-contracts.sql](../sql/rental-contracts.sql#L6) | `CREATE TABLE IF NOT EXISTS rental_contracts` | `id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,` |
| [sql/room-lease-dates.sql](../sql/room-lease-dates.sql#L5) | `ALTER TABLE rooms` | — |
| [sql/room-publication.sql](../sql/room-publication.sql#L7) | `ALTER TABLE rooms` | — |
| [sql/schema.sql](../sql/schema.sql#L6) | `DROP TABLE IF EXISTS reports` | — |
| [sql/schema.sql](../sql/schema.sql#L7) | `DROP TABLE IF EXISTS feedbacks` | — |
| [sql/schema.sql](../sql/schema.sql#L8) | `DROP TABLE IF EXISTS comments` | — |
| [sql/schema.sql](../sql/schema.sql#L9) | `DROP TABLE IF EXISTS viewing_notifications` | — |
| [sql/schema.sql](../sql/schema.sql#L10) | `DROP TABLE IF EXISTS bookings` | — |
| [sql/schema.sql](../sql/schema.sql#L11) | `DROP TABLE IF EXISTS wishlists` | — |
| [sql/schema.sql](../sql/schema.sql#L12) | `DROP TABLE IF EXISTS moderation_logs` | — |
| [sql/schema.sql](../sql/schema.sql#L13) | `DROP TABLE IF EXISTS support_logs` | — |
| [sql/schema.sql](../sql/schema.sql#L14) | `DROP TABLE IF EXISTS support_requests` | — |
| [sql/schema.sql](../sql/schema.sql#L15) | `DROP TABLE IF EXISTS pass_item_post_details` | — |
| [sql/schema.sql](../sql/schema.sql#L16) | `DROP TABLE IF EXISTS pass_room_post_details` | — |
| [sql/schema.sql](../sql/schema.sql#L17) | `DROP TABLE IF EXISTS roommate_post_details` | — |
| [sql/schema.sql](../sql/schema.sql#L18) | `DROP TABLE IF EXISTS post_media` | — |
| [sql/schema.sql](../sql/schema.sql#L19) | `DROP TABLE IF EXISTS community_scans` | — |
| [sql/schema.sql](../sql/schema.sql#L20) | `DROP TABLE IF EXISTS posts` | — |
| [sql/schema.sql](../sql/schema.sql#L21) | `DROP TABLE IF EXISTS services` | — |
| [sql/schema.sql](../sql/schema.sql#L22) | `DROP TABLE IF EXISTS service_documents` | — |
| [sql/schema.sql](../sql/schema.sql#L23) | `DROP TABLE IF EXISTS service_registrations` | — |
| [sql/schema.sql](../sql/schema.sql#L24) | `DROP TABLE IF EXISTS service_categories` | — |
| [sql/schema.sql](../sql/schema.sql#L25) | `DROP TABLE IF EXISTS room_type_amenities` | — |
| [sql/schema.sql](../sql/schema.sql#L26) | `DROP TABLE IF EXISTS amenities` | — |
| [sql/schema.sql](../sql/schema.sql#L27) | `DROP TABLE IF EXISTS room_type_videos` | — |
| [sql/schema.sql](../sql/schema.sql#L28) | `DROP TABLE IF EXISTS room_type_images` | — |
| [sql/schema.sql](../sql/schema.sql#L29) | `DROP TABLE IF EXISTS room_types` | — |
| [sql/schema.sql](../sql/schema.sql#L30) | `DROP TABLE IF EXISTS properties` | — |
| [sql/schema.sql](../sql/schema.sql#L31) | `DROP TABLE IF EXISTS property_submission_events` | — |
| [sql/schema.sql](../sql/schema.sql#L32) | `DROP TABLE IF EXISTS property_documents` | — |
| [sql/schema.sql](../sql/schema.sql#L33) | `DROP TABLE IF EXISTS property_registrations` | — |
| [sql/schema.sql](../sql/schema.sql#L34) | `DROP TABLE IF EXISTS user_capabilities` | — |
| [sql/schema.sql](../sql/schema.sql#L35) | `DROP TABLE IF EXISTS capabilities` | — |
| [sql/schema.sql](../sql/schema.sql#L36) | `DROP TABLE IF EXISTS users` | — |
| [sql/schema.sql](../sql/schema.sql#L41) | `CREATE TABLE users` | `ʼuser_idʼ INT AUTO_INCREMENT PRIMARY KEY,` |
| [sql/schema.sql](../sql/schema.sql#L55) | `CREATE TABLE capabilities` | `ʼcapability_idʼ INT AUTO_INCREMENT PRIMARY KEY,` |
| [sql/schema.sql](../sql/schema.sql#L62) | `CREATE TABLE user_capabilities` | `ʼuser_capability_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_uc_userʼ FOREIGN KEY (ʼuser_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ) ON DELETE CASCADE,` · `CONSTRAINT ʼfk_uc_capabilityʼ FOREIGN KEY (ʼcapability_idʼ) REFERENCES ʼcapabilitiesʼ (ʼcapability_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L73) | `CREATE TABLE property_registrations` | `ʼregistration_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_pr_userʼ FOREIGN KEY (ʼuser_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_pr_reviewerʼ FOREIGN KEY (ʼreviewed_byʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L95) | `CREATE TABLE property_documents` | `ʼdocument_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_pd_registrationʼ FOREIGN KEY (ʼregistration_idʼ) REFERENCES ʼproperty_registrationsʼ (ʼregistration_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L111) | `CREATE TABLE property_submission_events` | `ʼevent_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_submission_registrationʼ FOREIGN KEY (ʼregistration_idʼ) REFERENCES ʼproperty_registrationsʼ (ʼregistration_idʼ),` · `CONSTRAINT ʼfk_submission_actorʼ FOREIGN KEY (ʼactor_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L125) | `CREATE TABLE properties` | `ʼproperty_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_prop_ownerʼ FOREIGN KEY (ʼowner_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_prop_registrationʼ FOREIGN KEY (ʼregistration_idʼ) REFERENCES ʼproperty_registrationsʼ (ʼregistration_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L144) | `CREATE TABLE room_types` | `ʼroom_type_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_rt_propertyʼ FOREIGN KEY (ʼproperty_idʼ) REFERENCES ʼpropertiesʼ (ʼproperty_idʼ) ON DELETE CASCADE,` · `CONSTRAINT ʼfk_room_type_availability_actorʼ FOREIGN KEY (ʼavailability_confirmed_byʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L162) | `CREATE TABLE room_type_images` | `ʼimage_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_rti_room_typeʼ FOREIGN KEY (ʼroom_type_idʼ) REFERENCES ʼroom_typesʼ (ʼroom_type_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L170) | `CREATE TABLE room_type_videos` | `ʼvideo_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_rtv_room_typeʼ FOREIGN KEY (ʼroom_type_idʼ) REFERENCES ʼroom_typesʼ (ʼroom_type_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L178) | `CREATE TABLE amenities` | `ʼamenity_idʼ INT AUTO_INCREMENT PRIMARY KEY,` |
| [sql/schema.sql](../sql/schema.sql#L185) | `CREATE TABLE room_type_amenities` | `PRIMARY KEY (ʼroom_type_idʼ, ʼamenity_idʼ),` · `CONSTRAINT ʼfk_rta_room_typeʼ FOREIGN KEY (ʼroom_type_idʼ) REFERENCES ʼroom_typesʼ (ʼroom_type_idʼ) ON DELETE CASCADE,` · `CONSTRAINT ʼfk_rta_amenityʼ FOREIGN KEY (ʼamenity_idʼ) REFERENCES ʼamenitiesʼ (ʼamenity_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L194) | `CREATE TABLE service_categories` | `ʼcategory_idʼ INT AUTO_INCREMENT PRIMARY KEY,` |
| [sql/schema.sql](../sql/schema.sql#L201) | `CREATE TABLE service_registrations` | `ʼregistration_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_sr_userʼ FOREIGN KEY (ʼuser_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_sr_categoryʼ FOREIGN KEY (ʼcategory_idʼ) REFERENCES ʼservice_categoriesʼ (ʼcategory_idʼ),` · `CONSTRAINT ʼfk_sr_reviewerʼ FOREIGN KEY (ʼreviewed_byʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L220) | `CREATE TABLE service_documents` | `ʼdocument_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_sd_registrationʼ FOREIGN KEY (ʼregistration_idʼ) REFERENCES ʼservice_registrationsʼ (ʼregistration_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L231) | `CREATE TABLE services` | `ʼservice_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_srv_providerʼ FOREIGN KEY (ʼprovider_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_srv_categoryʼ FOREIGN KEY (ʼcategory_idʼ) REFERENCES ʼservice_categoriesʼ (ʼcategory_idʼ),` · `CONSTRAINT ʼfk_srv_registrationʼ FOREIGN KEY (ʼregistration_idʼ) REFERENCES ʼservice_registrationsʼ (ʼregistration_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L248) | `CREATE TABLE posts` | `ʼpost_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_posts_authorʼ FOREIGN KEY (ʼauthor_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_posts_reviewerʼ FOREIGN KEY (ʼreviewed_byʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L267) | `CREATE TABLE community_scans` | `ʼidʼ INT AUTO_INCREMENT PRIMARY KEY,` · `UNIQUE KEY ʼuk_community_scan_revisionʼ (ʼpost_idʼ, ʼrevisionʼ),` |
| [sql/schema.sql](../sql/schema.sql#L283) | `CREATE TABLE post_media` | `ʼmedia_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_pm_postʼ FOREIGN KEY (ʼpost_idʼ) REFERENCES ʼpostsʼ (ʼpost_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L295) | `CREATE TABLE roommate_post_details` | `ʼpost_idʼ INT PRIMARY KEY,` · `CONSTRAINT ʼfk_rpd_postʼ FOREIGN KEY (ʼpost_idʼ) REFERENCES ʼpostsʼ (ʼpost_idʼ) ON DELETE CASCADE,` · `CONSTRAINT ʼfk_rpd_propertyʼ FOREIGN KEY (ʼproperty_idʼ) REFERENCES ʼpropertiesʼ (ʼproperty_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L307) | `CREATE TABLE pass_room_post_details` | `ʼpost_idʼ INT PRIMARY KEY,` · `CONSTRAINT ʼfk_prpd_postʼ FOREIGN KEY (ʼpost_idʼ) REFERENCES ʼpostsʼ (ʼpost_idʼ) ON DELETE CASCADE,` · `CONSTRAINT ʼfk_prpd_propertyʼ FOREIGN KEY (ʼproperty_idʼ) REFERENCES ʼpropertiesʼ (ʼproperty_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L320) | `CREATE TABLE pass_item_post_details` | `ʼpost_idʼ INT PRIMARY KEY,` · `CONSTRAINT ʼfk_pipd_postʼ FOREIGN KEY (ʼpost_idʼ) REFERENCES ʼpostsʼ (ʼpost_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L327) | `CREATE TABLE support_requests` | `ʼrequest_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_srq_requesterʼ FOREIGN KEY (ʼrequester_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_srq_propertyʼ FOREIGN KEY (ʼtarget_property_idʼ) REFERENCES ʼpropertiesʼ (ʼproperty_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L341) | `CREATE TABLE support_logs` | `ʼlog_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_sl_requestʼ FOREIGN KEY (ʼrequest_idʼ) REFERENCES ʼsupport_requestsʼ (ʼrequest_idʼ) ON DELETE CASCADE,` · `CONSTRAINT ʼfk_sl_performed_byʼ FOREIGN KEY (ʼperformed_byʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L352) | `CREATE TABLE moderation_logs` | `ʼlog_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_ml_staffʼ FOREIGN KEY (ʼstaff_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L364) | `CREATE TABLE wishlists` | `ʼwishlist_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_wl_userʼ FOREIGN KEY (ʼuser_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ) ON DELETE CASCADE,` · `CONSTRAINT ʼfk_wl_room_typeʼ FOREIGN KEY (ʼroom_type_idʼ) REFERENCES ʼroom_typesʼ (ʼroom_type_idʼ) ON DELETE CASCADE` |
| [sql/schema.sql](../sql/schema.sql#L375) | `CREATE TABLE bookings` | `ʼbooking_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_bk_processorʼ FOREIGN KEY (ʼprocessed_byʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_bk_renterʼ FOREIGN KEY (ʼrenter_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_bk_room_typeʼ FOREIGN KEY (ʼroom_type_idʼ) REFERENCES ʼroom_typesʼ (ʼroom_type_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L393) | `CREATE TABLE viewing_notifications` | `ʼnotification_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_vn_recipientʼ FOREIGN KEY (ʼrecipient_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_vn_bookingʼ FOREIGN KEY (ʼbooking_idʼ) REFERENCES ʼbookingsʼ (ʼbooking_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L408) | `CREATE TABLE comments` | `ʼcomment_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_cm_postʼ FOREIGN KEY (ʼpost_idʼ) REFERENCES ʼpostsʼ (ʼpost_idʼ) ON DELETE CASCADE,` · `CONSTRAINT ʼfk_cm_authorʼ FOREIGN KEY (ʼauthor_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L423) | `CREATE TABLE feedbacks` | `ʼfeedback_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_fb_userʼ FOREIGN KEY (ʼuser_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_fb_propertyʼ FOREIGN KEY (ʼproperty_idʼ) REFERENCES ʼpropertiesʼ (ʼproperty_idʼ)` |
| [sql/schema.sql](../sql/schema.sql#L435) | `CREATE TABLE reports` | `ʼreport_idʼ INT AUTO_INCREMENT PRIMARY KEY,` · `CONSTRAINT ʼfk_rp_reporterʼ FOREIGN KEY (ʼreporter_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ),` · `CONSTRAINT ʼfk_rp_handlerʼ FOREIGN KEY (ʼhandler_idʼ) REFERENCES ʼusersʼ (ʼuser_idʼ)` |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L13) | `CREATE TEMPORARY TABLE tmp_hlrcs_demo_users` | `ordinal INT PRIMARY KEY, name VARCHAR(100), address VARCHAR(255), commune VARCHAR(30),` |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L15) | `INSERT INTO tmp_hlrcs_demo_users` | — |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L18) | `CREATE TEMPORARY TABLE tmp_hlrcs_demo_properties` | `ordinal INT PRIMARY KEY, name VARCHAR(100), address VARCHAR(255), commune VARCHAR(30),` |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L26) | `INSERT INTO tmp_hlrcs_demo_properties` | — |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L54) | `INSERT INTO property_registrations` | — |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L83) | `INSERT INTO properties` | — |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L93) | `CREATE TEMPORARY TABLE tmp_hlrcs_demo_types` | — |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L111) | `INSERT INTO room_types` | — |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L141) | `INSERT INTO rooms` | — |
| [sql/seed-accommodations-demo.sql](../sql/seed-accommodations-demo.sql#L151) | `INSERT INTO moderation_logs` | — |
| [sql/seed-community-reports-demo.sql](../sql/seed-community-reports-demo.sql#L12) | `INSERT INTO posts` | — |
| [sql/seed-community-reports-demo.sql](../sql/seed-community-reports-demo.sql#L25) | `INSERT INTO reports` | — |
| [sql/seed-community-reports-demo.sql](../sql/seed-community-reports-demo.sql#L46) | `INSERT INTO moderation_logs` | — |
| [sql/seed-community-reports-demo.sql](../sql/seed-community-reports-demo.sql#L56) | `INSERT INTO moderation_logs` | — |
| [sql/seed-services-demo.sql](../sql/seed-services-demo.sql#L12) | `CREATE TEMPORARY TABLE demo_services_input` | — |
| [sql/seed-services-demo.sql](../sql/seed-services-demo.sql#L17) | `INSERT INTO demo_services_input` | — |
| [sql/seed-services-demo.sql](../sql/seed-services-demo.sql#L31) | `INSERT INTO service_registrations` | — |
| [sql/seed-services-demo.sql](../sql/seed-services-demo.sql#L40) | `INSERT INTO services` | — |
| [sql/seed-services-pending-demo.sql](../sql/seed-services-pending-demo.sql#L11) | `CREATE TEMPORARY TABLE demo_pending_input` | — |
| [sql/seed-services-pending-demo.sql](../sql/seed-services-pending-demo.sql#L13) | `INSERT INTO demo_pending_input` | — |
| [sql/seed-services-pending-demo.sql](../sql/seed-services-pending-demo.sql#L19) | `INSERT INTO service_registrations` | — |
| [sql/seed-services-pending-demo.sql](../sql/seed-services-pending-demo.sql#L26) | `INSERT INTO service_documents` | — |
| [sql/upgrade-document-metadata.sql](../sql/upgrade-document-metadata.sql) | Đọc trực tiếp script | — |
| [sql/upgrade-registration-status.sql](../sql/upgrade-registration-status.sql#L6) | `ALTER TABLE property_registrations` | — |
