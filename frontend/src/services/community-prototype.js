/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «CommunityFeedCard.jsx», «CommunityPrototype.jsx», «CommunityPage.jsx», «StaffCommunityModerationPage.jsx», «community-feed.js», «community-prototype.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «paginateCommunityPosts», «normalize», «communityZone», «filterCommunityPosts», «communityDate».
 * community-prototype.js · F00559 · docs/modules/M08.md.
 */
export const communityCategories=[['ALL','🌐','Tất cả'],['ROOM_TRANSFER','🏠','Nhượng phòng'],['ROOMMATE','👥','Tìm người ở ghép'],['SECOND_HAND','📦','Đồ cũ sinh viên']];
export const communityZones=[['all','Tất cả khu vực Hòa Lạc'],['tan-xa','Tân Xã (Gần ĐH FPT)'],['thach-hoa','Thạch Hòa (Gần ĐHQG, Chợ)'],['binh-yen','Bình Yên (Khu yên tĩnh)'],['cnc','Khu CNC Hòa Lạc'],['khac','Khu vực khác']];
export const communitySorts=[['newest','Bài đăng mới nhất'],['oldest','Bài đăng cũ nhất'],['price-asc','Giá từ thấp đến cao'],['price-desc','Giá từ cao đến thấp']];
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isSafeInteger(requested)&&requested>0».
 * Nhận «posts», «rawPage=1», «pageSize=8» từ bên gọi.
 * Điểm gọi chính gồm «Number», «posts.slice».
 */
export function paginateCommunityPosts(posts,rawPage=1,pageSize=8){
 const totalPages=Math.max(1,Math.ceil(posts.length/pageSize));
 const requested=Number(rawPage),page=Number.isSafeInteger(requested)&&requested>0?Math.min(requested,totalPages):1;
 return {page,totalPages,items:posts.slice((page-1)*pageSize,page*pageSize)};
}
/*
 * Điểm gọi chính gồm «toLowerCase», «replace», «normalize», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «communityZone», «filterCommunityPosts».
 * H02714 được tham chiếu từ communityZone, filterCommunityPosts.
 */
const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value.includes('tan xa')», «value.includes('thach hoa')», «value.includes('binh yen')».
 * Nhận «location» từ bên gọi.
 * Điểm gọi chính gồm «normalize», «value.includes», «test».
 * Điểm gọi trong mã gồm «filterCommunityPosts».
 * H02715 được tham chiếu từ filterCommunityPosts.
 */
export function communityZone(location){const value=normalize(location);return value.includes('tan xa')?'tan-xa':value.includes('thach hoa')?'thach-hoa':value.includes('binh yen')?'binh-yen':/cong nghe cao|khu cnc/.test(value)?'cnc':'khac'}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «sort.startsWith('price-')», «a.price==null&&b.price!=null», «a.price!=null&&b.price==null».
 * Nhận «posts», «{category='ALL',q='',location='all',sort='newest'}={}» từ bên gọi.
 * Điểm gọi chính gồm «normalize», «q.trim», «sort», «posts.filter», «includes», «communityZone».
 */
export function filterCommunityPosts(posts,{category='ALL',q='',location='all',sort='newest'}={}){
 const text=normalize(q.trim());
 return posts.filter(post=>(category==='ALL'||post.type===category)&&(!text||normalize(`${post.title} ${post.content} ${post.location} ${post.authorName}`).includes(text))&&(location==='all'||communityZone(post.location)===location))
  .sort((a,b)=>{
   if(sort.startsWith('price-')){if(a.price==null&&b.price!=null)return 1;if(a.price!=null&&b.price==null)return -1;if(a.price!=null&&b.price!=null&&a.price!==b.price)return sort==='price-asc'?a.price-b.price:b.price-a.price;}
   const difference=(Date.parse(a.createdAt)||0)-(Date.parse(b.createdAt)||0);return(sort==='oldest'?difference:-difference)||b.id-a.id;
  });
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isNaN(date.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «date.getTime», «date.toLocaleString».
 * H02717 được tham chiếu từ CommunityPrototype, StaffCommunityModerationPage.
 */
export function communityDate(value){const date=new Date(value);return Number.isNaN(date.getTime())?'Chưa cập nhật thời gian':date.toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}
