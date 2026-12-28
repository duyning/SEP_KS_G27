/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác phòng cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «RoomBillingPage.jsx», «RoomDetailModal.jsx», «RoomEditorModal.jsx», «RoomTenancyPanel.jsx», «RoomUtilitiesPage.jsx», «BillingDetailDrawer.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «isRoomStatus», «emptyRoom», «editRoom», «validateLeaseDates», «valid», «leaseDateLabel», «validateRoom».
 * rooms.js · F00613 · docs/modules/M05.md.
 */
export const roomStatusLabels={VACANT:'Còn trống',OCCUPIED:'Đã có người thuê',DEPOSITED:'Đã đặt cọc'};
/*
 * Kiểm tra điều kiện «isRoomStatus» trong phạm vi phòng.
 * Nhận «status» · trạng thái từ bên gọi.
 * Điểm gọi trong mã gồm «validateRoom».
 * H03362 được tham chiếu từ validRoom, validateRoom.
 */
export const isRoomStatus=status=>typeof status==='string'&&Object.hasOwn(roomStatusLabels,status);
/*
 * Điểm gọi chính gồm «String».
 * Nhận «typeId=''» từ bên gọi.
 * Điểm gọi trong mã gồm «editRoom».
 * H03363 được tham chiếu từ RoomEditorModal, editRoom.
 */
export const emptyRoom=(typeId='')=>({roomTypeId:String(typeId),roomNumber:'',floor:'Tầng 1',status:'VACANT',overridePrice:false,customPrice:'',leaseStartDate:'',leaseEndDate:''});
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «room.customPrice==null».
 * Nhận «room» từ bên gọi.
 * Điểm gọi chính gồm «emptyRoom», «String».
 * H03364 được tham chiếu từ quickUpdateStatus, RoomEditorModal.
 */
export const editRoom=room=>({...emptyRoom(room.roomTypeId),roomNumber:room.roomNumber,floor:room.floor,status:room.status,overridePrice:room.customPrice!=null,customPrice:room.customPrice==null?'':String(room.customPrice),leaseStartDate:room.leaseStartDate||'',leaseEndDate:room.leaseEndDate||''});
/*
 * Chỉ xét phòng OCCUPIED. So ngày ISO sau chuyển đổi để loại ngày không tồn tại rồi kiểm tra ngày kết thúc không trước ngày bắt đầu.
 * Nhận «data» từ bên gọi.
 * Các điều kiện ảnh hưởng đến kết quả gồm «data.status!=='OCCUPIED'», «!valid(data.leaseStartDate)», «!valid(data.leaseEndDate)».
 * Điểm gọi chính gồm «valid».
 * Điểm gọi trong mã gồm «validateRoom».
 * H03365 được tham chiếu từ validateRoom.
 */
export function validateLeaseDates(data){
  if(data.status!=='OCCUPIED')return {};
  /*
   * Điểm gọi chính gồm «test», «value.slice», «Date.parse», «slice», «toISOString».
   * Nhận «value» từ bên gọi.
   * Điểm gọi trong mã gồm «validateLeaseDates».
   * H03366 được tham chiếu từ validateLeaseDates.
   */
  const valid=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')&&value.slice(0,4)!=='0000'&&Number.isFinite(Date.parse(`${value}T00:00:00Z`))&&new Date(`${value}T00:00:00Z`).toISOString().slice(0,10)===value;
  const errors={};
  if(!valid(data.leaseStartDate))errors.leaseStartDate='Nhập ngày bắt đầu ở hợp lệ.';
  if(!valid(data.leaseEndDate))errors.leaseEndDate='Nhập ngày kết thúc ở hợp lệ.';
  if(!Object.keys(errors).length&&data.leaseEndDate<data.leaseStartDate)errors.leaseEndDate='Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.';
  return errors;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «join», «reverse», «value.split».
 * H03367 được tham chiếu từ downloadHostInvoicePdf, RoomDetailModal.
 */
export const leaseDateLabel=value=>value?value.split('-').reverse().join('/'):'Chưa cập nhật';
/*
 * Kiểm tra loại phòng thuộc danh sách, số phòng, tầng, giá riêng hoặc giá kế thừa. Gộp lỗi ngày thuê để form hiển thị ngay tại trường sai.
 * Nhận «data», «types» từ bên gọi.
 * Các điều kiện ảnh hưởng đến kết quả gồm «!type», «!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,29}$/u.test(data.roomNumber.trim())», «!data.floor.trim()||data.floor.trim().length>50».
 * Điểm gọi chính gồm «types.find», «String», «test», «data.roomNumber.trim», «data.floor.trim», «isRoomStatus».
 * H03368 được tham chiếu từ submit.
 */
export function validateRoom(data,types) {
  const errors={};
  const type=types.find(type=>String(type.roomTypeId)===data.roomTypeId);
  if(!type)errors.roomTypeId='Vui lòng chọn một loại phòng đã có trong nhà trọ.';
  if(!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,29}$/u.test(data.roomNumber.trim()))errors.roomNumber='Nhập số phòng từ 1 đến 30 ký tự, chỉ gồm chữ, số, dấu cách, chấm, gạch ngang hoặc gạch dưới.';
  if(!data.floor.trim()||data.floor.trim().length>50)errors.floor='Vui lòng chọn tầng / khu vực hợp lệ.';
  if(!isRoomStatus(data.status))errors.status='Vui lòng chọn tình trạng thực tế.';
  if(data.overridePrice&&(!/^\d+$/.test(data.customPrice)||+data.customPrice<1||+data.customPrice>999999999))errors.customPrice='Giá riêng phải là số nguyên từ 1 đến 999.999.999 đ.';
  if(type&&!data.overridePrice&&!(Number(type.price)>0))errors.customPrice='Loại phòng chưa có giá hợp lệ. Hãy cập nhật loại phòng hoặc nhập giá riêng.';
  return {...errors,...validateLeaseDates(data)};
}
/*
 * Chuẩn hóa số phòng và loại bỏ giá riêng hoặc ngày thuê khi lựa chọn hiện tại không dùng chúng, tránh gửi lại dữ liệu cũ trong form.
 * Nhận «data» từ bên gọi.
 * Các điều kiện ảnh hưởng đến kết quả gồm «data.overridePrice», «data.status==='OCCUPIED'».
 * Điểm gọi chính gồm «Number», «toUpperCase», «data.roomNumber.trim», «data.floor.trim».
 * H03369 được tham chiếu từ quickUpdateStatus, submit.
 */
export const roomPayload=data=>({roomTypeId:Number(data.roomTypeId),roomNumber:data.roomNumber.trim().toUpperCase(),floor:data.floor.trim(),status:data.status,customPrice:data.overridePrice?Number(data.customPrice):null,leaseStartDate:data.status==='OCCUPIED'?data.leaseStartDate||null:null,leaseEndDate:data.status==='OCCUPIED'?data.leaseEndDate||null:null});
