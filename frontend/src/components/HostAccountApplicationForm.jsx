/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · tài khoản.
 * Phụ thuộc nội bộ gồm «HostCameraModal.jsx», «HostIdentityImage.jsx», «HostTermsModal.jsx», «PortalUI.jsx», «index.js», «MotionUI.jsx», «brand.js».
 * Được tham chiếu từ «BecomeHostPrototype.jsx», «HostOnboardingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatFileSize», «HostAccountApplicationForm», «openCamera», «handleDrop», «sample», «dataBlob».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostAccountApplicationForm.jsx · F00180 · docs/modules/M04.md.
 */
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Eye,
  IdCard,
  ImagePlus,
  LoaderCircle,
  LockKeyhole,
  PencilLine,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserRound
} from 'lucide-react';
import { Fade } from '@animate-ui/react/primitives/effects/fade';
import { MotionButton } from './motion/MotionUI.jsx';
import { Modal } from './PortalUI.jsx';
import { ButtonLoading } from './loading/index.js';
import HostIdentityImage from './HostIdentityImage.jsx';
import HostCameraModal from './HostCameraModal.jsx';
import HostTermsModal from './HostTermsModal.jsx';
import { BRAND } from '../config/brand.js';
import '../styles/host-account-application.css';
import '../styles/host-registration-dialogs.css';

