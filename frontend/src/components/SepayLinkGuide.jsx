/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý SePay.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «sepay-link-guide.css».
 * Được tham chiếu từ «SepaySettings.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SetupGuideStepper», «GuideImagePreviewModal», «SetupGuideDetailModal», «SepayLinkGuide», «handleToggle».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * SepayLinkGuide.jsx · F00239 · docs/modules/M02.md.
 */
import { useEffect, useId, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Download,
  ExternalLink,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import Modal from './common/Modal.jsx';
import guideImage from '../assets/guides/sepay-setup.png';
import '../styles/sepay-link-guide.css';

const SEPAY_DOCS_URL = 'https://developer.sepay.vn/vi/sepay-api/v2/tao-api-token';
const SEPAY_PORTAL_URL = 'https://my.sepay.vn';

const GUIDE_STEPS = [
  {
    number: 1,
    title: 'Đăng ký hoặc đăng nhập tài khoản SePay',
    description:
      'Mở cổng SePay cá nhân. Nếu chưa có tài khoản, chọn đăng ký và hoàn tất thông tin theo hướng dẫn của SePay.',
    link: { href: SEPAY_PORTAL_URL, label: 'Mở SePay cá nhân' },
  },
  {
    number: 2,
    title: 'Liên kết tài khoản ngân hàng',
    description:
      'Trong SePay, vào Ngân hàng → Liên kết ngân hàng, chọn ngân hàng cùng loại tài khoản nhận chuyển khoản trực tiếp và hoàn tất xác thực.',
  },
  {
    number: 3,
    title: 'Lấy API Access Token',
    description:
      'Vào Cấu hình Công ty → API Access → Thêm API. Đặt tên dễ nhớ (ví dụ: NestHub), chọn trạng thái Hoạt động, nhấn Thêm và sao chép Token vừa tạo.',
    note: 'Tắt Test mode trước khi tạo Token dùng cho tài khoản nhận tiền thật.',
  },
  {
    number: 4,
    title: 'Nhập Token vào NestHub và hoàn tất cấu hình',
    description:
      'Quay lại mục Quản lý API Token phía trên, dán Token và nhấn Kiểm tra API Token. Chọn đúng tài khoản nhận tiền, sau đó nhấn Lưu tài khoản nhận tiền. Liên kết này dùng chung cho đặt cọc và hóa đơn.',
  },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «compact».
 * Nhận «{ compact = false }» từ bên gọi.
 * Điểm gọi chính gồm «GUIDE_STEPS.map».
 * Trả về cây giao diện cho React render.
 */
function SetupGuideStepper({ compact = false }) {
  return (
    <ol className={`sg-stepper ${compact ? 'is-compact' : ''}`}>
      {GUIDE_STEPS.map(step => (
        <li key={step.number} className="sg-step">
          <div className="sg-step-rail" aria-hidden="true">
            <span className="sg-step-num">{step.number}</span>
            {step.number < GUIDE_STEPS.length && <span className="sg-step-line" />}
          </div>
          <div className="sg-step-content">
            <h4>{step.title}</h4>
            <p>{step.description}</p>
            {step.note && <p className="sg-step-note">{step.note}</p>}
            {step.link && (
              <a
                className="sg-step-link"
                /* Đích theo href · hiển thị phụ thuộc step.link. E00924. */ href={step.link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{step.link.label}</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isOpen», «!isOpen».
 * Nhận «{ isOpen, onClose }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [isOpen]».
 * Điểm gọi chính gồm «useState».
 * Các lời gọi cập nhật gồm «setZoom».
 * Trả về cây giao diện cho React render.
 */
function GuideImagePreviewModal({ isOpen, onClose }) {
  /* Trạng thái «zoom» được cập nhật qua «setZoom» trong «GuideImagePreviewModal». */
  const [zoom, setZoom] = useState(1);

  /* Hiệu ứng liên quan đến «setZoom» khi phụ thuộc thay đổi, gồm «isOpen». */
  useEffect(() => {
    if (isOpen) setZoom(1);
  }, [isOpen]);

  if (!isOpen) return null;

  const canZoomOut = zoom > 1;
  const canZoomIn = zoom < 2.25;

  return (
    <Modal
      title="Ảnh minh họa hướng dẫn thiết lập SePay"
      subtitle="Minh họa các bước đăng ký SePay, liên kết ngân hàng và tạo API Access Token."
      icon={
        <span className="sg-modal-icon" aria-hidden="true">
          <Maximize2 size={18} />
        </span>
      }
      maxWidth="1100px"
      className="sg-modal sg-image-modal"
      /* «Ảnh minh họa hướng dẫn thiết lập SePay» · điểm xử lý onClose. E00925. */ onClose={onClose}
      footer={
        <div className="sg-modal-footer">
          <div className="sg-zoom-controls" role="group" aria-label="Điều chỉnh phóng to hình ảnh">
            <button
              type="button"
              className="sg-btn sg-btn-sm"
              disabled={!canZoomOut}
              /* «Thu nhỏ ảnh» · khóa khi !canZoomOut · cập nhật qua setZoom. E00926. */ onClick={() => setZoom(z => Math.max(1, Number((z - 0.25).toFixed(2))))}
              aria-label="Thu nhỏ ảnh"
              title="Thu nhỏ"
            >
              <ZoomOut size={15} aria-hidden="true" />
            </button>
            <span className="sg-zoom-label" aria-live="polite">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              className="sg-btn sg-btn-sm"
              disabled={!canZoomIn}
              /* «Phóng to ảnh» · khóa khi !canZoomIn · cập nhật qua setZoom. E00927. */ onClick={() => setZoom(z => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
              aria-label="Phóng to ảnh"
              title="Phóng to"
            >
              <ZoomIn size={15} aria-hidden="true" />
            </button>
            {zoom !== 1 && (
              <button
                type="button"
                className="sg-btn sg-btn-sm"
                /* «Đặt lại kích thước mặc định» · hiển thị phụ thuộc zoom !== 1 · cập nhật qua setZoom. E00928. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setZoom(1)}
                aria-label="Đặt lại kích thước mặc định"
                title="Đặt lại 100%"
              >
                <RotateCcw size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="sg-modal-actions">
            <a
              className="sg-btn sg-btn-sm"
              /* Đích theo href. E00929. */ href={guideImage}
              download="nesthub-huong-dan-sepay.png"
            >
              <Download size={15} aria-hidden="true" />
              <span>Tải ảnh hướng dẫn</span>
            </a>
            <a
              className="sg-btn sg-btn-sm"
              /* Đích theo href. E00930. */ href={guideImage}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Mở tab mới</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
            <button type="button" className="sg-btn sg-btn-primary sg-btn-sm" /* «Đóng» · điểm xử lý onClose. E00931. */ onClick={onClose}>
              Đóng
            </button>
          </div>
        </div>
      }
    >
      <div className="sg-image-stage">
        <div className="sg-image-canvas" style={{ width: `${Math.round(zoom * 100)}%` }}>
          <img
            src={guideImage}
            alt="Minh họa các bước đăng ký SePay, liên kết ngân hàng và tạo API Token trong mục API Access."
            width="1536"
            height="1024"
          />
        </div>
      </div>
    </Modal>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen».
 * Nhận «{ isOpen, onOpenImagePreview, onClose }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function SetupGuideDetailModal({ isOpen, onOpenImagePreview, onClose }) {
  if (!isOpen) return null;

  return (
    <Modal
      title="Hướng dẫn chi tiết liên kết SePay"
      subtitle="Hoàn tất 4 bước để kết nối tài khoản nhận tiền và bật tự động đối soát trên NestHub."
      icon={
        <span className="sg-modal-icon" aria-hidden="true">
          <BookOpen size={18} />
        </span>
      }
      maxWidth="880px"
      className="sg-modal"
      /* «Hướng dẫn chi tiết liên kết SePay» · điểm xử lý onClose. E00932. */ onClose={onClose}
      footer={
        <div className="sg-modal-footer">
          <a
            className="sg-doc-link"
            /* Đích theo href. E00933. */ href={SEPAY_DOCS_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Tài liệu hướng dẫn từ SePay</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
          <div className="sg-modal-actions">
            <a
              className="sg-btn sg-btn-sm"
              /* Đích theo href. E00934. */ href={guideImage}
              download="nesthub-huong-dan-sepay.png"
            >
              <Download size={15} aria-hidden="true" />
              <span>Tải ảnh</span>
            </a>
            <button type="button" className="sg-btn sg-btn-primary sg-btn-sm" /* «Đóng» · điểm xử lý onClose. E00935. */ onClick={onClose}>
              Đóng
            </button>
          </div>
        </div>
      }
    >
      <div className="sg-detail-body">
        <SetupGuideStepper />

        <div className="sg-preview-card">
          <div className="sg-preview-head">
            <div>
              <strong>Ảnh minh họa tổng quan 4 bước</strong>
              <span>Nhấn để phóng to toàn bộ hình ảnh hướng dẫn thao tác trên SePay.</span>
            </div>
            <button
              type="button"
              className="sg-btn sg-btn-tonal sg-btn-sm"
              /* onClick của button chuyển tới onOpenImagePreview. E00936. */ onClick={onOpenImagePreview}
            >
              <Maximize2 size={14} aria-hidden="true" />
              <span>Phóng to ảnh</span>
            </button>
          </div>
          <button
            type="button"
            className="sg-preview-thumb-btn"
            /* «Phóng to ảnh minh họa hướng dẫn SePay» · điểm xử lý onOpenImagePreview. E00937. */ onClick={onOpenImagePreview}
            aria-label="Phóng to ảnh minh họa hướng dẫn SePay"
          >
            <img
              src={guideImage}
              alt="Minh họa các bước đăng ký SePay, liên kết ngân hàng và tạo API Token trong mục API Access."
              width="1536"
              height="1024"
              loading="lazy"
            />
          </button>
        </div>
      </div>
    </Modal>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!userToggledRef.current», «linked», «expanded».
 * Nhận «{ linked = true }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [linked]».
 * Điểm gọi chính gồm «useState», «useRef», «useId».
 * Các lời gọi cập nhật gồm «setExpanded».
 * Trả về cây giao diện cho React render.
 */
export default function SepayLinkGuide({ linked = true }) {
  /* Trạng thái «expanded» được cập nhật qua «setExpanded» trong «SepayLinkGuide». K00984 · Nơi đặt lại gồm handleToggle. */
  const [expanded, setExpanded] = useState(!linked);
  /* Trạng thái «detailModalOpen» được cập nhật qua «setDetailModalOpen». */
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  /* Trạng thái «imageModalOpen» được cập nhật qua «setImageModalOpen». */
  const [imageModalOpen, setImageModalOpen] = useState(false);
  /* Giữ «userToggledRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const userToggledRef = useRef(false);
  const contentId = useId();

  // Keep default expand/collapse synchronized with real connection status until the user manually toggles
  /* Hiệu ứng liên quan đến «setExpanded» khi phụ thuộc thay đổi, gồm «linked». */
  useEffect(() => {
    if (!userToggledRef.current) {
      setExpanded(!linked);
    }
  }, [linked]);

  /*
   * Xử lý thao tác «handleToggle» trong phạm vi SePay.
   * Các lời gọi cập nhật gồm «setExpanded».
   * H00995 nhận thao tác từ E00938, E00940.
   */
  function handleToggle() {
    userToggledRef.current = true;
    setExpanded(prev => !prev);
  }

  return (
    <section className="sg-card" aria-label="Hướng dẫn liên kết SePay">
      <div className="sg-header">
        <button
          type="button"
          className="sg-header-toggle"
          aria-expanded={expanded}
          aria-controls={contentId}
          /* cập nhật qua setExpanded. E00938 → H00995. */ onClick={handleToggle}
        >
          <span className="sg-icon-badge" aria-hidden="true">
            <BookOpen size={20} />
          </span>
          <span className="sg-header-copy">
            <strong>Hướng dẫn thiết lập SePay cá nhân</strong>
            <span>
              {linked
                ? 'Xem 4 bước: đăng ký SePay, liên kết ngân hàng, lấy API Token và cấu hình Webhook.'
                : 'Chưa có API Token? Làm theo 4 bước đơn giản bên dưới để kết nối tài khoản.'}
            </span>
          </span>
        </button>

        <div className="sg-header-actions">
          {expanded && (
            <button
              type="button"
              className="sg-btn sg-btn-sm"
              /* hiển thị phụ thuộc expanded · cập nhật qua setDetailModalOpen. E00939. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setDetailModalOpen(true)}
            >
              <Maximize2 size={14} aria-hidden="true" />
              <span>Xem chi tiết</span>
            </button>
          )}

          <button
            type="button"
            className="sg-chevron-btn"
            aria-label={expanded ? 'Thu gọn hướng dẫn' : 'Xem hướng dẫn'}
            aria-expanded={expanded}
            aria-controls={contentId}
            /* «expanded ? 'Thu gọn hướng dẫn' : 'Xem hướng dẫn'» · cập nhật qua setExpanded. E00940 → H00995. */ onClick={handleToggle}
          >
            <ChevronDown
              size={18}
              className={`sg-chevron ${expanded ? 'is-expanded' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div id={contentId} hidden={!expanded} className="sg-body">
        <div className="sg-body-grid">
          <SetupGuideStepper compact />

          <aside className="sg-side-preview" aria-label="Ảnh minh họa thiết lập SePay">
            <button
              type="button"
              className="sg-preview-thumb-btn"
              /* «Phóng to ảnh minh họa hướng dẫn SePay» · cập nhật qua setImageModalOpen. E00941. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setImageModalOpen(true)}
              aria-label="Phóng to ảnh minh họa hướng dẫn SePay"
            >
              <img
                src={guideImage}
                alt="Minh họa các bước đăng ký SePay, liên kết ngân hàng và tạo API Token trong mục API Access."
                width="1536"
                height="1024"
                loading="lazy"
              />
              <span className="sg-preview-overlay">
                <Maximize2 size={14} aria-hidden="true" />
                <span>Phóng to ảnh minh họa</span>
              </span>
            </button>

            <div className="sg-side-links">
              <button
                type="button"
                className="sg-btn sg-btn-sm"
                /* cập nhật qua setImageModalOpen. E00942. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setImageModalOpen(true)}
              >
                <Maximize2 size={14} aria-hidden="true" />
                <span>Xem ảnh lớn</span>
              </button>
              <a
                className="sg-btn sg-btn-sm"
                /* Đích theo href. E00943. */ href={guideImage}
                download="nesthub-huong-dan-sepay.png"
              >
                <Download size={14} aria-hidden="true" />
                <span>Tải ảnh</span>
              </a>
            </div>

            <a
              className="sg-doc-link"
              /* Đích theo href. E00944. */ href={SEPAY_DOCS_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Hướng dẫn chính thức từ SePay</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </aside>
        </div>
      </div>

      <SetupGuideDetailModal
        isOpen={detailModalOpen}
        /* cập nhật qua setDetailModalOpen, setImageModalOpen. E00945. */ onOpenImagePreview={() => {
          setDetailModalOpen(false);
          setImageModalOpen(true);
        }}
        /* cập nhật qua setDetailModalOpen. E00946. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDetailModalOpen(false)}
      />

      <GuideImagePreviewModal
        isOpen={imageModalOpen}
        /* cập nhật qua setImageModalOpen. E00947. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setImageModalOpen(false)}
      />
    </section>
  );
}
