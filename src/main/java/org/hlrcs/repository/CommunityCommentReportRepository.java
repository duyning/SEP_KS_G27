package org.hlrcs.repository;

import jakarta.persistence.LockModeType;
import org.hlrcs.entity.CommunityCommentReport;
import org.hlrcs.entity.enums.ReportStatus;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.*;

public interface CommunityCommentReportRepository extends JpaRepository<CommunityCommentReport, Integer> {
    @Query("select r.id from CommunityCommentReport r where r.status=org.hlrcs.entity.enums.ReportStatus.OPEN and r.id>:after order by r.id")
    List<Integer> aiCandidates(@Param("after") Integer after, Pageable pageable);
    List<CommunityCommentReport> findByPostId(Integer postId);
    interface Locator {Integer getPostId(); Integer getCommentId();}
    @Query("select r.postId as postId, r.commentId as commentId from CommunityCommentReport r where r.id=:id")
    Optional<Locator> locate(@Param("id") Integer id);
    interface Group {
        Integer getCommentId(); Integer getSelectedId(); long getReportCount(); long getOpenCount(); LocalDateTime getLatestAt();
    }
    @Query(value = """
        select r.commentId as commentId, max(case when r.status in :statuses then r.id else null end) as selectedId,
        count(r) as reportCount, sum(case when r.status = org.hlrcs.entity.enums.ReportStatus.OPEN then 1 else 0 end) as openCount,
        max(r.createdAt) as latestAt from CommunityCommentReport r where (:postId is null or r.postId=:postId) group by r.commentId
        having sum(case when r.status in :statuses then 1 else 0 end) > 0 order by max(r.createdAt) desc, r.commentId desc
        """, countQuery = "select count(distinct r.commentId) from CommunityCommentReport r where r.status in :statuses and (:postId is null or r.postId=:postId)")
    Page<Group> grouped(@Param("statuses") Collection<ReportStatus> statuses, @Param("postId") Integer postId, Pageable pageable);
    interface PostGroup {
        Integer getPostId(); Integer getSelectedId(); long getCommentCount(); long getReportCount(); long getOpenCount(); LocalDateTime getLatestAt();
    }
    @Query(value = """
        select r.postId as postId, max(case when r.status in :statuses then r.id else null end) as selectedId, count(distinct r.commentId) as commentCount,
        count(r) as reportCount, sum(case when r.status = org.hlrcs.entity.enums.ReportStatus.OPEN then 1 else 0 end) as openCount,
        max(r.createdAt) as latestAt from CommunityCommentReport r group by r.postId
        having sum(case when r.status in :statuses then 1 else 0 end) > 0 order by max(r.createdAt) desc, r.postId desc
        """, countQuery = "select count(distinct r.postId) from CommunityCommentReport r where r.status in :statuses")
    Page<PostGroup> groupedPosts(@Param("statuses") Collection<ReportStatus> statuses, Pageable pageable);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from CommunityCommentReport r where r.commentId=:commentId order by r.id")
    List<CommunityCommentReport> lockForComment(@Param("commentId") Integer commentId);
    @EntityGraph(attributePaths = {"reporter", "handler"})
    List<CommunityCommentReport> findByCommentIdOrderByIdDesc(Integer commentId);
    interface Totals {long getPosts(); long getComments(); long getReports();}
    @Query("select count(distinct r.postId) as posts, count(distinct r.commentId) as comments, count(r) as reports from CommunityCommentReport r where r.status in :statuses")
    Totals totals(@Param("statuses") Collection<ReportStatus> statuses);

    @Query("select distinct r.commentId from CommunityCommentReport r where r.reporter.userId = :reporterId and r.commentId in :commentIds")
    List<Integer> findReportedCommentIds(@Param("reporterId") Integer reporterId, @Param("commentIds") Collection<Integer> commentIds);
}
