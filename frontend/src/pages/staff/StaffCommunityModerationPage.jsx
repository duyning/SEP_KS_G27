/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Màn hình hoặc route cho vận hành · cộng đồng · kiểm duyệt.
 * Phụ thuộc nội bộ gồm «CommunityPostImage.jsx», «CommunityUI.jsx», «OperationsLink.jsx», «Button.jsx», «MotionUI.jsx», «community-prototype.js», «staff-community-view.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «detailUrl», «PostThumb», «Category», «Status», «StaffCommunityModerationPage», «change», «actionLabel».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffCommunityModerationPage.jsx · F00522 · docs/modules/M08.md. Mở qua /staff/community, /admin/community. STAFF, ADMIN, ADMIN.
 */
import Link from '../../components/OperationsLink.jsx';
import UIButton from '../../components/common/Button.jsx';
import {useEffect,useState} from 'react';
import { useSearchParams } from 'react-router-dom';
import {Search,RotateCcw,ArrowRight,ImageOff,Users,LoaderCircle,SlidersHorizontal} from 'lucide-react';
import {MotionButton} from '../../components/motion/MotionUI.jsx';
import {useCommunityLoad} from '../../components/CommunityUI.jsx';
import CommunityPostImage from '../../components/CommunityPostImage.jsx';
import {communityDate} from '../../services/community-prototype.js';
import {readModerationFilters,moderationSummary,filterModerationPosts,moderationCategories,moderationStatuses} from '../../services/staff-community-view.js';
import '../../styles/staff-community-prototype.css';
import '../../styles/staff-community-integration.css';

const pageSize=15,categoryClass={ROOM_TRANSFER:'badge-transfer',ROOMMATE:'badge-roommate',SECOND_HAND:'badge-secondhand'},statusClass={PENDING:'badge-amber',NEED_CHANGES:'badge-orange',APPROVED:'badge-emerald',REJECTED:'badge-rose',HIDDEN:'badge-rose'};
/*
 * Xử lý «detailUrl» trong phạm vi vận hành · cộng đồng · kiểm duyệt.
 * Nhận «post» từ bên gọi.
 * Điểm gọi trong mã gồm «StaffCommunityModerationPage».
 * H02526 nhận thao tác từ E03522, E03523, E03524.
 */
const detailUrl=post=>`/staff/community/detail?id=${post.id}`;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «post.images.length».
 * Nhận «{post,className='comm-thumb'}» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function PostThumb({post,className='comm-thumb'}){return <div className={className}>{post.images.length?<CommunityPostImage postId={post.id} image={post.images[0]} images={post.images} defer/>:<ImageOff size={20} aria-label="Chưa có ảnh bài viết"/>}</div>}
/*
 * Trả về cây giao diện cho React render.
 * Nhận «{post}» từ bên gọi.
 */
function Category({post}){return <span className={categoryClass[post.type]}>{post.typeLabel}</span>}
/*
 * Trả về cây giao diện cho React render.
 * Nhận «{post}» từ bên gọi.
 */
function Status({post}){return <span className={`verif-status-badge ${statusClass[post.status]}`}>{post.statusLabel}</span>}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «known&&filters.page>totalPages», «known», «post.status==='PENDING'».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [known,filters.page,totalPages,params,setParams]».
 * Điểm gọi chính gồm «useCommunityLoad», «useSearchParams», «readModerationFilters», «useState», «moderationSummary», «filterModerationPosts».
 * Các lời gọi cập nhật gồm «setParams».
 * Trả về cây giao diện cho React render.
 */
