/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình hoặc route cho vận hành · chủ trọ · đăng ký.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx», «StaffHostDetailTemplate.jsx», «StaffHostModalTemplate.jsx», «StaffHostShell.jsx», «staff-host-applications.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «supplementNote», «DecisionDialog», «StaffHostRegistrationDetailPage», «copyText», «renderCopyButton», «openModal», «onClick».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffHostRegistrationDetailPage.jsx · F00527 · docs/modules/M04.md. Mở qua /staff/host-registrations/detail, /admin/host-registrations/detail. STAFF, ADMIN, ADMIN. Các thao tác có thể đi qua A00105.
 */
import { MotionButton, AnimatePresence, MotionDialog } from '../../components/motion/MotionUI.jsx';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import { StateView, useToast } from '../../components/PortalUI.jsx';
import { staffHostApi } from '../../services/staff-host-applications.js';
import StaffHostShell, { HostApplicationStatus, date, applicationLabels } from './StaffHostShell.jsx';
import StaffHostDetailTemplate from './StaffHostDetailTemplate.jsx';
import StaffHostModalTemplate from './StaffHostModalTemplate.jsx';

const fields = [
 ['identityImage','Ảnh mặt trước Căn cước / CCCD','Vui lòng thay ảnh mặt trước rõ toàn bộ thẻ, không lóa và không cắt góc.'],
 ['introduction','Ghi chú cho nhân viên xét duyệt','Vui lòng làm rõ thông tin cần bổ sung.'],
 ['accPhone','Số điện thoại liên hệ','Vui lòng cập nhật số điện thoại tại Hồ sơ cá nhân.'],
 ['accFullName','Họ và tên','Vui lòng cập nhật họ và tên tại Hồ sơ cá nhân.'],
 ['accEmail','Email tài khoản','Liên hệ hỗ trợ nếu cần cập nhật email.']
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «commonNote.trim()».
 * Nhận «selected», «commonNote» từ bên gọi.
 * Điểm gọi chính gồm «join», «concat», «map», «fields.find», «selected.key.trim», «commonNote.trim».
 * Điểm gọi trong mã gồm «StaffHostRegistrationDetailPage», «submit».
 * H02540 được tham chiếu từ StaffHostRegistrationDetailPage, submit.
 */
const supplementNote = (selected, commonNote) =>
  Object.keys(selected)
    .map((key) => `${fields.find(([id]) => id === key)[1]}: ${selected[key].trim()}`)
    .concat(commonNote.trim() ? [`Ghi chú chung: ${commonNote.trim()}`] : [])
    .join('\n\n');

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ children, modal, busy, onClose }» từ bên gọi.
 */
