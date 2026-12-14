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
@Configuration @RequiredArgsConstructor
public class HostPlanConfiguration implements WebMvcConfigurer {
 private final HostPlanService plans;private final AuthService auth;
 @Override public void addInterceptors(InterceptorRegistry registry){registry.addInterceptor(new HandlerInterceptor(){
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
