/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý phòng.
 * Điểm đọc đầu tiên gồm «RoomLeaseFields».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «key==='leaseEndDate'&&data.leaseStartDate», «errors[key]».
 * Nhận «{data,onChange,errors={},prefix='lease'}» từ bên gọi.
 * Điểm gọi chính gồm «map», «Boolean».
 * Trả về cây giao diện cho React render.
 * RoomLeaseFields.jsx · F00228 · docs/modules/M05.md.
 */
export default function RoomLeaseFields({data,onChange,errors={},prefix='lease'}){
 return <div className="hr-form-grid">{[['leaseStartDate','Ngày bắt đầu ở'],['leaseEndDate','Ngày kết thúc ở']].map(([key,label])=><div className="hr-field" key={key}><label htmlFor={`${prefix}-${key}`}>{label} <b>*</b></label><input id={`${prefix}-${key}`} type="date" required min={key==='leaseEndDate'&&data.leaseStartDate?data.leaseStartDate:'0001-01-01'} max="9999-12-31" value={data[key]||''} /* onChange của input chuyển tới onChange. E00787. */ onChange={event=>onChange(key,event.target.value)} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key]?`${prefix}-${key}-error`:undefined}/>{errors[key]&&<p className="hr-field-error" role="alert" id={`${prefix}-${key}-error`}>{errors[key]}</p>}</div>)}</div>;
}
