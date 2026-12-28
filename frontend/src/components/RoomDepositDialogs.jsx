/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý phòng · đặt cọc.
 * Phụ thuộc nội bộ gồm «DepositBookingDialog.jsx», «PaymentCheckoutDialog.jsx», «RoomDetailDialog.jsx», «public-deposit-helpers.js».
 * Được tham chiếu từ «RoomDepositPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * RoomDepositDialogs.jsx · F00224 · docs/modules/M02.md.
 */
// Public deposit dialogs share the same layout and lifecycle across payment methods.
export {
  depositMoney,
  depositRoomName,
  depositRoomStatus,
} from './public-deposit/public-deposit-helpers.js';
export { default as DepositRoomDetails } from './public-deposit/RoomDetailDialog.jsx';
export { default as DepositReceiptDialog } from './public-deposit/PaymentCheckoutDialog.jsx';
export { default as DepositBookingDialog } from './public-deposit/DepositBookingDialog.jsx';
