/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «property-writing.js», «property-writing.css».
 * Được tham chiếu từ «PropertyBasicInfoStep.jsx», «HostPropertyEditForm.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyDescriptionAssist», «generate».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PropertyDescriptionAssist.jsx · F00211 · docs/modules/M05.md. Các thao tác có thể đi qua A00274.
 */
import {useEffect,useRef,useState} from 'react';
import {Sparkles,LoaderCircle} from 'lucide-react';
import {MotionButton} from './motion/MotionUI.jsx';
import {descriptionFacts,getPropertyDescriptionSuggestion} from '../services/property-writing.js';
import '../styles/property-writing.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!disabled && suggestion?.factsKey === factsKey», «preview?.source === 'form'», «busy».
 * Nhận «{form, onApply, disabled = false}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [factsKey, disabled]».
 * Điểm gọi chính gồm «useState», «useRef», «descriptionFacts».
 * Các lời gọi cập nhật gồm «setBusy», «setSuggestion», «setError».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyDescriptionAssist({form, onApply, disabled = false}) {
  /* Trạng thái «busy» được cập nhật qua «setBusy» trong «PropertyDescriptionAssist». K00623 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm generate. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «suggestion» được cập nhật qua «setSuggestion» trong «PropertyDescriptionAssist». K00624 · Nơi đặt lại gồm generate. */
  const [suggestion, setSuggestion] = useState(null);
  /* Trạng thái «error» được cập nhật qua «setError» trong «PropertyDescriptionAssist». K00625 · Nơi đặt lại gồm generate. */
  const [error, setError] = useState('');
  /* Giữ «pending» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pending = useRef(null);
  const facts = descriptionFacts(form);
  const factsKey = JSON.stringify(facts);

  /* Hiệu ứng liên quan đến «setBusy», «setSuggestion», «setError» khi phụ thuộc thay đổi, gồm «factsKey», «disabled». Hàm trả về phụ trách dọn dẹp. K00627 · Có nhánh dọn tài nguyên qua pending.current?.abort. */
  useEffect(() => {
    setBusy(false);
    setSuggestion(null);
    setError('');
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [factsKey, disabled]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «disabled || pending.current», «facts.name.length < 3 || facts.propertyType.length < 2», «pending.current === controller».
   * Điểm gọi chính gồm «getPropertyDescriptionSuggestion».
   * Các lời gọi cập nhật gồm «setError», «setBusy», «setSuggestion».
   * Xử lý lỗi qua «cause».
   * H00731 nhận thao tác từ E00530.
   */
  async function generate() {
    if (disabled || pending.current) return;
    if (facts.name.length < 3 || facts.propertyType.length < 2) {
      setError('Nhập tên và loại hình nhà trọ trước khi tạo gợi ý.');
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    setSuggestion(null);

    try {
      const next = await getPropertyDescriptionSuggestion(form, controller.signal);
      if (pending.current === controller) setSuggestion({...next, factsKey});
    } catch (cause) {
      if (pending.current === controller) setError(cause.message);
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  const preview = !disabled && suggestion?.factsKey === factsKey ? suggestion : null;
  const previewTitle = preview?.source === 'form' ? 'Bản nháp từ thông tin đã nhập' : 'Gợi ý từ AI';

  return (
    <div className="property-writing">
      <MotionButton className="p-button" type="button" /* khóa khi disabled || busy · xét disabled || pending.current · cập nhật qua setError, setBusy, setSuggestion. E00530 → H00731. Đích có thể có A00274. */ onClick={generate} disabled={disabled || busy}>
        {busy ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
        {busy ? 'AI đang viết…' : 'Tạo mô tả bằng AI'}
      </MotionButton>
      <small>AI dùng thông tin đã nhập. Hãy kiểm tra gợi ý trước khi sử dụng.</small>
      {busy && <p role="status">Đang tạo gợi ý mô tả…</p>}
      {error && <p className="registration-error" role="alert">{error}</p>}
      {preview && (
        <section className="property-writing-preview" aria-label={previewTitle}>
          <strong role="status">{previewTitle}</strong>
          {preview.notice && <p><small>{preview.notice}</small></p>}
          <p>{preview.description}</p>
          {form.description && <small>Dùng gợi ý sẽ thay nội dung mô tả đang có.</small>}
          <div>
            <MotionButton type="button" className="p-button primary" /* «Dùng mô tả này» · hiển thị phụ thuộc preview · cập nhật qua setSuggestion. E00531. Tra nơi truyền E01977, E02021. */ onClick={() => {
              onApply(preview.description);
              setSuggestion(null);
            }}>Dùng mô tả này</MotionButton>
            <MotionButton type="button" className="p-button" /* «Bỏ gợi ý» · hiển thị phụ thuộc preview · cập nhật qua setSuggestion. E00532. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSuggestion(null)}>Bỏ gợi ý</MotionButton>
          </div>
        </section>
      )}
    </div>
  );
}
