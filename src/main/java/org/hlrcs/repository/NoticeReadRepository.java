/*
 * Module Thông báo và realtime · Backend Spring Boot.
 * Khai báo phép truy cập dữ liệu cho thông báo trong tầng repository.
 * Phụ thuộc nội bộ gồm «NoticeService.java».
 * Được tham chiếu từ «NoticeService.java». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «NoticeReadRepository», «counts», «page».
 * NoticeReadRepository.java · F01653 · docs/modules/M10.md.
 */
package org.hlrcs.repository;

import lombok.RequiredArgsConstructor;
import org.hlrcs.service.NoticeService.Item;
import org.springframework.jdbc.core.namedparam.*;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.*;

/* Cổng truy cập dữ liệu thông báo qua Spring Data. */
/** Bounded scalar projection across the two inbox tables; never loads Booking/User entities. */
@Repository @RequiredArgsConstructor
public class NoticeReadRepository {
    private final NamedParameterJdbcTemplate jdbc;
    private static final String COUNTS="""
        select category, count(*) as total, sum(case when is_read=false then 1 else 0 end) as unread
        from (select category,is_read from user_notices where recipient_id=:recipient
              union all select 'VIEWING' as category,is_read from viewing_notifications where recipient_id=:recipient) items
        group by category
        """;
    private static final String ITEMS="""
        select notice_key,category,kind,title,content,quote_text,target_url,reference_id,post_id,comment_id,is_read,created_at from (
            select concat('n',n.id) as notice_key,n.category,n.kind,n.title,n.content,n.quote as quote_text,n.target as target_url,
                   n.reference_id,n.post_id,n.comment_id,n.is_read,n.created_at
            from user_notices n where n.recipient_id=:recipient
            union all
            select concat('v',n.notification_id) as notice_key,'VIEWING' as category,n.event_key as kind,p.name as title,
                   n.content,null as quote_text,
                   case when p.owner_id=:recipient then concat('/host/viewings?id=',b.booking_id) else concat('/bookings?id=',b.booking_id) end as target_url,
                   b.booking_id as reference_id,null as post_id,null as comment_id,n.is_read,n.created_at
            from viewing_notifications n join bookings b on b.booking_id=n.booking_id
            join room_types t on t.room_type_id=b.room_type_id join properties p on p.property_id=t.property_id
            where n.recipient_id=:recipient
        ) items where 1=1
        """;
    /*
     * Thao tác chính đi qua «counts.put», «jdbc.query», «rs.getLong», «rs.getString», «counts.merge».
     * Đầu vào gồm «recipient» (int).
     * Trả về «Map<String, Long>» với các giá trị trực tiếp như «counts».
     * Điểm gọi trong mã gồm «NoticeService.feed», «NoticeService.counts».
     */
    public Map<String,Long> counts(int recipient){
        var counts=new HashMap<String,Long>();counts.put("ALL",0L);counts.put("UNREAD",0L);
        jdbc.query(COUNTS,Map.of("recipient",recipient),rs->{long total=rs.getLong("total"),unread=rs.getLong("unread");counts.put(rs.getString("category"),total);counts.merge("ALL",total,Long::sum);counts.merge("UNREAD",unread,Long::sum);});
        return counts;
    }
    /*
     * Thao tác chính đi qua «sql.append», «parameters.addValue», «kind.isBlank», «keyword.isBlank», «keyword.toLowerCase».
     * Đầu vào gồm «recipient» (int), «category» (String), «kind» (String), «keyword» · từ khóa (String), «before» (LocalDateTime), «tie» (String).
     * Trả về «List<Item>».
     * Điểm gọi trong mã gồm «NoticeService.feed».
     */
    public List<Item> page(int recipient,String category,String kind,String keyword,LocalDateTime before,String tie){
        var parameters=new MapSqlParameterSource("recipient",recipient);var sql=new StringBuilder(ITEMS);
        if("UNREAD".equals(category))sql.append(" and is_read=false");
        else if(!"ALL".equals(category)){sql.append(" and category=:category");parameters.addValue("category",category);}
        if(!kind.isBlank()){sql.append(" and kind=:kind");parameters.addValue("kind",kind);}
        if(!keyword.isBlank()){sql.append(" and lower(concat(coalesce(title,''),' ',coalesce(content,'null'),' #',coalesce(concat(reference_id,''),'null'))) like :keyword escape '!'");parameters.addValue("keyword","%"+keyword.toLowerCase(Locale.ROOT).replace("!","!!").replace("%","!%").replace("_","!_")+"%");}
        if(before!=null){sql.append(" and (created_at<:before or (created_at=:before and notice_key<:tie))");parameters.addValue("before",java.sql.Timestamp.valueOf(before));parameters.addValue("tie",tie);}
        sql.append(" order by created_at desc,notice_key desc limit 21");
        return jdbc.query(sql.toString(),parameters,(rs,index)->new Item(rs.getString("notice_key"),rs.getString("category"),rs.getString("kind"),rs.getString("title"),rs.getString("content"),rs.getString("quote_text"),rs.getString("target_url"),rs.getObject("reference_id",Integer.class),rs.getObject("post_id",Integer.class),rs.getObject("comment_id",Integer.class),rs.getBoolean("is_read"),rs.getTimestamp("created_at").toLocalDateTime()));
    }
}
