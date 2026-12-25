/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý xác minh.
 * Phụ thuộc nội bộ gồm «StaffUI.jsx», «VerificationLocationMap.jsx», «MotionUI.jsx», «property-registration.js», «staff.js», «verification-detail.js», «verification-identity-documents.css».
 * Được tham chiếu từ «VerificationHostApplication.jsx», «StaffPropertyVerificationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SectionHeading», «VerificationFields», «VerificationGallery», «VerificationPropertyInfo», «VerificationOwnerInfo», «VerificationDocuments», «VerificationHistory».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * VerificationDetailSections.jsx · F00266 · docs/modules/M04.md. Các thao tác có thể đi qua A00387.
 */
import { useEffect, useState } from 'react';
import { Check, Eye, FileCheck2, FileText, History, House, ImageOff, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { MotionButton } from './motion/MotionUI.jsx';
import { staffApi } from '../services/staff.js';
import { AMENITIES, formatRuleLabel } from '../services/property-registration.js';
import { attachmentSize, reviewActionLabels, newestVerificationAttachments } from '../services/verification-detail.js';
import { staffDate } from './StaffUI.jsx';
import VerificationLocationMap from './VerificationLocationMap.jsx';
import '../styles/verification-identity-documents.css';

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ number, title, icon: Icon, children }» từ bên gọi.
 */
export function SectionHeading({ number, title, icon: Icon, children }) {
  return (
    <header className="svd-section-heading">
      <h3>
        <span>
          <Icon size={18} />
        </span>
        {number}. {title}
      </h3>
      {children}
    </header>
  );
}

/*
 * Điểm gọi chính gồm «rows.map».
 * Nhận «{ rows }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function VerificationFields({ rows }) {
  return (
    <dl className="sw-detail-fields svd-fields">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? 'Chưa cung cấp'}</dd>
        </div>
      ))}
    </dl>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «controller.signal.aborted», «!blob.type.startsWith('image/')», «!controller.signal.aborted».
 * Nhận «{ registrationId, photos, onOpen }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [registrationId, photos]».
 * Điểm gọi chính gồm «useState», «catch», «then», «staffApi.file», «blob.type.startsWith», «Error».
 * Các lời gọi cập nhật gồm «setSelected», «setImages».
 * Xử lý lỗi qua «Error».
 * Trả về cây giao diện cho React render.
 */
