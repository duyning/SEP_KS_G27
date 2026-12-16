package org.hlrcs.repository;

import org.hlrcs.entity.PropertyGroupAttachment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PropertyGroupAttachmentRepository extends JpaRepository<PropertyGroupAttachment, Long> {

    interface Metadata {
        Long getId();
        String getType();
        String getFileName();
        String getContentType();
        long getByteSize();
        String getDigest();
        Long getMessageId();
    }

    @Query("""
            select a.id as id, a.type as type, a.fileName as fileName, a.contentType as contentType,
                   a.byteSize as byteSize, a.digest as digest, a.message.id as messageId
            from PropertyGroupAttachment a
            where a.message.id = :messageId
            order by a.id asc
            """)
    List<Metadata> metadata(@Param("messageId") Long messageId);

    @Query("""
            select a.id as id, a.type as type, a.fileName as fileName, a.contentType as contentType,
                   a.byteSize as byteSize, a.digest as digest, a.message.id as messageId
            from PropertyGroupAttachment a
            where a.message.group.id = :groupId
            order by a.id desc
            """)
    List<Metadata> sharedInGroup(@Param("groupId") Long groupId, Pageable page);
}
