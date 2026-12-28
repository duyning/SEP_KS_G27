# HL-RCS — ERD theo JPA hiện tại

Module Google Sheets đã gỡ entity `RoomSheetConnection`; bảng cũ không bị xóa để
bảo toàn lịch sử. `rental_contracts.roster_import_key` là khóa unique nullable của
lần nhập Excel theo phòng. Xem [ROOM_ROSTER_IMPORT.md](ROOM_ROSTER_IMPORT.md).

22/12/2026: `contract_renewals.contract_id` là PK scalar tham chiếu rental_contracts;
room_id/owner_id/tenancy_id cũng là tham chiếu scalar, không thêm JPA association/FK.
Xem [CONTRACT_RENEWALS.md](CONTRACT_RENEWALS.md).

14/12/2026: `deposit_email_deliveries.deposit_id` là tham chiếu scalar tới
`deposit_logs.id`, không thêm FK/JPA association. Snapshot thư và queue retry độc
lập cho từng kết quả/giao dịch; `event_key` unique. Xem [ROOM_DEPOSITS.md](ROOM_DEPOSITS.md).

2026-12-03: thêm host_plans và host_subscriptions, tham chiếu scalar plan_id/host_id, unique nullable active_host_id. Không thêm FK/JPA association. Xem [HOST_FREEMIUM.md](HOST_FREEMIUM.md).

Bổ sung 2026-12-02: `deposit_logs`, `deposit_transaction_logs`, `sepay_connections`.
Chúng dùng scalar IDs tham chiếu nghiệp vụ đến user/property/room/tenancy, **không**
khai báo JPA association hoặc FK mới. `deposit_logs.active_room_id` unique nullable
khóa lượt giữ phòng; `order_code`, `bank_ref_code` unique, và transaction reference
là PK chống ghi nhận delivery lặp. Xem [ROOM_DEPOSITS.md](ROOM_DEPOSITS.md).

Đối chiếu source nhánh DungDT ngày **2026-11-28**. Danh mục bên dưới mô tả snapshot đó và các phần bổ sung trên nhánh tích hợp. Số bảng và cột thực tế phụ thuộc phiên bản triển khai.

## AI hỗ trợ báo cáo bình luận (2026-11-30)

`community_comment_report_analyses.report_id` tham chiếu mềm tới báo cáo bình luận;
post_id/comment_id giữ định danh nguồn. Không thêm foreign key để bản phân tích
không cản trở luồng xóa nội dung. Bảng chỉ lưu đề xuất, trạng thái và phiên bản
phân tích; không thay quan hệ quyền sở hữu hoặc quyết định xử lý báo cáo.
Xem [quy tắc và vận hành](COMMUNITY_COMMENT_REPORT_AI.md).

## Báo cáo bình luận (2026-11-29)

```mermaid
erDiagram
    users ||--o{ community_comment_reports : reporter
    users |o--o{ community_comment_reports : handler
```

commentId/postId là tham chiếu mềm giữ snapshot sau khi tác giả xóa nội dung.
Comment lưu hiddenAt/hiddenBy/hiddenReason. Xem [luồng báo cáo bình luận](COMMUNITY_COMMENT_REPORTS.md).


2026-11-29: `bookings` có các cột đề xuất giờ (không có entity quan hệ mới);
`bookings ||--o| viewing_sms_reminders` qua PK/FK booking_id, ON DELETE CASCADE.
Unique notification theo `(booking_id,event_key,occurrence)`. Xem [giờ rảnh](VIEWING_AVAILABILITY.md).

2026-11-27: `registration_otps.provider_reference` VARCHAR(160) nullable là tham chiếu
SMS bên ngoài, không có FK hoặc quan hệ entity mới; đăng ký SĐT dùng eSMS thay Zalo.

2026-11-27: `password_reset_challenges` là bảng challenge tạm, PK SHA-256 định danh,
lưu `userId`/`sessionVersion` snapshot và BCrypt hash cùng thời hạn/bộ đếm.
Không có quan hệ JPA/FK tới User; xem [Password Recovery](PASSWORD_RECOVERY.md).

## Nhắn tin dùng chung (2026-11-25)

