/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp các thao tác vận hành · cộng đồng cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «StaffCommunityModerationPage.jsx», «staff-community-view.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «normalize», «readModerationFilters», «moderationSummary», «filterModerationPosts».
 * staff-community-view.js · F00628 · docs/modules/M08.md.
 */
export const moderationCategories=[['ALL','Tất cả loại bài'],['ROOM_TRANSFER','Nhượng phòng'],['ROOMMATE','Tìm người ở ghép'],['SECOND_HAND','Đồ cũ sinh viên']];
export const moderationStatuses=[['ALL','Tất cả trạng thái'],['PENDING','Chờ kiểm duyệt'],['NEED_CHANGES','Cần chỉnh sửa'],['PROCESSED','Đã xử lý'],['APPROVED','Đã phê duyệt'],['REJECTED','Đã từ chối'],['HIDDEN','Đã bị ẩn']];
/*
 * Điểm gọi chính gồm «toLowerCase», «replace», «normalize», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «filterModerationPosts».
 * H03474 được tham chiếu từ filterModerationPosts.
 */
const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «moderationCategories.some(([key])=>key===params.get('category'))», «moderationStatuses.some(([key])=>key===params.get('status'))», «params.get('sort')==='oldest'».
 * Nhận «params» từ bên gọi.
 * Điểm gọi chính gồm «Number», «params.get», «slice», «moderationCategories.some», «moderationStatuses.some».
 * H03475 được tham chiếu từ StaffCommunityModerationPage.
 */
export function readModerationFilters(params){const raw=Number(params.get('page')||1);return {q:(params.get('q')||'').slice(0,200),category:moderationCategories.some(([key])=>key===params.get('category'))?params.get('category'):'ALL',status:moderationStatuses.some(([key])=>key===params.get('status'))?params.get('status'):'PENDING',sort:params.get('sort')==='oldest'?'oldest':'newest',page:Number.isSafeInteger(raw)&&raw>0?raw:1};}
/*
 * Điểm gọi chính gồm «posts.filter», «includes», «map», «moderationCategories.slice».
 * Nhận «posts» từ bên gọi.
 * H03476 được tham chiếu từ StaffCommunityModerationPage.
 */
export function moderationSummary(posts){return {total:posts.length,pending:posts.filter(p=>p.status==='PENDING').length,needsChanges:posts.filter(p=>p.status==='NEED_CHANGES').length,processed:posts.filter(p=>['APPROVED','REJECTED','HIDDEN'].includes(p.status)).length,pendingByType:Object.fromEntries(moderationCategories.slice(1).map(([key])=>[key,posts.filter(p=>p.type===key&&p.status==='PENDING').length]))};}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «sort==='oldest'».
 * Nhận «posts», «{q='',category='ALL',status='PENDING',sort='newest'}={}» từ bên gọi.
 * Điểm gọi chính gồm «normalize», «q.trim», «sort», «posts.filter», «includes», «Date.parse».
 * H03477 được tham chiếu từ StaffCommunityModerationPage.
 */
export function filterModerationPosts(posts,{q='',category='ALL',status='PENDING',sort='newest'}={}){
 const text=normalize(q.trim());return posts.filter(post=>(category==='ALL'||post.type===category)&&(status==='ALL'||status==='PROCESSED'&&['APPROVED','REJECTED','HIDDEN'].includes(post.status)||post.status===status)&&(!text||normalize(`${post.title} ${post.authorName} ${post.location||''}`).includes(text))).sort((a,b)=>((Date.parse(a.createdAt)||0)-(Date.parse(b.createdAt)||0))*(sort==='oldest'?1:-1)||b.id-a.id);
}
