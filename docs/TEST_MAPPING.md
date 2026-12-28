# Danh mục kiểm thử

Mỗi mã T là khai báo trong source, không phải một lần chạy. TestFactory có thể sinh nhiều ca. Kết quả thực tế và đối chứng nằm trong [báo cáo](COMMENT_COVERAGE_REPORT.md). Tên assertion chỉ ra loại đối chiếu. Mở liên kết để xem dữ liệu chuẩn bị, hằng mong đợi và nhánh ngoại lệ. Bộ test có thể dùng helper dùng chung, mock hoặc tích hợp H2. Không suy ra mức độ kiểm thử từ tên lớp.

## [frontend/tests/accommodation-detail.test.js](../frontend/tests/accommodation-detail.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00001 cost estimate counts only known rent and deposit, including an explicit zero deposit](../frontend/tests/accommodation-detail.test.js#L11) | `test` | — | — | `assert.equal` |
| [T00002 contact links accept Vietnamese phone numbers and reject arbitrary URL/content injection](../frontend/tests/accommodation-detail.test.js#L16) | `test` | — | — | `assert.equal` |
| [T00003 empty reviews display zero-length bars and missing dates remain explicitly missing](../frontend/tests/accommodation-detail.test.js#L22) | `test` | — | — | `assert.equal` |

## [frontend/tests/accommodations.test.js](../frontend/tests/accommodations.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00004 public listing preserves zero-based page and encodes filters without requiring a session](../frontend/tests/accommodations.test.js#L14) | `test` | `accommodationApi.list` | — | `assert.equal` · `assert.deepEqual` |
| [T00005 errors and malformed responses never become fixture results](../frontend/tests/accommodations.test.js#L29) | `test` | `accommodationApi.list` | — | `assert.rejects` |
| [T00006 summary links address actual property and room type IDs; hidden records remain 404](../frontend/tests/accommodations.test.js#L41) | `test` | `accommodationApi.detail` | — | `assert.equal` · `assert.rejects` |
| [T00007 detail uses the extended database contract without fabricating missing fields](../frontend/tests/accommodations.test.js#L50) | `test` | `accommodationApi.detail` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00008 pagination stays bounded for large database result sets](../frontend/tests/accommodations.test.js#L70) | `test` | — | — | `assert.ok` · `assert.equal` · `assert.deepEqual` |

## [frontend/tests/admin-host-plans.test.js](../frontend/tests/admin-host-plans.test.js)

Web · Node · M07

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00009 validatePlanForm enforces paid plan rules, preserves null limits, and protects locked Free plan](../frontend/tests/admin-host-plans.test.js#L33) | `test` | — | — | `assert.deepEqual` · `assert.ok` |
| [T00010 computeGrantExpiryDate matches backend +07:00 duration rule and returns null for FREE](../frontend/tests/admin-host-plans.test.js#L79) | `test` | — | — | `assert.equal` · `assert.ok` · `expected.getTime` · `assert.match` |
| [T00011 resolveHistoryStatus, filterHostRows, and filterHistoryRows classify and filter accurately](../frontend/tests/admin-host-plans.test.js#L93) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00012 AdminHostPlansPage preserves business warnings, Free lock, Admin/Host separation, and responsive contracts](../frontend/tests/admin-host-plans.test.js#L119) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |
| [T00013 Hosts tab dynamic plan filter, compact status, merged validity, overflow menu, and Revoke dialog contracts](../frontend/tests/admin-host-plans.test.js#L161) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` · `assert.match` · `assert.doesNotMatch` |
| [T00014 PlanFormDialog displays all core and advanced host features while sending only backend-gated flags](../frontend/tests/admin-host-plans.test.js#L233) | `test` | — | — | `assert.match` |

## [frontend/tests/api-proxy.test.js](../frontend/tests/api-proxy.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00015 proxy diagnostics identify upstream socket failures without recording private credentials or content](../frontend/tests/api-proxy.test.js#L11) | `test` | — | — | `assert.equal` · `assert.doesNotMatch` |

## [frontend/tests/application-status.test.js](../frontend/tests/application-status.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00016 PENDING status reflects waiting for review without claiming staff started or fabricating ETA](../frontend/tests/application-status.test.js#L20) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00017 all backend status enums map accurately to labels, permissions, and timeline states](../frontend/tests/application-status.test.js#L37) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00018 formatting and multi-application helpers handle valid and missing values safely](../frontend/tests/application-status.test.js#L63) | `test` | — | — | `assert.equal` · `assert.ok` |

## [frontend/tests/auth-api.test.js](../frontend/tests/auth-api.test.js)

Web · Node · M06

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00019 remember me selects exactly one token store](../frontend/tests/auth-api.test.js#L25) | `test` | — | — | `assert.equal` |
| [T00020 profile and password use existing DTOs and PUT endpoints](../frontend/tests/auth-api.test.js#L34) | `test` | `authApi.updateProfile` · `authApi.changePassword` | — | `assert.equal` · `assert.deepEqual` |
| [T00021 401 expires current session; 403 does not claim logout](../frontend/tests/auth-api.test.js#L48) | `test` | `authApi.me` | — | `assert.rejects` · `assert.equal` |
| [T00022 validation, server and network failures are not fake success](../frontend/tests/auth-api.test.js#L63) | `test` | `authApi.updateProfile` · `authApi.me` | — | `assert.rejects` |
| [T00023 a late 401 from a previous token cannot clear a newer session](../frontend/tests/auth-api.test.js#L71) | `test` | `authApi.me` | — | `assert.rejects` · `assert.equal` |
| [T00024 Google login posts only the credential and a failed attempt preserves the existing session](../frontend/tests/auth-api.test.js#L82) | `test` | `authApi.googleLogin` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |

## [frontend/tests/auth-flip.test.js](../frontend/tests/auth-flip.test.js)

Web · Node · M06

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00025 AuthPage implements 3D book-flip architecture with Login and Register faces](../frontend/tests/auth-flip.test.js#L10) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |
| [T00026 auth.css contains 3D page flip transforms and preserve-3d properties](../frontend/tests/auth-flip.test.js#L33) | `test` | — | — | `assert.match` |

## [frontend/tests/availability.test.js](../frontend/tests/availability.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00027 availability labels distinguish missing, fresh, expired and invalid dates without inventing counts](../frontend/tests/availability.test.js#L13) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00028 physical room confirmation handles old Vietnam dates, the 30-day boundary and server status](../frontend/tests/availability.test.js#L23) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00029 confirmation uses authenticated POST without trusting client counts and rejects malformed success or server failure](../frontend/tests/availability.test.js#L34) | `test` | `hostApi.confirmAvailability` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |

## [frontend/tests/become-host.test.js](../frontend/tests/become-host.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00030 PENDING_REVIEW state renders compact status card, horizontal stepper and accordion](../frontend/tests/become-host.test.js#L114) | `test` | — | — | `assert.match` |
| [T00031 NEEDS_CHANGES state renders warning status, reviewer note, and action to supplement](../frontend/tests/become-host.test.js#L143) | `test` | — | — | `assert.match` |
| [T00032 APPROVED state renders celebration card and direct link to Host Portal](../frontend/tests/become-host.test.js#L177) | `test` | — | — | `assert.match` |
| [T00033 REJECTED state renders rejection reason and conditional resubmission button](../frontend/tests/become-host.test.js#L200) | `test` | — | — | `assert.match` |
| [T00034 UNREGISTERED state renders horizontal stepper and registration form](../frontend/tests/become-host.test.js#L232) | `test` | — | — | `assert.match` |
| [T00035 CSS rules and design tokens satisfy SaaS minimal and accessibility guidelines](../frontend/tests/become-host.test.js#L256) | `test` | — | — | `assert.match` |

## [frontend/tests/bookings-list.test.js](../frontend/tests/bookings-list.test.js)

Web · Node · M11

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00036 member search and ordering are sent to the paged server query](../frontend/tests/bookings-list.test.js#L17) | `test` | `viewingApi.list` | — | `assert.equal` |
| [T00037 existing callers keep the original list request without extra filters](../frontend/tests/bookings-list.test.js#L34) | `test` | `viewingApi.list` | — | `assert.equal` · `assert.deepEqual` |

## [frontend/tests/collected-posts.test.js](../frontend/tests/collected-posts.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00038 public lazy feed uses cursor without sending a platform token](../frontend/tests/collected-posts.test.js#L22) | `test` | `collectedPostsApi.feed` | — | `assert.equal` |
| [T00039 drafts and publish selection use authenticated staff endpoints](../frontend/tests/collected-posts.test.js#L33) | `test` | `collectedPostsApi.feed` · `collectedPostsApi.publish` | — | `assert.equal` · `assert.deepEqual` |
| [T00040 scrape failures remain visible and cancellation signal reaches fetch](../frontend/tests/collected-posts.test.js#L50) | `test` | `collectedPostsApi.scrape` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00041 delete is a staff-only server mutation and preserves errors](../frontend/tests/collected-posts.test.js#L61) | `test` | `collectedPostsApi.remove` | — | `assert.equal` · `assert.rejects` |

## [frontend/tests/comment-tree.test.js](../frontend/tests/comment-tree.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00042 replies to A or B stay at one visual level under root A and retain reply targets](../frontend/tests/comment-tree.test.js#L12) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00043 missing targets and cycles do not hide replies or recurse forever](../frontend/tests/comment-tree.test.js#L18) | `test` | — | — | `assert.deepEqual` |
| [T00044 load all reply pages in order while retaining the original reply target](../frontend/tests/comment-tree.test.js#L22) | `test` | — | — | `assert.deepEqual` · `assert.equal` |

## [frontend/tests/community-comment-reports.test.js](../frontend/tests/community-comment-reports.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00045 switching reported comments keeps navigation state but clears the previous comment reason and focus](../frontend/tests/community-comment-reports.test.js#L14) | `test` | — | — | `assert.equal` |
| [T00046 reported comment navigation loads every status for the specific post with pagination](../frontend/tests/community-comment-reports.test.js#L23) | `test` | `commentReportsApi.queue` | — | `assert.equal` |
| [T00047 AI comment report status uses its own authenticated read endpoint and never triggers analysis](../frontend/tests/community-comment-reports.test.js#L29) | `test` | `commentReportsApi.ai` | — | `assert.equal` · `assert.notEqual` |
| [T00048 comment report targets the comment ID and sends only reason and details](../frontend/tests/community-comment-reports.test.js#L36) | `test` | `commentReportsApi.submit` | — | `assert.deepEqual` · `assert.equal` |
| [T00049 comment decisions carry the reviewed version to prevent stale moderation](../frontend/tests/community-comment-reports.test.js#L43) | `test` | `commentReportsApi.resolve` | — | `assert.equal` · `assert.deepEqual` |
| [T00050 closed or stale report conflicts remain errors rather than showing success](../frontend/tests/community-comment-reports.test.js#L49) | `test` | `commentReportsApi.resolve` | — | `assert.rejects` |
| [T00051 post queue and comment list use separate server-side grouping and filtering](../frontend/tests/community-comment-reports.test.js#L53) | `test` | `commentReportsApi.posts` · `commentReportsApi.queue` | — | `assert.equal` |
| [T00052 old post-only links load a review directly and retain the selected report](../frontend/tests/community-comment-reports.test.js#L61) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00053 post-only links fall back to closed reports when no pending reports remain](../frontend/tests/community-comment-reports.test.js#L68) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00054 a post without any reports does not request a nonexistent detail](../frontend/tests/community-comment-reports.test.js#L74) | `test` | — | — | `assert.equal` |

## [frontend/tests/community-feed.test.js](../frontend/tests/community-feed.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00055 a failed feed read never starts a timed API retry](../frontend/tests/community-feed.test.js#L13) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00056 an aborted feed scope does not send a request](../frontend/tests/community-feed.test.js#L22) | `test` | `controller.abort` | — | `assert.rejects` · `assert.equal` |
| [T00057 feed filters preserve supported URL values and reject unknown filter choices](../frontend/tests/community-feed.test.js#L29) | `test` | — | — | `assert.deepEqual` |
| [T00058 appending feed batches preserves order and removes duplicated IDs](../frontend/tests/community-feed.test.js#L36) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00059 feed API sends the cursor with filters and rejects unapproved public posts or repeated cursors](../frontend/tests/community-feed.test.js#L42) | `test` | `communityApi.feed` | — | `assert.equal` · `assert.rejects` |

## [frontend/tests/community-images.test.js](../frontend/tests/community-images.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00060 accepts JPG, JPEG and PNG with matching extension, MIME and content](../frontend/tests/community-images.test.js#L25) | `test` | — | — | `assert.equal` |
| [T00061 rejects unsupported files, false extensions, empty content and corrupt images with a named error](../frontend/tests/community-images.test.js#L33) | `test` | — | — | `assert.ok` · `assert.match` |
| [T00062 enforces count, exact byte limit and decoded dimensions including retained images](../frontend/tests/community-images.test.js#L43) | `test` | — | — | `assert.match` · `assert.equal` |

## [frontend/tests/community-live.test.js](../frontend/tests/community-live.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00063 SSE decoder handles partial UTF-8 frames, CRLF and multiple events](../frontend/tests/community-live.test.js#L13) | `test` | `controller.enqueue` · `controller.close` | — | `assert.deepEqual` |
| [T00064 Malformed frames do not prevent a later valid resync event](../frontend/tests/community-live.test.js#L21) | `test` | `controller.enqueue` · `controller.close` | — | `assert.deepEqual` |
| [T00065 returning to a tab signals active subscribers without reopening the shared stream](../frontend/tests/community-live.test.js#L28) | `test` | — | — | `assert.equal` · `assert.deepEqual` |

## [frontend/tests/community-load.test.js](../frontend/tests/community-load.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00066 background refresh preserves rendered community data and reports refresh failures separately](../frontend/tests/community-load.test.js#L16) | `test` | — | — | `assert.deepEqual` · `failCommunityLoad` |
| [T00067 window focus refresh waits for stale data and throttles repeated attempts](../frontend/tests/community-load.test.js#L32) | `test` | — | — | `assert.equal` |

## [frontend/tests/community-prototype.test.js](../frontend/tests/community-prototype.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00068 community pagination returns eight posts, clamps removed pages and preserves source order](../frontend/tests/community-prototype.test.js#L10) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00069 community filters real posts by category, accent-insensitive author/content search and area](../frontend/tests/community-prototype.test.js#L22) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00070 community sorts without changing source, treats a free item as zero and unspecified price as unknown](../frontend/tests/community-prototype.test.js#L29) | `test` | — | — | `assert.deepEqual` · `assert.equal` |

## [frontend/tests/community-videos.test.js](../frontend/tests/community-videos.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00071 accepts one MP4 including portrait Full HD, with optional retained video](../frontend/tests/community-videos.test.js#L24) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00072 rejects wrong extensions, MIME, spoofed/empty/corrupt files with the file name](../frontend/tests/community-videos.test.js#L32) | `test` | — | — | `assert.ok` · `assert.match` |
| [T00073 enforces byte limit, duration and resolution using decoded video metadata](../frontend/tests/community-videos.test.js#L41) | `test` | — | — | `assert.equal` · `assert.match` |

## [frontend/tests/community.test.js](../frontend/tests/community.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00074 post ownership uses account identity independently of filters or contact information](../frontend/tests/community.test.js#L17) | `test` | — | — | `assert.equal` |
| [T00075 only public posts by another account offer reporting](../frontend/tests/community.test.js#L26) | `test` | — | — | `assert.equal` |
| [T00076 social contacts are optional, validated and included in edits and payloads](../frontend/tests/community.test.js#L33) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00077 reply and edit calls preserve the targeted post and comment IDs](../frontend/tests/community.test.js#L62) | `test` | `communityApi.reply` · `communityApi.updateComment` · `communityApi.replies` | — | `assert.equal` · `assert.deepEqual` · `assert.ok` |
| [T00078 published posts retain backend comment counts and reject invalid totals](../frontend/tests/community.test.js#L85) | `test` | `communityApi.published` | — | `assert.equal` · `assert.rejects` |
| [T00079 comments are paged per post and submission sends only comment text](../frontend/tests/community.test.js#L92) | `test` | `communityApi.comments` · `communityApi.addComment` | — | `assert.equal` · `assert.deepEqual` |
| [T00080 title and description require ten trimmed characters across all categories](../frontend/tests/community.test.js#L107) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00081 all categories require usable content and contact information](../frontend/tests/community.test.js#L116) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` |
| [T00082 closing only warns for remaining draft changes, not erased input or price formatting](../frontend/tests/community.test.js#L129) | `test` | — | — | `assert.equal` |
| [T00083 submission sends photos as multipart and preserves retained image IDs on edits](../frontend/tests/community.test.js#L148) | `test` | `communityApi.submit` | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00084 video-only and mixed submissions use multipart videos and preserve video IDs](../frontend/tests/community.test.js#L164) | `test` | `communityApi.submit` | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00085 VND parsing accepts whole grouped amounts without silently altering decimals](../frontend/tests/community.test.js#L183) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00086 price edits keep 120000 digits in order and allow deleting all groups without event metadata](../frontend/tests/community.test.js#L203) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00087 submission persists via authenticated API and only accepts PENDING](../frontend/tests/community.test.js#L220) | `test` | `communityApi.submit` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00088 public feed rejects unapproved records and never falls back to fixtures on errors](../frontend/tests/community.test.js#L233) | `test` | `communityApi.published` · `communityApi.moderation` | — | `assert.equal` · `assert.rejects` |
| [T00089 author resubmission and staff reviews use the actual record and preserve server errors](../frontend/tests/community.test.js#L244) | `test` | `communityApi.submit` · `communityApi.review` · `communityApi.detail` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00090 comment deletion targets its post, authenticates and preserves ownership errors](../frontend/tests/community.test.js#L263) | `test` | `communityApi.deleteComment` | — | `assert.equal` · `assert.rejects` |
| [T00091 deletion uses the authenticated post endpoint and propagates denied or failed requests](../frontend/tests/community.test.js#L277) | `test` | `communityApi.remove` | — | `assert.equal` · `assert.rejects` |

## [frontend/tests/conditional-read.test.js](../frontend/tests/conditional-read.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00092 304 reuses a separate snapshot and a token change discards private validators](../frontend/tests/conditional-read.test.js#L16) | `test` | — | — | `assert.equal` |

## [frontend/tests/detail-prototype.test.js](../frontend/tests/detail-prototype.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00093 top gallery uses property photos exclusively, independently of the selected room type](../frontend/tests/detail-prototype.test.js#L11) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00094 detail preserves unknown fees, contacts and reviews rather than filling prototype values](../frontend/tests/detail-prototype.test.js#L19) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00095 detail uses approved public contacts and exact known charges, including a zero deposit](../frontend/tests/detail-prototype.test.js#L20) | `test` | — | — | `assert.equal` |
| [T00096 database description and unknown amenity text remain text without HTML interpretation](../frontend/tests/detail-prototype.test.js#L21) | `test` | — | — | `assert.equal` · `assert.ok` |

## [frontend/tests/favorites.test.js](../frontend/tests/favorites.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00097 favorites use authenticated room type references and owned favorite IDs](../frontend/tests/favorites.test.js#L22) | `test` | `favoritesApi.save` · `favoritesApi.remove` | — | `assert.equal` · `assert.deepEqual` |
| [T00098 favorites preserve pagination, unavailable entries and current server saved state](../frontend/tests/favorites.test.js#L29) | `test` | `favoritesApi.list` · `favoritesApi.state` | — | `assert.equal` · `assert.deepEqual` |
| [T00099 errors, offline and malformed payloads never become fake saved state](../frontend/tests/favorites.test.js#L36) | `test` | `favoritesApi.save` · `favoritesApi.list` · `favoritesApi.state` | — | `assert.rejects` |

## [frontend/tests/feature-upgrade-gate.test.js](../frontend/tests/feature-upgrade-gate.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00100 resolveFeatureGateConfig returns distinct icon, title, description, benefits, and exact featureKey for all 4 host screens](../frontend/tests/feature-upgrade-gate.test.js#L33) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.doesNotMatch` |
| [T00101 formatCurrentAccessBadge accurately distinguishes FREE, LEGACY, active PAID, expired PAID, and null access without hardcoding Free](../frontend/tests/feature-upgrade-gate.test.js#L84) | `test` | — | — | `assert.equal` |
| [T00102 buildUpgradePlanUrl and findPlansSupportingFeature dynamically highlight only compatible active paid plans](../frontend/tests/feature-upgrade-gate.test.js#L128) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00103 FeatureUpgradeGate, HostPlans, and CSS satisfy layout, entitlement separation, accessibility, and zero-hardcoding contracts](../frontend/tests/feature-upgrade-gate.test.js#L148) | `test` | — | — | `assert.match` · `assert.doesNotMatch` · `assert.equal` |

## [frontend/tests/global-loading.test.js](../frontend/tests/global-loading.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00104 loading policy distinguishes standalone full-viewport routes from portal-shell routes](../frontend/tests/global-loading.test.js#L28) | `test` | — | — | `assert.equal` |
| [T00105 normalizeLoadingMessage returns neutral Vietnamese fallbacks](../frontend/tests/global-loading.test.js#L55) | `test` | — | — | `assert.equal` |
| [T00106 GlobalLoading and index.html bootstrap are role-agnostic, accessible, and use unified NestHub palette](../frontend/tests/global-loading.test.js#L64) | `test` | — | — | `assert.doesNotMatch` · `assert.match` |
| [T00107 LoadingManager handles concurrent tasks, anti-flicker delay, min-visible duration, and error cleanup](../frontend/tests/global-loading.test.js#L96) | `test` | — | — | `assert.equal` · `assert.rejects` |
| [T00108 App.jsx, main.jsx and PortalScreens.jsx wire LoadingProvider, GlobalLoading, GlobalLoadingOverlay, and PageLoading cleanly](../frontend/tests/global-loading.test.js#L135) | `test` | — | — | `assert.match` |

## [frontend/tests/google-maps-loader.test.js](../frontend/tests/google-maps-loader.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00109 auth rejection blocks reuse of the SDK namespace left behind by Google](../frontend/tests/google-maps-loader.test.js#L33) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00110 temporary script load failure permits retry and shares a pending load](../frontend/tests/google-maps-loader.test.js#L44) | `test` | — | — | `assert.equal` · `assert.rejects` |
| [T00111 a preloaded Google SDK still reports late authorization failures](../frontend/tests/google-maps-loader.test.js#L53) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |

## [frontend/tests/host-api.test.js](../frontend/tests/host-api.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00112 batch room creation sends preview and photos together and verifies linked database response](../frontend/tests/host-api.test.js#L12) | `test` | `hostApi.createRoomTypeWithRooms` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00113 eligibility is authoritative and malformed data never grants access](../frontend/tests/host-api.test.js#L29) | `test` | `hostApi.registrationEligibility` | — | `assert.equal` · `assert.rejects` |
| [T00114 creating room type uses actual POST and rejects unconfirmed success](../frontend/tests/host-api.test.js#L39) | `test` | `hostApi.createRoomType` | — | `assert.equal` · `assert.ok` · `assert.deepEqual` · `assert.rejects` |
| [T00115 room type update uploads only selected images and retains explicitly owned image IDs](../frontend/tests/host-api.test.js#L52) | `test` | `hostApi.saveRoomType` | — | `assert.equal` · `assert.deepEqual` |
| [T00116 detail, image and deletion calls are scoped to the actual room type](../frontend/tests/host-api.test.js#L64) | `test` | `hostApi.roomTypeDetail` · `hostApi.roomTypeImage` · `hostApi.deleteRoomType` | — | `assert.equal` · `assert.rejects` |
| [T00117 property details use the owned endpoint and never replace errors with empty records](../frontend/tests/host-api.test.js#L77) | `test` | `hostApi.property` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00118 property image requests carry authentication and validate the returned image type](../frontend/tests/host-api.test.js#L89) | `test` | `hostApi.propertyPhoto` | — | `assert.equal` · `assert.rejects` |
| [T00119 registration sends actual multipart files and accepts only a persisted pending record](../frontend/tests/host-api.test.js#L100) | `test` | `hostApi.submitRegistration` | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00120 registration status distinguishes no pending record from errors and invalid success](../frontend/tests/host-api.test.js#L116) | `test` | `hostApi.currentRegistration` · `hostApi.submitRegistration` | — | `assert.equal` · `assert.rejects` |
| [T00121 viewings loads the authenticated owner endpoint without sample fallback](../frontend/tests/host-api.test.js#L127) | `test` | `hostApi.viewings` | — | `assert.equal` · `assert.deepEqual` |
| [T00122 invalid viewing payloads and failures never become no-property data](../frontend/tests/host-api.test.js#L137) | `test` | `hostApi.viewings` | — | `assert.rejects` |
| [T00123 dashboard calls the implemented authenticated host endpoint](../frontend/tests/host-api.test.js#L145) | `test` | `hostApi.dashboard` | — | `assert.deepEqual` · `assert.equal` |
| [T00124 invalid and failed responses never become empty dashboard data](../frontend/tests/host-api.test.js#L153) | `test` | `hostApi.dashboard` | — | `assert.rejects` |
| [T00125 room type list uses the real owner-scoped endpoint and selected property](../frontend/tests/host-api.test.js#L163) | `test` | `hostApi.roomTypes` | — | `assert.deepEqual` · `assert.equal` |
| [T00126 invalid room type response or failed server response is not no-property data](../frontend/tests/host-api.test.js#L171) | `test` | `hostApi.roomTypes` | — | `assert.rejects` |
| [T00127 invalid property filters are rejected without issuing an API request](../frontend/tests/host-api.test.js#L179) | `test` | `hostApi.roomTypes` | — | `assert.rejects` |

## [frontend/tests/host-billing-redesign.test.js](../frontend/tests/host-billing-redesign.test.js)

Web · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00128 shiftBillingMonth, formatCycleShort, and buildMonthCoverageTimeline handle multi-month cycles cleanly](../frontend/tests/host-billing-redesign.test.js#L31) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00129 resolveRowPrimaryAction enforces all state-driven single-action rules across Rent and Utilities tabs](../frontend/tests/host-billing-redesign.test.js#L54) | `test` | — | — | `assert.equal` |
| [T00130 computeUtilityCompletion excludes NOT_APPLICABLE and FUTURE_LEASE rooms and counts exact progress](../frontend/tests/host-billing-redesign.test.js#L200) | `test` | — | — | `assert.equal` |
| [T00131 resolveUtilityMissingDetail separates missing readings, unfinalized readings, and unconfigured water mode](../frontend/tests/host-billing-redesign.test.js#L215) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00132 quick filter counts, advanced filter count, and priority sorting work accurately](../frontend/tests/host-billing-redesign.test.js#L232) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00133 host billing redesign CSS and components satisfy layout, accessibility, and responsive contracts](../frontend/tests/host-billing-redesign.test.js#L264) | `test` | — | — | `assert.match` · `assert.ok` · `assert.doesNotMatch` |

## [frontend/tests/host-logout.test.js](../frontend/tests/host-logout.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00134 PortalLayout contains all host logout mechanisms matching prototype](../frontend/tests/host-logout.test.js#L10) | `test` | — | — | `assert.match` |
| [T00135 ProfilePage contains host / user account logout button](../frontend/tests/host-logout.test.js#L30) | `test` | — | — | `assert.match` |
| [T00136 portal.css defines styling for all logout and user popover elements](../frontend/tests/host-logout.test.js#L39) | `test` | — | — | `assert.match` |

## [frontend/tests/host-management.test.js](../frontend/tests/host-management.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00137 Scenario 1 & 2: Portfolio summary and property card stats for 1 property (10 rooms) and 5 properties](../frontend/tests/host-management.test.js#L26) | `test` | — | — | `assert.equal` |
| [T00138 Scenario 3: Large property with 180 rooms paginates cleanly and groups by 9 floors in natural order](../frontend/tests/host-management.test.js#L74) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00139 Rooms with equivalent floor labels share a group and filter across room types](../frontend/tests/host-management.test.js#L118) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00140 Scenario 7 & 8: Empty room types and room types with zero rooms](../frontend/tests/host-management.test.js#L155) | `test` | — | — | `assert.deepEqual` |
| [T00141 Natural Vietnamese floor ordering andworkspace memory isolation per user](../frontend/tests/host-management.test.js#L182) | `test` | — | — | `assert.equal` · `assert.deepEqual` |

## [frontend/tests/host-messaging-center.test.js](../frontend/tests/host-messaging-center.test.js)

Web · Node · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00142 /host/messages route is guarded strictly for host portal (ROOM_HOST/ADMIN) and blocks tenants](../frontend/tests/host-messaging-center.test.js#L22) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00143 Host Portal sidebar and PortalScreens wire /host/messages inside Host layout with full-height route class](../frontend/tests/host-messaging-center.test.js#L39) | `test` | — | — | `assert.match` |
| [T00144 HostMessagesPage V2 eliminates duplicate H1, uses compact statistics bar, 3-col workspace, and AnnouncementModal](../frontend/tests/host-messaging-center.test.js#L55) | `test` | — | — | `assert.doesNotMatch` · `assert.match` |
| [T00145 Host navigation points (MessagingContext, Dock, Contract card, Notifications, Navbar) route hosts to /host/messages](../frontend/tests/host-messaging-center.test.js#L118) | `test` | — | — | `assert.match` |

## [frontend/tests/host-plan-payment.test.js](../frontend/tests/host-plan-payment.test.js)

Web · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00146 isOrderPendingAndValid and isCountdownElapsed check OPEN status and expiresAt accurately](../frontend/tests/host-plan-payment.test.js#L56) | `test` | — | — | `assert.equal` |
| [T00147 matchesPlanOrder identifies matching Pending order by storedPlanId, order.planId, or planName](../frontend/tests/host-plan-payment.test.js#L73) | `test` | — | — | `assert.equal` |
| [T00148 resolvePaymentStep maps every Unified Modal UI state accurately without faking backend EXPIRED](../frontend/tests/host-plan-payment.test.js#L83) | `test` | — | — | `assert.equal` |
| [T00149 formatRemainingCountdown and formatTimeVi format valid timestamps and guard invalid inputs](../frontend/tests/host-plan-payment.test.js#L113) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00150 embedded fallback URL stays strictly on payOS origin and rejects unsafe URLs](../frontend/tests/host-plan-payment.test.js#L132) | `test` | — | — | `assert.equal` |
| [T00151 Unified PlanPaymentModal renders two-column card layout, underline VietQR & Transfer tabs, Pending conflict, and manual verification](../frontend/tests/host-plan-payment.test.js#L149) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |
| [T00152 HostPlanCheckout, HostPlans, and CSS preserve polling, pending sync, and responsive layouts](../frontend/tests/host-plan-payment.test.js#L200) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |

## [frontend/tests/host-property-list.test.js](../frontend/tests/host-property-list.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00153 property overview shows at most six records and handles invalid page input](../frontend/tests/host-property-list.test.js#L10) | `test` | — | — | `assert.equal` |
| [T00154 search works with Vietnamese diacritics, addresses and independent status filters](../frontend/tests/host-property-list.test.js#L11) | `test` | — | — | `assert.equal` |
| [T00155 sorting is deterministic, does not modify DB records, and distinguishes pending IDs](../frontend/tests/host-property-list.test.js#L12) | `test` | — | — | `assert.equal` · `assert.notEqual` |

## [frontend/tests/host-registration.test.js](../frontend/tests/host-registration.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00156 unregistered hosts retain registration navigation](../frontend/tests/host-registration.test.js#L28) | `test` | — | — | `assert.match` |
| [T00157 registered hosts can still register another property](../frontend/tests/host-registration.test.js#L34) | `test` | — | — | `assert.match` |
| [T00158 unknown ownership retains navigation without claiming no property exists](../frontend/tests/host-registration.test.js#L35) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |

## [frontend/tests/host-sidebar-redesign.test.js](../frontend/tests/host-sidebar-redesign.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00159 HOST_NAV_GROUPS matches exact 4-group compact Host Portal menu hierarchy and pinned bottom nav](../frontend/tests/host-sidebar-redesign.test.js#L22) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00160 isHostNavItemActive, resolveHostScopedLink, and formatSidebarBadge handle edge cases accurately](../frontend/tests/host-sidebar-redesign.test.js#L102) | `test` | — | — | `assert.equal` |
| [T00161 HostSidebar, useHostSidebarBadges, PortalLayout, HostPropertyPage, and CSS meet design & functional contracts](../frontend/tests/host-sidebar-redesign.test.js#L157) | `test` | — | — | `assert.match` |

## [frontend/tests/host-subscription.test.js](../frontend/tests/host-subscription.test.js)

Web · Node · M07

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00162 creation quota uses account-wide usage and never gives a negative number of slots](../frontend/tests/host-subscription.test.js#L34) | `test` | — | — | `assert.equal` |
| [T00163 distinguishes LEGACY transition access, FREE default plan, PAID active plan, and ADMIN access](../frontend/tests/host-subscription.test.js#L77) | `test` | — | — | `assert.equal` |
| [T00164 advanced host routes match only their feature and its subroutes](../frontend/tests/host-subscription.test.js#L137) | `test` | — | — | `assert.equal` |
| [T00165 extractPlanFeatures handles both einvoice and eInvoice fields, quotas, and vi-VN pricing](../frontend/tests/host-subscription.test.js#L146) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00166 shouldShowConsultationCard shows only when a single Free plan is available](../frontend/tests/host-subscription.test.js#L166) | `test` | — | — | `assert.equal` |
| [T00167 Host Subscription components and CSS preserve required business copy, exports, and responsive contracts](../frontend/tests/host-subscription.test.js#L173) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |
| [T00168 validateRoomPhotos enforces plan maxImages while preserving existing images on downgrade](../frontend/tests/host-subscription.test.js#L204) | `test` | — | — | `assert.equal` · `assert.match` |

## [frontend/tests/host-support-center.test.js](../frontend/tests/host-support-center.test.js)

Web · Node · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00169 support-helpers computes stats, filters, sorts, groups chat by date, validates, and builds 4-step honest timelines](../frontend/tests/host-support-center.test.js#L22) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.match` · `assert.doesNotMatch` · `assert.ok` |
| [T00170 HostSupportPage, CreateSupportTicketModal, TicketDetailDrawer, and CSS satisfy Helpdesk & Drawer redesign spec](../frontend/tests/host-support-center.test.js#L143) | `test` | — | — | `assert.doesNotMatch` · `assert.match` |

## [frontend/tests/invoice-detail-drawer.test.js](../frontend/tests/invoice-detail-drawer.test.js)

Web · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00171 Host Invoice Detail Drawer satisfies layout, 3-tab, overflow menu, and sticky footer contracts](../frontend/tests/invoice-detail-drawer.test.js#L21) | `test` | — | — | `assert.match` · `assert.ok` · `assert.doesNotMatch` |
| [T00172 InvoicePaymentQR distinguishes Dynamic VietQR vs Static QR and hides QR when paid](../frontend/tests/invoice-detail-drawer.test.js#L72) | `test` | — | — | `assert.match` |
| [T00173 RecordPaymentDialog supports full/partial shortcuts, live projection, and idempotency](../frontend/tests/invoice-detail-drawer.test.js#L84) | `test` | — | — | `assert.match` |
| [T00174 billPaidPercent safely handles zero totalAmount without division by zero](../frontend/tests/invoice-detail-drawer.test.js#L94) | `test` | — | — | `assert.equal` |

## [frontend/tests/lazy-page.test.js](../frontend/tests/lazy-page.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00175 temporary route fetch failure recovers without reloading or retrying successful modules](../frontend/tests/lazy-page.test.js#L12) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.fail` |
| [T00176 persistent route fetch failure stops after three attempts and preserves original error](../frontend/tests/lazy-page.test.js#L18) | `test` | — | — | `assert.rejects` · `assert.equal` · `assert.deepEqual` |
| [T00177 syntax and runtime failures are not mistaken for network failures](../frontend/tests/lazy-page.test.js#L23) | `test` | — | — | `assert.equal` · `assert.rejects` · `assert.fail` |

## [frontend/tests/location-lookup.test.js](../frontend/tests/location-lookup.test.js)

Web · Node · M09

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00178 paste lookup accepts address text, Zalo labels and exact coordinate links](../frontend/tests/location-lookup.test.js#L12) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00179 viewport centers, short links and arbitrary URLs never become fake exact pins](../frontend/tests/location-lookup.test.js#L19) | `test` | — | — | `assert.throws` |
| [T00180 Google result supplies actual address and coordinates without fabricating unknown commune](../frontend/tests/location-lookup.test.js#L24) | `test` | — | — | `assert.equal` · `assert.throws` |

## [frontend/tests/map-clustering.test.js](../frontend/tests/map-clustering.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00181 groupRoomsByCoordinate merges multiple room types sharing the same property location](../frontend/tests/map-clustering.test.js#L21) | `test` | — | — | `assert.equal` |
| [T00182 clusterCoordinateGroups clusters nearby pins at low zoom and expands at zoom &gt;= 16](../frontend/tests/map-clustering.test.js#L38) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00183 filterRoomsInBounds filters rooms cleanly to active map viewport](../frontend/tests/map-clustering.test.js#L53) | `test` | — | — | `assert.deepEqual` |
| [T00184 search filter helpers compute active counts and predefined location match](../frontend/tests/map-clustering.test.js#L62) | `test` | — | — | `assert.equal` |

## [frontend/tests/map-location.test.js](../frontend/tests/map-location.test.js)

Web · Node · M09

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00185 map uses persisted coordinates including zero and boundary values](../frontend/tests/map-location.test.js#L11) | `test` | — | — | `assert.deepEqual` |
| [T00186 legacy, partial, malformed and out-of-range locations have no pin or directions](../frontend/tests/map-location.test.js#L17) | `test` | — | — | `assert.equal` |
| [T00187 directions and detail links keep exact coordinates and existing route IDs](../frontend/tests/map-location.test.js#L26) | `test` | — | — | `assert.equal` |

## [frontend/tests/map-provider.test.js](../frontend/tests/map-provider.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00188 explicit providers cannot accidentally consume a different provider key](../frontend/tests/map-provider.test.js#L11) | `test` | — | — | `assert.equal` |
| [T00189 VietMap tile failures explain key permissions and rate limits](../frontend/tests/map-provider.test.js#L24) | `test` | — | — | `assert.match` |
| [T00190 VietMap style and raster URLs keep coordinates/templates and encode only the key](../frontend/tests/map-provider.test.js#L31) | `test` | — | — | `assert.equal` · `assert.match` · `assert.throws` |

## [frontend/tests/member-bookings.test.js](../frontend/tests/member-bookings.test.js)

Web · Node · M11

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00191 modern response keeps server totals and needs no extra requests](../frontend/tests/member-bookings.test.js#L23) | `test` | — | — | `assert.fail` · `assert.equal` |
| [T00192 older responses count every page before filtering and enrich room metadata once](../frontend/tests/member-bookings.test.js#L33) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00193 unavailable public details preserve appointments without invented values](../frontend/tests/member-bookings.test.js#L48) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00194 a backend repeating pages cannot silently produce partial totals](../frontend/tests/member-bookings.test.js#L57) | `test` | — | — | `assert.rejects` |

## [frontend/tests/messaging-groups-incidents.test.js](../frontend/tests/messaging-groups-incidents.test.js)

Web · Node · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00195 messaging.js exports hub API, incident API, metadata constants and reference parser](../frontend/tests/messaging-groups-incidents.test.js#L22) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00196 MessagesPage implements Tenant Messaging Center V2 with deduplicated landlord contacts, property groups, invite flow and My Reports drawer](../frontend/tests/messaging-groups-incidents.test.js#L65) | `test` | — | — | `assert.match` |
| [T00197 GroupChatThread supports official landlord announcements, pinning, search, replies and incident trigger](../frontend/tests/messaging-groups-incidents.test.js#L83) | `test` | — | — | `assert.match` |
| [T00198 ConversationInfoPanel protects member privacy (never renders member email or phone)](../frontend/tests/messaging-groups-incidents.test.js#L94) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |
| [T00199 ContractGroupStatusCard is integrated into both Rental Contract creation and detail screens](../frontend/tests/messaging-groups-incidents.test.js#L104) | `test` | — | — | `assert.match` |
| [T00200 Incident components implement private default, 7 categories, landlord update, tenant confirm/reopen and 4 host KPI cards](../frontend/tests/messaging-groups-incidents.test.js#L117) | `test` | — | — | `assert.match` |
| [T00201 messaging.css includes responsive 3-column desktop, tablet drawer and mobile breakpoints](../frontend/tests/messaging-groups-incidents.test.js#L138) | `test` | — | — | `assert.match` |

## [frontend/tests/messaging-media.test.js](../frontend/tests/messaging-media.test.js)

Web · Node · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00202 chat media rejects unsupported, oversized and fake files before starting upload](../frontend/tests/messaging-media.test.js#L11) | `test` | — | — | `assert.match` · `assert.equal` |

## [frontend/tests/messaging.test.js](../frontend/tests/messaging.test.js)

Web · Node · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00203 realtime and retry results merge without duplicates or changing order](../frontend/tests/messaging.test.js#L12) | `test` | — | — | `assert.deepEqual` |
| [T00204 retry payload has a stable client key and only supported reference fields](../frontend/tests/messaging.test.js#L18) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00205 messaging API uses authenticated routes and stable send payload](../frontend/tests/messaging.test.js#L23) | `test` | `messagingApi.open` · `messagingApi.send` · `messagingApi.history` · `messagingApi.read` | — | `assert.equal` · `assert.deepEqual` |
| [T00206 chat reads and writes never start timed automatic API retries](../frontend/tests/messaging.test.js#L39) | `test` | `messagingApi.inbox` · `messagingApi.send` · `controller.abort` · `messagingApi.history` | — | `assert.rejects` · `assert.equal` · `assert.deepEqual` |
| [T00207 media sends preserve reply and retry IDs in multipart while private file reads use authentication](../frontend/tests/messaging.test.js#L53) | `test` | `messagingApi.send` · `messagingApi.attachment` | — | `assert.ok` · `assert.equal` · `assert.deepEqual` |

## [frontend/tests/notices.test.js](../frontend/tests/notices.test.js)

Web · Node · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00208 notification cursor, category and subtype use authenticated API](../frontend/tests/notices.test.js#L13) | `test` | `noticesApi.feed` | — | `assert.equal` |
| [T00209 read and read-all are persisted by PUT, not local-only flags](../frontend/tests/notices.test.js#L17) | `test` | `noticesApi.read` · `noticesApi.readAll` | — | `assert.deepEqual` |
| [T00210 unauthorized viewing detail is surfaced instead of a fake dialog](../frontend/tests/notices.test.js#L21) | `test` | `noticesApi.viewing` | — | `assert.rejects` |
| [T00211 successful read actions notify the badge and failed writes do not](../frontend/tests/notices.test.js#L25) | `test` | `noticesApi.read` · `noticesApi.readAll` | — | `assert.deepEqual` · `assert.rejects` · `assert.equal` |

## [frontend/tests/notification-summary.test.js](../frontend/tests/notification-summary.test.js)

Web · Node · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00212 member bell counts general notices even when the community inbox is empty](../frontend/tests/notification-summary.test.js#L21) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00213 bell sums the two independent inboxes](../frontend/tests/notification-summary.test.js#L29) | `test` | — | — | `assert.deepEqual` |
| [T00214 staff/admin never call the member-only community endpoint](../frontend/tests/notification-summary.test.js#L33) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00215 unavailable counts stay an error instead of a false zero](../frontend/tests/notification-summary.test.js#L37) | `test` | — | — | `assert.rejects` |

## [frontend/tests/password-recovery.test.js](../frontend/tests/password-recovery.test.js)

Web · Node · M06

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00216 password policy keeps confirmation, current password and bcrypt byte boundaries consistent](../frontend/tests/password-recovery.test.js#L16) | `test` | — | — | `assert.deepEqual` · `assert.ok` |
| [T00217 recovery destination normalization matches registered email and Vietnamese phone variants](../frontend/tests/password-recovery.test.js#L25) | `test` | — | — | `assert.equal` |
| [T00218 recovery channels include original phone registrations but exclude unverified added phone numbers](../frontend/tests/password-recovery.test.js#L30) | `test` | — | — | `assert.deepEqual` |
| [T00219 public and profile recovery use separate endpoints and only confirm with the explicit proof](../frontend/tests/password-recovery.test.js#L36) | `test` | `api.send` · `api.verify` · `api.confirm` | — | `assert.equal` · `assert.deepEqual` |
| [T00220 unusable send or verification envelopes fail without pretending an OTP was verified](../frontend/tests/password-recovery.test.js#L55) | `test` | — | — | `assert.rejects` |

## [frontend/tests/payment-settings.test.js](../frontend/tests/payment-settings.test.js)

Web · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00221 validateBankAccountInput supports MANUAL_ACCOUNT and QR-only UPLOADED_QR accounts](../frontend/tests/payment-settings.test.js#L37) | `test` | — | — | `assert.deepEqual` · `assert.ok` |
| [T00222 validateQrImageFile rejects unsupported MIME types and files exceeding 5 MB](../frontend/tests/payment-settings.test.js#L73) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00223 PAYMENT_METHOD_OPTIONS, SETUP_METHOD_META, and PAYMENT_SUBMISSION_STATUS_META expose expected metadata](../frontend/tests/payment-settings.test.js#L81) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00224 normalizeVietnamese & filterBanks support accented and unaccented Vietnamese bank search](../frontend/tests/payment-settings.test.js#L95) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00225 splitPopularBanks selects only popular banks present in live API data without fabrication](../frontend/tests/payment-settings.test.js#L114) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` |
| [T00226 account number sanitization preserves leading zeros and formatPaymentAccountTitle handles QR-only accounts](../frontend/tests/payment-settings.test.js#L129) | `test` | — | — | `assert.equal` |
| [T00227 validateBankAccountForm & getMissingFormItems validate both MANUAL_ACCOUNT and UPLOADED_QR accurately](../frontend/tests/payment-settings.test.js#L139) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00228 detectReplacedProperties flags only selected properties currently bound to another custom account](../frontend/tests/payment-settings.test.js#L173) | `test` | — | — | `assert.deepEqual` |
| [T00229 Manual payment refactor removes SePay Bank Hub UI and enforces Portal dialog, QR upload, invoice payment review, and Tôi đã thanh toán](../frontend/tests/payment-settings.test.js#L187) | `test` | — | — | `assert.match` · `assert.equal` · `assert.doesNotMatch` |

## [frontend/tests/post-templates.test.js](../frontend/tests/post-templates.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00230 templates opened locally use the same public origin as the deposit QR and preserve detail IDs](../frontend/tests/post-templates.test.js#L19) | `test` | — | — | `assert.ok` · `assert.doesNotMatch` |
| [T00231 an active public frontend origin wins over an old tunnel, just as for the QR](../frontend/tests/post-templates.test.js#L28) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00232 missing or local public configuration never falls back to a localhost sharing link](../frontend/tests/post-templates.test.js#L34) | `test` | — | — | `assert.throws` |
| [T00233 old draft links are regenerated without losing contact text or unrelated external URLs](../frontend/tests/post-templates.test.js#L40) | `test` | — | — | `assert.doesNotMatch` · `assert.ok` |
| [T00234 unselected rooms stay out of the post and need no public URL configuration](../frontend/tests/post-templates.test.js#L55) | `test` | — | — | `assert.equal` · `assert.ok` |

## [frontend/tests/profile-viewings.test.js](../frontend/tests/profile-viewings.test.js)

Web · Node · M11

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00235 profile shows only future active appointments, nearest first, using Vietnam time for local timestamps](../frontend/tests/profile-viewings.test.js#L22) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00236 profile reads all pages of both active statuses even when the first page has only old appointments](../frontend/tests/profile-viewings.test.js#L32) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00237 profile retains a live proposed appointment after the original time has passed](../frontend/tests/profile-viewings.test.js#L47) | `test` | — | — | `assert.deepEqual` |
| [T00238 profile does not show a partial successful list when an active-status request fails](../frontend/tests/profile-viewings.test.js#L53) | `test` | — | — | `assert.rejects` |
| [T00239 profile stops pagination if a server repeats a full page](../frontend/tests/profile-viewings.test.js#L61) | `test` | — | — | `assert.rejects` |
| [T00240 profile cancels obsolete loads without issuing requests](../frontend/tests/profile-viewings.test.js#L66) | `test` | `controller.abort` | — | `assert.fail` · `assert.rejects` |

## [frontend/tests/property-edit.test.js](../frontend/tests/property-edit.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00241 Edit draft restores only authorized fields at matching server version and never restores consent](../frontend/tests/property-edit.test.js#L11) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00242 Resubmission accepts retained mandatory attachments and requires new consent](../frontend/tests/property-edit.test.js#L18) | `test` | — | — | `assert.ok` · `assert.deepEqual` |

## [frontend/tests/property-identity-reuse.test.js](../frontend/tests/property-identity-reuse.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00243 saved CCCD satisfies the document step but is never placed in browser drafts](../frontend/tests/property-identity-reuse.test.js#L14) | `test` | — | — | `assert.deepEqual` · `assert.ok` |
| [T00244 saved CCCD is resolved by backend and never serialized as a fake uploaded file](../frontend/tests/property-identity-reuse.test.js#L21) | `test` | `hostApi.submitRegistration` | — | `assert.equal` |

## [frontend/tests/property-location.test.js](../frontend/tests/property-location.test.js)

Web · Node · M09

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00245 current administrative names returned by map lookup select valid registration areas](../frontend/tests/property-location.test.js#L15) | `test` | — | — | `assert.ok` · `assert.equal` · `assert.deepEqual` |
| [T00246 location suggestions update only editable fields and preserve missing suggestions and unrelated data](../frontend/tests/property-location.test.js#L25) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00247 remove full and short Plus Codes from suggested addresses and existing drafts](../frontend/tests/property-location.test.js#L35) | `test` | — | — | `assert.equal` |
| [T00248 host lookup uses the authenticated existing API client; nearby reads are public and cancellable](../frontend/tests/property-location.test.js#L51) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.ok` |
| [T00249 automatic maps share nearby requests and one cancelled consumer cannot cancel another map](../frontend/tests/property-location.test.js#L60) | `test` | `controller.abort` | — | `assert.rejects` · `assert.deepEqual` · `assert.equal` |

## [frontend/tests/property-registration.test.js](../frontend/tests/property-registration.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00250 registration starts without sample pictures, documents or selected amenities](../frontend/tests/property-registration.test.js#L11) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00251 verification documents use the updated legal document titles](../frontend/tests/property-registration.test.js#L22) | `test` | — | — | `assert.deepEqual` |
| [T00252 basic information rejects empty, short and oversized fields](../frontend/tests/property-registration.test.js#L29) | `test` | — | — | `assert.deepEqual` · `assert.ok` |
| [T00253 phone validation supports Vietnam domestic and international forms](../frontend/tests/property-registration.test.js#L39) | `test` | — | — | `assert.equal` |
| [T00254 location requires address; optional coordinates must be paired and bounded when provided](../frontend/tests/property-registration.test.js#L43) | `test` | — | — | `assert.deepEqual` · `assert.ok` |
| [T00255 coordinate parsing never converts missing or malformed input to a map pin](../frontend/tests/property-registration.test.js#L60) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00256 draft restores exact selected coordinates without inventing a default pin](../frontend/tests/property-registration.test.js#L66) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00257 every upload and consent step is validated before submission](../frontend/tests/property-registration.test.js#L73) | `test` | — | — | `assert.ok` · `assert.deepEqual` · `assert.equal` |
| [T00258 file validation enforces size, MIME type and nonempty input](../frontend/tests/property-registration.test.js#L84) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00259 draft stores only text fields, restores safely and never restores files or consent](../frontend/tests/property-registration.test.js#L93) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.throws` |
| [T00260 amenity and house rule values support customizable quiet hours and reject malformed choices](../frontend/tests/property-registration.test.js#L110) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` |
| [T00261 draft progress resumes safely and requires selecting files again](../frontend/tests/property-registration.test.js#L132) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.ok` |
| [T00262 PCCC document is mandatory even when ownership and identity are attached](../frontend/tests/property-registration.test.js#L147) | `test` | — | — | `assert.deepEqual` |

## [frontend/tests/property-reverification.test.js](../frontend/tests/property-reverification.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00263 host sees hidden reverification separately from physical room counts](../frontend/tests/property-reverification.test.js#L13) | `test` | — | — | `assert.equal` |
| [T00264 critical changes require opening staff detail rather than quick approval](../frontend/tests/property-reverification.test.js#L18) | `test` | — | — | `assert.equal` · `assert.match` · `assert.deepEqual` |

## [frontend/tests/property-writing.test.js](../frontend/tests/property-writing.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00265 custom property type survives validation and text-only draft roundtrip](../frontend/tests/property-writing.test.js#L12) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00266 AI facts omit contact, identifiers, documents, images and coordinates](../frontend/tests/property-writing.test.js#L13) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` |
| [T00267 local drafts use form facts and work with only a valid name and type](../frontend/tests/property-writing.test.js#L24) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00268 AI success stays distinct from local drafts used after provider errors or offline](../frontend/tests/property-writing.test.js#L37) | `test` | — | `t.mock.method` · `fetch.mock.mockImplementation` | `assert.deepEqual` · `assert.equal` · `assert.rejects` |
| [T00269 a slow response yields a local draft once and the pending request is aborted](../frontend/tests/property-writing.test.js#L60) | `test` | — | `t.mock.timers.enable` · `t.mock.method` · `t.mock.timers.tick` | `assert.equal` |
| [T00270 changing the form cancels AI without returning a draft for stale facts](../frontend/tests/property-writing.test.js#L73) | `test` | `controller.abort` | `t.mock.method` | `assert.rejects` |

## [frontend/tests/public-deposit-redesign.test.js](../frontend/tests/public-deposit-redesign.test.js)

Web · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00271 depositMoney keeps amount and currency unit unbreakable, and status mapping covers all backend enums](../frontend/tests/public-deposit-redesign.test.js#L33) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00272 groupRoomsByFloor, resolveDefaultOpenFloorKey, and computePropertyOverview handle filtering and auto-open floor](../frontend/tests/public-deposit-redesign.test.js#L55) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00273 validateBookingForm validates Vietnamese name and phone accurately](../frontend/tests/public-deposit-redesign.test.js#L81) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00274 computeCountdownState derives remaining time strictly from expiresAt without resetting](../frontend/tests/public-deposit-redesign.test.js#L91) | `test` | — | — | `assert.equal` |
| [T00275 Public booking & deposit screens satisfy Mobile-First UI, stepper, radio cards, QR checkout, and backend preservation contracts](../frontend/tests/public-deposit-redesign.test.js#L112) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |

## [frontend/tests/public-properties.test.js](../frontend/tests/public-properties.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00276 Home detail links use a real available room type with matching card pricing](../frontend/tests/public-properties.test.js#L13) | `test` | — | — | `assert.equal` |
| [T00277 Home can show sold-out types but never invents a link for an incomplete property](../frontend/tests/public-properties.test.js#L21) | `test` | — | — | `assert.equal` |
| [T00278 Public listing filters use actual location, price and room amenities](../frontend/tests/public-properties.test.js#L27) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00279 Home makes anonymous API requests and never falls back to fixtures](../frontend/tests/public-properties.test.js#L34) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00280 home price sorting uses the displayed available room price, keeps missing prices last and does not mutate input](../frontend/tests/public-properties.test.js#L44) | `test` | — | — | `assert.deepEqual` · `assert.equal` |

## [frontend/tests/public-services.test.js](../frontend/tests/public-services.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00281 catalogue loads database categories, filters on the server and preserves contacts and price labels](../frontend/tests/public-services.test.js#L12) | `test` | `publicServicesApi.categories` · `publicServicesApi.list` · `publicServicesApi.detail` | — | `assert.deepEqual` · `assert.equal` · `assert.rejects` |

## [frontend/tests/realtime-client.test.js](../frontend/tests/realtime-client.test.js)

Web · Node · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00282 one connection for multiple subscribers; five idle minutes schedule no API reads](../frontend/tests/realtime-client.test.js#L47) | `test` | — | `t.mock.timers.enable` · `t.mock.timers.tick` | `assert.equal` · `assert.doesNotMatch` |
| [T00283 scope, version and duplicate event filtering](../frontend/tests/realtime-client.test.js#L55) | `test` | — | — | `assert.equal` |
| [T00284 multi-scope duplicate does not suppress the subscriber eligible for the second scope](../frontend/tests/realtime-client.test.js#L60) | `test` | — | — | `assert.equal` |
| [T00285 scope registration coalesces session updates and keeps credentials out of stream URL](../frontend/tests/realtime-client.test.js#L65) | `test` | — | — | `assert.equal` · `assert.doesNotMatch` |
| [T00286 reconnect uses a cursor and replay does not trigger a snapshot reload](../frontend/tests/realtime-client.test.js#L70) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00287 foreground is one conditional refresh; expired replay clears old versions](../frontend/tests/realtime-client.test.js#L75) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00288 one failed subscriber cannot stop delivery to another](../frontend/tests/realtime-client.test.js#L81) | `test` | — | — | `assert.equal` |
| [T00289 blocked session cookies cannot create a session request loop](../frontend/tests/realtime-client.test.js#L85) | `test` | — | — | `assert.equal` |

## [frontend/tests/rental-contract-scan.test.js](../frontend/tests/rental-contract-scan.test.js)

Web · Node · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00290 contract photos scan two at a time and keep readable results in page order](../frontend/tests/rental-contract-scan.test.js#L34) | `test` | — | `mockFile` · `t.mock.method` · `scan.mock.callCount` · `inspect.mock.callCount` | `assert.fail` · `assert.equal` · `assert.deepEqual` |
| [T00291 PDF page scan uses detected page numbers and stops taking pages when canceled](../frontend/tests/rental-contract-scan.test.js#L76) | `test` | `controller.abort` | `mockFile` · `t.mock.method` · `scan.mock.calls.map` · `scan.mock.callCount` | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00292 file queue enforces 5 files, 5 MB/file, 10 MB total without ever silently dropping files](../frontend/tests/rental-contract-scan.test.js#L97) | `test` | — | `mockFile` | `assert.equal` · `assert.deepEqual` · `assert.ok` |
| [T00293 verbatim OCR text preserves exact tokens, separates originalText/editedText, blocks clearing warnings by deleting marker only, and unconfirms on edit](../frontend/tests/rental-contract-scan.test.js#L128) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00294 distinguishes genuine blank page from unreadable page and preserves other edited/confirmed pages on single-page rescan](../frontend/tests/rental-contract-scan.test.js#L186) | `test` | — | — | `assert.equal` |

## [frontend/tests/rental-contracts.test.js](../frontend/tests/rental-contracts.test.js)

Web · Node · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00295 computes and submits the lease end by calendar month, clamping short months](../frontend/tests/rental-contracts.test.js#L36) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00296 requires valid lease months and preserves the recorded date of an existing lease](../frontend/tests/rental-contracts.test.js#L51) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00297 fills the landlord from their saved identity while preserving manual fields and reviewed drafts](../frontend/tests/rental-contracts.test.js#L71) | `test` | — | — | `assert.equal` · `assert.strictEqual` |
| [T00298 separate room drafts validate review, VND integers, optional dates/utilities and required information](../frontend/tests/rental-contracts.test.js#L94) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00299 accepts up to two JPG or PNG identity images of at most 5 MB each](../frontend/tests/rental-contracts.test.js#L115) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00300 step validation and firstErrorStep map errors to the exact wizard step](../frontend/tests/rental-contracts.test.js#L121) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` |
| [T00301 system terms parse into collapsible clauses and round-trip losslessly, while custom text falls back safely](../frontend/tests/rental-contracts.test.js#L137) | `test` | — | — | `assert.equal` |
| [T00302 house rental template keeps its four articles and uses the current contract data in export](../frontend/tests/rental-contracts.test.js#L147) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.ok` · `assert.match` |
| [T00303 blank fields fill only the exact slots and preserve the scan for reference](../frontend/tests/rental-contracts.test.js#L178) | `test` | — | — | `assert.equal` |
| [T00304 utilities and contract model never invent fees or render null/undefined](../frontend/tests/rental-contracts.test.js#L193) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00305 scan proposal applies only whitelisted nonempty fields, keeps room and requires fresh review](../frontend/tests/rental-contracts.test.js#L246) | `test` | — | — | `assert.equal` |
| [T00306 scan files are bounded and exported document matches official Vietnamese contract layout](../frontend/tests/rental-contracts.test.js#L259) | `test` | — | — | `assert.equal` · `assert.ok` |

## [frontend/tests/room-batch.test.js](../frontend/tests/room-batch.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00307 new floor group defaults start sequence to 01 and contains no sample rooms](../frontend/tests/room-batch.test.js#L38) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00308 scenario 1–3: generates 101–105, 301–305, and 305–309 preserving leading zero in sequence](../frontend/tests/room-batch.test.js#L48) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00309 scenario 4–6: adds odd rooms 108 and 110 standalone or merged into an existing floor](../frontend/tests/room-batch.test.js#L83) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00310 scenario 7 & 10: deleting auto-generated room 103 permanently excludes it across tab/step switches and final payload](../frontend/tests/room-batch.test.js#L118) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00311 scenario 8: blocks duplicates in odd rooms, multi-group same floor overlaps, and backend existingRoomNumbers](../frontend/tests/room-batch.test.js#L152) | `test` | — | — | `assert.equal` · `assert.match` · `assert.deepEqual` |
| [T00312 scenario 9 & 11: multi-floor natural sorting and deleting an entire floor updates totals immediately](../frontend/tests/room-batch.test.js#L205) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00313 scenario 12 & validation: handles ~200 rooms smoothly, blocks &gt;200, negative floors, and zero/negative counts](../frontend/tests/room-batch.test.js#L237) | `test` | — | — | `assert.equal` · `assert.match` · `assert.ok` |
| [T00314 scenario 14 & Excel compatibility: reconciled payload matches backend contract and validateRoomDrafts stays compatible](../frontend/tests/room-batch.test.js#L282) | `test` | `hostApi.createRoomTypeWithRooms` | — | `assert.equal` · `assert.ok` · `assert.match` · `assert.deepEqual` |

## [frontend/tests/room-billing.test.js](../frontend/tests/room-billing.test.js)

Web · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00315 billTotals excludes DRAFT and CANCELLED bills and billCollectionRate formats 1-decimal percentage in vi-VN](../frontend/tests/room-billing.test.js#L56) | `test` | — | — | `assert.equal` |
| [T00316 unified room rows merge candidates and bills accurately and filter by status/email/room/query](../frontend/tests/room-billing.test.js#L72) | `test` | — | — | `assert.equal` |
| [T00317 separated row builders isolate RENT_AND_SERVICE from UTILITIES cleanly](../frontend/tests/room-billing.test.js#L131) | `test` | — | — | `assert.equal` |
| [T00318 formatRoomCode never duplicates P. prefix and formatting helpers behave accurately](../frontend/tests/room-billing.test.js#L159) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00319 pending candidate filtering excludes already-billed tenancies except intentional supplemental utility bills](../frontend/tests/room-billing.test.js#L178) | `test` | — | — | `assert.equal` |
| [T00320 filterBills supports room, payment status, dispatchStatus, overdue, search and CSV export without P.P.](../frontend/tests/room-billing.test.js#L194) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00321 redesigned billing screens, settings route, VietQR, 2-col send modal and contrast fix are wired cleanly](../frontend/tests/room-billing.test.js#L210) | `test` | — | — | `assert.equal` · `assert.match` · `assert.doesNotMatch` |
| [T00322 buildRentServiceRows and filterUnifiedRoomRows handle multi-month PREPAID, partial covering debt, and service-only billing](../frontend/tests/room-billing.test.js#L348) | `test` | — | — | `assert.equal` · `assert.deepEqual` |

## [frontend/tests/room-comparison.test.js](../frontend/tests/room-comparison.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00323 comparison accepts at most four unique positive safe IDs and rejects crafted oversized selections](../frontend/tests/room-comparison.test.js#L34) | `test` | — | — | `assert.deepEqual` · `assert.ok` |
| [T00324 reads the owned favorite before fetching current public detail, with authorization only on private API](../frontend/tests/room-comparison.test.js#L39) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00325 hidden or other-account favorites and newly hidden detail yield no retained private or stale summary](../frontend/tests/room-comparison.test.js#L45) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00326 API errors are retryable errors; abort stays an abort](../frontend/tests/room-comparison.test.js#L53) | `test` | — | — | `assert.deepEqual` · `assert.rejects` |
| [T00327 cost comparison preserves missing fees and a zero deposit, highlights only actual comparable numbers](../frontend/tests/room-comparison.test.js#L59) | `test` | — | — | `assert.equal` |
| [T00328 favorites filtering and sorting handle availability counts, price/area sort, and unavailable items](../frontend/tests/room-comparison.test.js#L74) | `test` | — | — | `assert.deepEqual` |
| [T00329 grouped comparison enforces 6 groups, never compares mismatched water billing methods, and preserves undetermined differences](../frontend/tests/room-comparison.test.js#L89) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00330 monthly cost estimator handles all water billing methods, separates deposit, and never defaults missing fees to zero](../frontend/tests/room-comparison.test.js#L159) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00331 comparison page uses full-width layout, removes nested vertical table scrolling, and renders compact sticky header](../frontend/tests/room-comparison.test.js#L221) | `test` | — | — | `assert.doesNotMatch` · `assert.match` · `assert.ok` |

## [frontend/tests/room-deposit-status.test.js](../frontend/tests/room-deposit-status.test.js)

Web · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00332 paid reservation is distinct from occupied and can be filtered with next-tenant deposits](../frontend/tests/room-deposit-status.test.js#L12) | `test` | — | — | `assert.equal` · `assert.match` · `assert.deepEqual` |
| [T00333 reservations do not inflate rental occupancy in property and portfolio stats](../frontend/tests/room-deposit-status.test.js#L20) | `test` | — | — | `assert.equal` |
| [T00334 editing a deposited room preserves reservation state without inventing lease dates](../frontend/tests/room-deposit-status.test.js#L26) | `test` | — | — | `assert.deepEqual` · `assert.equal` |

## [frontend/tests/room-layout.test.js](../frontend/tests/room-layout.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00335 generate many floors with leading zeroes and skip existing room numbers without overwriting](../frontend/tests/room-layout.test.js#L11) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.throws` |
| [T00336 select arbitrary pasted room numbers across floors and keep unique draft identities after renaming](../frontend/tests/room-layout.test.js#L20) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.throws` · `assert.notEqual` |
| [T00337 arbitrary selections and repeating three-type patterns leave other rooms untouched](../frontend/tests/room-layout.test.js#L29) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.throws` |
| [T00338 copy by position preserves target assignments and names unless overwrite is chosen](../frontend/tests/room-layout.test.js#L36) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00339 validate missing/foreign types, duplicated edited names and collisions with existing inventory](../frontend/tests/room-layout.test.js#L52) | `test` | — | — | `assert.ok` · `assert.equal` · `assert.deepEqual` |
| [T00340 append follows the floor and chosen prefix, with explicit odd or even generation](../frontend/tests/room-layout.test.js#L63) | `test` | — | — | `assert.equal` · `assert.deepEqual` |

## [frontend/tests/room-status-contract-modal.test.js](../frontend/tests/room-status-contract-modal.test.js)

Web · Node · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00341 RoomStatusModal completely removes old lease dates, guidance text, optional checkbox, and bypass escape hatch](../frontend/tests/room-status-contract-modal.test.js#L27) | `test` | — | — | `assert.doesNotMatch` · `assert.match` |
| [T00342 ExternalContractWizard implements 4-step VLM scan, old-form left column, digitized archive-only contract right column, and explicit confirmation](../frontend/tests/room-status-contract-modal.test.js#L54) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |
| [T00343 RoomContractsPanel displays digitized archive-only contract and scan PDF tab without NestHub e-signing](../frontend/tests/room-status-contract-modal.test.js#L80) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00344 RoomEditorModal no longer allows direct VACANT to OCCUPIED bypass with RoomLeaseFields](../frontend/tests/room-status-contract-modal.test.js#L94) | `test` | — | — | `assert.doesNotMatch` · `assert.match` |
| [T00345 HostRoomsPage, RoomDetailModal, and RoomTenancyPanel surface missing contract warnings for legacy occupied rooms](../frontend/tests/room-status-contract-modal.test.js#L100) | `test` | — | — | `assert.match` |
| [T00346 validateExternalContract enforces original files, valid dates, rent, tenant info, and explicit signed confirmation](../frontend/tests/room-status-contract-modal.test.js#L112) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` |

## [frontend/tests/room-type-excel.test.js](../frontend/tests/room-type-excel.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00347 new room amenities are supported by exported template and XLSX import](../frontend/tests/room-type-excel.test.js#L29) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` |
| [T00348 downloaded template has empty input sheets, guidance and Excel validation](../frontend/tests/room-type-excel.test.js#L37) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00349 filled XLSX roundtrip preserves text room numbers, decimals, null fees and supported amenities](../frontend/tests/room-type-excel.test.js#L43) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00350 valid prefixed SpreadsheetML from exported files imports without changing data](../frontend/tests/room-type-excel.test.js#L47) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00351 errors identify exact Excel cells for invalid values and missing room fields](../frontend/tests/room-type-excel.test.js#L56) | `test` | — | — | `assert.ok` |
| [T00352 Excel cannot import duplicate type names or existing and duplicate room numbers](../frontend/tests/room-type-excel.test.js#L60) | `test` | — | — | `assert.ok` |
| [T00353 formula cached values, hyperlinks and wrong template structure are never accepted as input](../frontend/tests/room-type-excel.test.js#L66) | `test` | — | — | `assert.ok` · `assert.throws` |
| [T00354 missing sheets, excess rows and duplicate type fields are rejected](../frontend/tests/room-type-excel.test.js#L71) | `test` | — | — | `assert.ok` · `assert.throws` |
| [T00355 wrong extensions, empty, oversized and corrupt files fail with useful messages](../frontend/tests/room-type-excel.test.js#L76) | `test` | — | — | `assert.rejects` |

## [frontend/tests/room-types.test.js](../frontend/tests/room-types.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00356 expanded room amenities validate, persist in payloads and restore for editing](../frontend/tests/room-types.test.js#L15) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00357 room type starts without sample content and requires name, area, capacity and price](../frontend/tests/room-types.test.js#L27) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00358 new room type form requires photos, amenities and all four service charges, accepting zero](../frontend/tests/room-types.test.js#L35) | `test` | — | — | `assert.deepEqual` |
| [T00359 room type bounds, integer money, HTTPS image and amenities are validated](../frontend/tests/room-types.test.js#L44) | `test` | — | — | `assert.ok` · `assert.deepEqual` |
| [T00360 payload preserves optional unknown fees as null, not invented free fees](../frontend/tests/room-types.test.js#L48) | `test` | — | — | `assert.equal` |
| [T00361 water calculation method and price round trip with their unit](../frontend/tests/room-types.test.js#L58) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00362 multi-image validation limits size, count, type and never serializes files into JSON](../frontend/tests/room-types.test.js#L70) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |

## [frontend/tests/room-utilities.test.js](../frontend/tests/room-utilities.test.js)

Web · Node · M01

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00363 saving any measured date closes the period and the next draft fills both meter baselines](../frontend/tests/room-utilities.test.js#L21) | `test` | — | — | `assert.equal` |
| [T00364 meter, per-person and fixed charges are calculated with integer VND rounding](../frontend/tests/room-utilities.test.js#L42) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00365 a missing or decreasing reading has a field error and does not become a zero charge](../frontend/tests/room-utilities.test.js#L51) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00366 the per-person preview counts occupants who stayed during the selected part of the month](../frontend/tests/room-utilities.test.js#L63) | `test` | — | — | `assert.equal` |
| [T00367 usage calculation and formatting handle exact decimals and missing/decreasing inputs](../frontend/tests/room-utilities.test.js#L76) | `test` | — | — | `assert.equal` |
| [T00368 partial bulk save partitions valid and invalid edits and respects handover carry-over dependencies](../frontend/tests/room-utilities.test.js#L86) | `test` | — | — | `assert.equal` · `assert.deepEqual` |

## [frontend/tests/rooms.test.js](../frontend/tests/rooms.test.js)

Web · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00369 room creation must select an existing linked type and has no sample room number](../frontend/tests/rooms.test.js#L15) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00370 room fields and optional integer custom prices are validated](../frontend/tests/rooms.test.js#L19) | `test` | — | — | `assert.ok` · `assert.deepEqual` · `assert.equal` |
| [T00371 occupied status requires real chronological lease dates and vacancy clears them](../frontend/tests/rooms.test.js#L28) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` |
| [T00372 batch status updates require complete matching server results](../frontend/tests/rooms.test.js#L37) | `test` | `hostApi.updateRoomStatuses` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00373 room list, save and delete use real owner endpoints](../frontend/tests/rooms.test.js#L45) | `test` | `hostApi.rooms` · `hostApi.saveRoom` · `hostApi.deleteRoom` | — | `assert.equal` · `assert.deepEqual` |
| [T00374 invalid filters and server failures never become empty room data](../frontend/tests/rooms.test.js#L53) | `test` | `hostApi.rooms` · `hostApi.saveRoom` | — | `assert.rejects` |
| [T00375 room list accepts a mixed inventory with a paid deposit without rewriting its status](../frontend/tests/rooms.test.js#L59) | `test` | `hostApi.rooms` | — | `assert.equal` · `assert.deepEqual` |
| [T00376 room list still rejects unknown states and malformed deposited rooms](../frontend/tests/rooms.test.js#L70) | `test` | `hostApi.rooms` | — | `assert.rejects` |
| [T00377 editing and changing visibility preserve a deposited room in confirmed API responses](../frontend/tests/rooms.test.js#L77) | `test` | `hostApi.saveRoom` · `hostApi.updateRoomVisibility` | — | `assert.equal` |
| [T00378 checkout can return a paid next-tenant reservation instead of reopening the room](../frontend/tests/rooms.test.js#L92) | `test` | `hostApi.updateRoomStatuses` | — | `assert.deepEqual` · `assert.rejects` |
| [T00379 a future contract keeps its paid reservation until the scheduled move-in](../frontend/tests/rooms.test.js#L101) | `test` | `hostApi.updateRoomStatuses` | — | `assert.deepEqual` · `assert.rejects` |

## [frontend/tests/routing.test.js](../frontend/tests/routing.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00380 every source page has one explicit React migration target](../frontend/tests/routing.test.js#L13) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00381 role guards match backend host/staff/admin permissions](../frontend/tests/routing.test.js#L23) | `test` | — | — | `assert.equal` |
| [T00382 availability merges into rooms rather than a duplicate module](../frontend/tests/routing.test.js#L38) | `test` | — | — | `assert.equal` |
| [T00383 actor landing routes and unsupported modules are explicit](../frontend/tests/routing.test.js#L44) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00384 active source contains no prototype storage identities or unsafe HTML](../frontend/tests/routing.test.js#L60) | `test` | — | — | `assert.doesNotMatch` |

## [frontend/tests/search-origin.test.js](../frontend/tests/search-origin.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00385 a change of origin resets paging and preserves filters across routes](../frontend/tests/search-origin.test.js#L35) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00386 invalid and missing coordinates never become zero-distance results](../frontend/tests/search-origin.test.js#L53) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00387 campus labels are recovered from shared coordinates without replacing a custom pin](../frontend/tests/search-origin.test.js#L68) | `test` | — | — | `assert.equal` |
| [T00388 inline predefined locations cover all 6 verified landmarks and Vietnamese search](../frontend/tests/search-origin.test.js#L78) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00389 custom radius validation rejects zero, negative, non-numeric, and values above 50 km](../frontend/tests/search-origin.test.js#L94) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00390 unified location state preserves non-GPS sources in URL and keeps current GPS out of URL](../frontend/tests/search-origin.test.js#L110) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00391 geolocation errors cover unsupported, insecure context, denied, unavailable, and timeout](../frontend/tests/search-origin.test.js#L155) | `test` | — | — | `assert.match` |

## [frontend/tests/search-prototype.test.js](../frontend/tests/search-prototype.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00392 search supports prototype keyword links and rejects unknown filters without fabricated results](../frontend/tests/search-prototype.test.js#L11) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00393 changing filters resets pagination and keeps unrelated URL state; page navigation preserves filters](../frontend/tests/search-prototype.test.js#L15) | `test` | — | — | `assert.equal` |
| [T00394 search preserves literal keywords that are also filter values](../frontend/tests/search-prototype.test.js#L22) | `test` | — | — | `assert.equal` |
| [T00395 search defaults to newest and preserves explicit legacy sort links](../frontend/tests/search-prototype.test.js#L30) | `test` | — | — | `assert.equal` |
| [T00396 advanced criteria are sent to the API with zero-based pagination, before server pagination](../frontend/tests/search-prototype.test.js#L37) | `test` | — | — | `assert.equal` |

## [frontend/tests/sepay-and-qr-redesign.test.js](../frontend/tests/sepay-and-qr-redesign.test.js)

Web · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00397 room booking explains unavailable SePay transfers and blocks an unavailable selection](../frontend/tests/sepay-and-qr-redesign.test.js#L37) | `test` | — | — | `assert.match` |
| [T00398 sepay-helpers masks account numbers, formats dates safely, and resolves unified multi-account SePay statuses](../frontend/tests/sepay-and-qr-redesign.test.js#L47) | `test` | — | — | `assert.equal` · `assert.match` · `assert.deepEqual` |
| [T00399 room-listing-qr-helpers computes non-mutually-exclusive stats, filters accurately, and groups only by official floor](../frontend/tests/sepay-and-qr-redesign.test.js#L160) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00400 SepaySettings & ReceivingAccountsSection enforce Unified Property Payment Account UX and strict SePay security](../frontend/tests/sepay-and-qr-redesign.test.js#L197) | `test` | — | — | `assert.match` · `assert.doesNotMatch` · `assert.ok` |
| [T00401 RoomListingQRModal and RoomDepositTools enforce 40/60 two-column layout, safe QR invalidation, search/filter, and dual badges](../frontend/tests/sepay-and-qr-redesign.test.js#L326) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |

## [frontend/tests/service-applications-view.test.js](../frontend/tests/service-applications-view.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00402 staff filters combine status, category and accent-insensitive applicant or ID search](../frontend/tests/service-applications-view.test.js#L15) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00403 staff queue sorting leaves source intact and counts all statuses independently](../frontend/tests/service-applications-view.test.js#L23) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00404 missing price stays unknown and negotiated quotes are explicit](../frontend/tests/service-applications-view.test.js#L29) | `test` | — | — | `assert.equal` |

## [frontend/tests/service-cancellation.test.js](../frontend/tests/service-cancellation.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00405 cancellation uses the revision and validates confirmed state; both lists accept cancelled history](../frontend/tests/service-cancellation.test.js#L13) | `test` | `serviceRegistrationApi.cancel` · `serviceRegistrationApi.mine` · `serviceReviewApi.list` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |

## [frontend/tests/service-catalog.test.js](../frontend/tests/service-catalog.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00406 search accepts Vietnamese without accents and combines every active filter](../frontend/tests/service-catalog.test.js#L16) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00407 areas come from service data with duplicates removed and null fields tolerated](../frontend/tests/service-catalog.test.js#L24) | `test` | — | — | `assert.deepEqual` |

## [frontend/tests/service-discovery.test.js](../frontend/tests/service-discovery.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00408 legacy category aliases resolve to actual database IDs; unknown IDs never select all services](../frontend/tests/service-discovery.test.js#L12) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00409 services search combines actual category, coverage and accent-insensitive text](../frontend/tests/service-discovery.test.js#L15) | `test` | — | — | `assert.deepEqual` |
| [T00410 service counts distinguish providers from services and leave zero-service categories at zero](../frontend/tests/service-discovery.test.js#L18) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00411 price sorting keeps unknown quotes last, honors explicit zero prices and never changes source order](../frontend/tests/service-discovery.test.js#L21) | `test` | — | — | `assert.deepEqual` · `assert.equal` |

## [frontend/tests/service-feedback.test.js](../frontend/tests/service-feedback.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00412 rating API preserves zero stars, submits images, and rejects unconfirmed responses](../frontend/tests/service-feedback.test.js#L12) | `test` | `api.rate` · `api.ratings` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00413 complaints send revision, evidence and explicit staff decisions; private photos use authentication](../frontend/tests/service-feedback.test.js#L38) | `test` | `api.explain` · `api.decide` · `api.image` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00414 review and evidence images enforce count, content type and size](../frontend/tests/service-feedback.test.js#L67) | `test` | — | — | `assert.equal` · `assert.ok` |

## [frontend/tests/service-form.test.js](../frontend/tests/service-form.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00415 Vietnamese money display preserves the unformatted amount sent to the API](../frontend/tests/service-form.test.js#L11) | `test` | — | — | `assert.equal` |

## [frontend/tests/service-identity.test.js](../frontend/tests/service-identity.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00416 requires explicit front and back identity evidence, not generic documents or duplicate fronts](../frontend/tests/service-identity.test.js#L21) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00417 rejects empty, oversize and non-image identity uploads, including replacement of a retained side](../frontend/tests/service-identity.test.js#L31) | `test` | — | — | `assert.ok` |
| [T00418 sends identity as private multipart parts in submit, change and resubmit](../frontend/tests/service-identity.test.js#L37) | `test` | `api.submit` · `api.change` · `api.resubmit` | — | `assert.equal` |

## [frontend/tests/service-live.test.js](../frontend/tests/service-live.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00419 service background updates pause when hidden, coalesce reads and abort on unmount](../frontend/tests/service-live.test.js#L12) | `test` | — | — | `assert.fail` · `assert.equal` |

## [frontend/tests/service-management.test.js](../frontend/tests/service-management.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00420 owner removal sends only revision and requires confirmed soft deletion](../frontend/tests/service-management.test.js#L12) | `test` | `api.remove` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00421 service changes upload the proposed image and preserve target/version for review](../frontend/tests/service-management.test.js#L29) | `test` | `api.change` · `api.mine` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |

## [frontend/tests/service-registration.test.js](../frontend/tests/service-registration.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00422 image submissions retain cancellation and the legacy signal-only call](../frontend/tests/service-registration.test.js#L15) | `test` | `serviceRegistrationApi.submit` | — | `assert.equal` |
| [T00423 field validation returns every correction without discarding valid input](../frontend/tests/service-registration.test.js#L33) | `test` | — | — | `assert.deepEqual` · `assert.match` · `assert.equal` · `assert.ok` |
| [T00424 duplicate-name conflicts belong to the name field; stale conflicts stay global](../frontend/tests/service-registration.test.js#L49) | `test` | — | — | `assert.deepEqual` |
| [T00425 service registration validates pricing and optional evidence](../frontend/tests/service-registration.test.js#L57) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00426 submission sends multipart evidence and refuses unconfirmed success](../frontend/tests/service-registration.test.js#L69) | `test` | `serviceRegistrationApi.submit` · `serviceRegistrationApi.current` | — | `assert.equal` · `assert.ok` · `assert.rejects` |
| [T00427 field errors identify each invalid control and allow optional email and negotiated price](../frontend/tests/service-registration.test.js#L100) | `test` | — | — | `assert.ok` · `assert.equal` · `assert.deepEqual` |

## [frontend/tests/service-requests.test.js](../frontend/tests/service-requests.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00428 Vietnam schedules have an explicit offset independent of the browser timezone](../frontend/tests/service-requests.test.js#L12) | `test` | — | — | `assert.equal` · `assert.match` · `assert.throws` |
| [T00429 request API preserves revision, uses authenticated endpoints and rejects fake success](../frontend/tests/service-requests.test.js#L21) | `test` | `serviceRequestsApi.respond` · `serviceRequestsApi.mine` · `serviceRequestsApi.submit` | — | `assert.equal` · `assert.rejects` |

## [frontend/tests/service-review.test.js](../frontend/tests/service-review.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00430 approval needs no reason; supplement and rejection require specific feedback](../frontend/tests/service-review.test.js#L13) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.match` |
| [T00431 review sends authenticated server mutations without assignment and rejects invalid success](../frontend/tests/service-review.test.js#L25) | `test` | `serviceReviewApi.review` · `serviceReviewApi.detail` · `publicServicesApi.list` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |

## [frontend/tests/service-supplement.test.js](../frontend/tests/service-supplement.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00432 supplement keeps private evidence via IDs and submits the same application revision](../frontend/tests/service-supplement.test.js#L13) | `test` | `serviceRegistrationApi.resubmit` · `serviceReviewApi.supplement` | — | `assert.equal` · `assert.ok` · `assert.deepEqual` · `assert.rejects` |

## [frontend/tests/services-redesign.test.js](../frontend/tests/services-redesign.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00433 discoverServices supports newest sorting alongside recommended, price-asc, price-desc, and name](../frontend/tests/services-redesign.test.js#L21) | `test` | — | — | `assert.deepEqual` |
| [T00434 Service List and Service Card enforce NestHub marketplace layout, filters, sort options, and pagination](../frontend/tests/services-redesign.test.js#L32) | `test` | — | — | `assert.match` |
| [T00435 Service Detail enforces Breadcrumb, 65/35 two-column sticky layout, conditions, reviews, and mobile action bar](../frontend/tests/services-redesign.test.js#L72) | `test` | — | — | `assert.match` |

## [frontend/tests/session-destination.test.js](../frontend/tests/session-destination.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00436 new actor never resumes another role portal after authentication](../frontend/tests/session-destination.test.js#L10) | `test` | — | — | `assert.equal` |
| [T00437 authorized deep links preserve query/hash, while unsafe and auth targets return home](../frontend/tests/session-destination.test.js#L17) | `test` | — | — | `assert.equal` |

## [frontend/tests/staff-api.test.js](../frontend/tests/staff-api.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00438 staff detail and binary files use authenticated implemented routes](../frontend/tests/staff-api.test.js#L16) | `test` | `staffApi.detail` · `staffApi.file` | — | `assert.equal` · `assert.deepEqual` |
| [T00439 staff reviews are POSTed, not local fake mutations](../frontend/tests/staff-api.test.js#L30) | `test` | `staffApi.review` | — | `assert.equal` · `assert.deepEqual` |
| [T00440 review cannot omit the server assignment version and preserves authorization failures](../frontend/tests/staff-api.test.js#L40) | `test` | `staffApi.review` | — | `assert.rejects` · `assert.equal` |
| [T00441 invalid IDs and malformed/error responses never fall back to sample records](../frontend/tests/staff-api.test.js#L48) | `test` | `staffApi.detail` · `staffApi.dashboard` · `staffApi.verifications` | — | `assert.rejects` |
| [T00442 supplement requests persist via review API and accept the new status](../frontend/tests/staff-api.test.js#L59) | `test` | `staffApi.review` · `staffApi.verifications` | — | `assert.equal` · `assert.deepEqual` |

## [frontend/tests/staff-community-view.test.js](../frontend/tests/staff-community-view.test.js)

Web · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00443 moderation defaults to the pending queue and keeps explicit all-status deep links](../frontend/tests/staff-community-view.test.js#L11) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00444 moderation counts backend statuses across all categories, independently from active filters](../frontend/tests/staff-community-view.test.js#L12) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00445 moderation combines search/category/status and FIFO without mutating the server response](../frontend/tests/staff-community-view.test.js#L13) | `test` | — | — | `assert.deepEqual` |

## [frontend/tests/staff-host-applications.test.js](../frontend/tests/staff-host-applications.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00446 formatProcessedBreakdown formats approved and rejected counts from backend stats](../frontend/tests/staff-host-applications.test.js#L52) | `test` | — | — | `assert.equal` |
| [T00447 isKpiStatusActive matches ALL, PENDING_REVIEW, NEEDS_CHANGES, and PROCESSED states](../frontend/tests/staff-host-applications.test.js#L58) | `test` | — | — | `assert.equal` |
| [T00448 isLongPendingApplication flags PENDING_REVIEW records waiting &gt;= 48 hours](../frontend/tests/staff-host-applications.test.js#L68) | `test` | — | — | `assert.equal` |
| [T00449 formatRelativeTime and formatApplicationDate format timestamps accurately](../frontend/tests/staff-host-applications.test.js#L76) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00450 status labels, badge tones, and registration field labels cover all backend enums](../frontend/tests/staff-host-applications.test.js#L86) | `test` | — | — | `assert.equal` |
| [T00451 staffHostApi.list, detail, and review communicate with /api/host-applications](../frontend/tests/staff-host-applications.test.js#L102) | `test` | `staffHostApi.list` · `staffHostApi.detail` · `staffHostApi.review` | — | `assert.equal` · `assert.ok` |
| [T00452 Staff Host Registration components and styles satisfy SaaS Admin Dashboard & safety contracts](../frontend/tests/staff-host-applications.test.js#L179) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |

## [frontend/tests/staff-sidebar-redesign.test.js](../frontend/tests/staff-sidebar-redesign.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00453 STAFF_NAV_GROUPS has exact 4 groups, 9 items, exact order, and excludes removed account/messaging/community menus](../frontend/tests/staff-sidebar-redesign.test.js#L22) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.ok` |
| [T00454 isStaffNavItemActive and formatStaffSidebarBadge match query views, detail routes, and hide zero badges](../frontend/tests/staff-sidebar-redesign.test.js#L79) | `test` | — | — | `assert.equal` |
| [T00455 StaffSidebar, PortalLayout, and staff-sidebar.css meet design system, collapsible, badge, and isolation contracts](../frontend/tests/staff-sidebar-redesign.test.js#L117) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |

## [frontend/tests/staff-support-management.test.js](../frontend/tests/staff-support-management.test.js)

Web · Node · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00456 support-tickets-store normalizes tickets, maps dynamic Staff actions, and enforces Staff role permission](../frontend/tests/staff-support-management.test.js#L22) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.throws` · `assert.ok` |
| [T00457 StaffAssistanceRequestsPage, StaffTicketDrawer, and CSS satisfy Modern SaaS Helpdesk spec](../frontend/tests/staff-support-management.test.js#L73) | `test` | — | — | `assert.doesNotMatch` · `assert.match` |

## [frontend/tests/staff-verifications.test.js](../frontend/tests/staff-verifications.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00458 combined approval requires both identity sides and fire safety before granting host access](../frontend/tests/staff-verifications.test.js#L19) | `test` | — | — | `assert.equal` |
| [T00459 status tabs separate APPROVED and REJECTED and compute exact live metrics](../frontend/tests/staff-verifications.test.js#L120) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00460 filtering supports status tags, classification chips, Vietnamese folding, and SLA priority sort](../frontend/tests/staff-verifications.test.js#L141) | `test` | — | — | `assert.deepEqual` |
| [T00461 queue offers only a detail link for every status and permission](../frontend/tests/staff-verifications.test.js#L174) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00462 waiting reminder uses latest submission, only after 48 hours and only pending review](../frontend/tests/staff-verifications.test.js#L186) | `test` | — | — | `assert.equal` |
| [T00463 detail decision panel actions adapt per workflow state without dead disabled buttons on finalized records](../frontend/tests/staff-verifications.test.js#L202) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.ok` |
| [T00464 verification queue defaults to latest submission first, including resubmissions and undated records last](../frontend/tests/staff-verifications.test.js#L288) | `test` | — | — | `assert.deepEqual` |
| [T00465 submission badges distinguish initial submission, updates, and later supplements](../frontend/tests/staff-verifications.test.js#L291) | `test` | — | — | `assert.equal` |

## [frontend/tests/supplement-request.test.js](../frontend/tests/supplement-request.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00466 Checklist shows submitted values, custom quiet hours and updated document labels without inventing missing values](../frontend/tests/supplement-request.test.js#L11) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00467 Only selected checklist items and trimmed notes reach the owner](../frontend/tests/supplement-request.test.js#L31) | `test` | — | — | `assert.match` · `assert.ok` · `assert.equal` |
| [T00468 parseSupplementFeedback maps per-field notes and existing checklist bullets to inline field notes](../frontend/tests/supplement-request.test.js#L43) | `test` | — | — | `assert.equal` · `assert.ok` |

## [frontend/tests/tenant-bills.test.js](../frontend/tests/tenant-bills.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00469 tenant billing sorts overdue first, then upcoming due, then remaining unpaid](../frontend/tests/tenant-bills.test.js#L29) | `test` | — | — | `assert.deepEqual` |
| [T00470 total summary stays independent of filters and pagination and excludes cancelled/draft bills](../frontend/tests/tenant-bills.test.js#L45) | `test` | — | — | `assert.equal` |
| [T00471 multi-month period label and submission status separation work accurately](../frontend/tests/tenant-bills.test.js#L73) | `test` | — | — | `assert.match` · `assert.equal` |
| [T00472 proof image signature validation verifies magic bytes, MIME, and 5MB cap](../frontend/tests/tenant-bills.test.js#L89) | `test` | — | — | `assert.equal` |
| [T00473 tenant bills CSS and components enforce centered 55/45 modal, zero !important hacks, and renamed menu](../frontend/tests/tenant-bills.test.js#L103) | `test` | — | — | `assert.doesNotMatch` · `assert.match` |

## [frontend/tests/tenant-messaging-center.test.js](../frontend/tests/tenant-messaging-center.test.js)

Web · Node · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00474 Tenant landlord contact deduplication merges by landlordId & conversationId (never duplicates, never merges same-name strangers)](../frontend/tests/tenant-messaging-center.test.js#L91) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00475 Tenant MessagesPage V2 eliminates duplicate Report Incident buttons and includes My Reports Drawer & Rental Card](../frontend/tests/tenant-messaging-center.test.js#L127) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |

## [frontend/tests/utilities-v2.test.js](../frontend/tests/utilities-v2.test.js)

Web · Node · M01

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00476 evaluateMeterRow calculates electricity/water accurately and supports water minimum cubic meters](../frontend/tests/utilities-v2.test.js#L29) | `test` | — | — | `assert.equal` · `assert.match` |
| [T00477 monthDateRangeLabel formats period date span accurately](../frontend/tests/utilities-v2.test.js#L80) | `test` | — | — | `assert.equal` |
| [T00478 parsePastedReadings safely parses multi-line spreadsheet paste and rejects malformed text](../frontend/tests/utilities-v2.test.js#L85) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00479 computeMeterStats distinguishes estimated vs finalized amounts accurately](../frontend/tests/utilities-v2.test.js#L92) | `test` | — | — | `assert.equal` |
| [T00480 water totals use the pricing method and minimum for each tenancy](../frontend/tests/utilities-v2.test.js#L109) | `test` | — | — | `assert.equal` |
| [T00481 sidebar TÀI CHÍNH & TIỆN ÍCH (Điện & nước), routes, legacy redirect, and visual reference screens match specification](../frontend/tests/utilities-v2.test.js#L122) | `test` | — | — | `assert.ok` · `assert.match` · `assert.doesNotMatch` · `assert.equal` |

## [frontend/tests/verification-detail.test.js](../frontend/tests/verification-detail.test.js)

Web · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00482 staff map uses only explicit valid coordinates, never a default neighborhood pin](../frontend/tests/verification-detail.test.js#L10) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00483 map links encode untrusted address text as a query rather than opening supplied URLs](../frontend/tests/verification-detail.test.js#L17) | `test` | — | — | `assert.ok` |
| [T00484 file sizes reflect actual persisted bytes and keep missing legacy metadata unknown](../frontend/tests/verification-detail.test.js#L18) | `test` | — | — | `assert.equal` |
| [T00485 verification files show latest upload first with stable document-ID ordering and unknown times last](../frontend/tests/verification-detail.test.js#L20) | `test` | — | — | `assert.deepEqual` |

## [frontend/tests/vietmap-location.test.js](../frontend/tests/vietmap-location.test.js)

Web · Node · M09

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00486 location search sends focus in latitude/longitude order to authenticated backend only](../frontend/tests/vietmap-location.test.js#L14) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00487 place preserves opaque reference and reverse preserves exact requested coordinates](../frontend/tests/vietmap-location.test.js#L18) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00488 malformed coordinates, results and upstream errors do not turn into a successful selection](../frontend/tests/vietmap-location.test.js#L25) | `test` | — | — | `assert.rejects` |

## [frontend/tests/viewing-offers.test.js](../frontend/tests/viewing-offers.test.js)

Web · Node · M11

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00489 only a pending, unexpired availability offer can be answered](../frontend/tests/viewing-offers.test.js#L12) | `test` | — | — | `assert.equal` |
| [T00490 availability and accept/decline APIs preserve explicit snapshots and offer revisions](../frontend/tests/viewing-offers.test.js#L20) | `test` | `viewingApi.applyAvailability` · `viewingApi.respondOffer` | — | `assert.ok` · `assert.deepEqual` |

## [mobile/tests/accommodations.test.ts](../mobile/tests/accommodations.test.ts)

Mobile · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00491 a slow AI response can finish after the default timeout when given a longer deadline](../mobile/tests/accommodations.test.ts#L34) | `test` | `api.requestJson` | `context.mock.timers.enable` · `context.mock.timers.tick` | `assert.rejects` · `assert.equal` |
| [T00492 the longer deadline still bounds AI response-body parsing with a specific message](../mobile/tests/accommodations.test.ts#L49) | `test` | `controller.error` · `api.requestJson` | `context.mock.timers.enable` · `context.mock.timers.tick` | `assert.rejects` |
| [T00493 search sends server pagination and exact filter/sort contracts](../mobile/tests/accommodations.test.ts#L72) | `test` | `api.fetchAccommodations` | — | `assert.equal` |
| [T00494 detail addresses the exact property and room type and rejects invalid or withdrawn links](../mobile/tests/accommodations.test.ts#L84) | `test` | `api.fetchAccommodationDetail` | — | `assert.equal` · `assert.rejects` |
| [T00495 favorite state batches over 50 IDs and merges all responses](../mobile/tests/accommodations.test.ts#L90) | `test` | `api.fetchFavoriteStates` | — | `assert.deepEqual` · `assert.equal` |
| [T00496 favorite mutations require a session and reject false success envelopes](../mobile/tests/accommodations.test.ts#L99) | `test` | `api.toggleFavoriteApi` | — | `assert.rejects` |
| [T00497 viewing sends bearer and exact backend body; backend conflict remains visible](../mobile/tests/accommodations.test.ts#L106) | `test` | `api.createViewing` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00498 viewing dates use Vietnam calendar boundaries and reject invalid dates and past times](../mobile/tests/accommodations.test.ts#L115) | `test` | `api.validateViewingTime` | — | `assert.equal` · `assert.ok` |
| [T00499 caller cancellation is passed through to the network](../mobile/tests/accommodations.test.ts#L124) | `test` | `api.fetchAccommodations` · `controller.abort` | — | `fail` · `assert.rejects` |

## [mobile/tests/auth.test.ts](../mobile/tests/auth.test.ts)

Mobile · Node · M06

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00500 phone OTP endpoints require a verified server result and preserve Google account metadata](../mobile/tests/auth.test.ts#L43) | `test` | `service.createAuthApi` · `api.sendPhoneOtp` · `api.verifyPhoneOtp` · `api.me` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00501 browser Google exchange requires HTTPS, sends a one-time proof and saves only the server session](../mobile/tests/auth.test.ts#L128) | `test` | `service.createAuthApi` · `api.startGoogleBrowser` · `api.redeemGoogleBrowser` | — | `assert.rejects` · `assert.equal` · `assert.deepEqual` |
| [T00502 validates exact field keys, six-character passwords](../mobile/tests/auth.test.ts#L156) | `test` | `service.validateLogin` · `service.validateRegister` | — | `assert.deepEqual` · `assert.equal` |
| [T00503 requires explicit API configuration and rejects malformed configuration before fetch](../mobile/tests/auth.test.ts#L164) | `test` | `service.createAuthApi` · `api.login` | — | `assert.rejects` · `assert.equal` |
| [T00504 sends exact endpoint bodies, hardcodes USER, preserves password and omits cookies](../mobile/tests/auth.test.ts#L175) | `test` | `service.createAuthApi` · `api.login` · `api.register` | — | `assert.equal` · `assert.deepEqual` |
| [T00505 sends and verifies the registration OTP against the same email](../mobile/tests/auth.test.ts#L191) | `test` | `service.createAuthApi` · `api.sendRegistrationOtp` · `api.verifyRegistrationOtp` | — | `assert.equal` · `assert.deepEqual` |
| [T00506 rejects invalid envelopes, missing token, malformed user and failed envelopes on HTTP 200](../mobile/tests/auth.test.ts#L211) | `test` | `service.createAuthApi` | — | `assert.rejects` |
| [T00507 maps server validation fields, excludes unknown fields and retains Vietnamese error](../mobile/tests/auth.test.ts#L221) | `test` | `service.createAuthApi` · `api.register` | — | `assert.rejects` · `assert.ok` · `assert.equal` · `assert.deepEqual` |
| [T00508 distinguishes network, timeout and caller cancellation](../mobile/tests/auth.test.ts#L234) | `test` | `service.createAuthApi` · `controller.abort` | — | `assert.rejects` |
| [T00509 /me uses bearer without requiring another token; logout requires real success](../mobile/tests/auth.test.ts#L252) | `test` | `service.createAuthApi` · `api.me` · `api.logout` | — | `assert.equal` · `assert.rejects` |
| [T00510 web storage is ephemeral and native storage never silently falls back](../mobile/tests/auth.test.ts#L269) | `test` | — | — | `assert.equal` · `assert.rejects` |
| [T00511 restores only after /me confirms token and retains retryable network failure](../mobile/tests/auth.test.ts#L280) | `test` | — | — | `assert.equal` |
| [T00512 unauthorized restore deletes saved session; storage deletion errors are visible](../mobile/tests/auth.test.ts#L299) | `test` | — | — | `assert.equal` |
| [T00513 old restore and unmounted requests cannot overwrite a new login](../mobile/tests/auth.test.ts#L313) | `test` | — | — | `assert.equal` |
| [T00514 duplicate auth submissions are blocked synchronously and failures release the guard](../mobile/tests/auth.test.ts#L334) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00515 persistence failure cannot publish authenticated user and partial writes are cleaned up](../mobile/tests/auth.test.ts#L351) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00516 unmount during token write cancels authentication and cleans up before completing](../mobile/tests/auth.test.ts#L363) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00517 logout clears local session even if backend fails, but rejects to expose failure](../mobile/tests/auth.test.ts#L379) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00518 logout persistence failure rejects and never reports a completed local logout](../mobile/tests/auth.test.ts#L391) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00519 effect cleanup and restart ignore a late result from the first restore](../mobile/tests/auth.test.ts#L403) | `test` | — | — | `assert.equal` |
| [T00520 native storage awaits SecureStore and uses a device-only keychain accessibility](../mobile/tests/auth.test.ts#L420) | `test` | — | — | `assert.equal` |
| [T00521 Google login sends only idToken and accepts only the server session](../mobile/tests/auth.test.ts#L450) | `test` | `service.createAuthApi` · `api.googleLogin` | — | `assert.equal` · `assert.deepEqual` · `assert.rejects` |
| [T00522 Google backend rejection cannot create a local authenticated session](../mobile/tests/auth.test.ts#L467) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00523 Google session persists HL-RCS JWT and shares duplicate-submission protection](../mobile/tests/auth.test.ts#L475) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00524 Google endpoint preserves backend errors and rejects malformed successful payloads](../mobile/tests/auth.test.ts#L486) | `test` | `service.createAuthApi` | — | `assert.rejects` |
| [T00525 profile update uses authenticated PUT and only fields supported by the backend](../mobile/tests/auth.test.ts#L494) | `test` | `service.createAuthApi` · `api.updateProfile` | — | `assert.equal` · `assert.deepEqual` |
| [T00526 profile validation matches backend name phone length and avatar constraints](../mobile/tests/auth.test.ts#L505) | `test` | `service.validateProfile` | — | `assert.equal` · `assert.ok` |
| [T00527 profile save immediately synchronizes the shared session without replacing JWT](../mobile/tests/auth.test.ts#L511) | `test` | — | — | `assert.equal` |
| [T00528 profile updates cannot publish another account or a response after unmount](../mobile/tests/auth.test.ts#L517) | `test` | — | — | `assert.rejects` · `assert.equal` · `assert.notEqual` |
| [T00529 guest profile mutations do not call the backend](../mobile/tests/auth.test.ts#L526) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00530 password update sends exact old/new fields and retains whitespace and existing session policy](../mobile/tests/auth.test.ts#L531) | `test` | `service.createAuthApi` · `api.changePassword` · `service.validatePasswordChange` | — | `assert.equal` · `assert.deepEqual` · `assert.ok` |
| [T00531 expired authentication on a profile write clears private account state and token](../mobile/tests/auth.test.ts#L543) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00532 a Staff login can use a phone and the first password change ends the temporary session](../mobile/tests/auth.test.ts#L550) | `test` | `api.login` | — | `assert.equal` · `assert.ok` |

## [mobile/tests/community.test.ts](../mobile/tests/community.test.ts)

Mobile · Node · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00533 formats community prices accurately per category and never turns empty price into 0](../mobile/tests/community.test.ts#L57) | `test` | `api.formatCommunityPrice` · `api.parsePostPriceInput` | — | `assert.equal` |
| [T00534 validates Step 1 and Step 2 strictly matching backend CommunityPostRequest rules](../mobile/tests/community.test.ts#L68) | `test` | `api.validateStep1` · `api.validateStep2` · `api.validateCommunityPost` · `api.resolveZaloUrl` | — | `assert.ok` · `assert.equal` |
| [T00535 rich-text serializer produces backend-valid CommunityPostFormatting JSON and round-trips cleanly](../mobile/tests/community.test.ts#L122) | `test` | `api.buildFormatFromToolbar` · `api.readPostDocument` · `api.postDocumentText` · `api.extractToolbarFromDocument` | — | `assert.ok` · `assert.equal` |
| [T00536 media validators enforce JPG/PNG &lt;= 5 MB and MP4 &lt;= 50 MB & &lt;= 3 minutes](../mobile/tests/community.test.ts#L147) | `test` | `api.validatePhotoCandidate` · `api.validateVideoCandidate` | — | `assert.ok` · `assert.equal` |
| [T00537 ownership and moderation permissions match backend rules strictly](../mobile/tests/community.test.ts#L164) | `test` | `api.canEditCommunityPost` · `api.canDeleteCommunityPost` · `api.canReportCommunityPost` | — | `assert.equal` |
| [T00538 payload builder isolates retained media to edit mode and never hardcodes support hotline](../mobile/tests/community.test.ts#L178) | `test` | `api.buildCommunityPostPayload` · `api.getSupportContactConfig` | — | `assert.equal` |

## [mobile/tests/favorites.test.ts](../mobile/tests/favorites.test.ts)

Mobile · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00539 list API uses bearer pagination and preserves unavailable saved references](../mobile/tests/favorites.test.ts#L85) | `test` | — | — | `assert.equal` |
| [T00540 state queries batch at 50 and server rejection is never treated as an empty success](../mobile/tests/favorites.test.ts#L93) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.rejects` · `failed.favoritesApi.list` |
| [T00541 all subscribers receive one shared optimistic state and authoritative favorite ID](../mobile/tests/favorites.test.ts#L103) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00542 rapid repeated taps issue a single save and never DELETE an optimistic -1](../mobile/tests/favorites.test.ts#L111) | `test` | — | — | `assert.equal` |
| [T00543 failed removal restores the heart and keeps the original list and total](../mobile/tests/favorites.test.ts#L117) | `test` | — | — | `assert.rejects` · `assert.equal` · `assert.ok` |
| [T00544 stale state hydration cannot resurrect a successfully removed favorite](../mobile/tests/favorites.test.ts#L122) | `test` | — | — | `assert.equal` |
| [T00545 stopping an account invalidates pending token acquisition before any mutation is sent](../mobile/tests/favorites.test.ts#L127) | `test` | — | — | `assert.equal` |
| [T00546 refresh failure retains cached records and is distinct from a real empty list](../mobile/tests/favorites.test.ts#L133) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00547 offset pagination revalidates loaded pages after removal without skipping shifted rows](../mobile/tests/favorites.test.ts#L138) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00548 simultaneous pagination callbacks do not duplicate a page request](../mobile/tests/favorites.test.ts#L144) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00549 expired token asks the existing auth flow to revalidate and shows an error](../mobile/tests/favorites.test.ts#L147) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00550 disabled roles and guests never call Favorites API](../mobile/tests/favorites.test.ts#L150) | `test` | — | — | `assert.equal` |
| [T00551 initial list invalidated by an overlapping mutation is automatically retried after it settles](../mobile/tests/favorites.test.ts#L154) | `test` | — | — | `assert.equal` |

## [mobile/tests/google-sign-in.test.ts](../mobile/tests/google-sign-in.test.ts)

Mobile · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00552 Expo Go never imports native Google SDK and returns a clear configuration limitation](../mobile/tests/google-sign-in.test.ts#L60) | `test` | — | — | `assert.equal` · `assert.rejects` |
| [T00553 Expo Go opens the browser handoff without sharing the redemption proof or loading the native SDK](../mobile/tests/google-sign-in.test.ts#L66) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.rejects` |
| [T00554 iOS requires its actual client ID before loading native code](../mobile/tests/google-sign-in.test.ts#L76) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00555 iOS requires a bundle identifier even if an iOS client ID was configured](../mobile/tests/google-sign-in.test.ts#L80) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00556 iOS configures its own client ID and preserves the server audience](../mobile/tests/google-sign-in.test.ts#L86) | `test` | — | — | `assert.equal` |
| [T00557 native sign in rejects an invalid web client ID before loading the SDK](../mobile/tests/google-sign-in.test.ts#L93) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00558 native sign in requests server audience and returns ID token, not provider profile](../mobile/tests/google-sign-in.test.ts#L99) | `test` | — | — | `assert.equal` |
| [T00559 cancelled Google chooser does not return a credential](../mobile/tests/google-sign-in.test.ts#L104) | `test` | — | — | `assert.equal` |

## [mobile/tests/host-onboarding.test.ts](../mobile/tests/host-onboarding.test.ts)

Mobile · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00560 banner state hides for STAFF and ADMIN roles](../mobile/tests/host-onboarding.test.ts#L69) | `test` | — | — | `assert.equal` |
| [T00561 banner state adapts CTA and navigation for guest, eligible, draft, pending, supplement, approved, and host](../mobile/tests/host-onboarding.test.ts#L88) | `test` | — | — | `assert.equal` |
| [T00562 Stage 1 requires a verified phone, the partner agreement, and both CCCD sides](../mobile/tests/host-onboarding.test.ts#L146) | `test` | — | — | `assert.ok` · `assert.deepEqual` · `assert.equal` |
| [T00563 Stage 1 accepts server-stored CCCD without forcing re-upload and rejects invalid MIME/size](../mobile/tests/host-onboarding.test.ts#L181) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00564 Stage 2 validation reuses CCCD from Stage 1 and does not require duplicate idCard upload](../mobile/tests/host-onboarding.test.ts#L202) | `test` | — | — | `assert.equal` |
| [T00565 draft serialization never stores raw CCCD data or file URIs and flags needsMediaReattach on restore](../mobile/tests/host-onboarding.test.ts#L226) | `test` | — | — | `assert.equal` |
| [T00566 Stage 3 status metadata maps PENDING, NEEDS_SUPPLEMENT, REJECTED, and APPROVED accurately](../mobile/tests/host-onboarding.test.ts#L268) | `test` | — | — | `assert.equal` |
| [T00567 resolveSafeRedirect allows only known internal routes and blocks open redirects](../mobile/tests/host-onboarding.test.ts#L290) | `test` | — | — | `assert.equal` |

## [mobile/tests/host-viewings.test.ts](../mobile/tests/host-viewings.test.ts)

Mobile · Node · M11

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00568 Vietnam timezone calendar helpers build accurate Mon-Sun weeks, months, and year transitions](../mobile/tests/host-viewings.test.ts#L77) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00569 property color mapping, day indexing, stats, search/status filtering and session grouping are accurate](../mobile/tests/host-viewings.test.ts#L103) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.deepEqual` |
| [T00570 free-time selection enforces from &lt; to, 15-min review lead cutoff, PENDING only, and 50-item cap](../mobile/tests/host-viewings.test.ts#L189) | `test` | — | — | `assert.equal` · `assert.deepEqual` · `assert.ok` |
| [T00571 approveIndividually reports exact partial-success outcomes without marking failed items confirmed](../mobile/tests/host-viewings.test.ts#L275) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00572 buildHostViewingTimeline only uses real backend timestamps and never invents COMPLETED status](../mobile/tests/host-viewings.test.ts#L355) | `test` | — | — | `assert.equal` · `assert.ok` |

## [mobile/tests/host.test.ts](../mobile/tests/host.test.ts)

Mobile · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00573 guests and tenant roles do not dispatch host API reads or mutations](../mobile/tests/host.test.ts#L32) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00574 refresh reads complete owner resources and deduplicates simultaneous calls](../mobile/tests/host.test.ts#L33) | `test` | — | — | `assert.equal` |
| [T00575 one failed section does not erase successful sections or cached data](../mobile/tests/host.test.ts#L34) | `test` | — | — | `assert.ok` |
| [T00576 logout invalidates token acquisition and clears all private data](../mobile/tests/host.test.ts#L35) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00577 mutations use shared pending guard and refresh authoritative resources](../mobile/tests/host.test.ts#L36) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00578 mutation errors are visible and pending lock is released](../mobile/tests/host.test.ts#L37) | `test` | — | — | `assert.rejects` · `assert.equal` · `assert.ok` |
| [T00579 unknown room statuses are not counted as occupied](../mobile/tests/host.test.ts#L38) | `test` | — | — | `assert.equal` |
| [T00580 invalid resource envelopes fail instead of reporting zero counts](../mobile/tests/host.test.ts#L39) | `test` | — | — | `assert.throws` |
| [T00581 authorization loss clears all private resource caches and revalidates auth](../mobile/tests/host.test.ts#L41) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00582 opening host viewings selects one resource and idle time never creates another read](../mobile/tests/host.test.ts#L43) | `test` | — | `t.mock.timers.enable` · `t.mock.timers.tick` | `assert.deepEqual` · `assert.equal` |
| [T00583 a source event during an inflight read queues one follow-up across multiple subscribers](../mobile/tests/host.test.ts#L48) | `test` | — | — | `assert.equal` |
| [T00584 missing price is not displayed as zero and custom price precision is preserved](../mobile/tests/host.test.ts#L54) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00585 vacancy overview stays unknown until a complete source exists](../mobile/tests/host.test.ts#L57) | `test` | — | — | `assert.equal` |
| [T00586 vacancy overview uses server totals and preserves real zero](../mobile/tests/host.test.ts#L58) | `test` | — | — | `assert.equal` |
| [T00587 complete rooms fallback counts actual vacant status without claiming the rest occupied](../mobile/tests/host.test.ts#L59) | `test` | — | — | `assert.equal` |
| [T00588 invalid aggregate counts never render negative or impossible totals](../mobile/tests/host.test.ts#L60) | `test` | — | — | `assert.equal` |
| [T00589 room validation rejects foreign types, unsupported status and invalid room codes](../mobile/tests/host.test.ts#L62) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00590 room type validation follows DTO precision and ranges](../mobile/tests/host.test.ts#L63) | `test` | — | — | `assert.equal` |
| [T00591 editing basic type fields retains fees, assets and amenities without changing deposit](../mobile/tests/host.test.ts#L64) | `test` | — | — | `assert.equal` |
| [T00592 conflict responses refresh owner data and preserve mutation error](../mobile/tests/host.test.ts#L65) | `test` | — | — | `assert.rejects` · `assert.equal` · `assert.ok` |
| [T00593 custom multipart transport uses the session token and refreshes the same shared store](../mobile/tests/host.test.ts#L66) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00594 property address removes only repeated commune segments without modifying source data](../mobile/tests/host.test.ts#L68) | `test` | — | — | `assert.equal` |
| [T00595 directions require both real numeric coordinates with valid ranges](../mobile/tests/host.test.ts#L69) | `test` | — | — | `assert.equal` |
| [T00596 public visibility never establishes verification or approval by itself](../mobile/tests/host.test.ts#L70) | `test` | — | — | `assert.equal` |
| [T00597 detail counts distinguish unknown or malformed data from actual zero](../mobile/tests/host.test.ts#L71) | `test` | — | — | `assert.equal` |
| [T00598 pending change proposals remain pending rather than offering direct public edits](../mobile/tests/host.test.ts#L72) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00599 room type inventory separates maintenance rooms instead of computing occupied as total minus vacant](../mobile/tests/host.test.ts#L74) | `test` | — | — | `assert.equal` |
| [T00600 property room types overview keeps unknown counts null and ignores filtered subsets](../mobile/tests/host.test.ts#L89) | `test` | — | — | `assert.equal` |
| [T00601 room type filtering supports accent-insensitive Vietnamese search, unconfirmed filter and price sorting](../mobile/tests/host.test.ts#L98) | `test` | — | — | `assert.equal` |
| [T00602 availability confirmation validator accepts valid CURRENT payload and rejects malformed or stale responses](../mobile/tests/host.test.ts#L112) | `test` | — | — | `assert.equal` · `assert.throws` |
| [T00603 room type detail formatters preserve backend fee units, never turn null into 0 and distinguish custom room prices](../mobile/tests/host.test.ts#L123) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00604 floor grouping preserves distinct stored floor labels like Tang 1 and Tang 01 without merging](../mobile/tests/host.test.ts#L141) | `test` | — | — | `assert.equal` |
| [T00605 room filtering supports search by roomNumber or roomType plus visibility and floor filters](../mobile/tests/host.test.ts#L156) | `test` | — | — | `assert.equal` |
| [T00606 bulk status lease date validation and response validators enforce exact backend contracts](../mobile/tests/host.test.ts#L168) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.throws` |
| [T00607 room detail contract selection, date-only formatting, deposit resolution and delete guards follow backend rules](../mobile/tests/host.test.ts#L181) | `test` | — | — | `assert.equal` · `assert.ok` |

## [mobile/tests/loading.test.ts](../mobile/tests/loading.test.ts)

Mobile · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00608 overlay skips flicker for fast tasks completing within showDelayMs](../mobile/tests/loading.test.ts#L43) | `test` | — | — | `assert.equal` |
| [T00609 overlay shows after showDelayMs and maintains minVisibleMs to prevent visual jitter](../mobile/tests/loading.test.ts#L59) | `test` | — | — | `assert.equal` |
| [T00610 concurrent tasks never cancel each other and fullscreen takes precedence over overlay](../mobile/tests/loading.test.ts#L77) | `test` | — | — | `assert.equal` |
| [T00611 withLoading always clears task state even when async request fails](../mobile/tests/loading.test.ts#L102) | `test` | — | — | `assert.rejects` · `assert.equal` |
| [T00612 mobile GlobalLoading uses NestHub brand tokens, reduced motion and zero role leaks](../mobile/tests/loading.test.ts#L119) | `test` | — | — | `assert.match` · `assert.doesNotMatch` |

## [mobile/tests/payment-settings.test.ts](../mobile/tests/payment-settings.test.ts)

Mobile · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00613 payment QR base64 decoding preserves PNG magic header bytes](../mobile/tests/payment-settings.test.ts#L35) | `test` | — | — | `assert.equal` |
| [T00614 tenant billing money formatter renders remaining balance cleanly](../mobile/tests/payment-settings.test.ts#L48) | `test` | — | — | `assert.match` |

## [mobile/tests/phone-verification.test.ts](../mobile/tests/phone-verification.test.ts)

Mobile · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00615 normalizeVietnamPhone and isValidVietnamMobile match backend rules](../mobile/tests/phone-verification.test.ts#L35) | `test` | `api.normalizeVietnamPhone` · `api.isValidVietnamMobile` | — | `assert.equal` |
| [T00616 maskVietnamPhone and formatVietnamPhoneDisplay present readable phone numbers safely](../mobile/tests/phone-verification.test.ts#L46) | `test` | `api.maskVietnamPhone` · `api.formatVietnamPhoneDisplay` | — | `assert.equal` |
| [T00617 sanitizeOtpInput preserves leading zeros as string and cleans pasted text](../mobile/tests/phone-verification.test.ts#L52) | `test` | `api.sanitizeOtpInput` | — | `assert.equal` |
| [T00618 computeOtpTimings derives resend countdown and expiry strictly from backend timestamps](../mobile/tests/phone-verification.test.ts#L60) | `test` | `api.computeOtpTimings` | — | `assert.equal` |
| [T00619 extractRateLimitSeconds parses backend wait durations without fabricating defaults](../mobile/tests/phone-verification.test.ts#L99) | `test` | `api.extractRateLimitSeconds` | — | `assert.equal` |

## [mobile/tests/property-change.test.ts](../mobile/tests/property-change.test.ts)

Mobile · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00620 resolvePropertyChangeEntry enforces single pending request, draft resume, and supplement flows](../mobile/tests/property-change.test.ts#L121) | `test` | — | — | `assert.equal` |
| [T00621 computePropertyChangeDiff detects hotline, amenities, photos, documents, and reverification triggers accurately](../mobile/tests/property-change.test.ts#L156) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00622 validation blocks unchanged submission and passes routine hotline change without re-uploading documents or map pin](../mobile/tests/property-change.test.ts#L190) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00623 evaluateChangeSections distinguishes unchanged, changed, incomplete, and needs_supplement states](../mobile/tests/property-change.test.ts#L232) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00624 draft serialization never stores local file URIs and flags concurrent versionToken mismatch on restore](../mobile/tests/property-change.test.ts#L262) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00625 propertyChangeStatusMeta maps backend statuses accurately](../mobile/tests/property-change.test.ts#L292) | `test` | — | — | `assert.equal` |

## [mobile/tests/property-registration.test.ts](../mobile/tests/property-registration.test.ts)

Mobile · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00626 manual address and complete documents pass all six steps without a map pin](../mobile/tests/property-registration.test.ts#L27) | `test` | `api.validateRegistration` | — | `assert.equal` |
| [T00627 field-level validation reports both invalid description and phone](../mobile/tests/property-registration.test.ts#L30) | `test` | `api.validateRegistration` | — | `assert.ok` |
| [T00628 location requires a known area and validates both coordinates when provided](../mobile/tests/property-registration.test.ts#L34) | `test` | `api.validateRegistration` | — | `assert.ok` · `assert.equal` |
| [T00629 address lookup exposes only the first candidate confirmed by the place lookup](../mobile/tests/property-registration.test.ts#L39) | `test` | `api.firstResolvedRegistrationAddress` | — | `checked.push` · `assert.deepEqual` · `assert.equal` |
| [T00630 saving a confirmed pin fills empty fields from the location and preserves manual values](../mobile/tests/property-registration.test.ts#L60) | `test` | `api.registrationValues` · `api.registrationLocationPatch` | — | `assert.equal` · `assert.deepEqual` |
| [T00631 a VietMap address can supply one explicitly named commune when old and new areas differ](../mobile/tests/property-registration.test.ts#L79) | `test` | `api.registrationValues` · `api.registrationLocationPatch` | — | `assert.equal` |
| [T00632 full catalog keeps backend IDs and rejects invalid or duplicate quiet hours](../mobile/tests/property-registration.test.ts#L94) | `test` | `api.validateRegistration` | — | `assert.equal` · `assert.ok` |
| [T00633 identity is optional only when existing approved documents will be reused](../mobile/tests/property-registration.test.ts#L100) | `test` | `api.validateRegistration` | — | `assert.ok` · `assert.equal` |
| [T00634 photos and documents have separate MIME and size limits](../mobile/tests/property-registration.test.ts#L106) | `test` | `api.registrationAssetError` · `api.attachmentMime` | — | `assert.ok` · `assert.equal` |
| [T00635 draft restores step and content with no stored files or stale consent](../mobile/tests/property-registration.test.ts#L114) | `test` | `api.draftSnapshot` · `api.restoreDraft` · `api.registrationValues` | — | `assert.equal` |

## [mobile/tests/realtime.test.ts](../mobile/tests/realtime.test.ts)

Mobile · Node · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00636 Expo signals filter types and stale versions, keep only metadata and clean up listeners](../mobile/tests/realtime.test.ts#L22) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00637 foreground signals once per transition and idle time schedules no data work](../mobile/tests/realtime.test.ts#L30) | `test` | — | `t.mock.timers.enable` · `t.mock.timers.tick` | `assert.equal` · `assert.deepEqual` |

## [mobile/tests/rental-contracts.test.ts](../mobile/tests/rental-contracts.test.ts)

Mobile · Node · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00638 separates ACTIVE management status from all 4 signature combinations](../mobile/tests/rental-contracts.test.ts#L98) | `test` | — | — | `assert.equal` |
| [T00639 closed contract or missing tenant phone disables signing actions with clear reasons](../mobile/tests/rental-contracts.test.ts#L143) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00640 validates email invitation responses and keeps the server link on delivery failure](../mobile/tests/rental-contracts.test.ts#L157) | `test` | — | — | `assert.throws` · `assert.equal` |
| [T00641 renders verbatim official HTML across BASIC, HOUSE_RENTAL, drawn SVG signatures and long terms without altering confirmed price](../mobile/tests/rental-contracts.test.ts#L179) | `test` | — | — | `assert.doesNotMatch` · `assert.ok` · `assert.match` |
| [T00642 validates contract list envelope strictly and masks phone preview cleanly](../mobile/tests/rental-contracts.test.ts#L228) | `test` | — | — | `assert.throws` · `assert.equal` |

## [mobile/tests/room-billing.test.ts](../mobile/tests/room-billing.test.ts)

Mobile · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00643 billTotals excludes DRAFT bills, handles zero total safely, and preserves dual status + overdue counts](../mobile/tests/room-billing.test.ts#L77) | `test` | `api.billTotals` · `api.billPaidPercent` | — | `assert.equal` |
| [T00644 filterBills supports code/room/tenant search, simultaneous PARTIAL + OVERDUE filtering, and earlier debt](../mobile/tests/room-billing.test.ts#L102) | `test` | `api.filterBills` | — | `assert.equal` |
| [T00645 validatePaymentInput enforces positive integer &lt;= outstanding and non-future paidOn](../mobile/tests/room-billing.test.ts#L121) | `test` | `api.validatePaymentInput` | — | `assert.equal` · `assert.ok` |
| [T00646 anti-duplicate utilities validation blocks double billing and allows valid supplemental utility bill](../mobile/tests/room-billing.test.ts#L159) | `test` | `api.validateDraftInput` | — | `assert.equal` · `assert.ok` |
| [T00647 schedule validation, month-end rule for 29-31, prepaid candidate detection, UUID requestKey, and CSV export match backend contracts](../mobile/tests/room-billing.test.ts#L191) | `test` | `api.validateScheduleInput` · `api.describeDueDayRule` · `api.candidateNeedsBilling` · `api.generatePaymentRequestKey` · `api.buildBillsCsv` | — | `assert.equal` · `assert.ok` · `assert.match` |

## [mobile/tests/room-search.test.ts](../mobile/tests/room-search.test.ts)

Mobile · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00648 counts advanced filter groups rather than amenities, keyword or sort](../mobile/tests/room-search.test.ts#L15) | `test` | `api.filterGroupCount` | — | `assert.equal` |
| [T00649 canonical keys deduplicate amenity order and preserve accented keywords](../mobile/tests/room-search.test.ts#L19) | `test` | `api.searchKey` | — | `assert.equal` |
| [T00650 category changes preserve price, location, amenities and availability](../mobile/tests/room-search.test.ts#L23) | `test` | `api.applyCategory` | — | `assert.equal` |
| [T00651 unsupported filter values never enter applied query](../mobile/tests/room-search.test.ts#L29) | `test` | `api.normalizeFilters` | — | `assert.equal` |
| [T00652 draft changes and reset cannot mutate applied filters](../mobile/tests/room-search.test.ts#L33) | `test` | `api.defaultFilters` · `api.filterGroupCount` | — | `assert.equal` |

## [mobile/tests/room-setup.test.ts](../mobile/tests/room-setup.test.ts)

Mobile · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00653 empty floor starts at 01 and existing floors continue sequentially across saved + draft rooms](../mobile/tests/room-setup.test.ts#L66) | `test` | — | — | `assert.equal` |
| [T00654 multi-floor range supports prefix, odd/even numbering and compact preview format](../mobile/tests/room-setup.test.ts#L94) | `test` | — | — | `assert.equal` |
| [T00655 optional fees and deposit clearly distinguish empty (null) vs zero (0)](../mobile/tests/room-setup.test.ts#L122) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00656 room type draft validation rejects duplicate names and respects total photo limits](../mobile/tests/room-setup.test.ts#L138) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00657 draft room validation detects duplicates against both saved and draft rooms and unassigned types](../mobile/tests/room-setup.test.ts#L180) | `test` | — | — | `assert.equal` |
| [T00658 scoped assignment never overwrites rooms outside scope and supports undo](../mobile/tests/room-setup.test.ts#L204) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00659 buildSetupRequest switches between LAYOUT_JSON and SETUP_MULTIPART and flattens photos in order](../mobile/tests/room-setup.test.ts#L225) | `test` | — | — | `assert.equal` |
| [T00660 response validators and reconciliation protect against false success and duplicate retries](../mobile/tests/room-setup.test.ts#L272) | `test` | — | — | `assert.throws` · `assert.equal` · `assert.ok` |
| [T00661 groupPreviewByFloor sorts floors numerically and counts distinct used saved types accurately](../mobile/tests/room-setup.test.ts#L318) | `test` | — | — | `assert.equal` |
| [T00662 grouped amenities cover every backend room amenity key cleanly without duplicates](../mobile/tests/room-setup.test.ts#L337) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00663 draft serialization and restoration preserve state, stable negative IDs and drop stale local photos safely](../mobile/tests/room-setup.test.ts#L347) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00664 unassigning and re-assigning rooms work cleanly with undo](../mobile/tests/room-setup.test.ts#L409) | `test` | — | — | `assert.equal` |

## [mobile/tests/room-type-edit-delete.test.ts](../mobile/tests/room-type-edit-delete.test.ts)

Mobile · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00665 draft initialization preserves null vs 0 fees/deposit and sorts server images by imageId ASC](../mobile/tests/room-type-edit-delete.test.ts#L81) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00666 VND formatting & parsing preserves exact integer values without rounding and distinguishes empty vs zero](../mobile/tests/room-type-edit-delete.test.ts#L100) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00667 payload builder preserves null for blank deposit/fees and 0 for explicit zero](../mobile/tests/room-type-edit-delete.test.ts#L117) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00668 validation enforces DTO constraints, sibling duplicate names, negative fees and 10-photo limit](../mobile/tests/room-type-edit-delete.test.ts#L137) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00669 dirty detection accurately tracks field edits, null vs 0 transitions, soft image removal and reverts](../mobile/tests/room-type-edit-delete.test.ts#L212) | `test` | — | — | `assert.equal` |
| [T00670 photo summary syncs backend cover rule and supports promoting new photos when no retained images exist](../mobile/tests/room-type-edit-delete.test.ts#L254) | `test` | — | — | `assert.equal` |
| [T00671 amenity catalog covers all 23 backend keys across exact 3 website groups and supports Vietnamese search](../mobile/tests/room-type-edit-delete.test.ts#L280) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00672 safe delete evaluation blocks room types with rooms, checks permissions, and defers eligible deletions to backend](../mobile/tests/room-type-edit-delete.test.ts#L295) | `test` | — | — | `assert.equal` · `assert.ok` |

## [mobile/tests/room-utilities.test.ts](../mobile/tests/room-utilities.test.ts)

Mobile · Node · M01

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00673 month shifting and date-only formatting never hardcode or drift across timezones](../mobile/tests/room-utilities.test.ts#L88) | `test` | `api.shiftUtilityMonth` · `api.formatUtilityMonth` · `api.formatIsoDateVi` · `api.listDatesInRange` | — | `assert.equal` |
| [T00674 meter usage stays precise on runtimes where Intl rejects BigInt](../mobile/tests/room-utilities.test.ts#L96) | `test` | `api.formatMeterUsage` | — | `assert.equal` |
| [T00675 VND totals display instead of falling back to a dash when Intl rejects BigInt](../mobile/tests/room-utilities.test.ts#L104) | `test` | `api.formatVndAmount` | — | `assert.equal` |
| [T00676 electricity and water calculations match Java BigDecimal HALF_UP rules across METER, PER_PERSON, and FIXED](../mobile/tests/room-utilities.test.ts#L113) | `test` | `api.buildUtilityDraft` · `api.validateUtilityRow` | — | `assert.equal` |
| [T00677 validation rejects negative values, end &lt; start, missing start meter (never fakes 0), and out-of-period dates](../mobile/tests/room-utilities.test.ts#L159) | `test` | `api.buildUtilityDraft` · `api.validateUtilityRow` | — | `assert.equal` · `assert.ok` |
| [T00678 stats, filtering, next pending room, and revision payload preserve backend semantics](../mobile/tests/room-utilities.test.ts#L179) | `test` | `api.summarizeUtilityStats` · `api.filterUtilityRows` · `api.findNextPendingUtilityRow` · `api.utilityEntryPayload` · `api.buildUtilityDraft` | — | `assert.equal` |
| [T00679 local draft serialization round-trips safely and ignores corrupted payloads](../mobile/tests/room-utilities.test.ts#L228) | `test` | `api.serializeUtilityDrafts` · `api.parseUtilityDrafts` | — | `assert.equal` |

## [mobile/tests/saved-compare.test.ts](../mobile/tests/saved-compare.test.ts)

Mobile · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00680 filterAndSortSavedRooms supports Vietnamese accent-insensitive search and newest saved order](../mobile/tests/saved-compare.test.ts#L194) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00681 buildComparisonSections returns 7 structured groups with honest missing values and objective highlights](../mobile/tests/saved-compare.test.ts#L255) | `test` | — | — | `assert.deepEqual` · `assert.equal` · `assert.ok` |
| [T00682 FavoritesStore save increments total/items immediately and loadAll fetches every page](../mobile/tests/saved-compare.test.ts#L401) | `test` | — | — | `assert.deepEqual` · `assert.equal` |

## [mobile/tests/search-map-compare.test.ts](../mobile/tests/search-map-compare.test.ts)

Mobile · Node · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00683 multiple room types in the same property collapse into a single map marker with accurate lowest filtered price](../mobile/tests/search-map-compare.test.ts#L143) | `test` | — | — | `assert.equal` · `assert.ok` · `assert.match` |
| [T00684 coordinate validation rejects missing, NaN, zero, and out-of-range coordinates without fabricating pins](../mobile/tests/search-map-compare.test.ts#L162) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00685 nearby properties cluster at low zoom and expand into individual pins at zoom &gt;= 16](../mobile/tests/search-map-compare.test.ts#L173) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00686 viewport bounds filter restricts results cleanly to visible coordinates](../mobile/tests/search-map-compare.test.ts#L202) | `test` | — | — | `assert.deepEqual` |
| [T00687 extended search filters normalize origin/radius, custom prices, and local refinements accurately](../mobile/tests/search-map-compare.test.ts#L215) | `test` | — | — | `assert.notEqual` · `assert.equal` · `assert.deepEqual` |
| [T00688 room comparison enforces max 4 limit, highlights best values, and never fabricates missing fields](../mobile/tests/search-map-compare.test.ts#L245) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00689 room search opens the system map in search mode on the LAN or HTTPS deployment](../mobile/tests/search-map-compare.test.ts#L318) | `test` | — | — | `assert.equal` |

## [mobile/tests/services-marketplace.test.ts](../mobile/tests/services-marketplace.test.ts)

Mobile · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00690 mobile service registration sends both identity sides as private, separate multipart fields](../mobile/tests/services-marketplace.test.ts#L51) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00691 formatServicePrice strictly follows backend pricingType and never fabricates units or free price](../mobile/tests/services-marketplace.test.ts#L127) | `test` | — | — | `assert.equal` |
| [T00692 discoverServices supports accent-insensitive Vietnamese search, category, area, and price sorting](../mobile/tests/services-marketplace.test.ts#L177) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00693 validateServiceRequestForm, validateServiceComplaintForm, and validateServiceRegistrationForm match backend constraints](../mobile/tests/services-marketplace.test.ts#L262) | `test` | — | — | `assert.equal` |
| [T00694 validateServiceRatingForm distinguishes unselected (null) from explicit 0 stars and validates content & images](../mobile/tests/services-marketplace.test.ts#L358) | `test` | — | — | `assert.equal` |
| [T00695 validateServiceMediaFile enforces 5MB image and 10MB PDF/image document rules](../mobile/tests/services-marketplace.test.ts#L422) | `test` | — | — | `assert.equal` · `assert.notEqual` |
| [T00696 validateRegistrationWizardStep validates each of the 3 wizard steps with inline field errors](../mobile/tests/services-marketplace.test.ts#L453) | `test` | — | — | `assert.deepEqual` · `assert.ok` · `assert.equal` · `assert.match` |
| [T00697 parseServiceAreaChips, formatVndDigits, and formatFileSize normalize values cleanly](../mobile/tests/services-marketplace.test.ts#L550) | `test` | — | — | `assert.deepEqual` · `assert.equal` |
| [T00698 complaint presentation supports normalized outcomes and legacy states](../mobile/tests/services-marketplace.test.ts#L565) | `test` | — | — | `assert.equal` |

## [mobile/tests/tenancy-contract-flow.test.ts](../mobile/tests/tenancy-contract-flow.test.ts)

Mobile · Node · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00699 tenancy validations enforce occupant date bounds, duplicate guard and close-date constraints](../mobile/tests/tenancy-contract-flow.test.ts#L149) | `test` | — | — | `assert.equal` · `assert.ok` |
| [T00700 outstanding debt summary counts only unpaid/partial bills for the target room and ignores DRAFT/PAID](../mobile/tests/tenancy-contract-flow.test.ts#L205) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00701 contract wizard preserves tenancy confirmed rent/deposit over newer room type price and inherits utility fees](../mobile/tests/tenancy-contract-flow.test.ts#L227) | `test` | — | — | `assert.equal` |
| [T00702 contract wizard step validation catches tenant mismatch, date overlap, invalid amounts and review confirmation](../mobile/tests/tenancy-contract-flow.test.ts#L254) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00703 local draft serialization round-trips safely, resets reviewed flag and isolates by roomId](../mobile/tests/tenancy-contract-flow.test.ts#L325) | `test` | — | — | `assert.ok` · `assert.equal` |
| [T00704 signature and scan file validators enforce exact backend constraints](../mobile/tests/tenancy-contract-flow.test.ts#L345) | `test` | — | — | `assert.equal` · `assert.ok` |

## [mobile/tests/tenant-billing.test.ts](../mobile/tests/tenant-billing.test.ts)

Mobile · Node · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00705 tenant billing formatters, status labels, and push notification billId parser work accurately](../mobile/tests/tenant-billing.test.ts#L35) | `test` | — | — | `assert.equal` |

## [mobile/tests/tro-may.test.ts](../mobile/tests/tro-may.test.ts)

Mobile · Node · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00706 shouldShowTroMayFloating restricts visibility strictly to Tenant Home & Explore without conflicts](../mobile/tests/tro-may.test.ts#L105) | `test` | — | — | `assert.equal` |
| [T00707 validateTroMayInput enforces 1200-char limit and clarification rules matching backend DTO](../mobile/tests/tro-may.test.ts#L227) | `test` | — | — | `assert.equal` |
| [T00708 requestTroMayRecommendations calls exact POST /api/properties/recommendations contract and validates response](../mobile/tests/tro-may.test.ts#L252) | `test` | — | — | `assert.equal` |
| [T00709 requestTroMayRecommendations rejects unauthenticated calls, malformed scores, and flags 429/5xx for filter fallback](../mobile/tests/tro-may.test.ts#L329) | `test` | — | — | `assert.rejects` · `assert.ok` · `assert.equal` |

## [mobile/tests/viewing-appointments.test.ts](../mobile/tests/viewing-appointments.test.ts)

Mobile · Node · M11

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00710 Vietnam timezone slot rules enforce &gt;= 30 min lead time and &lt;= 30 days max horizon](../mobile/tests/viewing-appointments.test.ts#L96) | `test` | — | — | `assert.equal` |
| [T00711 validateViewingForm normalizes +84 Vietnam phone and validates required fields](../mobile/tests/viewing-appointments.test.ts#L115) | `test` | — | — | `assert.equal` |
| [T00712 canModifyPendingViewing and groupAppointments match exact backend rules](../mobile/tests/viewing-appointments.test.ts#L149) | `test` | — | — | `assert.equal` · `assert.deepEqual` |
| [T00713 viewingApi calls exact Spring Boot endpoints for create, update, cancel, pending, and list](../mobile/tests/viewing-appointments.test.ts#L211) | `test` | — | — | `assert.equal` · `assert.ok` |

## [src/test/java/org/hlrcs/AccommodationTests.java](../src/test/java/org/hlrcs/AccommodationTests.java)

Có SpringBootTest · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00714 AccommodationTests.postTemplatesUseOwnedPublicVacanciesAndExistingShareLinksReflectOccupancy](../src/test/java/org/hlrcs/AccommodationTests.java#L151) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00715 AccommodationTests.radiusAndNearestUseApprovedCoordinatesBeforeCountingAndPaging](../src/test/java/org/hlrcs/AccommodationTests.java#L206) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00716 AccommodationTests.recommendationsClarifyAndReturnOnlyCurrentEligibleRooms](../src/test/java/org/hlrcs/AccommodationTests.java#L271) | `Test` | — | `when` | `assertEquals` · `assertTrue` |
| [T00717 AccommodationTests.mapCoordinatesComeFromApprovedProfileAndRemainOptionalForLegacyData](../src/test/java/org/hlrcs/AccommodationTests.java#L383) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00718 AccommodationTests.locationLookupKeepsHostAuthorizationAndValidatesPublicCoordinates](../src/test/java/org/hlrcs/AccommodationTests.java#L412) | `Test` | `client.send` | — | `assertEquals` |
| [T00719 AccommodationTests.onlyApprovedActiveCompleteAccommodationIsPublicEvenForMembers](../src/test/java/org/hlrcs/AccommodationTests.java#L423) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00720 AccommodationTests.databasePaginationIsStableAndCountsVacanciesWithoutDuplicateRows](../src/test/java/org/hlrcs/AccommodationTests.java#L457) | `Test` | — | — | `expected.add` · `assertEquals` |
| [T00721 AccommodationTests.imagesAndSummaryRecheckVisibilityAndCannotReadAnotherTypesImage](../src/test/java/org/hlrcs/AccommodationTests.java#L485) | `Test` | — | — | `assertEquals` |
| [T00722 AccommodationTests.filtersAreAppliedBeforePaginationAndInvalidParametersReturn400](../src/test/java/org/hlrcs/AccommodationTests.java#L506) | `Test` | `client.send` | — | `assertEquals` |
| [T00723 AccommodationTests.searchFiltersRoomAndSharedAmenitiesBeforeCountingAndPagination](../src/test/java/org/hlrcs/AccommodationTests.java#L526) | `Test` | — | — | `assertEquals` |
| [T00724 AccommodationTests.searchSortsByActualAreaAndPublicRatings](../src/test/java/org/hlrcs/AccommodationTests.java#L547) | `Test` | — | — | `assertEquals` |
| [T00725 AccommodationTests.detailSeparatesPropertyPhotosAndListsOnlyPublicRoomTypesOfThisProperty](../src/test/java/org/hlrcs/AccommodationTests.java#L560) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNotEquals` · `assertFalse` |
| [T00726 AccommodationTests.fullDetailUsesActualFeesGalleryReviewsAndPublicRelatedRooms](../src/test/java/org/hlrcs/AccommodationTests.java#L595) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` · `assertNotEquals` |
| [T00727 AccommodationTests.fullDetailLeavesMissingFieldsAndReviewsEmptyInsteadOfInventingFacts](../src/test/java/org/hlrcs/AccommodationTests.java#L659) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00728 AccommodationTests.invalidOrMissingRegistrationContactsNeverExposePrivateAccountPhone](../src/test/java/org/hlrcs/AccommodationTests.java#L674) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |

## [src/test/java/org/hlrcs/AdminOverviewTests.java](../src/test/java/org/hlrcs/AdminOverviewTests.java)

Có SpringBootTest · M07

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00729 AdminOverviewTests.adminReadEndpointsRejectGuestsOtherRolesAndInactiveAccounts](../src/test/java/org/hlrcs/AdminOverviewTests.java#L86) | `Test` | — | — | `assertEquals` |
| [T00730 AdminOverviewTests.overviewUsesDatabaseCountsAndNeverExposesPasswordsOrRawRegistrationDetails](../src/test/java/org/hlrcs/AdminOverviewTests.java#L93) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00731 AdminOverviewTests.accountsSearchRoleAndPaginationReturnOnlySafeDtoFields](../src/test/java/org/hlrcs/AdminOverviewTests.java#L101) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00732 AdminOverviewTests.onlyAnActiveAdminCanChangeAnotherAccountsStatus](../src/test/java/org/hlrcs/AdminOverviewTests.java#L107) | `Test` | — | — | `assertEquals` |
| [T00733 AdminOverviewTests.activatingAnExistingInactiveAccountDoesNotRestoreItsOldSession](../src/test/java/org/hlrcs/AdminOverviewTests.java#L127) | `Test` | — | — | `assertEquals` |
| [T00734 AdminOverviewTests.deactivationRevokesSessionsAndReactivationRequiresANewLogin](../src/test/java/org/hlrcs/AdminOverviewTests.java#L136) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00735 AdminOverviewTests.assignmentOverviewIsReadOnlyAndUnassignedFilterMatchesPendingOnly](../src/test/java/org/hlrcs/AdminOverviewTests.java#L229) | `Test` | — | — | `assertEquals` |
| [T00736 AdminOverviewTests.adminProvisionsEmailStaffAndTemporarySessionOnlyPermitsPasswordChange](../src/test/java/org/hlrcs/AdminOverviewTests.java#L238) | `Test` | — | `org.mockito.ArgumentCaptor.forClass` | `assertEquals` · `verifyNoInteractions` · `assertFalse` · `verify` · `assertArrayEquals` · `assertTrue` · `assertNull` · `verifyNoMoreInteractions` |
| [T00737 AdminOverviewTests.phoneStaffUsesSmsAndEmailDeliveryFailureRollsBackAccountAndAudit](../src/test/java/org/hlrcs/AdminOverviewTests.java#L302) | `Test` | — | `when` · `org.mockito.ArgumentCaptor.forClass` | `assertEquals` · `verify` · `assertTrue` · `assertFalse` |

## [src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java)

Có SpringBootTest · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00738 AutomaticVerificationAssignmentTests.leastWorkloadIncludesSupplementButExcludesCompletedAndWritesAuditOnce](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L85) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T00739 AutomaticVerificationAssignmentTests.equalWorkloadPrioritizesStaffWhoHasNeverBeenAssigned](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L99) | `Test` | — | — | `assertEquals` |
| [T00740 AutomaticVerificationAssignmentTests.noEligibleStaffStaysWaitingAndRetryPicksUpWhenStaffBecomesAvailable](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L109) | `Test` | — | — | `assertFalse` · `assertNull` · `assertEquals` |
| [T00741 AutomaticVerificationAssignmentTests.applicantCannotReceiveTheirOwnApplication](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L120) | `Test` | — | — | `assertFalse` · `assertEquals` |
| [T00742 AutomaticVerificationAssignmentTests.resubmissionsKeepExistingStaffAndCompletedApplicationsAreNotAssigned](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L129) | `Test` | — | — | `assertFalse` · `assertEquals` |
| [T00743 AutomaticVerificationAssignmentTests.linkedPropertyOwnerCannotBeAssignedEvenWhenAnotherAccountSubmitted](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L142) | `Test` | — | — | `assertFalse` · `assertEquals` |
| [T00744 AutomaticVerificationAssignmentTests.failedAuditRollsBackAssignmentAndLeavesApplicationWaiting](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L153) | `Test` | — | — | `assertThrows` · `assertNull` · `assertEquals` |
| [T00745 AutomaticVerificationAssignmentTests.submissionListenerRunsOnlyAfterSuccessfulCommit](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L165) | `Test` | — | — | `assertNull` · `assertEquals` |
| [T00746 AutomaticVerificationAssignmentTests.concurrentWorkersBalanceAssignmentsAndNeverDuplicateAssignmentEvents](../src/test/java/org/hlrcs/AutomaticVerificationAssignmentTests.java#L182) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/AvailabilityConfirmationTests.java](../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java)

Có SpringBootTest · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00747 AvailabilityConfirmationTests.confirmsWholeTypeWithoutChangingInventoryAndPersistsActor](../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java#L95) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertNotNull` |
| [T00748 AvailabilityConfirmationTests.enforcesOwnershipRoleActivePropertyAndNonemptyInventory](../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java#L122) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T00749 AvailabilityConfirmationTests.publicReadersFlagOldDataEvenWhenNoRoomsAreVacantAndRenewalClearsWarning](../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java#L132) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00750 AvailabilityConfirmationTests.roomPriceEditsPreserveConfirmationButStatusChangesInvalidateIt](../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java#L143) | `Test` | — | — | `assertEquals` · `assertNull` · `assertNotNull` |
| [T00751 AvailabilityConfirmationTests.movingAndDeletingRoomsInvalidatesAffectedTypes](../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java#L164) | `Test` | — | — | `assertEquals` · `assertNull` |
| [T00752 AvailabilityConfirmationTests.legacyPublicListingAndSearchExposeSameFreshnessWithoutReviewerIdentity](../src/test/java/org/hlrcs/AvailabilityConfirmationTests.java#L178) | `Test` | — | — | `assertEquals` · `assertNotNull` · `assertFalse` |

## [src/test/java/org/hlrcs/BillingDispatchAndTenantPortalTests.java](../src/test/java/org/hlrcs/BillingDispatchAndTenantPortalTests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00753 BillingDispatchAndTenantPortalTests.fullDispatchTenantIsolationReadingNoticePushTokensAndPaymentProofWorkflow](../src/test/java/org/hlrcs/BillingDispatchAndTenantPortalTests.java#L87) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |

## [src/test/java/org/hlrcs/BillingSeedAndEmailAllowlistTests.java](../src/test/java/org/hlrcs/BillingSeedAndEmailAllowlistTests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00754 BillingSeedAndEmailAllowlistTests.resetSeedIdempotencyAndIntegrityVerificationOnIsolatedTestDb](../src/test/java/org/hlrcs/BillingSeedAndEmailAllowlistTests.java#L112) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertNotNull` · `assertTrue` · `verify` |
| [T00755 BillingSeedAndEmailAllowlistTests.devEmailTestModeSubjectsWarningBannerAndStrictRecipientAllowlist](../src/test/java/org/hlrcs/BillingSeedAndEmailAllowlistTests.java#L167) | `Test` | — | — | `assertFalse` · `assertTrue` · `verify` · `assertEquals` · `assertNotNull` |

## [src/test/java/org/hlrcs/BillingSettingsAndWebhookTests.java](../src/test/java/org/hlrcs/BillingSettingsAndWebhookTests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00756 BillingSettingsAndWebhookTests.fullVietQrDynamicAmountAndBankReconciliationWebhookWorkflow](../src/test/java/org/hlrcs/BillingSettingsAndWebhookTests.java#L98) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` · `assertNotNull` |

## [src/test/java/org/hlrcs/CollectedPostTests.java](../src/test/java/org/hlrcs/CollectedPostTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00757 CollectedPostTests.onlyStaffAndAdminCanCollectManageAndPublish](../src/test/java/org/hlrcs/CollectedPostTests.java#L52) | `Test` | `mvc.perform` | — | `verifyNoInteractions` |
| [T00758 CollectedPostTests.importIsPrivateDeduplicatedSanitizedAndExplicitlyPublished](../src/test/java/org/hlrcs/CollectedPostTests.java#L69) | `Test` | `mvc.perform` | `when` | `assertEquals` |
| [T00759 CollectedPostTests.cursorDoesNotExposeDraftsOrRepeatPostsAndSelectionIsAtomic](../src/test/java/org/hlrcs/CollectedPostTests.java#L97) | `Test` | `mvc.perform` | — | `assertEquals` · `assertFalse` |
| [T00760 CollectedPostTests.rejectsInvalidSourceBeforeCallingWorker](../src/test/java/org/hlrcs/CollectedPostTests.java#L113) | `Test` | `mvc.perform` | — | `verifyNoInteractions` |
| [T00761 CollectedPostTests.deletionHidesPostFromBothFeedsAndCannotBeRepublishedOrReimported](../src/test/java/org/hlrcs/CollectedPostTests.java#L121) | `Test` | `mvc.perform` | `when` | `assertTrue` |
| [T00762 CollectedPostTests.importsEveryImageAndEnrichesExistingDraftWithoutChangingPublishedPosts](../src/test/java/org/hlrcs/CollectedPostTests.java#L136) | `Test` | `mvc.perform` | `when` | `assertEquals` · `assertTrue` |

## [src/test/java/org/hlrcs/CommunityAutoBacklogTests.java](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00763 CommunityAutoBacklogTests.disabledOrUnconfiguredAiDoesNotExposeExistingScanInReviewDetail](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L69) | `Test` | — | `when` | `assertNotNull` · `assertNull` · `assertEquals` |
| [T00764 CommunityAutoBacklogTests.autoProcessesPostsSubmittedWhileOffWithoutDuplicateJobs](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L85) | `Test` | — | — | `assertTrue` · `assertEquals` · `verify` |
| [T00765 CommunityAutoBacklogTests.assistClearIsRescannedAndOnlyFreshResultCanDecide](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L99) | `Test` | — | `when` | `assertEquals` · `assertNull` · `verify` |
| [T00766 CommunityAutoBacklogTests.startupInAutoAlsoProcessesExistingPendingPosts](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L121) | `Test` | — | — | `assertEquals` |
| [T00767 CommunityAutoBacklogTests.backlogSkipsOtherStatusesAndUsesOnlyCurrentRevision](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L134) | `Test` | — | — | `assertEquals` |
| [T00768 CommunityAutoBacklogTests.staffDecisionDuringBacklogScanCannotBeOverwritten](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L156) | `Test` | — | `when` | `assertEquals` · `assertNull` |
| [T00769 CommunityAutoBacklogTests.batchesContinuePastTwentyFivePosts](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L174) | `Test` | — | — | `assertEquals` |
| [T00770 CommunityAutoBacklogTests.runningScanIsNotResetUntilItHasFinished](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L187) | `Test` | — | — | `assertEquals` |
| [T00771 CommunityAutoBacklogTests.failedOrExpiredJobsGetOneFreshAttemptPerActivation](../src/test/java/org/hlrcs/CommunityAutoBacklogTests.java#L203) | `Test` | — | `when` | `assertEquals` · `verify` |

## [src/test/java/org/hlrcs/CommunityCommentReportAiTests.java](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00772 CommunityCommentReportAiTests.handlesExistingReportsAndKeepsAllBusinessStateUnchanged](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L94) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertNull` · `verify` |
| [T00773 CommunityCommentReportAiTests.onlyExactTargetQuotesCanSuggestRemovalAndClaimsAreNotFacts](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L105) | `Test` | — | `when` | `assertEquals` · `assertNull` |
| [T00774 CommunityCommentReportAiTests.neverClearsFraudFromAbsenceOfEvidenceAndNeverSendsIdentityFields](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L116) | `Test` | — | `org.mockito.ArgumentCaptor.forClass` | `assertEquals` · `verify` · `assertFalse` |
| [T00775 CommunityCommentReportAiTests.editsDuringNetworkCallInvalidateResultAndSnapshotDifferencesNeedAdmin](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L123) | `Test` | — | `when` | `assertEquals` |
| [T00776 CommunityCommentReportAiTests.adminCanCloseWhileAiRunsAndDeletedTargetsAreNotSentToProvider](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L134) | `Test` | — | `when` | `assertEquals` · `verify` |
| [T00777 CommunityCommentReportAiTests.providerFailureIsAdvisoryAndRetryIsAdminOnlyWithCooldown](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L148) | `Test` | — | `when` | `assertEquals` · `verify` |
| [T00778 CommunityCommentReportAiTests.authorHiddenRootPreventsSendingItsReportedRepliesToAi](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L158) | `Test` | — | — | `verify` · `assertEquals` |
| [T00779 CommunityCommentReportAiTests.authorHidingTargetDuringAiCallDiscardsResult](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L167) | `Test` | — | `when` | `assertEquals` |
| [T00780 CommunityCommentReportAiTests.disabledOrUnconfiguredWorkerMakesNoProviderCalls](../src/test/java/org/hlrcs/CommunityCommentReportAiTests.java#L177) | `Test` | — | `when` | `verify` · `assertEquals` |

## [src/test/java/org/hlrcs/CommunityCommentReportTests.java](../src/test/java/org/hlrcs/CommunityCommentReportTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00781 CommunityCommentReportTests.restrictsAccessAndValidatesReports](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L79) | `Test` | — | — | `assertFalse` · `assertEquals` |
| [T00782 CommunityCommentReportTests.hidesOnlyReportedNodePreservingRepliesAndClosesAllOpenReports](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L109) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00783 CommunityCommentReportTests.preservesSnapshotAndRejectsStaleDecisionAfterAuthorEdit](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L131) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T00784 CommunityCommentReportTests.retainsEvidenceAfterAuthorDeletesCommentOrPost](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L144) | `Test` | — | — | `assertFalse` · `assertTrue` · `assertEquals` |
| [T00785 CommunityCommentReportTests.serializesDuplicateSubmissionsAndConcurrentDecisions](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L160) | `Test` | — | — | `assertEquals` |
| [T00786 CommunityCommentReportTests.paginatesDistinctCommentsAndReportsHiddenPostIsUnavailable](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L177) | `Test` | — | — | `assertEquals` |
| [T00787 CommunityCommentReportTests.locatesReportedRepliesAndLoadsTheirTreeForAdmin](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L193) | `Test` | — | — | `assertEquals` |
| [T00788 CommunityCommentReportTests.groupsCommentsByPostAndKeepsDecisionsScopedToOneComment](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L205) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00789 CommunityCommentReportTests.submittingAndResolvingPostAndCommentReportsSendNotifications](../src/test/java/org/hlrcs/CommunityCommentReportTests.java#L236) | `Test` | `mvc.perform` | `MockMvcRequestBuilders.multipart` | `assertFalse` · `assertTrue` · `assertEquals` |

## [src/test/java/org/hlrcs/CommunityCommentTests.java](../src/test/java/org/hlrcs/CommunityCommentTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00790 CommunityCommentTests.editedCommentHistoryIsPublicOnlyWhileCommentAndPostRemainVisible](../src/test/java/org/hlrcs/CommunityCommentTests.java#L89) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00791 CommunityCommentTests.replyHistoryPaginatesAndDoesNotInventMissingLegacyOriginal](../src/test/java/org/hlrcs/CommunityCommentTests.java#L118) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T00792 CommunityCommentTests.authorCanCreateEditDeleteAndPublicCanReadPaginatedComments](../src/test/java/org/hlrcs/CommunityCommentTests.java#L160) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` · `assertNotEquals` |
| [T00793 CommunityCommentTests.authenticationOwnershipAndPostScopeAreEnforced](../src/test/java/org/hlrcs/CommunityCommentTests.java#L191) | `Test` | — | — | — |
| [T00794 CommunityCommentTests.unpublishedPostsAndInvalidContentAreRejected](../src/test/java/org/hlrcs/CommunityCommentTests.java#L209) | `Test` | — | — | — |
| [T00795 CommunityCommentTests.repliesStayInTheirThreadAndEditingKeepsOwnershipAndTimestamps](../src/test/java/org/hlrcs/CommunityCommentTests.java#L231) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T00796 CommunityCommentTests.deletingPostAlsoDeletesCommentsAndPreventsFurtherAccess](../src/test/java/org/hlrcs/CommunityCommentTests.java#L273) | `Test` | — | — | — |
| [T00797 CommunityCommentTests.postAuthorCanHideAndUnhideCommentsWhileAdminStillSeesAndCommentAuthorCannot](../src/test/java/org/hlrcs/CommunityCommentTests.java#L286) | `Test` | — | — | `assertTrue` · `assertFalse` · `assertEquals` |

## [src/test/java/org/hlrcs/CommunityContactValidationTests.java](../src/test/java/org/hlrcs/CommunityContactValidationTests.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00798 CommunityContactValidationTests.socialLinksAreOptionalAndRestrictedToTrustedHttpsHosts](../src/test/java/org/hlrcs/CommunityContactValidationTests.java#L29) | `Test` | — | — | `assertTrue` · `assertFalse` |

## [src/test/java/org/hlrcs/CommunityDeletionTests.java](../src/test/java/org/hlrcs/CommunityDeletionTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00799 CommunityDeletionTests.authorsCanDeleteEveryReviewStatusAndPostsDisappearFromAllLists](../src/test/java/org/hlrcs/CommunityDeletionTests.java#L105) | `Test` | — | — | `assertTrue` · `assertFalse` · `assertEquals` |
| [T00800 CommunityDeletionTests.deletionRequiresAuthenticationAndOwnershipEvenForStaff](../src/test/java/org/hlrcs/CommunityDeletionTests.java#L130) | `Test` | — | — | `assertTrue` |
| [T00801 CommunityDeletionTests.deletionRemovesRelatedRowsWithoutRelyingOnDatabaseCascade](../src/test/java/org/hlrcs/CommunityDeletionTests.java#L142) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/CommunityImageTests.java](../src/test/java/org/hlrcs/CommunityImageTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00802 CommunityImageTests.formattingSurvivesModerationAndCanBeRevisedWithoutChangingText](../src/test/java/org/hlrcs/CommunityImageTests.java#L134) | `Test` | — | — | `assertEquals` · `assertNull` · `assertTrue` |
| [T00803 CommunityImageTests.jpgJpegAndPngPersistAndOnlyApprovedImagesBecomePublic](../src/test/java/org/hlrcs/CommunityImageTests.java#L165) | `Test` | `mvc.perform` | — | `assertEquals` · `assertFalse` |
| [T00804 CommunityImageTests.invalidOrSpoofedFilesAreRejectedWithImageFieldErrorsAndNoPartialPost](../src/test/java/org/hlrcs/CommunityImageTests.java#L191) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T00805 CommunityImageTests.countLimitRetainedOwnershipAndResubmissionAreAtomic](../src/test/java/org/hlrcs/CommunityImageTests.java#L212) | `Test` | `mvc.perform` | — | `assertTrue` · `assertEquals` · `assertFalse` |

## [src/test/java/org/hlrcs/CommunityNotificationTests.java](../src/test/java/org/hlrcs/CommunityNotificationTests.java)

Có SpringBootTest · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00806 CommunityNotificationTests.reviewCommentsOwnershipAndUnavailableDestinations](../src/test/java/org/hlrcs/CommunityNotificationTests.java#L43) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00807 CommunityNotificationTests.revisionOutcomesAndEventRollbackAreConsistent](../src/test/java/org/hlrcs/CommunityNotificationTests.java#L82) | `Test` | — | — | `assertEquals` |
| [T00808 CommunityNotificationTests.hidingAReportedPostNotifiesAuthorOnceWithoutNotifyingReporters](../src/test/java/org/hlrcs/CommunityNotificationTests.java#L112) | `Test` | `mvc.perform` | `MockMvcRequestBuilders.multipart` | `assertEquals` |
| [T00809 CommunityNotificationTests.inboxPagesAndUnreadFilterRemainScopedToRecipient](../src/test/java/org/hlrcs/CommunityNotificationTests.java#L139) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00810 CommunityNotificationTests.deletingReadNotificationsPreservesUnreadAndOtherAccounts](../src/test/java/org/hlrcs/CommunityNotificationTests.java#L161) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/CommunityRealtimeTests.java](../src/test/java/org/hlrcs/CommunityRealtimeTests.java)

Có SpringBootTest · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00811 CommunityRealtimeTests.committedChangesReachOnlyTheirAudienceAndReconnectResyncs](../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L45) | `Test` | — | — | `verifyContact` · `assertTrue` · `assertNull` · `assertEquals` |
| [T00812 CommunityRealtimeTests.privateAudienceDoesNotIncludeUnrelatedMembersOrStaff](../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L89) | `Test` | — | — | `assertTrue` · `assertFalse` |
| [T00813 CommunityRealtimeTests.openConnectionStillDeliversAfterTheFormerSixtySecondExpiry](../src/test/java/org/hlrcs/CommunityRealtimeTests.java#L101) | `Test` | — | — | `assertNull` · `assertEquals` |

## [src/test/java/org/hlrcs/CommunityReportAiTests.java](../src/test/java/org/hlrcs/CommunityReportAiTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00814 CommunityReportAiTests.queuesAutomaticallyAndOnlySuggestsWithoutChangingBusinessState](../src/test/java/org/hlrcs/CommunityReportAiTests.java#L63) | `Test` | — | `mockingDetails` | `assertEquals` · `assertFalse` |
| [T00815 CommunityReportAiTests.externalFraudClaimIsNeverClearedByNormalLookingPost](../src/test/java/org/hlrcs/CommunityReportAiTests.java#L91) | `Test` | — | — | `assertEquals` |
| [T00816 CommunityReportAiTests.aggregatesAllOpenReportsAndEvidenceOnlyFlagsCannotBecomePostViolations](../src/test/java/org/hlrcs/CommunityReportAiTests.java#L97) | `Test` | — | `when` | `assertEquals` |
| [T00817 CommunityReportAiTests.failureAndMissingKeyNeverPreventManualDecision](../src/test/java/org/hlrcs/CommunityReportAiTests.java#L114) | `Test` | — | `when` | `assertEquals` |
| [T00818 CommunityReportAiTests.inFlightResultCannotOverwriteAdminDecision](../src/test/java/org/hlrcs/CommunityReportAiTests.java#L126) | `Test` | — | `when` | `assertTrue` · `assertEquals` |
| [T00819 CommunityReportAiTests.retryCooldownAndChangedInputInvalidateOldResults](../src/test/java/org/hlrcs/CommunityReportAiTests.java#L141) | `Test` | — | — | `assertEquals` |
| [T00820 CommunityReportAiTests.policyRejectsHallucinatedQuotesAndUncertainEvidence](../src/test/java/org/hlrcs/CommunityReportAiTests.java#L152) | `Test` | — | — | `assertEquals` · `assertThrows` |

## [src/test/java/org/hlrcs/CommunityReportTests.java](../src/test/java/org/hlrcs/CommunityReportTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00821 CommunityReportTests.acceptsOneReportPerMemberAndKeepsEvidenceAndDecisionsPrivate](../src/test/java/org/hlrcs/CommunityReportTests.java#L68) | `Test` | `mvc.perform` | `MockMvcRequestBuilders.get` | `assertEquals` · `assertArrayEquals` · `assertFalse` |
| [T00822 CommunityReportTests.rejectsInvalidReportsWithoutConsumingTheMembersOneSubmission](../src/test/java/org/hlrcs/CommunityReportTests.java#L102) | `Test` | `mvc.perform` | `MockMvcRequestBuilders.multipart` | — |
| [T00823 CommunityReportTests.hidingClosesEveryOpenReportAndCompetingDecisionCannotOverwriteIt](../src/test/java/org/hlrcs/CommunityReportTests.java#L128) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00824 CommunityReportTests.keepingPostClosesAllOpenReportsAndPreservesPreviousDecisions](../src/test/java/org/hlrcs/CommunityReportTests.java#L181) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00825 CommunityReportTests.concurrentSubmissionsFromSameMemberCreateOneReport](../src/test/java/org/hlrcs/CommunityReportTests.java#L206) | `Test` | — | — | `assertEquals` |
| [T00826 CommunityReportTests.filterTotalsCountDistinctPostsAndAllReportsAcrossDecisions](../src/test/java/org/hlrcs/CommunityReportTests.java#L223) | `Test` | — | — | `assertEquals` |
| [T00827 CommunityReportTests.preservesPrivatePostSnapshotAfterDeletionAndMarksItDeleted](../src/test/java/org/hlrcs/CommunityReportTests.java#L256) | `Test` | — | — | `assertFalse` · `assertTrue` · `assertEquals` |
| [T00828 CommunityReportTests.fillsLegacySnapshotBeforePostIsDeleted](../src/test/java/org/hlrcs/CommunityReportTests.java#L275) | `Test` | — | — | `assertTrue` · `assertEquals` |

## [src/test/java/org/hlrcs/CommunityTests.java](../src/test/java/org/hlrcs/CommunityTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00829 CommunityTests.cursorFeedKeepsSearchSortAndOwnershipAcrossBatches](../src/test/java/org/hlrcs/CommunityTests.java#L178) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` · `expected.remove` · `expected.size` · `expected.add` |
| [T00830 CommunityTests.cursorContinuesAfterAnchorDeletionAndDoesNotRepeatNewerPosts](../src/test/java/org/hlrcs/CommunityTests.java#L230) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertNotEquals` |
| [T00831 CommunityTests.staffCanPublishDuringScanAndKeepLateWarningWithoutAnotherDecision](../src/test/java/org/hlrcs/CommunityTests.java#L254) | `Test` | — | `when` | `assertTrue` · `assertEquals` · `assertNotEquals` |
| [T00832 CommunityTests.switchingFromAssistToAutoPublishesOldClearPostsAndRecordsOneSystemDecision](../src/test/java/org/hlrcs/CommunityTests.java#L290) | `Test` | — | `when` | `assertEquals` · `assertTrue` |
| [T00833 CommunityTests.maintenanceDisablesInFlightApprovalEvenIfAutoIsImmediatelyRestored](../src/test/java/org/hlrcs/CommunityTests.java#L316) | `Test` | — | `when` | `assertEquals` · `assertTrue` |
| [T00834 CommunityTests.lateClearResultCannotPublishANewRevisionAndProviderFailureStaysPending](../src/test/java/org/hlrcs/CommunityTests.java#L341) | `Test` | — | `when` | `assertEquals` · `assertFalse` |
| [T00835 CommunityTests.allCategoriesPersistPendingAndCannotSpoofIdentityOrApproval](../src/test/java/org/hlrcs/CommunityTests.java#L375) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00836 CommunityTests.invalidFieldsReturnSpecificErrorsAndNeverInsertPosts](../src/test/java/org/hlrcs/CommunityTests.java#L400) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T00837 CommunityTests.negotiablePriceAndFreeSecondHandPostsAreSupported](../src/test/java/org/hlrcs/CommunityTests.java#L426) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T00838 CommunityTests.onlyStaffApprovalPublishesAndReviewHistoryPersists](../src/test/java/org/hlrcs/CommunityTests.java#L437) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00839 CommunityTests.socialContactsPersistAcrossReviewAndCanBeChangedOrRemovedOnResubmission](../src/test/java/org/hlrcs/CommunityTests.java#L458) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00840 CommunityTests.rejectionAndChangeRequestsRequireReasonAndRemainPrivate](../src/test/java/org/hlrcs/CommunityTests.java#L486) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T00841 CommunityTests.ownerCanResubmitChangesButCannotBypassAnotherReview](../src/test/java/org/hlrcs/CommunityTests.java#L505) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00842 CommunityTests.authenticationRolesMissingIdsAndSelfReviewAreEnforced](../src/test/java/org/hlrcs/CommunityTests.java#L531) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00843 CommunityTests.simultaneousStaffDecisionsCreateExactlyOneAuditEntry](../src/test/java/org/hlrcs/CommunityTests.java#L553) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/CommunityVideoTests.java](../src/test/java/org/hlrcs/CommunityVideoTests.java)

Có SpringBootTest · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00844 CommunityVideoTests.realH264VideoPersistsAndSharesPostVisibilityIncludingRangeRequests](../src/test/java/org/hlrcs/CommunityVideoTests.java#L135) | `Test` | `mvc.perform` | — | `assertEquals` · `assertFalse` |
| [T00845 CommunityVideoTests.invalidVideosAreRejectedWithoutPartialPost](../src/test/java/org/hlrcs/CommunityVideoTests.java#L159) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T00846 CommunityVideoTests.authorCanRetainReplaceOrRemoveVideoOnResubmissionAndCannotUseForeignVideo](../src/test/java/org/hlrcs/CommunityVideoTests.java#L181) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T00847 CommunityVideoTests.staffRevisionRequestRequiresAuthorChangesAndANewApprovalWithMediaPreserved](../src/test/java/org/hlrcs/CommunityVideoTests.java#L210) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertNotEquals` |
| [T00848 CommunityVideoTests.tenRevisionRoundsKeepTheSamePostMediaAndCompleteReviewHistory](../src/test/java/org/hlrcs/CommunityVideoTests.java#L265) | `Test` | `mvc.perform` | — | `expectedNotes.add` · `assertEquals` · `assertTrue` · `assertNotEquals` |

## [src/test/java/org/hlrcs/ContractHandoverElectricitySyncTests.java](../src/test/java/org/hlrcs/ContractHandoverElectricitySyncTests.java)

Có SpringBootTest · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00849 ContractHandoverElectricitySyncTests.fullContractHandoverToElectricityLifecycleAcrossMonthsCheckoutAndNewTenant](../src/test/java/org/hlrcs/ContractHandoverElectricitySyncTests.java#L154) | `Test` | — | — | `assertEquals` · `assertTrue` · `checkoutDate.toString` · `checkoutDate.plusMonths` · `assertNotNull` |
| [T00850 ContractHandoverElectricitySyncTests.legacySignedContractWithoutInitialReadingShowsMissingInitialAndSupplementsWithoutMutatingContract](../src/test/java/org/hlrcs/ContractHandoverElectricitySyncTests.java#L364) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNull` |
| [T00851 ContractHandoverElectricitySyncTests.meteredWaterHandoverSyncsToWaterManagementAndCheckoutUpdatesHint](../src/test/java/org/hlrcs/ContractHandoverElectricitySyncTests.java#L447) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNotNull` |
| [T00852 ContractHandoverElectricitySyncTests.ocrParserExtractsHandoverElectricityReadingAndNeverFabricatesWhenAbsent](../src/test/java/org/hlrcs/ContractHandoverElectricitySyncTests.java#L587) | `Test` | — | — | `assertEquals` · `assertNull` |

## [src/test/java/org/hlrcs/DepositOutcomeTests.java](../src/test/java/org/hlrcs/DepositOutcomeTests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00853 DepositOutcomeTests.cashSuccessReservesInsteadOfRentingAndDuplicateConfirmDoesNotDuplicateMail](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L139) | `Test` | `service.cash` · `service.handover` | — | `assertEquals` · `assertTrue` · `assertThrows` · `assertFalse` |
| [T00854 DepositOutcomeTests.cashRejectionAndBothKindsOfExpiryQueueFailureMailOnce](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L155) | `Test` | `service.cash` · `service.expireOrder` | — | `assertEquals` |
| [T00855 DepositOutcomeTests.transferUnderpaymentThenSuccessKeepsSeparateMessagesAndDeduplicatesWebhook](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L169) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00856 DepositOutcomeTests.lateAndMismatchedTransfersNotifyWithoutFalselyReservingRoom](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L180) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00857 DepositOutcomeTests.oldTenantKeepsOccupancyAndBillingWhileNextTenantHasPaidDeposit](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L192) | `Test` | `service.cash` | — | `assertEquals` · `assertTrue` |
| [T00858 DepositOutcomeTests.successfulAndFailedOutcomesAreDeliveredToEmailAndRetryDoesNotUndoPayment](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L206) | `Test` | `service.cash` | `org.mockito.ArgumentCaptor.forClass` | `verify` · `assertTrue` · `failedWorker.dispatch` · `assertEquals` · `failedWorker.stop` |
| [T00859 DepositOutcomeTests.rollbackAndUnauthorizedConfirmationDoNotQueueOutcomeMail](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L230) | `Test` | `service.cash` | `when` | `assertEquals` · `verifyNoInteractions` · `assertThrows` |
| [T00860 DepositOutcomeTests.bothSuccessfulPaymentMethodsSendSuccessEmailOnceWithCompetingWorkers](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L239) | `Test` | `service.cash` | `org.mockito.ArgumentCaptor.forClass` | `verify` · `assertEquals` · `assertTrue` |
| [T00861 DepositOutcomeTests.actualNewTenancyCompletesReservationButPaymentAloneDoesNot](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L255) | `Test` | `service.cash` | `reservations.completeWhenOccupied` | `assertNotNull` · `assertNull` · `assertEquals` |
| [T00862 DepositOutcomeTests.contactCorrectionBeforeConfirmationUsesTheNewEmailAndInvalidEmailIsRejected](../src/test/java/org/hlrcs/DepositOutcomeTests.java#L271) | `Test` | `service.updateContact` · `service.cash` | — | `assertThrows` · `assertEquals` |

## [src/test/java/org/hlrcs/DevelopmentVerificationAssignmentGateTests.java](../src/test/java/org/hlrcs/DevelopmentVerificationAssignmentGateTests.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00863 DevelopmentVerificationAssignmentGateTests.provisioningIsAbsentFromNormalAndProductionContextsEvenWithDevProfileAlsoEnabled](../src/test/java/org/hlrcs/DevelopmentVerificationAssignmentGateTests.java#L19) | `Test` | — | — | `assertTrue` |

## [src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java](../src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00864 DynamicVietQrAndEmailRedesignTests.transferContentGeneratorCoversAllInvoiceTypesMultiMonthSpecialCharsAndDuplicates](../src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java#L159) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00865 DynamicVietQrAndEmailRedesignTests.uploadedVietQrRebuildsDynamicQrStrippingFixedAmountAndDetectsConflicts](../src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java#L238) | `Test` | — | — | `assertNotNull` · `assertEquals` · `assertThrows` · `assertTrue` · `assertFalse` · `assertNull` |
| [T00866 DynamicVietQrAndEmailRedesignTests.nonVietQrUploadedImageFallsBackToStaticWarningWithoutFabricatingBankData](../src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java#L339) | `Test` | — | — | `assertNull` · `assertTrue` · `assertFalse` · `assertNotNull` · `assertEquals` |
| [T00867 DynamicVietQrAndEmailRedesignTests.redesignedEmailTemplatesSubjectsPlainTextAndInline512pxQrRoundTrip](../src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java#L368) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` · `assertArrayEquals` |
| [T00868 DynamicVietQrAndEmailRedesignTests.officialInvoiceEmailHidesTestBannerHandlesPartialPaidAllTypesAndRejectsCorruptQr](../src/test/java/org/hlrcs/DynamicVietQrAndEmailRedesignTests.java#L532) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` · `assertNotEquals` |

## [src/test/java/org/hlrcs/FacebookScraperClientTests.java](../src/test/java/org/hlrcs/FacebookScraperClientTests.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00869 FacebookScraperClientTests.missingConfigurationFailsBeforeNetworkAccess](../src/test/java/org/hlrcs/FacebookScraperClientTests.java#L22) | `Test` | `client.scrape` | — | `assertEquals` · `assertThrows` |
| [T00870 FacebookScraperClientTests.facebookSessionFailureDoesNotBecomePlatformUnauthorized](../src/test/java/org/hlrcs/FacebookScraperClientTests.java#L29) | `Test` | `client.scrape` | — | `assertEquals` · `assertThrows` · `assertTrue` |

## [src/test/java/org/hlrcs/FavoriteTests.java](../src/test/java/org/hlrcs/FavoriteTests.java)

Có SpringBootTest · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00871 FavoriteTests.persistsPerRoomTypeAndReloadsCurrentPublicSummary](../src/test/java/org/hlrcs/FavoriteTests.java#L116) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00872 FavoriteTests.cannotReadOrRemoveAnotherMembersFavoriteAndRemovingDoesNotDeleteRooms](../src/test/java/org/hlrcs/FavoriteTests.java#L141) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00873 FavoriteTests.hiddenOrUnapprovedOrInactiveHostNeverLeaksPrivateContent](../src/test/java/org/hlrcs/FavoriteTests.java#L154) | `Test` | — | — | `assertFalse` · `assertTrue` · `assertEquals` |
| [T00874 FavoriteTests.concurrentRepeatedSavesCreateExactlyOneRow](../src/test/java/org/hlrcs/FavoriteTests.java#L173) | `Test` | `client.sendAsync` | — | `assertEquals` |
| [T00875 FavoriteTests.databaseRejectsDuplicatesEvenWhenBypassingTheService](../src/test/java/org/hlrcs/FavoriteTests.java#L182) | `Test` | — | — | `assertThrows` · `assertEquals` |
| [T00876 FavoriteTests.requiresActiveMemberOrHostAndValidInputs](../src/test/java/org/hlrcs/FavoriteTests.java#L190) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/GoogleAuthTests.java](../src/test/java/org/hlrcs/GoogleAuthTests.java)

Có SpringBootTest · M06

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00877 GoogleAuthTests.createsUserWithDefaultRoleAndReusesGoogleSubject](../src/test/java/org/hlrcs/GoogleAuthTests.java#L78) | `Test` | `mockMvc.perform` | `mockMvc.perform` | `assertEquals` |
| [T00878 GoogleAuthTests.rejectsUnlinkedEmailAndInactiveAccount](../src/test/java/org/hlrcs/GoogleAuthTests.java#L105) | `Test` | — | — | — |
| [T00879 GoogleAuthTests.rejectsForgedAndInvalidCredentials](../src/test/java/org/hlrcs/GoogleAuthTests.java#L120) | `Test` | — | — | — |
| [T00880 GoogleAuthTests.expoBrowserHandoffChecksSignedNonceAndCreatesSessionOnlyAtRedemption](../src/test/java/org/hlrcs/GoogleAuthTests.java#L138) | `Test` | `mockMvc.perform` | `mockMvc.perform` | `assertFalse` |

## [src/test/java/org/hlrcs/HlRcsApplicationTests.java](../src/test/java/org/hlrcs/HlRcsApplicationTests.java)

Có SpringBootTest · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00881 HlRcsApplicationTests.newHostDemoAccountCanLoginAndStartsWithoutPropertyOrRegistration](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L89) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00882 HlRcsApplicationTests.allActorApiPermissionsRemainEnforced](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L122) | `Test` | — | — | `assertEquals` |
| [T00883 HlRcsApplicationTests.profileUpdateAndPasswordPersistWithoutChangingAnotherUser](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L137) | `Test` | — | — | `assertEquals` |
| [T00884 HlRcsApplicationTests.contextLoads](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L161) | `Test` | — | — | — |
| [T00885 HlRcsApplicationTests.legacyPagesRedirectToReactAndOldHtmlIsRemoved](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L166) | `Test` | — | — | `assertEquals` · `assertNull` |
| [T00886 HlRcsApplicationTests.loginSupportsPhoneNumber](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L178) | `Test` | — | — | `assertEquals` |
| [T00887 HlRcsApplicationTests.loginAndProfileUseDatabaseAndJwt](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L185) | `Test` | — | — | `assertEquals` |
| [T00888 HlRcsApplicationTests.unauthorizedAndForbiddenResponsesAreJson](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L195) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00889 HlRcsApplicationTests.emailRegistrationRequiresVerifiedContactAndStrongPassword](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L207) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00890 HlRcsApplicationTests.smsRegistrationAcceptsBothPhoneFormatsAndGrantsOnlyUserRole](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L237) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00891 HlRcsApplicationTests.tooManyWrongCodesInvalidatesChallenge](../src/test/java/org/hlrcs/HlRcsApplicationTests.java#L262) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/HostDashboardTests.java](../src/test/java/org/hlrcs/HostDashboardTests.java)

Có SpringBootTest · M07

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00892 HostDashboardTests.vietmapLocationEndpointsAreAuthenticatedRoleScopedAndFailClosedWithoutKey](../src/test/java/org/hlrcs/HostDashboardTests.java#L78) | `Test` | `client.send` | — | `assertEquals` · `assertFalse` |
| [T00893 HostDashboardTests.onboardingMobileLocationReturnsAnAddressQueryForAnAuthenticatedApplicant](../src/test/java/org/hlrcs/HostDashboardTests.java#L91) | `Test` | `client.send` | — | `assertEquals` · `assertFalse` |
| [T00894 HostDashboardTests.multiFloorLayoutCreatesMixedTypesAtomicallyPrivateAndRejectsForeignTypesAndRetries](../src/test/java/org/hlrcs/HostDashboardTests.java#L108) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00895 HostDashboardTests.roomPublicationRequiresExplicitSelectionAndProtectsEveryPublicRead](../src/test/java/org/hlrcs/HostDashboardTests.java#L132) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00896 HostDashboardTests.roomVisibilityUpdatesOnlySelectedRoomsAndPreservesRentalContracts](../src/test/java/org/hlrcs/HostDashboardTests.java#L161) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00897 HostDashboardTests.customPropertyTypeIsStoredReviewedAndRestoredWithoutBecomingOtherLabel](../src/test/java/org/hlrcs/HostDashboardTests.java#L228) | `Test` | `client.send` | — | `assertEquals` |
| [T00898 HostDashboardTests.onboardingConcurrentSubmissionsCreateOneCombinedDossier](../src/test/java/org/hlrcs/HostDashboardTests.java#L245) | `Test` | — | — | `assertEquals` |
| [T00899 HostDashboardTests.roomTypeDescriptionEndpointRequiresValidRoomFacts](../src/test/java/org/hlrcs/HostDashboardTests.java#L253) | `Test` | `client.send` | — | `assertEquals` |
| [T00900 HostDashboardTests.onboardingOneDecisionGrantsHostAndApprovesPropertyThenAllowsAdditionalProperties](../src/test/java/org/hlrcs/HostDashboardTests.java#L292) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNotEquals` · `assertFalse` |
| [T00901 HostDashboardTests.onboardingRollbackAndSupplementKeepOneDossierAndNoPrematureRoleGrant](../src/test/java/org/hlrcs/HostDashboardTests.java#L335) | `Test` | `client.send` | — | `assertEquals` · `assertTrue` |
| [T00902 HostDashboardTests.supplementEditingIsScopedOwnedAndReentersPendingWithDocumentHistory](../src/test/java/org/hlrcs/HostDashboardTests.java#L433) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00903 HostDashboardTests.importantChangesHidePublicDataUntilReverificationAndPreserveRoomInventory](../src/test/java/org/hlrcs/HostDashboardTests.java#L463) | `Test` | `client.send` | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00904 HostDashboardTests.replacingIdentityEvidenceTriggersReverificationWithoutChangingAddress](../src/test/java/org/hlrcs/HostDashboardTests.java#L522) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00905 HostDashboardTests.approvedChangesKeepPublicVersionAndRoomsUntilStaffApprovesSameProperty](../src/test/java/org/hlrcs/HostDashboardTests.java#L540) | `Test` | `client.send` | — | `assertEquals` · `assertNotEquals` · `assertNull` · `assertTrue` |
| [T00906 HostDashboardTests.publicHomeOnlyExposesPublishedPropertiesAndListingPhotos](../src/test/java/org/hlrcs/HostDashboardTests.java#L574) | `Test` | `client.send` | — | `assertEquals` · `assertNotEquals` · `assertFalse` · `assertTrue` |
| [T00907 HostDashboardTests.staffDashboardAndDetailReadTheFullSubmittedRegistration](../src/test/java/org/hlrcs/HostDashboardTests.java#L669) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00908 HostDashboardTests.approvingRegistrationKeepsPropertyPrivateUntilRoomsAreSelected](../src/test/java/org/hlrcs/HostDashboardTests.java#L712) | `Test` | — | — | `assertEquals` |
| [T00909 HostDashboardTests.rejectionRequiresReasonAndDoesNotPublishProperty](../src/test/java/org/hlrcs/HostDashboardTests.java#L733) | `Test` | — | — | `assertEquals` |
| [T00910 HostDashboardTests.supplementRequestIsValidatedPersistedAndVisibleOnlyToItsOwner](../src/test/java/org/hlrcs/HostDashboardTests.java#L749) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00911 HostDashboardTests.propertyDetailEmptyAndPermissionsAreReal](../src/test/java/org/hlrcs/HostDashboardTests.java#L793) | `Test` | — | — | `assertEquals` |
| [T00912 HostDashboardTests.pendingPropertyRetainsFullInformationAndPhotosStayOwnerPrivate](../src/test/java/org/hlrcs/HostDashboardTests.java#L804) | `Test` | `client.send` | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00913 HostDashboardTests.activeApprovedPropertyWithoutPublicRoomsRemainsPrivate](../src/test/java/org/hlrcs/HostDashboardTests.java#L835) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00914 HostDashboardTests.pcccIsRequiredAndNewCommonFacilitiesAndRulesArePersisted](../src/test/java/org/hlrcs/HostDashboardTests.java#L920) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00915 HostDashboardTests.submittedRegistrationPersistsPendingAndPrivateAttachments](../src/test/java/org/hlrcs/HostDashboardTests.java#L938) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00916 HostDashboardTests.registrationAcceptsMissingMapCoordinatesWithoutInventingMapLink](../src/test/java/org/hlrcs/HostDashboardTests.java#L956) | `Test` | — | — | `assertEquals` · `assertNull` · `assertTrue` |
| [T00917 HostDashboardTests.optionalCoordinatesRejectPartialPairsAndInvalidNumbersWithoutSaving](../src/test/java/org/hlrcs/HostDashboardTests.java#L970) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00918 HostDashboardTests.failedRegistrationDoesNotPersistAnything](../src/test/java/org/hlrcs/HostDashboardTests.java#L979) | `Test` | — | — | `assertEquals` |
| [T00919 HostDashboardTests.registrationPermissionsAndFreePropertyQuotaAreEnforced](../src/test/java/org/hlrcs/HostDashboardTests.java#L994) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T00920 HostDashboardTests.concurrentRegistrationRequestsCreateOnlyOnePendingRecord](../src/test/java/org/hlrcs/HostDashboardTests.java#L1041) | `Test` | — | — | `assertEquals` |
| [T00921 HostDashboardTests.newHostReceivesVerifiedEmptyData](../src/test/java/org/hlrcs/HostDashboardTests.java#L1067) | `Test` | — | — | `assertEquals` |
| [T00922 HostDashboardTests.pendingRegistrationIsNotTreatedAsNoRegistration](../src/test/java/org/hlrcs/HostDashboardTests.java#L1077) | `Test` | — | — | `assertEquals` |
| [T00923 HostDashboardTests.dashboardIsScopedToAuthenticatedOwner](../src/test/java/org/hlrcs/HostDashboardTests.java#L1087) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00924 HostDashboardTests.roomTypeWaterMethodRoundTripsAndLegacyEditPreservesSelection](../src/test/java/org/hlrcs/HostDashboardTests.java#L1143) | `Test` | — | — | `assertEquals` |
| [T00925 HostDashboardTests.ownerCanRegisterAndApproveMultiplePropertiesWithoutMixingTheirRooms](../src/test/java/org/hlrcs/HostDashboardTests.java#L1163) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T00926 HostDashboardTests.roomTypeCreationPersistsEveryFieldAndUsesAuthenticatedOwner](../src/test/java/org/hlrcs/HostDashboardTests.java#L1201) | `Test` | — | — | `assertEquals` |
| [T00927 HostDashboardTests.expandedRoomAmenitiesPersistThroughBatchCreationAndEditing](../src/test/java/org/hlrcs/HostDashboardTests.java#L1228) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00928 HostDashboardTests.roomTypeValidationAndPendingPropertyCannotCreateData](../src/test/java/org/hlrcs/HostDashboardTests.java#L1249) | `Test` | — | — | `assertEquals` |
| [T00929 HostDashboardTests.concurrentTypeRequestsCannotDuplicateTheSameName](../src/test/java/org/hlrcs/HostDashboardTests.java#L1271) | `Test` | — | — | `assertEquals` |
| [T00930 HostDashboardTests.unifiedRoomSetupRollsBackTypesAndImagesOnRoomConflict](../src/test/java/org/hlrcs/HostDashboardTests.java#L1322) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00931 HostDashboardTests.batchTypePersistsFinalPreviewAndRollsBackConflicts](../src/test/java/org/hlrcs/HostDashboardTests.java#L1388) | `Test` | — | — | `assertEquals` |
| [T00932 HostDashboardTests.invalidBatchCannotLeavePartialTypesOrRooms](../src/test/java/org/hlrcs/HostDashboardTests.java#L1406) | `Test` | — | — | `assertEquals` |
| [T00933 HostDashboardTests.multipleImagesArePrivateToTheirTypeAndEditsReplaceOnlyChosenImages](../src/test/java/org/hlrcs/HostDashboardTests.java#L1417) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00934 HostDashboardTests.invalidImagesRollBackChangesAndDeletionPreservesBookingHistory](../src/test/java/org/hlrcs/HostDashboardTests.java#L1448) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00935 HostDashboardTests.freeRoomQuotaRejectsAnOversizedBatchAndSerializesCompetingCreations](../src/test/java/org/hlrcs/HostDashboardTests.java#L1473) | `Test` | — | — | `assertEquals` |
| [T00936 HostDashboardTests.bulkRoomStatusesPersistLeaseDatesClearVacancyAndInvalidateInventory](../src/test/java/org/hlrcs/HostDashboardTests.java#L1541) | `Test` | — | — | `assertEquals` · `assertNull` |
| [T00937 HostDashboardTests.bulkRoomStatusesRejectForeignMissingOrInvalidTargetsWithoutPartialWrites](../src/test/java/org/hlrcs/HostDashboardTests.java#L1577) | `Test` | — | — | `assertEquals` · `assertNull` |
| [T00938 HostDashboardTests.roomsUseExistingOwnedTypeAndInheritedValuesSurviveReload](../src/test/java/org/hlrcs/HostDashboardTests.java#L1596) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00939 HostDashboardTests.roomsRejectMissingForeignTypesBadFieldsAndDuplicateNumbers](../src/test/java/org/hlrcs/HostDashboardTests.java#L1626) | `Test` | — | — | `assertEquals` |
| [T00940 HostDashboardTests.simultaneousRoomCreationCannotDuplicateAndLinkedTypeCannotBeDeleted](../src/test/java/org/hlrcs/HostDashboardTests.java#L1658) | `Test` | — | — | `assertEquals` |
| [T00941 HostDashboardTests.roomUpdateStatusAndDeletionAreOwnerScopedAndDoNotTouchBookings](../src/test/java/org/hlrcs/HostDashboardTests.java#L1672) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00942 HostDashboardTests.roomTypeListEmptyAndPermissionsAreReal](../src/test/java/org/hlrcs/HostDashboardTests.java#L1705) | `Test` | — | — | `assertEquals` |
| [T00943 HostDashboardTests.roomTypeListDoesNotExposeOtherOwnersOrInventRoomData](../src/test/java/org/hlrcs/HostDashboardTests.java#L1718) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00944 HostDashboardTests.missingRoomTypesAndPendingRegistrationAreDifferentStates](../src/test/java/org/hlrcs/HostDashboardTests.java#L1742) | `Test` | — | — | `assertEquals` |
| [T00945 HostDashboardTests.viewingListEmptyAndAccessControl](../src/test/java/org/hlrcs/HostDashboardTests.java#L1766) | `Test` | — | — | `assertEquals` |
| [T00946 HostDashboardTests.viewingListIsCompleteAndScopedToAuthenticatedOwner](../src/test/java/org/hlrcs/HostDashboardTests.java#L1779) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00947 HostDashboardTests.viewingListDistinguishesPendingRegistrationFromEmptyBookings](../src/test/java/org/hlrcs/HostDashboardTests.java#L1800) | `Test` | — | — | `assertEquals` |
| [T00948 HostDashboardTests.nonHostAccessIsRejectedByBackend](../src/test/java/org/hlrcs/HostDashboardTests.java#L1812) | `Test` | — | — | `assertEquals` |
| [T00949 HostDashboardTests.profileFieldsAndAvatarPersistOnlyForAuthenticatedUser](../src/test/java/org/hlrcs/HostDashboardTests.java#L1831) | `Test` | `client.send` | — | `assertEquals` · `assertNull` |
| [T00950 HostDashboardTests.profileRejectsUnsafeAvatarAndInvalidFieldsWithoutSaving](../src/test/java/org/hlrcs/HostDashboardTests.java#L1849) | `Test` | — | — | `assertEquals` |
| [T00951 HostDashboardTests.hostApplicationIdentityIsAtomicPrivateAndNotInListResponses](../src/test/java/org/hlrcs/HostDashboardTests.java#L1905) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` · `assertArrayEquals` |
| [T00952 HostDashboardTests.hostApplicationLegacyDataRemainsReadableAndIsNotClearedOnResubmit](../src/test/java/org/hlrcs/HostDashboardTests.java#L1922) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T00953 HostDashboardTests.hostApplicationRequiresBothSidesAndBackImageRemainsPrivate](../src/test/java/org/hlrcs/HostDashboardTests.java#L1936) | `Test` | `client.send` | — | `assertEquals` · `assertTrue` · `assertArrayEquals` |
| [T00954 HostDashboardTests.hostApplicationIsOwnedPersistedValidatedAndNeverSelfGrantsRole](../src/test/java/org/hlrcs/HostDashboardTests.java#L1951) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNull` |
| [T00955 HostDashboardTests.hostApplicationSupplementAndRejectionEnforceVersionAndResubmissionRules](../src/test/java/org/hlrcs/HostDashboardTests.java#L1979) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00956 HostDashboardTests.hostApplicationApprovalGrantsHostAccessOnlyAfterStaffReview](../src/test/java/org/hlrcs/HostDashboardTests.java#L1994) | `Test` | — | — | `assertEquals` |
| [T00957 HostDashboardTests.customQuietHoursAndInlineFieldNotesPersistAcrossRegistrationHostDetailAndEditSnapshot](../src/test/java/org/hlrcs/HostDashboardTests.java#L2007) | `Test` | `client.send` | — | `assertEquals` |

## [src/test/java/org/hlrcs/HostPlanPayOsTests.java](../src/test/java/org/hlrcs/HostPlanPayOsTests.java)

Có SpringBootTest · M07

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00958 HostPlanPayOsTests.grantsThePurchasedSnapshotOnlyAfterFullVerificationAndOnlyOnce](../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L101) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00959 HostPlanPayOsTests.backgroundReconciliationAppliesRenewalAfterTheExistingPaidPeriod](../src/test/java/org/hlrcs/HostPlanPayOsTests.java#L160) | `Test` | `service.reconcileOpenOrders` | — | `assertEquals` |

## [src/test/java/org/hlrcs/InvoiceAndDebtRedesignE2ETests.java](../src/test/java/org/hlrcs/InvoiceAndDebtRedesignE2ETests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00960 InvoiceAndDebtRedesignE2ETests.aggregationUtilityModesCyclesMissingDataBlockingAndBatchCreationWorkEndToEnd](../src/test/java/org/hlrcs/InvoiceAndDebtRedesignE2ETests.java#L338) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNull` · `verify` · `assertFalse` · `assertNotNull` |
| [T00961 InvoiceAndDebtRedesignE2ETests.emailFailureResilienceResendUploadedQrReminderInvalidEmailAndSnapshotImmutabilityWork](../src/test/java/org/hlrcs/InvoiceAndDebtRedesignE2ETests.java#L571) | `Test` | — | — | `assertEquals` · `assertNotNull` · `assertFalse` · `assertTrue` · `verify` |
| [T00962 InvoiceAndDebtRedesignE2ETests.partialOverdueConcurrentPaymentsCancelUnpaidAndSeparatePriorDebtWorkAccurately](../src/test/java/org/hlrcs/InvoiceAndDebtRedesignE2ETests.java#L738) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNotNull` · `assertFalse` |

## [src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java)

Có SpringBootTest · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00963 MandatoryContractWorkflowTests.rejectsDirectOccupiedTransitionsWithoutContractAcrossAllEndpoints](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java#L175) | `Test` | — | — | `assertEquals` |
| [T00964 MandatoryContractWorkflowTests.externalContractUploadArchivesOriginalFilesLinksTenancyAndEnforcesPrivacyAndNoNestHubEsign](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java#L217) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00965 MandatoryContractWorkflowTests.futureStartDateSchedulesContractWithoutMarkingRoomOccupiedEarly](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java#L309) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00966 MandatoryContractWorkflowTests.activatesAContractOnItsStartDateAndPreservesItsExistingTenancy](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java#L341) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00967 MandatoryContractWorkflowTests.legacyOccupiedRoomShowsMissingContractFlagAndSupportsExternalSupplementAndVacancyHistory](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java#L387) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00968 MandatoryContractWorkflowTests.ocrParserExtractsVietnameseFieldsDetectsRoomMismatchAndNeverFabricatesMissingData](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java#L427) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00969 MandatoryContractWorkflowTests.vlmScanEndpointEnforcesConsentOwnershipAndExtractsPdfTextFallback](../src/test/java/org/hlrcs/MandatoryContractWorkflowTests.java#L494) | `Test` | — | — | `assertEquals` · `assertTrue` |

## [src/test/java/org/hlrcs/ManualPaymentConfirmationE2ETests.java](../src/test/java/org/hlrcs/ManualPaymentConfirmationE2ETests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00970 ManualPaymentConfirmationE2ETests.fullManualPaymentConfirmationUploadedQrSnapshotsConcurrencyAndSecurityE2E](../src/test/java/org/hlrcs/ManualPaymentConfirmationE2ETests.java#L303) | `Test` | — | — | `assertNotEquals` · `assertEquals` · `assertTrue` · `assertCroppedQr` · `assertFalse` |

## [src/test/java/org/hlrcs/MessagingTests.java](../src/test/java/org/hlrcs/MessagingTests.java)

Có SpringBootTest · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00971 MessagingTests.canonicalConversationAndPrivateAccess](../src/test/java/org/hlrcs/MessagingTests.java#L47) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T00972 MessagingTests.unreadAndReadReceiptsAreMonotonicAndPerMember](../src/test/java/org/hlrcs/MessagingTests.java#L59) | `Test` | — | — | `assertEquals` |
| [T00973 MessagingTests.retriesDoNotDuplicateMessagesAndConflictOnDifferentPayload](../src/test/java/org/hlrcs/MessagingTests.java#L75) | `Test` | — | — | `assertEquals` |
| [T00974 MessagingTests.communityContextChecksAuthorVisibilityAndDoesNotLeakHiddenPosts](../src/test/java/org/hlrcs/MessagingTests.java#L85) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T00975 MessagingTests.validationAndInactiveAccountsAreEnforced](../src/test/java/org/hlrcs/MessagingTests.java#L106) | `Test` | — | — | `assertEquals` |
| [T00976 MessagingTests.historyPaginatesWithoutGapsAndSearchFiltersPeer](../src/test/java/org/hlrcs/MessagingTests.java#L120) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T00977 MessagingTests.simultaneousOpenAndRetryHaveOneConversationAndMessage](../src/test/java/org/hlrcs/MessagingTests.java#L133) | `Test` | — | — | `assertEquals` |
| [T00978 MessagingTests.realtimeTargetsOnlyParticipants](../src/test/java/org/hlrcs/MessagingTests.java#L147) | `Test` | — | — | `assertTrue` · `assertFalse` |
| [T00979 MessagingTests.repliesStayInsideTheConversationAndAreIncludedInHistory](../src/test/java/org/hlrcs/MessagingTests.java#L152) | `Test` | — | — | `assertEquals` |
| [T00980 MessagingTests.imageVideoMessagesArePrivateAtomicAndIdempotent](../src/test/java/org/hlrcs/MessagingTests.java#L165) | `Test` | `mvc.perform` | `MockMvcRequestBuilders.get` · `org.springframework.test.web.servlet.result.MockMvcResultMatchers.content` · `org.springframework.test.web.servlet.result.MockMvcResultMatchers.header` | `assertEquals` · `assertFalse` |
| [T00981 MessagingTests.invalidAttachmentsAndLimitsNeverCreatePartialMessages](../src/test/java/org/hlrcs/MessagingTests.java#L191) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/MultiMonthPrepaidBillingE2ETests.java](../src/test/java/org/hlrcs/MultiMonthPrepaidBillingE2ETests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00982 MultiMonthPrepaidBillingE2ETests.prepaid3MonthCycleZeroDoubleCountingPartialCarryoverAndIndependentUtilitiesE2E](../src/test/java/org/hlrcs/MultiMonthPrepaidBillingE2ETests.java#L289) | `Test` | — | `when` | `assertEquals` · `assertFalse` · `assertTrue` · `verify` |
| [T00983 MultiMonthPrepaidBillingE2ETests.allCycleLengthsMidMonthMonthEndLeapYearExpiryRenewalAndCycleChangeE2E](../src/test/java/org/hlrcs/MultiMonthPrepaidBillingE2ETests.java#L543) | `Test` | — | — | `assertEquals` · `assertTrue` |

## [src/test/java/org/hlrcs/NoticeTests.java](../src/test/java/org/hlrcs/NoticeTests.java)

Có SpringBootTest · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00984 NoticeTests.combinedOnboardingSupplementNoticeReturnsApplicantToAccessibleForm](../src/test/java/org/hlrcs/NoticeTests.java#L55) | `Test` | `mvc.perform` | — | — |
| [T00985 NoticeTests.ownershipReadAllAndCategoryCountsAreEnforced](../src/test/java/org/hlrcs/NoticeTests.java#L69) | `Test` | `mvc.perform` | — | — |
| [T00986 NoticeTests.lazyCursorAndSubfiltersDoNotRepeatRows](../src/test/java/org/hlrcs/NoticeTests.java#L80) | `Test` | `mvc.perform` | — | — |

## [src/test/java/org/hlrcs/PasswordRecoveryTests.java](../src/test/java/org/hlrcs/PasswordRecoveryTests.java)

Có SpringBootTest · M06

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T00987 PasswordRecoveryTests.emailResetConsumesProofAndRevokesOldJwtAndPassword](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L143) | `Test` | `mvc.perform` | — | `assertNotNull` · `assertNotEquals` · `assertTrue` |
| [T00988 PasswordRecoveryTests.verifiedPhoneUsesRealEsmsAdapterAgainstLocalHttpStandIn](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L157) | `Test` | — | — | `assertEquals` · `assertNotNull` |
| [T00989 PasswordRecoveryTests.otpAttemptsCommitAndLockAtFive](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L164) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T00990 PasswordRecoveryTests.expiredCodesAndExpiredProofCannotChangePassword](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L173) | `Test` | `mvc.perform` | — | `assertTrue` |
| [T00991 PasswordRecoveryTests.resendInvalidatesPreviousProofAndEnforcesCooldownAndDailyLimit](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L183) | `Test` | `mvc.perform` | — | — |
| [T00992 PasswordRecoveryTests.unknownInactiveAndUnverifiedPhonesDoNotReceiveCodes](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L192) | `Test` | — | — | `assertFalse` · `verify` · `assertEquals` |
| [T00993 PasswordRecoveryTests.profileOtpCannotTargetAnotherAccountAndRequiresAuthentication](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L202) | `Test` | `mvc.perform` | — | — |
| [T00994 PasswordRecoveryTests.smsFailureRollsBackChallengeWithoutAutomaticRetry](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L209) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T00995 PasswordRecoveryTests.passwordPolicyAndSamePasswordLeaveProofUsable](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L215) | `Test` | `mvc.perform` | — | — |
| [T00996 PasswordRecoveryTests.normalProfileChangeRevokesSessionsAndPreviouslyIssuedResetProof](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L223) | `Test` | `mvc.perform` | — | — |
| [T00997 PasswordRecoveryTests.concurrentConfirmationHasExactlyOneWinner](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L230) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T00998 PasswordRecoveryTests.authenticatedOtpFlowKeepsGoogleLinkAndRevokesTheCurrentSession](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L249) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T00999 PasswordRecoveryTests.emailDeliveryFailureDoesNotCreateUsableProof](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L261) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T01000 PasswordRecoveryTests.malformedOtpProofAndOversizedPasswordAreRejectedBeforeEncoding](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L267) | `Test` | `mvc.perform` | — | `assertTrue` |
| [T01001 PasswordRecoveryTests.legacyPhoneRegistrationWithoutVerificationTimestampCanRecoverUsingItsOriginalPhone](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L277) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01002 PasswordRecoveryTests.phoneRegistrationRecordsItsExistingOtpProofAsVerifiedPhoneMetadata](../src/test/java/org/hlrcs/PasswordRecoveryTests.java#L285) | `Test` | `mvc.perform` | — | `assertNotNull` · `assertEquals` |

## [src/test/java/org/hlrcs/PaymentSettingsAndVietQrTests.java](../src/test/java/org/hlrcs/PaymentSettingsAndVietQrTests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01003 PaymentSettingsAndVietQrTests.fullMultiTenantPaymentSettingsDynamicVietQrSnapshotsAndSecuritySuite](../src/test/java/org/hlrcs/PaymentSettingsAndVietQrTests.java#L172) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` · `assertNull` · `assertNotEquals` |

## [src/test/java/org/hlrcs/PhoneVerificationTests.java](../src/test/java/org/hlrcs/PhoneVerificationTests.java)

Có SpringBootTest · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01004 PhoneVerificationTests.hostRegistrationPopupConfirmsOnlyItsVerifiedPhoneWithoutOverwritingProfile](../src/test/java/org/hlrcs/PhoneVerificationTests.java#L86) | `Test` | — | — | `assertEquals` · `check` · `assertNotNull` |
| [T01005 PhoneVerificationTests.localAccountCanVerifyItsExistingUnverifiedPhoneInTheSamePopup](../src/test/java/org/hlrcs/PhoneVerificationTests.java#L96) | `Test` | — | — | `assertEquals` · `check` · `assertNotNull` |
| [T01006 PhoneVerificationTests.otpGatesProfileAndSuccessfulProofIsConsumed](../src/test/java/org/hlrcs/PhoneVerificationTests.java#L104) | `Test` | — | — | `assertEquals` · `assertNull` · `verify` · `check` · `assertNotNull` |
| [T01007 PhoneVerificationTests.limitsAndExpiryPersistAcrossRequests](../src/test/java/org/hlrcs/PhoneVerificationTests.java#L115) | `Test` | — | — | `assertEquals` · `check` · `verify` |
| [T01008 PhoneVerificationTests.anonymousCrossAccountAndDifferentPhoneCannotApprove](../src/test/java/org/hlrcs/PhoneVerificationTests.java#L123) | `Test` | — | — | `assertEquals` · `verify` |
| [T01009 PhoneVerificationTests.providerFailureDoesNotPretendToSendOrChangeProfile](../src/test/java/org/hlrcs/PhoneVerificationTests.java#L132) | `Test` | — | `when` | `assertEquals` · `assertFalse` |
| [T01010 PhoneVerificationTests.esmsHashRejectsWrongAndOldCodesAndIsConsumedOnlyAfterApproval](../src/test/java/org/hlrcs/PhoneVerificationTests.java#L137) | `Test` | — | `when` | `assertEquals` · `assertNotNull` · `assertNotEquals` · `check` · `verify` · `assertNull` |

## [src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java)

Có SpringBootTest · M06

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01011 PropertyAssignmentSecurityTests.applicantCannotMassAssignResponsibilityReviewerOrApproval](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L184) | `Test` | — | — | `assertEquals` · `assertNull` · `assertFalse` |
| [T01012 PropertyAssignmentSecurityTests.listDashboardHistoryAndCountsAreScopedInServerQueries](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L195) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T01013 PropertyAssignmentSecurityTests.guestsMembersHostsAndUnassignedStaffCannotBypassPrivateEndpoints](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L208) | `Test` | — | — | `assertEquals` |
| [T01014 PropertyAssignmentSecurityTests.transferRevocationInactiveAndRoleChangesEndPrivateAccess](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L228) | `Test` | — | — | `assertFalse` · `assertEquals` |
| [T01015 PropertyAssignmentSecurityTests.staleAssignmentVersionEvenAfterReturnToSameStaffIsRejected](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L241) | `Test` | — | — | `assertEquals` |
| [T01016 PropertyAssignmentSecurityTests.provisioningRejectsConflictsAndStaleOverridesIsIdempotentAndDoesNotPublish](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L249) | `Test` | — | — | `assertEquals` · `assertThrows` · `assertFalse` · `assertNull` · `assertNotNull` |
| [T01017 PropertyAssignmentSecurityTests.assignmentAndReviewTransactionsRollbackStateAndAuditTogether](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L268) | `Test` | — | — | `assertThrows` · `assertEquals` · `assertFalse` |
| [T01018 PropertyAssignmentSecurityTests.concurrentTransferBeforeDecisionLockPreventsStaleReviewFromSaving](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L285) | `Test` | — | — | `assertTrue` · `assertFalse` · `assertEquals` |
| [T01019 PropertyAssignmentSecurityTests.twoDecisionsCannotOverwriteEachOther](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L297) | `Test` | — | — | `assertEquals` |
| [T01020 PropertyAssignmentSecurityTests.revocationDoesNotPreventOwnerSupplementButResubmissionDoesNotRestoreStaffAccess](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L305) | `Test` | `client.send` | — | `assertEquals` · `assertNull` · `assertTrue` |
| [T01021 PropertyAssignmentSecurityTests.onlyPublishedPropertiesExposePublicPhotosAndKeepPrivateDocumentsRestricted](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L320) | `Test` | — | — | `assertEquals` |
| [T01022 PropertyAssignmentSecurityTests.allThreeDecisionsAllowOnlyIndependentAssignedStaffAcrossNewResubmissionAndChangeRequests](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L402) | `Test` | — | — | `assertEquals` |
| [T01023 PropertyAssignmentSecurityTests.adminMayReviewEverySubmissionStageButSelfApplicantRemainsBlocked](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L414) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01024 PropertyAssignmentSecurityTests.staffOwningTargetOrLinkedPropertyCannotApproveRejectOrRequestSupplement](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L431) | `Test` | — | — | — |
| [T01025 PropertyAssignmentSecurityTests.everyDecisionRejectsGuestOtherRolesUnassignedInactiveAndStaleVersionsWithoutWrites](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L438) | `Test` | — | — | `assertEquals` |
| [T01026 PropertyAssignmentSecurityTests.unknownOrInconsistentTargetOwnershipFailsClosedForAllOutcomes](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L453) | `Test` | — | — | `assertFalse` |
| [T01027 PropertyAssignmentSecurityTests.currentAccountPolicyAllowsAdminAndDualAuthorityWithoutChangingStaffScope](../src/test/java/org/hlrcs/PropertyAssignmentSecurityTests.java#L464) | `Test` | `mvc.perform` | `org.springframework.test.web.servlet.setup.MockMvcBuilders.webAppContextSetup` · `org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity` · `org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post` · `org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user` · `org.springframework.test.web.servlet.result.MockMvcResultMatchers.status` | `assertEquals` · `assertThrows` |

## [src/test/java/org/hlrcs/PropertyDescriptionLiveTests.java](../src/test/java/org/hlrcs/PropertyDescriptionLiveTests.java)

Có SpringBootTest · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01028 PropertyDescriptionLiveTests.configuredSpringServiceGeneratesDescriptionFromSyntheticFacts](../src/test/java/org/hlrcs/PropertyDescriptionLiveTests.java#L32) | `Test` | `service.generate` | `when` | `assertTrue` |

## [src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java](../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java)

Có SpringBootTest · M13

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01029 PropertyGroupAndIncidentTests.verifiedTenantActiveContractAutoJoinsGroupAndSeesLandlordContact](../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L216) | `Test` | — | — | `assertEquals` |
| [T01030 PropertyGroupAndIncidentTests.unregisteredTenantReceivesInvitationRateLimitsAndAcceptsSingleUse](../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L259) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01031 PropertyGroupAndIncidentTests.terminationRevokesAccessPreservesHistoryAndProtectsMultiContractTenants](../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L307) | `Test` | — | — | `assertTrue` |
| [T01032 PropertyGroupAndIncidentTests.groupChatAnnouncementsPinningSearchUnreadAndMemberPrivacy](../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L347) | `Test` | `mvc.perform` | `MockMvcRequestBuilders.get` | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01033 PropertyGroupAndIncidentTests.incidentReportingPrivateSharedLifecycleAndHostDashboard](../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L413) | `Test` | `mvc.perform` | `MockMvcRequestBuilders.multipart` · `MockMvcRequestBuilders.get` | `assertEquals` · `assertTrue` |
| [T01034 PropertyGroupAndIncidentTests.hostMessagingHubReturnsOnlyOwnTenantContactsPropertiesAndPendingIncidentCount](../src/test/java/org/hlrcs/PropertyGroupAndIncidentTests.java#L519) | `Test` | — | — | `assertTrue` · `assertEquals` |

## [src/test/java/org/hlrcs/RealtimeDeliveryTests.java](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java)

Có SpringBootTest · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01035 RealtimeDeliveryTests.coalescingRollbackAndCommitSequence](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L99) | `Test` | — | — | `assertEquals` |
| [T01036 RealtimeDeliveryTests.concurrentCommitsAllocateUniqueOrderedScopeVersions](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L113) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T01037 RealtimeDeliveryTests.oneTransactionPublishesOneFinalInvoiceSignal](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L127) | `Test` | — | — | `assertEquals` |
| [T01038 RealtimeDeliveryTests.planEntitlementInvalidatesOnlyTheOwnersPublicHouse](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L135) | `Test` | — | — | `assertTrue` · `assertFalse` |
| [T01039 RealtimeDeliveryTests.conditionalReadsRecheckVisibilityAndOwnerBeforeReturningNotModified](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L148) | `Test` | — | — | `assertEquals` · `assertNotEquals` |
| [T01040 RealtimeDeliveryTests.moderationOnHiddenPostDoesNotPublishItsIdToPublicScope](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L168) | `Test` | — | — | `assertFalse` · `assertTrue` |
| [T01041 RealtimeDeliveryTests.communityPushSignalUsesThePostIdAndOnlyItsIntendedRecipient](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L177) | `Test` | — | — | `assertEquals` |
| [T01042 RealtimeDeliveryTests.measureLocalCommitToSseArrival](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L186) | `Test` | — | — | `fail` · `assertTrue` |
| [T01043 RealtimeDeliveryTests.revokedPrincipalStopsReceivingPrivateEvents](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L205) | `Test` | — | — | `fail` · `assertNull` |
| [T01044 RealtimeDeliveryTests.inboxKeysetKeepsEqualTimestampsAndLiteralSearchInsideRecipientScope](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L220) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01045 RealtimeDeliveryTests.everyScopeIsIsolatedAndPayloadHasOnlyAllowedFields](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L235) | `Test` | — | — | `assertEquals` · `assertNull` · `assertFalse` |
| [T01046 RealtimeDeliveryTests.sixtySecondDisconnectReplaysIdsWithoutAnyListRequest](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L258) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNull` |
| [T01047 RealtimeDeliveryTests.replayOutsideWindowRequestsOneSnapshot](../src/test/java/org/hlrcs/RealtimeDeliveryTests.java#L271) | `Test` | — | — | `assertTrue` · `assertNull` |

## [src/test/java/org/hlrcs/RegistrationSmsTests.java](../src/test/java/org/hlrcs/RegistrationSmsTests.java)

Có SpringBootTest · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01048 RegistrationSmsTests.esmsRegistersNormalizedPhoneWithOneUseProofAndUserRole](../src/test/java/org/hlrcs/RegistrationSmsTests.java#L134) | `Test` | — | — | `assertFalse` · `assertTrue` · `assertEquals` · `verify` · `assertNotNull` · `assertNull` · `verifyNoInteractions` |
| [T01049 RegistrationSmsTests.wrongAttemptsPersistCooldownAndResendUsesNewSmsChallenge](../src/test/java/org/hlrcs/RegistrationSmsTests.java#L152) | `Test` | — | — | `assertEquals` · `verify` |
| [T01050 RegistrationSmsTests.providerFailureRollsBackAndDoesNotAutomaticallyRetryOrConsumeOldProof](../src/test/java/org/hlrcs/RegistrationSmsTests.java#L163) | `Test` | — | — | `assertEquals` · `verify` · `assertTrue` |
| [T01051 RegistrationSmsTests.expiredCodesProofsAndWrongDestinationCannotRegister](../src/test/java/org/hlrcs/RegistrationSmsTests.java#L172) | `Test` | — | — | `verify` |
| [T01052 RegistrationSmsTests.emailRegistrationKeepsSmtpAndDoesNotSendSms](../src/test/java/org/hlrcs/RegistrationSmsTests.java#L182) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertNull` |

## [src/test/java/org/hlrcs/RentalContractLocalSigningTests.java](../src/test/java/org/hlrcs/RentalContractLocalSigningTests.java)

Có SpringBootTest · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01053 RentalContractLocalSigningTests.localLinkOpensAndSupportsOtpOnTheSameMachineWithoutSendingAnInvite](../src/test/java/org/hlrcs/RentalContractLocalSigningTests.java#L96) | `Test` | — | `when` | `assertEquals` · `verifyNoInteractions` · `assertTrue` · `assertNull` |
| [T01054 RentalContractLocalSigningTests.localEmailInvitationCanOnlyBeIssuedAndOpenedOnTheLocalFrontend](../src/test/java/org/hlrcs/RentalContractLocalSigningTests.java#L136) | `Test` | — | `org.mockito.ArgumentCaptor.forClass` | `assertEquals` · `verifyNoInteractions` · `verify` · `assertArrayEquals` · `assertTrue` · `assertFalse` |

## [src/test/java/org/hlrcs/RentalContractTests.java](../src/test/java/org/hlrcs/RentalContractTests.java)

Có SpringBootTest · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01055 RentalContractTests.readsLandlordQrOnlyFromTheApprovedApplicationOfTheRoomOwner](../src/test/java/org/hlrcs/RentalContractTests.java#L113) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01056 RentalContractTests.readsApprovedOnboardingDocumentsAndRequiresConsentForExternalScan](../src/test/java/org/hlrcs/RentalContractTests.java#L151) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T01057 RentalContractTests.signingApiAcceptsOnlyTheConfiguredPublicSigningOrigin](../src/test/java/org/hlrcs/RentalContractTests.java#L200) | `Test` | — | — | `assertEquals` |
| [T01058 RentalContractTests.depositReceiptCorsAllowsTheConfiguredViewingOrigin](../src/test/java/org/hlrcs/RentalContractTests.java#L219) | `Test` | — | — | `assertEquals` |
| [T01059 RentalContractTests.tenantScanRequiresRoomOwnershipConsentAndVlmConfiguration](../src/test/java/org/hlrcs/RentalContractTests.java#L245) | `Test` | — | — | `assertEquals` |
| [T01060 RentalContractTests.storesSeparateOccupantsAndRejectsDuplicateIdentityWithoutChangingRoom](../src/test/java/org/hlrcs/RentalContractTests.java#L277) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T01061 RentalContractTests.billingReadsTheLinkedContractScheduleAndRetainsAnExplicitOverride](../src/test/java/org/hlrcs/RentalContractTests.java#L308) | `ParameterizedTest` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01062 RentalContractTests.issuesRentOnItsCycleAndRetainsPartialPaymentsAfterReturn](../src/test/java/org/hlrcs/RentalContractTests.java#L367) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01063 RentalContractTests.addsOnlyFinalReadingsAndRequiresRefreshingChangedUtilityDraft](../src/test/java/org/hlrcs/RentalContractTests.java#L441) | `Test` | — | — | `assertEquals` |
| [T01064 RentalContractTests.previewsLatestMeterReadingsInFutureWithoutWritingThem](../src/test/java/org/hlrcs/RentalContractTests.java#L493) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T01065 RentalContractTests.carriesMeterReadingsAcrossMonthsAndHandoverAndProtectsSavedHistory](../src/test/java/org/hlrcs/RentalContractTests.java#L529) | `Test` | — | — | `assertEquals` |
| [T01066 RentalContractTests.rejectsInvalidBatchWithoutSavingAnyRowsAndRecordsFixedWaterFee](../src/test/java/org/hlrcs/RentalContractTests.java#L593) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01067 RentalContractTests.managesOccupantsAndRetainsSeparateTenancyHistory](../src/test/java/org/hlrcs/RentalContractTests.java#L639) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNotEquals` |
| [T01068 RentalContractTests.readsLegacyContractAndImportsItOnFirstTenancyChange](../src/test/java/org/hlrcs/RentalContractTests.java#L700) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T01069 RentalContractTests.invitesByEmailAfterOwnerSignsAndVerifiesBothSignaturesBySmsOtp](../src/test/java/org/hlrcs/RentalContractTests.java#L738) | `Test` | — | `when` · `org.mockito.ArgumentCaptor.forClass` | `assertEquals` · `assertTrue` · `verify` · `assertNotEquals` · `assertNull` · `assertArrayEquals` · `assertFalse` |
| [T01070 RentalContractTests.savesSeparateContractsWithStatusAndKeepsHistoryAfterVacancy](../src/test/java/org/hlrcs/RentalContractTests.java#L848) | `Test` | — | — | `assertEquals` · `assertNotNull` · `assertNull` |
| [T01071 RentalContractTests.olderContractsCanSendToAnEnteredEmailAndKeepLinksAfterSmtpFailure](../src/test/java/org/hlrcs/RentalContractTests.java#L878) | `Test` | — | — | `assertEquals` · `assertArrayEquals` · `assertTrue` · `assertNotNull` · `assertNull` |
| [T01072 RentalContractTests.invalidMissingDuplicateOrMismatchedContractRollsBackEveryRoom](../src/test/java/org/hlrcs/RentalContractTests.java#L923) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01073 RentalContractTests.privacyUsesAuthenticatedOwnerAndContractCanBeAddedToExistingOccupiedRoom](../src/test/java/org/hlrcs/RentalContractTests.java#L932) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T01074 RentalContractTests.houseRentalTemplateCanBeSelectedAndSavedWithItsOwnFields](../src/test/java/org/hlrcs/RentalContractTests.java#L954) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01075 RentalContractTests.lateConflictRollsBackContractAlreadyFlushedForEarlierRoom](../src/test/java/org/hlrcs/RentalContractTests.java#L987) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01076 RentalContractTests.scanEndpointVerifiesOwnershipWithoutLazyInitializationError](../src/test/java/org/hlrcs/RentalContractTests.java#L998) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T01077 RentalContractTests.savedScannedTranscriptPreservesExactCharactersAfterSaveAndReload](../src/test/java/org/hlrcs/RentalContractTests.java#L1029) | `Test` | — | — | `assertEquals` |
| [T01078 RentalContractTests.savesOfficialVietnameseTemplateFieldsAndReturnsStandardTemplates](../src/test/java/org/hlrcs/RentalContractTests.java#L1051) | `Test` | — | — | `assertEquals` · `assertTrue` |

## [src/test/java/org/hlrcs/RoomBillingTests.java](../src/test/java/org/hlrcs/RoomBillingTests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01079 RoomBillingTests.fullBillingLifecycleIdempotentPaymentsAndMidMonthTenantChangeoverIsolation](../src/test/java/org/hlrcs/RoomBillingTests.java#L78) | `Test` | — | — | `assertEquals` · `assertTrue` |

## [src/test/java/org/hlrcs/RoomSheetSyncTests.java](../src/test/java/org/hlrcs/RoomSheetSyncTests.java)

Có SpringBootTest · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01080 RoomSheetSyncTests.inferredRosterAggregatesOccupantsAndPreventsTheAppWriteFromBecomingAnImport](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L111) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` · `assertNull` |
| [T01081 RoomSheetSyncTests.explicitStatusEchoAndSignedWebhookAreIdempotentAndOwnerScoped](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L159) | `Test` | `mvc.perform` · `service.poll` | `when` | `assertTrue` · `assertEquals` · `assertFalse` · `assertNotNull` |
| [T01082 RoomSheetSyncTests.numberedDriveCallbacksRejectDuplicatesOlderMessagesAndWrongSecrets](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L208) | `Test` | — | — | `assertEquals` |
| [T01083 RoomSheetSyncTests.uncertainBlankNamesAndSimultaneousEditsNeverOverwriteTheRoster](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L221) | `Test` | `mvc.perform` | — | `assertEquals` · `assertTrue` |
| [T01084 RoomSheetSyncTests.createsOnePrivateManagementContractAndUsesMetersInTheBillingWorkflow](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L267) | `Test` | `mvc.perform` | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T01085 RoomSheetSyncTests.importsIncompleteIdentityAndFillsItOnceForTheSameTenant](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L364) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01086 RoomSheetSyncTests.importsSeparatePeriodsAndRequiresFreshOwnerConfirmationForUnusedOverlappingSheetHistory](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L414) | `Test` | `mvc.perform` | — | `assertEquals` · `assertTrue` |
| [T01087 RoomSheetSyncTests.exportsMappedContractFieldsOnWebOccupancyAndDoesNotImportItsOwnWrites](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L481) | `Test` | — | — | `assertEquals` · `assertNull` · `assertTrue` |
| [T01088 RoomSheetSyncTests.exportsStatusWhilePreservingConflictingResidentDataAndFormulas](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L533) | `Test` | — | `when` | `assertEquals` · `assertTrue` |
| [T01089 RoomSheetSyncTests.retriesUnexportedContractWhenTheHostClearsAnOldTenantRow](../src/test/java/org/hlrcs/RoomSheetSyncTests.java#L578) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/SeparatedInvoicesE2ETests.java](../src/test/java/org/hlrcs/SeparatedInvoicesE2ETests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01090 SeparatedInvoicesE2ETests.rentCyclesIndependentServicesAndUtilityIndependenceE2E](../src/test/java/org/hlrcs/SeparatedInvoicesE2ETests.java#L330) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01091 SeparatedInvoicesE2ETests.twoInvoicesSamePeriodTwoEmailsPaymentsConcurrencyAndLegacyPreservationE2E](../src/test/java/org/hlrcs/SeparatedInvoicesE2ETests.java#L522) | `Test` | — | — | `assertEquals` · `assertNotEquals` · `verify` · `assertTrue` · `assertFalse` · `assertNotNull` |

## [src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java](../src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java)

JUnit · xem lớp cha và extension · M12

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01092 ServiceComplaintCompatibilityTests.legacyReportsRetainResolutionAndOutstandingRequests](../src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java#L15) | `Test` | — | — | `assertEquals` · `assertNull` · `assertFalse` |
| [T01093 ServiceComplaintCompatibilityTests.responseIsIndependentOfPendingStatusAndNeverActionableAfterResolution](../src/test/java/org/hlrcs/ServiceComplaintCompatibilityTests.java#L25) | `Test` | — | — | `assertTrue` · `assertFalse` · `assertEquals` |

## [src/test/java/org/hlrcs/ServiceRegistrationTests.java](../src/test/java/org/hlrcs/ServiceRegistrationTests.java)

Có SpringBootTest · M12

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01094 ServiceRegistrationTests.approvedAndRejectedServiceNoticesUseTheExistingInboxAndExactApplicationLink](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L50) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01095 ServiceRegistrationTests.supplementRoundsAndFinalReviewNotifyApplicantInRealtimeWithoutLeakingToOthers](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L74) | `Test` | `mvc.perform` | `org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get` | `assertEquals` · `assertTrue` |
| [T01096 ServiceRegistrationTests.concurrentReviewsCreateOnlyOneNoticeAndFailedActionsCreateNone](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L100) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01097 ServiceRegistrationTests.formerAiAccountCannotReviewApplications](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L113) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T01098 ServiceRegistrationTests.requiresBothActualImageSidesAndRollsBackInvalidUploads](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L305) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01099 ServiceRegistrationTests.legacyMissingIdentityCannotApproveEvenCapabilityOnlyButCanRequestSupplementOrReject](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L320) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01100 ServiceRegistrationTests.identityFilesArePrivateAndStaffCanReadBothSides](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L337) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01101 ServiceRegistrationTests.newRegistrationRequiresAtLeastOneImage](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L368) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01102 ServiceRegistrationTests.pendingApplicationsCanBeCancelledOnlyByOwnerWithFreshRevision](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L384) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01103 ServiceRegistrationTests.cancellationAndReviewCannotBothSucceed](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L423) | `Test` | — | — | `assertEquals` |
| [T01104 ServiceRegistrationTests.galleriesArePrivateAtomicAndPublishedOnlyAfterApproval](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L438) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01105 ServiceRegistrationTests.changesSerializeRetainSupplementFlowAndCannotReactivateRevokedCapability](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L486) | `Test` | — | — | `assertEquals` |
| [T01106 ServiceRegistrationTests.providerCanPublishMultipleServicesAndChangesRequireApprovalIncludingDeletionAndImages](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L511) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01107 ServiceRegistrationTests.supplementRoundTripKeepsIdentityPrivateFilesAndRequiresFreshReview](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L595) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01108 ServiceRegistrationTests.supplementGuardsOwnershipFilesRollbackAndConcurrentResubmissions](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L626) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01109 ServiceRegistrationTests.supplementAndFinalReviewRaceCannotBothSucceed](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L657) | `Test` | — | — | `assertEquals` |
| [T01110 ServiceRegistrationTests.everyStaffAndAdminCanReadAndReviewWithoutAssignment](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L670) | `Test` | — | — | `assertEquals` · `assertFalse` · `assertTrue` |
| [T01111 ServiceRegistrationTests.capabilityAndListingDecisionsAreIndependentAndRejectionsDoNotPublish](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L705) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01112 ServiceRegistrationTests.reviewRejectsUnauthorizedInvalidAndSelfReviewButAdminInheritsStaffReview](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L725) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01113 ServiceRegistrationTests.concurrentReviewsDoNotDuplicateCapabilityListingOrAudit](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L745) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01114 ServiceRegistrationTests.serviceOwnerCapabilityDoesNotReplaceAnyAccountRoleAndOwnerSeesPublicationResult](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L764) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01115 ServiceRegistrationTests.publicCatalogueFiltersDatabaseCategoriesAndOmitsEveryIneligibleState](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L793) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T01116 ServiceRegistrationTests.submissionPersistsFullProfileAndPrivateDocumentsWithoutGrantingCapability](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L829) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertNotNull` · `assertFalse` |
| [T01117 ServiceRegistrationTests.submissionRequiresIdentityButAllowsNoGeneralDocuments](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L855) | `Test` | — | — | `assertEquals` |
| [T01118 ServiceRegistrationTests.invalidSubmissionsRollbackTheWholeProfile](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L871) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01119 ServiceRegistrationTests.existingCapabilityAllowsMoreServicesWhileSupplementBlocksUnapprovedApplicant](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L885) | `Test` | — | — | `assertEquals` |
| [T01120 ServiceRegistrationTests.concurrentRequestsCreateOnlyOnePendingProfile](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L902) | `Test` | — | — | `assertEquals` |
| [T01121 ServiceRegistrationTests.ratingsSupportZeroStarsFilteringOnePerUserAndOwnerReply](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L955) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01122 ServiceRegistrationTests.concurrentRatingsPersistOnlyOnceAndImagesAreValidated](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L991) | `Test` | — | — | `assertEquals` |
| [T01123 ServiceRegistrationTests.complaintEvidenceIsPrivateAndExplanationReturnsToStaffWithHistory](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1004) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01124 ServiceRegistrationTests.removalBlocksAllPublicAccessAndApprovedUpdatesCannotRepublish](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1052) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01125 ServiceRegistrationTests.staffCannotModerateOwnServiceOrOwnReportAndConcurrentDecisionsAreSafe](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1078) | `Test` | — | — | `assertEquals` |
| [T01126 ServiceRegistrationTests.customerRequestsFollowApprovedListingAndOwnerResponse](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1103) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T01127 ServiceRegistrationTests.requestsValidateFutureTimeAndCannotAcceptDisabledListing](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1140) | `Test` | — | — | `assertEquals` |
| [T01128 ServiceRegistrationTests.requestResponsesSerializeAndRevokedCapabilityCannotAccept](../src/test/java/org/hlrcs/ServiceRegistrationTests.java#L1162) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/SharedVerificationQueueTests.java](../src/test/java/org/hlrcs/SharedVerificationQueueTests.java)

Có SpringBootTest · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01129 SharedVerificationQueueTests.unassignedApplicationIsVisibleAndReviewableByBothStaffWithoutCreatingAssignment](../src/test/java/org/hlrcs/SharedVerificationQueueTests.java#L112) | `Test` | — | — | `assertTrue` · `assertEquals` · `assertNull` |
| [T01130 SharedVerificationQueueTests.allThreeDecisionsWorkWithoutAssignmentAndRecordActualReviewer](../src/test/java/org/hlrcs/SharedVerificationQueueTests.java#L128) | `Test` | — | — | `assertEquals` · `assertNull` |
| [T01131 SharedVerificationQueueTests.oldAssignmentsDoNotHideApplicationsFromSharedQueue](../src/test/java/org/hlrcs/SharedVerificationQueueTests.java#L140) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T01132 SharedVerificationQueueTests.ownApplicationsAndRelatedPropertyRemainBlockedAndOtherRolesCannotReview](../src/test/java/org/hlrcs/SharedVerificationQueueTests.java#L146) | `Test` | — | — | `assertFalse` · `assertEquals` |
| [T01133 SharedVerificationQueueTests.simultaneousFinalDecisionsProduceOneResultAndOneAudit](../src/test/java/org/hlrcs/SharedVerificationQueueTests.java#L160) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/TenantBillingRedesignE2ETests.java](../src/test/java/org/hlrcs/TenantBillingRedesignE2ETests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01134 TenantBillingRedesignE2ETests.tenantSummaryBalancesSeparatedTypesAndExcludesCancelledAndOtherTenants](../src/test/java/org/hlrcs/TenantBillingRedesignE2ETests.java#L227) | `Test` | — | — | `assertEquals` · `assertThrows` · `assertNull` · `assertNotNull` · `assertFalse` |
| [T01135 TenantBillingRedesignE2ETests.partialPaymentUpdatesDynamicQrDuplicatePendingBlockedAndFullPaymentMarksMultiMonthPrepaid](../src/test/java/org/hlrcs/TenantBillingRedesignE2ETests.java#L297) | `Test` | — | — | `assertEquals` · `assertThrows` · `assertTrue` · `assertFalse` · `assertNotNull` |

## [src/test/java/org/hlrcs/UnifiedPropertyPaymentAccountTests.java](../src/test/java/org/hlrcs/UnifiedPropertyPaymentAccountTests.java)

Có SpringBootTest · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01136 UnifiedPropertyPaymentAccountTests.unifiedPropertyPaymentAccountMultiAccountReconciliationSnapshotImmutabilityAndIsolation](../src/test/java/org/hlrcs/UnifiedPropertyPaymentAccountTests.java#L253) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertFalse` · `assertNotNull` |

## [src/test/java/org/hlrcs/UtilityModuleSeparationTests.java](../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java)

Có SpringBootTest · M01

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01137 UtilityModuleSeparationTests.electricityUsesContractRateAndHandoverForEachRoomWithoutPropertySettings](../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L87) | `Test` | — | — | `assertEquals` · `assertTrue` · `checkout.statusCode` · `checkout.body` |
| [T01138 UtilityModuleSeparationTests.waterUsesEachContractWithoutPropertySettingsAndKeepsFinalizedAmounts](../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L173) | `Test` | — | — | `assertEquals` · `assertTrue` |
| [T01139 UtilityModuleSeparationTests.fullSeparatedElectricityWaterConfigAndIndependentBillingLifecycle](../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L255) | `Test` | — | — | `assertEquals` · `assertFalse` · `failNoBase.statusCode` · `assertTrue` |
| [T01140 UtilityModuleSeparationTests.independentElectricityAndWaterSettingsPlusMinimumWaterCubicMeters](../src/test/java/org/hlrcs/UtilityModuleSeparationTests.java#L421) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/ViewingFlowTests.java](../src/test/java/org/hlrcs/ViewingFlowTests.java)

Có SpringBootTest · M11

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01141 ViewingFlowTests.streamsCommittedChangesOnlyToTheRequesterAndPropertyOwner](../src/test/java/org/hlrcs/ViewingFlowTests.java#L84) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T01142 ViewingFlowTests.memberSearchSortAndSummaryStayScopedToTheRequesterAcrossFilters](../src/test/java/org/hlrcs/ViewingFlowTests.java#L101) | `Test` | — | — | — |
| [T01143 ViewingFlowTests.viewingAndNotificationsPersistAcrossBothRolesAndDoNotReserveRooms](../src/test/java/org/hlrcs/ViewingFlowTests.java#L128) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T01144 ViewingFlowTests.rejectsInvalidTimesAndListingsAndSupportsHostsAsRequesters](../src/test/java/org/hlrcs/ViewingFlowTests.java#L181) | `Test` | — | — | — |
| [T01145 ViewingFlowTests.concurrentRetriesAndConflictingDecisionsCreateExactlyOneEventEach](../src/test/java/org/hlrcs/ViewingFlowTests.java#L208) | `Test` | — | — | `assertEquals` · `assertArrayEquals` |
| [T01146 ViewingFlowTests.limitsDatesUpdatesOnlyOwnPendingRequestAndChecksCurrentVacancy](../src/test/java/org/hlrcs/ViewingFlowTests.java#L225) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T01147 ViewingFlowTests.onlyRequesterCancelsPendingAndNotifiesThePropertyOwnerOnce](../src/test/java/org/hlrcs/ViewingFlowTests.java#L268) | `Test` | — | — | — |
| [T01148 ViewingFlowTests.cancellationAndHostDecisionShareOneFinalTransition](../src/test/java/org/hlrcs/ViewingFlowTests.java#L288) | `Test` | — | — | `assertArrayEquals` · `assertEquals` |
| [T01149 ViewingFlowTests.enforcesLeadTimeAndCancelsOnlyPendingRequestsAtTheDeadline](../src/test/java/org/hlrcs/ViewingFlowTests.java#L313) | `Test` | — | — | `assertEquals` |
| [T01150 ViewingFlowTests.approvesSelectedViewingsAtomicallyWithinHostWindow](../src/test/java/org/hlrcs/ViewingFlowTests.java#L342) | `Test` | `mvc.perform` | — | `assertEquals` |
| [T01151 ViewingFlowTests.hostAvailabilityApprovesInsideOffersOutsideAndRenterAcceptsExactlyOnce](../src/test/java/org/hlrcs/ViewingFlowTests.java#L380) | `Test` | — | — | `assertEquals` · `result.andExpect` |
| [T01152 ViewingFlowTests.proposalVersionsPreventOldAcceptanceAndRepeatedNotificationsAreRetained](../src/test/java/org/hlrcs/ViewingFlowTests.java#L403) | `Test` | — | — | — |
| [T01153 ViewingFlowTests.offerChecksStaleSnapshotOwnershipAvailabilityAndActualRoomStateAtomically](../src/test/java/org/hlrcs/ViewingFlowTests.java#L419) | `Test` | — | — | `assertEquals` |
| [T01154 ViewingFlowTests.proposalDeadlineOverridesOriginalExpiryAndUpdateInvalidatesOffer](../src/test/java/org/hlrcs/ViewingFlowTests.java#L437) | `Test` | — | — | `assertEquals` |
| [T01155 ViewingFlowTests.newRequestsEnqueueOneSmsToHostWithBothLinksAndFailureNeverCancelsBooking](../src/test/java/org/hlrcs/ViewingFlowTests.java#L453) | `Test` | — | `org.mockito.Mockito.mock` · `org.mockito.Mockito.when` · `org.mockito.ArgumentMatchers.anyString` · `org.mockito.Mockito.verify` · `org.mockito.ArgumentMatchers.eq` · `org.mockito.ArgumentMatchers.argThat` · `org.mockito.Mockito.times` | `assertEquals` |
| [T01156 ViewingFlowTests.reminderSkipsMissingConfigurationPhoneAndAlreadyProcessedRequests](../src/test/java/org/hlrcs/ViewingFlowTests.java#L475) | `Test` | — | `org.mockito.Mockito.mock` · `org.mockito.Mockito.verifyNoInteractions` | `assertEquals` |

## [src/test/java/org/hlrcs/configuration/PostStatusSchemaMigrationTests.java](../src/test/java/org/hlrcs/configuration/PostStatusSchemaMigrationTests.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01157 PostStatusSchemaMigrationTests.expandsLegacyMysqlEnumAndUndersizedColumns](../src/test/java/org/hlrcs/configuration/PostStatusSchemaMigrationTests.java#L46) | `Test` | — | — | — |
| [T01158 PostStatusSchemaMigrationTests.compliantSchemaIsUnchangedOnEveryStartup](../src/test/java/org/hlrcs/configuration/PostStatusSchemaMigrationTests.java#L54) | `Test` | — | — | — |
| [T01159 PostStatusSchemaMigrationTests.skipsH2AndMissingTable](../src/test/java/org/hlrcs/configuration/PostStatusSchemaMigrationTests.java#L61) | `Test` | — | — | — |

## [src/test/java/org/hlrcs/document/DocumentIntelligenceApiTests.java](../src/test/java/org/hlrcs/document/DocumentIntelligenceApiTests.java)

Có SpringBootTest · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01160 DocumentIntelligenceApiTests.identityCardScanDecodesRotatedQrVerifiesFieldsAndEnforcesOwnerIsolation](../src/test/java/org/hlrcs/document/DocumentIntelligenceApiTests.java#L140) | `Test` | — | — | `assertThat` |
| [T01161 DocumentIntelligenceApiTests.contractCardUsesVisionOnlyForMissingQrDataWithConsent](../src/test/java/org/hlrcs/document/DocumentIntelligenceApiTests.java#L188) | `Test` | — | `when` | `assertThat` · `verify` |
| [T01162 DocumentIntelligenceApiTests.contractExtractDocxTemplatePreviewGenerateVersionAndDownloadWorkEndToEnd](../src/test/java/org/hlrcs/document/DocumentIntelligenceApiTests.java#L221) | `Test` | — | — | `assertThat` |

## [src/test/java/org/hlrcs/document/DocumentIntelligenceBenchmarkTest.java](../src/test/java/org/hlrcs/document/DocumentIntelligenceBenchmarkTest.java)

JUnit · xem lớp cha và extension · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01163 DocumentIntelligenceBenchmarkTest.runRealBenchmarkAndPrintMeasuredReport](../src/test/java/org/hlrcs/document/DocumentIntelligenceBenchmarkTest.java#L55) | `Test` | — | `Mockito.mock` · `when` · `mockRepo.findByRoomIdOrderByCreatedAtDesc` | `expectedMap.entrySet` · `assertThat` |

## [src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java](../src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java)

JUnit · xem lớp cha và extension · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01164 DocumentIntelligenceUnitTests.multiPassZxingDecodesUprightRotatedTopRightAndLowContrastCccdQr](../src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java#L109) | `Test` | — | — | `assertThat` |
| [T01165 DocumentIntelligenceUnitTests.qualityCheckerDistinguishesSharpBlurryDarkAndGlaredImages](../src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java#L128) | `Test` | — | — | `checker.evaluate` · `assertThat` |
| [T01166 DocumentIntelligenceUnitTests.docxContractReaderExtractsParagraphsAndTablesInOrder](../src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java#L170) | `Test` | — | — | `assertThat` |
| [T01167 DocumentIntelligenceUnitTests.templateEngineHandlesSplitRunsTablesAndMissingPlaceholdersAndExportsPdf](../src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java#L193) | `Test` | — | — | `assertThat` |
| [T01168 DocumentIntelligenceUnitTests.reconciliationDetectsMatchedConflictSingleSourceAndMissing](../src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java#L228) | `Test` | — | — | `assertThat` |
| [T01169 DocumentIntelligenceUnitTests.schemaValidatorBusinessValidatorAndPiiMaskerEnforceStrictRules](../src/test/java/org/hlrcs/document/DocumentIntelligenceUnitTests.java#L258) | `Test` | — | `Mockito.mock` · `when` · `mockRepo.findByRoomIdOrderByCreatedAtDesc` | `assertThat` |

## [src/test/java/org/hlrcs/payment/provider/PayOsClientTests.java](../src/test/java/org/hlrcs/payment/provider/PayOsClientTests.java)

JUnit · xem lớp cha và extension · M02

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01170 PayOsClientTests.readsInlineVietQrFromCreationResponseAndToleratesMissingDetails](../src/test/java/org/hlrcs/payment/provider/PayOsClientTests.java#L26) | `Test` | — | — | `assertEquals` · `assertNull` |
| [T01171 PayOsClientTests.verifiesHmacOverSortedWebhookDataAndRejectsChangedAmounts](../src/test/java/org/hlrcs/payment/provider/PayOsClientTests.java#L43) | `Test` | `client.verifyWebhook` | — | `assertEquals` · `assertThrows` |

## [src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java](../src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java)

Có SpringBootTest · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01172 AutomaticPropertyVerificationTests.approvesVerifiedSubmissionOnceWithoutActingAsStaff](../src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java#L70) | `Test` | — | `when` | `assertTimeoutPreemptively` · `assertEquals` · `assertNull` · `assertNotNull` · `assertTrue` · `verify` |
| [T01173 AutomaticPropertyVerificationTests.requiresOfficialEvidenceAndLeavesUnverifiedOrMismatchedCasesPending](../src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java#L98) | `Test` | — | `when` | `verifyNoInteractions` · `assertPending` |
| [T01174 AutomaticPropertyVerificationTests.discardsEvidenceWhenAnAttachmentChangesWhileSearching](../src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java#L120) | `Test` | — | `when` | `assertPending` |
| [T01175 AutomaticPropertyVerificationTests.mergedOnboardingDoesNotAutomaticallyGrantTheHostRole](../src/test/java/org/hlrcs/service/AutomaticPropertyVerificationTests.java#L137) | `Test` | — | — | `assertPending` · `assertEquals` · `verify` |

## [src/test/java/org/hlrcs/service/AvailabilityFreshnessTests.java](../src/test/java/org/hlrcs/service/AvailabilityFreshnessTests.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01176 AvailabilityFreshnessTests.individualRoomMappingIncludesExpiredAndMissingConfirmationStates](../src/test/java/org/hlrcs/service/AvailabilityFreshnessTests.java#L17) | `Test` | — | `org.mockito.Mockito.mock` | `assertEquals` · `assertTrue` · `assertFalse` |
| [T01177 AvailabilityFreshnessTests.handlesThirtyDayBoundaryAndFutureData](../src/test/java/org/hlrcs/service/AvailabilityFreshnessTests.java#L29) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/service/CommunityAutoModerationUnitTest.java](../src/test/java/org/hlrcs/service/CommunityAutoModerationUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01178 CommunityAutoModerationUnitTest.autoCases](../src/test/java/org/hlrcs/service/CommunityAutoModerationUnitTest.java#L44) | `TestFactory` | — | `when` | `assertEquals` · `verify` · `assertNotNull` · `assertTrue` · `assertNull` |

## [src/test/java/org/hlrcs/service/CommunityBoundaryUnitTest.java](../src/test/java/org/hlrcs/service/CommunityBoundaryUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01179 CommunityBoundaryUnitTest.boundaryCases](../src/test/java/org/hlrcs/service/CommunityBoundaryUnitTest.java#L36) | `TestFactory` | `service.replace` | `when` · `mock` · `mockStatic` · `io.when` · `mp4.when` · `fg.when` | `verifyNoInteractions` · `assertThrows` · `verify` |

## [src/test/java/org/hlrcs/service/CommunityCommentReportAiPolicyTest.java](../src/test/java/org/hlrcs/service/CommunityCommentReportAiPolicyTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01180 CommunityCommentReportAiPolicyTest.visibleThreatCanOnlyRecommendAndMustBelongToTarget](../src/test/java/org/hlrcs/service/CommunityCommentReportAiPolicyTest.java#L29) | `Test` | — | — | `assertEquals` · `check` |
| [T01181 CommunityCommentReportAiPolicyTest.oldSnapshotCannotBeUsedToRemoveEditedCurrentComment](../src/test/java/org/hlrcs/service/CommunityCommentReportAiPolicyTest.java#L35) | `Test` | — | — | `assertEquals` · `check` |
| [T01182 CommunityCommentReportAiPolicyTest.fraudSpamAndMisleadingClaimsCannotBeDismissedFromSilence](../src/test/java/org/hlrcs/service/CommunityCommentReportAiPolicyTest.java#L39) | `Test` | — | — | `assertEquals` · `check` |
| [T01183 CommunityCommentReportAiPolicyTest.unsupportedRuleOrMissingQuoteNeverSuggestsRemoval](../src/test/java/org/hlrcs/service/CommunityCommentReportAiPolicyTest.java#L44) | `Test` | — | — | `assertEquals` · `check` · `assertThrows` |

## [src/test/java/org/hlrcs/service/CommunityCommentServiceUnitTest.java](../src/test/java/org/hlrcs/service/CommunityCommentServiceUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01184 CommunityCommentServiceUnitTest.commentCases](../src/test/java/org/hlrcs/service/CommunityCommentServiceUnitTest.java#L44) | `TestFactory` | — | `when` · `mock` | `assertTrue` · `verify` · `assertEquals` · `assertNull` |

## [src/test/java/org/hlrcs/service/CommunityControllerUnitTest.java](../src/test/java/org/hlrcs/service/CommunityControllerUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01185 CommunityControllerUnitTest.controllerCases](../src/test/java/org/hlrcs/service/CommunityControllerUnitTest.java#L33) | `TestFactory` | — | `mock` · `when` | `assertSame` · `verify` · `assertEquals` · `assertTrue` · `assertArrayEquals` · `assertNull` · `assertFalse` |

## [src/test/java/org/hlrcs/service/CommunityCreatePostFormValidationTest.java](../src/test/java/org/hlrcs/service/CommunityCreatePostFormValidationTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01186 CommunityCreatePostFormValidationTest.formData](../src/test/java/org/hlrcs/service/CommunityCreatePostFormValidationTest.java#L33) | `TestFactory` | — | `when` | `assertEquals` · `assertSame` · `assertThrows` · `verifyNoInteractions` |

## [src/test/java/org/hlrcs/service/CommunityCurrentMethodsUnitTest.java](../src/test/java/org/hlrcs/service/CommunityCurrentMethodsUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01187 CommunityCurrentMethodsUnitTest.currentCases](../src/test/java/org/hlrcs/service/CommunityCurrentMethodsUnitTest.java#L31) | `TestFactory` | `service.start` · `service.stop` | `mock` · `when` · `mockStatic` · `digest.when` · `spy` · `org.mockito.ArgumentCaptor.forClass` | `assertThrows` · `verify` · `assertDoesNotThrow` · `assertEquals` |

## [src/test/java/org/hlrcs/service/CommunityFeedServiceUnitTest.java](../src/test/java/org/hlrcs/service/CommunityFeedServiceUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01188 CommunityFeedServiceUnitTest.feedCases](../src/test/java/org/hlrcs/service/CommunityFeedServiceUnitTest.java#L54) | `TestFactory` | — | `when` | `assertEquals` · `verifyNoInteractions` · `assertFalse` · `assertNull` · `assertNotNull` · `verify` |

## [src/test/java/org/hlrcs/service/CommunityFormattingUnitTest.java](../src/test/java/org/hlrcs/service/CommunityFormattingUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01189 CommunityFormattingUnitTest.formattingCases](../src/test/java/org/hlrcs/service/CommunityFormattingUnitTest.java#L45) | `TestFactory` | — | — | `assertEquals` · `assertNull` · `assertThrows` |

## [src/test/java/org/hlrcs/service/CommunityMediaUnitTest.java](../src/test/java/org/hlrcs/service/CommunityMediaUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01190 CommunityMediaUnitTest.mediaCases](../src/test/java/org/hlrcs/service/CommunityMediaUnitTest.java#L70) | `TestFactory` | — | `spy` · `when` · `mock` | `assertTrue` · `assertFalse` · `assertEquals` · `assertThrows` · `assertNotNull` · `verify` · `assertArrayEquals` · `assertDoesNotThrow` |

## [src/test/java/org/hlrcs/service/CommunityPolicyUnitTest.java](../src/test/java/org/hlrcs/service/CommunityPolicyUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01191 CommunityPolicyUnitTest.policyCases](../src/test/java/org/hlrcs/service/CommunityPolicyUnitTest.java#L29) | `TestFactory` | — | `org.mockito.Mockito.mock` · `org.mockito.Mockito.when` | `assertFalse` · `assertNotNull` · `assertEquals` · `assertThrows` · `assertDoesNotThrow` · `assertSame` · `assertTrue` |

## [src/test/java/org/hlrcs/service/CommunityPostFormFieldTest.java](../src/test/java/org/hlrcs/service/CommunityPostFormFieldTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01192 CommunityPostFormFieldTest.fields](../src/test/java/org/hlrcs/service/CommunityPostFormFieldTest.java#L39) | `TestFactory` | `service.submit` | `mock` | `assertEquals` · `assertFalse` · `assertTrue` · `verifyNoInteractions` · `assertThrows` · `verify` |

## [src/test/java/org/hlrcs/service/CommunityReportServiceUnitTest.java](../src/test/java/org/hlrcs/service/CommunityReportServiceUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01193 CommunityReportServiceUnitTest.reportCases](../src/test/java/org/hlrcs/service/CommunityReportServiceUnitTest.java#L48) | `TestFactory` | — | `when` · `mock` | `assertEquals` · `verify` · `assertSame` · `verifyNoInteractions` · `assertNotNull` |

## [src/test/java/org/hlrcs/service/CommunityScannerUnitTest.java](../src/test/java/org/hlrcs/service/CommunityScannerUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01194 CommunityScannerUnitTest.scannerCases](../src/test/java/org/hlrcs/service/CommunityScannerUnitTest.java#L120) | `TestFactory` | — | — | `assertEquals` · `assertThrows` · `assertNull` · `assertTrue` · `assertFalse` |

## [src/test/java/org/hlrcs/service/CommunityServiceMatrixTest.java](../src/test/java/org/hlrcs/service/CommunityServiceMatrixTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01195 CommunityServiceMatrixTest.services](../src/test/java/org/hlrcs/service/CommunityServiceMatrixTest.java#L20) | `TestFactory` | — | — | — |

## [src/test/java/org/hlrcs/service/CommunityServiceUnitTest.java](../src/test/java/org/hlrcs/service/CommunityServiceUnitTest.java)

JUnit · xem lớp cha và extension · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01196 CommunityServiceUnitTest.communityCases](../src/test/java/org/hlrcs/service/CommunityServiceUnitTest.java#L52) | `TestFactory` | — | `mock` · `when` | `assertEquals` · `assertNotNull` · `assertTrue` · `verifyNoInteractions` · `verify` · `assertNull` · `assertFalse` · `assertSame` |

## [src/test/java/org/hlrcs/service/GeminiAccommodationClientTests.java](../src/test/java/org/hlrcs/service/GeminiAccommodationClientTests.java)

JUnit · xem lớp cha và extension · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01197 GeminiAccommodationClientTests.aTemporaryProviderFailureUsesTheFallbackAndReadsTheCompleteAnswer](../src/test/java/org/hlrcs/service/GeminiAccommodationClientTests.java#L48) | `Test` | `client.generate` | `when` | `assertEquals` · `verify` |
| [T01198 GeminiAccommodationClientTests.aSecondTemporaryProviderFailureReturnsServiceUnavailable](../src/test/java/org/hlrcs/service/GeminiAccommodationClientTests.java#L67) | `Test` | `client.generate` | `when` | `assertThrows` · `assertEquals` · `verify` |
| [T01199 GeminiAccommodationClientTests.aPrimaryTimeoutTriesTheFallbackInTheSameRequestWithABoundedWait](../src/test/java/org/hlrcs/service/GeminiAccommodationClientTests.java#L80) | `Test` | `client.generate` | `when` | `assertEquals` · `verify` |
| [T01200 GeminiAccommodationClientTests.rateLimitsDoNotTriggerAnotherRequest](../src/test/java/org/hlrcs/service/GeminiAccommodationClientTests.java#L97) | `Test` | `client.generate` | `when` | `assertThrows` · `assertEquals` · `verify` |

## [src/test/java/org/hlrcs/service/GeminiAccommodationConfigurationTests.java](../src/test/java/org/hlrcs/service/GeminiAccommodationConfigurationTests.java)

JUnit · xem lớp cha và extension · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01201 GeminiAccommodationConfigurationTests.accommodationCanReuseThePropertyDescriptionKeyUnlessAnOverrideIsConfigured](../src/test/java/org/hlrcs/service/GeminiAccommodationConfigurationTests.java#L20) | `Test` | — | — | `assertEquals` |

## [src/test/java/org/hlrcs/service/GoogleBrowserSignInTests.java](../src/test/java/org/hlrcs/service/GoogleBrowserSignInTests.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01202 GoogleBrowserSignInTests.verifiesGoogleNonceAndRequiresBothProofAndCodeToRedeemExactlyOnce](../src/test/java/org/hlrcs/service/GoogleBrowserSignInTests.java#L27) | `Test` | `service.begin` · `service.options` · `service.complete` · `service.redeem` | `when` | `assertTrue` · `assertNotEquals` · `assertEquals` · `assertThrows` · `verify` |
| [T01203 GoogleBrowserSignInTests.rejectsUnregisteredOriginAndMissingHttpsBeforeTokenVerification](../src/test/java/org/hlrcs/service/GoogleBrowserSignInTests.java#L49) | `Test` | `service.begin` · `service.complete` | — | `assertEquals` · `assertThrows` · `verifyNoInteractions` |

## [src/test/java/org/hlrcs/service/HostIdentityImagesTests.java](../src/test/java/org/hlrcs/service/HostIdentityImagesTests.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01204 HostIdentityImagesTests.actualImageBytesMustMatchDeclaredTypeAndDecode](../src/test/java/org/hlrcs/service/HostIdentityImagesTests.java#L23) | `Test` | — | — | `assertEquals` · `assertThrows` |
| [T01205 HostIdentityImagesTests.maximumDecodedBytesAndEncodedInputAreEnforced](../src/test/java/org/hlrcs/service/HostIdentityImagesTests.java#L32) | `Test` | — | — | `assertThrows` · `assertNull` |

## [src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java](../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java)

JUnit · xem lớp cha và extension · M07

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01206 HostPlanDescriptionServiceTests.usesHhTechWithOnlyPlanFactsAndLimitsRepeatCalls](../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L47) | `Test` | `service.generate` | — | `assertEquals` · `assertThrows` · `verify` · `assertFalse` |
| [T01207 HostPlanDescriptionServiceTests.rejectsDescriptionsThatCannotBeSaved](../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L64) | `Test` | `service.generate` | — | `assertEquals` · `assertThrows` |
| [T01208 HostPlanDescriptionServiceTests.reportsMissingConfigurationWithoutSendingARequest](../src/test/java/org/hlrcs/service/HostPlanDescriptionServiceTests.java#L71) | `Test` | `service.generate` | `when` | `assertEquals` · `assertThrows` · `verify` |

## [src/test/java/org/hlrcs/service/HostPlanTransitionTests.java](../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java)

JUnit · xem lớp cha và extension · M07

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01209 HostPlanTransitionTests.existingHostKeepsExactlyTheThreePreviousFeatures](../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L61) | `Test` | `service.access` | — | `assertEquals` |
| [T01210 HostPlanTransitionTests.anOldAccountApprovedAfterTheCutoffStartsOnFree](../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L69) | `Test` | `service.access` | `when` | `assertEquals` |
| [T01211 HostPlanTransitionTests.effectiveSubscriptionReplacesTransitionRights](../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L80) | `Test` | `service.access` | `when` | `assertEquals` |
| [T01212 HostPlanTransitionTests.previousSubscriptionOrTransitionEndBringsHostBackToFree](../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L91) | `Test` | `service.access` · `service.configureLegacyAccess` | `when` | `assertEquals` |
| [T01213 HostPlanTransitionTests.adminCanRevokeTransitionAccessWithoutAnExistingSubscription](../src/test/java/org/hlrcs/service/HostPlanTransitionTests.java#L102) | `Test` | `service.revoke` | `when` | `assertEquals` |

## [src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java](../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java)

JUnit · xem lớp cha và extension · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01214 MessagingRealtimePrivacyTest.heartbeatKeepsConnectionsBeyondOneMinuteButStillClosesRevokedAndAgedConnections](../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java#L25) | `Test` | — | `mock` · `when` · `mockConstruction` | `verify` |
| [T01215 MessagingRealtimePrivacyTest.onlyMembersReceiveMessageInvalidationsAndRevokedSessionsClose](../src/test/java/org/hlrcs/service/MessagingRealtimePrivacyTest.java#L48) | `Test` | — | `mock` · `when` · `mockConstruction` | `verify` |

## [src/test/java/org/hlrcs/service/PropertyDescriptionTests.java](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java)

JUnit · xem lớp cha và extension · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01216 PropertyDescriptionTests.providerFailuresRemainSpecificAndDoNotExposeProviderPayload](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java#L20) | `Test` | `service.generate` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` | `assertThrows` · `assertFalse` · `assertTrue` · `assertEquals` · `verify` |
| [T01217 PropertyDescriptionTests.retriesTemporaryOutageAndCachesRecoveredSuggestion](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java#L36) | `Test` | `service.generate` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` · `org.mockito.ArgumentCaptor.forClass` | `assertEquals` · `verify` · `assertTrue` |
| [T01218 PropertyDescriptionTests.timeoutsAndTruncatedResponsesDoNotBecomeGenericProviderErrors](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java#L67) | `Test` | `service.generate` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` | `assertThrows` · `assertEquals` · `assertTrue` |
| [T01219 PropertyDescriptionTests.acceptsOnlyCompleteBoundedPlainTextAndExcludesThinking](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java#L87) | `Test` | — | — | `assertEquals` · `assertThrows` |
| [T01220 PropertyDescriptionTests.missingConfigurationFailsWithoutPretendingToGenerate](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java#L89) | `Test` | `service.generate` | `mock` · `when` | `assertThrows` · `assertTrue` · `verifyNoInteractions` |
| [T01221 PropertyDescriptionTests.acceptsCustomTypeButNotBlankOversizedOrControlCharacters](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java#L103) | `Test` | — | — | `assertTrue` · `assertFalse` |
| [T01222 PropertyDescriptionTests.reusesIdenticalSuggestionsPerAccountAndLimitsNewGeminiCalls](../src/test/java/org/hlrcs/service/PropertyDescriptionTests.java#L105) | `Test` | `service.generate` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` · `org.mockito.ArgumentCaptor.forClass` | `assertEquals` · `assertThrows` · `verify` |

## [src/test/java/org/hlrcs/service/PropertyIdentityReuseTests.java](../src/test/java/org/hlrcs/service/PropertyIdentityReuseTests.java)

JUnit · xem lớp cha và extension · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01223 PropertyIdentityReuseTests.copiesOnlyAuthenticatedOwnersApprovedIdentityAsPrivateRegistrationSnapshot](../src/test/java/org/hlrcs/service/PropertyIdentityReuseTests.java#L71) | `Test` | `service.eligibility` · `service.submit` | — | `assertEquals` · `verify` · `assertArrayEquals` · `assertNotSame` · `assertNull` |
| [T01224 PropertyIdentityReuseTests.unapprovedOrMissingIdentityStillRequiresAnUpload](../src/test/java/org/hlrcs/service/PropertyIdentityReuseTests.java#L84) | `Test` | `service.eligibility` · `service.submit` | `when` | `assertNull` · `assertThrows` · `verify` |
| [T01225 PropertyIdentityReuseTests.manuallyUploadedIdentityTakesPrecedence](../src/test/java/org/hlrcs/service/PropertyIdentityReuseTests.java#L92) | `Test` | `service.submit` | — | `verify` · `assertEquals` · `verifyNoInteractions` |
| [T01226 PropertyIdentityReuseTests.copiesTheBackSideAsWellWhenItWasSubmitted](../src/test/java/org/hlrcs/service/PropertyIdentityReuseTests.java#L100) | `Test` | `service.submit` | — | `verify` · `assertArrayEquals` · `assertNotSame` · `assertNull` |

## [src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java)

JUnit · xem lớp cha và extension · M09

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01227 PropertyLocationServiceTests.parsesOnlyExactCoordinatesAndRejectsArbitraryOutboundTargets](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L58) | `Test` | — | — | `assertArrayEquals` · `assertNull` · `assertThrows` |
| [T01228 PropertyLocationServiceTests.returnsProviderSuggestionsAndCachesUserTriggeredLookups](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L67) | `Test` | `service.lookup` · `service.nearby` | — | `assertEquals` · `assertTrue` |
| [T01229 PropertyLocationServiceTests.shortGoogleLinkCanReturnAnAddressWithoutInventingACoordinate](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L76) | `Test` | `service.lookupMobile` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` | `assertEquals` · `assertNull` · `verify` · `assertThrows` |
| [T01230 PropertyLocationServiceTests.providerFailureDoesNotLoseTheSelectedCoordinatesOrInventAddress](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L95) | `Test` | `service.lookup` · `service.nearby` | — | `assertEquals` · `assertNull` · `assertTrue` · `assertFalse` · `assertThrows` |
| [T01231 PropertyLocationServiceTests.photonUsesStreetAndAdministrativeFieldsInsteadOfInventingAHouseAddress](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L102) | `Test` | `service.lookup` | — | `assertEquals` · `assertFalse` |
| [T01232 PropertyLocationServiceTests.luxuryLivingGoogleLinkFillsHaBangFromCurrentPhotonAdministrativeName](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L116) | `Test` | `service.lookup` | — | `assertTrue` · `assertEquals` · `assertFalse` |
| [T01233 PropertyLocationServiceTests.administrativeAreaMatchingSupportsCurrentNamesWithoutGuessingAmbiguousAreas](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L136) | `Test` | — | — | `assertEquals` · `assertNull` |
| [T01234 PropertyLocationServiceTests.registrationAcceptsTheAreasSuggestedByCurrentMapData](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L146) | `Test` | — | — | `assertDoesNotThrow` |
| [T01235 PropertyLocationServiceTests.publicSearchAndReverseUsePhotonCacheAndFailSafely](../src/test/java/org/hlrcs/service/PropertyLocationServiceTests.java#L158) | `Test` | `service.searchPublic` · `service.reversePublic` | — | `assertTrue` · `assertEquals` · `assertThrows` · `assertNull` |

## [src/test/java/org/hlrcs/service/PropertyReverificationTests.java](../src/test/java/org/hlrcs/service/PropertyReverificationTests.java)

JUnit · xem lớp cha và extension · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01236 PropertyReverificationTests.detectsEveryCriticalFieldAndBothDocumentKinds](../src/test/java/org/hlrcs/service/PropertyReverificationTests.java#L32) | `Test` | — | — | `assertEquals` |
| [T01237 PropertyReverificationTests.descriptionAndEquivalentFormattingDoNotRequireReverification](../src/test/java/org/hlrcs/service/PropertyReverificationTests.java#L42) | `Test` | — | — | `assertTrue` · `assertFalse` |

## [src/test/java/org/hlrcs/service/PropertyVerificationPrecheckTests.java](../src/test/java/org/hlrcs/service/PropertyVerificationPrecheckTests.java)

JUnit · xem lớp cha và extension · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01238 PropertyVerificationPrecheckTests.extractsIdentifiersOnlyWhenOcrAndIdentityQrAgreeWithTheSubmittedFields](../src/test/java/org/hlrcs/service/PropertyVerificationPrecheckTests.java#L42) | `Test` | — | `when` | `assertEquals` |
| [T01239 PropertyVerificationPrecheckTests.skipsUncertainOrNonLocalOcr](../src/test/java/org/hlrcs/service/PropertyVerificationPrecheckTests.java#L55) | `Test` | — | `when` | `assertTrue` · `check.check` · `verify` |

## [src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java](../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java)

Có SpringBootTest · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01240 RealtimeSchedulingTests.pushClaimIsAtomicAndStaleCompletionCannotClearANewerLease](../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L77) | `Test` | — | — | `assertEquals` |
| [T01241 RealtimeSchedulingTests.recoveredFuturePushWaitsUntilDueAndIsSentOnce](../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L90) | `Test` | — | `mock` · `when` | `assertFalse` · `assertTrue` · `assertNull` · `verify` |
| [T01242 RealtimeSchedulingTests.editedAndRevokedSubscriptionsReplaceOrCancelPersistedDeadline](../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L108) | `Test` | — | `mock` | `assertEquals` · `assertNull` |
| [T01243 RealtimeSchedulingTests.restartKeepsOverdueWorkAndAnEarlierDeadlineRearmsTheSingleAlarm](../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L120) | `Test` | — | `mock` | `assertTrue` · `assertNull` · `assertFalse` · `assertEquals` |
| [T01244 RealtimeSchedulingTests.concurrentDeadlineWorkersConsumeOnceAndRollbackRestoresTheClaim](../src/test/java/org/hlrcs/service/RealtimeSchedulingTests.java#L142) | `Test` | — | `mock` | `assertThrows` · `assertNotNull` · `assertNull` · `verify` |

## [src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java](../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java)

JUnit · xem lớp cha và extension · M10

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01245 RealtimeWorkerWakeupTests.connectionAddedDuringPermissionReadIsNotMistakenForRevoked](../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L26) | `Test` | — | `mock` · `when` | `assertTrue` · `assertEquals` |
| [T01246 RealtimeWorkerWakeupTests.emptyPushQueueDoesNotReadAgainEverySecond](../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L56) | `Test` | — | `mock` · `when` | `assertTrue` · `verifyNoInteractions` |
| [T01247 RealtimeWorkerWakeupTests.commitArrivingDuringDispatchIsDrainedWithoutWaitingForRecoverySweep](../src/test/java/org/hlrcs/service/RealtimeWorkerWakeupTests.java#L68) | `Test` | — | `mock` · `when` | `assertTrue` · `assertEquals` |

## [src/test/java/org/hlrcs/service/RentalContractScanTests.java](../src/test/java/org/hlrcs/service/RentalContractScanTests.java)

JUnit · xem lớp cha và extension · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01248 RentalContractScanTests.landlordUsesVisionWhenSubmittedImagesHaveNoReadableQr](../src/test/java/org/hlrcs/service/RentalContractScanTests.java#L50) | `Test` | `service.scanLandlordIdentity` | `mock` · `when` | `assertEquals` · `verify` |
| [T01249 RentalContractScanTests.extractsRoomCodeWhenOpusInsertsWhitespaceAfterThePrefix](../src/test/java/org/hlrcs/service/RentalContractScanTests.java#L69) | `Test` | — | — | `assertEquals` · `assertFalse` |
| [T01250 RentalContractScanTests.contractImageAndMultiPageScansUseGatewayAndLocalExtractionRequiresConsent](../src/test/java/org/hlrcs/service/RentalContractScanTests.java#L89) | `Test` | `service.scanProvider` · `service.scan` · `service.extractExternalFields` · `service.scanWithVlm` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` | `assertEquals` · `assertThrows` · `verifyNoInteractions` · `verify` · `assertTrue` |
| [T01251 RentalContractScanTests.preservesExactCharactersVietnameseDiacriticsTablesAndUncertainMarkersWithoutNormalizing](../src/test/java/org/hlrcs/service/RentalContractScanTests.java#L253) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertThrows` |
| [T01252 RentalContractScanTests.multiPagePdfExtractsTrustworthyTextDetectsBlankAndRoutesSparseImagePageToGeminiOcr](../src/test/java/org/hlrcs/service/RentalContractScanTests.java#L298) | `Test` | `service.scan` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` | `assertEquals` · `assertTrue` · `assertNotNull` · `verify` · `assertFalse` |
| [T01253 RentalContractScanTests.enforcesFileLimitsConsentOwnershipAndDetectsMissingDuplicateOrUnreadablePages](../src/test/java/org/hlrcs/service/RentalContractScanTests.java#L360) | `Test` | `service.scan` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` | `assertThrows` · `verifyNoInteractions` · `assertDoesNotThrow` · `assertEquals` · `assertNotNull` · `assertFalse` |
| [T01254 RentalContractScanTests.singlePageRescanWorksIndependentlyForReplacementOrRetry](../src/test/java/org/hlrcs/service/RentalContractScanTests.java#L405) | `Test` | `service.scanPage` | `mock` · `when` · `org.mockito.ArgumentMatchers.any` | `assertEquals` · `assertNull` |

## [src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java)

JUnit · xem lớp cha và extension · M12

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01255 ServiceFeedbackUnitTests.submitsRatingAtStarBoundary](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L95) | `ParameterizedTest` | — | `mockStatic` · `images.when` | `verify` · `assertEquals` |
| [T01256 ServiceFeedbackUnitTests.rejectsRating](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L119) | `ParameterizedTest` | — | `when` | `assertThrows` · `verify` · `assertFailure` |
| [T01257 ServiceFeedbackUnitTests.propagatesRatingImageReadFailure](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L146) | `ParameterizedTest` | — | `mockStatic` · `images.when` | `assertSame` · `assertThrows` · `verify` |
| [T01258 ServiceFeedbackUnitTests.savesOwnersReply](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L164) | `ParameterizedTest` | — | `when` · `mockStatic` · `images.when` | `verify` · `assertEquals` · `assertNotNull` |
| [T01259 ServiceFeedbackUnitTests.rejectsReply](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L185) | `ParameterizedTest` | — | `when` | `assertThrows` · `assertEquals` · `verify` · `assertFailure` |
| [T01260 ServiceFeedbackUnitTests.submitsComplaint](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L213) | `ParameterizedTest` | — | `when` · `mock` · `mockStatic` · `images.when` | `assertSame` · `verify` |
| [T01261 ServiceFeedbackUnitTests.rejectsComplaint](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L240) | `ParameterizedTest` | — | `when` | `assertThrows` · `verify` · `assertFailure` |
| [T01262 ServiceFeedbackUnitTests.propagatesComplaintImageReadFailure](../src/test/java/org/hlrcs/service/ServiceFeedbackUnitTests.java#L267) | `ParameterizedTest` | — | `mockStatic` · `images.when` | `assertSame` · `assertThrows` · `verify` |

## [src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java](../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01263 ServiceOwnerRemovalTest.removesImmediatelyAndRetainsRegistrationWithAudit](../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java#L48) | `Test` | `service.remove` | — | `assertEquals` · `assertSame` · `verify` · `verifyNoInteractions` |
| [T01264 ServiceOwnerRemovalTest.rejectsOtherOwnerAndStaleVersionWithoutWrites](../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java#L62) | `Test` | `service.remove` | — | `assertThrows` · `verify` · `verifyNoInteractions` |
| [T01265 ServiceOwnerRemovalTest.rejectsRepeatedRemovalAndPendingChanges](../src/test/java/org/hlrcs/service/ServiceOwnerRemovalTest.java#L71) | `Test` | `service.remove` | `when` | `assertThrows` · `verify` |

## [src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01266 ServicePublicationIsPublicUnitTest.UTCID01_isPublic_AllEligible](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L44) | `Test` | `service.isPublic` | `when` | `assertTrue` · `verify` · `verifyNoMoreInteractions` |
| [T01267 ServicePublicationIsPublicUnitTest.UTCID02_isPublic_ModerationHidden](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L54) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01268 ServicePublicationIsPublicUnitTest.UTCID03_isPublic_InactiveService](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L62) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01269 ServicePublicationIsPublicUnitTest.UTCID04_isPublic_InactiveProvider](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L70) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01270 ServicePublicationIsPublicUnitTest.UTCID05_isPublic_MissingRegistration](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L78) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01271 ServicePublicationIsPublicUnitTest.UTCID06_isPublic_PendingRegistration](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L86) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01272 ServicePublicationIsPublicUnitTest.UTCID07_isPublic_CapabilityRejected](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L94) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01273 ServicePublicationIsPublicUnitTest.UTCID08_isPublic_ListingRejected](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L102) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01274 ServicePublicationIsPublicUnitTest.UTCID09_isPublic_MissingCapability](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L110) | `Test` | `service.isPublic` | `when` | `assertFalse` · `verify` · `verifyNoMoreInteractions` |
| [T01275 ServicePublicationIsPublicUnitTest.UTCID10_isPublic_NullServiceStatus](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L120) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01276 ServicePublicationIsPublicUnitTest.UTCID11_isPublic_NullProviderStatus](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L128) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01277 ServicePublicationIsPublicUnitTest.UTCID12_isPublic_NullRegistrationStatus](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L136) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01278 ServicePublicationIsPublicUnitTest.UTCID13_isPublic_NullCapabilityDecision](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L144) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01279 ServicePublicationIsPublicUnitTest.UTCID14_isPublic_NullListingDecision](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L152) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01280 ServicePublicationIsPublicUnitTest.UTCID15_isPublic_NullService](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L160) | `Test` | `service.isPublic` | — | `assertThrows` · `verifyNoInteractions` |
| [T01281 ServicePublicationIsPublicUnitTest.UTCID16_isPublic_NullProvider](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L168) | `Test` | `service.isPublic` | — | `assertThrows` · `verifyNoInteractions` |
| [T01282 ServicePublicationIsPublicUnitTest.UTCID17_isPublic_RepositoryFailure](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L176) | `Test` | `service.isPublic` | `when` | `assertSame` · `assertThrows` · `verify` · `verifyNoMoreInteractions` |
| [T01283 ServicePublicationIsPublicUnitTest.UTCID18_isPublic_EmptyServiceStatus](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L187) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01284 ServicePublicationIsPublicUnitTest.UTCID19_isPublic_RejectedRegistration](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L195) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01285 ServicePublicationIsPublicUnitTest.UTCID20_isPublic_CancelledRegistration](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L203) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01286 ServicePublicationIsPublicUnitTest.UTCID21_isPublic_SupplementRegistration](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L211) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |
| [T01287 ServicePublicationIsPublicUnitTest.UTCID22_isPublic_HiddenNullProvider](../src/test/java/org/hlrcs/service/ServicePublicationIsPublicUnitTest.java#L219) | `Test` | `service.isPublic` | — | `assertFalse` · `verifyNoInteractions` |

## [src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java](../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java)

JUnit · xem lớp cha và extension · M12

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01288 ServiceRatingFlowUnitTest.serviceCase](../src/test/java/org/hlrcs/service/ServiceRatingFlowUnitTest.java#L121) | `ParameterizedTest` | — | `mockStatic` | — |

## [src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java](../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java)

JUnit · xem lớp cha và extension · M12

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01289 ServiceRegistrationSubmitUnitTest.submit](../src/test/java/org/hlrcs/service/ServiceRegistrationSubmitUnitTest.java#L65) | `ParameterizedTest` | `service.submit` | `mock` · `org.mockito.Mockito.mock` · `when` | `expected.path` · `assertThrows` · `assertEquals` · `assertSame` · `assertNull` · `assertFalse` · `assertArrayEquals` · `expected.get` · `verify` · `verifyNoInteractions` |

## [src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java](../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java)

JUnit · xem lớp cha và extension · M12

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01290 ServiceReviewUnitTests.reviewsApplication](../src/test/java/org/hlrcs/service/ServiceReviewUnitTests.java#L105) | `ParameterizedTest` | `service.review` · `service.requestSupplement` | — | `expected.equals` · `expectedFailure` · `assertThrowsExactly` · `assertThrows` · `assertEquals` · `failure.type` · `failure.status` · `failure.message` · `assertSame` · `assertSuccess` · `verify` · `verifyNoInteractions` |

## [src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01291 ServiceUpdateUnitTests.utc01SubmitsPendingProposalAndCopiesOriginalAttachments](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L128) | `Test` | — | `when` | `assertEquals` · `assertSame` · `assertArrayEquals` · `assertNotSame` · `verify` |
| [T01292 ServiceUpdateUnitTests.utc02ReplacesImagesOnlyOnTheProposal](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L172) | `Test` | — | — | `assertEquals` · `assertArrayEquals` · `assertTrue` · `verify` |
| [T01293 ServiceUpdateUnitTests.utc03StopsWhenTheOwnerCannotBeLocked](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L183) | `Test` | `service.change` | `when` | `assertThrows` · `verifyNoInteractions` · `assertNothingWritten` |
| [T01294 ServiceUpdateUnitTests.utc04RejectsAMissingService](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L192) | `Test` | — | `when` | `assertRejected` |
| [T01295 ServiceUpdateUnitTests.utc05RejectsAServiceOwnedBySomeoneElse](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L199) | `Test` | — | — | `assertRejected` · `verifyNoInteractions` |
| [T01296 ServiceUpdateUnitTests.utc06RejectsAnOwnerWithoutActiveCapability](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L207) | `Test` | — | `when` | `assertRejected` |
| [T01297 ServiceUpdateUnitTests.utc07RejectsADeletedListing](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L214) | `Test` | — | — | `assertRejected` |
| [T01298 ServiceUpdateUnitTests.utc08RejectsAStaleRevision](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L221) | `Test` | — | — | `assertRejected` |
| [T01299 ServiceUpdateUnitTests.utc09RejectsASecondOpenProposal](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L228) | `Test` | — | `when` | `assertRejected` |
| [T01300 ServiceUpdateUnitTests.utc10RejectsANineCharacterReasonAfterTrimming](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L236) | `Test` | — | — | `assertRejected` |
| [T01301 ServiceUpdateUnitTests.utc11RejectsAListingWithoutAnOriginalProposal](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L243) | `Test` | — | — | `assertRejected` |
| [T01302 ServiceUpdateUnitTests.utc12RejectsAnUpdateWithNoDetails](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L250) | `Test` | — | — | `assertRejected` |
| [T01303 ServiceUpdateUnitTests.utc13RejectsAnInvalidContactPhone](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L257) | `Test` | — | — | `assertRejected` |
| [T01304 ServiceUpdateUnitTests.utc14RejectsACaseInsensitiveNameConflictWithAnotherService](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L264) | `Test` | — | `when` | `assertRejected` |
| [T01305 ServiceUpdateUnitTests.utc15RejectsAnUnknownCategory](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L272) | `Test` | — | — | `assertRejected` |
| [T01306 ServiceUpdateUnitTests.utc16RejectsSixImagesBeforeWritingTheProposal](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L279) | `Test` | — | — | `assertRejected` |
| [T01307 ServiceUpdateUnitTests.utc17RejectsAnImageWhoseContentDoesNotMatchItsMimeType](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L285) | `Test` | — | — | `assertRejected` |
| [T01308 ServiceUpdateUnitTests.utc18PropagatesAnAreaPolicyFailureWithoutWriting](../src/test/java/org/hlrcs/service/ServiceUpdateUnitTests.java#L292) | `Test` | `service.change` | `areas.when` | `assertSame` · `assertThrows` · `assertNothingWritten` |

## [src/test/java/org/hlrcs/service/SimpleAccommodationQueryTests.java](../src/test/java/org/hlrcs/service/SimpleAccommodationQueryTests.java)

JUnit · xem lớp cha và extension · M05

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01309 SimpleAccommodationQueryTests.recognizesCommonMonthlyPriceCaps](../src/test/java/org/hlrcs/service/SimpleAccommodationQueryTests.java#L26) | `ParameterizedTest` | — | — | `assertEquals` · `assertTrue` |
| [T01310 SimpleAccommodationQueryTests.readsTheBudgetAndEveryAmenityFromTheExample](../src/test/java/org/hlrcs/service/SimpleAccommodationQueryTests.java#L45) | `ParameterizedTest` | — | — | `assertEquals` |
| [T01311 SimpleAccommodationQueryTests.leavesUnclearOrUnsupportedRequestsForGemini](../src/test/java/org/hlrcs/service/SimpleAccommodationQueryTests.java#L62) | `ParameterizedTest` | — | — | `assertTrue` |

## [src/test/java/org/hlrcs/service/SingleDueWakeupTests.java](../src/test/java/org/hlrcs/service/SingleDueWakeupTests.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01312 SingleDueWakeupTests.emptyQueueDoesNotPollWhileIdle](../src/test/java/org/hlrcs/service/SingleDueWakeupTests.java#L18) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T01313 SingleDueWakeupTests.earlierCommittedWorkReplacesTheExistingAlarm](../src/test/java/org/hlrcs/service/SingleDueWakeupTests.java#L27) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T01314 SingleDueWakeupTests.cancellationRemovesThePreviousAlarm](../src/test/java/org/hlrcs/service/SingleDueWakeupTests.java#L42) | `Test` | — | — | `assertTrue` · `assertEquals` |
| [T01315 SingleDueWakeupTests.changeDuringReadIsNotLost](../src/test/java/org/hlrcs/service/SingleDueWakeupTests.java#L57) | `Test` | — | — | `assertTrue` · `assertEquals` |

## [src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java)

JUnit · xem lớp cha và extension · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01316 TenantIdentityVlmTests.readsTextFromAlreadyStoredImagesThroughTheSameScanner](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L56) | `Test` | — | `when` | `assertEquals` |
| [T01317 TenantIdentityVlmTests.configuredGatewayTakesPriorityAndReadsBothSides](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L75) | `Test` | — | `mock` · `when` | `assertEquals` · `verify` · `assertTrue` |
| [T01318 TenantIdentityVlmTests.gatewayRetriesAConnectTimeoutWithinTheIdentityBudget](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L126) | `Test` | — | `mock` · `when` | `assertEquals` · `verify` · `assertTrue` |
| [T01319 TenantIdentityVlmTests.gatewayCancelsAnUnfinishedResponseAtTheTimeout](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L153) | `Test` | — | `when` | `assertThrows` · `assertEquals` · `failure.getStatus` · `assertTrue` · `failure.getMessage` · `verify` |
| [T01320 TenantIdentityVlmTests.gatewayReportedTimeoutIsDistinctFromOurConnectionAndIsNotRetried](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L171) | `Test` | — | `mock` · `when` | `assertThrows` · `assertEquals` · `failure.getStatus` · `assertTrue` · `failure.getMessage` · `verify` |
| [T01321 TenantIdentityVlmTests.retriesClaudeOverloadAndReadsTwoImagesThroughAnthropicOnly](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L190) | `Test` | — | `when` | `assertEquals` · `verify` · `assertTrue` |
| [T01322 TenantIdentityVlmTests.aClaudeRefusalDoesNotRetryOrSwitchProviders](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L223) | `Test` | — | `when` | `assertThrows` · `assertEquals` · `failure.getStatus` · `assertTrue` · `failure.getMessage` · `verify` |
| [T01323 TenantIdentityVlmTests.aKeyFromAnotherPlatformDoesNotTransmitIdentityImages](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L234) | `Test` | — | — | `assertThrows` · `assertEquals` · `failure.getStatus` · `verifyNoInteractions` |
| [T01324 TenantIdentityVlmTests.combinesTwoSidesInOneRequestAndPreservesLeadingZeros](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L244) | `Test` | — | — | `assertEquals` · `verify` |
| [T01325 TenantIdentityVlmTests.rejectsMismatchedCardsAndDropsInvalidValues](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L262) | `Test` | — | — | `assertThrows` · `assertEquals` |
| [T01326 TenantIdentityVlmTests.rejectsAFileWithAFalseMimeTypeWithoutCallingGemini](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L272) | `Test` | — | — | `assertThrows` · `verifyNoInteractions` |
| [T01327 TenantIdentityVlmTests.retriesAtMostOnceWhenTheProviderTimesOut](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L280) | `Test` | — | `when` | `assertThrows` · `assertEquals` · `failure.getStatus` · `verify` |
| [T01328 TenantIdentityVlmTests.retriesProviderOverloadAndIncompleteResponses](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L293) | `Test` | — | `when` | `assertEquals` · `verify` |
| [T01329 TenantIdentityVlmTests.distinguishesQuotaConfigurationAndSafetyFailuresWithoutRetrying](../src/test/java/org/hlrcs/service/TenantIdentityVlmTests.java#L307) | `Test` | — | `when` | `assertEquals` · `assertThrows` · `verify` |

## [src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java](../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java)

JUnit · xem lớp cha và extension · M09

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01330 VietmapLocationServiceTests.autocompletePlaceCachesAndMapsOldAreaWithoutGuessingFromPoiName](../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L47) | `Test` | `service.autocomplete` · `service.place` | — | `assertEquals` |
| [T01331 VietmapLocationServiceTests.reverseKeepsExactChosenPinAndGoogleLinkResolverUsesSameAdapter](../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L54) | `Test` | `service.reverse` | — | `assertEquals` |
| [T01332 VietmapLocationServiceTests.missingOrAmbiguousAreasRemainUnknownAndEmptyResultsKeepPin](../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L62) | `Test` | — | — | `assertEquals` · `assertNull` · `assertFalse` |
| [T01333 VietmapLocationServiceTests.badKeyQuotaMalformedResponsesAndRateLimitHaveSafeErrors](../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L68) | `Test` | — | — | `assertThrows` · `assertFalse` |
| [T01334 VietmapLocationServiceTests.unconfiguredAndInvalidInputsDoNotMakeProviderRequests](../src/test/java/org/hlrcs/service/VietmapLocationServiceTests.java#L74) | `Test` | `service.place` · `service.autocomplete` · `service.reverse` | — | `assertThrows` · `assertFalse` · `assertEquals` |

## [src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java](../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java)

JUnit · xem lớp cha và extension · M06

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01335 EsmsPhoneOtpProviderTests.postsRealDeliveryContractAndStoresOnlyHash](../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L44) | `Test` | — | — | `assertEquals` · `assertTrue` · `assertNotEquals` · `assertFalse` |
| [T01336 EsmsPhoneOtpProviderTests.providerErrorsAndMalformedAcknowledgementsNeverCreateChallenge](../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L56) | `Test` | — | — | `assertThrows` · `assertFalse` · `assertEquals` |
| [T01337 EsmsPhoneOtpProviderTests.missingCredentialsFailBeforeNetworkCall](../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L68) | `Test` | — | — | `assertEquals` · `assertThrows` · `assertNull` |
| [T01338 EsmsPhoneOtpProviderTests.usesAnApprovedInvitationBrandAndDoesNotSendLinksWithTheDemoBrand](../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L75) | `Test` | — | — | `assertThrows` · `assertNull` · `assertEquals` |
| [T01339 EsmsPhoneOtpProviderTests.springSelectsExactlyOneProviderAndPreservesOtpPlaceholder](../src/test/java/org/hlrcs/service/impl/EsmsPhoneOtpProviderTests.java#L88) | `Test` | — | — | `assertNull` · `assertEquals` · `assertInstanceOf` · `assertThrows` |

## [src/test/java/org/hlrcs/service/sheets/GoogleSheetClientTests.java](../src/test/java/org/hlrcs/service/sheets/GoogleSheetClientTests.java)

JUnit · xem lớp cha và extension · M04

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01340 GoogleSheetClientTests.readsOnlyMappedColumnsAndWritesOnlyTheSelectedStatusCells](../src/test/java/org/hlrcs/service/sheets/GoogleSheetClientTests.java#L40) | `Test` | `client.requireEditor` · `client.columns` · `client.write` · `client.watch` | `MockRestServiceServer.bindTo` | `assertTrue` · `assertEquals` |

## [document-ai-service/app/tests/test_pipeline.py](../document-ai-service/app/tests/test_pipeline.py)

Python · M03

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01341 test_quality_checker_detects_sharp_vs_blurry_and_glare](../document-ai-service/app/tests/test_pipeline.py#L46) | `Python` | — | — | — |
| [T01342 test_preprocessing_pipeline_preserves_shape_and_crops_qr_region](../document-ai-service/app/tests/test_pipeline.py#L66) | `Python` | — | — | — |
| [T01343 test_vietnamese_identity_ocr_parser_extracts_strict_grounded_fields](../document-ai-service/app/tests/test_pipeline.py#L81) | `Python` | — | — | — |
| [T01344 test_contract_layout_analyzer_segments_vietnamese_contract](../document-ai-service/app/tests/test_pipeline.py#L102) | `Python` | — | — | — |
| [T01345 test_health_and_quality_endpoint](../document-ai-service/app/tests/test_pipeline.py#L131) | `Python` | — | — | — |
| [T01346 test_ocr_contract_endpoint_returns_lines_for_java_client](../document-ai-service/app/tests/test_pipeline.py#L157) | `Python` | — | — | — |

## [scraper-python/test_scraper.py](../scraper-python/test_scraper.py)

Python · M08

| Ca kiểm thử | Kiểu | Lời gọi liên quan | Mock | Assertion |
| --- | --- | --- | --- | --- |
| [T01347 test_album_collects_all_attachments_without_comment_or_avatar_images](../scraper-python/test_scraper.py#L18) | `Python` | — | — | — |
| [T01348 test_partial_gallery_results_are_merged_without_duplicate_renditions](../scraper-python/test_scraper.py#L33) | `Python` | — | — | — |
| [T01349 test_only_facebook_group_urls_are_accepted](../scraper-python/test_scraper.py#L40) | `Python` | — | — | — |
| [T01350 test_relative_time_and_post_identity](../scraper-python/test_scraper.py#L49) | `Python` | — | — | — |
| [T01351 test_internal_token_is_required_even_for_auth](../scraper-python/test_scraper.py#L57) | `Python` | — | — | — |
| [T01352 test_demo_and_arbitrary_session_path_do_not_bypass_real_collection](../scraper-python/test_scraper.py#L67) | `Python` | — | — | — |
| [T01353 test_busy_session_is_rejected](../scraper-python/test_scraper.py#L76) | `Python` | — | — | — |
