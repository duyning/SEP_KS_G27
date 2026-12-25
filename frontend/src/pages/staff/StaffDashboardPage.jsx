/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Màn hình hoặc route cho vận hành · tổng quan.
 * Phụ thuộc nội bộ gồm «OperationsLink.jsx», «StaffUI.jsx», «MotionUI.jsx», «useCommunityLive.js», «AuthContext.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffDashboardPage», «selectFilter».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffDashboardPage.jsx · F00523 · docs/modules/M07.md. Mở qua /staff, /admin/operations. STAFF, ADMIN, ADMIN.
 */
import Link from '../../components/OperationsLink.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, MessageSquare, RefreshCw, ShieldAlert, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { StaffLoadState, StaffMetric, staffDate, useStaffLoad } from '../../components/StaffUI.jsx';
import PropertyReportReviewModal from '../../components/staff/PropertyReportReviewModal.jsx';
import useCommunityLive from '../../components/useCommunityLive.js';

const types = { PROPERTY: 'Nhà trọ', SERVICE: 'Hồ sơ dịch vụ', REPORT: 'Báo cáo', COMMUNITY: 'Cộng đồng', SUPPORT: 'Hỗ trợ' };
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «state.loading || state.error», «params.get('view') === 'content-moderation'», «params.get('view') === 'feedback-verification'».
 * Điểm gọi chính gồm «useAuth», «useStaffLoad», «useCommunityLive», «useSearchParams», «useState», «params.get».
 * Trả về cây giao diện cho React render.
 */
