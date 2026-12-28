/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «index».
 * Điểm đọc đầu tiên gồm «EntryScreen».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * index.tsx · F00986 · docs/modules/M04.md. Mở qua /. Kiểm tra layout và phiên theo màn hình.
 */
import { Redirect } from "expo-router";

/* Trả về cây giao diện cho React render. */
export default function EntryScreen() {
  return <Redirect /* Đích «/home». E04430. */ href="/home" />;
}
