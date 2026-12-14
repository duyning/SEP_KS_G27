package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.hlrcs.dto.response.ApiResponse;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.WebRequest;
import tools.jackson.databind.ObjectMapper;
import java.security.MessageDigest;
import java.util.HexFormat;

/** Authorization and visibility must be checked by the caller before comparing validators. */
@Component @RequiredArgsConstructor
public class ConditionalRead {
    private final ObjectMapper json;
    public ResponseEntity<?> respond(Object data,WebRequest request){
        final String tag;
        try{tag="\""+HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(json.writeValueAsBytes(data)))+"\"";}
        catch(java.security.NoSuchAlgorithmException impossible){throw new IllegalStateException(impossible);}
        if(request.checkNotModified(tag))return ResponseEntity.status(304).eTag(tag).cacheControl(CacheControl.noCache().cachePrivate()).varyBy("Authorization").build();
        return ResponseEntity.ok().eTag(tag).cacheControl(CacheControl.noCache().cachePrivate()).varyBy("Authorization").body(ApiResponse.success(data));
    }
}
