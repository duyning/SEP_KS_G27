/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của nhà trọ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «User.java», «UserStatus.java», «AuthService.java», «PropertyDescriptionService.java».
 * Điểm đọc đầu tiên gồm «PropertyDescriptionLiveTests», «configuredSpringServiceGeneratesDescriptionFromSyntheticFacts».
 * PropertyDescriptionLiveTests.java · F01925 · docs/modules/M05.md.
 */
package org.hlrcs;

import org.hlrcs.entity.User;
import org.hlrcs.entity.enums.UserStatus;
import org.hlrcs.service.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import java.util.List;
import static org.mockito.Mockito.when;
import static org.junit.jupiter.api.Assertions.*;

/* Kiểm thử các trường hợp của nhà trọ. */
/** Explicit opt-in: makes one real Gemini call with synthetic facts, using local backend configuration. */
@SpringBootTest @ActiveProfiles("test") @TestPropertySource("classpath:application-test.properties")
@EnabledIfSystemProperty(named="hlrcs.ai.live-test",matches="true")
class PropertyDescriptionLiveTests {
 @MockitoBean AuthService auth;
 @Autowired PropertyDescriptionService service;
 /* Thao tác chính đi qua «user.setUserId», «user.setStatus», «when», «auth.getCurrentUser», «service.generate». T01028 đối chiếu qua assertTrue. Thiết lập phụ thuộc qua when. */
 @Test void configuredSpringServiceGeneratesDescriptionFromSyntheticFacts(){
  var user=new User();user.setUserId(12345);user.setStatus(UserStatus.ACTIVE);when(auth.getCurrentUser()).thenReturn(user);
  var result=service.generate(new PropertyDescriptionService.Facts("Nhà trọ kiểm thử","Ký túc xá tư nhân","Tân Xã","",List.of("Wifi chung"),List.of(),""));
  assertTrue(result.description().length()>=30);assertTrue(result.description().length()<=2000);
 }
}
