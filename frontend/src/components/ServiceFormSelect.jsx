/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «Button.jsx», «Field.jsx».
 * Được tham chiếu từ «ServiceRegistrationModal.jsx», «ServicesCatalog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceFormSelect», «outside», «choose», «keyDown».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceFormSelect.jsx · F00247 · docs/modules/M04.md.
 */
import UIField from './common/Field.jsx';
import UIButton from './common/Button.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «open», «error», «open && options.length».
 * Nhận «{ label, name, value, options, onChange, placeholder = 'Chọn danh mục', required = false, error }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [open, active]».
 * Điểm gọi chính gồm «useId», «useRef», «useState», «options.findIndex», «String», «document.addEventListener».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceFormSelect({ label, name, value, options, onChange, placeholder = 'Chọn danh mục', required = false, error }) {
  const id = useId(); const root = useRef(null); const trigger = useRef(null);
  /* Trạng thái «open» được cập nhật qua «setOpen». K01072 · Ban đầu false. true là đang mở, false là đang đóng. Nơi đặt lại gồm outside, choose, keyDown. */
  const [open, setOpen] = useState(false); const [active, setActive] = useState(0);
  const selected = options.findIndex(option => String(option.value) === String(value));
  /* Hiệu ứng liên quan đến «setOpen», «document.addEventListener», «document.removeEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K01074 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!root.current?.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «root.current.contains».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const outside = event => { if (!root.current?.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);
  useEffect(() => { if (open) root.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' }); }, [open, active]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!options[index]».
   * Nhận «index» từ bên gọi.
   * Điểm gọi chính gồm «onChange», «String», «trigger.current.focus».
   * Các lời gọi cập nhật gồm «setOpen».
   * Điểm gọi trong mã gồm «keyDown».
   * H01038 nhận thao tác từ E01036.
   */
  function choose(index) {
    if (!options[index]) return;
    onChange({ target: { name, value: String(options[index].value) } }); setOpen(false); trigger.current?.focus();
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape' && open», «event.key === 'Tab'», «['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «event.stopPropagation», «includes», «choose».
   * Các lời gọi cập nhật gồm «setOpen», «setActive».
   * H01039 nhận thao tác từ E01032.
   */
  function keyDown(event) {
    if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); return; }
    if (event.key === 'Tab') { setOpen(false); return; }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (!open) { setOpen(true); setActive(Math.max(0, selected)); return; }
      setActive(index => event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : Math.max(0, Math.min(options.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))));
    } else if (open && ['Enter', ' '].includes(event.key)) { event.preventDefault(); choose(active); }
  }
  return <div className="svc-select-field" ref={root}>
    <UIField id={`${id}-label`} /* onClick của UIField chuyển tới trigger.current.focus. E01031. */ onClick={() => trigger.current?.focus()}>{label}{required && <span className="svc-required"> *</span>}</UIField>
    <UIButton ref={trigger} type="button" className={`svc-select-trigger${open ? ' is-open' : ''}`} role="combobox" aria-labelledby={`${id}-label`}
      name={name} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
      aria-expanded={open} aria-controls={`${id}-list`} aria-haspopup="listbox" aria-required={required}
      aria-activedescendant={open && options.length ? `${id}-option-${active}` : undefined}
      /* «name» · xét event.key === 'Escape' && open · cập nhật qua setOpen, setActive. E01032 → H01039. */ onKeyDown={keyDown} /* «name» · cập nhật qua setActive, setOpen. E01033. */ onClick={() => { setActive(Math.max(0, selected)); setOpen(previous => !previous); }}>
      <span className={selected < 0 ? 'svc-select-placeholder' : ''}>{selected < 0 ? placeholder : options[selected].label}</span><ChevronDown size={18} />
    </UIButton>
    {open && <div className="svc-select-menu" role="listbox" id={`${id}-list`} aria-labelledby={`${id}-label`}>
      {options.map((option, index) => <div key={option.value} id={`${id}-option-${index}`} role="option" aria-selected={selected === index}
        className={`svc-select-option${active === index ? ' is-active' : ''}`} data-index={index}
        /* hiển thị phụ thuộc open · cập nhật qua setActive. E01034. Setter cục bộ, xem effect khi giá trị đổi. */ onPointerMove={() => setActive(index)} /* hiển thị phụ thuộc open. E01035. */ onMouseDown={event => event.preventDefault()} /* hiển thị phụ thuộc open · xét !options[index] · cập nhật qua setOpen. E01036 → H01038. Tra nơi truyền E01103, E01105. */ onClick={() => choose(index)}>
        <span>{option.label}</span>{selected === index && <Check size={17} />}
      </div>)}
      {!options.length && <div className="svc-select-empty">Chưa có danh mục</div>}
    </div>}
    {error && <small id={`${id}-error`} className="svc-field-error" role="alert">{error}</small>}
  </div>;
}
