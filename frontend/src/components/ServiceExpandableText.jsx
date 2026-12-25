/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Thành phần hiển thị mô tả dịch vụ có khả năng mở rộng ("Xem thêm") và thu gọn ("Thu gọn")
 * mà không cắt mất dữ liệu gốc.
 *
 * Luồng xử lý:
 *   - Chế độ mặc định (previewLength=180, maxLines=3): hiển thị tối đa 3 dòng; chỉ hiện nút "Xem thêm"
 *     khi nội dung thực sự dài hơn giới hạn hiển thị.
 *   - Khi người dùng bấm "Xem thêm" -> setExpanded(true) hiển thị toàn bộ mô tả và đổi nhãn thành "Thu gọn".
 */
import { useId, useState } from 'react';
import UIButton from './common/Button.jsx';

export default function ServiceExpandableText({ text, label, inlineToggle = false, maxChars = 180, maxLines = 3 }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const value = String(text || '');
  if (!value) return null;

  const preview = value.slice(0, maxChars).split('\n').slice(0, maxLines).join('\n');
  const isOverflowing = preview.length < value.length;

  // Chế độ gọn inline (dùng cho Modal Xem chi tiết hồ sơ): nút Xem thêm nằm gọn ngay cuối mô tả
  if (inlineToggle) {
    return (
      <div className="svc-pdetail-description">
        <p id={id} className={expanded ? 'is-expanded' : ''}>
          {expanded || !isOverflowing ? value : `${preview.trimEnd()}…`}
          {isOverflowing && (
            <>
              {' '}
              <button
                type="button"
                className="svc-pdetail-toggle-link"
                aria-expanded={expanded}
                aria-controls={id}
                onClick={() => setExpanded(previous => !previous)}
              >
                {expanded ? 'Thu gọn' : 'Xem thêm'}
              </button>
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="svc-expandable-text">
      {label && <strong>{label}</strong>}
      <p id={id}>{expanded || !isOverflowing ? value : preview.trimEnd() + '…'}</p>
      {isOverflowing && (
        <UIButton
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(previous => !previous)}
        >
          {expanded ? 'Thu gọn' : 'Xem thêm'}
        </UIButton>
      )}
    </div>
  );
}
