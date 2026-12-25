/*
 * Module Gói chủ trọ và quản trị · Backend Spring Boot.
 * Cung cấp các định danh và thao tác dùng cho chủ trọ · gói sử dụng.
 * Phụ thuộc nội bộ gồm «AuthService.java», «HostPlanService.java».
 * Điểm đọc đầu tiên gồm «HostPlanConfiguration», «addInterceptors», «preHandle».
 * HostPlanConfiguration.java · F01332 · docs/modules/M07.md.
 */
package org.hlrcs.configuration;
import lombok.RequiredArgsConstructor;
import org.hlrcs.service.*;
import org.hlrcs.service.HostPlanService.Feature;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.method.HandlerMethod;
import jakarta.servlet.http.*;
import java.util.Set;
/*
 * Cung cấp «HostPlanConfiguration» trong phạm vi chủ trọ · gói sử dụng.
 * Spring đọc cấu hình này khi dựng application context.
 */
@Configuration @RequiredArgsConstructor
public class HostPlanConfiguration implements WebMvcConfigurer {
 private final HostPlanService plans;private final AuthService auth;
 /*
  * Thao tác chính đi qua «registry.addInterceptor», «org.springframework.util.ClassUtils.getUserClass», «method.getBeanType», «method.getMethod», «controller.equals».
  * Đầu vào gồm «registry» (InterceptorRegistry).
  * Điểm dừng trong thân hàm gồm «(!(handler instanceof HandlerMethod method)) → trả về sớm», «(feature == Feature.ROOM_DEPOSIT && (plans.has(auth.getCurrentUser().getUserId(), Feature.E_INVOICE))) → trả về sớm».
  */
 @Override public void addInterceptors(InterceptorRegistry registry){registry.addInterceptor(new HandlerInterceptor(){
  /*
   * Thao tác chính đi qua «org.springframework.util.ClassUtils.getUserClass», «method.getBeanType», «method.getMethod», «controller.equals», «request.getMethod».
   * Đầu vào gồm «request» · yêu cầu (HttpServletRequest), «response» · phản hồi (HttpServletResponse), «handler» (Object).
   * Trả về «boolean» với các giá trị trực tiếp như «true».
   * Điểm dừng trong thân hàm gồm «(!(handler instanceof HandlerMethod method)) → trả về sớm», «(feature == Feature.ROOM_DEPOSIT && (plans.has(auth.getCurrentUser().getUserId(), Feature.E_INVOICE))) → trả về sớm».
   */
  @Override public boolean preHandle(HttpServletRequest request,HttpServletResponse response,Object handler){
   if(!(handler instanceof HandlerMethod method))return true;
   String controller=org.springframework.util.ClassUtils.getUserClass(method.getBeanType()).getSimpleName(),action=method.getMethod().getName();
   Feature feature=null;
   if(controller.equals("HostRoomSheetController")&&!Set.of("disconnect","state").contains(action))feature=Feature.SHEET_SYNC;
   if(controller.equals("RoomDepositController")&&Set.of("inspect","select","setup","accounts","sync").contains(action))feature=Feature.ROOM_DEPOSIT;
   if(!Set.of("GET","HEAD","OPTIONS").contains(request.getMethod())){
    if(Set.of("UtilityModuleController","RoomUtilityController").contains(controller))feature=Feature.UTILITY_BILLING;
    if(controller.equals("RoomBillingController")&&!Set.of("payment","cancel","approveProof","rejectProof").contains(action))feature=Feature.E_INVOICE;
    if(controller.equals("HostInvoicePaymentSettingsController")||controller.equals("HostBankAccountController")||controller.equals("HostPropertyPaymentSettingsController")||controller.equals("HostBillingSettingsController")&&!action.equals("assignTransaction"))feature=Feature.E_INVOICE;
    if(controller.equals("InvoicePaymentController")&&action.equals("draftPaymentPreview"))feature=Feature.E_INVOICE;
   }
   if(feature==Feature.ROOM_DEPOSIT && (plans.has(auth.getCurrentUser().getUserId(),Feature.E_INVOICE)))return true;
   if(feature!=null)plans.require(auth.getCurrentUser().getUserId(),feature);
   return true;
  }
 });}
}
