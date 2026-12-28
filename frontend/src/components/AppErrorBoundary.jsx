/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «AppErrorBoundary».
 * Phụ thuộc nội bộ gồm «GlobalLoading.jsx», «lazy-page.js».
 * Được tham chiếu từ «main.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AppErrorBoundary», «getDerivedStateFromError», «componentDidCatch», «render».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AppErrorBoundary.jsx · F00144 · docs/modules/M04.md.
 */
import {Component} from 'react';
import GlobalLoading from './loading/GlobalLoading.jsx';
import {isPageLoadError} from '../routing/lazy-page.js';

/* Tổ chức phương thức và trạng thái cho khởi chạy, giao diện chung và kiểm thử. */
/** A rejected lazy import must not unmount the entire application into a blank page. */
export default class AppErrorBoundary extends Component {
  state={error:null};
  /*
   * Đọc hoặc tra cứu «getDerivedStateFromError» trong phạm vi «AppErrorBoundary.jsx».
   * Nhận «error» từ bên gọi.
   */
  static getDerivedStateFromError(error){return {error};}
  /*
   * Xử lý «componentDidCatch» trong phạm vi «AppErrorBoundary.jsx».
   * Nhận «error», «info» từ bên gọi.
   */
  componentDidCatch(error,info){console.error('[NestHub] Không thể hiển thị ứng dụng',error,info.componentStack);}
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!this.state.error», «moduleFailure».
   * Điểm gọi chính gồm «isPageLoadError».
   * Trả về cây giao diện cho React render.
   */
  render(){
    if(!this.state.error)return this.props.children;
    const moduleFailure=isPageLoadError(this.state.error);
    return <GlobalLoading errorTitle={moduleFailure?'Không thể tải trang':'Trang gặp lỗi hiển thị'}
      error={moduleFailure?'Trình duyệt chưa tải được các tệp của trang. Hãy tải lại; nếu lỗi lặp lại, kiểm tra kết nối tới localhost trong trình duyệt.':'Có lỗi khi hiển thị nội dung. Vui lòng tải lại trang để thử lại.'}
      /* onRetry của GlobalLoading chuyển tới window.location.reload. E00055. */ onRetry={()=>window.location.reload()} retryLabel="Tải lại trang"/>;
  }
}
