/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp thành phần giao diện xử lý xác minh · vị trí · bản đồ.
 * Phụ thuộc nội bộ gồm «AccommodationMap.jsx», «verification-detail.js».
 * Được tham chiếu từ «VerificationDetailSections.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VerificationLocationMap».
 * VerificationLocationMap.jsx · F00268 · docs/modules/M09.md.
 */
import { MapPin } from 'lucide-react';
import { verificationLocation } from '../services/verification-detail.js';
import { RoomLocationMap } from './AccommodationMap.jsx';

/*
 * Điểm gọi chính gồm «verificationLocation».
 * Nhận «{ summary, submission }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function VerificationLocationMap({ summary, submission }) {
  const { coordinates, address } = verificationLocation(summary, submission);

  return (
    <section className="svd-location">
      <header>
        <MapPin size={18} aria-hidden="true" />
        <div>
          <h4>Vị trí nhà trọ &amp; Bản đồ định vị</h4>
          <p>Đối chiếu vị trí chủ trọ đã ghim · Chế độ chỉ xem</p>
        </div>
      </header>
      <dl className="svd-address">
        <div><dt>Địa chỉ đầy đủ:</dt><dd>{address || 'Chưa cung cấp địa chỉ'}</dd></div>
        {submission?.nearby && <div><dt>Địa điểm lân cận:</dt><dd>{submission.nearby}</dd></div>}
      </dl>
      <RoomLocationMap
        room={{
          propertyName: summary.name,
          address,
          latitude: coordinates?.[0],
          longitude: coordinates?.[1],
        }}
      />
      <p className="svd-map-note">Staff đối chiếu bản đồ, không chỉnh sửa vị trí trong hồ sơ.</p>
    </section>
  );
}
