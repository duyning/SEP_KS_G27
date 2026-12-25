/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «PortalUI».
 * Phụ thuộc nội bộ gồm «Button.jsx», «MotionUI.jsx».
 * Được tham chiếu từ «App.jsx», «AccommodationGallery.jsx», «AccommodationRecommendations.jsx», «CollectedPostsFeed.jsx», «CommunityCommentHistoryDialog.jsx», «CommunityCommentReportDialog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ToastProvider», «notify», «useToast», «Modal», «StateView», «StatusBadge», «UnsupportedButton».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PortalUI.jsx · F00206 · docs/modules/M04.md.
 */
import UIButton from './common/Button.jsx';
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Database, LoaderCircle, X } from 'lucide-react';
import { AnimatePresence, MotionButton, MotionDialog, MotionToast } from './motion/MotionUI.jsx';

const ToastContext = createContext(null);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «toast.type === 'error'».
 * Nhận «{ children }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «useRef».
 * Trả về cây giao diện cho React render.
 */
export function ToastProvider({ children }) {
  /* Trạng thái «toast» được cập nhật qua «setToast». K00578 · Nơi đặt lại gồm notify. */
  const [toast, setToast] = useState(null);
  /* Giữ «timer» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const timer = useRef();
  /* Giữ «sequence» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const sequence = useRef(0);
  /* Hiệu ứng liên quan đến «clearTimeout» với danh sách phụ thuộc rỗng. K00581 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => () => clearTimeout(timer.current), []);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!action».
   * Nhận «message», «type = 'success'», «action» từ bên gọi.
   * Điểm gọi chính gồm «clearTimeout».
   * Các lời gọi cập nhật gồm «setToast», «setTimeout».
   */
  const notify = (message, type = 'success', action) => {
    clearTimeout(timer.current); setToast({ message, type, action, id: ++sequence.current });
    if (!action) timer.current = setTimeout(() => setToast(null), 6000);
  };
  return <ToastContext.Provider value={notify}>{children}<AnimatePresence>{toast && <MotionToast key={toast.id} className={`portal-toast ${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>{toast.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}<span>{toast.message}</span>{toast.action && <UIButton className="svc-btn" /* hiển thị phụ thuộc toast.action · cập nhật qua setToast. E00502. */ onClick={() => { setToast(null); toast.action.onClick(); }}>{toast.action.label}</UIButton>}<MotionButton className="p-icon" title="Đóng thông báo" aria-label="Đóng thông báo" /* «Đóng thông báo» · hiển thị phụ thuộc toast · cập nhật qua setToast. E00503. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setToast(null)}><X size={18} /></MotionButton></MotionToast>}</AnimatePresence></ToastContext.Provider>;
}
/* Điểm gọi chính gồm «useContext». H00700 được tham chiếu từ CommunityCommentReportDialog, CommentBody. */
export const useToast = () => useContext(ToastContext);

/*
 * Điểm gọi chính gồm «useId».
 * Nhận «{ title, children, onClose, className = '' }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function Modal({ title, children, onClose, className = '' }) {
  const titleId = useId();
  return <MotionDialog className={`portal-modal ${className}`} aria-labelledby={titleId} /* onCancel của MotionDialog chuyển tới event.preventDefault, onClose. E00504. Tra nơi truyền E00017, E00043. */ onCancel={event => { event.preventDefault(); onClose(); }} /* onClick của MotionDialog chuyển tới onClose. E00505. Tra nơi truyền E00017, E00043. */ onClick={event => { if (event.target === event.currentTarget) onClose(); }}><header><h2 id={titleId}>{title}</h2><MotionButton type="button" className="p-icon" title="Đóng" aria-label="Đóng" /* «Đóng» · điểm xử lý onClose. E00506. Tra nơi truyền E00017, E00043. */ onClick={onClose}><X size={20} /></MotionButton></header>{children}</MotionDialog>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «kind === 'loading'», «kind === 'error'», «kind === 'blocked'».
 * Nhận «{ kind = 'blocked', message, children }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function StateView({ kind = 'blocked', message, children }) {
  const Icon = kind === 'loading' ? LoaderCircle : kind === 'error' ? AlertCircle : Database;
  const title = { blocked: 'Dữ liệu chưa khả dụng', empty: 'Không có kết quả', error: 'Không thể tải dữ liệu', loading: 'Đang tải dữ liệu' }[kind];
  return <div className={`portal-state ${kind}`} role={kind === 'error' ? 'alert' : 'status'}><Icon size={28} className={kind === 'loading' ? 'spin' : ''} /><h3>{title}</h3><p>{message || (kind === 'blocked' ? 'Máy chủ chưa hỗ trợ chức năng này. Dữ liệu và thao tác hiện chưa khả dụng.' : '')}</p>{children}</div>;
}
/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ children, tone = 'neutral' }» từ bên gọi.
 */
export function StatusBadge({ children, tone = 'neutral' }) { return <span className={`p-badge ${tone}`}>{children}</span>; }
/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ children, ...props }» từ bên gọi.
 */
export function UnsupportedButton({ children, ...props }) { return <MotionButton type="button" className="p-button" {...props} disabled title="Chưa có API hỗ trợ">{children}</MotionButton>; }
/*
 * Điểm gọi chính gồm «labels.map».
 * Nhận «{ labels }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function Metrics({ labels }) {
  return <div className="portal-kpis">{labels.map((label, index) => <article className={`portal-kpi accent-${index % 4}`} key={label}><p>{label}</p><strong aria-label="Chưa có dữ liệu">—</strong><span>Chưa có dữ liệu</span></article>)}</div>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «rows?.length».
 * Nhận «{ columns, rows, state = 'blocked' }» từ bên gọi.
 * Điểm gọi chính gồm «columns.map», «rows.map».
 * Trả về cây giao diện cho React render.
 */
export function DataTable({ columns, rows, state = 'blocked' }) {
  return <><div className="portal-table-wrap"><table className="portal-table"><thead><tr>{columns.map(column => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows?.length ? rows.map(row => <tr key={row.id}>{columns.map((column, index) => <td key={column} data-label={column}>{row.cells[index]}</td>)}</tr>) : <tr><td colSpan={columns.length}><StateView kind={state} /></td></tr>}</tbody></table></div><div className="portal-pagination"><span>Chưa có dữ liệu phân trang</span><div><MotionButton className="p-icon" disabled aria-label="Trang trước" title="Trang trước"><ChevronLeft size={18} /></MotionButton><MotionButton className="p-icon" disabled aria-label="Trang tiếp" title="Trang tiếp"><ChevronRight size={18} /></MotionButton></div></div></>;
}
