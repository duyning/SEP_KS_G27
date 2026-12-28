/*
 * Module Cộng đồng và kiểm duyệt · Web React.
 * Cung cấp thành phần giao diện xử lý cộng đồng · bài đăng.
 * Phụ thuộc nội bộ gồm «community-text-format.js», «community-post-description.css».
 * Được tham chiếu từ «CommunityFeedCard.jsx», «StaffCommunityModerationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «renderNode», «CommunityPostDescription», «doc», «measure».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * CommunityPostDescription.jsx · F00158 · docs/modules/M08.md.
 */
import { createElement, useEffect, useId, useMemo, useRef, useState } from 'react';
import { readPostDocument } from '../services/community-text-format.js';
import '../styles/community-post-description.css';

const blockTags = { paragraph: 'p', bulletList: 'ul', orderedList: 'ol', listItem: 'li' };
const markTags = { bold: 'strong', italic: 'em', underline: 'u', textStyle: 'span' };

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «node.type === 'hardBreak'», «node.type === 'text'», «mark.type === 'textStyle'».
 * Nhận «node», «key» từ bên gọi.
 * Điểm gọi chính gồm «createElement», «reduce», «map».
 * Trả về cây giao diện cho React render.
 */
function renderNode(node, key) {
  if (node.type === 'hardBreak') return <br key={key} />;
  if (node.type === 'text') {
    return createElement('span', { key }, (node.marks || []).reduce((text, mark) => {
      const style = mark.type === 'textStyle' ? { fontSize: mark.attrs.fontSize } : undefined;
      return createElement(markTags[mark.type], { style }, text);
    }, node.text));
  }
  return createElement(blockTags[node.type], { key }, (node.content || []).map(renderNode));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «expanded».
 * Nhận «{ content, contentFormat, className = 'community-feed-description' }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [content, contentFormat]», «useEffect [content]», «useEffect [content, contentFormat]».
 * Điểm gọi chính gồm «useId», «useRef», «useState», «readPostDocument», «measure», «observer.observe».
 * Các lời gọi cập nhật gồm «setExpanded».
 * Trả về cây giao diện cho React render.
 */
export default function CommunityPostDescription({ content, contentFormat, className = 'community-feed-description' }) {
  const id = useId();
  /* Giữ «text» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const text = useRef(null);
  /* Trạng thái «expanded» được cập nhật qua «setExpanded» trong «CommunityPostDescription». K00172 · Ban đầu false. true là mở rộng, false là thu gọn. */
  const [expanded, setExpanded] = useState(false);
  /* Trạng thái «long» được cập nhật qua «setLong». K00173 · Nơi đặt lại gồm measure. */
  const [long, setLong] = useState(false);
  /* Tính lại «doc» khi phụ thuộc thay đổi, gồm «content», «contentFormat». */
  /* Điểm gọi chính gồm «readPostDocument». */
  const doc = useMemo(() => readPostDocument(content, contentFormat), [content, contentFormat]);
  /* Hiệu ứng liên quan đến «setExpanded» khi phụ thuộc thay đổi, gồm «content». */
  useEffect(() => { setExpanded(false); }, [content]);
  /* Hiệu ứng liên quan đến «getComputedStyle», «parseFloat», «parseInt» khi phụ thuộc thay đổi, gồm «content», «contentFormat». Hàm trả về phụ trách dọn dẹp. K00176 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useEffect(() => {
    const element = text.current;
    /*
     * Điểm gọi chính gồm «getComputedStyle», «parseFloat», «parseInt», «style.getPropertyValue».
     * Các lời gọi cập nhật gồm «setLong».
     * Điểm gọi trong mã gồm «CommunityPostDescription».
     * H00433 được tham chiếu từ CommunityPostDescription.
     */
    const measure = () => {
      const style = getComputedStyle(element);
      const lineHeight = parseFloat(style.lineHeight);
      const previewLines = parseInt(style.getPropertyValue('--community-preview-lines'), 10) || 5;
      setLong(element.scrollHeight > lineHeight * previewLines + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [content, contentFormat]);
  return <div className="community-post-description">
    <div id={id} ref={text} className={`${className} community-rich-text${expanded ? '' : ' community-description-collapsed'}`}>
      {doc.content?.map(renderNode)}
    </div>
    {long && <button type="button" className="community-description-toggle" aria-expanded={expanded}
      aria-controls={id} /* hiển thị phụ thuộc long · cập nhật qua setExpanded. E00154. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setExpanded(value => !value)}>{expanded ? 'Thu gọn' : 'Xem thêm'}</button>}
  </div>;
}