function VerificationGallery({ registrationId, photos, onOpen }) {
  /* Trạng thái «selected» được cập nhật qua «setSelected» trong «VerificationGallery». */
  const [selected, setSelected] = useState(photos[0]?.documentId);
  /* Trạng thái «images» được cập nhật qua «setImages» trong «VerificationGallery». */
  const [images, setImages] = useState({});
  /* Hiệu ứng liên quan đến «setSelected», «setImages», «catch» khi phụ thuộc thay đổi, gồm «registrationId», «photos». Hàm trả về phụ trách dọn dẹp. K01240 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    setSelected(photos[0]?.documentId);
    setImages({});
    const controller = new AbortController();
    const urls = [];
    for (const file of photos) {
      staffApi
        .file(registrationId, file.documentId, controller.signal)
        .then(blob => {
          if (controller.signal.aborted) return;
          if (!blob.type.startsWith('image/')) throw Error('Invalid image');
          const url = URL.createObjectURL(blob);
          urls.push(url);
          setImages(previous => ({ ...previous, [file.documentId]: url }));
        })
        .catch(() => {
          if (!controller.signal.aborted) setImages(previous => ({ ...previous, [file.documentId]: null }));
        });
    }
    return () => {
      controller.abort();
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [registrationId, photos]);
  if (!photos.length) {
    return (
      <div className="svd-gallery-empty">
        <ImageOff size={30} />
        <p>Chủ trọ chưa gửi hình ảnh nhà trọ.</p>
      </div>
    );
  }
  const active = photos.find(file => file.documentId === selected) || photos[0];
  return (
    <div className="svd-gallery">
      <button
        type="button"
        className="svd-gallery-main"
        disabled={!images[active.documentId]}
        aria-label="Phóng to ảnh nhà trọ"
        /* «Phóng to ảnh nhà trọ» · khóa khi !images[active.documentId]. E01198. */ onClick={() => onOpen(active)}
      >
        {images[active.documentId] ? (
          <img src={images[active.documentId]} alt={`Ảnh nhà trọ ${active.fileName || ''}`} />
        ) : (
          <span className="svd-image-missing">
            <ImageOff size={30} />
            {images[active.documentId] === null ? 'Không tải được ảnh.' : 'Đang tải ảnh...'}
          </span>
        )}
      </button>
      <div className="sw-photo-gallery svd-gallery-thumbnails" aria-label="Chọn ảnh nhà trọ">
        {photos.map((file, index) => (
          <button
            type="button"
            key={file.documentId}
            aria-label={`Chọn ảnh nhà trọ ${index + 1}`}
            aria-pressed={file.documentId === active.documentId}
            /* cập nhật qua setSelected. E01199. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSelected(file.documentId)}
          >
            {images[file.documentId] ? <img src={images[file.documentId]} alt={`Ảnh ${index + 1}`} /> : <ImageOff size={18} />}
          </button>
        ))}
      </div>
      <p className="svd-gallery-caption">
        Ảnh {photos.indexOf(active) + 1}/{photos.length} · {active.fileName || 'Ảnh nhà trọ'}
      </p>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «form?.termsAccepted».
 * Nhận «{ summary, submission: form, photos, onOpen }» từ bên gọi.
 * Điểm gọi chính gồm «map», «AMENITIES.find», «formatRuleLabel».
 * Trả về cây giao diện cho React render.
 */
export function VerificationPropertyInfo({ summary, submission: form, photos, onOpen }) {
  return (
    <section id="svd-section-property" className="sw-panel svd-section">
      <SectionHeading number={1} title="Thông tin Nhà trọ thẩm định" icon={House}>
        {form?.propertyType && <span className="svd-type-badge">{form.propertyType}</span>}
      </SectionHeading>
      <h2 className="svd-property-name">{summary.name}</h2>
      <p className="svd-property-address">{summary.address || 'Chưa cung cấp địa chỉ'}</p>
      {!form && (
        <p className="sw-warning">
          Hồ sơ cũ chưa có đầy đủ thông tin theo cấu trúc mới. Các mục chưa được lưu sẽ hiển thị là chưa cung cấp.
        </p>
      )}
      <VerificationLocationMap summary={summary} submission={form} />
      <VerificationGallery registrationId={summary.registrationId} photos={photos} /* onOpen của VerificationGallery chuyển tới onOpen. E01200. Tra nơi truyền E03569. Đích có thể có A00387. */ onOpen={onOpen} />
      <div className="svd-property-copy">
        <h4>Mô tả tổng quan của nhà trọ</h4>
        <p>{form?.description || 'Chưa cung cấp mô tả nhà trọ.'}</p>
      </div>
      <h4 className="svd-label">Tiện ích &amp; Cơ sở vật chất khai báo</h4>
      <div className="sw-detail-tags svd-tags">
        {(form?.amenities || []).map(key => (
          <span key={key}>
            <Check size={12} />
            {AMENITIES.find(([value]) => value === key)?.[1] || key}
          </span>
        ))}
        {!form?.amenities?.length && <p>Chưa cung cấp tiện ích.</p>}
      </div>
      <h4 className="svd-label">Quy định chung của nhà trọ</h4>
      <div className="sw-detail-tags svd-tags rules">
        {(form?.selectedRules || []).map(key => (
          <span key={key}>
            <Check size={12} />
            {formatRuleLabel(key)}
          </span>
        ))}
        {!form?.selectedRules?.length && <p>Chưa cung cấp quy định.</p>}
      </div>
      {form?.rules && <p className="svd-custom-rules">{form.rules}</p>}
      <p className="svd-consent">
        <ShieldCheck size={14} />
        {form?.termsAccepted
          ? 'Chủ trọ đã xác nhận cam kết thông tin và tài liệu chính xác.'
          : 'Hồ sơ chưa lưu xác nhận cam kết thông tin.'}
      </p>
    </section>
  );
}

/*
 * Điểm gọi chính gồm «charAt», «summary.ownerName.trim».
 * Nhận «{ summary, submission: form }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function VerificationOwnerInfo({ summary, submission: form }) {
  return (
    <section id="svd-section-owner" className="sw-panel svd-section">
      <SectionHeading number={2} title="Thông tin Chủ trọ & Người đại diện quản lý" icon={UserRound}>
        <span className="svd-owner-role">Room Host</span>
      </SectionHeading>
      <div className="svd-owner">
        <span className="svd-owner-avatar">{summary.ownerName?.trim()?.charAt(0) || <UserRound size={22} />}</span>
        <div>
          <strong>{summary.ownerName || 'Chưa cung cấp tên chủ trọ'}</strong>
          <span className="svd-account-tag">Tài khoản chủ trọ</span>
        </div>
      </div>
      <VerificationFields
        rows={[
          ['Số điện thoại tài khoản', summary.ownerPhone || null],
          ['Địa chỉ email', summary.ownerEmail || null],
          ['Người quản lý / Đại diện', form?.managerName || null],
          ['Hotline tiếp khách', form?.contactPhone || null],
          ['Zalo liên hệ', form?.zaloPhone || null],
        ]}
      />
    </section>
  );
}

const documentTypes = [
  [
    'OWNERSHIP',
    'Giấy phép kinh doanh',
    'Giấy phép kinh doanh cơ sở lưu trú (kèm văn bản ủy quyền nếu người quản lý đại diện).',
  ],
  [
    'ID_CARD',
    'CCCD chủ trọ',
    'Giấy tờ định danh chủ trọ hoặc người đại diện được ủy quyền.',
  ],
  [
    'FIRE_SAFETY',
    'Chứng nhận an toàn PCCC',
    'Chứng nhận đủ điều kiện / an toàn phòng cháy chữa cháy của cơ sở.',
  ],
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!order.has(file.type)», «order.has('ID_CARD_BACK')», «type==='ID_CARD'».
 * Nhận «{ documents, onOpen, loading, error }» từ bên gọi.
 * Điểm gọi chính gồm «newestVerificationAttachments», «orderedDocuments.forEach», «order.has», «order.set», «order.get», «sort».
 * Trả về cây giao diện cho React render.
 */
export function VerificationDocuments({ documents, onOpen, loading, error }) {
  const orderedDocuments=newestVerificationAttachments(documents),order=new Map();
  orderedDocuments.forEach((file,index)=>{if(!order.has(file.type))order.set(file.type,index);});
  if(order.has('ID_CARD_BACK'))order.set('ID_CARD',Math.min(order.get('ID_CARD')??999,order.get('ID_CARD_BACK')));
  const types=[...documentTypes].sort((a,b)=>(order.get(a[0])??999)-(order.get(b[0])??999));
  return (
    <section id="svd-section-documents" className="sw-panel svd-section">
      <SectionHeading number={3} title="Hồ sơ tài liệu xác minh đính kèm" icon={FileText}>
        <span className="svd-private-badge">
          <LockKeyhole size={12} />
          Bảo mật Staff
        </span>
      </SectionHeading>
      <p className="svd-security-notice">
        <ShieldCheck size={17} />
        <span>
          <strong>Bảo mật hồ sơ tư nhân:</strong> Tài liệu phục vụ xác minh pháp lý và nhân thân, chỉ xem qua quyền truy
          cập nội bộ; không hiển thị công khai cho người thuê.
        </span>
      </p>
      <div className="svd-document-list">
        {types.map(([type, label, description]) => {
          const file = orderedDocuments.find(item => item.type === type);
          if(type==='ID_CARD'){
            const back=orderedDocuments.find(item=>item.type==='ID_CARD_BACK');
            const sides=back?[[file,'Mặt trước','Xem CCCD mặt trước'],[back,'Mặt sau','Xem CCCD mặt sau']]:[[file,'Tệp CCCD đã nộp','Xem CCCD']];
            return <article className="svd-document svd-document-identity" key={type}>
              <header><FileCheck2 size={24}/><div><h4>{label}</h4><p>{back?'Mặt trước và mặt sau CCCD được lưu chung trong một mục.':description}</p></div></header>
              <div className={`svd-identity-files${back?' has-two-sides':''}`}>{sides.map(([image,side,action])=><section className="svd-identity-side" key={side} aria-label={`CCCD — ${side}`}>
                <h5>{side}</h5>
                <div className={`svd-document-file ${!image?'missing':image.verificationStatus==='REJECTED'?'rejected':''}`}><FileText size={18}/><div><strong>{image?.fileName||'Chưa đính kèm tài liệu'}</strong>{image&&<small>{attachmentSize(image.fileSize)||'Dung lượng chưa được lưu'} · Tải lên: {image.uploadedAt?staffDate(image.uploadedAt):'Chưa lưu thời điểm'}</small>}</div><span>{image&&['APPROVED','VERIFIED'].includes(image.verificationStatus)?'Đã xác minh':image?.verificationStatus==='REJECTED'?'Chưa hợp lệ':image?'Đã nộp':'Chưa nộp'}</span></div>
                <MotionButton type="button" className="sw-outline small" disabled={!image||loading} /* khóa khi !image||loading. E01201. Tra nơi truyền E03571. Đích có thể có A00387. */ onClick={()=>onOpen(image)}><Eye size={14}/>{action}</MotionButton>
              </section>)}</div>
            </article>;
          }
          const approved = file && ['APPROVED', 'VERIFIED'].includes(file.verificationStatus);
          const rejected = file?.verificationStatus === 'REJECTED';
          return (
            <article className="svd-document" key={type}>
              <header>
                <FileCheck2 size={24} />
                <div>
                  <h4>{label}</h4>
                  <p>{description}</p>
                </div>
              </header>
              <div className={`svd-document-file ${!file ? 'missing' : rejected ? 'rejected' : ''}`}>
                <FileText size={18} />
                <div>
                  <strong>{file?.fileName || 'Chưa đính kèm tài liệu'}</strong>
                  {file && (
                    <small>
                      {attachmentSize(file.fileSize) || 'Dung lượng chưa được lưu'} · Tải lên:{' '}
                      {file.uploadedAt ? staffDate(file.uploadedAt) : 'Chưa lưu thời điểm'}
                    </small>
                  )}
                </div>
                <span>{approved ? 'Đã xác minh' : rejected ? 'Chưa hợp lệ' : file ? 'Đã nộp' : 'Chưa nộp'}</span>
              </div>
              <footer>
                <MotionButton
                  type="button"
                  className="sw-outline small"
                  disabled={!file || loading}
                  /* «Xem tài liệu» · khóa khi !file || loading. E01202. Tra nơi truyền E03571. Đích có thể có A00387. */ onClick={() => onOpen(file)}
                >
                  <Eye size={14} />
                  Xem tài liệu
                </MotionButton>
              </footer>
            </article>
          );
        })}
      </div>
      {loading && (
        <p className="svd-file-loading" role="status">
          Đang tải tài liệu...
        </p>
      )}
      {error && (
        <p className="sw-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

/*
 * Điểm gọi chính gồm «sort», «map», «submissionEvents.filter», «Date.parse», «staffDate», «sorted.map».
 * Nhận «{ summary, history, submissionEvents = [] }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function VerificationHistory({ summary, history, submissionEvents = [] }) {
  const sorted = [
    ...history,
    ...submissionEvents
      .filter(event => event.action !== 'CHANGE_REQUESTED')
      .map(event => ({
        logId: `submission-${event.eventId}`,
        staffName: event.actorName,
        action: event.action,
        createdAt: event.createdAt,
      })),
  ].sort((a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0));
  return (
    <section id="svd-section-history" className="sw-panel svd-section">
      <SectionHeading number={4} title="Nhật ký xử lý & Lịch sử thẩm định" icon={History} />
      <ol className="sw-activity svd-history">
        <li>
          <strong>Chủ trọ gửi hồ sơ xác minh</strong>
          <p>Thực hiện bởi: {summary.ownerName || 'Chủ trọ'}</p>
          <time>{staffDate(summary.createdAt)}</time>
        </li>
        {sorted.map(item => (
          <li key={item.logId}>
            <strong>{reviewActionLabels[item.action] || item.action}</strong>
            <p>Thực hiện bởi: {item.staffName || 'Chưa lưu người xử lý'}</p>
            {item.note && <blockquote>{item.note}</blockquote>}
            <time>{staffDate(item.createdAt)}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}
