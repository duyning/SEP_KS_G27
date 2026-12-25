/*
 * Module Quản lý Quảng cáo Nhà trọ · Header trang tối giản:
 *   - Bên trái: tiêu đề "Quảng cáo nhà trọ" (không lặp tiêu đề, không dòng mô tả dài).
 *   - Bên phải: nút icon Làm mới (46×46px, tooltip "Làm mới dữ liệu") + nút "+ Tạo quảng cáo".
 */
import { Plus, RefreshCw } from 'lucide-react';

export default function AdvertisingPageHeader({ refreshing = false, onRefresh, onCreate }) {
  return (
    <header className="nh-had-header">
      <h1 className="nh-had-title">Quảng cáo nhà trọ</h1>

      <div className="nh-had-header-actions">
        <button
          type="button"
          className="nh-had-refresh-btn"
          aria-label="Làm mới dữ liệu"
          title="Làm mới dữ liệu"
          disabled={refreshing}
          onClick={onRefresh}
        >
          <RefreshCw size={19} className={refreshing ? 'is-spinning' : ''} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="nh-had-create-btn"
          onClick={onCreate}
        >
          <Plus size={18} strokeWidth={2.3} aria-hidden="true" />
          <span>Tạo quảng cáo</span>
        </button>
      </div>
    </header>
  );
}
