/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Màn hình hoặc route cho chủ trọ · nhà trọ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «PropertyAddressLookup.jsx», «PropertyDescriptionAssist.jsx», «PropertyLocationMap.jsx», «PropertyPhotoGuide.jsx», «PropertyTypeField.jsx», «ReverificationNotice.jsx».
 * Được tham chiếu từ «HostOnboardingPage.jsx», «HostPropertyEditPage.jsx», «NotificationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «EditInlineNote», «Photo», «Editor», «allowed», «change», «field», «addPhotos».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPropertyEditForm.jsx · F00486 · docs/modules/M05.md.
 */
import PropertyTypeField from '../../components/PropertyTypeField.jsx';
import PropertyPhotoGuide from '../../components/PropertyPhotoGuide.jsx';
import PropertyDescriptionAssist from '../../components/PropertyDescriptionAssist.jsx';
import ReverificationNotice from '../../components/ReverificationNotice.jsx';
import { MotionButton, AnimatePresence } from '../../components/motion/MotionUI.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, FileText, ImagePlus, LockKeyhole, Save, Send, ShieldCheck, Trash2 } from 'lucide-react';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import PropertyAddressLookup from '../../components/PropertyAddressLookup.jsx';
import { applyLocationSuggestion } from '../../services/property-location.js';
import PropertyLocationMap from '../../components/PropertyLocationMap.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { AMENITIES, AREAS, DEFAULT_QUIET_HOURS_TIME, DOCUMENTS, PROPERTY_TYPES, RULES, getQuietHoursTime, hasQuietHoursRule, setQuietHoursRule, validateRegistrationFile } from '../../services/property-registration.js';
import { propertyEditForm, restoreEditDraft, validatePropertyEdit } from '../../services/property-edit.js';
import { parseSupplementFeedback } from '../../services/supplement-request.js';
import '../../styles/host-property-edit.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «items?.length», «!note».
 * Nhận «{ note, items }» từ bên gọi.
 * Điểm gọi chính gồm «items.map».
 * Trả về cây giao diện cho React render.
 */
