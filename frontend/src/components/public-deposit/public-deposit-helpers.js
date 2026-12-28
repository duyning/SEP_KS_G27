/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý đặt cọc.
 * Được tham chiếu từ «RoomDepositDialogs.jsx», «DepositBookingDialog.jsx», «PaymentCheckoutDialog.jsx», «PublicDepositPrimitives.jsx», «RoomDetailDialog.jsx», «RoomDepositPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «depositMoney», «depositRoomName», «getRoomStatusMeta», «depositRoomStatus», «getFloorInfo», «groupRoomsByFloor», «resolveDefaultOpenFloorKey».
 * public-deposit-helpers.js · F00390 · docs/modules/M02.md.
 */
export const DEFAULT_HOLD_SECONDS = 600;

export const TERMINAL_DEPOSIT_STATUSES = new Set([
  'PAID',
  'EXPIRED',
  'CANCELLED',
  'REQUIRES_REVIEW',
]);

export const DEPOSIT_STATUS_META = {
  WAITING_TRANSFER: {
    key: 'WAITING_TRANSFER',
    label: 'Đang chờ chuyển khoản',
    tone: 'warning',
    isPending: true,
    isTerminal: false,
  },
  PENDING_CASH_CONFIRM: {
    key: 'PENDING_CASH_CONFIRM',
    label: 'Chờ chủ trọ xác nhận tiền mặt',
    tone: 'warning',
    isPending: true,
    isTerminal: false,
  },
  PAID: {
    key: 'PAID',
    label: 'Đã đặt cọc',
    tone: 'success',
    isPending: false,
    isTerminal: true,
  },
  EXPIRED: {
    key: 'EXPIRED',
    label: 'Đơn đã hết hạn',
    tone: 'danger',
    isPending: false,
    isTerminal: true,
  },
  CANCELLED: {
    key: 'CANCELLED',
    label: 'Đơn đã bị hủy',
    tone: 'muted',
    isPending: false,
    isTerminal: true,
  },
  REQUIRES_REVIEW: {
    key: 'REQUIRES_REVIEW',
    label: 'Cần chủ trọ đối soát giao dịch',
    tone: 'warning',
    isPending: false,
    isTerminal: true,
  },
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value == null || value === '' || !Number.isFinite(Number(value))».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «Number», «toLocaleString».
 */
/**
 * Format VND currency using a non-breaking space before "đ" so number and currency unit never wrap apart.
 */
export function depositMoney(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) {
    return 'Chưa cập nhật';
  }
  return `${Number(value).toLocaleString('vi-VN')}\u00A0đ`;
}

export function depositMethodAvailable(method, transferEnabled, total) {
  return method === 'CASH' || (transferEnabled && (method === 'SEPAY_TRANSFER' || (method === 'MIXED' && Number(total) > 1)));
}

export function splitDeposit(total, input) {
  const value = input.trim();
  if (!/^(?:[0-9]+|[1-9][0-9]{0,2}(?:\.[0-9]{3})+)$/.test(value)) return null;
  const cash = Number(value.replaceAll('.', ''));
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(cash) || cash <= 0 || cash >= total) return null;
  return { cash, transfer: total - cash };
}

