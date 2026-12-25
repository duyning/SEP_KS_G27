# Ma trận quyền theo API

Đọc lần lượt quy tắc lọc, annotation, rồi điều kiện sở hữu trong service. Công khai ở bộ lọc chỉ có nghĩa request có thể qua bước này. Dấu trống không có nghĩa cấp quyền. Chủ tài nguyên, người tham gia, khả năng MANAGE_SERVICE và role độc lập. Xem [quyền theo giao diện](ROUTE_MAPPING.md), [xử lý phiên](AUTHENTICATION_FLOW.md) và [quy tắc quyền](AUTHORIZATION_FLOW.md).

## AccommodationController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00001 POST /api/properties/recommendations](../src/main/java/org/hlrcs/controller/AccommodationController.java#L46) | Đã xác thực | — | — | `E00045` |
| [A00002 GET /api/properties/location/nearby](../src/main/java/org/hlrcs/controller/AccommodationController.java#L60) | Công khai ở bộ lọc | — | `remember` | `E00462` · `E00468` |
| [A00003 GET /api/properties/location/search](../src/main/java/org/hlrcs/controller/AccommodationController.java#L73) | Công khai ở bộ lọc | — | `remember` | — |
| [A00004 GET /api/properties/location/place](../src/main/java/org/hlrcs/controller/AccommodationController.java#L89) | Công khai ở bộ lọc | — | — | `E02091` · `E02093` |
| [A00005 GET /api/properties/location/reverse](../src/main/java/org/hlrcs/controller/AccommodationController.java#L102) | Công khai ở bộ lọc | — | `remember` | `E02094` · `E02129` · `E03391` · `E03410` |
| [A00006 GET /api/properties/search](../src/main/java/org/hlrcs/controller/AccommodationController.java#L118) | Công khai ở bộ lọc | — | — | — |
| [A00007 GET /api/properties/{propertyId}/room-types/{roomTypeId}](../src/main/java/org/hlrcs/controller/AccommodationController.java#L150) | Công khai ở bộ lọc | — | — | — |
| [A00008 GET /api/properties/{propertyId}/room-types/{roomTypeId}/images/{imageId}](../src/main/java/org/hlrcs/controller/AccommodationController.java#L164) | Công khai ở bộ lọc | — | — | — |
| [A00009 GET /api/properties/{propertyId}/room-types/{roomTypeId}/details](../src/main/java/org/hlrcs/controller/AccommodationController.java#L179) | Công khai ở bộ lọc | — | — | — |

## AdminOverviewController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00010 GET /api/admin/dashboard](../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L39) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00011 GET /api/admin/accounts](../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L49) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00012 POST /api/admin/accounts/staff](../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L60) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | `principal.getUser` · `principal.getUserId` · `principal.getSessionVersion` | `E02656` |
| [A00013 PATCH /api/admin/accounts/{userId}/status](../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L77) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | `principal.getUser` · `principal.getUserId` · `principal.getSessionVersion` | `E02634` |
| [A00014 GET /api/admin/assignments](../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L93) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00015 GET /api/admin/activity](../src/main/java/org/hlrcs/controller/AdminOverviewController.java#L103) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |

## AuthController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00016 POST /api/auth/register/otp/send](../src/main/java/org/hlrcs/controller/AuthController.java#L54) | Công khai ở bộ lọc | — | — | `E02389` |
| [A00017 POST /api/auth/register/otp/verify](../src/main/java/org/hlrcs/controller/AuthController.java#L68) | Công khai ở bộ lọc | — | — | `E02391` · `E02392` |
| [A00018 POST /api/auth/register](../src/main/java/org/hlrcs/controller/AuthController.java#L82) | Công khai ở bộ lọc | — | — | `E02386` |
| [A00019 POST /api/auth/login](../src/main/java/org/hlrcs/controller/AuthController.java#L99) | Công khai ở bộ lọc | — | — | `E02376` |
| [A00020 POST /api/auth/google](../src/main/java/org/hlrcs/controller/AuthController.java#L114) | Công khai ở bộ lọc | — | — | `E02382` |
| [A00021 POST /api/auth/logout](../src/main/java/org/hlrcs/controller/AuthController.java#L129) | Công khai ở bộ lọc | — | — | — |
| [A00022 GET /api/auth/me](../src/main/java/org/hlrcs/controller/AuthController.java#L143) | Công khai ở bộ lọc | — | — | — |
| [A00023 PUT /api/auth/profile](../src/main/java/org/hlrcs/controller/AuthController.java#L158) | Công khai ở bộ lọc | — | — | `E03762` · `E03772` · `E04619` · `E05801` |
| [A00024 PUT /api/auth/change-password](../src/main/java/org/hlrcs/controller/AuthController.java#L173) | Công khai ở bộ lọc | — | — | `E02526` · `E02579` · `E04619` · `E05793` |

## BankDirectoryController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00025 GET /api/banks](../src/main/java/org/hlrcs/controller/BankDirectoryController.java#L35) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | — | `E01853` · `E01923` · `E01925` · `E01931` |
| [A00026 POST /api/banks/sync](../src/main/java/org/hlrcs/controller/BankDirectoryController.java#L51) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | — |

## BankWebhookController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00027 POST /api/webhooks/bank-reconciliation/{propertyId}](../src/main/java/org/hlrcs/controller/BankWebhookController.java#L34) | Công khai ở bộ lọc | — | `tx.setOwnerId` · `cfg.getOwnerId` | — |

## CollectedPostController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00028 GET /api/public/collected-posts](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L35) | Công khai ở bộ lọc | — | — | — |
| [A00029 GET /api/staff/collected-posts](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L48) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | — | — |
| [A00030 POST /api/staff/collected-posts/scrape](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L63) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | `auth.getCurrentUser` | `E03485` |
| [A00031 POST /api/staff/collected-posts/publish](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L79) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | `auth.getCurrentUser` | `E03491` · `E03494` |
| [A00032 POST /api/staff/collected-posts/unpublish](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L90) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | `auth.getCurrentUser` | `E03491` · `E03494` |
| [A00033 DELETE /api/staff/collected-posts/{id}](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L102) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | — | `E03498` |
| [A00034 GET /api/staff/collected-posts/auth/status](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L112) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | — | `E03487` · `E03488` |
| [A00035 POST /api/staff/collected-posts/auth/login](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L122) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | — | `E03487` · `E03488` |
| [A00036 POST /api/staff/collected-posts/auth/cancel](../src/main/java/org/hlrcs/controller/CollectedPostController.java#L132) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | — | `E03487` · `E03488` |

## CommunityCommentController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00037 GET /api/community/posts/{postId}/comments](../src/main/java/org/hlrcs/controller/CommunityCommentController.java#L46) | Công khai ở bộ lọc | — | — | — |
| [A00038 POST /api/community/posts/{postId}/comments](../src/main/java/org/hlrcs/controller/CommunityCommentController.java#L62) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E00112` · `E03331` |
| [A00039 GET /api/community/posts/{postId}/comments/{commentId}/replies](../src/main/java/org/hlrcs/controller/CommunityCommentController.java#L79) | Công khai ở bộ lọc | — | — | — |
| [A00040 POST /api/community/posts/{postId}/comments/{commentId}/replies](../src/main/java/org/hlrcs/controller/CommunityCommentController.java#L95) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E00123` · `E03331` |
| [A00041 PUT /api/community/posts/{postId}/comments/{commentId}](../src/main/java/org/hlrcs/controller/CommunityCommentController.java#L113) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E00132` |
| [A00042 PUT /api/community/posts/{postId}/comments/{commentId}/hidden](../src/main/java/org/hlrcs/controller/CommunityCommentController.java#L133) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E00136` · `E00143` |
| [A00043 DELETE /api/community/posts/{postId}/comments/{commentId}](../src/main/java/org/hlrcs/controller/CommunityCommentController.java#L151) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E00138` |

## CommunityCommentHistoryController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00044 GET /api/community/posts/{postId}/comments/{commentId}/history](../src/main/java/org/hlrcs/controller/CommunityCommentHistoryController.java#L26) | Công khai ở bộ lọc | — | `auth.getCurrentUserOrNull` | — |

## CommunityCommentReportController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00045 GET /api/admin/community/comment-reports/{id}/ai](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L37) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00046 POST /api/admin/community/comment-reports/{id}/ai/retry](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L50) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00047 GET /api/admin/community/comment-reports/context/{postId}/comments](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L64) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | `auth.getCurrentUser` | — |
| [A00048 POST /api/community/posts/{postId}/comments/{commentId}/reports](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L81) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | — | `E00072` |
| [A00049 GET /api/admin/community/comment-reports](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L96) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00050 GET /api/admin/community/comment-reports/posts](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L111) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00051 GET /api/admin/community/comment-reports/stats](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L124) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00052 GET /api/admin/community/comment-reports/{id}](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L136) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00053 POST /api/admin/community/comment-reports/{id}/decision](../src/main/java/org/hlrcs/controller/CommunityCommentReportController.java#L148) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | `E02457` |

## CommunityController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00054 GET /api/community/posts/feed](../src/main/java/org/hlrcs/controller/CommunityController.java#L39) | Công khai ở bộ lọc | — | `auth.getCurrentUser` | — |
| [A00055 GET /api/community/posts/mine/feed](../src/main/java/org/hlrcs/controller/CommunityController.java#L56) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00056 GET /api/community/posts/mine/count](../src/main/java/org/hlrcs/controller/CommunityController.java#L74) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00057 GET /api/community/posts/feed/{id}](../src/main/java/org/hlrcs/controller/CommunityController.java#L86) | Công khai ở bộ lọc | — | `auth.getCurrentUser` | — |
| [A00058 GET /api/community/posts/mine/feed/{id}](../src/main/java/org/hlrcs/controller/CommunityController.java#L100) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00059 GET /api/community/posts](../src/main/java/org/hlrcs/controller/CommunityController.java#L114) | Công khai ở bộ lọc | — | — | — |
| [A00060 GET /api/community/posts/mine](../src/main/java/org/hlrcs/controller/CommunityController.java#L126) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00061 POST /api/community/posts](../src/main/java/org/hlrcs/controller/CommunityController.java#L139) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E03202` |
| [A00062 PUT /api/community/posts/{id}](../src/main/java/org/hlrcs/controller/CommunityController.java#L155) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E03202` |
| [A00063 POST /api/community/posts](../src/main/java/org/hlrcs/controller/CommunityController.java#L170) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E03202` |
| [A00064 PUT /api/community/posts/{id}](../src/main/java/org/hlrcs/controller/CommunityController.java#L188) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E03202` |
| [A00065 GET /api/community/posts/{id}/images/{imageId}](../src/main/java/org/hlrcs/controller/CommunityController.java#L205) | Công khai ở bộ lọc | — | — | — |
| [A00066 GET /api/community/posts/{id}/videos/{videoId}](../src/main/java/org/hlrcs/controller/CommunityController.java#L221) | Công khai ở bộ lọc | — | `auth.getCurrentUser` | — |
| [A00067 DELETE /api/community/posts/{id}](../src/main/java/org/hlrcs/controller/CommunityController.java#L239) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E03199` |

## CommunityModerationController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00068 GET /api/staff/community/posts/auto-moderation](../src/main/java/org/hlrcs/controller/CommunityModerationController.java#L42) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')") + @PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00069 PUT /api/staff/community/posts/auto-moderation](../src/main/java/org/hlrcs/controller/CommunityModerationController.java#L57) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')") + @PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00070 GET /api/staff/community/posts](../src/main/java/org/hlrcs/controller/CommunityModerationController.java#L75) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | — | — |
| [A00071 GET /api/staff/community/posts/{id}](../src/main/java/org/hlrcs/controller/CommunityModerationController.java#L88) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | — | — |
| [A00072 POST /api/staff/community/posts/{id}/review](../src/main/java/org/hlrcs/controller/CommunityModerationController.java#L101) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `auth.getCurrentUser` | `E01180` · `E03508` · `E03511` |

## CommunityNotificationController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00073 GET /api/community/notifications](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L29) | Đã xác thực | — | — | — |
| [A00074 GET /api/community/notifications/unread-count](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L42) | Đã xác thực | — | — | — |
| [A00075 PUT /api/community/notifications/{id}/read](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L53) | Đã xác thực | — | `owned` | `E00090` · `E00091` · `E00095` · `E00096` |
| [A00076 PUT /api/community/notifications/read-all](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L63) | Đã xác thực | — | — | `E00090` · `E00091` · `E00095` · `E00096` |
| [A00077 DELETE /api/community/notifications/read](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L73) | Đã xác thực | — | — | `E00090` · `E00091` · `E00095` · `E00096` |
| [A00078 GET /api/community/notifications/{id}/destination](../src/main/java/org/hlrcs/controller/CommunityNotificationController.java#L84) | Đã xác thực | — | `owned` | `E00090` · `E00091` · `E00095` · `E00096` |

## CommunityRealtimeController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00079 GET /api/community/events](../src/main/java/org/hlrcs/controller/CommunityRealtimeController.java#L37) | Công khai ở bộ lọc | — | `auth.getCurrentUser` | — |

## CommunityReportAiController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00080 GET /api/admin/community/reports/{id}/ai](../src/main/java/org/hlrcs/controller/CommunityReportAiController.java#L29) | ADMIN | — | — | — |
| [A00081 POST /api/admin/community/reports/{id}/ai](../src/main/java/org/hlrcs/controller/CommunityReportAiController.java#L40) | ADMIN | — | — | — |

## CommunityReportController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00082 POST /api/community/posts/{postId}/reports](../src/main/java/org/hlrcs/controller/CommunityReportController.java#L38) | Đã xác thực | — | — | `E00209` |
| [A00083 GET /api/community/reports/mine](../src/main/java/org/hlrcs/controller/CommunityReportController.java#L54) | Đã xác thực | — | — | — |
| [A00084 GET /api/admin/community/reports](../src/main/java/org/hlrcs/controller/CommunityReportController.java#L68) | ADMIN | — | — | — |
| [A00085 GET /api/admin/community/reports/{id}](../src/main/java/org/hlrcs/controller/CommunityReportController.java#L83) | ADMIN | — | — | — |
| [A00086 GET /api/admin/community/reports/stats](../src/main/java/org/hlrcs/controller/CommunityReportController.java#L96) | ADMIN | — | — | — |
| [A00087 POST /api/admin/community/reports/{id}/decision](../src/main/java/org/hlrcs/controller/CommunityReportController.java#L110) | ADMIN | — | — | `E02485` |
| [A00088 GET /api/admin/community/reports/{id}/evidence](../src/main/java/org/hlrcs/controller/CommunityReportController.java#L124) | ADMIN | — | — | — |

## FavoriteController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00089 GET /api/favorites](../src/main/java/org/hlrcs/controller/FavoriteController.java#L50) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | — |
| [A00090 GET /api/favorites/state](../src/main/java/org/hlrcs/controller/FavoriteController.java#L63) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | — |
| [A00091 GET /api/favorites/{id}](../src/main/java/org/hlrcs/controller/FavoriteController.java#L76) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | — |
| [A00092 POST /api/favorites](../src/main/java/org/hlrcs/controller/FavoriteController.java#L87) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | — |
| [A00093 DELETE /api/favorites/{id}](../src/main/java/org/hlrcs/controller/FavoriteController.java#L98) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | — |

## GoogleBrowserSignInController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00094 POST /api/auth/google/mobile/start](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L60) | Công khai ở bộ lọc | — | — | — |
| [A00095 POST /api/auth/google/mobile/redeem](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L74) | Công khai ở bộ lọc | — | — | — |
| [A00096 GET /api/auth/google/mobile/browser](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L86) | Công khai ở bộ lọc | — | — | — |
| [A00097 GET /api/auth/google/mobile/browser/script](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L103) | Công khai ở bộ lọc | — | — | — |
| [A00098 POST /api/auth/google/mobile/browser/options](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L117) | Công khai ở bộ lọc | — | — | — |
| [A00099 POST /api/auth/google/mobile/browser/complete](../src/main/java/org/hlrcs/controller/GoogleBrowserSignInController.java#L131) | Công khai ở bộ lọc | — | — | — |

## HostApplicationController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00100 GET /api/host-applications/current](../src/main/java/org/hlrcs/controller/HostApplicationController.java#L29) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00101 GET /api/host-applications/{id}/identity-image](../src/main/java/org/hlrcs/controller/HostApplicationController.java#L39) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00102 POST /api/host-applications](../src/main/java/org/hlrcs/controller/HostApplicationController.java#L55) | Đã xác thực | `@PreAuthorize("isAuthenticated()") + @PreAuthorize("hasRole('USER')")` | `auth.getCurrentUser` | `E02412` |
| [A00103 GET /api/host-applications](../src/main/java/org/hlrcs/controller/HostApplicationController.java#L65) | Đã xác thực | `@PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | — | — |
| [A00104 GET /api/host-applications/{id}](../src/main/java/org/hlrcs/controller/HostApplicationController.java#L75) | Đã xác thực | `@PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | — | — |
| [A00105 POST /api/host-applications/{id}/review](../src/main/java/org/hlrcs/controller/HostApplicationController.java#L85) | Đã xác thực | `@PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | `auth.getCurrentUser` · `owner.getRole` · `owner.getStatus` · `owner.setRole` | `E03544` · `E03553` |

## HostBankAccountController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00106 GET /api/host/bank-accounts](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L42) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` | — |
| [A00107 GET /api/host/payment-accounts](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L42) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` | `E01849` · `E01855` · `E01922` · `E01927` · `E01929` · `E01933` · `E01942` |
| [A00108 POST /api/host/bank-accounts](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L57) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `qrAssetService.requireOwnedAsset` · `resolveOwnedProperties` | — |
| [A00109 POST /api/host/payment-accounts](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L57) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `qrAssetService.requireOwnedAsset` · `resolveOwnedProperties` | `E01855` · `E01933` |
| [A00110 GET /api/host/bank-accounts/{id}](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L73) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | — |
| [A00111 GET /api/host/payment-accounts/{id}](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L73) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | `E01924` · `E01925` |
| [A00112 PUT /api/host/bank-accounts/{id}](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L88) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` · `qrAssetService.requireOwnedAsset` · `resolveOwnedProperties` | — |
| [A00113 PUT /api/host/payment-accounts/{id}](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L88) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` · `qrAssetService.requireOwnedAsset` · `resolveOwnedProperties` | `E01855` · `E01933` |
| [A00114 PATCH /api/host/bank-accounts/{id}/default](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L105) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | — |
| [A00115 PATCH /api/host/payment-accounts/{id}/default](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L105) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | `E01927` |
| [A00116 PATCH /api/host/bank-accounts/{id}/deactivate](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L120) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | — |
| [A00117 PATCH /api/host/payment-accounts/{id}/deactivate](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L120) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | `E01942` |
| [A00118 DELETE /api/host/bank-accounts/{id}](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L137) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | — |
| [A00119 DELETE /api/host/payment-accounts/{id}](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L137) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | — |
| [A00120 GET /api/host/bank-accounts/{id}/qr-preview](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L154) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | — |
| [A00121 GET /api/host/payment-accounts/{id}/qr-preview](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L154) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwned` | — |
| [A00122 POST /api/host/bank-accounts/qr-preview](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L169) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00123 POST /api/host/payment-accounts/qr-preview](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L169) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | `E01875` · `E01881` |
| [A00124 POST /api/host/bank-accounts/qr-upload](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L185) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00125 POST /api/host/payment-accounts/qr-upload](../src/main/java/org/hlrcs/controller/HostBankAccountController.java#L185) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | `E01862` |

## HostBillingSettingsController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00126 GET /api/host/billing-settings](../src/main/java/org/hlrcs/controller/HostBillingSettingsController.java#L36) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `ownedProperty` · `configs.findByPropertyIdAndOwnerId` · `transactions.countByPropertyIdAndOwnerIdAndStatus` · `transactions.findTop50ByPropertyIdAndOwnerIdOrderByReceivedAtDescIdDesc` | — |
| [A00127 PUT /api/host/billing-settings](../src/main/java/org/hlrcs/controller/HostBillingSettingsController.java#L51) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `ownedProperty` · `configs.findByPropertyIdAndOwnerId` · `created.setOwnerId` | — |
| [A00128 POST /api/host/billing-settings/transactions/{txId}/assign](../src/main/java/org/hlrcs/controller/HostBillingSettingsController.java#L69) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `transactions.findByIdAndOwnerId` · `bills.findByIdAndOwnerId` | — |

## HostDashboardController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00129 GET /api/host/dashboard](../src/main/java/org/hlrcs/controller/HostDashboardController.java#L38) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `bookings.findTop5ByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc` · `bookings.countByRoomType_Property_Owner_UserIdAndStatus` | — |
| [A00130 GET /api/host/post-templates](../src/main/java/org/hlrcs/controller/HostDashboardController.java#L53) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` | — |

## HostInvoicePaymentSettingsController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00131 GET /api/host/invoice-payment-settings](../src/main/java/org/hlrcs/controller/HostInvoicePaymentSettingsController.java#L34) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00132 PUT /api/host/invoice-payment-settings](../src/main/java/org/hlrcs/controller/HostInvoicePaymentSettingsController.java#L49) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00133 POST /api/host/invoice-payment-settings/reset](../src/main/java/org/hlrcs/controller/HostInvoicePaymentSettingsController.java#L65) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |

## HostOnboardingController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00134 GET /api/host-onboarding/current](../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L40) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST')")` | `auth.getCurrentUser` | `E00360` · `E02514` |
| [A00135 POST /api/host-onboarding](../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L51) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST')")` | `auth.getCurrentUser` · `owner.getStatus` · `owner.getRole` · `owner.getUserId` | — |
| [A00136 POST /api/host-onboarding/location/resolve](../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L67) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST')")` | `remember` | — |
| [A00137 POST /api/host-onboarding/location/resolve-mobile](../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L78) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST')")` | — | — |
| [A00138 GET /api/host-onboarding/{id}/edit](../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L93) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST')")` | `onboarding.requireOwned` · `auth.getCurrentUser` · `owned` | `E00358` · `E02515` |
| [A00139 POST /api/host-onboarding/{id}/resubmit](../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L104) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST')")` | `onboarding.requireOwned` · `auth.getCurrentUser` · `owner.getUserId` · `ownership.isEmpty` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` | — |
| [A00140 GET /api/host-onboarding/photos/{id}](../src/main/java/org/hlrcs/controller/HostOnboardingController.java#L121) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST')")` | `requireOwned` · `authService.getCurrentUser` | — |

## HostPaymentSubmissionController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00141 GET /api/host/payment-submissions](../src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java#L40) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` | — |
| [A00142 GET /api/host/payment-submissions/{id}](../src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java#L58) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `owned` | — |
| [A00143 POST /api/host/payment-submissions/{id}/confirm](../src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java#L73) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` | — |
| [A00144 POST /api/host/payment-submissions/{id}/reject](../src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java#L91) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` | — |
| [A00145 POST /api/host/invoices/{id}/payments](../src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java#L109) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` | — |
| [A00146 GET /api/host/invoices/{id}/payments](../src/main/java/org/hlrcs/controller/HostPaymentSubmissionController.java#L126) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `owned` · `auth.getCurrentUser` | — |

## HostPlanController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00147 GET /api/admin/host-plan-hosts](../src/main/java/org/hlrcs/controller/HostPlanController.java#L32) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00148 GET /api/host/plans](../src/main/java/org/hlrcs/controller/HostPlanController.java#L42) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | `E00372` · `E00379` |
| [A00149 GET /api/host/plan](../src/main/java/org/hlrcs/controller/HostPlanController.java#L54) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `plans.accessStatus` · `auth.getCurrentUser` · `access` · `rooms.countByProperty_Owner_UserId` | — |
| [A00150 GET /api/admin/host-plans/overview](../src/main/java/org/hlrcs/controller/HostPlanController.java#L64) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | `access` | — |
| [A00151 GET /api/admin/host-plans](../src/main/java/org/hlrcs/controller/HostPlanController.java#L74) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00152 POST /api/admin/host-plans](../src/main/java/org/hlrcs/controller/HostPlanController.java#L84) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00153 POST /api/admin/host-plans/description](../src/main/java/org/hlrcs/controller/HostPlanController.java#L95) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | `auth.getCurrentUser` | `E01245` |
| [A00154 PUT /api/admin/host-plans/{id}](../src/main/java/org/hlrcs/controller/HostPlanController.java#L109) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | — | — |
| [A00155 GET /api/admin/hosts/{id}/plan](../src/main/java/org/hlrcs/controller/HostPlanController.java#L120) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | `plans.access` · `freeAccess` · `legacyAccess` | — |
| [A00156 POST /api/admin/hosts/{id}/plan](../src/main/java/org/hlrcs/controller/HostPlanController.java#L131) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | `owner.getRole` · `owner.getStatus` · `auth.getCurrentUser` · `access` | — |
| [A00157 DELETE /api/admin/hosts/{id}/plan](../src/main/java/org/hlrcs/controller/HostPlanController.java#L142) | ADMIN | `@PreAuthorize("hasRole('ADMIN')")` | `auth.getCurrentUser` · `access` | `E01264` · `E02651` |

## HostPlanPurchaseController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00158 GET /api/host/plan-purchases/checkout](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L39) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | — | — |
| [A00159 POST /api/host/plan-purchases](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L55) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` | — |
| [A00160 GET /api/host/plan-purchases/{orderCode}](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L71) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` | — |
| [A00161 POST /api/webhooks/payos/host-plans](../src/main/java/org/hlrcs/controller/HostPlanPurchaseController.java#L85) | Công khai ở bộ lọc | — | — | — |

## HostPropertyController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00162 GET /api/host/property](../src/main/java/org/hlrcs/controller/HostPropertyController.java#L37) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` · `roomTypes.findByProperty_Owner_UserId` · `ownerId.equals` · `ownedTypes.stream` · `owned.stream` | — |
| [A00163 GET /api/host/property/photos/{id}](../src/main/java/org/hlrcs/controller/HostPropertyController.java#L54) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` | — |

## HostPropertyPaymentSettingsController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00164 GET /api/host/properties/payment-settings](../src/main/java/org/hlrcs/controller/HostPropertyPaymentSettingsController.java#L34) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` | `E01849` · `E01855` · `E01920` · `E01927` · `E01929` · `E01933` · `E01942` |
| [A00165 PUT /api/host/properties/{propertyId}/payment-settings](../src/main/java/org/hlrcs/controller/HostPropertyPaymentSettingsController.java#L49) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` | `E01849` · `E01929` |
| [A00166 PUT /api/host/properties/payment-settings/bulk](../src/main/java/org/hlrcs/controller/HostPropertyPaymentSettingsController.java#L67) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` · `ownedMap.containsKey` | `E01849` · `E01929` |
| [A00167 GET /api/host/properties/{propertyId}/payment-account](../src/main/java/org/hlrcs/controller/HostPropertyPaymentSettingsController.java#L84) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` | — |
| [A00168 PUT /api/host/properties/{propertyId}/payment-account](../src/main/java/org/hlrcs/controller/HostPropertyPaymentSettingsController.java#L99) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` | — |

## HostRoomSheetController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00169 GET /api/host/room-sheet/{propertyId}](../src/main/java/org/hlrcs/controller/HostRoomSheetController.java#L48) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `owned` · `auth.getCurrentUser` | `E02840` |
| [A00170 POST /api/host/room-sheet/{propertyId}/prepare](../src/main/java/org/hlrcs/controller/HostRoomSheetController.java#L62) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `owned` · `auth.getCurrentUser` | `E02801` |
| [A00171 GET /api/host/room-sheet/{propertyId}/columns](../src/main/java/org/hlrcs/controller/HostRoomSheetController.java#L76) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `owned` · `auth.getCurrentUser` | `E02806` · `E02807` |
| [A00172 POST /api/host/room-sheet/{propertyId}/preview](../src/main/java/org/hlrcs/controller/HostRoomSheetController.java#L91) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `owned` · `auth.getCurrentUser` | `E02810` |
| [A00173 PUT /api/host/room-sheet/{propertyId}](../src/main/java/org/hlrcs/controller/HostRoomSheetController.java#L105) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `owned` · `auth.getCurrentUser` | `E02827` |
| [A00174 POST /api/host/room-sheet/{propertyId}/sync](../src/main/java/org/hlrcs/controller/HostRoomSheetController.java#L119) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | — | `E02831` · `E02837` |
| [A00175 DELETE /api/host/room-sheet/{propertyId}](../src/main/java/org/hlrcs/controller/HostRoomSheetController.java#L134) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `auth.getCurrentUser` · `owned` | `E02840` |

## HostRoomTypeController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00176 POST /api/host/room-types/{id}/availability-confirmation](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L36) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `owned` | `E00339` |
| [A00177 POST /api/host/room-types/with-rooms](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L51) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `owner.getUserId` · `owned` | `E00854` · `E00855` · `E00870` |
| [A00178 POST /api/host/room-types](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L68) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')") + @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | — | `E00854` · `E00855` · `E00870` |
| [A00179 POST /api/host/room-types](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L83) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` · `owner.getUserId` · `owned` | `E00854` · `E00855` · `E00870` |
| [A00180 PUT /api/host/room-types/{id}](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L97) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` · `owner.getUserId` · `owned` | `E00854` · `E00855` · `E00870` |
| [A00181 GET /api/host/room-types/{id}](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L112) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `owned` | `E02845` · `E02846` |
| [A00182 DELETE /api/host/room-types/{id}](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L124) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `owned` | `E02874` |
| [A00183 GET /api/host/room-types/{id}/images/{imageId}](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L136) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `owned` | — |
| [A00184 GET /api/host/room-types](../src/main/java/org/hlrcs/controller/HostRoomTypeController.java#L154) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')") + @PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` · `owned.stream` | — |

## HostRoomsController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00185 GET /api/host/rooms](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L48) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | — |
| [A00186 POST /api/host/rooms](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L58) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `owner.getUserId` · `owned` | `E00779` · `E00783` |
| [A00187 PUT /api/host/rooms/{id}](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L68) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `owner.getUserId` · `owned` | `E00779` · `E00783` |
| [A00188 GET /api/host/rooms/{id}/tenancies](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L78) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `owned` | — |
| [A00189 POST /api/host/rooms/{id}/tenancies](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L92) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `ownedForTenancyUpdate` | — |
| [A00190 POST /api/host/rooms/{id}/tenancies/{key}/occupants](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L106) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `ownedForTenancyUpdate` | — |
| [A00191 POST /api/host/rooms/{id}/tenancies/{key}/occupants/{occupantId}/leave](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L121) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `ownedForTenancyUpdate` | — |
| [A00192 POST /api/host/rooms/{id}/tenancies/{key}/close](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L136) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `ownedForTenancyUpdate` | — |
| [A00193 PATCH /api/host/rooms/status](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L151) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `owner.getUserId` | `E00798` · `E00818` |
| [A00194 POST /api/host/rooms/layout](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L162) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` · `owner.getUserId` | `E00461` |
| [A00195 POST /api/host/rooms/setup](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L173) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | `E00461` |
| [A00196 PUT /api/host/rooms/publication](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L188) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` · `owner.getUserId` · `rooms.findByProperty_Owner_UserIdOrderByRoomNumberAsc` | `E00792` |
| [A00197 PATCH /api/host/rooms/publication](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L199) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `owner.getUserId` | `E00818` |
| [A00198 DELETE /api/host/rooms/{id}](../src/main/java/org/hlrcs/controller/HostRoomsController.java#L213) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `owned` · `owner.getUserId` | `E02936` |

## HostViewingController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00199 GET /api/host/viewings/{id}](../src/main/java/org/hlrcs/controller/HostViewingController.java#L45) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `bookings.findByBookingIdAndRoomType_Property_Owner_UserId` · `authService.getCurrentUser` | — |
| [A00200 POST /api/host/viewings/availability](../src/main/java/org/hlrcs/controller/HostViewingController.java#L58) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` · `bookings.existsByBookingIdAndRoomType_Property_Owner_UserId` | `E03003` |
| [A00201 POST /api/host/viewings/batch-approval](../src/main/java/org/hlrcs/controller/HostViewingController.java#L74) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` | — |
| [A00202 GET /api/host/viewings/{id}/availability](../src/main/java/org/hlrcs/controller/HostViewingController.java#L89) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `bookings.findByBookingIdAndRoomType_Property_Owner_UserId` · `authService.getCurrentUser` | — |
| [A00203 POST /api/host/viewings/{id}/decision](../src/main/java/org/hlrcs/controller/HostViewingController.java#L104) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` · `bookings.existsByBookingIdAndRoomType_Property_Owner_UserId` | `E02965` · `E02968` |
| [A00204 GET /api/host/viewings](../src/main/java/org/hlrcs/controller/HostViewingController.java#L119) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` · `bookings.findByRoomType_Property_Owner_UserIdOrderByCreatedAtDesc` | — |

## IncidentReportController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00205 GET /api/incidents/eligible-rooms](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L66) | Đã xác thực | — | `members.findActiveMembershipsWithGroup` · `activeMemberships.isEmpty` · `prop.getOwner` · `contracts.findByOwnerIdAndRoomIdInAndStatusIn` | — |
| [A00206 GET /api/incidents/my](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L79) | Đã xác thực | — | — | — |
| [A00207 GET /api/incidents/host](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L94) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `properties.findByOwner_UserIdOrderByPropertyIdAsc` | `E01766` |
| [A00208 POST /api/incidents](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L116) | Đã xác thực | — | — | `E01794` |
| [A00209 POST /api/incidents](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L132) | Đã xác thực | — | — | `E01794` |
| [A00210 GET /api/incidents/{id}](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L151) | Đã xác thực | — | `verifyReadAccess` | — |
| [A00211 PATCH /api/incidents/{id}/host-update](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L166) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | `E01777` · `E01790` |
| [A00212 PATCH /api/incidents/{id}/host-update](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L185) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | `E01777` · `E01790` |
| [A00213 POST /api/incidents/{id}/tenant-action](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L205) | Đã xác thực | — | — | `E01786` · `E01787` · `E01788` · `E01789` |
| [A00214 POST /api/incidents/{id}/tenant-action](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L222) | Đã xác thực | — | — | `E01786` · `E01787` · `E01788` · `E01789` |
| [A00215 GET /api/incidents/{id}/attachments/{attachmentId}](../src/main/java/org/hlrcs/controller/IncidentReportController.java#L240) | Đã xác thực | — | — | — |

## InvoicePaymentController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00216 POST /api/host/invoices/draft-payment-preview](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L44) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` | — |
| [A00217 GET /api/host/invoices/{invoiceId}/payment-preview](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L61) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `bills.findByIdAndOwnerId` | — |
| [A00218 GET /api/invoices/{invoiceId}/payment-details](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L77) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `requireAuthorizedBill` · `bill.getOwnerId` | — |
| [A00219 GET /api/invoices/{invoiceId}/payment-qr](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L95) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `requireAuthorizedBill` · `bill.getOwnerId` | — |
| [A00220 GET /api/tenant/invoices/{invoiceId}](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L151) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `requireAccessibleBill` | — |
| [A00436 POST /api/tenant/invoices/{invoiceId}/payment-confirmation](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L162) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `bill.getOwnerId` | — |
| [A00437 POST /api/tenant/invoices/{invoiceId}/payment-submissions](../src/main/java/org/hlrcs/controller/InvoicePaymentController.java#L162) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `bill.getOwnerId` | `E02240` · `E03454` |

## MessagingController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00221 GET /api/messaging/conversations](../src/main/java/org/hlrcs/controller/MessagingController.java#L34) | Đã xác thực | — | — | `E01733` |
| [A00222 POST /api/messaging/conversations](../src/main/java/org/hlrcs/controller/MessagingController.java#L45) | Đã xác thực | — | — | `E02547` · `E02560` · `E03079` · `E03090` · `E03103` · `E03127` · `E03135` · `E03141` · `E03637` |
| [A00223 GET /api/messaging/conversations/{id}/messages](../src/main/java/org/hlrcs/controller/MessagingController.java#L56) | Đã xác thực | — | `owned` | `E01823` |
| [A00224 POST /api/messaging/conversations/{id}/messages](../src/main/java/org/hlrcs/controller/MessagingController.java#L67) | Đã xác thực | — | `owned` | `E01830` · `E01840` |
| [A00225 POST /api/messaging/conversations/{id}/messages](../src/main/java/org/hlrcs/controller/MessagingController.java#L78) | Đã xác thực | — | `owned` | `E01830` · `E01840` |
| [A00226 GET /api/messaging/conversations/{id}/attachments/{attachmentId}](../src/main/java/org/hlrcs/controller/MessagingController.java#L92) | Đã xác thực | — | `owned` | `E01727` · `E03112` · `E03122` · `E03627` · `E03632` |
| [A00227 PUT /api/messaging/conversations/{id}/read](../src/main/java/org/hlrcs/controller/MessagingController.java#L109) | Đã xác thực | — | `owned` | `E01822` · `E01829` |

## MessagingHubController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00228 GET /api/messaging/hub](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L87) | Đã xác thực | — | `auth.getCurrentUser` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` · `ownedProperties.isEmpty` · `c.getOwnerId` · `ownedActiveById.put` · `members.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc` · `ownedActiveById.get` · `members.findActiveMembershipsWithGroup` · `activeTenantMemberships.isEmpty` · `prop.getOwner` · `activeMemberships.isEmpty` · `contracts.findByOwnerIdAndRoomIdInAndStatusIn` | — |
| [A00229 GET /api/messaging/conversations/{id}/search](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L115) | Đã xác thực | — | `owned` | — |
| [A00230 GET /api/messaging/conversations/{id}/attachments](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L131) | Đã xác thực | — | `owned` | — |
| [A00231 GET /api/messaging/conversations/{id}/incidents](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L145) | Đã xác thực | — | — | — |
| [A00232 GET /api/messaging/groups](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L158) | Đã xác thực | — | `members.findActiveMembershipsWithGroup` | — |
| [A00233 GET /api/messaging/groups/{groupId}](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L172) | Đã xác thực | — | `requireActiveMember` · `members.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc` · `activeMembers.stream` | — |
| [A00234 GET /api/messaging/groups/{groupId}/messages](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L186) | Đã xác thực | — | `requireActiveMember` · `members.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc` | `E01747` |
| [A00235 GET /api/messaging/groups/{groupId}/search](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L202) | Đã xác thực | — | `requireActiveMember` · `members.findByGroup_IdAndMembershipStatusOrderByRoleAscJoinedAtAsc` | — |
| [A00236 POST /api/messaging/groups/{groupId}/messages](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L218) | Đã xác thực | — | `body.notifyMembers` · `requireActiveMember` · `members.save` · `members.findActiveUserIds` | `E01706` · `E01754` · `E01763` |
| [A00237 POST /api/messaging/groups/{groupId}/messages](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L245) | Đã xác thực | — | `details.notifyMembers` · `requireActiveMember` · `members.save` · `members.findActiveUserIds` | `E01706` · `E01754` · `E01763` |
| [A00238 PATCH /api/messaging/groups/{groupId}/messages/{messageId}/pin](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L273) | Đã xác thực | — | `requireActiveMember` | `E01744` · `E01748` · `E01752` · `E03108` |
| [A00239 PUT /api/messaging/groups/{groupId}/read](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L290) | Đã xác thực | — | `requireActiveMember` · `members.saveAndFlush` | — |
| [A00240 PATCH /api/messaging/groups/{groupId}/title](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L306) | Đã xác thực | — | `requireActiveMember` | `E01720` · `E03115` |
| [A00241 DELETE /api/messaging/groups/{groupId}/members/{userId}](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L322) | Đã xác thực | — | `groupService.removeMember` · `requireActiveMember` · `members.findByGroup_IdAndUserIdAndMembershipStatus` · `target.setMembershipStatus` · `members.saveAndFlush` | `E01725` · `E03131` |
| [A00242 GET /api/messaging/groups/{groupId}/attachments/{attachmentId}](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L339) | Đã xác thực | — | `requireActiveMember` | `E01727` · `E01735` · `E03112` · `E03122` · `E03627` · `E03632` |
| [A00243 GET /api/messaging/groups/{groupId}/incidents](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L362) | Đã xác thực | — | `members.findByGroup_IdAndUserIdAndMembershipStatus` | — |
| [A00244 POST /api/messaging/invitations/accept](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L376) | Đã xác thực | — | `auth.getCurrentUser` · `grantOrRefreshTenantMembership` | — |
| [A00245 GET /api/messaging/contracts/{contractId}/group-status](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L393) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `contracts.findByIdAndOwnerId` | — |
| [A00246 POST /api/messaging/contracts/{contractId}/resend-invite](../src/main/java/org/hlrcs/controller/MessagingHubController.java#L410) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `contracts.findByIdAndOwnerId` · `grantOrRefreshTenantMembership` | `E01717` |

## NoticeController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00247 POST /api/notifications/admin](../src/main/java/org/hlrcs/controller/NoticeController.java#L28) | Đã xác thực | — | — | — |
| [A00248 GET /api/notifications/{id}/viewing](../src/main/java/org/hlrcs/controller/NoticeController.java#L39) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00249 GET /api/notifications](../src/main/java/org/hlrcs/controller/NoticeController.java#L48) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00250 GET /api/notifications/counts](../src/main/java/org/hlrcs/controller/NoticeController.java#L57) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00251 PUT /api/notifications/{id}/read](../src/main/java/org/hlrcs/controller/NoticeController.java#L67) | Đã xác thực | — | `auth.getCurrentUser` | `E03321` · `E03322` · `E03323` |
| [A00252 PUT /api/notifications/read-all](../src/main/java/org/hlrcs/controller/NoticeController.java#L76) | Đã xác thực | — | `auth.getCurrentUser` | `E03316` |

## PasswordResetController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00253 POST /api/auth/password-reset/send-otp](../src/main/java/org/hlrcs/controller/PasswordResetController.java#L31) | Công khai ở bộ lọc | — | — | — |
| [A00254 POST /api/auth/password-reset/verify-otp](../src/main/java/org/hlrcs/controller/PasswordResetController.java#L43) | Công khai ở bộ lọc | — | — | — |
| [A00255 POST /api/auth/password-reset/confirm](../src/main/java/org/hlrcs/controller/PasswordResetController.java#L55) | Công khai ở bộ lọc | — | — | — |
| [A00256 POST /api/auth/profile/password-reset/send-otp](../src/main/java/org/hlrcs/controller/PasswordResetController.java#L68) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00257 POST /api/auth/profile/password-reset/verify-otp](../src/main/java/org/hlrcs/controller/PasswordResetController.java#L80) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00258 POST /api/auth/profile/password-reset/confirm](../src/main/java/org/hlrcs/controller/PasswordResetController.java#L92) | Đã xác thực | — | `auth.getCurrentUser` | — |

## PaymentQrAssetController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00259 GET /api/payment-qr-assets/{assetId}](../src/main/java/org/hlrcs/controller/PaymentQrAssetController.java#L41) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `qrAssets.downloadAuthorized` · `auth.getCurrentUser` · `isTenantAuthorizedForAsset` | — |

## PhoneVerificationController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00260 POST /api/auth/profile/phone/send-otp](../src/main/java/org/hlrcs/controller/PhoneVerificationController.java#L44) | Đã xác thực | — | — | `E00365` · `E00514` · `E03762` · `E04619` · `E05163` · `E05165` · `E05171` · `E05800` |
| [A00261 POST /api/auth/profile/phone/verify-otp](../src/main/java/org/hlrcs/controller/PhoneVerificationController.java#L56) | Đã xác thực | — | — | `E00507` · `E05172` |
| [A00262 POST /api/auth/profile/phone/confirm](../src/main/java/org/hlrcs/controller/PhoneVerificationController.java#L71) | Đã xác thực | — | — | `E00364` · `E00507` |

## PropertyLocationController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00263 GET /api/property-location/status](../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L39) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')")` | — | — |
| [A00264 POST /api/property-location/autocomplete](../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L49) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')")` | — | `E00523` · `E00527` |
| [A00265 POST /api/property-location/place](../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L59) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')")` | — | `E00523` · `E00526` |
| [A00266 POST /api/property-location/reverse](../src/main/java/org/hlrcs/controller/PropertyLocationController.java#L69) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')")` | — | `E00528` |

## PropertyRegistrationController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00267 POST /api/host/property-registrations/location/resolve](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L48) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `remember` | — |
| [A00268 POST /api/host/property-registrations/location/resolve-mobile](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L62) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | — | — |
| [A00269 GET /api/host/property-registrations/{id}/edit](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L77) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `owned` | — |
| [A00270 POST /api/host/property-registrations/{id}/resubmit](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L90) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `auth.getCurrentUser` · `owner.getUserId` · `ownership.isEmpty` · `properties.findByOwner_UserIdOrderByPropertyIdAsc` | — |
| [A00271 GET /api/host/property-registrations/eligibility](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L106) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` · `owner.getUserId` | `E01959` · `E01963` · `E01969` |
| [A00272 GET /api/host/property-registrations/current](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L118) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | `authService.getCurrentUser` | — |
| [A00273 POST /api/host/property-registrations](../src/main/java/org/hlrcs/controller/PropertyRegistrationController.java#L131) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | — | — |

## PropertyWritingController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00274 POST /api/property-writing/description](../src/main/java/org/hlrcs/controller/PropertyWritingController.java#L29) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `remember` | `E00530` |
| [A00275 POST /api/property-writing/room-type-description](../src/main/java/org/hlrcs/controller/PropertyWritingController.java#L39) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER','ROOM_HOST','ADMIN')") + @PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | `E00854` · `E00855` · `E00870` |

## PublicPropertyController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00276 GET /api/public/properties](../src/main/java/org/hlrcs/controller/PublicPropertyController.java#L31) | Công khai ở bộ lọc | — | — | — |
| [A00277 GET /api/public/properties/photos/{id}](../src/main/java/org/hlrcs/controller/PublicPropertyController.java#L41) | Công khai ở bộ lọc | — | — | — |
| [A00278 GET /api/public/properties/room-images/{id}](../src/main/java/org/hlrcs/controller/PublicPropertyController.java#L51) | Công khai ở bộ lọc | — | — | — |

## PublicServiceController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00279 GET /api/services/{id}/image](../src/main/java/org/hlrcs/controller/PublicServiceController.java#L88) | Công khai ở bộ lọc | — | — | — |
| [A00280 GET /api/services](../src/main/java/org/hlrcs/controller/PublicServiceController.java#L106) | Công khai ở bộ lọc | — | — | — |
| [A00281 GET /api/services/categories](../src/main/java/org/hlrcs/controller/PublicServiceController.java#L120) | Công khai ở bộ lọc | — | — | — |
| [A00282 GET /api/services/{id}](../src/main/java/org/hlrcs/controller/PublicServiceController.java#L134) | Công khai ở bộ lọc | — | — | — |

## PushTokenController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00283 POST /api/notifications/push-tokens](../src/main/java/org/hlrcs/controller/PushTokenController.java#L52) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00284 DELETE /api/notifications/push-tokens](../src/main/java/org/hlrcs/controller/PushTokenController.java#L72) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |

## RealtimeController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00285 POST /api/live/session](../src/main/java/org/hlrcs/controller/RealtimeController.java#L42) | Công khai ở bộ lọc | — | `auth.getCurrentUserOrNull` · `getCurrentUser` | — |
| [A00286 GET /api/live/stream](../src/main/java/org/hlrcs/controller/RealtimeController.java#L59) | Công khai ở bộ lọc | — | — | — |
| [A00287 DELETE /api/live/session](../src/main/java/org/hlrcs/controller/RealtimeController.java#L73) | Công khai ở bộ lọc | — | — | — |

## RentalContractController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00288 GET /api/host/rental-contracts/templates](../src/main/java/org/hlrcs/controller/RentalContractController.java#L49) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | — |
| [A00289 GET /api/host/rental-contracts/rooms/{roomId}/landlord-identity](../src/main/java/org/hlrcs/controller/RentalContractController.java#L66) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `owned` | — |
| [A00290 POST /api/host/rental-contracts/rooms/{roomId}/landlord-identity](../src/main/java/org/hlrcs/controller/RentalContractController.java#L82) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | — |
| [A00291 GET /api/host/rental-contracts/rooms/{roomId}/electricity-handover-hint](../src/main/java/org/hlrcs/controller/RentalContractController.java#L99) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `owned` · `tenancyRepo.findByRoomIdAndOwnerIdOrderByIdDesc` · `utilityReadings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` | — |
| [A00292 POST /api/host/rental-contracts/rooms/{roomId}/tenant-identity](../src/main/java/org/hlrcs/controller/RentalContractController.java#L115) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `contracts.owned` | `E01194` |
| [A00293 GET /api/host/rental-contracts/rooms/{roomId}](../src/main/java/org/hlrcs/controller/RentalContractController.java#L133) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `owned` · `contracts.findByRoomIdAndOwnerIdOrderByCreatedAtDescIdDesc` | — |
| [A00294 POST /api/host/rental-contracts/rooms/{roomId}](../src/main/java/org/hlrcs/controller/RentalContractController.java#L147) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `owned` | — |
| [A00295 POST /api/host/rental-contracts/rooms/{roomId}/external](../src/main/java/org/hlrcs/controller/RentalContractController.java#L162) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `owned` · `currentUser.getUserId` · `contracts.findByRoomIdAndOwnerIdAndStatusIn` · `contract.setOwnerId` · `contract.setOwnerSignatureJson` · `compiledDoc.setOwnerId` · `doc.setOwnerId` | `E00230` |
| [A00296 GET /api/host/rental-contracts/{contractId}/documents/{documentId}](../src/main/java/org/hlrcs/controller/RentalContractController.java#L180) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `documents.findByIdAndContractIdAndOwnerId` | `E00730` · `E00731` · `E00732` · `E00751` |
| [A00297 POST /api/host/rental-contracts/{id}/signature](../src/main/java/org/hlrcs/controller/RentalContractController.java#L210) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `service.signAsOwner` · `ownedContractForUpdate` · `contract.getOwnerSignatureJson` · `ownerPhone` · `contract.setOwnerSignatureJson` · `contract.getOwnerId` | `E00221` · `E00744` |
| [A00298 POST /api/host/rental-contracts/{id}/signature/otp](../src/main/java/org/hlrcs/controller/RentalContractController.java#L225) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `service.sendOwnerSigningOtp` · `ownedContractForUpdate` · `contract.getOwnerSignatureJson` · `ownerPhone` | `E00222` · `E00743` |
| [A00299 POST /api/host/rental-contracts/{id}/signing-link](../src/main/java/org/hlrcs/controller/RentalContractController.java#L241) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `ownedContractForUpdate` | `E00735` · `E00736` · `E00739` |
| [A00300 POST /api/host/rental-contracts/{id}/signing-link/local](../src/main/java/org/hlrcs/controller/RentalContractController.java#L259) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | — | `E00735` · `E00736` · `E00739` |
| [A00301 POST /api/host/rental-contracts/scan](../src/main/java/org/hlrcs/controller/RentalContractController.java#L275) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `contracts.owned` · `auth.getCurrentUser` | — |
| [A00302 POST /api/host/rental-contracts/scan/inspect](../src/main/java/org/hlrcs/controller/RentalContractController.java#L290) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `contracts.owned` | `E00248` · `E00251` · `E00599` |
| [A00303 POST /api/host/rental-contracts/scan/page](../src/main/java/org/hlrcs/controller/RentalContractController.java#L305) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `contracts.owned` · `auth.getCurrentUser` | `E00274` · `E00599` · `E00607` · `E00608` · `E00611` |
| [A00304 POST /api/host/rental-contracts/scan/extract](../src/main/java/org/hlrcs/controller/RentalContractController.java#L330) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `contracts.owned` | `E00248` · `E00251` · `E00274` |
| [A00305 POST /api/host/rental-contracts/scan/vlm](../src/main/java/org/hlrcs/controller/RentalContractController.java#L348) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `contracts.owned` · `auth.getCurrentUser` | `E00248` · `E00251` |
| [A00306 POST /api/host/rental-contracts/scan/compile-pdf](../src/main/java/org/hlrcs/controller/RentalContractController.java#L366) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `contracts.owned` | `E00248` · `E00249` · `E00251` · `E00265` · `E00266` · `E00277` · `E00282` |

## RentalContractSigningController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00307 POST /api/rental-contract-signing/open](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java#L51) | Công khai ở bộ lọc | — | `authorizeTenantLink` | — |
| [A00308 POST /api/rental-contract-signing/signature/otp](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java#L65) | Công khai ở bộ lọc | — | `authorizeTenantLink` · `requireOwnerSignature` | `E00222` · `E02503` |
| [A00309 POST /api/rental-contract-signing/signature](../src/main/java/org/hlrcs/controller/RentalContractSigningController.java#L80) | Công khai ở bộ lọc | — | `authorizeTenantLink` · `requireOwnerSignature` · `contract.getOwnerId` | `E00221` · `E02504` |

## RoomBillingController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00310 GET /api/host/room-billing](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L42) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00311 PUT /api/host/room-billing/schedule](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L57) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` | — |
| [A00312 PUT /api/host/room-billing/draft](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L72) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `bill.setOwnerId` | `E00713` · `E00714` · `E00715` |
| [A00313 POST /api/host/room-billing/bulk-create](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L87) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` | `E00703` · `E01500` |
| [A00314 POST /api/host/room-billing/bulk-create-and-send](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L105) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `auth.getCurrentUser` · `bills.findByOwnerIdAndIdIn` | `E00704` · `E01501` |
| [A00315 GET /api/host/room-billing/{id}](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L140) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `owned` · `auth.getCurrentUser` | `E00674` · `E00690` · `E00691` · `E00696` · `E00697` · `E00707` · `E00708` · `E00713` · `E00714` · `E00715` · `E00717` · `E00720` · `E00721` · `E00723` · `E00724` · `E00729` · `E01274` · `E01275` · `E01292` · `E01293` · `E01294` · `E01306` · `E01322` · `E01438` · `E01459` · `E01464` · `E01465` · `E01466` · `E01468` · `E01528` · `E01529` · `E01530` |
| [A00316 POST /api/host/room-billing/{id}/issue](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L155) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` | `E00714` · `E00715` · `E00720` · `E01306` |
| [A00317 POST /api/host/room-billing/{id}/issue-and-send](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L169) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` · `auth.getCurrentUser` · `bills.findByIdAndOwnerId` | — |
| [A00318 POST /api/host/room-billing/{id}/cancel](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L189) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` | `E00721` · `E01322` |
| [A00319 POST /api/host/room-billing/{id}/payments](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L206) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` | `E00725` · `E01303` · `E01515` |
| [A00320 GET /api/host/room-billing/{id}/dispatch-preview](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L221) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `bills.findByIdAndOwnerId` | — |
| [A00321 POST /api/host/room-billing/dispatch-preview](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L236) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `bills.findByOwnerIdAndIdIn` | — |
| [A00322 POST /api/host/room-billing/{id}/send](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L251) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `bills.findByIdAndOwnerId` | `E01438` |
| [A00323 POST /api/host/room-billing/{id}/send-email](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L266) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `bills.findByIdAndOwnerId` | `E00715` |
| [A00324 POST /api/host/room-billing/{id}/remind-email](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L286) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `bills.findByIdAndOwnerId` | — |
| [A00325 POST /api/host/room-billing/send-batch](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L306) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `bills.findByOwnerIdAndIdIn` | `E01438` |
| [A00326 PATCH /api/host/room-billing/tenancies/{tenancyId}/billing-email](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L321) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owner.equals` · `t.getOwnerId` | `E00702` · `E01498` |
| [A00327 POST /api/host/room-billing/{id}/proofs/{proofId}/approve](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L339) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` | `E00726` · `E01314` |
| [A00328 POST /api/host/room-billing/{id}/proofs/{proofId}/reject](../src/main/java/org/hlrcs/controller/RoomBillingController.java#L357) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `lockOwner` · `owned` | `E00727` · `E01318` |

## RoomDepositController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00329 GET /api/public/houses/{id}/viewing-rooms](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L39) | Công khai ở bộ lọc | — | `p.getOwnerId` | `E00760` · `E00763` · `E01555` · `E03363` · `E03372` |
| [A00330 GET /api/public/houses/{id}/viewing-rooms/{roomId}](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L49) | Công khai ở bộ lọc | — | — | — |
| [A00331 POST /api/public/houses/{id}/deposits](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L59) | Công khai ở bộ lọc | — | `bankOwner.equals` · `row.setOwnerId` · `row.getOwnerId` · `tenancies.findByActiveRoomIdAndOwnerId` | `E03372` |
| [A00332 GET /api/public/deposits/{code}](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L68) | Công khai ở bộ lọc | — | — | `E03374` · `E03375` |
| [A00333 PATCH /api/public/deposits/{code}/contact](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L77) | Công khai ở bộ lọc | — | — | `E02060` |
| [A00334 POST /api/webhook/sepay/{id}](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L86) | Công khai ở bộ lọc | — | — | — |
| [A00335 GET /api/rooms/stream](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L95) | Công khai ở bộ lọc | — | `p.getOwnerId` | — |
| [A00336 GET /api/host/deposits](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L105) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `deposits.findByOwnerIdOrderByIdDesc` · `auth.getCurrentUser` | `E00766` · `E00767` · `E00768` |
| [A00337 POST /api/host/deposits/{id}/handover](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L116) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `row.getOwnerId` · `auth.getCurrentUser` · `tenancies.findByActiveRoomIdAndOwnerId` | `E00766` |
| [A00338 POST /api/host/deposits/{id}/cash](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L127) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` · `row.getOwnerId` | `E00767` · `E00768` |
| [A00339 GET /api/host/sepay](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L137) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` | — |
| [A00340 GET /api/host/sepay/accounts](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L147) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` | `E00975` |
| [A00341 POST /api/host/sepay/connect](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L158) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` · `n.setOwnerId` | `E00979` · `E00985` |
| [A00342 POST /api/host/sepay/account](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L169) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` · `n.setOwnerId` · `deposits.existsByOwnerIdAndStatusIn` | `E00988` |
| [A00343 POST /api/host/sepay/accounts](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L180) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | — | — |
| [A00344 GET /api/host/sepay/setup](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L190) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` | `E00980` |
| [A00345 POST /api/host/sepay/sync](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L200) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` · `orders.existsByOwnerIdAndPaymentMethodAndCreatedAtAfter` · `sepay.finishOwnerSync` | `E00974` |
| [A00346 DELETE /api/host/sepay](../src/main/java/org/hlrcs/controller/RoomDepositController.java#L210) | ROOM_HOST, ADMIN | `@PreAuthorize("hasRole('ROOM_HOST')")` | `auth.getCurrentUser` · `deposits.existsByOwnerIdAndStatusIn` | `E00990` |

## RoomSheetWebhookController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00347 POST /api/integrations/google-drive/room-sheets](../src/main/java/org/hlrcs/controller/RoomSheetWebhookController.java#L31) | Công khai ở bộ lọc | — | — | — |

## RoomUtilityController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00348 GET /api/host/room-utilities](../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L36) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00349 POST /api/host/room-utilities](../src/main/java/org/hlrcs/controller/RoomUtilityController.java#L51) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `row.setOwnerId` | `E00896` · `E00915` |

## ServiceComplaintController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00350 GET /api/service-complaints/mine](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L43) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00351 GET /api/service-complaints/incoming](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L52) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | — |
| [A00352 GET /api/staff/service-complaints](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L61) | STAFF, ADMIN | `@PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00353 GET /api/service-complaints/{id}](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L73) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `accessible` · `auth.getCurrentUser` · `owner` | `E04526` |
| [A00354 POST /api/service-complaints](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L83) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E01006` |
| [A00355 POST /api/service-complaints/{id}/explanation](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L96) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `owner` · `auth.getCurrentUser` | `E01012` |
| [A00356 POST /api/staff/service-complaints/{id}/review](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L110) | STAFF, ADMIN | `@PreAuthorize("isAuthenticated()") + @PreAuthorize("hasAnyRole('STAFF','ADMIN')")` | `auth.getCurrentUser` | `E01012` |
| [A00357 GET /api/service-complaints/{id}/images/{index}](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L123) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `accessible` | — |
| [A00358 GET /api/service-complaints/{id}/events/{eventId}/images/{index}](../src/main/java/org/hlrcs/controller/ServiceComplaintController.java#L135) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `accessible` | — |

## ServiceRatingController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00359 GET /api/services/{id}/ratings](../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L41) | Công khai ở bộ lọc | — | `auth.getCurrentUser` | — |
| [A00360 POST /api/services/{id}/ratings](../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L54) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E01087` |
| [A00361 POST /api/service-ratings/{id}/reply](../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L70) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` | `E05874` |
| [A00362 GET /api/services/{id}/ratings/{ratingId}/images/{index}](../src/main/java/org/hlrcs/controller/ServiceRatingController.java#L83) | Công khai ở bộ lọc | — | — | — |

## ServiceRegistrationController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00363 POST /api/service-registrations/services/{id}/remove](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L44) | Đã xác thực | — | `auth.getCurrentUser` · `owner.getUserId` | `E01053` |
| [A00364 POST /api/service-registrations/{id}/cancel](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L59) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00365 GET /api/service-registrations/categories](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L73) | Đã xác thực | — | — | — |
| [A00366 GET /api/service-registrations/current](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L87) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00367 GET /api/service-registrations/mine](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L98) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00368 GET /api/service-registrations/services](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L109) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00369 POST /api/service-registrations/services/{id}/changes](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L120) | Đã xác thực | — | `auth.getCurrentUser` · `owner.getUserId` · `publication.hasCapability` | `E01100` |
| [A00370 GET /api/service-registrations/{id}/image](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L137) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00371 POST /api/service-registrations](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L153) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00372 GET /api/service-registrations/documents/{id}](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L172) | Đã xác thực | — | `auth.getCurrentUser` | `E01050` · `E01097` · `E01109` |
| [A00373 POST /api/service-registrations/{id}/resubmit](../src/main/java/org/hlrcs/controller/ServiceRegistrationController.java#L187) | Đã xác thực | — | `auth.getCurrentUser` · `publication.hasCapability` · `row.setCapabilityDecision` | `E01100` |

## ServiceRequestController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00374 GET /api/service-requests/mine](../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L37) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00375 GET /api/service-requests/incoming](../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L46) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00376 GET /api/service-requests/{id}](../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L56) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00377 POST /api/service-requests](../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L66) | Đã xác thực | — | `auth.getCurrentUser` | `E01123` · `E05935` · `E05944` |
| [A00378 POST /api/service-requests/{id}/response](../src/main/java/org/hlrcs/controller/ServiceRequestController.java#L78) | Đã xác thực | — | `auth.getCurrentUser` | `E01146` |

## ServiceReviewController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00379 POST /api/staff/service-applications/{id}/supplement-request](../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L41) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `auth.getCurrentUser` | `E03602` |
| [A00380 GET /api/staff/service-applications](../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L54) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | — | — |
| [A00381 GET /api/staff/service-applications/{id}](../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L65) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `accessible` | — |
| [A00382 POST /api/staff/service-applications/{id}/review](../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L76) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `value.capabilityDecision` · `auth.getCurrentUser` · `capabilityDecision.equals` · `owner.getStatus` · `owner.getUserId` · `capabilityTypes.findByCode` · `c.getCapability` · `UserCapability.builder` · `capability.getStatus` · `capability.setStatus` · `capability.setGrantedAt` · `row.setCapabilityDecision` | `E03602` |
| [A00383 GET /api/staff/service-applications/{id}/files/{fileId}](../src/main/java/org/hlrcs/controller/ServiceReviewController.java#L90) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `accessible` | `E03590` · `E03592` · `E03594` |

## StaffController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00384 GET /api/staff/dashboard](../src/main/java/org/hlrcs/controller/StaffController.java#L38) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `verificationAccess.actor` · `verificationAccess.list` | — |
| [A00385 GET /api/staff/verifications](../src/main/java/org/hlrcs/controller/StaffController.java#L48) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `verificationAccess.list` | — |
| [A00386 GET /api/staff/verifications/{id}](../src/main/java/org/hlrcs/controller/StaffController.java#L59) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `verificationAccess.read` · `p.getOwner` · `verificationAccess.canReview` | — |
| [A00387 GET /api/staff/verifications/{id}/files/{fileId}](../src/main/java/org/hlrcs/controller/StaffController.java#L70) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `verificationAccess.read` | `E01200` · `E01201` · `E01202` · `E01203` · `E03569` · `E03570` · `E03571` |
| [A00388 POST /api/staff/verifications/{id}/review](../src/main/java/org/hlrcs/controller/StaffController.java#L88) | STAFF, ADMIN | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')") + @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | `verificationAccess.reviewActor` · `verificationAccess.read` · `registrations.findOwnerId` · `verificationAccess.decision` · `auth.getCurrentUser` · `owner.getStatus` · `owner.getUserId` | `E03575` |

## TenantBillingController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00389 GET /api/tenant/bills](../src/main/java/org/hlrcs/controller/TenantBillingController.java#L37) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `findAccessibleBills` | — |
| [A00390 GET /api/tenant/bills/summary](../src/main/java/org/hlrcs/controller/TenantBillingController.java#L51) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `findAccessibleBills` | — |
| [A00391 GET /api/tenant/bills/payment-history](../src/main/java/org/hlrcs/controller/TenantBillingController.java#L65) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `findAccessibleBills` · `ownerMap.get` · `b.getOwnerId` · `owner.getFullName` | — |
| [A00392 GET /api/tenant/bills/{id}](../src/main/java/org/hlrcs/controller/TenantBillingController.java#L80) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `requireAccessibleBill` | — |
| [A00393 POST /api/tenant/bills/{id}/proofs](../src/main/java/org/hlrcs/controller/TenantBillingController.java#L95) | Đã xác thực | `@PreAuthorize("isAuthenticated()")` | `auth.getCurrentUser` · `requireAccessibleBill` | — |

## TestAccessController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00394 GET /api/test/public](../src/main/java/org/hlrcs/controller/TestAccessController.java#L29) | Công khai ở bộ lọc | — | — | — |
| [A00395 GET /api/test/user](../src/main/java/org/hlrcs/controller/TestAccessController.java#L42) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST', 'STAFF', 'ADMIN')")` | — | — |
| [A00396 GET /api/test/host](../src/main/java/org/hlrcs/controller/TestAccessController.java#L56) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST', 'ADMIN')")` | — | — |
| [A00397 GET /api/test/staff](../src/main/java/org/hlrcs/controller/TestAccessController.java#L70) | Đã xác thực | `@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")` | — | — |
| [A00398 GET /api/test/admin](../src/main/java/org/hlrcs/controller/TestAccessController.java#L84) | Đã xác thực | `@PreAuthorize("hasRole('ADMIN')")` | — | — |

## UtilityModuleController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00399 GET /api/host/utilities/config](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L41) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00400 PUT /api/host/utilities/config](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L58) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `ownedProperty` · `configs.findByPropertyIdAndOwnerIdAndEffectiveFrom` · `created.setOwnerId` · `configs.findByPropertyIdAndOwnerIdOrderByEffectiveFromDescIdDesc` | `E02703` · `E03021` · `E03067` |
| [A00401 GET /api/host/utilities/electricity](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L74) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00402 POST /api/host/utilities/electricity/save](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L91) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | `E02679` |
| [A00403 POST /api/host/utilities/electricity/baseline](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L107) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` · `baseline.setOwnerId` · `t.getOwnerId` · `contracts.findByIdAndOwnerId` · `readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` | `E02271` · `E02682` |
| [A00404 GET /api/host/utilities/electricity/history](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L123) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` · `rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc` · `readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` · `readings.findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc` · `baselines.findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc` · `baselines.findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc` | — |
| [A00405 GET /api/host/utilities/water](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L140) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00406 POST /api/host/utilities/water/save](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L157) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | `E03025` |
| [A00407 POST /api/host/utilities/water/baseline](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L173) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` · `baseline.setOwnerId` · `t.getOwnerId` · `contracts.findByIdAndOwnerId` · `readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` | `E02271` · `E03044` |
| [A00408 GET /api/host/utilities/water/history](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L189) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` · `rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc` · `readings.findByOwnerIdAndRoomIdOrderByBillingMonthDescIdDesc` · `readings.findByOwnerIdAndRoomIdInOrderByBillingMonthDescIdDesc` · `baselines.findByOwnerIdAndRoomIdAndUtilityTypeOrderByEffectiveDateDescIdDesc` · `baselines.findByOwnerIdAndPropertyIdAndUtilityTypeOrderByEffectiveDateDescIdDesc` | — |
| [A00409 POST /api/host/utilities/notify-readings](../src/main/java/org/hlrcs/controller/UtilityModuleController.java#L206) | ROOM_HOST, ADMIN | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `p.getOwner` · `rooms.findByProperty_PropertyIdAndProperty_Owner_UserIdOrderByRoomNumberAsc` · `readings.findByOwnerIdAndRoomIdInAndBillingMonthBetween` | `E02281` |

## ViewingController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00410 POST /api/viewings/{id}/offer-response](../src/main/java/org/hlrcs/controller/ViewingController.java#L43) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | `E01204` · `E01205` |
| [A00411 GET /api/viewings/updates](../src/main/java/org/hlrcs/controller/ViewingController.java#L58) | Đã xác thực | — | `auth.getCurrentUser` | — |
| [A00412 POST /api/viewings](../src/main/java/org/hlrcs/controller/ViewingController.java#L75) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | `owner.getUserId` | `E01583` |
| [A00413 GET /api/viewings](../src/main/java/org/hlrcs/controller/ViewingController.java#L90) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | — |
| [A00414 GET /api/viewings/pending](../src/main/java/org/hlrcs/controller/ViewingController.java#L108) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | — |
| [A00415 PUT /api/viewings/{id}](../src/main/java/org/hlrcs/controller/ViewingController.java#L123) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | `E01583` |
| [A00416 POST /api/viewings/{id}/cancel](../src/main/java/org/hlrcs/controller/ViewingController.java#L138) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | `auth.getCurrentUser` | `E03173` |
| [A00417 GET /api/viewings/{id}](../src/main/java/org/hlrcs/controller/ViewingController.java#L153) | Đã xác thực | `@PreAuthorize("hasAnyRole('USER', 'ROOM_HOST')")` | — | — |
| [A00418 GET /api/viewings/notifications](../src/main/java/org/hlrcs/controller/ViewingController.java#L167) | Đã xác thực | — | — | — |
| [A00419 PUT /api/viewings/notifications/{id}/read](../src/main/java/org/hlrcs/controller/ViewingController.java#L181) | Đã xác thực | — | — | — |

## ContractIntelligenceController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00420 POST /api/contracts/extract](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L47) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `contractService.owned` · `doc.setOwnerUserId` | — |
| [A00421 GET /api/contracts/templates](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L66) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `templateAssetRepo.findByOwnerUserIdOrSystemDefaultTrueOrderByUpdatedAtDesc` | — |
| [A00422 POST /api/contracts/templates](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L80) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `created.setOwnerUserId` · `asset.getOwnerUserId` | — |
| [A00423 POST /api/contracts/preview](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L99) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` | — |
| [A00424 POST /api/contracts/generate](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L121) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwnedContract` · `version.setOwnerUserId` | `E00750` |
| [A00425 GET /api/contracts/{contractId}/versions](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L141) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwnedContract` | — |
| [A00426 GET /api/contracts/{contractId}/download](../src/main/java/org/hlrcs/document/controller/ContractIntelligenceController.java#L156) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN')")` | `auth.getCurrentUser` · `requireOwnedContract` | `E00750` |

## DocumentIntelligenceController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00427 POST /api/documents/upload](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L41) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | `auth.getCurrentUser` · `contractService.owned` · `documentRepo.findFirstByOwnerUserIdAndSha256ChecksumAndDocumentTypeOrderByCreatedAtDesc` · `rec.setOwnerUserId` | — |
| [A00428 POST /api/documents/{documentId}/process](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L61) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | `auth.getCurrentUser` · `requireOwnedDocument` · `jobRepo.findFirstByOwnerUserIdAndIdempotencyKeyOrderByCreatedAtDesc` | — |
| [A00429 GET /api/documents/{documentId}/status](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L80) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | `auth.getCurrentUser` · `requireOwnedDocument` | — |
| [A00430 GET /api/documents/{documentId}/extraction](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L96) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | `auth.getCurrentUser` · `requireOwnedDocument` | — |
| [A00431 GET /api/documents/{documentId}/validation](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L112) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | `auth.getCurrentUser` · `requireOwnedDocument` | — |
| [A00432 POST /api/documents/{documentId}/reprocess](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L128) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | `auth.getCurrentUser` · `requireOwnedDocument` | — |
| [A00433 POST /api/documents/{documentId}/confirm](../src/main/java/org/hlrcs/document/controller/DocumentIntelligenceController.java#L146) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | `auth.getCurrentUser` · `requireOwnedDocument` | — |

## IdentityCardScanController

| API | Bộ lọc | Ràng buộc bổ sung | Điểm lấy danh tính, kiểm tra chủ hoặc thành viên | Mã thao tác |
| --- | --- | --- | --- | --- |
| [A00434 POST /api/identity-cards/scan](../src/main/java/org/hlrcs/document/controller/IdentityCardScanController.java#L43) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | `auth.getCurrentUser` · `contractService.owned` · `doc.setOwnerUserId` | `E01194` |
| [A00435 POST /api/identity-cards/verify-fields](../src/main/java/org/hlrcs/document/controller/IdentityCardScanController.java#L63) | Đã xác thực | `@PreAuthorize("hasAnyRole('ROOM_HOST','ADMIN','STAFF','TENANT')")` | — | — |