export default function StaffDashboardPage() {
  const { user } = useAuth();
  const state = useStaffLoad('dashboard');
  useCommunityLive('posts', state.reload);
  const [params, setParams] = useSearchParams();
  /* Trạng thái «filter» được cập nhật qua «setFilter». K03177 · Nơi đặt lại gồm selectFilter. */
  const [filter, setFilter] = useState('ALL');
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «params.has('view')».
   * Nhận «type» · loại từ bên gọi.
   * Điểm gọi chính gồm «params.has».
   * Các lời gọi cập nhật gồm «setFilter», «setParams».
   * H02534 nhận thao tác từ E03530, E03531.
   */
  const selectFilter = type => { setFilter(type); if (params.has('view')) setParams({}); };
  const activeReportId = /^\d+$/.test(params.get('reportId') || '') ? Number(params.get('reportId')) : null;
  const openPropertyReport = id => {
    const next = new URLSearchParams(params);
    next.set('reportId', String(id));
    setParams(next);
  };
  const closePropertyReport = () => {
    const next = new URLSearchParams(params);
    next.delete('reportId');
    setParams(next, { replace: true });
  };
  const extractReportId = link => {
    if (!link) return null;
    const match = String(link).match(/[?&]reportId=(\d+)/);
    return match ? Number(match[1]) : null;
  };
  if (state.loading || state.error) return <div className="sw-page"><StaffLoadState state={state} /></div>;
  const data = state.data;
  const queryFilter = params.get('view') === 'content-moderation' ? 'REPORT' : params.get('view') === 'feedback-verification' ? 'FEEDBACK' : filter;
  const queue = data.queue.filter(item => queryFilter === 'ALL' || item.type === queryFilter);
  const metrics = [
    ['Xác minh đang chờ', data.pendingVerifications, 'Cần thẩm định', Building2, 'teal', 'PROPERTY'],
    ['Tin chờ kiểm duyệt', data.pendingReports, 'Báo cáo vi phạm', ShieldAlert, 'blue', 'REPORT'],
    ['Đánh giá chờ xác minh', data.pendingFeedback, 'Chưa có quy trình xác minh đánh giá', Star, 'violet', 'FEEDBACK'],
    ['Yêu cầu hỗ trợ', data.pendingSupport, 'Đang cần trợ giúp', MessageSquare, 'amber', 'SUPPORT'],
  ];
  return <div className="sw-page">
    <div className="sw-metrics">{metrics.map(([label, value, hint, Icon, tone, type]) => <StaffMetric key={type} label={label} value={value} hint={hint} icon={Icon} tone={tone}>{type === 'PROPERTY' ? <Link /* «Xem danh sách» · Đích «/staff/verifications» · hiển thị phụ thuộc nhánh của type === 'PROPERTY'. E03529. */ to="/staff/verifications">Xem danh sách<ArrowRight size={14} /></Link> : <MotionButton disabled={value == null} /* «Xem hàng đợi» · khóa khi value == null · hiển thị phụ thuộc nhánh của type === 'PROPERTY' · xét params.has('view') · cập nhật qua setFilter, setParams. E03530 → H02534. */ onClick={() => selectFilter(type)}>Xem hàng đợi<ArrowRight size={14} /></MotionButton>}</StaffMetric>)}</div>
    <div className="sw-dashboard-grid"><div><section className="sw-panel"><div className="sw-panel-title"><h3>Hàng đợi công việc cần xử lý</h3><span className="sw-count">{data.queue.length} việc</span></div><div className="sw-tabs" role="group" aria-label="Loại công việc">{[['ALL','Tất cả'], ...Object.entries(types)].map(([type,label]) => <MotionButton key={type} className={queryFilter === type ? 'active' : ''} /* «( )» · xét params.has('view') · cập nhật qua setFilter, setParams. E03531 → H02534. */ onClick={() => selectFilter(type)} aria-pressed={queryFilter === type}>{label} ({data.queue.filter(item => type === 'ALL' || item.type === type).length})</MotionButton>)}</div>
      <div className="sw-queue">{queue.map(item => {
        const inlineReportId = extractReportId(item.detailLink);
        return <article className="sw-task" key={item.key}><header><span className={`sw-type ${item.type.toLowerCase()}`}>{types[item.type] || item.type}</span><time>{staffDate(item.createdAt)}</time></header><h4>{item.title}</h4><p>Người gửi: {item.requester || 'Chưa cập nhật'}</p><blockquote><span>{item.description || 'Chưa có nội dung mô tả.'}</span></blockquote><footer><span className="sw-status pending">{item.status === 'IN_PROGRESS' ? 'Đang xử lý' : 'Chờ xử lý'}</span>{inlineReportId ? <MotionButton type="button" className="sw-primary small" onClick={() => openPropertyReport(inlineReportId)}>Xử lý ngay<ArrowRight size={14} /></MotionButton> : item.detailLink ? <Link className="sw-primary small" /* «Xử lý ngay» · Đích theo to · hiển thị phụ thuộc nhánh của item.detailLink. E03532. */ to={item.detailLink}>Xử lý ngay<ArrowRight size={14} /></Link> : <MotionButton className="sw-primary small" disabled title="Trang xử lý của phân hệ này chưa được kết nối dữ liệu thật">Xử lý ngay<ArrowRight size={14} /></MotionButton>}</footer></article>;
      })}{!queue.length && <p className="sw-empty">{queryFilter === 'FEEDBACK' ? 'Chưa có dữ liệu trạng thái xác minh đánh giá trong hệ thống.' : 'Không có công việc chờ xử lý trong nhóm này.'}</p>}</div></section>
      <section className="sw-panel sw-recent" id="staff-history"><h3>Công việc đã xử lý gần đây</h3><div className="sw-table-wrap"><table className="sw-table"><thead><tr><th>Phân loại</th><th>Đối tượng</th><th>Người xử lý</th><th>Quyết định</th><th>Thời gian</th></tr></thead><tbody>{data.activities.map(item => <tr key={item.logId}><td>{item.targetType === 'PROPERTY_REGISTRATION' ? 'Xác minh nhà trọ' : item.targetType === 'PROPERTY_REPORT' ? 'Báo cáo nhà trọ' : item.targetType}</td><td>{item.targetType === 'PROPERTY_REGISTRATION' ? <Link /* «Hồ sơ #» · Đích theo to · hiển thị phụ thuộc nhánh của item.targetType === 'PROPERTY_REGISTRATION'. E03533. */ to={`/staff/verifications/detail?id=${item.targetId}`}>Hồ sơ #{item.targetId}</Link> : item.targetType === 'PROPERTY_REPORT' ? <button type="button" className="sw-link-btn" onClick={() => openPropertyReport(item.targetId)}>Báo cáo #{item.targetId}</button> : `#${item.targetId}`}</td><td>{item.staffName}</td><td>{item.action === 'APPROVED' ? 'Đã phê duyệt' : item.action === 'REJECTED' ? 'Đã từ chối' : item.action === 'RESOLVED' ? 'Đã xử lý' : item.action === 'DISMISSED' ? 'Đã bác báo cáo' : item.action}</td><td>{staffDate(item.createdAt)}</td></tr>)}</tbody></table></div>{!data.activities.length && <p className="sw-empty">Chưa có công việc được ghi nhận.</p>}
      </section>
    </div><aside className="sw-dashboard-aside"><section className="sw-panel"><h3>Tình trạng vận hành</h3><dl className="sw-operations">{[['Nhà trọ đang hoạt động', data.activeProperties], ['Tác vụ đã xử lý', data.processedTasks], ['Tỷ lệ tuân thủ SLA', data.slaPercent == null ? 'Chưa có dữ liệu' : `${data.slaPercent}%`], ['Thời gian phản hồi TB', data.averageResponseHours == null ? 'Chưa có dữ liệu' : `${data.averageResponseHours} giờ`]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section><section className="sw-panel"><h3>Nhật ký hoạt động gần đây</h3><ol className="sw-activity">{data.activities.slice(0,6).map(item => <li key={item.logId}><strong>{item.staffName}: {item.action === 'APPROVED' ? 'Phê duyệt hồ sơ' : item.action === 'REJECTED' ? 'Từ chối hồ sơ' : item.action === 'RESOLVED' ? 'Đã xử lý báo cáo' : item.action === 'DISMISSED' ? 'Đã bác báo cáo' : item.action}</strong><p>{item.note || `${item.targetType} #${item.targetId}`}</p><time>{staffDate(item.createdAt)}</time></li>)}</ol>{!data.activities.length && <p className="sw-empty">Chưa có nhật ký hoạt động.</p>}</section></aside></div>
    <PropertyReportReviewModal reportId={activeReportId} onClose={closePropertyReport} onResolved={() => state.reload?.()} />
  </div>;
}