export function depositRoomName(number) {
  const raw = String(number ?? '').trim();
  if (!raw) return 'Phòng —';
  return /^phòng\b/i.test(raw) ? raw : `Phòng ${raw}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!room», «room.held», «room.status === 'AVAILABLE'».
 * Nhận «room» từ bên gọi.
 * Điểm gọi trong mã gồm «depositRoomStatus».
 */
/**
 * Map real backend PublicRoom status + held flag into UI status metadata.
 */
export function getRoomStatusMeta(room) {
  if (!room) {
    return { key: 'unavailable', label: 'Không khả dụng', tone: 'muted', bookable: false };
  }
  if (room.held) {
    return { key: 'held', label: 'Đang giữ phòng', tone: 'warning', bookable: false };
  }
  if (room.status === 'AVAILABLE') {
    return { key: 'available', label: 'Còn trống', tone: 'available', bookable: true };
  }
  if (room.status === 'SOON_AVAILABLE') {
    const label =
      room.daysUntilAvailable != null
        ? `Sắp trống · ${room.daysUntilAvailable} ngày`
        : 'Sắp trống';
    return { key: 'soon', label, tone: 'soon', bookable: true };
  }
  return { key: 'occupied', label: 'Đã cho thuê', tone: 'muted', bookable: false };
}

/*
 * Điểm gọi chính gồm «getRoomStatusMeta».
 * Nhận «room» từ bên gọi.
 */
export function depositRoomStatus(room) {
  return getRoomStatusMeta(room).label;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!floor», «/^tầng/i.test(floor)», «/\d/.test(floor)».
 * Nhận «room» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «Number», «floor.replace», «test».
 * Điểm gọi trong mã gồm «groupRoomsByFloor».
 * H01651 được tham chiếu từ groupRoomsByFloor.
 */
export function getFloorInfo(room) {
  const floor = String(room?.floor ?? '').trim();
  if (!floor) return { key: 'other', label: 'Khu vực khác', order: 1000 };
  const numeric = Number(floor.replace(/[^\d-]/g, ''));
  return {
    key: floor,
    label: /^tầng/i.test(floor) ? floor : `Tầng ${floor}`,
    order: /\d/.test(floor) ? numeric : 999,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(rooms)», «onlyAvailable», «!room».
 * Nhận «rooms = []», «{ onlyAvailable = false } = {}» từ bên gọi.
 * Điểm gọi chính gồm «list.filter», «getFloorInfo», «map.has», «map.set», «rooms.push», «map.get».
 * Điểm gọi trong mã gồm «computePropertyOverview».
 */
/**
 * Group rooms by official backend floor field, optionally filtering to available non-held rooms.
 */
export function groupRoomsByFloor(rooms = [], { onlyAvailable = false } = {}) {
  const list = Array.isArray(rooms) ? rooms : [];
  const filtered = onlyAvailable
    ? list.filter(room => room && room.status === 'AVAILABLE' && !room.held)
    : list;

  const map = new Map();
  for (const room of filtered) {
    if (!room) continue;
    const floor = getFloorInfo(room);
    if (!map.has(floor.key)) {
      map.set(floor.key, { ...floor, rooms: [] });
    }
    map.get(floor.key).rooms.push(room);
  }

  return [...map.values()]
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label, 'vi', { numeric: true }))
    .map(group => {
      const sortedRooms = [...group.rooms].sort((a, b) =>
        String(a.number ?? '').localeCompare(String(b.number ?? ''), 'vi', { numeric: true })
      );
      const availableCount = sortedRooms.filter(r => r.status === 'AVAILABLE' && !r.held).length;
      return {
        ...group,
        rooms: sortedRooms,
        availableCount,
      };
    });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Array.isArray(floorGroups) || floorGroups.length === 0».
 * Nhận «floorGroups = []» từ bên gọi.
 * Điểm gọi chính gồm «floorGroups.find».
 */
/**
 * Return the key of the first floor that has at least one available room;
 * falls back to the first floor if none currently have available rooms.
 */
export function resolveDefaultOpenFloorKey(floorGroups = []) {
  if (!Array.isArray(floorGroups) || floorGroups.length === 0) return null;
  const firstWithAvailable = floorGroups.find(group => group.availableCount > 0);
  return (firstWithAvailable || floorGroups[0]).key;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(rooms)».
 * Nhận «rooms = []» từ bên gọi.
 * Điểm gọi chính gồm «groupRoomsByFloor», «list.filter».
 * H01654 được tham chiếu từ RoomDepositContent.
 */
export function computePropertyOverview(rooms = []) {
  const groups = groupRoomsByFloor(rooms, { onlyAvailable: false });
  const list = Array.isArray(rooms) ? rooms : [];
  const availableCount = list.filter(room => room && room.status === 'AVAILABLE' && !room.held).length;
  const heldCount = list.filter(room => room && room.held).length;
  return {
    totalFloors: groups.length,
    totalRooms: list.length,
    availableRooms: availableCount,
    heldRooms: heldCount,
  };
}

/*
 * Điểm gọi chính gồm «trim», «replace», «String».
 * Nhận «raw» từ bên gọi.
 * Điểm gọi trong mã gồm «validateBookingForm».
 */
/**
 * Normalize Vietnamese phone string by removing spaces, dots, and hyphens.
 */
export function normalizePhoneInput(raw) {
  return String(raw ?? '').replace(/[\s.-]+/g, '').trim();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!cleanName», «cleanName.length < 2», «cleanName.length > 120».
 * Nhận «{ name, phone }» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «normalizePhoneInput», «test».
 */
/**
 * Field-level validation for tenant deposit booking form matching backend rules.
 */
export function validateBookingForm({ name, phone }) {
  const errors = {};
  const cleanName = String(name ?? '').trim();
  const cleanPhone = normalizePhoneInput(phone);

  if (!cleanName) {
    errors.name = 'Vui lòng nhập họ và tên người đặt cọc.';
  } else if (cleanName.length < 2) {
    errors.name = 'Họ và tên cần tối thiểu 2 ký tự.';
  } else if (cleanName.length > 120) {
    errors.name = 'Họ và tên tối đa 120 ký tự.';
  }

  if (!cleanPhone) {
    errors.phone = 'Vui lòng nhập số điện thoại liên hệ.';
  } else if (!/^(0|\+84)[35789][0-9]{8}$/.test(cleanPhone)) {
    errors.phone = 'Số điện thoại Việt Nam chưa đúng định dạng (VD: 0912345678).';
  }

  return errors;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!expiresAt», «!Number.isFinite(deadlineMs)», «totalSeconds > 0».
 * Nhận «expiresAt», «nowMs = Date.now()», «totalSeconds = DEFAULT_HOLD_SECONDS» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse», «padStart», «toString».
 */
/**
 * Compute live countdown metrics strictly from backend `expiresAt`.
 * Never resets when modal closes/reopens or page reloads.
 */
export function computeCountdownState(expiresAt, nowMs = Date.now(), totalSeconds = DEFAULT_HOLD_SECONDS) {
  if (!expiresAt) {
    return {
      hasDeadline: false,
      remainingSeconds: null,
      formatted: null,
      percent: 0,
      timedOut: false,
    };
  }
  const deadlineMs = Date.parse(expiresAt);
  if (!Number.isFinite(deadlineMs)) {
    return {
      hasDeadline: false,
      remainingSeconds: null,
      formatted: null,
      percent: 0,
      timedOut: false,
    };
  }
  const remainingSeconds = Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
  const mins = Math.floor(remainingSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (remainingSeconds % 60).toString().padStart(2, '0');
  const safeTotal = totalSeconds > 0 ? totalSeconds : DEFAULT_HOLD_SECONDS;
  const percent = Math.max(0, Math.min(100, Math.round((remainingSeconds / safeTotal) * 100)));

  return {
    hasDeadline: true,
    remainingSeconds,
    formatted: `${mins}:${secs}`,
    percent,
    timedOut: remainingSeconds === 0,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isoValue», «Number.isNaN(date.getTime())».
 * Nhận «isoValue» từ bên gọi.
 * Điểm gọi chính gồm «date.getTime», «format».
 * H01658 được tham chiếu từ PaymentCheckoutDialog.
 */
export function formatConfirmedAtVi(isoValue) {
  if (!isoValue) return null;
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!text», «typeof navigator === 'undefined' || !navigator.clipboard?.writeText».
 * Nhận «value», «label = 'thông tin'» từ bên gọi.
 * Điểm gọi chính gồm «String», «navigator.clipboard.writeText».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H01659 được tham chiếu từ handleCopy.
 */
export async function copyTextSafe(value, label = 'thông tin') {
  const text = String(value ?? '');
  if (!text) return { ok: false, message: `Không có ${label} để sao chép.` };
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    return { ok: false, message: 'Trình duyệt không hỗ trợ sao chép tự động. Vui lòng chọn và sao chép thủ công.' };
  }
  try {
    await navigator.clipboard.writeText(text);
    return { ok: true, message: `Đã sao chép ${label}.` };
  } catch {
    return { ok: false, message: `Không thể sao chép ${label}. Vui lòng chọn và sao chép thủ công.` };
  }
}
