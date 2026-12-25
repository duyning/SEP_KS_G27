/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho cộng đồng · nhắn tin.
 * Phụ thuộc nội bộ gồm «Post.java», «MediaType.java», «PostStatus.java», «BadRequestException.java», «PostMediaRepository.java», «PostRepository.java».
 * Điểm đọc đầu tiên gồm «CommunityMessagingContext», «kind», «resolve».
 * CommunityMessagingContext.java · F01743 · docs/modules/M13.md. Bảng liên quan gồm posts, post_media.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.Post;
import org.hlrcs.entity.enums.PostStatus;
import org.hlrcs.exception.BadRequestException;
import org.hlrcs.repository.PostRepository;
import org.hlrcs.repository.PostMediaRepository;
import org.hlrcs.entity.enums.MediaType;
import org.springframework.stereotype.Component;

/* Cung cấp «CommunityMessagingContext» trong phạm vi cộng đồng · nhắn tin. */
@Component @RequiredArgsConstructor
public class CommunityMessagingContext implements MessagingContextResolver {
    private final PostRepository posts;
    private final PostMediaRepository media;
    /*
     * Xử lý «kind» trong phạm vi cộng đồng · nhắn tin.
     * Trả về «String».
     * Điểm gọi trong mã gồm «CommunityMessagingContext.resolve».
     */
    public String kind() { return "COMMUNITY_POST"; }
    /*
     * Thao tác chính đi qua «posts.findForReview», «posts.findById», «post.getAuthor», «post.getStatus», «kind».
     * Đầu vào gồm «id» · định danh (Integer), «viewer» (Integer), «peer» (Integer), «sending» (boolean).
     * Trả về «MessagingService.Reference».
     * Có nhánh phát sinh «BadRequestException».
     * Điểm dừng trong thân hàm gồm «(sending && (!visible || post.getStatus() != PostStatus.APPROVED)) → dừng bằng ngoại lệ», «(!visible) → trả về sớm».
     * H07793 · posts, post_media.
     */
    public MessagingService.Reference resolve(Integer id,Integer viewer,Integer peer,boolean sending) {
        Post post=(sending?posts.findForReview(id):posts.findById(id)).orElse(null);
        boolean participant=post!=null && (post.getAuthor().getUserId().equals(viewer)||post.getAuthor().getUserId().equals(peer));
        boolean visible=participant && (post.getStatus()==PostStatus.APPROVED||!sending&&post.getAuthor().getUserId().equals(viewer));
        if(sending && (!visible||post.getStatus()!=PostStatus.APPROVED))
            throw new BadRequestException("Bài viết không còn công khai hoặc không thuộc người đang trò chuyện.");
        if(!visible) return new MessagingService.Reference(kind(),id,"Bài viết không còn khả dụng",null,false,null,null);
        String path="/community"+(post.getAuthor().getUserId().equals(viewer)?"?view=mine":"")+"#post-"+id;
        Integer image=media.findByPost_PostIdAndMediaTypeAndFileContentIsNotNullOrderByMediaIdAsc(id,MediaType.IMAGE)
                .stream().findFirst().map(PostMediaRepository.Metadata::getMediaId).orElse(null);
        String price=post.getPrice()==null?"Thỏa thuận":java.text.NumberFormat.getNumberInstance(java.util.Locale.forLanguageTag("vi-VN")).format(post.getPrice())+" đ";
        return new MessagingService.Reference(kind(),id,post.getTitle(),path,true,image,price);
    }
}
