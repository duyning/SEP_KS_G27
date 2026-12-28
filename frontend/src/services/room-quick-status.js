/** UI actions follow deposit/tenancy workflows; DEPOSITED is never a manual toggle. */
export function roomQuickStatus(room){
  const paid=room.status==='DEPOSITED'||room.depositPaid===true||room.depositStatus==='PAID';
  const unresolved=room.depositStatus!=null&&room.depositStatus!=='PAID';
  const orderLabel=room.depositStatus==='PENDING_CASH_CONFIRM'?'Chờ xác nhận tiền mặt'
    :room.depositStatus==='WAITING_TRANSFER'?'Chờ nhận chuyển khoản':'Cọc cần đối soát';
  const confirm=status=>({id:'confirm',status,label:status==='VACANT'?'Xác nhận còn trống':'Xác nhận đang thuê',hint:'Xác nhận lại tình trạng thực tế của phòng'});
  if(room.status==='OCCUPIED')return {
    tone:paid||unresolved?'deposited':'occupied',label:paid?'Đang thuê · Có cọc cho lượt tiếp theo':'Đang có người thuê',
    note:paid?'Giữ nguyên hồ sơ người thuê hiện tại. Kết thúc đợt thuê cũ sẽ chuyển phòng sang Đã đặt cọc để làm thủ tục nhận phòng cho khách tiếp theo.'
      :unresolved?`${orderLabel} cho lượt thuê tiếp theo. Cần hoàn tất đơn cọc trước khi bàn giao cho khách mới.`
      :'Khi khách trả phòng, hãy chốt ngày trả và chỉ số điện nước trong Hồ sơ đợt thuê.',
    showOrders:paid||unresolved,actions:[confirm('OCCUPIED'),{id:'checkout',label:'Làm thủ tục trả phòng',hint:paid?'Chốt đợt thuê cũ, giữ cọc cho khách tiếp theo':'Mở hồ sơ để chốt đợt thuê và điện nước'}],
  };
  if(room.scheduledStartDate)return {tone:'deposited',label:paid?'Đã đặt cọc · Hợp đồng chờ hiệu lực':'Đã có hợp đồng chờ hiệu lực',
    note:'Phòng đã có hợp đồng đặt lịch. Xem hợp đồng ở phía trên; hệ thống cập nhật nhận phòng khi hợp đồng đến ngày hiệu lực.',showOrders:paid||unresolved,actions:[]};
  if(unresolved)return {tone:'deposited',label:orderLabel,note:'Phòng đang được giữ cho đơn cọc. Hãy xác nhận tiền mặt, chờ đối soát chuyển khoản hoặc xử lý đơn trước khi nhận phòng. Chưa có xác nhận cọc thành công.',showOrders:true,actions:[]};
  if(paid)return {tone:'deposited',label:'Đã nhận cọc · Chưa nhận phòng',
    note:'Phòng đã được giữ cho khách đặt cọc. Hoàn tất hợp đồng và hồ sơ nhận phòng trước khi chuyển sang Đang thuê. Không thể chuyển thẳng về Còn trống.',showOrders:true,
    actions:[{id:'receive',label:'Làm thủ tục nhận phòng',hint:'Lập hoặc tải lên hợp đồng, tạo hồ sơ đợt thuê'}]};
  if(room.status==='VACANT')return {tone:'vacant',label:'Còn trống',note:'Trạng thái Đã đặt cọc được cập nhật khi đơn cọc được xác nhận thành công; không đặt cọc bằng cách đổi trạng thái thủ công.',showOrders:false,
    actions:[confirm('VACANT'),{id:'receive',label:'Làm thủ tục nhận phòng',hint:'Lập hoặc tải lên hợp đồng trước khi chuyển sang Đang thuê'}]};
  return {tone:'unknown',label:'Chưa xác định tình trạng',note:'Vui lòng tải lại dữ liệu phòng trước khi cập nhật.',showOrders:false,actions:[]};
}

export function checkoutStatusMessage(room){
  return room?.status==='DEPOSITED'?'Đã kết thúc đợt thuê cũ. Phòng đã đặt cọc cho khách tiếp theo, đang chờ nhận phòng.'
    :room?.status==='VACANT'?'Đã kết thúc đợt thuê. Phòng hiện còn trống.'
    :'Đã kết thúc đợt thuê. Vui lòng kiểm tra tình trạng phòng đã cập nhật.';
}
