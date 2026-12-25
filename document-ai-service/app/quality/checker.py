# Module Hợp đồng, thuê phòng và định danh · Dịch vụ xử lý tài liệu. checker.py · F00019 · docs/modules/M03.md.
# Cung cấp các định danh và thao tác dùng cho «checker».
# Phụ thuộc nội bộ gồm «config.py».
# Được tham chiếu từ «routes.py», «test_pipeline.py». Tra cứu thêm trong tài liệu đường gọi hàm.
# Điểm đọc đầu tiên gồm «QualityReport», «assess_image_quality», «to_dict».
from __future__ import annotations

from dataclasses import dataclass, field
from typing import List
import cv2
import numpy as np

from app.core.config import settings


# Tổ chức dữ liệu và phương thức cho báo cáo.
# Decorator áp dụng gồm «dataclass».
@dataclass
class QualityReport:
    passed: bool
    width: int
    height: int
    blur_score: float
    glare_ratio: float
    brightness: float
    issues: List[str] = field(default_factory=list)
    recommendations: List[str] = field(default_factory=list)

    # Chuẩn hóa hoặc chuyển đổi «to_dict» trong phạm vi «checker.py».
    # Điểm gọi trong thân hàm gồm «round».
    # Kết quả theo kiểu «dict».
    def to_dict(self) -> dict:
        return {
            "passed": self.passed,
            "width": self.width,
            "height": self.height,
            "blurScore": round(self.blur_score, 2),
            "glareRatio": round(self.glare_ratio, 4),
            "brightness": round(self.brightness, 2),
            "issues": self.issues,
            "recommendations": self.recommendations,
        }


# Xử lý «assess_image_quality» trong phạm vi «checker.py».
# Đầu vào gồm «image_bgr», «is_identity_card», «rendered_pdf».
# Điểm gọi trong thân hàm gồm «QualityReport», «cv2.cvtColor», «float», «var», «cv2.Laplacian», «np.mean».
# Kết quả theo kiểu «QualityReport».
def assess_image_quality(image_bgr: np.ndarray, is_identity_card: bool = False, *, rendered_pdf: bool = False) -> QualityReport:
    """Evaluates resolution, blur (Laplacian variance), glare ratio, and brightness."""
    if image_bgr is None or image_bgr.size == 0:
        return QualityReport(
            passed=False,
            width=0,
            height=0,
            blur_score=0.0,
            glare_ratio=1.0,
            brightness=0.0,
            issues=["UNREADABLE_IMAGE"],
            recommendations=["Không thể đọc dữ liệu ảnh. Vui lòng chụp lại bằng định dạng JPG hoặc PNG."],
        )

    height, width = image_bgr.shape[:2]
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)

    blur_score = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    glare_ratio = float(np.mean(gray >= 248))
    brightness = float(np.mean(gray))
    # A PDF can have a pure-white background while retaining sharp, high-contrast print.
    high_contrast_pdf = rendered_pdf and blur_score >= settings.blur_laplacian_threshold and float(np.mean(gray < 128)) >= 0.005

    issues: List[str] = []
    recommendations: List[str] = []

    min_w = 420 if is_identity_card else settings.min_width
    min_h = 260 if is_identity_card else settings.min_height
    if width < min_w or height < min_h:
        issues.append("LOW_RESOLUTION")
        recommendations.append(f"Độ phân giải ảnh quá thấp ({width}x{height}). Hãy chụp gần và rõ nét hơn.")

    if blur_score < settings.blur_laplacian_threshold:
        issues.append("BLURRY")
        recommendations.append("Ảnh bị mờ hoặc rung tay. Hãy giữ chắc máy và lấy nét rõ chữ.")

    if glare_ratio > settings.max_glare_ratio and not high_contrast_pdf:
        issues.append("GLARE")
        recommendations.append("Ảnh bị lóa sáng mạnh. Hãy tránh ánh đèn chiếu trực tiếp lên bề mặt giấy tờ.")

    if brightness < settings.min_brightness:
        issues.append("TOO_DARK")
        recommendations.append("Ảnh quá tối. Hãy chụp ở nơi đủ ánh sáng tự nhiên hoặc bật đèn.")
    elif brightness > settings.max_brightness and not high_contrast_pdf:
        issues.append("OVEREXPOSED")
        recommendations.append("Ảnh quá sáng làm mất nét chữ. Hãy giảm phơi sáng hoặc tắt đèn flash.")

    fatal = {"UNREADABLE_IMAGE", "LOW_RESOLUTION", "TOO_DARK", "OVEREXPOSED"}
    has_fatal = any(code in fatal for code in issues) or (
        "BLURRY" in issues and blur_score < settings.blur_laplacian_threshold * 0.45
    )

    return QualityReport(
        passed=not has_fatal,
        width=width,
        height=height,
        blur_score=blur_score,
        glare_ratio=glare_ratio,
        brightness=brightness,
        issues=issues,
        recommendations=recommendations,
    )
