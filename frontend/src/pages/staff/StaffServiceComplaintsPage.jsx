/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Màn hình hoặc route cho vận hành · dịch vụ.
 * Phụ thuộc nội bộ gồm «ServiceComplaints.jsx», «StaffServiceListUI.jsx», «Button.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ReportList», «StaffServiceComplaintsPage».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffServiceComplaintsPage.jsx · F00533 · docs/modules/M12.md. Mở qua /staff/service-complaints, /admin/service-complaints. STAFF, ADMIN, ADMIN.
 */
import ServiceComplaints from '../../components/ServiceComplaints.jsx';
import UIButton from '../../components/common/Button.jsx';
import { StaffListIcon as Icon, StaffListPanel, StaffListFilters, StaffListStatus, StaffListOpen, StaffListTag } from '../../components/StaffServiceListUI.jsx';

const statuses = {
  PENDING: ['Chờ xử lý', 'pending'],
  RESOLVED: ['Đã xử lý', 'completed'],
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «loading || error», «value», «loading».
 * Nhận «{ rows, filtered, filter, setFilter, loading, error, refresh, onSelect }» từ bên gọi.
 * Điểm gọi chính gồm «map», «rows.filter», «filtered.map», «toLocaleString».
 * Trả về cây giao diện cho React render.
 */
function ReportList({ rows, filtered, filter, setFilter, loading, error, refresh, onSelect }) {
  return <StaffListPanel title="Báo cáo dịch vụ" description="Theo dõi và xử lý phản ánh từ người dùng" loading={loading} /* «Báo cáo dịch vụ» · điểm xử lý refresh. E03606. */ onReload={refresh}>
    <StaffListFilters value={filter} /* cập nhật qua setFilter. E03607. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={setFilter} options={ [['', ['Tất cả', 'all']], ...Object.entries(statuses)].map(([value, [label, tone]]) => ({ value, label, tone, count: loading || error ? '—' : value ? rows.filter(row => row.status === value).length : rows.length })) } />
    {error && <p role="alert" className="staff-report-error">{error}</p>}
    {loading ? <p role="status" className="staff-report-empty">Đang tải báo cáo…</p> : !error && <>
      {!filtered.length && <div className="staff-report-empty"><span className="staff-report-empty-icon"><Icon /></span><h3>{filter ? 'Chưa có báo cáo ở trạng thái này' : 'Chưa có báo cáo dịch vụ'}</h3><p>{filter ? 'Chọn trạng thái khác để xem các báo cáo hiện có.' : 'Các phản ánh mới từ người dùng sẽ xuất hiện tại đây.'}</p>{filter && <UIButton /* «Xem tất cả báo cáo» · hiển thị phụ thuộc filter · cập nhật qua setFilter. E03608. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setFilter('')}>Xem tất cả báo cáo</UIButton>}</div>}
      <div className="staff-report-cards">{filtered.map(row => {
        const [label, tone] = statuses[row.status] || [row.status, 'pending'];
        return <article className="staff-report-card" key={row.complaintId}>
          <div className="staff-report-card-content"><div className="staff-report-card-heading"><span className="staff-report-id">#{row.complaintId}</span><strong>{row.providerName || row.serviceName}</strong><StaffListStatus label={label} tone={tone} /></div>
            {row.providerName && row.providerName !== row.serviceName && <StaffListTag>{row.serviceName}</StaffListTag>}
            {row.outcome && <p>{row.outcome === 'REMOVE' ? 'Kết quả: Đã gỡ dịch vụ' : 'Kết quả: Không gỡ dịch vụ'}</p>}{row.responseRequested && <p>Đang chờ chủ dịch vụ phản hồi</p>}<p className="staff-report-excerpt">{row.content}</p><time dateTime={row.createdAt}><Icon type="clock" />{new Date(row.createdAt).toLocaleString('vi-VN')}</time>
          </div><StaffListOpen /* «Xem báo cáo» · hiển thị phụ thuộc !error. E03609. */ onClick={() => onSelect(row.complaintId)}>Xem báo cáo</StaffListOpen>
        </article>;
      })}</div>
    </>}
  </StaffListPanel>;
}

/* Trả về cây giao diện cho React render. */
export default function StaffServiceComplaintsPage() {
  return <section className="staff-service-list-page"><h1>Xử lý báo cáo dịch vụ</h1><p>Xem phản ánh và minh chứng, kết luận xử lý hoặc yêu cầu phản hồi khi cần thêm thông tin.</p><ServiceComplaints scope="staff" renderList={props => <ReportList {...props} />} /></section>;
}
