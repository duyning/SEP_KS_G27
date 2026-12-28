/*
 * Module Quảng cáo Nhà trọ · Tiện ích đồng nhất trạng thái phòng trống và icon tiện ích
 * dùng chung cho Trang chủ & Trang Tìm phòng (tránh mâu thuẫn giữa "Còn X phòng" và "Chưa xác nhận").
 */
import {
  AirVent,
  CookingPot,
  Droplets,
  KeyRound,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Tv,
  Wifi,
  Wind,
} from 'lucide-react';
import { availabilityPresentation } from '../../services/availability.js';

/**
 * Chuẩn hóa thông điệp tình trạng phòng trống thống nhất, tuyệt đối không hiển thị mâu thuẫn
 * (ví dụ vừa "Còn 14 phòng trống" vừa "Chưa xác nhận tình trạng phòng trống" trên cùng 1 phạm vi).
 */
export function resolveUnifiedAvailability(item) {
  const pres = availabilityPresentation(item);
  const available = Number(item?.availableRooms ?? item?.vacantRooms ?? 0);

  if (pres.state === 'UNCONFIRMED') {
    return {
      tone: 'unconfirmed',
      text: 'Chưa xác nhận tình trạng phòng trống',
      detail: pres.text,
    };
  }
  if (available <= 0) {
    return {
      tone: 'full',
      text: 'Hết phòng',
      detail: pres.text,
    };
  }
  if (pres.state === 'STALE') {
    return {
      tone: 'stale',
      text: `Còn ${available} phòng trống · Chưa xác nhận lại gần đây`,
      detail: pres.text,
    };
  }
  return {
    tone: 'available',
    text: `Còn ${available} phòng trống`,
    detail: pres.text,
  };
}

/**
 * Lọc danh sách ảnh hợp lệ, loại bỏ phần tử trùng lặp (tuyệt đối không nhân bản cùng 1 ảnh để lấp thư viện).
 */
export function normalizeUniquePhotos(list, fallbackUrl = null) {
  const seen = new Set();
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    if (typeof raw === 'string' && raw.trim() && !seen.has(raw.trim())) {
      seen.add(raw.trim());
      out.push(raw.trim());
    }
  }
  if (out.length === 0 && typeof fallbackUrl === 'string' && fallbackUrl.trim()) {
    out.push(fallbackUrl.trim());
  }
  return out;
}

/** Trả về icon Lucide phù hợp cho tiện ích nhà trọ/phòng trọ (không dùng emoji). */
export function AmenityChipIcon({ amenityKey, label = '' }) {
  const key = String(amenityKey || label).toLowerCase();
  if (key.includes('air') || key.includes('điều hòa')) return <AirVent size={14} aria-hidden="true" />;
  if (key.includes('kitchen') || key.includes('bếp')) return <CookingPot size={14} aria-hidden="true" />;
  if (key.includes('water') || key.includes('nóng lạnh')) return <Droplets size={14} aria-hidden="true" />;
  if (key.includes('balcony') || key.includes('ban công')) return <Wind size={14} aria-hidden="true" />;
  if (key.includes('wifi') || key.includes('internet')) return <Wifi size={14} aria-hidden="true" />;
  if (key.includes('tv')) return <Tv size={14} aria-hidden="true" />;
  if (key.includes('fingerprint') || key.includes('khóa')) return <KeyRound size={14} aria-hidden="true" />;
  if (key.includes('fire') || key.includes('camera')) return <ShieldCheck size={14} aria-hidden="true" />;
  if (key.includes('area')) return <Maximize2 size={14} aria-hidden="true" />;
  return <Sparkles size={13} aria-hidden="true" />;
}
