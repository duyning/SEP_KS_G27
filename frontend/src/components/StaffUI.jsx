/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý vận hành.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «Button.jsx», «AuthContext.jsx», «staff.js», «staff-workspace.css».
 * Được tham chiếu từ «VerificationDetailSections.jsx», «StaffDashboardPage.jsx», «StaffPropertyVerificationDetailPage.jsx», «StaffPropertyVerificationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «staffDate», «StaffStatus», «useStaffLoad», «reload», «deny», «replace», «StaffLoadState».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffUI.jsx · F00262 · docs/modules/M04.md.
 */
import UIButton from './common/Button.jsx';
import { useEffect, useState } from 'react';
import { ImageOff, LoaderCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { staffApi } from '../services/staff.js';
import { StateView } from './PortalUI.jsx';
import '../styles/staff-workspace.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value && !Number.isNaN(new Date(value).getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «getTime», «toLocaleString».
 * H01112 được tham chiếu từ VerificationDocuments, VerificationHistory.
 */
export const staffDate = value => value && !Number.isNaN(new Date(value).getTime()) ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : 'Chưa cập nhật';
export const verificationLabels = { PENDING: 'Chờ xác minh', NEEDS_SUPPLEMENT: 'Cần bổ sung', APPROVED: 'Đã phê duyệt', REJECTED: 'Đã từ chối' };
/*
 * Điểm gọi chính gồm «status.toLowerCase».
 * Nhận «{ status }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function StaffStatus({ status }) { return <span className={`sw-status ${status.toLowerCase()}`}>{verificationLabels[status] || status}</span>; }
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted».
 * Nhận «type» · loại, «id» · định danh từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [type, id, revision, user?.userId]».
 * Điểm gọi chính gồm «useAuth», «useState», «catch», «then», «staffApi.type».
 * Các lời gọi cập nhật gồm «setState».
 * H01114 được tham chiếu từ StaffDashboardPage, StaffPropertyVerificationDetailPage.
 */
export function useStaffLoad(type, id) {
  const { user } = useAuth();
  /* Trạng thái «revision» được cập nhật qua «setRevision». K01221 · Nơi đặt lại gồm reload. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «state» được cập nhật qua «setState» trong «useStaffLoad». K01222 · Nơi đặt lại gồm useStaffLoad, deny, replace. */
  const [state, setState] = useState({ loading: true, data: null, error: '' });
  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «type», «id», «revision», «user.userId». Hàm trả về phụ trách dọn dẹp. K01223 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, data: null, error: '' });
    staffApi[type](controller.signal, id).then(data => { if (!controller.signal.aborted) setState({ loading: false, data, error: '' }); })
      .catch(error => { if (!controller.signal.aborted) setState({ loading: false, data: null, error: error.message, errorStatus: error.status }); });
    return () => controller.abort();
  }, [type, id, revision, user?.userId]);
  return { ...state, /* Xử lý «reload» trong phạm vi vận hành. Các lời gọi cập nhật gồm «setRevision». */ reload: () => setRevision(value => value + 1), /* Xử lý «deny» trong phạm vi vận hành. Nhận «error» từ bên gọi. Các lời gọi cập nhật gồm «setState». */ deny: error => setState({loading:false,data:null,error:error.message,errorStatus:error.status}), /* Xử lý «replace» trong phạm vi vận hành. Nhận «data» từ bên gọi. Các lời gọi cập nhật gồm «setState». */ replace: data => setState({ loading: false, error: '', data }) };
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «state.loading», «[403,404].includes(state.errorStatus)».
 * Nhận «{ state }» từ bên gọi.
 * Điểm gọi chính gồm «includes».
 */
export function StaffLoadState({ state }) { return state.loading ? <StateView kind="loading" /> : <StateView kind="error" message={[403,404].includes(state.errorStatus) ? 'Hồ sơ không tồn tại hoặc bạn không còn quyền truy cập theo phân công. Vui lòng quay lại danh sách hoặc tải lại.' : state.error}><UIButton className="p-button" /* «Thử lại» · hiển thị phụ thuộc nhánh của state.loading. E01187. */ onClick={state.reload}>Thử lại</UIButton></StateView>; }
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!fileId», «!controller.signal.aborted», «url».
 * Nhận «{ registrationId, fileId, name }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [registrationId, fileId]».
 * Điểm gọi chính gồm «useState», «Boolean», «catch», «then», «staffApi.file», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setUrl», «setLoading».
 */
export function StaffThumbnail({ registrationId, fileId, name }) {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «StaffThumbnail». */
  const [url, setUrl] = useState('');
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «StaffThumbnail». */
  const [loading, setLoading] = useState(Boolean(fileId));
  /* Hiệu ứng liên quan đến «setUrl», «setLoading», «Boolean» khi phụ thuộc thay đổi, gồm «registrationId», «fileId». Hàm trả về phụ trách dọn dẹp. K01226 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    setUrl('');
    setLoading(Boolean(fileId));
    if (!fileId) return;
    const controller = new AbortController();
    let local;
    staffApi.file(registrationId, fileId, controller.signal).then(blob => { if (!controller.signal.aborted) { local = URL.createObjectURL(blob); setUrl(local); setLoading(false); } }).catch(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => { controller.abort(); if (local) URL.revokeObjectURL(local); };
  }, [registrationId, fileId]);
  return url ? <img className="sw-thumbnail" src={url} alt={name} /* hiển thị phụ thuộc nhánh của url · cập nhật qua setUrl. E01188. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setUrl('')} /> : <span className="sw-thumbnail sw-no-image" aria-label={loading ? 'Đang tải ảnh' : fileId ? 'Không tải được ảnh' : 'Chưa có ảnh'}>{loading ? <LoaderCircle size={23} className="spin" /> : <ImageOff size={23} />}</span>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value == null».
 * Nhận «{ label, value, hint, icon: Icon, tone = 'teal', children }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function StaffMetric({ label, value, hint, icon: Icon, tone = 'teal', children }) {
  return <article className={`sw-metric ${tone}`}><div><h3>{label}</h3><span className="sw-metric-icon"><Icon size={19} /></span></div><strong>{value == null ? '—' : value}</strong><span className="sw-metric-hint">{hint}</span>{children && <footer>{children}</footer>}</article>;
}
