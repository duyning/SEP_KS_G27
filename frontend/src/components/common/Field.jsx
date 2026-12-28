/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «Field».
 * Được tham chiếu từ «FormField.jsx», «PropertyAddressLookup.jsx», «RoomEditorModal.jsx», «ServiceAreaSelect.jsx», «ServiceComplaints.jsx», «ServiceFeedbackMedia.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «Field».
 * Field.jsx · F00314 · docs/modules/M04.md.
 */
import { Children, cloneElement, isValidElement, useId } from 'react';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «label», «isValidElement(child) && ['input', 'select', 'textarea'].includes(child.type)», «error».
 * Nhận «{ label, helper, error, children, className = '', htmlFor, ...props }» từ bên gọi.
 * Điểm gọi chính gồm «useId», «find», «Children.toArray», «isValidElement», «includes», «Children.map».
 * Trả về cây giao diện cho React render.
 */
export default function Field({ label, helper, error, children, className = '', htmlFor, ...props }) {
  const generated = useId();
  const control = Children.toArray(children).find(child => isValidElement(child) && ['input', 'select', 'textarea'].includes(child.type));
  const id = htmlFor || control?.props.id || generated, messageId = id + '-message';
  const controls = label ? Children.map(children, child => isValidElement(child) && ['input', 'select', 'textarea'].includes(child.type)
    ? cloneElement(child, { id: child.props.id || id, 'aria-invalid': error ? true : child.props['aria-invalid'], 'aria-describedby': [child.props['aria-describedby'], (error || helper) && messageId].filter(Boolean).join(' ') || undefined }) : child) : children;
  return <label className={'ui-field ' + className} htmlFor={htmlFor || (label ? id : undefined)} {...props}>{label && <span className="ui-field-label">{label}</span>}{controls}{(error || helper) && <small id={messageId} className={error ? 'ui-field-error' : 'ui-field-helper'} role={error ? 'alert' : undefined}>{error || helper}</small>}</label>;
}
