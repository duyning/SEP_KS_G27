/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ · vị trí.
 * Phụ thuộc nội bộ gồm «PropertyAddressLookup.jsx», «PropertyLocationMap.jsx», «FieldWrapper.jsx», «property-registration.js».
 * Được tham chiếu từ «RegistrationWizard.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyLocationStep».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PropertyLocationStep.jsx · F00379 · docs/modules/M09.md.
 */
import { MapPin, Navigation } from 'lucide-react';
import FieldWrapper from './FieldWrapper.jsx';
import PropertyAddressLookup from '../PropertyAddressLookup.jsx';
import PropertyLocationMap from '../PropertyLocationMap.jsx';
import { AREAS } from '../../services/property-registration.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «area === 'Tân Xã'».
 * Nhận «{ data, errors, submitting, lookup, inputProps, onApplyLookup, onSelectLocation }» từ bên gọi.
 * Điểm gọi chính gồm «join», «inputProps», «AREAS.map», «filter», «data.addressDetail.trim».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyLocationStep({
  data,
  errors,
  submitting,
  lookup,
  inputProps,
  onApplyLookup,
  onSelectLocation
}) {
  const coordinateError = errors.latitude || errors.longitude;

  return (
    <div className="prw-step-body">
      {/* Part A: Structured Address */}
      <section className="prw-group-card" aria-labelledby="prw-group-address">
        <div className="prw-group-head">
          <span className="prw-group-icon" aria-hidden="true">
            <Navigation size={17} />
          </span>
          <div>
            <h4 id="prw-group-address">Thông tin địa chỉ</h4>
            <p>Tìm nhanh địa chỉ hoặc chọn từ khu vực tổng quát đến số nhà, ngõ chi tiết.</p>
          </div>
        </div>

        <div className="prw-lookup-box">
          <PropertyAddressLookup
            lookup={lookup}
            resolveDetails
            showPinLookup={false}
            coordinates={data}
            disabled={submitting}
            locationKey={[data.latitude, data.longitude, data.addressDetail, data.commune, data.nearby].join('|')}
            /* khóa khi submitting. E01997. Tra nơi truyền E02022. */ onApply={onApplyLookup}
          />
        </div>

        <div className="prw-two-col">
          <FieldWrapper
            name="provinceDisplay"
            label="Tỉnh / Thành phố"
            hint="Khu vực hoạt động hiện tại của hệ thống."
          >
            <input
              id="provinceDisplay"
              type="text"
              value="TP. Hà Nội (Đô thị vệ tinh Hòa Lạc)"
              readOnly
              className="prw-readonly-input"
              aria-readonly="true"
            />
          </FieldWrapper>

          <FieldWrapper
            name="commune"
            label="Xã / Khu vực tại Hòa Lạc"
            required
            hint="Chọn đơn vị hành chính / khu vực của nhà trọ."
            error={errors.commune}
          >
            <select {...inputProps('commune')} required>
              <option value="">— Chọn khu vực —</option>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area === 'Tân Xã' ? 'Tân Xã (Gần ĐH FPT, hồ Tân Xã)' : area}
                </option>
              ))}
            </select>
          </FieldWrapper>
        </div>

        <div className="prw-stack-sm">
          <FieldWrapper
            name="addressDetail"
            label="Địa chỉ chi tiết"
            required
            count={data.addressDetail.length}
            max={255}
            hint="Ghi rõ số nhà, ngõ/ngách, xóm, thôn (từ 10 đến 255 ký tự)."
            error={errors.addressDetail}
          >
            <input
              {...inputProps('addressDetail')}
              maxLength={255}
              autoComplete="street-address"
              required
              placeholder="Ví dụ: Số 18, ngõ 12, Thôn 2"
            />
          </FieldWrapper>

          <FieldWrapper
            name="nearby"
            label="Mô tả vị trí dễ tìm / Điểm lân cận"
            optional
            count={data.nearby.length}
            max={255}
            hint="Giúp người thuê ước lượng nhanh khoảng cách đi học, đi làm hằng ngày."
            error={errors.nearby}
          >
            <input
              {...inputProps('nearby')}
              maxLength={255}
              placeholder="Ví dụ: Cách ĐH FPT 800m, gần chợ Tân Xã, đầu ngõ có quán tạp hóa..."
            />
          </FieldWrapper>
        </div>
      </section>

      {/* Part B: Interactive location map */}
      <section className="prw-group-card" aria-labelledby="prw-group-map">
        <div className="prw-group-head">
          <span className="prw-group-icon" aria-hidden="true">
            <MapPin size={17} />
          </span>
          <div>
            <h4 id="prw-group-map">Vị trí trên bản đồ</h4>
            <p>Nhấn vào bản đồ, kéo ghim hoặc dùng nút “Vị trí hiện tại” để đánh dấu đúng cổng nhà trọ.</p>
          </div>
        </div>

        <PropertyLocationMap
          showHint={false}
          commune={data.commune}
          latitude={data.latitude}
          longitude={data.longitude}
          address={[data.addressDetail.trim(), data.commune].filter(Boolean).join(', ')}
          error={errors.location || (coordinateError && 'Vị trí đã lưu không hợp lệ. Hãy chọn lại vị trí trên bản đồ.')}
          /* onSelect của PropertyLocationMap chuyển tới onSelectLocation. E01998. Tra nơi truyền E02023. */ onSelect={onSelectLocation}
        />
      </section>
    </div>
  );
}
