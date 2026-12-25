/*
 * Module Cộng đồng và kiểm duyệt · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho bài đăng trong tầng repository.
 * Phụ thuộc nội bộ gồm «PostMedia.java», «MediaType.java».
 * Được tham chiếu từ «CommunityAutoModeration.java», «CommunityImageService.java», «CommunityMessagingContext.java», «CommunityVideoService.java», «CommunityImageTests.java», «CommunityVideoTests.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PostMediaRepository», «Metadata», «getMediaId», «getFileName», «findByPost_PostIdOrderByMediaIdAsc», «idsForPost», «findByPost_PostIdAndMediaTypeAndFileContentIsNotNullOrderByMediaIdAsc».
 * PostMediaRepository.java · F01658 · docs/modules/M08.md.
 */
package org.hlrcs.repository;

import org.hlrcs.entity.PostMedia;
import org.hlrcs.entity.enums.MediaType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/* Cổng truy cập dữ liệu bài đăng qua Spring Data. */
public interface PostMediaRepository extends JpaRepository<PostMedia, Integer> {
    /* Định nghĩa giao diện mà các thành phần xử lý «Metadata» dùng chung. H07025 được tham chiếu từ F.F. H07026 được tham chiếu từ F.F. */
    interface Metadata { /* Đọc hoặc tra cứu «getMediaId» trong phạm vi «Metadata». Trả về «Integer». Điểm gọi trong mã gồm «F.F». */ Integer getMediaId(); /* Đọc hoặc tra cứu «getFileName» trong phạm vi «Metadata». Trả về «String». Điểm gọi trong mã gồm «F.F». */ String getFileName(); }
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPost_PostIdOrderByMediaIdAsc».
     * Đầu vào gồm «postId» (Integer).
     * Trả về «List<PostMedia>».
     * Điểm gọi trong mã gồm «CommunityAutoModeration.claim».
     */
    List<PostMedia> findByPost_PostIdOrderByMediaIdAsc(Integer postId);
    /*
     * Xử lý «idsForPost» trong phạm vi bài đăng.
     * Đầu vào gồm «postId» (Integer).
     * Trả về «List<Integer>».
     */
    @org.springframework.data.jpa.repository.Query("select m.mediaId from PostMedia m where m.post.postId=:postId order by m.mediaId")
    List<Integer> idsForPost(Integer postId);
    /*
     * Tra cứu qua Spring Data theo điều kiện của «findByPost_PostIdAndMediaTypeAndFileContentIsNotNullOrderByMediaIdAsc».
     * Đầu vào gồm «postId» (Integer), «type» · loại (MediaType).
     * Trả về «List<Metadata>».
     * Điểm gọi trong mã gồm «CommunityImageService.metadata», «CommunityMessagingContext.resolve», «CommunityVideoService.metadata».
     */
    List<Metadata> findByPost_PostIdAndMediaTypeAndFileContentIsNotNullOrderByMediaIdAsc(Integer postId, MediaType type);
}