```mermaid
erDiagram
    users ||--o{ messaging_conversations : low_member
    users ||--o{ messaging_conversations : high_member
    messaging_conversations ||--o{ messaging_messages : contains
    users ||--o{ messaging_messages : sender
    messaging_messages |o--o{ messaging_messages : replied_to
    messaging_messages ||--o{ messaging_attachments : contains
```

Context bài viết là tham chiếu mềm để xóa/ẩn bài không xóa lịch sử chat.
Chi tiết trường và index: [MESSAGING.md](MESSAGING.md).


Node là tên bảng. Cạnh chỉ biểu diễn quan hệ JPA và element collection; ID scalar không tạo cạnh FK. `||` = đúng một, `|o` = không hoặc một, `o{` = không hoặc nhiều. Với quan hệ to-one, optionality lấy từ `nullable=false`, `optional=false` hoặc `@MapsId`; mặc định là optional. Các thuộc tính và index đầy đủ ở [ENTITY_CATALOG.md](ENTITY_CATALOG.md). Quan hệ ngược `mappedBy` không lặp cạnh đã có từ phía sở hữu.

## Tài khoản và quyền

```mermaid
erDiagram
    users {
        int user_id PK
    }
    capabilities {
        int capability_id PK
    }
    user_capabilities {
        int user_capability_id PK
    }
    registration_otps {
        string id PK
    }
    phone_verifications {
        int user_id PK
    }
    user_notices {
        bigint id PK
    }
    users ||--o{ user_capabilities : user
    capabilities ||--o{ user_capabilities : capability
    users ||--o{ user_notices : recipient
```

## Nhà trọ và xác minh

```mermaid
erDiagram
    host_applications {
        int id PK
    }
    host_application_identity {
        int application_id PK
    }
    properties {
        int property_id PK
    }
    property_registrations {
        int registration_id PK
    }
    property_documents {
        int document_id PK
    }
    property_assignment_events {
        bigint event_id PK
    }
    property_submission_events {
        int event_id PK
    }
    verification_assignment_queue {
        int id PK
    }
    users ||--o| host_applications : user
    users |o--o{ host_applications : reviewedBy
    host_applications ||--o| host_application_identity : application
    users ||--o{ properties : owner
    property_registrations |o--o| properties : registration
    users ||--o{ property_registrations : user
    users |o--o{ property_registrations : reviewer
    users |o--o{ property_registrations : assignedStaff
    property_registrations ||--o{ property_documents : registration
    property_registrations ||--o{ property_assignment_events : registration
    property_registrations ||--o{ property_submission_events : registration
    users ||--o{ property_submission_events : actor
```

## Phòng và lịch xem

```mermaid
erDiagram
    rooms {
        int room_id PK
    }
    room_types {
        int room_type_id PK
    }
    room_type_images {
        int image_id PK
    }
    room_type_videos {
        int video_id PK
    }
    room_type_amenities {
        int room_type_id PK
        int amenity_id PK
    }
    amenities {
        int amenity_id PK
    }
    wishlists {
        int wishlist_id PK
    }
    bookings {
        int booking_id PK
    }
    viewing_notifications {
        int notification_id PK
    }
    properties ||--o{ rooms : property
    room_types ||--o{ rooms : roomType
    properties ||--o{ room_types : property
    users |o--o{ room_types : availabilityConfirmedBy
    room_types ||--o{ room_type_images : roomType
    room_types ||--o{ room_type_videos : roomType
    room_types ||--o{ room_type_amenities : roomType
    amenities ||--o{ room_type_amenities : amenity
    users ||--o{ wishlists : user
    room_types ||--o{ wishlists : roomType
    users ||--o{ bookings : renter
    room_types ||--o{ bookings : roomType
    users |o--o{ bookings : processedBy
    users ||--o{ viewing_notifications : recipient
    bookings ||--o{ viewing_notifications : booking
```

## Thuê phòng và hóa đơn

```mermaid
erDiagram
    rental_contracts {
        bigint id PK
    }
    room_tenancies {
        bigint id PK
    }
    room_occupants {
        bigint id PK
    }
    room_utility_readings {
        bigint id PK
    }
    room_bills {
        bigint id PK
    }
    room_bill_payments {
        bigint id PK
    }
    room_tenancies ||--o{ room_occupants : tenancy
```

