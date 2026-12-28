/*
 * Module Nhắn tin, sự cố và hỗ trợ · Backend Spring Boot.
 * Chứa xử lý nghiệp vụ và điều phối phụ thuộc cho nhắn tin · dịch vụ.
 * Phụ thuộc nội bộ gồm «Service.java», «DirectMessageAttachmentRepository.java», «CommunityVideoService.java».
 * Được tham chiếu từ «HostPropertyService.java», «MessagingService.java», «PropertyEditService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MessagingMediaService», «Attachment», «Upload», «validate», «metadata», «sharedInConversation», «matches».
 * MessagingMediaService.java · F01793 · docs/modules/M13.md. Bảng liên quan gồm messaging_attachments.
 */
package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.entity.*;
import org.hlrcs.repository.DirectMessageAttachmentRepository;
import org.hlrcs.exception.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.util.*;

/* Cung cấp «MessagingMediaService» trong phạm vi nhắn tin · dịch vụ. */
@Service @RequiredArgsConstructor
public class MessagingMediaService {
    private final DirectMessageAttachmentRepository attachments;
    private final CommunityVideoService videos;
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Attachment». */
    public record Attachment(Long id,String type,String fileName,String contentType,long size) {}
    /* Định nghĩa cấu trúc dữ liệu truyền giữa các thành phần xử lý «Upload». */
    public record Upload(String type,String fileName,String contentType,String digest,byte[] bytes) {}
    /*
     * Thao tác chính đi qua «files.isEmpty», «file.getContentType», «file.getSize», «files.stream», «videos.validate».
     * Đầu vào gồm «files» · các tệp (List<MultipartFile>).
     * Trả về «List<Upload>».
     * Có nhánh phát sinh «BadRequestException», «IllegalStateException».
     * Điểm dừng trong thân hàm gồm «(files == null || files.isEmpty()) → trả về sớm», «(file == null) → dừng bằng ngoại lệ», «(images > 6 || videoCount > 1 || total > 80L * 1024 * 1024) → dừng bằng ngoại lệ».
     * Điểm gọi trong mã gồm «MessagingService.send».
     */
    public List<Upload> validate(List<MultipartFile> files) {
        if(files==null||files.isEmpty())return List.of();
        long total=0;int images=0,videoCount=0;
        for(var file:files){
            if(file==null)throw new BadRequestException("Tệp đính kèm không hợp lệ.");
            if("video/mp4".equalsIgnoreCase(file.getContentType()))videoCount++;else images++;
            total+=file.getSize();
        }
        if(images>6||videoCount>1||total>80L*1024*1024)throw new BadRequestException("Mỗi tin nhắn tối đa 6 ảnh và 1 video, tổng không quá 80 MB.");
        return files.stream().map(file->{
            boolean video="video/mp4".equalsIgnoreCase(file.getContentType());
            var valid=video?videos.validate(file):CommunityImageService.validate(file,"files");
            try{return new Upload(video?"VIDEO":"IMAGE",valid.fileName(),valid.contentType(),
                HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(valid.bytes())),valid.bytes());}
            catch(java.security.NoSuchAlgorithmException e){throw new IllegalStateException(e);}
        }).toList();
    }
    /*
     * Thao tác chính đi qua «attachments.metadata», «a.getId», «a.getType», «a.getFileName», «a.getContentType».
     * Đầu vào gồm «messageId» · tin nhắn (Long).
     * Trả về «List<Attachment>».
     * Điểm gọi trong mã gồm «MessagingService.message».
     * H08211 · messaging_attachments.
     */
    public List<Attachment> metadata(Long messageId){return attachments.metadata(messageId).stream()
        .map(a->new Attachment(a.getId(),a.getType(),a.getFileName(),a.getContentType(),a.getByteSize())).toList();}
    /*
     * Thao tác chính đi qua «attachments.sharedInConversation», «org.springframework.data.domain.PageRequest.of», «a.getId», «a.getType», «a.getFileName».
     * Đầu vào gồm «conversationId» (Long).
     * Trả về «List<Attachment>».
     * Điểm gọi trong mã gồm «MessagingService.sharedAttachments».
     * H08212 · messaging_attachments.
     */
    public List<Attachment> sharedInConversation(Long conversationId){return attachments.sharedInConversation(conversationId, org.springframework.data.domain.PageRequest.of(0, 30)).stream()
        .map(a->new Attachment(a.getId(),a.getType(),a.getFileName(),a.getContentType(),a.getByteSize())).toList();}
    /*
     * Thao tác chính đi qua «attachments.metadata», «stored.size», «files.size», «stored.get», «files.get».
     * Đầu vào gồm «messageId» · tin nhắn (Long), «files» · các tệp (List<Upload>).
     * Trả về «boolean» với các giá trị trực tiếp như «false», «true».
     * Điểm dừng trong thân hàm gồm «(stored.size() != files.size()) → trả về sớm».
     * Điểm gọi trong mã gồm «MessagingService.send».
     * H08213 · messaging_attachments.
     */
    public boolean matches(Long messageId,List<Upload> files){
        var stored=attachments.metadata(messageId);if(stored.size()!=files.size())return false;
        for(int i=0;i<stored.size();i++)if(!stored.get(i).getDigest().equals(files.get(i).digest())
            ||!stored.get(i).getFileName().equals(files.get(i).fileName())||!stored.get(i).getType().equals(files.get(i).type()))return false;
        return true;
    }
    /*
     * Thao tác chính đi qua «attachments.save», «DirectMessageAttachment.builder», «file.type», «file.fileName», «file.contentType».
     * Đầu vào gồm «message» (DirectMessage), «files» · các tệp (List<Upload>).
     * Điểm gọi trong mã gồm «MessagingService.send».
     * H08214 · messaging_attachments.
     */
    public void save(DirectMessage message,List<Upload> files){for(var file:files)attachments.save(DirectMessageAttachment.builder()
        .message(message).type(file.type()).fileName(file.fileName()).contentType(file.contentType())
        .byteSize(file.bytes().length).digest(file.digest()).content(file.bytes()).build());attachments.flush();}
    /*
     * Thao tác chính đi qua «attachments.findById», «a.getMessage», «file.getContent», «file.getContentType», «file.getFileName».
     * Đầu vào gồm «conversationId» (Long), «attachmentId» (Long).
     * Trả về «CommunityImageService.ImageContent».
     * Điểm gọi trong mã gồm «MessagingService.attachment».
     * H08215 · messaging_attachments.
     */
    public CommunityImageService.ImageContent content(Long conversationId,Long attachmentId){
        var file=attachments.findById(attachmentId).filter(a->a.getMessage().getConversation().getId().equals(conversationId))
            .orElseThrow(()->new ResourceNotFoundException("Không tìm thấy tệp trong hội thoại."));
        return new CommunityImageService.ImageContent(file.getContent(),file.getContentType(),file.getFileName());
    }
}
