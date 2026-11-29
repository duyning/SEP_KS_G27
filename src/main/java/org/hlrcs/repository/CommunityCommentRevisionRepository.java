package org.hlrcs.repository;
import org.hlrcs.entity.CommunityCommentRevision;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CommunityCommentRevisionRepository extends JpaRepository<CommunityCommentRevision,Long> {
    boolean existsByCommentId(Integer commentId);
    Page<CommunityCommentRevision> findByCommentIdAndPostIdOrderByIdDesc(Integer commentId,Integer postId,Pageable pageable);
}