const CCCD_SIDES = [
  {
    side: 'front',
    label: 'Mặt trước CCCD',
    fieldKey: 'identityImage',
    buttonId: 'btnChooseIdentity',
    hint: 'Hiển thị rõ ảnh chân dung, số CCCD, họ tên và 4 góc thẻ.'
  },
  {
    side: 'back',
    label: 'Mặt sau CCCD',
    fieldKey: 'identityBackImage',
    buttonId: 'btnChooseIdentityBack',
    hint: 'Hiển thị rõ mã QR, ngày cấp, đặc điểm nhận dạng và 4 góc thẻ.'
  }
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bytes || bytes <= 0», «bytes < 1024 * 1024».
 * Nhận «bytes» từ bên gọi.
 * Điểm gọi chính gồm «toFixed».
 * Điểm gọi trong mã gồm «HostAccountApplicationForm».
 * H00557 được tham chiếu từ HostAccountApplicationForm.
 */
function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user.phoneVerifiedAt», «user.phoneNumber», «image || present».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useRef», «useState», «Boolean», «user.fullName.trim», «CCCD_SIDES.map», «image.slice».
 * Trả về cây giao diện cho React render.
 */
export default function HostAccountApplicationForm({
  user,
  roleLabel,
  application,
  values,
  errors,
  busy,
  alert,
  missingContact,
  identityImage,
  identityBackImage,
  identityMeta = {},
  sideStatus = {},
  onIdentityFile,
  onRemoveIdentity,
  preview,
  onVerifyPhone,
  onAcceptTerms,
  submitLabel = 'Tiếp tục: Thông tin nhà trọ',
  title = 'Thông tin tài khoản & CCCD'
}) {
  /* Giữ «picker» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const picker = useRef({});
  /* Giữ «cameraInput» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const cameraInput = useRef({});
  /* Trạng thái «draggingSide» được cập nhật qua «setDraggingSide». K00391 · Nơi đặt lại gồm handleDrop. */
  const [draggingSide, setDraggingSide] = useState('');
  /* Trạng thái «cameraSide» được cập nhật qua «setCameraSide». K00392 · Nơi đặt lại gồm openCamera. */
  const [cameraSide, setCameraSide] = useState(null);
  /* Trạng thái «lightbox» được cập nhật qua «setLightbox». */
  const [lightbox, setLightbox] = useState(null);
  /* Trạng thái «termsOpen» được cập nhật qua «setTermsOpen». */
  const [termsOpen, setTermsOpen] = useState(false);

  const imagesBySide = { front: identityImage, back: identityBackImage };
  const presentBySide = {
    front: Boolean(application?.hasIdentityImage),
    back: Boolean(application?.hasIdentityBackImage)
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isCoarsePointer && cameraInput.current[side]».
   * Nhận «side», «label» từ bên gọi.
   * Điểm gọi chính gồm «window.matchMedia», «cameraInput.current.side.click».
   * Các lời gọi cập nhật gồm «setCameraSide».
   * H00559 nhận thao tác từ E00316, E00318.
   */
  function openCamera(side, label) {
    const isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isCoarsePointer && cameraInput.current[side]) {
      cameraInput.current[side].click();
      return;
    }
    setCameraSide({ side, label });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «file».
   * Nhận «event» · sự kiện, «side» từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «onIdentityFile».
   * Các lời gọi cập nhật gồm «setDraggingSide».
   * H00560 nhận thao tác từ E00312.
   */
  function handleDrop(event, side) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    setDraggingSide('');
    if (busy) return;
    const file = event.dataTransfer?.files?.[0];
    if (file) onIdentityFile(file, side);
  }

  /*
   * Điểm gọi chính gồm «document.createElement», «canvas.getContext», «ctx.fillRect», «ctx.strokeRect», «ctx.fillText», «onIdentityFile».
   * Nhận «side» từ bên gọi.
   * H00561 nhận thao tác từ E00320.
   */
  function sample(side) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f0fdfa';
    ctx.fillRect(0, 0, 640, 400);
    ctx.strokeStyle = '#0d9488';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 608, 368);
    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('ẢNH MẪU XEM TRƯỚC — KHÔNG PHẢI CCCD THẬT', 28, 206);
    onIdentityFile(
      new File([dataBlob(canvas.toDataURL('image/png'))], `anh-mau-${side}.png`, { type: 'image/png' }),
      side
    );
  }

  const noteLength = values.introduction?.length || 0;

  return (
    <section className="haf-form bh-form-card" aria-labelledby="haf-step1-heading">
      <header className="haf-heading">
        <span className="haf-shield" aria-hidden="true">
          <ShieldCheck size={22} />
        </span>
        <div>
          <h2 id="haf-step1-heading">{title}</h2>
          <p>Kiểm tra thông tin tài khoản và cung cấp ảnh hai mặt CCCD rõ nét để nhân viên xác minh.</p>
        </div>
      </header>

      {preview && (
        <p className="haf-preview" role="note">
          <b>Bản xem trước giao diện</b> · Không gửi SMS hoặc hồ sơ thật lên máy chủ.
        </p>
      )}

      {application?.status === 'NEEDS_CHANGES' && (
        <aside className="haf-feedback" role="alert">
          <b>Yêu cầu bổ sung từ nhân viên thẩm định</b>
          <p>{application.reviewerNote}</p>
        </aside>
      )}

      <form id="becomeHostForm" noValidate>
        {/* 5.1 Account Information Card */}
        <section className="haf-section" aria-labelledby="haf-account-title">
          <div className="haf-section-head">
            <h3 id="haf-account-title">
              <UserRound size={17} aria-hidden="true" />
              <span>Thông tin tài khoản</span>
            </h3>
            <Link /* Đích «/profile». E00307. */ to="/profile" className="haf-profile-link">
              <PencilLine size={14} aria-hidden="true" />
              <span>Chỉnh sửa tại Hồ sơ cá nhân</span>
            </Link>
          </div>

          <div className="haf-account-card">
            <dl className="haf-account">
              <div>
                <dt>Họ và tên</dt>
                <dd id="accFullName">{user.fullName?.trim() || 'Chưa cập nhật'}</dd>
              </div>
              <div>
                <dt>Số điện thoại liên hệ</dt>
                <dd id="accPhone">
                  <span>{user.phoneNumber || 'Chưa cập nhật'}</span>
                  <span className={`haf-phone-status${user.phoneVerifiedAt ? ' verified' : ''}`}>
                    {user.phoneVerifiedAt ? (
                      <>
                        <Check size={12} aria-hidden="true" />
                        <span>Đã xác minh</span>
                      </>
                    ) : (
                      <span>Chưa xác minh</span>
                    )}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Email tài khoản</dt>
                <dd id="accEmail">{user.email}</dd>
              </div>
              <div>
                <dt>Vai trò hiện tại</dt>
                <dd id="accRole">{roleLabel}</dd>
              </div>
            </dl>

            {(!user.phoneVerifiedAt || !user.fullName?.trim()) && (
              <div className="haf-account-notices">
                {!user.phoneVerifiedAt && (
                  <div className="haf-contact-note">
                    <span>
                      {user.phoneNumber
                        ? 'Số điện thoại liên hệ chưa được xác minh. Xác minh ngay để tăng độ tin cậy hồ sơ.'
                        : 'Bổ sung và xác minh số điện thoại liên hệ trước khi tiếp tục đăng ký.'}
                    </span>
                    <MotionButton
                      type="button"
                      className="haf-button haf-button-verify"
                      disabled={busy}
                      /* «Xác minh số điện thoại» · khóa khi busy · hiển thị phụ thuộc !user.phoneVerifiedAt. E00308. Tra nơi truyền E02520. */ onClick={onVerifyPhone}
                    >
                      Xác minh số điện thoại
                    </MotionButton>
                  </div>
                )}
                {!user.fullName?.trim() && (
                  <p className="haf-contact-note is-warning" role="alert">
                    <AlertCircle size={15} aria-hidden="true" />
                    <span>
                      Họ và tên đang trống. Vui lòng <Link /* «cập nhật họ tên tại Hồ sơ cá nhân» · Đích «/profile» · hiển thị phụ thuộc !user.fullName?.trim(). E00309. */ to="/profile">cập nhật họ tên tại Hồ sơ cá nhân</Link> trước khi gửi hồ sơ.
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* 5.2 & 5.3 Identity Documents (CCCD Front & Back) */}
        <section className="haf-section" aria-labelledby="haf-identity-title">
          <div className="haf-section-head">
            <h3 id="haf-identity-title">
              <IdCard size={17} aria-hidden="true" />
              <span>Giấy tờ định danh</span>
            </h3>
            <span className="haf-pill-limit">JPG / PNG · Tối đa 5 MB mỗi ảnh</span>
          </div>
          <p className="haf-upload-limit">
            Vui lòng cung cấp ảnh mặt trước và mặt sau CCCD rõ nét để xác minh thông tin.
          </p>

          <div className="haf-identity-sides">
            {CCCD_SIDES.map(({ side, label, fieldKey, buttonId, hint }) => {
              const image = imagesBySide[side];
              const present = presentBySide[side];
              const meta = identityMeta[side];
              const currentStatus = sideStatus[side] || (image || present ? 'success' : 'empty');
              const hasError = Boolean(errors[fieldKey]);
              const isUploading = currentStatus === 'uploading' || currentStatus === 'reading';
              const isReady = Boolean(image || present);

              return (
                <section
                  key={side}
                  className={`haf-identity-side${draggingSide === side ? ' is-dragging' : ''}${
                    hasError ? ' has-error' : ''
                  }${isReady && !hasError ? ' is-ready' : ''}`}
                  /* cập nhật qua setDraggingSide. E00310. */ onDragOver={(e) => {
                    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
                    e.preventDefault();
                    if (!busy) setDraggingSide(side);
                  }}
                  /* cập nhật qua setDraggingSide. E00311. Setter cục bộ, xem effect khi giá trị đổi. */ onDragLeave={() => setDraggingSide('')}
                  /* xét busy · cập nhật qua setDraggingSide. E00312 → H00560. Tra nơi truyền E02518. */ onDrop={(e) => handleDrop(e, side)}
                  data-upload-status={hasError ? 'error' : currentStatus}
                >
                  <div className="haf-card-top">
                    <span className="haf-card-icon" aria-hidden="true">
                      <IdCard size={18} />
                    </span>
                    <div className="haf-card-title-wrap">
                      <label htmlFor={fieldKey}>
                        {label} <span className="haf-req" aria-label="bắt buộc">*</span>
                      </label>
                      {isReady && !hasError && (
                        <span className="haf-status-pill is-success">
                          <CheckCircle2 size={13} aria-hidden="true" />
                          <span>Tải thành công</span>
                        </span>
                      )}
                      {isUploading && (
                        <span className="haf-status-pill is-loading" role="status">
                          <LoaderCircle size={13} className="spin" aria-hidden="true" />
                          <span>Đang xử lý ảnh…</span>
                        </span>
                      )}
                      {hasError && (
                        <span className="haf-status-pill is-error">
                          <AlertCircle size={13} aria-hidden="true" />
                          <span>Ảnh không hợp lệ</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Preview or Empty Dropzone */}
                  {image ? (
                    <Fade key={image.slice(-24)} className="haf-preview-stage">
                      <div className="haf-preview-frame">
                        <img
                          className="host-identity-image"
                          src={image}
                          alt={`Ảnh ${label.toLowerCase()} đã chọn`}
                        />
                      </div>
                      <div className="haf-file-meta">
                        <span className="haf-file-name" title={meta?.name || `${label}`}>
                          {meta?.name || 'Ảnh đã sẵn sàng'}
                        </span>
                        {meta?.size ? <small>{formatFileSize(meta.size)}</small> : null}
                      </div>
                      <div className="haf-preview-actions">
                        <MotionButton
                          type="button"
                          className="haf-button haf-btn-sm"
                          disabled={busy}
                          /* khóa khi busy · hiển thị phụ thuộc nhánh của image · cập nhật qua setLightbox. E00313. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setLightbox({ src: image, label })}
                        >
                          <Eye size={14} aria-hidden="true" />
                          <span>Xem ảnh</span>
                        </MotionButton>
                        <MotionButton
                          type="button"
                          id={buttonId}
                          className="haf-button haf-btn-sm"
                          disabled={busy}
                          /* khóa khi busy · hiển thị phụ thuộc nhánh của image. E00314. */ onClick={() => picker.current[side]?.click()}
                          aria-label={`Thay ảnh ${label.toLowerCase()}`}
                        >
                          <RefreshCw size={14} aria-hidden="true" />
                          <span>Thay ảnh</span>
                        </MotionButton>
                        <MotionButton
                          type="button"
                          className="haf-button haf-btn-sm is-danger"
                          disabled={busy}
                          /* khóa khi busy · hiển thị phụ thuộc nhánh của image. E00315. Tra nơi truyền E02519. */ onClick={() => onRemoveIdentity(side)}
                          aria-label={`Xóa ảnh ${label.toLowerCase()}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Xóa</span>
                        </MotionButton>
                      </div>
                    </Fade>
                  ) : present ? (
                    <div className="haf-preview-stage">
                      <div className="haf-preview-frame">
                        <HostIdentityImage id={application.id} present side={side} />
                      </div>
                      <div className="haf-file-meta">
                        <span className="haf-file-name">Ảnh đã lưu trong hồ sơ</span>
                      </div>
                      <div className="haf-preview-actions">
                        <MotionButton
                          type="button"
                          className="haf-button haf-btn-sm"
                          disabled={busy}
                          /* khóa khi busy · hiển thị phụ thuộc nhánh của present · xét isCoarsePointer && cameraInput.current[side] · cập nhật qua setCameraSide. E00316 → H00559. */ onClick={() => openCamera(side, label)}
                          aria-label={`Chụp ảnh ${label.toLowerCase()}`}
                        >
                          <Camera size={14} aria-hidden="true" />
                          <span>Chụp lại</span>
                        </MotionButton>
                        <MotionButton
                          type="button"
                          id={buttonId}
                          className="haf-button haf-btn-sm"
                          disabled={busy}
                          /* khóa khi busy · hiển thị phụ thuộc nhánh của present. E00317. */ onClick={() => picker.current[side]?.click()}
                          aria-label={`Thay ảnh ${label.toLowerCase()}`}
                        >
                          <RefreshCw size={14} aria-hidden="true" />
                          <span>Thay ảnh</span>
                        </MotionButton>
                      </div>
                    </div>
                  ) : (
                    <div className={`haf-dropzone${isUploading ? ' is-loading' : ''}`}>
                      <span className="haf-dropzone-icon" aria-hidden="true">
                        {isUploading ? <LoaderCircle size={22} className="spin" /> : <ImagePlus size={22} />}
                      </span>
                      <p className="haf-dropzone-title">Kéo thả ảnh vào đây hoặc chọn từ thiết bị</p>
                      <p className="haf-dropzone-hint">{hint}</p>
                      <div className="haf-upload-actions">
                        <MotionButton
                          type="button"
                          className="haf-button"
                          disabled={busy}
                          /* khóa khi busy · hiển thị phụ thuộc nhánh của present · xét isCoarsePointer && cameraInput.current[side] · cập nhật qua setCameraSide. E00318 → H00559. */ onClick={() => openCamera(side, label)}
                          aria-label={`Chụp ảnh ${label.toLowerCase()}`}
                        >
                          <Camera size={15} aria-hidden="true" />
                          <span>Chụp ảnh</span>
                        </MotionButton>
                        <MotionButton
                          type="button"
                          id={buttonId}
                          className="haf-button haf-button-soft"
                          disabled={busy}
                          /* khóa khi busy · hiển thị phụ thuộc nhánh của present. E00319. */ onClick={() => picker.current[side]?.click()}
                          aria-label={`Chọn ảnh ${label.toLowerCase()}`}
                        >
                          <ImagePlus size={15} aria-hidden="true" />
                          <span>Chọn ảnh</span>
                        </MotionButton>
                      </div>
                      {preview && (
                        <MotionButton
                          type="button"
                          className="haf-sample-link"
                          disabled={busy}
                          /* «Dùng ảnh mẫu xem trước ( )» · khóa khi busy · hiển thị phụ thuộc preview. E00320 → H00561. Tra nơi truyền E02518. */ onClick={() => sample(side)}
                        >
                          Dùng ảnh mẫu xem trước ({side === 'front' ? 'mặt trước' : 'mặt sau'})
                        </MotionButton>
                      )}
                    </div>
                  )}

                  <input
                    ref={(element) => {
                      picker.current[side] = element;
                    }}
                    id={fieldKey}
                    type="file"
                    accept="image/jpeg,image/png"
                    className="haf-file"
                    disabled={busy}
                    aria-invalid={hasError}
                    /* khóa khi busy. E00321. Tra nơi truyền E02518. */ onChange={(e) => {
                      onIdentityFile(e.target.files?.[0], side);
                      e.target.value = '';
                    }}
                  />
                  <input
                    ref={(element) => {
                      cameraInput.current[side] = element;
                    }}
                    type="file"
                    accept="image/jpeg,image/png"
                    capture="environment"
                    className="haf-file"
                    disabled={busy}
                    aria-label={`Chụp ${label.toLowerCase()}`}
                    /* khóa khi busy. E00322. Tra nơi truyền E02518. */ onChange={(e) => {
                      onIdentityFile(e.target.files?.[0], side);
                      e.target.value = '';
                    }}
                  />

                  {hasError && (
                    <p className="haf-error" role="alert">
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors[fieldKey]}</span>
                    </p>
                  )}
                </section>
              );
            })}
          </div>

          <div className="haf-photo-guidelines">
            <span>
              <Check size={14} aria-hidden="true" /> Đủ bốn góc thẻ
            </span>
            <span>
              <Check size={14} aria-hidden="true" /> Không bị lóa
            </span>
            <span>
              <Check size={14} aria-hidden="true" /> Không bị mờ
            </span>
            <span>
              <Check size={14} aria-hidden="true" /> Không che thông tin
            </span>
          </div>
        </section>

        {/* 5.4 Optional Reviewer Notes */}
        <section className="haf-section">
          <div className="haf-note-header">
            <label className="haf-note-label" htmlFor="introduction">
              Ghi chú cho nhân viên xét duyệt <span className="haf-optional-badge">Tùy chọn</span>
            </label>
            <small
              id="haf-note-limit"
              className={`haf-char-counter${noteLength > 900 ? ' is-near' : ''}${noteLength > 1000 ? ' is-over' : ''}`}
            >
              {noteLength.toLocaleString('vi-VN')}/1.000 ký tự
            </small>
          </div>
          <textarea
            id="introduction"
            name="introduction"
            rows={3}
            maxLength={1000}
            value={values.introduction}
            disabled={busy}
            aria-invalid={Boolean(errors.introduction)}
            aria-describedby="haf-note-limit"
            placeholder="Thông tin cần giải thích thêm, nếu có..."
          />
          {errors.introduction && (
            <p className="haf-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.introduction}</span>
            </p>
          )}
        </section>

        {/* 5.5 Terms Agreement */}
        <section className={`haf-agreement${errors.agreementAccepted ? ' has-error' : ''}`}>
          <label htmlFor="agreementCheck">
            <input
              id="agreementCheck"
              name="agreementAccepted"
              type="checkbox"
              checked={values.agreementAccepted}
              disabled={busy}
              aria-invalid={Boolean(errors.agreementAccepted)}
              aria-describedby={errors.agreementAccepted ? 'haf-agreement-error' : undefined}
            />
            <span>
              Tôi xác nhận thông tin là chính xác và đồng ý với{' '}
              <button
                type="button"
                className="haf-terms-link"
                /* «Quy chế hoạt động đối tác» · cập nhật qua setTermsOpen. E00323. */ onClick={(e) => {
                  /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
                  e.preventDefault();
                  setTermsOpen(true);
                }}
              >
                Quy chế hoạt động đối tác {BRAND.name}
              </button>
              .
            </span>
          </label>
          {errors.agreementAccepted && (
            <p id="haf-agreement-error" className="haf-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.agreementAccepted}</span>
            </p>
          )}
        </section>

        {alert && (
          <p role="alert" className="haf-alert-banner">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{alert}</span>
          </p>
        )}

        {/* 5.6 Form Footer */}
        <footer className="haf-footer">
          <p className="haf-footer-hint">
            Thông tin đã nhập sẽ được giữ nguyên khi bạn chuyển sang bước tiếp theo hoặc quay lại.
          </p>
          <MotionButton
            type="submit"
            id="btnSubmitForm"
            className="haf-button primary haf-submit-btn"
            disabled={busy}
            aria-busy={busy || undefined}
          >
            <ButtonLoading loading={busy} loadingText="Đang xử lý…">
              <span className="haf-submit-label">
                <span>{submitLabel}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </span>
            </ButtonLoading>
          </MotionButton>
        </footer>
      </form>

      {/* Camera capture modal (triggered only on user click) */}
      {cameraSide && (
        <HostCameraModal
          side={cameraSide.side}
          label={cameraSide.label}
          /* «cameraSide.label» · hiển thị phụ thuộc cameraSide. E00324. Tra nơi truyền E02518. */ onCapture={(file) => onIdentityFile(file, cameraSide.side)}
          /* «cameraSide.label» · hiển thị phụ thuộc cameraSide. E00325. */ onFallbackPicker={() => picker.current[cameraSide.side]?.click()}
          /* «cameraSide.label» · hiển thị phụ thuộc cameraSide · cập nhật qua setCameraSide. E00326. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setCameraSide(null)}
        />
      )}

      {/* Lightbox preview modal */}
      {lightbox && (
        <Modal
          title={lightbox.label}
          className="hob-lightbox-modal"
          /* «lightbox.label» · hiển thị phụ thuộc lightbox · cập nhật qua setLightbox. E00327. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setLightbox(null)}
        >
          <div className="hob-lightbox-body">
            <img src={lightbox.src} alt={lightbox.label} />
          </div>
        </Modal>
      )}

      {/* Terms & Conditions Modal */}
      {termsOpen && (
        <HostTermsModal
          /* hiển thị phụ thuộc termsOpen · cập nhật qua setTermsOpen. E00328. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setTermsOpen(false)}
          /* hiển thị phụ thuộc termsOpen. E00329. Tra nơi truyền E02521. */ onAccept={onAcceptTerms}
        />
      )}
    </section>
  );
}

/*
 * Điểm gọi chính gồm «atob», «url.split», «map», «c.charCodeAt».
 * Nhận «url» · địa chỉ từ bên gọi.
 * Điểm gọi trong mã gồm «sample».
 * H00562 được tham chiếu từ sample.
 */
function dataBlob(url) {
  const bytes = atob(url.split(',')[1]);
  return new Uint8Array([...bytes].map((c) => c.charCodeAt(0)));
}
