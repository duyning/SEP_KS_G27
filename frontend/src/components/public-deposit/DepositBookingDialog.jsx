/*
 * Module Xem phòng và lịch hẹn · Web React.
 * Cung cấp thành phần giao diện xử lý đặt cọc.
 * Phụ thuộc nội bộ gồm «DepositContactFields.jsx», «Modal.jsx», «PublicDepositPrimitives.jsx», «public-deposit-helpers.js».
 * Được tham chiếu từ «RoomDepositDialogs.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DepositBookingDialog», «handleFormSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * DepositBookingDialog.jsx · F00386 · docs/modules/M11.md.
 */
import { useId, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Clock,
  DoorOpen,
  Loader2,
  Maximize,
  QrCode,
  Users,
  Wallet,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { validateDepositContact } from '../DepositContactFields.jsx';
import {
  depositMoney,
  depositMethodAvailable,
  depositRoomName,
  normalizePhoneInput,
  validateBookingForm,
} from './public-deposit-helpers.js';
import { BookingStepper } from './PublicDepositPrimitives.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «method === 'SEPAY_TRANSFER'», «thumbUrl».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useId», «useState», «depositRoomName», «depositMoney», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export default function DepositBookingDialog({
  room,
  roomDetail,
  canReserve,
  transferEnabled,
  method,
  onChangeMethod,
  busy,
  formError,
  onClearError,
  onSubmit,
  onClose,
}) {
  const formId = useId();
  /* Trạng thái «name» · tên được cập nhật qua «setName». */
  const [name, setName] = useState('');
  /* Trạng thái «phone» · điện thoại được cập nhật qua «setPhone». */
  const [phone, setPhone] = useState('');
  /* Trạng thái «email» · địa chỉ thư điện tử được cập nhật qua «setEmail». */
  const [email, setEmail] = useState('');
  /* Trạng thái «fieldErrors» được cập nhật qua «setFieldErrors». K01829 · Nơi đặt lại gồm handleFormSubmit. */
  const [fieldErrors, setFieldErrors] = useState({});

  const selectedTransferUnavailable = !depositMethodAvailable(method, transferEnabled, room.deposit);
  const thumbUrl = roomDetail?.photos?.[0] || null;
  const ctaLabel = busy
    ? 'Đang tạo đơn…'
    : method === 'SEPAY_TRANSFER'
    ? 'Xác nhận và thanh toán'
    : 'Xác nhận đặt cọc';

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(errors).length === 0», «invalid», «invalidField».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validateBookingForm», «name.trim», «normalizePhoneInput», «email.trim», «validateDepositContact».
   * Các lời gọi cập nhật gồm «setFieldErrors».
   * H01628 nhận thao tác từ E02040.
   */
  function handleFormSubmit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    const errors = validateBookingForm({ name, phone });
    const contact = { name: name.trim(), phone: normalizePhoneInput(phone), email: email.trim() };
    if (Object.keys(errors).length === 0) {
      const invalid = validateDepositContact(contact);
      if (invalid) errors[invalid.field] = invalid.message;
    }
    setFieldErrors(errors);
    const invalidField = Object.keys(errors)[0];
    if (invalidField) {
      event.currentTarget.elements[invalidField]?.focus();
      return;
    }

    onSubmit({
      ...contact,
      method,
    });
  }

  return (
    <Modal
      title="Đặt cọc giữ phòng"
      subtitle={depositRoomName(room.number)}
      className="pbd-modal pbd-booking-modal"
      maxWidth="580px"
      closeDisabled={busy}
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
      /* «Đặt cọc giữ phòng» · điểm xử lý onClose. E02039. */ onClose={() => { if (!busy) onClose(); }}
      footer={
        <div className="pbd-sticky-bar">
          <div className="pbd-sticky-deposit">
            <span>Tổng tiền đặt cọc</span>
            <strong>{depositMoney(room.deposit)}</strong>
          </div>
          <button /* Gửi biểu mẫu liên kết qua thuộc tính form qua handleFormSubmit. Nút bị khóa khi busy || !canReserve || selectedTransferUnavailable. Tra E02040 tại biểu mẫu. */
            type="submit"
            form={formId}
            className="pbd-btn pbd-btn-primary"
            disabled={busy || !canReserve || selectedTransferUnavailable}
          >
            {busy && <Loader2 size={16} className="pbd-spin" aria-hidden="true" />}
            <span>{ctaLabel}</span>
          </button>
        </div>
      }
    >
      <form id={formId} className="pbd-dialog-scroll" /* xét Object.keys(errors).length === 0 · cập nhật qua setFieldErrors. E02040 → H01628. */ onSubmit={handleFormSubmit} noValidate>
        <BookingStepper currentStep={1} />

        {/* Room Summary Card */}
        <section className="pbd-room-summary" aria-label="Tóm tắt phòng đặt cọc">
          <div className="pbd-room-summary-thumb" aria-hidden="true">
            {thumbUrl ? <img src={thumbUrl} alt="" /> : <DoorOpen size={26} />}
          </div>
          <div className="pbd-room-summary-info">
            <strong>{depositRoomName(room.number)}</strong>
            <span>{room.type || 'Chưa cập nhật loại phòng'}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', alignItems: 'center', marginTop: 2 }}>
              <span className="pbd-room-summary-price">
                {depositMoney(room.price)}/tháng
              </span>
              {roomDetail?.area != null && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Maximize size={12} aria-hidden="true" />
                  {roomDetail.area} m²
                </span>
              )}
              {roomDetail?.capacity != null && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Users size={12} aria-hidden="true" />
                  {roomDetail.capacity} người
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Tenant Info Card */}
        <section className="pbd-form-card" aria-label="Thông tin khách thuê">
          <h4>Thông tin người đặt cọc</h4>

          <div className="pbd-field">
            <label htmlFor={`${formId}-name`}>Họ và tên</label>
            <input
              id={`${formId}-name`}
              name="name"
              type="text"
              className={`pbd-input ${fieldErrors.name ? 'has-error' : ''}`}
              value={name}
              disabled={busy}
              autoComplete="name"
              placeholder="Nhập họ và tên của bạn"
              aria-invalid={Boolean(fieldErrors.name) || undefined}
              /* «Nhập họ và tên của bạn» · khóa khi busy · cập nhật qua setName, setFieldErrors. E02041. */ onChange={event => {
                setName(event.target.value);
                if (fieldErrors.name) setFieldErrors(prev => ({ ...prev, name: '' }));
                if (formError) onClearError();
              }}
            />
            {fieldErrors.name && (
              <p className="pbd-field-error" role="alert">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="pbd-field">
            <label htmlFor={`${formId}-phone`}>Số điện thoại</label>
            <input
              id={`${formId}-phone`}
              name="phone"
              type="tel"
              inputMode="tel"
              className={`pbd-input ${fieldErrors.phone ? 'has-error' : ''}`}
              value={phone}
              disabled={busy}
              autoComplete="tel"
              placeholder="VD: 0912345678"
              aria-invalid={Boolean(fieldErrors.phone) || undefined}
              /* «VD: …» · khóa khi busy · cập nhật qua setPhone, setFieldErrors. E02042. */ onChange={event => {
                setPhone(event.target.value);
                if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: '' }));
                if (formError) onClearError();
              }}
            />
            {fieldErrors.phone && (
              <p className="pbd-field-error" role="alert">
                {fieldErrors.phone}
              </p>
            )}
          </div>
          <div className="pbd-field">
            <label htmlFor={formId + '-email'}>Email nhận thông báo</label>
            <input
              id={formId + '-email'}
              name="email"
              type="email"
              className={fieldErrors.email ? 'pbd-input has-error' : 'pbd-input'}
              value={email}
              disabled={busy}
              autoComplete="email"
              maxLength={254}
              required
              aria-invalid={Boolean(fieldErrors.email) || undefined}
              aria-describedby={formId + '-email-help'}
              /* «email» · khóa khi busy · cập nhật qua setEmail, setFieldErrors. E02043. */ onChange={event => {
                setEmail(event.target.value);
                if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
                if (formError) onClearError();
              }}
            />
            <small id={formId + '-email-help'}>Dùng để nhận thông báo về đơn đặt cọc.</small>
            {fieldErrors.email && <p className="pbd-field-error" role="alert">{fieldErrors.email}</p>}
          </div>
        </section>

        {/* Payment Method Radio Cards */}
        <section className="pbd-form-card" aria-label="Phương thức thanh toán">
          <h4>Phương thức thanh toán</h4>

          <div className="pbd-method-list" role="radiogroup" aria-label="Chọn phương thức thanh toán"
            onKeyDown={event => {
              const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
              if (!step) return;
              event.preventDefault();
              const choices = [...event.currentTarget.querySelectorAll('button:enabled')];
              const next = choices[(choices.indexOf(event.target) + step + choices.length) % choices.length];
              next?.focus();
              next?.click();
            }}
          >
            <button
              type="button"
              role="radio"
              aria-checked={method === 'SEPAY_TRANSFER'}
              disabled={busy || !transferEnabled}
              className={`pbd-method-card ${method === 'SEPAY_TRANSFER' ? 'is-selected' : ''}`}
              /* khóa khi busy || !transferEnabled. E02044. */ onClick={() => {
                onChangeMethod('SEPAY_TRANSFER');
                onClearError();
              }}
            >
              <span className="pbd-radio-dot" aria-hidden="true" />
              <span className="pbd-method-icon" aria-hidden="true">
                <QrCode size={19} />
              </span>
              <span className="pbd-method-copy">
                <strong>
                  Chuyển khoản ngân hàng qua VietQR
                  {!transferEnabled ? ' (Tạm dừng)' : ''}
                </strong>
                <span id={!transferEnabled ? 'deposit-transfer-status' : undefined} role={!transferEnabled ? 'status' : undefined}>
                  {transferEnabled
                    ? 'Quét mã VietQR để chuyển khoản, hệ thống tự động đối soát giao dịch.'
                    : 'Chủ trọ hiện chưa bật chuyển khoản tự động. Vui lòng chọn tiền mặt.'}
                </span>
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={method === 'CASH'}
              disabled={busy}
              className={`pbd-method-card ${method === 'CASH' ? 'is-selected' : ''}`}
              /* khóa khi busy. E02045. */ onClick={() => {
                onChangeMethod('CASH');
                onClearError();
              }}
            >
              <span className="pbd-radio-dot" aria-hidden="true" />
              <span className="pbd-method-icon" aria-hidden="true">
                <Banknote size={19} />
              </span>
              <span className="pbd-method-copy">
                <strong>Tiền mặt – chờ chủ trọ xác nhận</strong>
                <span>Giao tiền trực tiếp cho chủ trọ và chờ chủ trọ xác nhận trên hệ thống.</span>
              </span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={method === 'MIXED'}
              disabled={busy || !depositMethodAvailable('MIXED', transferEnabled, room.deposit)}
              className={method === 'MIXED' ? 'pbd-method-card is-selected' : 'pbd-method-card'}
              onClick={() => {
                onChangeMethod('MIXED');
                onClearError();
              }}
            >
              <span className="pbd-radio-dot" aria-hidden="true" />
              <span className="pbd-method-icon" aria-hidden="true"><Wallet size={19} /></span>
              <span className="pbd-method-copy">
                <strong>Kết hợp tiền mặt và chuyển khoản</strong>
                <span>{transferEnabled
                  ? 'Chủ trọ xác nhận số tiền mặt đã nhận. Bạn quét mã QR để chuyển phần còn lại.'
                  : 'Tạm dừng vì chủ trọ chưa bật chuyển khoản tự động.'}</span>
              </span>
            </button>
          </div>
        </section>

        {room.status !== 'AVAILABLE' && (
          <div className="pbd-alert is-warning" role="note">
            <div className="pbd-alert-main">
              <AlertCircle size={16} aria-hidden="true" />
              <p>Phòng đang có người thuê. Vui lòng thống nhất ngày bàn giao với chủ trọ.</p>
            </div>
          </div>
        )}

        <div className="pbd-alert is-info" role="note">
          <div className="pbd-alert-main">
            <Clock size={16} aria-hidden="true" />
            <p>
              Thời hạn giữ phòng sẽ hiển thị ngay sau khi tạo đơn.
            </p>
          </div>
        </div>

        {/* Deposit Summary Card */}
        <div className="pbd-deposit-summary">
          <span>Tổng tiền đặt cọc</span>
          <strong>{depositMoney(room.deposit)}</strong>
        </div>

        {!canReserve && (
          <div className="pbd-alert is-danger" role="alert">
            <div className="pbd-alert-main">
              <AlertCircle size={17} aria-hidden="true" />
              <p>Phòng không còn sẵn sàng để đặt cọc. Vui lòng quay lại chọn phòng khác.</p>
            </div>
          </div>
        )}

        {formError && (
          <div className="pbd-alert is-danger" role="alert">
            <div className="pbd-alert-main">
              <AlertCircle size={17} aria-hidden="true" />
              <p>{formError}</p>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