function EditInlineNote({ note, items }) {
  if (items?.length) {
    return <div className="hpe-inline-note hpe-inline-note-list" role="note">
      <AlertCircle size={15} />
      <div>
        <strong>Cần bổ sung hình ảnh ({items.length} mục):</strong>
        <ul>{items.map(item => <li key={item.key}><strong>{item.label}:</strong> {item.note}</li>)}</ul>
      </div>
    </div>;
  }
  if (!note) return null;
  return <div className="hpe-inline-note" role="note">
    <AlertCircle size={14} />
    <div><strong>Ghi chú cần sửa:</strong> <span>{note}</span></div>
  </div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file», «!controller.signal.aborted», «url».
 * Nhận «{ file, id, onRemove, disabled, api=hostApi }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [file, id]».
 * Điểm gọi chính gồm «useState», «URL.createObjectURL», «catch», «then», «api.propertyPhoto».
 * Các lời gọi cập nhật gồm «setUrl».
 * Trả về cây giao diện cho React render.
 */
function Photo({ file, id, onRemove, disabled, api=hostApi }) {
  /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «Photo». */
  const [url, setUrl] = useState('');
  /* Hiệu ứng liên quan đến «URL.createObjectURL», «setUrl», «catch» khi phụ thuộc thay đổi, gồm «file», «id». Hàm trả về phụ trách dọn dẹp. K02534 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => { const controller = new AbortController(); let objectUrl; if (file) { objectUrl = URL.createObjectURL(file); setUrl(objectUrl); } else api.propertyPhoto(id, controller.signal).then(blob => { if (!controller.signal.aborted) { objectUrl = URL.createObjectURL(blob); setUrl(objectUrl); } }).catch(() => { }); return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); }; }, [file, id]);
  return <div className="hpe-photo">{url ? <img src={url} alt={file?.name || 'Ảnh nhà trọ đã gửi'} /> : <span>Không tải được ảnh</span>}<MotionButton type="button" disabled={disabled} aria-label={`Bỏ ảnh ${file?.name || id}`} /* khóa khi disabled. E02741. */ onClick={onRemove}><Trash2 size={15} /></MotionButton></div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «snapshot.status === 'NEEDS_SUPPLEMENT'», «snapshot.propertyId», «quietChecked».
 * Nhận «{ snapshot, onDone, api=hostApi, onboarding=false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useAuth», «useToast», «useState», «restoreEditDraft», «sessionStorage.getItem», «propertyEditForm».
 * Xử lý lỗi qua «catch».
 * Trả về cây giao diện cho React render.
 */
export function Editor({ snapshot, onDone, api=hostApi, onboarding=false }) {
  const { user } = useAuth(); const notify = useToast();
  const key = `hlrcs:property-edit:${user?.userId}:${snapshot.registrationId}`;
  /* Trạng thái «form» được cập nhật qua «setForm». K02537 · Nơi đặt lại gồm change. */
  const [form, setForm] = useState(() => { try { return restoreEditDraft(snapshot, JSON.parse(sessionStorage.getItem(key) || 'null')); } catch { return propertyEditForm(snapshot.details); } });
  /* Trạng thái «quietTimeDraft» được cập nhật qua «setQuietTimeDraft». */
  const [quietTimeDraft, setQuietTimeDraft] = useState(() => getQuietHoursTime(form.selectedRules));
  /* Trạng thái «retained» được cập nhật qua «setRetained». */
  const [retained, setRetained] = useState(snapshot.photos.map(file => file.documentId)); const [photos, setPhotos] = useState([]); const [documents, setDocuments] = useState({});
  /* Trạng thái «errors» được cập nhật qua «setErrors». K02542 · Nơi đặt lại gồm change, addPhotos, check. */
  const [errors, setErrors] = useState({}); const [failure, setFailure] = useState(''); const [busy, setBusy] = useState(false); const [confirm, setConfirm] = useState(false); const request = useRef();
  /*
   * Điểm gọi chính gồm «snapshot.editableFields.includes».
   * Nhận «field» từ bên gọi.
   * Điểm gọi trong mã gồm «Editor», «change», «field».
   * H02154 được tham chiếu từ Editor, change.
   */
  const allowed = field => !busy && snapshot.editableFields.includes(field);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «allowed(field)».
   * Nhận «field», «value» từ bên gọi.
   * Điểm gọi chính gồm «allowed».
   * Các lời gọi cập nhật gồm «setForm», «setErrors».
   * H02155 nhận thao tác từ E02742, E02743, E02744.
   */
  const change = (field, value) => { if (allowed(field)) { setForm(previous => ({ ...previous, [field]: value })); setErrors(previous => ({ ...previous, [field]: undefined })); } };
  useEffect(() => () => request.current?.abort(), []);
  const supplement = snapshot.status === 'NEEDS_SUPPLEMENT'
    ? parseSupplementFeedback({ reasonNote: snapshot.reasonNote, requestedFields: snapshot.requestedFields, fieldNotes: snapshot.fieldNotes })
    : { hasInlineNotes: false, requestedKeys: [], notesByKey: {}, photoItems: [], generalNote: '' };
  const { notesByKey, photoItems } = supplement;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «note», «options», «multiline».
   * Nhận «name» · tên, «label», «{ multiline = false, options, max = 255, type = 'text', note } = {}» từ bên gọi.
   * Điểm gọi chính gồm «snapshot.editableFields.includes», «allowed», «options.map».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «Editor».
   * H02156 được tham chiếu từ Editor.
   */
  const field = (name, label, { multiline = false, options, max = 255, type = 'text', note } = {}) => <label className={`hpe-field ${note ? 'is-flagged' : ''}`} key={name}><span>{label}{!snapshot.editableFields.includes(name) && <small><LockKeyhole size={11} />Đã khóa</small>}</span>{options ? <select id={name} value={form[name] || ''} disabled={!allowed(name)} /* khóa khi !allowed(name) · hiển thị phụ thuộc nhánh của options · xét allowed(field) · cập nhật qua setForm, setErrors. E02742 → H02155. */ onChange={event => change(name, event.target.value)}>{options.map(value => <option key={value}>{value}</option>)}</select> : multiline ? <textarea id={name} rows={4} maxLength={max} value={form[name] || ''} disabled={!allowed(name)} /* khóa khi !allowed(name) · hiển thị phụ thuộc nhánh của multiline · xét allowed(field) · cập nhật qua setForm, setErrors. E02743 → H02155. */ onChange={event => change(name, event.target.value)} /> : <input id={name} type={type} maxLength={max} value={form[name] || ''} disabled={!allowed(name)} /* khóa khi !allowed(name) · hiển thị phụ thuộc nhánh của multiline · xét allowed(field) · cập nhật qua setForm, setErrors. E02744 → H02155. */ onChange={event => change(name, event.target.value)} />}<EditInlineNote note={note} /><span className="hpe-error" role={errors[name] ? 'alert' : undefined}>{errors[name]}</span></label>;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «error», «files.length + photos.length + retained.length > 10».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «find», «files.map», «validateRegistrationFile».
   * Các lời gọi cập nhật gồm «setErrors», «setPhotos».
   * H02157 nhận thao tác từ E02758.
   */
  const addPhotos = event => { const files = [...event.target.files]; event.target.value = ''; const error = files.map(file => validateRegistrationFile(file)).find(Boolean); if (error) return setErrors(previous => ({ ...previous, photos: error })); if (files.length + photos.length + retained.length > 10) return setErrors(previous => ({ ...previous, photos: 'Mỗi nhà trọ tối đa 10 ảnh.' })); setPhotos(previous => [...previous, ...files]); setErrors(previous => ({ ...previous, photos: undefined })); };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «onboarding», «errors[key]», «Object.keys(found).length».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validatePropertyEdit», «focus», «document.getElementById», «includes».
   * Các lời gọi cập nhật gồm «setErrors», «setFailure», «setConfirm».
   * H02158 nhận thao tác từ E02747.
   */
  const check = event => { event.preventDefault(); const found = validatePropertyEdit(form, retained, photos, documents, snapshot.documents); if(onboarding)for(const key of ['idCard','idCardBack'])if(errors[key])found[key]=errors[key]; setErrors(found); setFailure(''); if (Object.keys(found).length) { document.getElementById(['latitude', 'longitude', 'location'].includes(Object.keys(found)[0]) ? 'property-pasted-address' : Object.keys(found)[0])?.focus(); return; } setConfirm(true); };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current», «controller.signal.aborted», «!controller.signal.aborted».
   * Điểm gọi chính gồm «api.resubmitProperty», «sessionStorage.removeItem», «notify», «onDone».
   * Các lời gọi cập nhật gồm «setBusy», «setFailure», «setConfirm».
   * Xử lý lỗi qua «catch», «error».
   * H02159 nhận thao tác từ E02764.
   */
  const submit = async () => {
    if (request.current) return; const controller = new AbortController(); request.current = controller; setBusy(true); setFailure(''); try {
      const result = await api.resubmitProperty(snapshot.registrationId, { details: form, versionToken: snapshot.versionToken, retainedPhotoIds: retained }, photos, documents, controller.signal);
      if (controller.signal.aborted) return; try { sessionStorage.removeItem(key); } catch { } notify?.('Đã gửi hồ sơ. Vui lòng chờ staff xét duyệt.', 'success'); onDone(result);
    } catch (error) { if (!controller.signal.aborted) { setConfirm(false); setFailure(error.message); } } finally { request.current = null; if (!controller.signal.aborted) setBusy(false); }
  };
  /*
   * Điểm gọi chính gồm «sessionStorage.setItem», «notify».
   * Các lời gọi cập nhật gồm «setFailure».
   * Xử lý lỗi qua «catch».
   * H02160 nhận thao tác từ E02761.
   */
  const save = () => { try { const { termsAccepted, ...fields } = form; sessionStorage.setItem(key, JSON.stringify({ versionToken: snapshot.versionToken, fields })); notify?.('Đã lưu nháp trên trình duyệt. Ảnh và tài liệu mới cần chọn lại khi mở lại trang.', 'success'); } catch { setFailure('Không lưu được bản nháp trên trình duyệt.'); } };
  const revision = snapshot.mode === 'CHANGE_REQUEST';
  const returnTo = snapshot.propertyId ? `/host/property?propertyId=${snapshot.propertyId}` : `/host/property?registrationId=${snapshot.registrationId}`;
  /*
   * Trả về cây giao diện cho React render.
   * Nhận «title» · tiêu đề, «content» từ bên gọi.
   * Điểm gọi trong mã gồm «Editor».
   * H02161 được tham chiếu từ Editor.
   */
  const section = (title, content) => <section className="hpe-panel"><h3>{title}</h3>{content}</section>;
  const quietChecked = hasQuietHoursRule(form.selectedRules);
  const activeQuietTime = quietChecked ? getQuietHoursTime(form.selectedRules) : quietTimeDraft;
  const groupIdentity = onboarding || snapshot.documents.some(file => file.type === 'ID_CARD_BACK');
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «type==='ID_CARD_BACK'», «grouped», «docNote».
   * Nhận «key», «label», «type» · loại, «grouped = false» từ bên gọi.
   * Điểm gọi chính gồm «snapshot.documents.find», «includes», «allowed».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «Editor».
   * H02162 được tham chiếu từ Editor.
   */
  const documentField = (key, label, type, grouped = false) => { const current = snapshot.documents.find(file => file.type === type); const docNote = notesByKey[type] || (type==='ID_CARD_BACK'?notesByKey.ID_CARD:undefined); return <div className={`${grouped ? 'hpe-identity-side' : 'hpe-document'} ${docNote ? 'is-flagged' : ''}`} key={key}><h4><FileText size={17} />{label}</h4><EditInlineNote note={docNote} /><p>{documents[key] ? `Tài liệu mới: ${documents[key].name}` : current?.fileName || 'Chưa đính kèm'}</p><input id={key} type="file" aria-label={`Thay tài liệu ${label}`} accept={onboarding&&['ID_CARD','ID_CARD_BACK'].includes(type)?'image/jpeg,image/png':'application/pdf,image/jpeg,image/png,image/webp'} disabled={!allowed(type)} /* khóa khi !allowed(type) · cập nhật qua setErrors, setDocuments. E02745 → H03006. */ onChange={event => { const file = event.target.files[0]; event.target.value = ''; if (!file) return; const error = onboarding&&['ID_CARD','ID_CARD_BACK'].includes(type)&&(!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024)?'Chọn ảnh JPG hoặc PNG, tối đa 5 MB.':validateRegistrationFile(file, true); setErrors(previous => ({ ...previous, [key]: error || undefined })); if (!error) setDocuments(previous => ({ ...previous, [key]: file })); }} />{documents[key] && <MotionButton type="button" disabled={busy} /* «Giữ tài liệu cũ» · khóa khi busy · hiển thị phụ thuộc documents[key] · cập nhật qua setDocuments, setErrors. E02746. */ onClick={() => {setDocuments(previous => { const next = { ...previous }; delete next[key]; return next; });setErrors(previous=>({...previous,[key]:undefined}));}}>Giữ tài liệu cũ</MotionButton>}{errors[key] && <p className="hpe-error" role="alert">{errors[key]}</p>}</div>;
  };
  return <form /* xét onboarding · cập nhật qua setErrors, setFailure, setConfirm. E02747 → H02158. */ onSubmit={check} className="hpe-editor" noValidate>
    <ReverificationNotice required={snapshot.reverificationRequired} reasons={snapshot.reverificationReasons} status={snapshot.status} note={snapshot.reasonNote}/>
    <header className="hpe-heading"><span><ShieldCheck size={17} />{revision ? 'Đề nghị thay đổi thông tin' : 'Chỉnh sửa & Gửi lại hồ sơ'}</span><h2>{snapshot.details.name}</h2><p>{revision ? 'Đổi địa chỉ, vị trí bản đồ, người quản lý hoặc giấy tờ định danh/quyền quản lý sẽ tạm ẩn nhà trọ để tái xác minh. Sửa nội dung thông thường giữ bản đã duyệt công khai. Phiên bản mới chỉ áp dụng khi staff duyệt.' : 'Sau khi gửi lại, hồ sơ chuyển sang Chờ xét duyệt và tạm khóa chỉnh sửa.'}</p></header>
    {snapshot.reasonNote && !revision && <aside className="hpe-review-note">
      <strong>{supplement.hasInlineNotes ? `Yêu cầu bổ sung của Staff (${supplement.requestedKeys.length} mục)` : 'Yêu cầu / Phản hồi của staff'}</strong>
      {supplement.hasInlineNotes
        ? <>
            <p>Ghi chú chi tiết đã được đặt trực tiếp ngay tại từng mục cần sửa bên dưới.</p>
            {supplement.generalNote && <p className="hpe-general-note"><strong>Ghi chú chung:</strong> {supplement.generalNote}</p>}
          </>
        : <p>{snapshot.reasonNote}</p>}
    </aside>}
    {snapshot.status === 'NEEDS_SUPPLEMENT' && <p className="hpe-notice">{snapshot.legacyScope ? 'Yêu cầu cũ chưa có danh sách trường cụ thể. Bạn có thể chỉnh sửa hồ sơ để gửi staff kiểm tra lại.' : 'Chỉ các mục staff yêu cầu bổ sung được mở để chỉnh sửa. Các thông tin còn lại đã khóa.'}</p>}
    <div className="hpe-columns"><div className="hpe-fields">
      {section('1. Thông tin cơ bản', <div className="hpe-grid">{field('name', 'Tên nhà trọ', { max: 100, note: notesByKey.name })}<div><PropertyTypeField value={form.propertyType} /* khóa khi !allowed('propertyType') · xét allowed(field) · cập nhật qua setForm, setErrors. E02748 → H02155. */ onChange={value=>change('propertyType',value)} disabled={!allowed('propertyType')} error={errors.propertyType}/><EditInlineNote note={notesByKey.propertyType}/></div><div className="hpe-wide">{field('description', 'Mô tả nhà trọ', { multiline: true, max: 2000, note: notesByKey.description })}<PropertyDescriptionAssist form={form} /* khóa khi !allowed('description') · xét allowed(field) · cập nhật qua setForm, setErrors. E02749 → H02155. */ onApply={value=>change('description',value)} disabled={!allowed('description')}/></div>{notesByKey.contact && <div className="hpe-wide"><EditInlineNote note={notesByKey.contact} /></div>}{field('managerName', 'Người quản lý', { max: 100 })}{field('contactPhone', 'Hotline liên hệ', { max: 20, type: 'tel' })}{field('zaloPhone', 'Zalo liên hệ (tùy chọn)', { max: 20, type: 'tel' })}</div>)}
      {section('2. Vị trí nhà trọ', <>{snapshot.editableFields.includes('latitude') && snapshot.editableFields.includes('longitude') && <PropertyAddressLookup lookup={api.lookup} resolveDetails disabled={busy} coordinates={form} locationKey={[form.latitude, form.longitude, form.addressDetail, form.commune, form.nearby].join('|')} /* khóa khi busy · hiển thị phụ thuộc snapshot.editableFields.includes('latitude') && snapshot.editableFields.includes('longitude') · cập nhật qua setForm, setErrors. E02750 → H02992. */ onApply={data => { if (!busy) { setForm(previous => applyLocationSuggestion(previous, data, snapshot.editableFields)); setErrors(previous => ({ ...previous, location: undefined, latitude: undefined, longitude: undefined })); } }} />}<div className="hpe-grid">{field('addressDetail', 'Địa chỉ chi tiết', { note: notesByKey.address })}{field('commune', 'Xã / Khu vực', { options: AREAS, note: notesByKey.commune })}<div className="hpe-wide">{field('nearby', 'Địa điểm lân cận (tùy chọn)', { note: notesByKey.nearby })}</div></div><EditInlineNote note={notesByKey.coordinates} />{snapshot.editableFields.includes('latitude') && snapshot.editableFields.includes('longitude') && <PropertyLocationMap hideCoordinates commune={form.commune} latitude={form.latitude} longitude={form.longitude} address={`${form.addressDetail}, ${form.commune}`} /* hiển thị phụ thuộc snapshot.editableFields.includes('latitude') && snapshot.editableFields.includes('longitude') · cập nhật qua setForm. E02751. */ onSelect={(latitude, longitude) => { if (!busy) setForm(previous => ({ ...previous, latitude: String(latitude), longitude: String(longitude) })); }} />}{(errors.location || errors.latitude || errors.longitude) && <p className="hpe-error" role="alert">{errors.location || errors.latitude || errors.longitude} Hãy chọn lại vị trí trên bản đồ.</p>}</>)}
      {section('3. Tiện ích & Quy định chung', <><h4>Tiện ích chung của nhà trọ</h4><EditInlineNote note={notesByKey.amenities} /><div className="hpe-options">{AMENITIES.map(([key, label]) => <label key={key}><input type="checkbox" checked={form.amenities.includes(key)} disabled={!allowed('amenities')} /* khóa khi !allowed('amenities') · xét allowed(field) · cập nhật qua setForm, setErrors. E02752 → H02155. */ onChange={event => change('amenities', event.target.checked ? [...form.amenities, key] : form.amenities.filter(value => value !== key))} />{label}</label>)}</div><h4>Quy định nhà trọ</h4><EditInlineNote note={notesByKey.rules} /><div className="hpe-options">{RULES.map(([key, label]) => key === 'quietHours'
        ? <div key="quietHours" className={`hpe-quiet-hours ${quietChecked ? 'selected' : ''} ${!allowed('selectedRules') ? 'is-disabled' : ''}`}>
            <label>
              <input type="checkbox" checked={quietChecked} disabled={!allowed('selectedRules')} /* khóa khi !allowed('selectedRules') · hiển thị phụ thuộc nhánh của key === 'quietHours' · xét allowed(field) · cập nhật qua setQuietHoursRule, setForm, setErrors. E02753 → H02155, H03001. */ onChange={event => change('selectedRules', setQuietHoursRule(form.selectedRules, event.target.checked, activeQuietTime))} />
              <span>Giữ trật tự sau</span>
            </label>
            <input
              type="time"
              className="hpe-quiet-time"
              aria-label="Giờ giữ trật tự"
              value={activeQuietTime}
              disabled={!allowed('selectedRules')}
              /* «Giờ giữ trật tự» · khóa khi !allowed('selectedRules') · hiển thị phụ thuộc nhánh của key === 'quietHours' · xét allowed(field) · cập nhật qua setQuietTimeDraft, setQuietHoursRule, setForm. E02754 → H02155, H03001. */ onChange={event => {
                const nextTime = event.target.value || DEFAULT_QUIET_HOURS_TIME;
                setQuietTimeDraft(nextTime);
                change('selectedRules', setQuietHoursRule(form.selectedRules, true, nextTime));
              }}
            />
          </div>
        : <label key={key}><input type="checkbox" checked={form.selectedRules.includes(key)} disabled={!allowed('selectedRules')} /* khóa khi !allowed('selectedRules') · hiển thị phụ thuộc nhánh của key === 'quietHours' · xét allowed(field) · cập nhật qua setForm, setErrors. E02755 → H02155. */ onChange={event => change('selectedRules', event.target.checked ? [...form.selectedRules, key] : form.selectedRules.filter(value => value !== key))} />{label}</label>)}</div>{field('rules', 'Nội quy bổ sung (tùy chọn)', { multiline: true, max: 2000 })}</>)}
      {section('4. Hình ảnh nhà trọ', <><PropertyPhotoGuide/><EditInlineNote items={photoItems} /><p>Giữ lại ảnh đã gửi hoặc thêm ảnh mới. JPG, PNG, WEBP, tối đa 5 MB/ảnh, tổng cộng 1–10 ảnh.</p><div className="hpe-photos">{snapshot.photos.filter(file => retained.includes(file.documentId)).map(file => <Photo api={api} key={file.documentId} id={file.documentId} disabled={!allowed('photos')} /* khóa khi !allowed('photos') · cập nhật qua setRetained. E02756. */ onRemove={() => setRetained(previous => previous.filter(id => id !== file.documentId))} />)}{photos.map((file, index) => <Photo api={api} key={`${file.name}-${index}`} file={file} disabled={!allowed('photos')} /* khóa khi !allowed('photos') · cập nhật qua setPhotos. E02757. */ onRemove={() => setPhotos(previous => previous.filter((_, i) => i !== index))} />)}</div><label className="hpe-upload"><ImagePlus size={17} />Chọn thêm ảnh<input id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={!allowed('photos')} /* khóa khi !allowed('photos') · xét error · cập nhật qua setErrors, setPhotos. E02758 → H02157. */ onChange={addPhotos} /></label>{errors.photos && <p className="hpe-error" role="alert">{errors.photos}</p>}</>)}
      {section('5. Hồ sơ xác minh', <><p>Tài liệu được lưu riêng tư, chỉ chủ trọ và nhân viên có quyền truy cập. Giữ nguyên tài liệu đã gửi nếu không cần thay thế.</p>{DOCUMENTS.map(([key, label], index) => {
        const type = ['OWNERSHIP', 'ID_CARD', 'FIRE_SAFETY'][index];
        if (type !== 'ID_CARD' || !groupIdentity) return documentField(key, label, type);
        return <div className="hpe-document hpe-identity-document" key="identity">
          <h4><FileText size={17} aria-hidden="true" />CCCD chủ trọ</h4>
          <p>Mặt trước và mặt sau đã nộp. Chỉ chọn ảnh mới cho mặt cần thay thế.</p>
          <div className="hpe-identity-grid">
            {documentField('idCard', 'Mặt trước CCCD', 'ID_CARD', true)}
            {documentField('idCardBack', 'Mặt sau CCCD', 'ID_CARD_BACK', true)}
          </div>
        </div>;
      })}</>)}
      <section className="hpe-panel"><label className="hpe-consent"><input id="termsAccepted" type="checkbox" checked={form.termsAccepted} disabled={busy} /* khóa khi busy · cập nhật qua setForm, setErrors. E02759. */ onChange={event => { setForm(previous => ({ ...previous, termsAccepted: event.target.checked })); setErrors(previous => ({ ...previous, termsAccepted: undefined })); }} /><span>Tôi xác nhận thông tin và tài liệu gửi lại là chính xác và đồng ý gửi staff xét duyệt.</span></label>{errors.termsAccepted && <p className="hpe-error" role="alert">{errors.termsAccepted}</p>}</section>
    </div><aside className="hpe-sidebar"><section className="hpe-panel"><ShieldCheck size={24} /><h3>Quy trình xét duyệt</h3><ol><li>Chỉnh sửa thông tin được phép.</li><li>Kiểm tra và gửi lại hồ sơ.</li><li>Nhân viên thẩm định nội dung thay đổi.</li><li>{snapshot.propertyId ? 'Cập nhật bản công khai khi được phê duyệt.' : 'Nhà trọ được tạo và hiển thị sau khi được phê duyệt.'}</li></ol><p>Giá loại phòng và tình trạng phòng được quản lý riêng, không bị khóa bởi đề nghị thay đổi thông tin nhà trọ.</p></section></aside></div>
    {failure && <p className="hpe-error hpe-server-error" role="alert">{failure}</p>}<footer className="hpe-panel hpe-actions"><Link className="p-button" /* «Hủy chỉnh sửa» · Đích theo to. E02760. */ to={onboarding?'/become-host':returnTo}>Hủy chỉnh sửa</Link><MotionButton className="p-button" type="button" disabled={busy} /* «Lưu bản nháp» · khóa khi busy · cập nhật qua setFailure. E02761 → H02160. */ onClick={save}><Save size={16} />Lưu bản nháp</MotionButton><MotionButton className="p-button primary" disabled={busy} type="submit"><Send size={16} />{revision ? 'Gửi đề nghị thay đổi' : 'Gửi lại xét duyệt'}</MotionButton></footer>
    <AnimatePresence>{confirm && <Modal title={revision ? 'Xác nhận gửi đề nghị thay đổi' : 'Xác nhận gửi lại hồ sơ'} /* hiển thị phụ thuộc confirm · cập nhật qua setConfirm. E02762. */ onClose={() => { if (!busy) setConfirm(false); }}><p>{revision ? 'Thay đổi thông tin quan trọng sẽ tạm ẩn nhà trọ đến khi staff tái xác minh thành công. Thay đổi nội dung thông thường vẫn giữ bản đã duyệt hiển thị.' : 'Hồ sơ sẽ chuyển sang Chờ xét duyệt. Bạn chưa thể chỉnh sửa tiếp trong lúc staff kiểm tra.'}</p><p>Ảnh giữ lại: {retained.length} · Ảnh mới: {photos.length} · Tài liệu thay thế: {Object.keys(documents).length}</p><div className="hpe-actions"><MotionButton type="button" className="p-button" disabled={busy} /* «Kiểm tra lại» · khóa khi busy · hiển thị phụ thuộc confirm · cập nhật qua setConfirm. E02763. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirm(false)}>Kiểm tra lại</MotionButton><MotionButton type="button" className="p-button primary" disabled={busy} /* khóa khi busy · hiển thị phụ thuộc confirm · xét request.current · cập nhật qua setBusy, setFailure, setConfirm. E02764 → H02159. Tra nơi truyền E02513. */ onClick={submit}>{busy ? 'Đang gửi...' : 'Xác nhận gửi'}</MotionButton></div></Modal>}</AnimatePresence>
  </form>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!id», «!controller.signal.aborted», «state.loading».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id, retry]».
 * Điểm gọi chính gồm «useSearchParams», «params.get», «useNavigate», «useState», «catch», «then».
 * Các lời gọi cập nhật gồm «setState».
 * Trả về cây giao diện cho React render.
 */
export default function HostPropertyEditForm() {
  const [params] = useSearchParams(); const id = params.get('registrationId'); const navigate = useNavigate(); const [state, setState] = useState({ loading: true, data: null, error: '' }); const [retry, setRetry] = useState(0);
  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «id», «retry». Hàm trả về phụ trách dọn dẹp. K02552 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => { if (!id) { setState({ loading: false, data: null, error: 'Hãy chọn hồ sơ nhà trọ cần chỉnh sửa từ Nhà trọ của tôi.' }); return; } const controller = new AbortController(); setState({ loading: true, data: null, error: '' }); hostApi.propertyEdit(id, controller.signal).then(data => { if (!controller.signal.aborted) setState({ loading: false, data, error: '' }); }).catch(error => { if (!controller.signal.aborted) setState({ loading: false, data: null, error: error.message }); }); return () => controller.abort(); }, [id, retry]);
  return <div className="hpe-page"><Link className="hpe-back" /* «Nhà trọ của tôi» · Đích «/host/property». E02765. */ to="/host/property"><ArrowLeft size={16} />Nhà trọ của tôi</Link>{state.loading ? <StateView kind="loading" /> : state.error ? <StateView kind="error" message={state.error}><MotionButton className="p-button" /* «Tải lại hồ sơ» · hiển thị phụ thuộc nhánh của state.error · cập nhật qua setRetry. E02766. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRetry(n => n + 1)}>Tải lại hồ sơ</MotionButton></StateView> : <Editor key={`${id}-${state.data.versionToken}`} snapshot={state.data} /* hiển thị phụ thuộc nhánh của state.error. E02767. */ onDone={record => navigate(state.data.propertyId ? `/host/property?propertyId=${state.data.propertyId}` : `/host/property?registrationId=${record.registrationId}`, { replace: true })} />}</div>;
}