function DecisionDialog({ children, modal, busy, onClose }) {
  return (
    <MotionDialog
      className="hr-native-modal hr-decision-dialog"
      aria-describedby="hostDecisionDescription"
      aria-labelledby={{
        approve: 'modalApproveTitle',
        reject: 'modalRejectTitle',
        supplement: 'modalReqChangesTitle'
      }[modal]}
      /* onCancel của MotionDialog chuyển tới event.preventDefault, onClose. E03546. */ onCancel={(event) => {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      {children}
    </MotionDialog>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «!Number.isSafeInteger(id) || id < 1», «!controller.signal.aborted».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id, revision]».
 * Điểm gọi chính gồm «useLocation», «useRef», «location.state.hostRegistrationSearch.startsWith», «useSearchParams», «Number», «params.get».
 * Các lời gọi cập nhật gồm «setLoading», «setError», «setStale», «setData».
 * Trả về cây giao diện cho React render.
 */
export default function StaffHostRegistrationDetailPage() {
  const location = useLocation();
  /* Giữ «pendingRequest» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pendingRequest = useRef(false);
  const backQuery =
    typeof location.state?.hostRegistrationSearch === 'string' && location.state.hostRegistrationSearch.startsWith('?')
      ? location.state.hostRegistrationSearch
      : '';
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const notify = useToast();

  /* Trạng thái «data» được cập nhật qua «setData» trong «StaffHostRegistrationDetailPage». K03188 · Nơi đặt lại gồm submit. */
  const [data, setData] = useState(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «StaffHostRegistrationDetailPage». K03189 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «error» được cập nhật qua «setError» trong «StaffHostRegistrationDetailPage». */
  const [error, setError] = useState('');
  /* Trạng thái «revision» được cập nhật qua «setRevision». K03191 · Nơi đặt lại gồm submit. */
  const [revision, setRevision] = useState(0);
  /* Trạng thái «modal» được cập nhật qua «setModal». K03192 · Nơi đặt lại gồm openModal, submit, modalClick. */
  const [modal, setModal] = useState(null);
  /* Trạng thái «values» được cập nhật qua «setValues». K03193 · Nơi đặt lại gồm openModal, onChange. */
  const [values, setValues] = useState({
    approveNote: '',
    rejectReason: '',
    commonNote: '',
    allowResubmit: true
  });
  /* Trạng thái «selected» được cập nhật qua «setSelected». K03194 · Nơi đặt lại gồm openModal. */
  const [selected, setSelected] = useState({});
  /* Trạng thái «modalError» được cập nhật qua «setModalError». K03195 · Nơi đặt lại gồm openModal, submit, onChange. */
  const [modalError, setModalError] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K03196 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «stale» được cập nhật qua «setStale» trong «StaffHostRegistrationDetailPage». K03197 · Nơi đặt lại gồm submit. */
  const [stale, setStale] = useState(false);
  /* Trạng thái «copiedKey» được cập nhật qua «setCopiedKey». K03198 · Nơi đặt lại gồm copyText. */
  const [copiedKey, setCopiedKey] = useState('');

  /* Hiệu ứng liên quan đến «setLoading», «setError», «setStale» khi phụ thuộc thay đổi, gồm «id», «revision». Hàm trả về phụ trách dọn dẹp. K03199 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setStale(false);
    if (!Number.isSafeInteger(id) || id < 1) {
      setError('Mã hồ sơ không hợp lệ.');
      setLoading(false);
      return () => controller.abort();
    }
    staffHostApi
      .detail(id, controller.signal)
      .then((detail) => {
        if (!controller.signal.aborted) setData(detail);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id, revision]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «current === key».
   * Nhận «key», «value», «label» từ bên gọi.
   * Điểm gọi chính gồm «navigator.clipboard.writeText», «notify».
   * Các lời gọi cập nhật gồm «setCopiedKey», «setTimeout».
   * Xử lý lỗi qua «catch».
   * H02543 nhận thao tác từ E03547.
   */
  async function copyText(key, value, label) {
    if (!value) return;
    try {
      await navigator.clipboard?.writeText(value);
      setCopiedKey(key);
      notify(`Đã sao chép ${label}`);
      setTimeout(() => setCopiedKey((current) => (current === key ? '' : current)), 1800);
    } catch {
      notify(`Không thể sao chép ${label}`);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isCopied».
   * Nhận «key», «value», «label» từ bên gọi.
   * Trả về cây giao diện cho React render.
   */
  function renderCopyButton(key, value, label) {
    const isCopied = copiedKey === key;
    return (
      <button
        type="button"
        className={`shr-copy-btn ${isCopied ? 'is-copied' : ''}`}
        title={`Sao chép ${label}`}
        aria-label={`Sao chép ${label}`}
        /* xét !value · cập nhật qua setCopiedKey, setTimeout. E03547 → H02543. */ onClick={(event) => {
          /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
          event.stopPropagation();
          copyText(key, value, label);
        }}
      >
        {isCopied ? <Check size={12} /> : <Copy size={12} />}
      </button>
    );
  }

  if (loading || error || !data) {
    return (
      <StaffHostShell>
        <section className="staff-content">
          <StateView kind={loading ? 'loading' : 'error'} message={error}>
            {!loading && (
              <MotionButton className="p-button" /* «Thử lại» · hiển thị phụ thuộc !loading · cập nhật qua setRevision. E03548. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision((value) => value + 1)}>
                Thử lại
              </MotionButton>
            )}
          </StateView>
        </section>
      </StaffHostShell>
    );
  }

  const a = data.application;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «a.status !== 'PENDING_REVIEW' || busy».
   * Nhận «kind» từ bên gọi.
   * Các lời gọi cập nhật gồm «setValues», «setSelected», «setModalError», «setModal».
   * Điểm gọi trong mã gồm «onClick».
   * H02545 được tham chiếu từ onClick.
   */
  function openModal(kind) {
    if (a.status !== 'PENDING_REVIEW' || busy) return;
    setValues({ approveNote: '', rejectReason: '', commonNote: '', allowResubmit: true });
    setSelected({});
    setModalError('');
    setModal(kind);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «target.closest('#btnTriggerApprove')», «target.closest('#btnTriggerReject')», «target.closest('#btnTriggerRequestChanges')».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «target.closest», «openModal».
   */
  const onClick = (event) => {
    const target = event.target;
    if (target.closest('#btnTriggerApprove')) openModal('approve');
    if (target.closest('#btnTriggerReject')) openModal('reject');
    if (target.closest('#btnTriggerRequestChanges')) openModal('supplement');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || pendingRequest.current», «modal === 'approve'», «modal === 'reject'».
   * Điểm gọi chính gồm «values.approveNote.trim», «values.rejectReason.trim», «requestedFields.some», «selected.key.trim», «supplementNote», «staffHostApi.review».
   * Các lời gọi cập nhật gồm «setModalError», «setBusy», «setData», «setModal», «setRevision», «setStale».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «modalClick».
   * H02547 được tham chiếu từ modalClick.
   */
  async function submit() {
    if (busy || pendingRequest.current) return;
    let note = '';
    let requestedFields = [];

    if (modal === 'approve') {
      note = values.approveNote.trim();
    } else if (modal === 'reject') {
      note = values.rejectReason.trim();
      if (note.length < 10) {
        setModalError('Vui lòng nêu lý do từ chối cụ thể, ít nhất 10 ký tự.');
        return;
      }
    } else {
      requestedFields = Object.keys(selected);
      if (!requestedFields.length) {
        setModalError('Vui lòng tích chọn ít nhất một mục cần bổ sung.');
        return;
      }
      if (requestedFields.some((key) => selected[key].trim().length < 5)) {
        setModalError('Vui lòng nhập hướng dẫn cụ thể cho từng mục đã chọn.');
        return;
      }
      note = supplementNote(selected, values.commonNote);
    }

    if (note.length > 2000) {
      setModalError('Tổng nội dung gửi tối đa 2000 ký tự.');
      return;
    }

    pendingRequest.current = true;
    setBusy(true);
    setModalError('');
    try {
      const result = await staffHostApi.review(id, {
        decision: { approve: 'APPROVED', reject: 'REJECTED', supplement: 'NEEDS_CHANGES' }[modal],
        note,
        allowResubmit: modal === 'reject' ? values.allowResubmit : true,
        version: a.version,
        requestedFields
      });
      setData((previous) => ({ ...previous, application: result }));
      setModal(null);
      notify(
        result.status === 'APPROVED'
          ? 'Đã phê duyệt và cấp quyền Chủ trọ.'
          : result.status === 'NEEDS_CHANGES'
            ? 'Đã gửi yêu cầu bổ sung cho người đăng ký.'
            : 'Đã từ chối hồ sơ đăng ký.'
      );
      window.dispatchEvent(new Event('hlrcs:staff-updated'));
      setRevision((value) => value + 1);
    } catch (err) {
      setModalError(err.message);
      if (err.status === 409) {
        setStale(true);
        setModal(null);
      }
    } finally {
      pendingRequest.current = false;
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.target.closest('.btn-close-modal,.btn-modal-secondary') && !busy», «event.target.closest('#btnConfirmApprove,#btnConfirmReject,#btnConfirmReqChanges')».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.target.closest», «submit».
   * Các lời gọi cập nhật gồm «setModal».
   * H02548 nhận thao tác từ E03553.
   */
  function modalClick(event) {
    if (event.target.closest('.btn-close-modal,.btn-modal-secondary') && !busy) setModal(null);
    if (event.target.closest('#btnConfirmApprove,#btnConfirmReject,#btnConfirmReqChanges')) submit();
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!name», «type === 'checkbox'».
   * Nhận «event» · sự kiện từ bên gọi.
   * Các lời gọi cập nhật gồm «setValues», «setModalError».
   * H02549 nhận thao tác từ E03554.
   */
  function onChange(event) {
    const { name, value, type, checked } = event.target;
    if (!name) return;
    setValues((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
    setModalError('');
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «key==='identityImage'», «a.hasIdentityImage».
   * Nhận «key» từ bên gọi.
   * Điểm gọi trong mã gồm «StaffHostRegistrationDetailPage».
   * H02550 được tham chiếu từ StaffHostRegistrationDetailPage.
   */
  const currentValue=key=>key==='identityImage'?(a.hasIdentityImage?'Đã có ảnh mặt trước':'Chưa có ảnh định danh'):a[{accPhone:'userPhone',accFullName:'userName',accEmail:'userEmail'}[key]||key]||'Chưa cung cấp';

  const checklist = (
    <>
      {[
        ['Hồ sơ cấp quyền tài khoản', fields.slice(0, 2)],
        ['Thông tin tài khoản chính chủ', fields.slice(2)]
      ].map(([group, items]) => (
        <section className="shrd-schema-group" key={group}>
          <header className="shrd-schema-group-header">
            <strong>{group}</strong>
            <small>{items.length} mục</small>
          </header>
          <div className="shrd-schema-fields-list">
            {items.map(([key, label, instruction]) => (
              <div className="shrd-schema-field-item" key={key}>
                <label className="shrd-field-checkbox-row">
                  <input
                    type="checkbox"
                    checked={Object.hasOwn(selected, key)}
                    disabled={busy || key === 'accEmail'}
                    /* khóa khi busy || key === 'accEmail' · cập nhật qua setSelected, setModalError. E03549. */ onChange={(event) => {
                      const checked = event.target.checked;
                      setSelected((previous) => {
                        const next = { ...previous };
                        if (checked) next[key] = instruction;
                        else delete next[key];
                        return next;
                      });
                      setModalError('');
                    }}
                  />
                  <span className="shrd-field-info">
                    <span className="shrd-field-name">{label}</span>
                    <span className="shrd-field-curr-val">
                      Giá trị hiện tại: <strong>{currentValue(key)}</strong>
                      {key === 'accEmail' && <small>Địa chỉ đăng nhập cố định; thay đổi qua hỗ trợ tài khoản.</small>}
                    </span>
                  </span>
                </label>
                {Object.hasOwn(selected, key) && (
                  <div className="shrd-field-instruction-wrap hr-instruction-visible">
                    <label className="shrd-instruction-label" htmlFor={'instruction-' + key}>
                      Hướng dẫn bổ sung *
                    </label>
                    <textarea
                      id={'instruction-' + key}
                      className="shrd-instruction-input"
                      value={selected[key]}
                      maxLength={600}
                      disabled={busy}
                      /* khóa khi busy · hiển thị phụ thuộc Object.hasOwn(selected, key) · cập nhật qua setSelected, setModalError. E03550. */ onChange={(event) => {
                        const value = event.target.value;
                        setSelected((previous) => ({ ...previous, [key]: value }));
                        setModalError('');
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );

  const events = [
    ...data.history,
    {
      action: 'SUBMITTED',
      note: 'Người dùng gửi hồ sơ xin cấp quyền Chủ trọ.',
      reviewer: a.userName,
      createdAt: a.submittedAt
    }
  ].sort((x, y) => new Date(y.createdAt) - new Date(x.createdAt));

  const history = events.map((event, index) => (
    <article className="shrd-timeline-item" key={index}>
      <div className="shrd-timeline-node" />
      <header className="shrd-timeline-header">
        <strong className="shrd-timeline-title">
          {event.action === 'SUBMITTED' ? 'Gửi hồ sơ đăng ký' : applicationLabels[event.action] || event.action}
        </strong>
        <span className="shrd-timeline-time">{date(event.createdAt)}</span>
      </header>
      <p className="shrd-timeline-actor">
        Bởi: <strong>{event.reviewer}</strong>
      </p>
      {event.note && <div className="shrd-timeline-note">{event.note}</div>}
    </article>
  ));

  const terminal = (
    <div className="shrd-terminal-box">
      <h4 className="shrd-terminal-title">{applicationLabels[a.status]}</h4>
      {a.reviewerNote && <p className="hr-preserve-lines">{a.reviewerNote}</p>}
      <p className="shrd-terminal-meta">
        {a.reviewedBy ? `Đã xử lý bởi ${a.reviewedBy}` : 'Đang chờ người đăng ký cập nhật'} ·{' '}
        {date(a.reviewedAt || a.updatedAt)}
      </p>
      {a.status === 'REJECTED' && (
        <span className={`shrd-resubmit-tag ${a.allowResubmit ? 'is-allowed' : 'is-blocked'}`}>
          {a.allowResubmit ? 'Cho phép chỉnh sửa và nộp lại' : 'Không tiếp nhận nộp lại'}
        </span>
      )}
    </div>
  );

  return (
    <StaffHostShell>
      <StaffHostDetailTemplate
        backHref={`/staff/host-registrations${backQuery}`}
        application={a}
        renderCopyButton={renderCopyButton}
        {...{ date, onClick, history, terminal }}
        statusBadge={<HostApplicationStatus status={a.status} />}
      />
      {stale && (
        <p className="hr-stale" role="alert">
          Hồ sơ đã được nhân viên khác xử lý hoặc vừa thay đổi trạng thái.{' '}
          <MotionButton
            /* «Tải lại dữ liệu» · hiển thị phụ thuộc stale · cập nhật qua setModal, setRevision. E03551. */ onClick={() => {
              setModal(null);
              setRevision((value) => value + 1);
            }}
          >
            Tải lại dữ liệu
          </MotionButton>
        </p>
      )}
      <AnimatePresence>
        {modal && (
          <DecisionDialog {...{ modal, busy }} /* hiển thị phụ thuộc modal · cập nhật qua setModal. E03552. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setModal(null)}>
            <StaffHostModalTemplate
              {...{ modal, values, busy, checklist }}
              application={a}
              selectedCount={Object.keys(selected).length}
              error={modalError}
              totalCharacters={supplementNote(selected, values.commonNote).length}
              /* hiển thị phụ thuộc modal · xét event.target.closest('.btn-close-modal,.btn-modal-secondary') && !busy · cập nhật qua setModal. E03553 → H02548. Đích có thể có A00105. */ onClick={modalClick}
              /* hiển thị phụ thuộc modal · xét !name · cập nhật qua setValues, setModalError. E03554 → H02549. */ onChange={onChange}
            />
          </DecisionDialog>
        )}
      </AnimatePresence>
    </StaffHostShell>
  );
}
