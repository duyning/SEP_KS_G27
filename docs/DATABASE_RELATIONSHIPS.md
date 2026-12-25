# Các quan hệ theo khai báo JPA

Quan hệ có annotation được phân biệt với ID scalar do ứng dụng tự nối. Cột join trong JPA không chứng minh schema đã chạy migration. [Sơ đồ hiện có](ERD.md) và [từ điển](DATABASE_DICTIONARY.md) bổ sung các nhóm khác.

~~~mermaid
erDiagram
  users ||--o{ bookings : "renter"
  room_types ||--o{ bookings : "roomType"
  users |o--o{ bookings : "processedBy"
  users ||--o{ collected_posts : "collectedBy"
  users |o--o{ collected_posts : "publishedBy"
  posts ||--o{ comments : "post"
  users ||--o{ comments : "author"
  users ||--o{ community_comment_reports : "reporter"
  users |o--o{ community_comment_reports : "handler"
  users ||--o{ community_notifications : "recipient"
  users ||--o{ messaging_conversations : "lowUser"
  users ||--o{ messaging_conversations : "highUser"
  messaging_conversations ||--o{ messaging_messages : "conversation"
  users ||--o{ messaging_messages : "sender"
  messaging_messages |o--o{ messaging_messages : "replyTo"
  messaging_messages ||--o{ messaging_attachments : "message"
  users ||--o{ feedbacks : "user"
  properties ||--o{ feedbacks : "property"
  users |o--o{ host_applications : "reviewedBy"
  incident_reports ||--o{ incident_report_attachments : "report"
  incident_reports ||--o{ incident_report_history : "report"
  users ||--o{ moderation_logs : "staff"
~~~

Sơ đồ chọn một phần các liên kết ManyToOne để đọc được trên một màn hình. Nét có vòng tròn ở phía một biểu diễn trường hợp chưa thấy ràng buộc bắt buộc trong annotation. Bảng dưới liệt kê 89 quan hệ nhận diện được.

| Bảng và field | Kiểu quan hệ | Đích | Khai báo |
| --- | --- | --- | --- |
| [bookings.renter](../src/main/java/org/hlrcs/entity/Booking.java#L34) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "renter_id", nullable = false)` |
| [bookings.roomType](../src/main/java/org/hlrcs/entity/Booking.java#L39) | `ManyToOne` | `room_types` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "room_type_id", nullable = false)` |
| [bookings.processedBy](../src/main/java/org/hlrcs/entity/Booking.java#L69) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "processed_by")` |
| [collected_posts.collectedBy](../src/main/java/org/hlrcs/entity/CollectedPost.java#L62) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "collected_by", nullable = false)` |
| [collected_posts.publishedBy](../src/main/java/org/hlrcs/entity/CollectedPost.java#L66) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "published_by")` |
| [comments.post](../src/main/java/org/hlrcs/entity/Comment.java#L33) | `ManyToOne` | `posts` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "post_id", nullable = false)` |
| [comments.author](../src/main/java/org/hlrcs/entity/Comment.java#L38) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "author_id", nullable = false)` |
| [community_comment_reports.reporter](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L46) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reporter_id", nullable = false)` |
| [community_comment_reports.handler](../src/main/java/org/hlrcs/entity/CommunityCommentReport.java#L55) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "handler_id")` |
| [community_notifications.recipient](../src/main/java/org/hlrcs/entity/CommunityNotification.java#L28) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "recipient_id", nullable = false)` |
| [community_report_evidence.report](../src/main/java/org/hlrcs/entity/CommunityReportEvidence.java#L27) | `OneToOne` | `reports` | `@MapsId @OneToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "report_id")` |
| [messaging_conversations.lowUser](../src/main/java/org/hlrcs/entity/DirectConversation.java#L26) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "low_user_id", nullable = false)` |
| [messaging_conversations.highUser](../src/main/java/org/hlrcs/entity/DirectConversation.java#L28) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "high_user_id", nullable = false)` |
| [messaging_messages.conversation](../src/main/java/org/hlrcs/entity/DirectMessage.java#L28) | `ManyToOne` | `messaging_conversations` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "conversation_id", nullable = false)` |
| [messaging_messages.sender](../src/main/java/org/hlrcs/entity/DirectMessage.java#L30) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "sender_id", nullable = false)` |
| [messaging_messages.replyTo](../src/main/java/org/hlrcs/entity/DirectMessage.java#L42) | `ManyToOne` | `messaging_messages` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reply_to_id")` |
| [messaging_attachments.message](../src/main/java/org/hlrcs/entity/DirectMessageAttachment.java#L20) | `ManyToOne` | `messaging_messages` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "message_id", nullable = false)` |
| [feedbacks.user](../src/main/java/org/hlrcs/entity/Feedback.java#L33) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false)` |
| [feedbacks.property](../src/main/java/org/hlrcs/entity/Feedback.java#L38) | `ManyToOne` | `properties` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id", nullable = false)` |
| [host_applications.user](../src/main/java/org/hlrcs/entity/HostApplication.java#L23) | `OneToOne` | `users` | `@OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false)` |
| [host_applications.reviewedBy](../src/main/java/org/hlrcs/entity/HostApplication.java#L43) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reviewed_by")` |
| [host_application_identity.application](../src/main/java/org/hlrcs/entity/HostApplicationIdentity.java#L17) | `OneToOne` | `host_applications` | `@OneToOne(fetch = FetchType.LAZY) @MapsId @JoinColumn(name = "application_id")` |
| [incident_report_attachments.report](../src/main/java/org/hlrcs/entity/IncidentReportAttachment.java#L36) | `ManyToOne` | `incident_reports` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "report_id", nullable = false)` |
| [incident_report_history.report](../src/main/java/org/hlrcs/entity/IncidentReportHistory.java#L32) | `ManyToOne` | `incident_reports` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "report_id", nullable = false)` |
| [moderation_logs.staff](../src/main/java/org/hlrcs/entity/ModerationLog.java#L33) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "staff_id", nullable = false)` |
| [pass_item_post_details.post](../src/main/java/org/hlrcs/entity/PassItemPostDetail.java#L28) | `OneToOne` | `posts` | `@OneToOne(fetch = FetchType.LAZY) @MapsId @JoinColumn(name = "post_id")` |
| [pass_room_post_details.post](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L30) | `OneToOne` | `posts` | `@OneToOne(fetch = FetchType.LAZY) @MapsId @JoinColumn(name = "post_id")` |
| [pass_room_post_details.property](../src/main/java/org/hlrcs/entity/PassRoomPostDetail.java#L36) | `ManyToOne` | `properties` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id")` |
| [posts.author](../src/main/java/org/hlrcs/entity/Post.java#L38) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "author_id", nullable = false)` |
| [posts.reviewer](../src/main/java/org/hlrcs/entity/Post.java#L94) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reviewed_by")` |
| [post_media.post](../src/main/java/org/hlrcs/entity/PostMedia.java#L32) | `ManyToOne` | `posts` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "post_id", nullable = false)` |
| [properties.owner](../src/main/java/org/hlrcs/entity/Property.java#L34) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "owner_id", nullable = false)` |
| [properties.registration](../src/main/java/org/hlrcs/entity/Property.java#L39) | `OneToOne` | `property_registrations` | `@OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "registration_id")` |
| [property_assignment_events.registration](../src/main/java/org/hlrcs/entity/PropertyAssignmentEvent.java#L27) | `ManyToOne` | `property_registrations` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "registration_id", nullable = false)` |
| [property_documents.registration](../src/main/java/org/hlrcs/entity/PropertyDocument.java#L30) | `ManyToOne` | `property_registrations` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "registration_id", nullable = false)` |
| [property_group_attachments.message](../src/main/java/org/hlrcs/entity/PropertyGroupAttachment.java#L30) | `ManyToOne` | `property_group_messages` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "message_id", nullable = false)` |
| [property_group_invitations.group](../src/main/java/org/hlrcs/entity/PropertyGroupInvitation.java#L47) | `ManyToOne` | `property_group_chats` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "group_id", nullable = false)` |
| [property_group_members.group](../src/main/java/org/hlrcs/entity/PropertyGroupMember.java#L47) | `ManyToOne` | `property_group_chats` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "group_id", nullable = false)` |
| [property_group_messages.group](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L46) | `ManyToOne` | `property_group_chats` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "group_id", nullable = false)` |
| [property_group_messages.replyTo](../src/main/java/org/hlrcs/entity/PropertyGroupMessage.java#L86) | `ManyToOne` | `property_group_messages` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reply_to_id")` |
| [property_registrations.user](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L35) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false)` |
| [property_registrations.reviewer](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L84) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reviewed_by")` |
| [property_registrations.assignedStaff](../src/main/java/org/hlrcs/entity/PropertyRegistration.java#L90) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "assigned_staff_id")` |
| [property_submission_events.registration](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L21) | `ManyToOne` | `property_registrations` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "registration_id", nullable = false)` |
| [property_submission_events.actor](../src/main/java/org/hlrcs/entity/PropertySubmissionEvent.java#L23) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "actor_id", nullable = false)` |
| [reports.reporter](../src/main/java/org/hlrcs/entity/Report.java#L39) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reporter_id", nullable = false)` |
| [reports.handler](../src/main/java/org/hlrcs/entity/Report.java#L74) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "handler_id")` |
| [rooms.property](../src/main/java/org/hlrcs/entity/Room.java#L29) | `ManyToOne` | `properties` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id", nullable = false)` |
| [rooms.roomType](../src/main/java/org/hlrcs/entity/Room.java#L32) | `ManyToOne` | `room_types` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "room_type_id", nullable = false)` |
| [room_occupants.tenancy](../src/main/java/org/hlrcs/entity/RoomOccupant.java#L24) | `ManyToOne` | `room_tenancies` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "tenancy_id", nullable = false)` |
| [room_tenancies.occupants](../src/main/java/org/hlrcs/entity/RoomTenancy.java#L84) | `OneToMany` | `room_occupants` | `@OneToMany(mappedBy = "tenancy", cascade = CascadeType.PERSIST) @OrderBy("id ASC")` |
| [room_types.property](../src/main/java/org/hlrcs/entity/RoomType.java#L35) | `ManyToOne` | `properties` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id", nullable = false)` |
| [room_types.availabilityConfirmedBy](../src/main/java/org/hlrcs/entity/RoomType.java#L67) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "availability_confirmed_by")` |
| [room_type_amenities.roomType](../src/main/java/org/hlrcs/entity/RoomTypeAmenity.java#L28) | `ManyToOne` | `room_types` | `@ManyToOne(fetch = FetchType.LAZY) @MapsId("roomTypeId") @JoinColumn(name = "room_type_id", nullable = false)` |
| [room_type_amenities.amenity](../src/main/java/org/hlrcs/entity/RoomTypeAmenity.java#L34) | `ManyToOne` | `amenities` | `@ManyToOne(fetch = FetchType.LAZY) @MapsId("amenityId") @JoinColumn(name = "amenity_id", nullable = false)` |
| [room_type_images.roomType](../src/main/java/org/hlrcs/entity/RoomTypeImage.java#L30) | `ManyToOne` | `room_types` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "room_type_id", nullable = false)` |
| [room_type_videos.roomType](../src/main/java/org/hlrcs/entity/RoomTypeVideo.java#L30) | `ManyToOne` | `room_types` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "room_type_id", nullable = false)` |
| [roommate_post_details.post](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L30) | `OneToOne` | `posts` | `@OneToOne(fetch = FetchType.LAZY) @MapsId @JoinColumn(name = "post_id")` |
| [roommate_post_details.property](../src/main/java/org/hlrcs/entity/RoommatePostDetail.java#L49) | `ManyToOne` | `properties` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "property_id")` |
| [services.provider](../src/main/java/org/hlrcs/entity/Service.java#L34) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "provider_id", nullable = false)` |
| [services.category](../src/main/java/org/hlrcs/entity/Service.java#L39) | `ManyToOne` | `service_categories` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "category_id", nullable = false)` |
| [services.registration](../src/main/java/org/hlrcs/entity/Service.java#L44) | `OneToOne` | `service_registrations` | `@OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "registration_id")` |
| [service_complaints.service](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L23) | `ManyToOne` | `services` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "service_id", nullable = false)` |
| [service_complaints.reporter](../src/main/java/org/hlrcs/entity/ServiceComplaint.java#L26) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reporter_id", nullable = false)` |
| [service_complaint_events.complaint](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L23) | `ManyToOne` | `service_complaints` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "complaint_id", nullable = false)` |
| [service_complaint_events.actor](../src/main/java/org/hlrcs/entity/ServiceComplaintEvent.java#L26) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "actor_id", nullable = false)` |
| [service_documents.registration](../src/main/java/org/hlrcs/entity/ServiceDocument.java#L30) | `ManyToOne` | `service_registrations` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "registration_id", nullable = false)` |
| [service_ratings.service](../src/main/java/org/hlrcs/entity/ServiceRating.java#L27) | `ManyToOne` | `services` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "service_id", nullable = false)` |
| [service_ratings.author](../src/main/java/org/hlrcs/entity/ServiceRating.java#L30) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "author_id", nullable = false)` |
| [service_registrations.user](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L36) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false)` |
| [service_registrations.category](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L41) | `ManyToOne` | `service_categories` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "category_id", nullable = false)` |
| [service_registrations.reviewer](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L91) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "reviewed_by")` |
| [service_registrations.assignedStaff](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L96) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "assigned_staff_id")` |
| [service_registrations.targetService](../src/main/java/org/hlrcs/entity/ServiceRegistration.java#L144) | `ManyToOne` | `services` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "target_service_id")` |
| [service_requests.service](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L25) | `ManyToOne` | `services` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "service_id", nullable = false)` |
| [service_requests.customer](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L28) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "customer_id", nullable = false)` |
| [service_requests.handledBy](../src/main/java/org/hlrcs/entity/ServiceRequest.java#L45) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "handled_by")` |
| [support_logs.request](../src/main/java/org/hlrcs/entity/SupportLog.java#L32) | `ManyToOne` | `support_requests` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "request_id", nullable = false)` |
| [support_logs.performedBy](../src/main/java/org/hlrcs/entity/SupportLog.java#L37) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "performed_by", nullable = false)` |
| [support_requests.requester](../src/main/java/org/hlrcs/entity/SupportRequest.java#L35) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "requester_id", nullable = false)` |
| [support_requests.targetProperty](../src/main/java/org/hlrcs/entity/SupportRequest.java#L40) | `ManyToOne` | `properties` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "target_property_id")` |
| [user_capabilities.user](../src/main/java/org/hlrcs/entity/UserCapability.java#L32) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false)` |
| [user_capabilities.capability](../src/main/java/org/hlrcs/entity/UserCapability.java#L37) | `ManyToOne` | `capabilities` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "capability_id", nullable = false)` |
| [user_notices.recipient](../src/main/java/org/hlrcs/entity/UserNotice.java#L19) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "recipient_id")` |
| [viewing_notifications.recipient](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L38) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "recipient_id", nullable = false)` |
| [viewing_notifications.booking](../src/main/java/org/hlrcs/entity/ViewingNotification.java#L43) | `ManyToOne` | `bookings` | `@ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "booking_id", nullable = false)` |
| [viewing_sms_reminders.booking](../src/main/java/org/hlrcs/entity/ViewingSmsReminder.java#L24) | `OneToOne` | `bookings` | `@MapsId @OneToOne(fetch = FetchType.LAZY) @JoinColumn(name = "booking_id") @OnDelete(action = OnDeleteAction.CASCADE)` |
| [wishlists.user](../src/main/java/org/hlrcs/entity/Wishlist.java#L36) | `ManyToOne` | `users` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "user_id", nullable = false)` |
| [wishlists.roomType](../src/main/java/org/hlrcs/entity/Wishlist.java#L41) | `ManyToOne` | `room_types` | `@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "room_type_id", nullable = false)` |

## ID được nối trong ứng dụng

- deposit_email_deliveries.deposit_id tham chiếu đơn cọc. Dùng mã sự kiện và tiến trình gửi riêng. Xem [mô tả gốc](ENTITY_CATALOG.md).
- [H08078 HostPlanService.activatePurchase](../src/main/java/org/hlrcs/service/HostPlanService.java#L196) lấy thông tin của đơn để cấp gói. Giá và quyền tại thời điểm mua có thể khác cấu hình gói hiện tại.
- [H08631 RentalContractService.activateScheduledContract](../src/main/java/org/hlrcs/service/RentalContractService.java#L587) đối chiếu mã hợp đồng của đợt thuê và mã phòng thay vì chỉ dựa vào ngày thuê.
