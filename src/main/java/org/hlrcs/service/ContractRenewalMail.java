package org.hlrcs.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.*;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;
import java.net.URI;
import java.time.*;
import java.time.format.DateTimeFormatter;

@Service @RequiredArgsConstructor
public class ContractRenewalMail {
    private final ObjectProvider<JavaMailSender> sender;
    private final BillingEmailService settings;
    @Value("${app.public-base-url:}") private String publicBase;

    public void send(ContractRenewals.MailJob job) throws Exception {
        if(!settings.isConfigured()||!settings.isRecipientAllowed(job.email()))
            throw new IllegalStateException("Renewal email delivery is unavailable");
        var uri=URI.create(publicBase.strip());
        if(!"https".equalsIgnoreCase(uri.getScheme())||uri.getHost()==null||uri.getUserInfo()!=null
                ||uri.getQuery()!=null||uri.getFragment()!=null||isLocal(uri.getHost()))
            throw new IllegalStateException("Configure an HTTPS public base URL for renewal emails");
        String link=publicBase.strip().replaceAll("/+$","")+"/contracts/renewal#token="+job.token();
        String date=job.endDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
        String description="Hợp đồng phòng "+job.roomNumber()+" tại "+job.propertyName()+" hết hạn ngày "+date+".";
        String rules="Bạn có 7 ngày kể từ khi email được gửi để phản hồi. Gia hạn chỉ ghi nhận yêu cầu để chủ trọ hoàn tất hợp đồng mới. "
                +"Nếu chọn Không gia hạn hoặc hết 7 ngày không phản hồi, chủ trọ được phép công khai phòng để nhận lịch xem và cọc cho lượt thuê tiếp theo. "
                +"Hợp đồng hiện tại vẫn có hiệu lực đến ngày hết hạn. Mỗi lời mời chỉ xác nhận một lần.";
        String html="<html><body style='margin:0;background:#f6f8f7;font-family:Arial,sans-serif;color:#172b36'><main style='max-width:600px;margin:24px auto;padding:28px;background:white;border-radius:16px'>"
                +"<h1 style='color:#0D7A6E;font-size:24px'>NestHub · Phản hồi gia hạn</h1><p>"+escape(description)+"</p><p style='line-height:1.7'>"+rules+"</p>"
                +button(link+"&choice=RENEW","Tôi muốn gia hạn","#0D7A6E")+button(link+"&choice=DECLINE","Không gia hạn","#405565")
                +"<p>Liên kết mở trang xác nhận; chỉ mở email hoặc bấm xem liên kết chưa ghi nhận quyết định.</p></main></body></html>";
        var message=sender.getObject().createMimeMessage();var helper=new MimeMessageHelper(message,true,"UTF-8");
        helper.setFrom(settings.effectiveFrom());helper.setTo(job.email());helper.setSubject("NestHub · Xác nhận gia hạn hợp đồng sắp hết hạn");
        helper.setText(description+"\n\n"+rules+"\n\nPhản hồi: "+link,html);sender.getObject().send(message);
    }
    private static String escape(String text){return HtmlUtils.htmlEscape(text);}
    private static String button(String url,String label,String color){return "<a href='"+escape(url)+"' style='display:inline-block;margin:8px 8px 8px 0;padding:14px 18px;color:white;background:"+color+";border-radius:10px;text-decoration:none'>"+label+"</a>";}
    private static boolean isLocal(String host){return host.equalsIgnoreCase("localhost")||host.equals("::1")||host.startsWith("127.")||host.startsWith("192.168.")||host.startsWith("10.")||host.endsWith(".localhost");}
}
