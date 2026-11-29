package org.hlrcs.service;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;
import java.util.Map;
import java.io.IOException;
import static org.junit.jupiter.api.Assertions.*;

class CommunityCommentReportAiPolicyTest {
    final ObjectMapper json=new ObjectMapper();
    CommunityCommentReportAiPolicy.Finding check(String assessment,String rule,String quote,String current,String snapshot,String reason)throws Exception {
        return CommunityCommentReportAiPolicy.validate(json.valueToTree(Map.of("assessment",assessment,"rule",rule,
            "explanation","Đối chiếu căn cứ trong nội dung được cung cấp.","commentQuote",quote,"reportQuote","")),current,snapshot,"Nội dung cần kiểm tra",reason);
    }
    @Test void visibleThreatCanOnlyRecommendAndMustBelongToTarget()throws Exception {
        String threat="Tao sẽ đánh mày.";
        assertEquals("SUGGEST_HIDE",check("VIOLATION","THREATS_HARASSMENT",threat,threat,threat,"INAPPROPRIATE").recommendation());
        assertEquals("ADMIN_REVIEW",check("VIOLATION","THREATS_HARASSMENT",threat,"Xin bạn nói rõ hơn.","Xin bạn nói rõ hơn.","INAPPROPRIATE").recommendation());
    }
    @Test void oldSnapshotCannotBeUsedToRemoveEditedCurrentComment()throws Exception {
        assertEquals("ADMIN_REVIEW",check("VIOLATION","SPAM","Quảng cáo rác","Quảng cáo rác","Bản trước khác nội dung","SPAM").recommendation());
    }
    @Test void fraudSpamAndMisleadingClaimsCannotBeDismissedFromSilence()throws Exception {
        for(String reason:new String[]{"FRAUD","SPAM","MISLEADING"})assertEquals("ADMIN_REVIEW",check("NO_VISIBLE_VIOLATION","NO_VISIBLE_VIOLATION","","Xin chào","Xin chào",reason).recommendation());
        assertEquals("SUGGEST_KEEP",check("NO_VISIBLE_VIOLATION","NO_VISIBLE_VIOLATION","","Xin chào","Xin chào","INAPPROPRIATE").recommendation());
    }
    @Test void unsupportedRuleOrMissingQuoteNeverSuggestsRemoval()throws Exception {
        assertEquals("ADMIN_REVIEW",check("VIOLATION","UNVERIFIABLE_CLAIM","Đặt cọc trước","Đặt cọc trước","Đặt cọc trước","FRAUD").recommendation());
        assertEquals("ADMIN_REVIEW",check("VIOLATION","EXPLICIT_SCAM","","Đặt cọc trước","Đặt cọc trước","FRAUD").recommendation());
        assertThrows(IOException.class,()->check("HIDE_NOW","SPAM","a","a","a","SPAM"));
        assertThrows(IOException.class,()->check("VIOLATION","INVENTED_RULE","a","a","a","OTHER"));
    }
}
