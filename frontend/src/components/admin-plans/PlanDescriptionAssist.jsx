/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng.
 * Phụ thuộc nội bộ gồm «auth.js», «property-writing.css».
 * Được tham chiếu từ «PlanFormDialog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PlanDescriptionAssist», «generate».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PlanDescriptionAssist.jsx · F00277 · docs/modules/M07.md. Các thao tác có thể đi qua A00153.
 */
import { useEffect, useRef, useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { request } from '../../services/auth.js';
import '../../styles/property-writing.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «busy».
 * Nhận «{ facts, validationMessage, hasDescription, disabled, onApply, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «useRef».
 * Trả về cây giao diện cho React render.
 */
export default function PlanDescriptionAssist({
  facts, validationMessage, hasDescription, disabled, onApply,
}) {
  /* Trạng thái «busy» được cập nhật qua «setBusy». K01297 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm generate. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «suggestion» được cập nhật qua «setSuggestion». K01298 · Nơi đặt lại gồm generate. */
  const [suggestion, setSuggestion] = useState('');
  /* Trạng thái «error» được cập nhật qua «setError». K01299 · Nơi đặt lại gồm generate. */
  const [error, setError] = useState('');
  /* Giữ «pending» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pending = useRef(null);
  /* Giữ «button» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const button = useRef(null);

  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «disabled || pending.current», «validationMessage», «pending.current !== controller».
   * Đường dẫn gửi yêu cầu gồm «POST /api/admin/host-plans/description → HostPlanController.describe».
   * Điểm gọi chính gồm «request», «result.description.trim».
   * Các lời gọi cập nhật gồm «setError», «setBusy», «setSuggestion».
   * Xử lý lỗi qua «cause».
   * H01180 nhận thao tác từ E01245.
   */
  async function generate() {
    if (disabled || pending.current) return;
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    setSuggestion('');

    try {
      const result = await request('/host-plans/description', {
        basePath: '/api/admin', method: 'POST', body: facts, signal: controller.signal,
      });
      if (pending.current !== controller) return;
      const description = typeof result?.description === 'string' ? result.description.trim() : '';
      if (!description || description.length > 1000) {
        setError('AI trả về mô tả chưa hợp lệ. Vui lòng thử lại.');
        return;
      }
      setSuggestion(description);
    } catch (cause) {
      if (pending.current === controller) {
        setError(cause.message || 'Chưa thể tạo mô tả. Vui lòng thử lại.');
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <div className="property-writing">
      <div>
        <button
          ref={button} type="button" className="ahp-btn ahp-btn-secondary"
          /* khóa khi disabled || busy · xét disabled || pending.current · có thể gọi POST /api/admin/host-plans/description · cập nhật qua setError, setBusy, setSuggestion. E01245 → H01180. Đích có thể có A00153. */ onClick={generate} disabled={disabled || busy}
        >
          {busy ? <Loader2 size={15} className="ahp-spin" aria-hidden="true" /> : <Sparkles size={15} aria-hidden="true" />}
          {busy ? 'AI đang viết…' : 'Tạo mô tả bằng AI'}
        </button>
      </div>
      {busy && <small role="status">Đang tạo gợi ý mô tả…</small>}
      {error && <p className="ahp-field-error" role="alert">{error}</p>}
      {suggestion && !disabled && (
        <section className="property-writing-preview" aria-label="Gợi ý mô tả gói">
          <strong role="status">Gợi ý từ AI</strong>
          <p>{suggestion}</p>
          {hasDescription && <small>Dùng gợi ý sẽ thay mô tả đang nhập.</small>}
          <div>
            <button type="button" className="ahp-btn ahp-btn-primary" /* «Dùng mô tả này» · hiển thị phụ thuộc suggestion && !disabled · cập nhật qua setSuggestion. E01246. Tra nơi truyền E01257. */ onClick={() => {
              onApply(suggestion);
              setSuggestion('');
            }}>Dùng mô tả này</button>
            <button type="button" className="ahp-btn ahp-btn-secondary" /* «Bỏ gợi ý» · hiển thị phụ thuộc suggestion && !disabled · cập nhật qua setSuggestion. E01247. */ onClick={() => {
              setSuggestion('');
              button.current?.focus();
            }}>Bỏ gợi ý</button>
          </div>
        </section>
      )}
    </div>
  );
}
