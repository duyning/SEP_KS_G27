package org.hlrcs.controller;
import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.hlrcs.service.CommunityCommentHistoryService;
import org.springframework.web.bind.annotation.*;
@RestController @RequiredArgsConstructor
public class CommunityCommentHistoryController {
    private final CommunityCommentHistoryService service;
    @GetMapping("/api/community/posts/{postId}/comments/{commentId}/history")
    public ApiResponse<CommunityCommentHistoryService.History> history(@PathVariable Integer postId,@PathVariable Integer commentId,
            @RequestParam(defaultValue="0") int page){return ApiResponse.success(service.history(postId,commentId,page));}
}
