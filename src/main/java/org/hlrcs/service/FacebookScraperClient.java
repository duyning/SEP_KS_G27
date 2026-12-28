/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho thu thập nội dung.
 * Phụ thuộc nội bộ gồm «AppException.java».
 * Được tham chiếu từ «CollectedPostController.java», «CollectedPostTests.java», «FacebookScraperClientTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FacebookScraperClient», «auth», «scrape», «ready», «failure».
 * FacebookScraperClient.java · F01768 · docs/modules/M08.md.
 */
package org.hlrcs.service;

import org.hlrcs.dto.CollectedPostDtos.*;
import org.hlrcs.exception.AppException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

/* Cung cấp «FacebookScraperClient» trong phạm vi thu thập nội dung. */
@Component
public class FacebookScraperClient {
    private final RestClient client;
    private final String token;
    private final AtomicBoolean collecting = new AtomicBoolean();

    /*
     * Khởi tạo «FacebookScraperClient» và nhận cấu hình hoặc phụ thuộc qua tham số.
     * Đầu vào gồm «url» · địa chỉ (String @Value(…)), «token» (String @Value(…)).
     * Thao tác chính đi qua «factory.setConnectTimeout», «Duration.ofSeconds», «factory.setReadTimeout», «RestClient.builder».
     */
    public FacebookScraperClient(@Value("${scraper.python.url:http://127.0.0.1:8091}") String url,
                                @Value("${scraper.api-token:}") String token) {
        this.token = token;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5)); factory.setReadTimeout(Duration.ofSeconds(210));
        client = RestClient.builder().baseUrl(url).requestFactory(factory).defaultHeader("X-Scraper-Token", token).build();
    }

    /*
     * Thao tác chính đi qua «ready», «client.get», «client.post», «failure».
     * Đầu vào gồm «action» (String).
     * Trả về «AuthStatus» với các giá trị trực tiếp như «result».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(result == null) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CollectedPostController.authStatus», «CollectedPostController.login», «CollectedPostController.cancel».
     */
    public AuthStatus auth(String action) {
        ready();
        try {
            var result = "status".equals(action) ? client.get().uri("/auth/status").retrieve().body(AuthStatus.class)
                    : client.post().uri("/auth/" + action).body(Map.of()).retrieve().body(AuthStatus.class);
            if (result == null) throw new AppException("Scraper trả về trạng thái rỗng.", HttpStatus.BAD_GATEWAY);
            return result;
        } catch (RestClientException ex) { throw failure(ex); }
    }

    /*
     * Thao tác chính đi qua «ready», «collecting.compareAndSet», «client.post», «result.posts», «failure».
     * Đầu vào gồm «groupUrl» (String).
     * Trả về «ScrapeResult» với các giá trị trực tiếp như «result».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(!collecting.compareAndSet(false, true)) → dừng bằng ngoại lệ», «(result == null || result.posts() == null || result.posts().size() > 500) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «CollectedPostController.scrape», «CollectedPostTests.importIsPrivateDeduplicatedSanitizedAndExplicitlyPublished», «CollectedPostTests.deletionHidesPostFromBothFeedsAndCannotBeRepublishedOrReimported».
     */
    public ScrapeResult scrape(String groupUrl) {
        ready();
        if (!collecting.compareAndSet(false, true)) throw new AppException("Đang có lượt thu thập khác. Vui lòng chờ.", HttpStatus.CONFLICT);
        try {
            var result = client.post().uri("/scrape").body(Map.of("groupUrl", groupUrl)).retrieve().body(ScrapeResult.class);
            if (result == null || result.posts() == null || result.posts().size() > 500)
                throw new AppException("Kết quả scraper không hợp lệ hoặc vượt 500 bài.", HttpStatus.BAD_GATEWAY);
            return result;
        } catch (RestClientException ex) { throw failure(ex); }
        finally { collecting.set(false); }
    }

    /*
     * Thao tác chính đi qua «token.isBlank».
     * Có nhánh phát sinh «AppException».
     * Điểm dừng trong thân hàm gồm «(token.isBlank()) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «FacebookScraperClient.auth», «FacebookScraperClient.scrape».
     */
    private void ready() {
        if (token.isBlank()) throw new AppException("Chưa cấu hình SCRAPER_API_TOKEN cho backend và Python.", HttpStatus.SERVICE_UNAVAILABLE);
    }
    /*
     * Thao tác chính đi qua «response.getStatusCode».
     * Đầu vào gồm «ex» (RestClientException).
     * Trả về «AppException».
     * Điểm gọi trong mã gồm «FacebookScraperClient.auth», «FacebookScraperClient.scrape».
     */
    private AppException failure(RestClientException ex) {
        // A worker's Facebook 401 must not log the platform account out.
        int code = ex instanceof RestClientResponseException response ? response.getStatusCode().value() : 502;
        String message = switch (code) {
            case 401 -> "Phiên Facebook hết hạn. Mở đăng nhập Facebook rồi thu thập lại.";
            case 403 -> "Không có quyền xem nhóm hoặc Facebook yêu cầu xác minh. Kiểm tra phiên trên máy chạy Python.";
            case 409 -> "Phiên Facebook đang được sử dụng. Vui lòng chờ.";
            case 422 -> "Đường dẫn nhóm không hợp lệ.";
            case 504 -> "Hết thời gian đọc Facebook. Vui lòng thử lại.";
            default -> "Không kết nối hoặc đọc được scraper Python. Kiểm tra dịch vụ rồi thử lại.";
        };
        return new AppException(message, code == 409 ? HttpStatus.CONFLICT : HttpStatus.BAD_GATEWAY);
    }
}
