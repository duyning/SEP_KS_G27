# Module Hợp đồng, thuê phòng và định danh · Dịch vụ xử lý tài liệu. pipeline.py · F00017 · docs/modules/M03.md.
# Cung cấp các định danh và thao tác dùng cho «pipeline».
# Được tham chiếu từ «routes.py», «test_pipeline.py». Tra cứu thêm trong tài liệu đường gọi hàm.
# Điểm đọc đầu tiên gồm «PreprocessResult», «decode_image_bytes», «_order_quad_points», «_detect_document_quad», «_warp_perspective», «_estimate_deskew_angle», «_rotate_bound».
from __future__ import annotations

from dataclasses import dataclass, field
from typing import List, Optional, Tuple
import cv2
import numpy as np


# Tổ chức dữ liệu và phương thức cho «pipeline.py».
# Decorator áp dụng gồm «dataclass».
@dataclass
class PreprocessResult:
    processed_bgr: np.ndarray
    qr_roi_bgr: Optional[np.ndarray]
    detected_corners: Optional[List[List[int]]]
    deskew_angle: float
    applied_steps: List[str] = field(default_factory=list)


# Chuẩn hóa hoặc chuyển đổi «decode_image_bytes» trong phạm vi «pipeline.py».
# Đầu vào gồm «data».
# Điểm gọi trong thân hàm gồm «cv2.imdecode», «np.frombuffer», «ValueError».
# Có nhánh phát sinh «ValueError».
# Kết quả theo kiểu «np.ndarray».
def decode_image_bytes(data: bytes) -> np.ndarray:
    image = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None or not image.size:
        raise ValueError("Không thể đọc tệp ảnh.")
    return image


# Xử lý «_order_quad_points» trong phạm vi «pipeline.py».
# Đầu vào gồm «pts».
# Điểm gọi trong thân hàm gồm «np.zeros», «pts.sum», «np.argmin», «np.argmax», «np.diff».
# Kết quả theo kiểu «np.ndarray».
def _order_quad_points(pts: np.ndarray) -> np.ndarray:
    rect = np.zeros((4, 2), dtype="float32")
    s = pts.sum(axis=1)
    rect[0] = pts[np.argmin(s)]  # top-left
    rect[2] = pts[np.argmax(s)]  # bottom-right
    diff = np.diff(pts, axis=1)
    rect[1] = pts[np.argmin(diff)]  # top-right
    rect[3] = pts[np.argmax(diff)]  # bottom-left
    return rect


# Xử lý «_detect_document_quad» trong phạm vi tài liệu.
# Đầu vào gồm «image_bgr», «min_area_ratio».
# Điểm gọi trong thân hàm gồm «min», «max», «cv2.resize», «int», «cv2.cvtColor», «cv2.GaussianBlur».
def _detect_document_quad(image_bgr: np.ndarray, min_area_ratio: float = 0.22) -> Optional[np.ndarray]:
    h, w = image_bgr.shape[:2]
    scale = min(1.0, 900.0 / max(h, w))
    resized = cv2.resize(image_bgr, (int(w * scale), int(h * scale))) if scale < 1.0 else image_bgr
    gray = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(blurred, 50, 150)
    edges = cv2.dilate(edges, np.ones((3, 3), np.uint8), iterations=1)

    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:8]
    total_area = resized.shape[0] * resized.shape[1]

    for cnt in contours:
        area = cv2.contourArea(cnt)
        if area < total_area * min_area_ratio:
            continue
        peri = cv2.arcLength(cnt, True)
        approx = cv2.approxPolyDP(cnt, 0.02 * peri, True)
        if len(approx) == 4 and cv2.isContourConvex(approx):
            pts = approx.reshape(4, 2).astype("float32") / scale
            return _order_quad_points(pts)
    return None


# Xử lý «_warp_perspective» trong phạm vi «pipeline.py».
# Đầu vào gồm «image_bgr», «quad».
# Điểm gọi trong thân hàm gồm «np.linalg.norm», «max», «int», «np.array», «cv2.getPerspectiveTransform», «cv2.warpPerspective».
# Kết quả theo kiểu «np.ndarray».
def _warp_perspective(image_bgr: np.ndarray, quad: np.ndarray) -> np.ndarray:
    tl, tr, br, bl = quad
    width_a = np.linalg.norm(br - bl)
    width_b = np.linalg.norm(tr - tl)
    max_w = max(1, int(max(width_a, width_b)))

    height_a = np.linalg.norm(tr - br)
    height_b = np.linalg.norm(tl - bl)
    max_h = max(1, int(max(height_a, height_b)))

    dst = np.array(
        [[0, 0], [max_w - 1, 0], [max_w - 1, max_h - 1], [0, max_h - 1]],
        dtype="float32",
    )
    matrix = cv2.getPerspectiveTransform(quad, dst)
    return cv2.warpPerspective(image_bgr, matrix, (max_w, max_h), flags=cv2.INTER_CUBIC)