## Dịch vụ

```mermaid
erDiagram
    services {
        int service_id PK
    }
    service_categories {
        int category_id PK
    }
    service_registrations {
        int registration_id PK
    }
    service_documents {
        int document_id PK
        string document_type "nullable: ID_CARD_FRONT / ID_CARD_BACK"
    }
    service_requests {
        int request_id PK
    }
    service_ratings {
        int rating_id PK
    }
    service_complaints {
        int complaint_id PK
    }
    service_complaint_events {
        int event_id PK
    }
    users ||--o{ services : provider
    service_categories ||--o{ services : category
    service_registrations |o--o| services : registration
    users ||--o{ service_registrations : user
    service_categories ||--o{ service_registrations : category
    users |o--o{ service_registrations : reviewer
    users |o--o{ service_registrations : assignedStaff
    services |o--o{ service_registrations : targetService
    service_registrations ||--o{ service_registration_images : additionalImages
    service_registrations ||--o{ service_documents : registration
    services ||--o{ service_requests : service
    users ||--o{ service_requests : customer
    users |o--o{ service_requests : handledBy
    services ||--o{ service_ratings : service
    users ||--o{ service_ratings : author
    service_ratings ||--o{ service_rating_images : images
    services ||--o{ service_complaints : service
    users ||--o{ service_complaints : reporter
    service_complaints ||--o{ service_complaint_images : images
    service_complaints ||--o{ service_complaint_events : complaint
    users ||--o{ service_complaint_events : actor
    service_complaint_events ||--o{ service_complaint_event_images : images
```

## Cộng đồng và kiểm duyệt

```mermaid
erDiagram
    posts {
        int post_id PK
    }
    post_media {
        int media_id PK
    }
    roommate_post_details {
        int post_id PK
    }
    pass_room_post_details {
        int post_id PK
    }
    pass_item_post_details {
        int post_id PK
    }
    comments {
        int comment_id PK
    }
    community_notifications {
        int notification_id PK
    }
    community_scans {
        int id PK
    }
    community_report_analyses {
        int report_id PK
    }
    community_report_evidence {
        int report_id PK
    }
    collected_posts {
        bigint id PK
    }
    reports {
        int report_id PK
    }
    feedbacks {
        int feedback_id PK
    }
    moderation_logs {
        int log_id PK
    }
    support_requests {
        int request_id PK
    }
    support_logs {
        int log_id PK
    }
    users ||--o{ posts : author
    users |o--o{ posts : reviewer
    posts ||--o{ post_media : post
    posts ||--o| roommate_post_details : post
    properties |o--o{ roommate_post_details : property
    posts ||--o| pass_room_post_details : post
    properties |o--o{ pass_room_post_details : property
    posts ||--o| pass_item_post_details : post
    posts ||--o{ comments : post
    users ||--o{ comments : author
    users ||--o{ community_notifications : recipient
    reports ||--o| community_report_evidence : report
    collected_posts ||--o{ collected_post_images : images
    users ||--o{ collected_posts : collectedBy
    users |o--o{ collected_posts : publishedBy
    users ||--o{ reports : reporter
    users |o--o{ reports : handler
    users ||--o{ feedbacks : user
    properties ||--o{ feedbacks : property
    users ||--o{ moderation_logs : staff
    users ||--o{ support_requests : requester
    properties |o--o{ support_requests : targetProperty
    support_requests ||--o{ support_logs : request
    users ||--o{ support_logs : performedBy
```

## ID scalar và phạm vi sơ đồ

`RentalContract`, `RoomTenancy`, `RoomBill` và các entity khác có ID snapshot/scalar: xem từng field trong catalog. Không vẽ chúng như FK nếu nguồn không khai báo quan hệ. Ràng buộc unique như activeRoomId/contractId và quy tắc transaction nằm trong annotation/service, không được suy ra chỉ từ đường nối ERD.

Bảng ảnh từ `ServiceImage` và các element collection được thể hiện bằng cạnh collection; `ServiceImage` không phải entity độc lập. Không suy rằng xóa node sẽ cascade: kiểm tra annotation cascade và logic soft delete trước khi thay đổi.