export default function StaffCommunityModerationPage(){
 const state=useCommunityLoad('moderation'),[params,setParams]=useSearchParams(),filters=readModerationFilters(params),posts=state.data||[];
 /* Trạng thái «filtersOpen» được cập nhật qua «setFiltersOpen». */
 const [filtersOpen,setFiltersOpen]=useState(false);
 const stats=moderationSummary(posts),filtered=filterModerationPosts(posts,filters),totalPages=Math.max(1,Math.ceil(filtered.length/pageSize)),page=Math.min(filters.page,totalPages),rows=filtered.slice((page-1)*pageSize,page*pageSize),known=!state.loading&&!state.error;
 useEffect(()=>{document.title='Kiểm duyệt cộng đồng | NestHub Staff';},[]);
 /* Hiệu ứng liên quan đến «next.set», «String», «setParams» khi phụ thuộc thay đổi, gồm «known», «filters.page», «totalPages», «params», «setParams». */
 useEffect(()=>{if(known&&filters.page>totalPages){const next=new URLSearchParams(params);next.set('page',String(totalPages));setParams(next,{replace:true});}},[known,filters.page,totalPages,params,setParams]);
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1», «!('page' in values)».
  * Nhận «values» từ bên gọi.
  * Điểm gọi chính gồm «next.delete», «next.set», «String».
  * Các lời gọi cập nhật gồm «setParams».
  * H02531 nhận thao tác từ E03513, E03514, E03515.
  */
 function change(values){const next=new URLSearchParams(params);for(const [key,value] of Object.entries(values)){if(!value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1)next.delete(key);else next.set(key,String(value));}if(!('page' in values))next.delete('page');setParams(next,{replace:Object.keys(values).length===1&&'q' in values});}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «post.status==='PENDING'».
  * Nhận «post» từ bên gọi.
  * Điểm gọi trong mã gồm «StaffCommunityModerationPage».
  * H02532 được tham chiếu từ StaffCommunityModerationPage.
  */
 const actionLabel=post=>post.status==='PENDING'?'Kiểm duyệt':'Xem chi tiết';
 const extraFilterCount=Number(filters.category!=='ALL')+Number(filters.sort!=='newest')
  +Number(['APPROVED','REJECTED','HIDDEN'].includes(filters.status));
 const metrics=[['ALL','blue','Tổng bài viết','📁',stats.total,'Tất cả trạng thái','kpiTotalCount'],['PENDING','amber','Chờ kiểm duyệt','⏳',stats.pending,'Ưu tiên xử lý','kpiPendingCount'],['NEED_CHANGES','purple','Cần chỉnh sửa','✏️',stats.needsChanges,'Chờ tác giả sửa','kpiNeedChangesCount'],['PROCESSED','teal','Đã xử lý','✓',stats.processed,'Đã duyệt, từ chối hoặc ẩn','kpiProcessedCount']];
 return <div className="staff-community-prototype">
  {state.refreshing&&<p className="staff-community-refresh-status" role="status"><LoaderCircle className="spin" size={16}/>Đang cập nhật danh sách; dữ liệu hiện tại vẫn được giữ.</p>}
  {state.refreshError&&<div className="staff-community-refresh-status staff-community-refresh-status--error" role="alert"><span>Không thể cập nhật danh sách: {state.refreshError}</span><MotionButton type="button" /* «Thử lại» · hiển thị phụ thuộc state.refreshError. E03512. */ onClick={state.reload}>Thử lại</MotionButton></div>}
  <section className="staff-kpi-grid" aria-label="Thống kê bài viết cộng đồng">{metrics.map(([status,color,label,icon,count,hint,id])=><MotionButton type="button" key={status} className={`kpi-card kpi-${color}`} aria-label={`Lọc ${label}, ${known ? count : "đang tải số lượng"}`} aria-pressed={filters.status===status} disabled={!known} /* khóa khi !known · xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03513 → H02531. */ onClick={()=>change({status})}><span className="kpi-header"><span className="kpi-title">{label}</span><span className="kpi-icon-badge" aria-hidden="true">{icon}</span></span><span className="kpi-body"><span className="kpi-number" id={id}>{known?count:'—'}</span><span className="kpi-hint">{hint}</span></span></MotionButton>)}</section>
  <div className="category-summary-bar"><span className="category-summary-item">Chờ duyệt theo loại:</span>{moderationCategories.slice(1).map(([key,label])=><UIButton type="button" className="category-summary-item moderation-category-button" key={key} disabled={!known} /* khóa khi !known · xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03514 → H02531. */ onClick={()=>change({category:key,status:'PENDING'})}><span className={categoryClass[key]}>{label}</span><strong>{known?stats.pendingByType[key]:'—'}</strong></UIButton>)}</div>
  <div className="verif-toolbar"><div className="verif-search-box"><Search className="search-icon" size={16}/><label className="moderation-sr-only" htmlFor="inputSearchPost">Tìm bài viết, tác giả hoặc vị trí</label><input type="search" id="inputSearchPost" className="verif-search-input" maxLength={200} placeholder="Tìm theo tiêu đề bài viết, tác giả, vị trí..." value={filters.q} /* «Tìm theo tiêu đề bài viết, tác giả, vị trí...» · xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03515 → H02531. */ onChange={e=>change({q:e.target.value})}/></div>
   <UIButton type="button" className="btn-reset-filters moderation-filter-toggle" aria-expanded={filtersOpen}
     aria-controls="moderationFilters" /* «Bộ lọc» · cập nhật qua setFiltersOpen. E03516. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setFiltersOpen(open=>!open)}>
    <SlidersHorizontal size={16} aria-hidden="true"/>Bộ lọc{extraFilterCount>0&&<span className="moderation-filter-count">{extraFilterCount}</span>}
   </UIButton>
   <div className="verif-filter-group" id="moderationFilters" data-open={filtersOpen}><label className="moderation-sr-only" htmlFor="selectFilterCategory">Lọc loại bài</label><select id="selectFilterCategory" className="verif-select" value={filters.category} /* xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03517 → H02531. */ onChange={e=>change({category:e.target.value})}>{moderationCategories.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><label className="moderation-sr-only" htmlFor="selectFilterStatus">Lọc trạng thái</label><select id="selectFilterStatus" className="verif-select" value={filters.status} /* xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03518 → H02531. */ onChange={e=>change({status:e.target.value})}>{moderationStatuses.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><label className="moderation-sr-only" htmlFor="selectSortOrder">Sắp xếp</label><select id="selectSortOrder" className="verif-select" value={filters.sort} /* xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03519 → H02531. */ onChange={e=>change({sort:e.target.value})}><option value="newest">Mới nhất trước</option><option value="oldest">Cũ nhất trước (FIFO)</option></select><MotionButton type="button" id="btnResetFilters" className="btn-reset-filters" /* «Đặt lại» · cập nhật qua setParams. E03520. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setParams({})}><RotateCcw size={14}/>Đặt lại</MotionButton></div><div className="verif-results-count" id="resultsCount" aria-live="polite">Hiển thị <strong>{known?filtered.length:'—'}</strong> bài viết</div></div>
  {state.loading&&<div className="verif-empty-state" role="status"><LoaderCircle className="spin"/><p>Đang tải danh sách bài viết...</p></div>}
  {state.error&&<div className="verif-empty-state" role="alert"><h2>Không thể tải bài viết</h2><p>{state.error}</p><MotionButton className="btn-staff-primary" /* «Thử lại» · hiển thị phụ thuộc state.error. E03521. */ onClick={state.reload}>Thử lại</MotionButton></div>}
  {known&&!!rows.length&&<><div className="table-responsive" id="tableContainer"><table className="staff-table" id="tableCommunityPosts"><thead><tr>{['BÀI VIẾT','LOẠI','TÁC GIẢ','NGÀY GỬI','TRẠNG THÁI','THAO TÁC'].map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead><tbody id="tbodyCommunityPosts">{rows.map(post=><tr key={post.id} data-id={post.id}><td><div className="comm-post-cell"><PostThumb post={post}/><div className="comm-post-info"><Link /* «post.title» · Đích theo to · hiển thị phụ thuộc known&&!!rows.length. E03522 → H02526. */ to={detailUrl(post)} className="comm-post-title" title={post.title}>{post.title}</Link><span className="comm-post-loc">📍 {post.location||'Chưa cập nhật vị trí'}</span></div></div></td><td><Category post={post}/></td><td><div className="comm-author-cell"><span className="comm-author-avatar-fallback">{post.authorName.charAt(0).toUpperCase()}</span><div><div className="comm-author-name">{post.authorName}</div><div className="comm-author-role">Thành viên cộng đồng</div></div></div></td><td><time className="verif-time-tag" dateTime={post.createdAt}>{communityDate(post.createdAt)}</time></td><td><Status post={post}/></td><td><Link /* Đích theo to · hiển thị phụ thuộc known&&!!rows.length. E03523 → H02526. */ to={detailUrl(post)} className={`comm-action-btn${post.status==='PENDING'?' comm-action-btn--review':''}`} aria-label={`${actionLabel(post)}: ${post.title}`}>{actionLabel(post)}<ArrowRight size={14}/></Link></td></tr>)}</tbody></table></div>
   <div id="mobileCommunityPosts">{rows.map(post=><article className="comm-mobile-card" key={post.id} data-id={post.id}><div className="comm-mobile-card-top"><PostThumb post={post} className="comm-mobile-card-thumb"/><div className="comm-mobile-card-details"><Category post={post}/><h2><Link /* Đích theo to · hiển thị phụ thuộc known&&!!rows.length. E03524 → H02526. */ to={detailUrl(post)}>{post.title}</Link></h2><p>Tác giả: <strong>{post.authorName}</strong></p></div></div><div className="comm-mobile-card-meta"><div><Status post={post}/><time dateTime={post.createdAt}>{communityDate(post.createdAt)}</time></div><Link /* Đích theo to · hiển thị phụ thuộc known&&!!rows.length. E03525 → H02526. */ to={detailUrl(post)} className={`comm-action-btn${post.status==='PENDING'?' comm-action-btn--review':''}`} aria-label={`${actionLabel(post)}: ${post.title}`}>{actionLabel(post)}<ArrowRight size={14}/></Link></div></article>)}</div>
  </>}
  {known&&!rows.length&&<div className="verif-empty-state" id="emptyStateCommunity" role="status"><Users size={40}/><h2 className="empty-title">Không có bài viết cộng đồng nào phù hợp</h2><p className="empty-desc">Hiện tại không có bài viết nào phù hợp với bộ lọc đã chọn.</p><MotionButton type="button" className="btn-staff-primary" /* «Xem tất cả bài viết» · hiển thị phụ thuộc known&&!rows.length · xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03526 → H02531. */ onClick={()=>change({q:'',category:'ALL',status:'ALL'})}>Xem tất cả bài viết</MotionButton></div>}
  {known&&!!filtered.length&&<nav className="verif-pagination" id="paginationControls" aria-label="Phân trang kiểm duyệt"><span className="pagination-info">Trang {page} / {totalPages} · {Math.min((page-1)*pageSize+1,filtered.length)}–{Math.min(page*pageSize,filtered.length)} / {filtered.length} bài viết</span><div><MotionButton type="button" className="btn-staff-secondary" disabled={page<=1} /* «Trang trước» · khóa khi page<=1 · hiển thị phụ thuộc known&&!!filtered.length · xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03527 → H02531. */ onClick={()=>change({page:page-1})}>Trang trước</MotionButton><MotionButton type="button" className="btn-staff-secondary" disabled={page>=totalPages} /* «Trang tiếp» · khóa khi page>=totalPages · hiển thị phụ thuộc known&&!!filtered.length · xét !value||key==='category'&&value==='ALL'||key==='sort'&&value==='newest'||key==='page'&&value===1 · cập nhật qua setParams. E03528 → H02531. */ onClick={()=>change({page:page+1})}>Trang tiếp</MotionButton></div></nav>}
  <footer className="staff-footer"><span>© 2026 NestHub — Hệ thống Kiểm định Nhà trọ &amp; Cộng đồng Hòa Lạc.</span><span>Chỉ bài đã phê duyệt được hiển thị công khai.</span></footer>
 </div>;
}