# Xử lý «_estimate_deskew_angle» trong phạm vi «pipeline.py».
# Đầu vào gồm «gray».
# Điểm gọi trong thân hàm gồm «cv2.Canny», «cv2.HoughLinesP», «max», «abs», «float», «np.degrees».
# Kết quả theo kiểu «float».
def _estimate_deskew_angle(gray: np.ndarray) -> float:
    edges = cv2.Canny(gray, 60, 180)
    lines = cv2.HoughLinesP(edges, 1, np.pi / 180.0, threshold=100, minLineLength=max(40, gray.shape[1] // 6), maxLineGap=15)
    if lines is None:
        return 0.0
    angles = []
    for line in lines[:, 0]:
        x1, y1, x2, y2 = line
        dx = x2 - x1
        dy = y2 - y1
        if abs(dx) < 10:
            continue
        angle = float(np.degrees(np.arctan2(dy, dx)))
        if -15.0 <= angle <= 15.0:
            angles.append(angle)
    if not angles:
        return 0.0
    return float(np.median(angles))


# Xử lý «_rotate_bound» trong phạm vi «pipeline.py».
# Đầu vào gồm «image_bgr», «angle».
# Điểm gọi trong thân hàm gồm «cv2.getRotationMatrix2D», «cv2.warpAffine».
# Kết quả theo kiểu «np.ndarray».
def _rotate_bound(image_bgr: np.ndarray, angle: float) -> np.ndarray:
    h, w = image_bgr.shape[:2]
    center = (w / 2.0, h / 2.0)
    mat = cv2.getRotationMatrix2D(center, angle, 1.0)
    return cv2.warpAffine(image_bgr, mat, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


# Xử lý «_gentle_shadow_and_contrast» trong phạm vi «pipeline.py».
# Đầu vào gồm «image_bgr».
# Điểm gọi trong thân hàm gồm «cv2.cvtColor», «cv2.split», «cv2.createCLAHE», «clahe.apply», «cv2.merge», «cv2.bilateralFilter».
# Kết quả theo kiểu «np.ndarray».
def _gentle_shadow_and_contrast(image_bgr: np.ndarray) -> np.ndarray:
    """Controlled CLAHE on LAB L-channel + light denoise to preserve Vietnamese diacritics & punctuation."""
    lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB)
    l_ch, a_ch, b_ch = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 8))
    l_norm = clahe.apply(l_ch)
    merged = cv2.merge((l_norm, a_ch, b_ch))
    enhanced = cv2.cvtColor(merged, cv2.COLOR_LAB2BGR)
    # Very gentle bilateral filter preserves thin Vietnamese accent strokes while reducing sensor grain
    return cv2.bilateralFilter(enhanced, d=5, sigmaColor=28, sigmaSpace=28)


# Xử lý «_extract_cccd_qr_roi» trong phạm vi mã QR.
# Đầu vào gồm «image_bgr».
# Điểm gọi trong thân hàm gồm «int», «copy».
def _extract_cccd_qr_roi(image_bgr: np.ndarray) -> Optional[np.ndarray]:
    """Vietnamese chip CCCD places QR in the upper-right quadrant (approx x: 65%-100%, y: 0%-48%)."""
    h, w = image_bgr.shape[:2]
    if h < 100 or w < 100:
        return None
    x0 = int(w * 0.62)
    y1 = int(h * 0.50)
    return image_bgr[0:y1, x0:w].copy()


# Xử lý «preprocess_document_image» trong phạm vi tài liệu.
# Đầu vào gồm «image_bgr», «document_kind».
# Điểm gọi trong thân hàm gồm «image_bgr.copy», «document_kind.upper», «_detect_document_quad», «int», «round», «_warp_perspective».
# Kết quả theo kiểu «PreprocessResult».
def preprocess_document_image(image_bgr: np.ndarray, document_kind: str = "CONTRACT") -> PreprocessResult:
    """
    Non-destructive preprocessing pipeline for OCR.
    Always leaves caller's original bytes untouched; applies controlled geometry + lighting fixes
    so Vietnamese diacritics, decimals, commas, and small digits are preserved.
    """
    working = image_bgr.copy()
    applied: List[str] = []
    detected_corners: Optional[List[List[int]]] = None
    is_id = document_kind.upper() == "IDENTITY_CARD"

    quad = _detect_document_quad(working, min_area_ratio=0.18 if is_id else 0.25)
    if quad is not None:
        detected_corners = [[int(round(x)), int(round(y))] for x, y in quad]
        warped = _warp_perspective(working, quad)
        if warped.shape[0] >= 180 and warped.shape[1] >= 260:
            working = warped
            applied.append("PERSPECTIVE_CROP")

    gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
    angle = _estimate_deskew_angle(gray)
    if 0.6 <= abs(angle) <= 12.0:
        working = _rotate_bound(working, angle)
        applied.append(f"DESKEW_{angle:.2f}DEG")

    # Controlled contrast & gentle denoise (avoid aggressive binary thresholding that erases Vietnamese marks)
    working = _gentle_shadow_and_contrast(working)
    applied.append("CLAHE_DENOISE")

    # Controlled unsharp mask to crisp thin strokes
    gaussian = cv2.GaussianBlur(working, (0, 0), 1.2)
    working = cv2.addWeighted(working, 1.18, gaussian, -0.18, 0)
    applied.append("CONTROLLED_SHARPEN")

    qr_roi = _extract_cccd_qr_roi(working) if is_id else None
    if qr_roi is not None:
        applied.append("CCCD_QR_ROI")

    return PreprocessResult(
        processed_bgr=working,
        qr_roi_bgr=qr_roi,
        detected_corners=detected_corners,
        deskew_angle=round(angle, 2),
        applied_steps=applied,
    )
