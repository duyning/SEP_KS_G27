package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.entity.enums.PostStatus;
import org.hlrcs.exception.*;
import org.hlrcs.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.context.event.EventListener;
import org.springframework.transaction.annotation.*;
import org.springframework.data.domain.PageRequest;
import java.time.LocalDateTime;
import java.util.List;

@Service @RequiredArgsConstructor
public class CommunityCommentHistoryService {
    private final CommunityCommentRevisionRepository revisions;
    private final CommentRepository comments;
    private final PostRepository posts;
    private final AuthService auth;
    public record Edited(Comment comment, String before, LocalDateTime previousUpdatedAt) {}
    public record Version(Long id,String content,LocalDateTime at,boolean original,boolean current) {}
    public record History(List<Version> content,int page,int totalPages,boolean partial) {}

    @EventListener @Transactional(propagation=Propagation.MANDATORY)
    public void record(Edited event) {
        var c=event.comment();
        if(!revisions.existsByCommentId(c.getCommentId()))
            revisions.save(CommunityCommentRevision.builder().commentId(c.getCommentId()).postId(c.getPost().getPostId())
                .content(event.before()).contentAt(event.previousUpdatedAt()==null?c.getCreatedAt():event.previousUpdatedAt())
                .original(event.previousUpdatedAt()==null).build());
        revisions.save(CommunityCommentRevision.builder().commentId(c.getCommentId()).postId(c.getPost().getPostId())
            .content(c.getContent()).contentAt(c.getUpdatedAt()).original(false).build());
    }

    @Transactional(readOnly=true)
    public History history(Integer postId,Integer commentId,int page) {
        if(page<0||page>1000000)throw new BadRequestException("Số trang không hợp lệ.");
        var post = posts.findById(postId).filter(p->p.getStatus()==PostStatus.APPROVED).orElseThrow(this::missing);
        var comment=comments.findByCommentIdAndPost_PostId(commentId,postId).filter(c->c.getHiddenAt()==null).orElseThrow(this::missing);
        boolean authorHidden = comment.getHiddenByPostAuthorAt() != null || (comment.getParentCommentId() != null
                && comments.findByCommentIdAndPost_PostId(comment.getParentCommentId(), postId)
                        .map(parent -> parent.getHiddenByPostAuthorAt() != null).orElse(false));
        if (authorHidden) {
            User viewer = auth.getCurrentUserOrNull();
            boolean allowed = viewer != null && viewer.getStatus() == org.hlrcs.entity.enums.UserStatus.ACTIVE
                    && (viewer.getRole() == org.hlrcs.entity.enums.UserRole.ADMIN
                            || post.getAuthor().getUserId().equals(viewer.getUserId()));
            if (!allowed) throw missing();
        }
        if(comment.getUpdatedAt()==null)return new History(List.of(),0,0,false);
        var rows=revisions.findByCommentIdAndPostIdOrderByIdDesc(commentId,postId,PageRequest.of(page,20));
        return new History(rows.getContent().stream().map(r->new Version(r.getId(),r.getContent(),r.getContentAt(),r.isOriginal(),
            page==0&&r==rows.getContent().get(0)&&r.getContent().equals(comment.getContent()))).toList(),page,rows.getTotalPages(),
            rows.isEmpty()||!rows.getContent().get(rows.getContent().size()-1).isOriginal()&&!rows.hasNext());
    }
    private ResourceNotFoundException missing(){return new ResourceNotFoundException("Không tìm thấy lịch sử bình luận công khai.");}
}
