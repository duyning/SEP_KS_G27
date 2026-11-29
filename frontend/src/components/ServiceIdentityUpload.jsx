import { useEffect, useId, useState } from 'react';
import UIField from './common/Field.jsx';
import UIButton from './common/Button.jsx';
import { identitySides } from '../services/service-registration.js';

function IdentitySide({ side, file, existing, error, onChange, onDownload }) {
  const [preview, setPreview] = useState('');
  const id = useId();
  useEffect(() => {
    if (!file || !['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) { setPreview(''); return; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <div className="svc-identity-side">
    <UIField label={side.label + ' *'} error={error} helper={existing ? 'Đã có ảnh. Chọn ảnh mới nếu cần thay thế.' : 'JPG hoặc PNG, tối đa 5 MB.'}>
      <input id={id} name={side.name} type="file" accept="image/jpeg,image/png" required={!existing} onChange={event => {
        const chosen = event.target.files?.[0]; if (chosen) onChange(chosen);
        event.target.value = '';
      }} />
    </UIField>
    {preview && <img src={preview} alt={'Ảnh đã chọn: ' + side.label.replace('Mặt', 'mặt')} />}
    {file ? <><small>{file.name}</small><UIButton type="button" variant="secondary" onClick={() => onChange(null)}>Bỏ ảnh {side.label.replace('Mặt', 'mặt')}</UIButton></>
      : existing ? <UIButton type="button" variant="secondary" onClick={() => onDownload(existing)}>Tải {side.label.replace('Mặt', 'mặt')} đã nộp</UIButton>
      : <p className="svc-field-hint">Chưa tải ảnh</p>}
  </div>;
}

export default function ServiceIdentityUpload({ identity, documents, errors, onChange, onDownload }) {
  return <section className="svc-identity-upload" aria-label="Xác minh căn cước công dân">
    <h4>Xác minh căn cước công dân</h4>
    <p>Tải rõ hai mặt CCCD của chủ dịch vụ, đủ bốn góc và không bị lóa. Nhân viên sẽ kiểm tra trước khi duyệt hồ sơ.</p>
    <p className="svc-field-hint">Ảnh được lưu riêng tư, chỉ chủ hồ sơ và nhân viên/quản trị viên xét duyệt có quyền xem.</p>
    <div className="svc-identity-grid">{identitySides.map(side => <IdentitySide key={side.name} side={side}
      file={identity[side.name]} existing={documents.find(doc => doc.documentType === side.type)} error={errors[side.name]}
      onChange={file => onChange(side.name, file)} onDownload={onDownload} />)}</div>
  </section>;
}
